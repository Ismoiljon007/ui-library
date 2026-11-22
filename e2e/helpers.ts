import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Locator, Page } from '@playwright/test'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

export type State = 'default' | 'hover' | 'pressed' | 'focus'

const ORIGINS = { vue: 'http://localhost:5173', react: 'http://localhost:5174' } as const

export async function openExample(
  page: Page,
  app: 'vue' | 'react',
  component: string,
  theme: 'light' | 'dark',
): Promise<void> {
  await page.goto(`${ORIGINS[app]}/?c=${component}&theme=${theme}`)
  await page.locator('[data-example]').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

export async function applyState(page: Page, locator: Locator, state: State): Promise<void> {
  if (state === 'hover') await locator.hover()
  else if (state === 'pressed') {
    await locator.hover()
    await page.mouse.down()
  } else if (state === 'focus') await locator.focus()
}

export function compareScreenshots(a: Buffer, b: Buffer): { diffRatio: number; diff: Buffer } {
  const pa = PNG.sync.read(a)
  const pb = PNG.sync.read(b)
  if (pa.width !== pb.width || pa.height !== pb.height) return { diffRatio: 1, diff: Buffer.alloc(0) }
  const diff = new PNG({ width: pa.width, height: pa.height })
  const count = pixelmatch(pa.data, pb.data, diff.data, pa.width, pa.height, { threshold: 0.1 })
  return { diffRatio: count / (pa.width * pa.height), diff: PNG.sync.write(diff) }
}

export interface DomNode {
  tag: string
  classes: string[]
  attrs: Record<string, string>
  children: DomNode[]
}

const cssDir = fileURLToPath(new URL('../packages/styles/css', import.meta.url))

function collectHeroDataAttrs(): Set<string> {
  const out = new Set<string>()
  for (const f of readdirSync(cssDir, { recursive: true, encoding: 'utf8' })) {
    if (!f.endsWith('.css')) continue
    const css = readFileSync(join(cssDir, f), 'utf8')
    for (const m of css.matchAll(/data-[a-z-]+/g)) out.add(m[0])
  }
  return out
}

export const HERO_DATA_ATTRS: Set<string> = collectHeroDataAttrs()

export async function snapshotDom(locator: Locator): Promise<DomNode> {
  return locator.evaluate((el, allowed) => {
    const allow = new Set(allowed)
    const walk = (node: Element): DomNode => {
      const attrs: Record<string, string> = {}
      for (const a of Array.from(node.attributes)) {
        const n = a.name
        if (n === 'id' || n === 'data-rac' || n.startsWith('data-react-aria')) continue
        if (n === 'role' || n === 'type' || n === 'disabled' || n === 'tabindex' || n.startsWith('aria-') || allow.has(n)) {
          attrs[n] = a.value
        }
      }
      return {
        tag: node.tagName.toLowerCase(),
        classes: Array.from(node.classList).sort(),
        attrs,
        children: Array.from(node.children).map(walk),
      }
    }
    return walk(el)
  }, [...HERO_DATA_ATTRS])
}
