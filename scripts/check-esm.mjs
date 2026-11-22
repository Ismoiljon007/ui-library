// Imports every JS entry of a package's `exports` map with plain Node ESM, the way an SSR
// server (e.g. Nuxt/Nitro) loads an externalized dependency. Bundlers resolve extensionless
// and directory imports, Node does not — this catches that class of broken dist.
//
// Usage (from a package directory): node ../../scripts/check-esm.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const pkgDir = process.cwd()
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))

/** The target Node picks for `import` (conditions: node, import, default), or undefined. */
function importTarget(value) {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return undefined
  for (const [condition, target] of Object.entries(value)) {
    if (condition === 'node' || condition === 'import' || condition === 'default') {
      const resolved = importTarget(target)
      if (resolved) return resolved
    }
  }
  return undefined
}

const specifiers = []
for (const [subpath, value] of Object.entries(pkg.exports ?? {})) {
  const target = importTarget(value)
  if (!target || !/\.m?js$/.test(target)) continue
  const name = subpath === '.' ? pkg.name : `${pkg.name}${subpath.slice(1)}`
  if (!subpath.includes('*')) {
    specifiers.push(name)
    continue
  }
  // Expand a single `*` against the files that exist in dist.
  const [prefix, suffix] = target.split('*')
  const dir = join(pkgDir, prefix)
  for (const entry of existsSync(dir) ? readdirSync(dir) : []) {
    if (existsSync(join(pkgDir, `${prefix}${entry}${suffix}`))) specifiers.push(name.replace('*', entry))
  }
}

if (specifiers.length === 0) {
  console.error(`check:esm: ${pkg.name} has no JS entries in "exports"`)
  process.exit(1)
}

// Evaluated from the package directory so the package resolves itself through its own
// `exports` (self-reference), exactly as a consumer would import it.
const code = `
let failed = 0
for (const s of ${JSON.stringify(specifiers)}) {
  try { await import(s) } catch (e) { failed++; console.error(s + ': ' + (e.code ?? '') + ' ' + e.message) }
}
if (failed) process.exit(1)
`
try {
  execFileSync(process.execPath, ['--input-type=module', '-e', code], { cwd: pkgDir, stdio: 'inherit' })
} catch {
  console.error(`check:esm: ${pkg.name} is not loadable by Node ESM`)
  process.exit(1)
}
console.log(`check:esm: ${pkg.name} OK (${specifiers.length} entr${specifiers.length === 1 ? 'y' : 'ies'})`)
