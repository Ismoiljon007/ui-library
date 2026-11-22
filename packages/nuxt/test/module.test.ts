import { fileURLToPath } from 'node:url'
import { $fetch, createPage, setup, url } from '@nuxt/test-utils/e2e'
import { describe, expect, test } from 'vitest'

describe('nuxt module', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/basic', import.meta.url)),
    browser: true,
    // dev mode: production Vue builds emit no hydration mismatch diagnostics
    dev: true,
  })

  test('SSR HTML: auto-import qilingan Button va ru locale', async () => {
    const html = await $fetch<string>('/')
    expect(html).toContain('data-slot="button"')
    expect(html).toMatch(/class="button button--md button--primary"/)
    expect(html).toContain('Закрыть')
  })

  test('Review Focus #4: brauzerda hydration ogohlantirishi yo‘q', async () => {
    const page = await createPage()
    const logs: string[] = []
    const pageErrors: string[] = []
    page.on('console', m => logs.push(m.text()))
    page.on('pageerror', e => pageErrors.push(e.message))
    await page.goto(url('/'), { waitUntil: 'networkidle' })
    await page.waitForSelector('html[data-hydrated="true"]', { timeout: 10_000 })
    expect(pageErrors).toEqual([])
    expect(await page.locator('#close').textContent()).toBe('Закрыть')
    expect(logs.filter(t => /hydration/i.test(t))).toEqual([])
    await page.close()
  })
})
