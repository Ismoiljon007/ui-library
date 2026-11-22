// @vitest-environment node
import { expect, test } from 'vitest'
import { createSSRApp, defineComponent, h, mergeProps } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { dataAttr, useFocusRing, useFocusWithin, useHover, usePress } from '../../src/core'

const Harness = defineComponent({
  setup() {
    const ring = useFocusRing()
    const within = useFocusWithin()
    const hover = useHover()
    const press = usePress()
    return () =>
      h(
        'div',
        mergeProps(within.focusWithinProps, {
          'data-focus-within': dataAttr(within.isFocusWithin.value),
        }),
        [
          h(
            'button',
            mergeProps(ring.focusProps, hover.hoverProps, press.pressProps, {
              'data-focused': dataAttr(ring.isFocused.value),
              'data-focus-visible': dataAttr(ring.isFocusVisible.value),
              'data-hovered': dataAttr(hover.isHovered.value),
              'data-pressed': dataAttr(press.isPressed.value),
            }),
          ),
        ],
      )
  },
})

test('composables render on the server without touching window/document', async () => {
  const html = await renderToString(createSSRApp(Harness))
  for (const a of ['data-pressed', 'data-hovered', 'data-focused', 'data-focus-visible', 'data-focus-within'])
    expect(html).not.toContain(a)
})
