import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openExample } from './helpers.ts'

async function audit(page: Page, app: 'vue' | 'react', theme: 'light' | 'dark') {
  await openExample(page, app, 'button', theme)
  const { violations } = await new AxeBuilder({ page }).include('[data-example]').analyze()
  const contrastIds: string[] = []
  for (const v of violations) {
    if (v.id !== 'color-contrast') continue
    for (const n of v.nodes) {
      const id = await page.evaluate(
        (sel) => document.querySelector(sel)?.closest('[data-example]')?.getAttribute('data-example') ?? null,
        String(n.target[0]),
      )
      contrastIds.push(id ?? `unresolved:${n.target[0]}`)
    }
  }
  return { violations, contrastIds: contrastIds.sort() }
}

// color-contrast failures come from the upstream @heroui/styles 3.2.7 default theme tokens
// (e.g. primary #fcfcfc on #0485f7 ≈ 3.58:1). We match upstream pixel-for-pixel by design;
// consumers can override the tokens via CSS variables. So: every other rule must be clean on
// Vue, and Vue's contrast failures must be exactly the same examples as React's.
for (const theme of ['light', 'dark'] as const) {
  test(`button ${theme}: axe violations yo‘q (color-contrast React bilan bir xil)`, async ({ browser }) => {
    const vueCtx = await browser.newContext()
    const reactCtx = await browser.newContext()
    try {
      const vue = await audit(await vueCtx.newPage(), 'vue', theme)
      const react = await audit(await reactCtx.newPage(), 'react', theme)
      expect(vue.violations.filter((v) => v.id !== 'color-contrast')).toEqual([])
      console.log(`contrast ${theme} vue:`, vue.contrastIds.join(','), '| react:', react.contrastIds.join(','))
      expect(vue.contrastIds).toEqual(react.contrastIds)
    } finally {
      await vueCtx.close()
      await reactCtx.close()
    }
  })
}
