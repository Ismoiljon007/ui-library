import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openExample } from './helpers.ts'

for (const theme of ['light', 'dark'] as const) {
  test(`button ${theme}: axe violations yo‘q`, async ({ page }) => {
    await openExample(page, 'vue', 'button', theme)
    const r = await new AxeBuilder({ page }).include('[data-example]').analyze()
    expect(r.violations).toEqual([])
  })
}
