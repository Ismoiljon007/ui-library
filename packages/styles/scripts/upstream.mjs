import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Upstream `package/` path -> `packages/styles/` path. */
export const MAPPING = [
  { from: 'dist/index.css', to: 'css/index.css' },
  { from: 'dist/base', to: 'css/base' },
  { from: 'dist/components/*.css', to: 'css/components' },
  { from: 'dist/themes', to: 'css/themes' },
  { from: 'dist/utilities', to: 'css/utilities' },
  { from: 'dist/variants', to: 'css/variants' },
  { from: 'src', to: 'src' },
  { from: 'LICENSE', to: 'LICENSE' },
]

/** Downloads `@heroui/styles@<version>` via `npm pack` into `dir`; returns the extracted `package/` path. */
export async function fetchUpstream(version, dir) {
  await mkdir(dir, { recursive: true })
  const out = execFileSync(
    'npm',
    ['pack', `@heroui/styles@${version}`, '--pack-destination', dir, '--silent'],
    { encoding: 'utf8' },
  )
  const tarball = out.trim().split('\n').pop()
  execFileSync('tar', ['-xzf', join(dir, tarball), '-C', dir])
  return join(dir, 'package')
}

async function walk(dir) {
  const files = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) files.push(...(await walk(p)))
    else files.push(p)
  }
  return files
}

async function copyEntry(pkg, { from, to }) {
  const dest = join(root, to)
  if (from.endsWith('/*.css')) {
    const srcDir = join(pkg, dirname(from))
    await rm(dest, { recursive: true, force: true })
    await mkdir(dest, { recursive: true })
    for (const f of await readdir(srcDir)) {
      if (f.endsWith('.css')) await cp(join(srcDir, f), join(dest, f))
    }
    return
  }
  await rm(dest, { recursive: true, force: true })
  await mkdir(dirname(dest), { recursive: true })
  await cp(join(pkg, from), dest, { recursive: true })
}

async function modify(file, header, transform) {
  const before = await readFile(file, 'utf8')
  const after = transform(before)
  if (after === before) return false
  await writeFile(file, `/* Modified by heroui-vue: ${header} */\n${after}`)
  return true
}

export async function copy(version) {
  const work = await mkdtemp(join(tmpdir(), 'heroui-styles-'))
  try {
    const pkg = await fetchUpstream(version, work)
    for (const entry of MAPPING) await copyEntry(pkg, entry)

    // (a) drop tw-animate-css import and the comment line above it
    const indexCss = join(root, 'css/index.css')
    const changedCss = await modify(
      indexCss,
      'removed the tw-animate-css import (overlays use base/overlay-motion.css).',
      (s) =>
        s.replace(/(?:[ \t]*\/\*[^\n]*\*\/[ \t]*\n)?[ \t]*@import\s+["']tw-animate-css["'];[ \t]*\n?/, ''),
    )
    if (!changedCss) throw new Error('tw-animate-css import not found in css/index.css')

    // (b) tailwind-variants -> tailwind-variants/lite
    let changed = 0
    for (const f of await walk(join(root, 'src'))) {
      if (!f.endsWith('.ts')) continue
      const did = await modify(
        f,
        'tailwind-variants import replaced with tailwind-variants/lite (no tailwind-merge).',
        (s) => s.replace(/from\s+(["'])tailwind-variants\1/g, 'from "tailwind-variants/lite"'),
      )
      if (did) changed++
    }
    console.log(`copied @heroui/styles@${version}; css changed: 1, ts files changed: ${changed}`)
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, version] = process.argv.slice(2)
  if (cmd !== 'copy' || !version) {
    console.error('usage: node scripts/upstream.mjs copy <version>')
    process.exit(1)
  }
  await copy(version)
}
