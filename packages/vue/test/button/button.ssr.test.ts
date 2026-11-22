// @vitest-environment node
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { expect, test } from 'vitest'
import Button from '../../src/components/button/Button.vue'

test('renderToString works, has data-slot, no state attributes', async () => {
  const html = await renderToString(createSSRApp({ render: () => h(Button, null, () => 'Hi') }))
  expect(html).toContain('data-slot="button"')
  expect(html).not.toMatch(/data-(pressed|hovered|focused|focus-visible)/)
})
