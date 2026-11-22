import { expect, test, type Page } from '@playwright/test'
import { applyState, compareScreenshots, openExample, type State } from './helpers.ts'
import { manifest } from './manifest.ts'

async function shoot(page: Page, app: 'vue' | 'react', component: string, id: string, theme: 'light' | 'dark', state: State) {
  await openExample(page, app, component, theme)
  const section = page.locator(`[data-example="${id}"]`)
  await applyState(page, section.locator('> *').first(), state)
  const png = await section.screenshot({ animations: 'disabled', caret: 'hide' })
  if (state === 'pressed') await page.mouse.up()
  return png
}

for (const [component, examples] of Object.entries(manifest)) {
  for (const { id, states } of examples) {
    for (const theme of ['light', 'dark'] as const) {
      for (const state of states) {
        test(`${id} ${theme} ${state}: Vue va React piksel bo‘yicha bir xil`, async ({ browser }, testInfo) => {
          const vueCtx = await browser.newContext()
          const reactCtx = await browser.newContext()
          try {
            const [vuePng, reactPng] = await Promise.all([
              shoot(await vueCtx.newPage(), 'vue', component, id, theme, state),
              shoot(await reactCtx.newPage(), 'react', component, id, theme, state),
            ])
            const { diffRatio, diff } = compareScreenshots(reactPng, vuePng)
            if (diffRatio > 0.001) {
              await testInfo.attach('diff', { body: diff, contentType: 'image/png' })
              await testInfo.attach('vue', { body: vuePng, contentType: 'image/png' })
              await testInfo.attach('react', { body: reactPng, contentType: 'image/png' })
            }
            expect(diffRatio).toBeLessThanOrEqual(0.001)
          } finally {
            await vueCtx.close()
            await reactCtx.close()
          }
        })
      }
    }
  }
}

for (const [component, examples] of Object.entries(manifest)) {
  test(`${component}: ikkala ilovadagi data-example id’lar manifest bilan aynan bir xil`, async ({ page }) => {
    const expected = examples.map((e) => e.id).sort()
    for (const app of ['vue', 'react'] as const) {
      await openExample(page, app, component, 'light')
      const ids = await page.locator('[data-example]').evaluateAll((els) => els.map((e) => e.getAttribute('data-example')!))
      expect(ids.sort(), app).toEqual(expected)
    }
  })
}
