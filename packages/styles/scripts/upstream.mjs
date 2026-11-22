import { execFileSync, spawnSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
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

/** Files (relative to `pkg`) that MAPPING covers; missing entries yield nothing. */
async function mappedFiles(pkg) {
  const files = new Set()
  for (const { from } of MAPPING) {
    if (from.endsWith('/*.css')) {
      const dir = dirname(from)
      const names = await readdir(join(pkg, dir)).catch(() => [])
      for (const n of names) if (n.endsWith('.css')) files.add(`${dir}/${n}`)
      continue
    }
    const info = await stat(join(pkg, from)).catch(() => null)
    if (!info) continue
    if (info.isDirectory()) {
      for (const f of await walk(join(pkg, from))) files.add(f.slice(pkg.length + 1))
    } else {
      files.add(from)
    }
  }
  return files
}

/** Compares the MAPPING-covered files of two extracted `package/` dirs; paths are relative to `package/`, sorted. */
export async function diffTrees(oldDir, newDir) {
  const [before, after] = await Promise.all([mappedFiles(oldDir), mappedFiles(newDir)])
  const added = [...after].filter((f) => !before.has(f)).sort()
  const removed = [...before].filter((f) => !after.has(f)).sort()
  const changed = []
  for (const f of [...before].filter((f) => after.has(f)).sort()) {
    const [a, b] = await Promise.all([readFile(join(oldDir, f)), readFile(join(newDir, f))])
    if (!a.equals(b)) changed.push(f)
  }
  return { added, removed, changed }
}

export async function diff(from, to) {
  const work = await mkdtemp(join(tmpdir(), 'heroui-styles-diff-'))
  try {
    const oldPkg = await fetchUpstream(from, join(work, 'old'))
    const newPkg = await fetchUpstream(to, join(work, 'new'))
    const { added, removed, changed } = await diffTrees(oldPkg, newPkg)
    if (!added.length && !removed.length && !changed.length) {
      console.log('No upstream changes')
      return
    }
    for (const [label, list] of [['Added', added], ['Removed', removed], ['Changed', changed]]) {
      if (list.length) console.log(`${label}:\n${list.map((f) => `  ${f}`).join('\n')}`)
    }
    for (const f of [...added, ...removed, ...changed].sort()) {
      spawnSync(
        'git',
        ['diff', '--no-index', '--', removed.includes(f) || changed.includes(f) ? join(oldPkg, f) : '/dev/null',
          added.includes(f) || changed.includes(f) ? join(newPkg, f) : '/dev/null'],
        { stdio: 'inherit' },
      )
    }
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, a, b] = process.argv.slice(2)
  if (cmd === 'copy' && a) await copy(a)
  else if (cmd === 'diff' && a && b) await diff(a, b)
  else {
    console.error('usage: node scripts/upstream.mjs copy <version> | diff <from> <to>')
    process.exit(1)
  }
}
