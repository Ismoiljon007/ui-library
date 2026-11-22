// Consumer smoke test: packs @ismoiljon007/{styles,vue,nuxt}, installs the tarballs into a fresh
// Nuxt app OUTSIDE the workspace with the README's own Nuxt install lines and nuxt.config.ts,
// runs `nuxt typecheck` and `nuxt build`, starts `.output/server/index.mjs` and asserts that
// GET / returns 200 with a server-rendered Button. Workspace tests cannot catch packaging bugs:
// Vite inlines workspace-linked packages, a real consumer's Node server does not.
//
// Requires `pnpm build` first and network access to the npm registry.
// Usage: node scripts/smoke-consumer.mjs   (SMOKE_KEEP=1 keeps the temp app for debugging)
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PACKAGES = ['styles', 'vue', 'nuxt']
const nuxtPkg = JSON.parse(readFileSync(join(root, 'packages/nuxt/package.json'), 'utf8'))
// Same versions the workspace tests against.
const PINS = {
  nuxt: nuxtPkg.devDependencies.nuxt,
  vue: nuxtPkg.devDependencies.vue,
  tailwindcss: nuxtPkg.devDependencies.tailwindcss,
  '@tailwindcss/vite': nuxtPkg.devDependencies['@tailwindcss/vite'],
  typescript: nuxtPkg.devDependencies.typescript,
  'vue-tsc': JSON.parse(readFileSync(join(root, 'packages/vue/package.json'), 'utf8')).devDependencies['vue-tsc'],
}

const TYPE_PROBE = `<script setup lang="ts">
import { buttonVariants } from '@ismoiljon007/styles'
import { Button as ExplicitButton } from '@ismoiljon007/vue'

const outline: string = buttonVariants({ variant: 'outline' })
</script>

<template>
  <ExplicitButton :class="outline">Explicit</ExplicitButton>
  <!-- @vue-expect-error the auto-imported Button is typed (not any) -->
  <Button variant="not-a-variant">Typed</Button>
</template>
`

const log = (msg) => console.log(`[smoke] ${msg}`)

function run(cmd, args, cwd) {
  log(`$ ${cmd} ${args.join(' ')}`)
  execFileSync(cmd, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
}

/** The README's Nuxt section: its `pnpm add` lines and its nuxt.config.ts block. */
function readmeNuxtSection() {
  const readme = readFileSync(join(root, 'README.md'), 'utf8')
  const section = readme.split(/^## /m).find((s) => s.startsWith('Nuxt\n'))
  if (!section) throw new Error('README.md has no "## Nuxt" section')
  const blocks = [...section.matchAll(/```(\w+)\n([\s\S]*?)```/g)]
  const installs = blocks
    .filter(([, lang]) => lang === 'sh')
    .flatMap(([, , body]) => body.split('\n'))
    .map((l) => l.trim())
    .filter((l) => l.startsWith('pnpm add '))
  const config = blocks.find(([, lang, body]) => lang === 'ts' && body.includes('defineNuxtConfig'))?.[2]
  if (installs.length === 0 || !config) throw new Error('README.md Nuxt section: install lines or nuxt.config.ts not found')
  return { installs, config }
}

function freePort() {
  return new Promise((res, rej) => {
    const srv = createServer()
    srv.unref()
    srv.on('error', rej)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address()
      srv.close(() => res(port))
    })
  })
}

async function waitForOk(url, server, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  let lastError
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`server exited early with code ${server.exitCode}`)
    try {
      return await fetch(url)
    }
    catch (e) {
      lastError = e
      await new Promise((r) => setTimeout(r, 250))
    }
  }
  throw new Error(`server did not answer within ${timeoutMs} ms: ${lastError}`)
}

for (const p of PACKAGES) {
  if (!existsSync(join(root, 'packages', p, 'dist'))) throw new Error(`packages/${p}/dist missing: run pnpm build first`)
}

const work = await realpath(await mkdtemp(join(tmpdir(), 'heroui-vue-smoke-')))
if (!relative(root, work).startsWith('..')) throw new Error(`temp dir ${work} is inside the workspace`)
let server
let failed = false
try {
  const tarballs = {}
  for (const p of PACKAGES) {
    const out = execFileSync('pnpm', ['pack', '--json', '--pack-destination', join(work, 'tarballs')], {
      cwd: join(root, 'packages', p),
      encoding: 'utf8',
    })
    const { name, filename } = JSON.parse(out.slice(out.indexOf('{')))
    tarballs[name] = filename
    log(`packed ${name} -> ${filename}`)
  }

  const app = join(work, 'app')
  await mkdir(app)
  await writeFile(join(app, 'package.json'), `${JSON.stringify({ name: 'heroui-vue-smoke', private: true, type: 'module' }, null, 2)}\n`)
  // Tarballs depend on each other by version (0.0.0), which no registry has: point those at the
  // local tarballs. Build-script policy mirrors the workspace's pnpm-workspace.yaml.
  const overrides = Object.entries(tarballs).map(([n, f]) => `  "${n}": "file:${f}"`).join('\n')
  await writeFile(join(app, 'pnpm-workspace.yaml'), `overrides:\n${overrides}\nallowBuilds:\n  "@parcel/watcher": false\n  esbuild: false\n`)

  const { installs, config } = readmeNuxtSection()
  run('pnpm', ['add', `nuxt@${PINS.nuxt}`, `vue@${PINS.vue}`], app)
  for (const line of installs) {
    const args = line.split(/\s+/).slice(2).map((a) => {
      if (a.startsWith('-')) return a
      if (tarballs[a]) return tarballs[a]
      if (a.startsWith('@ismoiljon007/')) throw new Error(`README installs ${a}, which is not a workspace package`)
      return PINS[a] ? `${a}@${PINS[a]}` : a
    })
    run('pnpm', ['add', ...args], app)
  }
  run('pnpm', ['add', '-D', `typescript@${PINS.typescript}`, `vue-tsc@${PINS['vue-tsc']}`], app)

  await writeFile(join(app, 'nuxt.config.ts'), config)
  // Nuxt 4 starter layout: app/ srcDir and a solution-style tsconfig over the generated configs.
  const refs = ['app', 'server', 'shared', 'node'].map((n) => ({ path: `./.nuxt/tsconfig.${n}.json` }))
  await writeFile(join(app, 'tsconfig.json'), `${JSON.stringify({ files: [], references: refs }, null, 2)}\n`)
  await mkdir(join(app, 'app/components'), { recursive: true })
  // `Button` is auto-imported by @ismoiljon007/nuxt.
  await writeFile(join(app, 'app/app.vue'), '<template>\n  <Button variant="primary">Smoke</Button>\n</template>\n')
  // Never rendered; only typechecked. Fails if the packages' types do not resolve from the app
  // root (TS2307), or if the auto-imported Button silently degrades to `any` (unused expect-error).
  await writeFile(join(app, 'app/components/TypeProbe.vue'), TYPE_PROBE)

  run('pnpm', ['exec', 'nuxt', 'typecheck'], app)
  run('pnpm', ['exec', 'nuxt', 'build'], app)

  const port = await freePort()
  log(`starting .output/server/index.mjs on 127.0.0.1:${port}`)
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    cwd: app,
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NITRO_PORT: String(port), NITRO_HOST: '127.0.0.1' },
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  const res = await waitForOk(`http://127.0.0.1:${port}/`, server, 30_000)
  const html = await res.text()
  log(`GET / -> ${res.status}`)
  if (res.status !== 200) throw new Error(`expected 200, got ${res.status}:\n${html.slice(0, 2000)}`)
  const button = /<button\b(?=[^>]*\sdata-slot="button")(?=[^>]*\sclass="button button--md button--primary")[^>]*>(?:<!--\[-->)?Smoke/
  if (!button.test(html)) throw new Error(`SSR HTML lacks the rendered Button (${button}):\n${html.slice(0, 2000)}`)
  log('OK: SSR rendered Button (data-slot="button") with HTTP 200')
}
catch (e) {
  failed = true
  console.error(`[smoke] FAILED: ${e instanceof Error ? e.message : e}`)
}
finally {
  server?.kill()
  if (process.env.SMOKE_KEEP) log(`kept ${work}`)
  else await rm(work, { recursive: true, force: true })
}
process.exit(failed ? 1 : 0)
