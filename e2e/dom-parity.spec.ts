import { expect, test } from '@playwright/test'
import { applyState, openExample, snapshotDom } from './helpers.ts'
import { manifest } from './manifest.ts'

for (const [component, examples] of Object.entries(manifest)) {
  for (const { id, states } of examples) {
    for (const state of states) {
      test(`${id} ${state}: DOM (klasslar + HeroUI data/aria atributlari) bir xil`, async ({ browser }) => {
        const snaps = []
        for (const app of ['vue', 'react'] as const) {
          const ctx = await browser.newContext()
          try {
            const page = await ctx.newPage()
            await openExample(page, app, component, 'light')
            const el = page.locator(`[data-example="${id}"] > *`).first()
            await applyState(page, el, state)
            snaps.push(await snapshotDom(el))
            if (state === 'pressed') await page.mouse.up()
          } finally {
            await ctx.close()
          }
        }
        expect(snaps[0]).toEqual(snaps[1])
      })
    }
  }
}
