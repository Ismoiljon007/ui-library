import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
// @ts-expect-error plain .mjs script without types
import { diffTrees } from '../scripts/upstream.mjs'

let tmp: string
let oldDir: string
let newDir: string

async function put(base: string, rel: string, content: string) {
  const file = join(base, rel)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, content)
}

beforeEach(async () => {
  tmp = await mkdtemp(join(tmpdir(), 'upstream-diff-'))
  oldDir = join(tmp, 'old', 'package')
  newDir = join(tmp, 'new', 'package')
})
afterEach(() => rm(tmp, { recursive: true, force: true }))

describe('diffTrees', () => {
  test('finds added, removed and changed files', async () => {
    await put(oldDir, 'dist/components/a.css', 'x')
    await put(oldDir, 'dist/components/b.css', 'y')
    await put(newDir, 'dist/components/a.css', 'x2')
    await put(newDir, 'dist/components/c.css', 'z')
    expect(await diffTrees(oldDir, newDir)).toEqual({
      added: ['dist/components/c.css'],
      removed: ['dist/components/b.css'],
      changed: ['dist/components/a.css'],
    })
  })

  test('ignores files outside MAPPING', async () => {
    await put(oldDir, 'dist/components/a.css', 'x')
    await put(newDir, 'dist/components/a.css', 'x')
    await put(newDir, 'README.md', 'new readme')
    await put(newDir, 'dist/components/notes.txt', 'not css')
    expect(await diffTrees(oldDir, newDir)).toEqual({ added: [], removed: [], changed: [] })
  })

  test('walks mapped directories and single files, sorted', async () => {
    await put(oldDir, 'src/b.ts', '1')
    await put(newDir, 'src/b.ts', '2')
    await put(newDir, 'src/a/z.ts', '3')
    await put(newDir, 'dist/index.css', 'i')
    expect(await diffTrees(oldDir, newDir)).toEqual({
      added: ['dist/index.css', 'src/a/z.ts'],
      removed: [],
      changed: ['src/b.ts'],
    })
  })
})
