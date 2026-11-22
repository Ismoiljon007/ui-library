import { mount } from '@vue/test-utils'
import { afterEach, expect, test } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { dataAttr, useHover } from '../../src/core'

const disabled = ref(false)
const Harness = defineComponent({
  setup() {
    const { isHovered, hoverProps } = useHover({ isDisabled: disabled })
    return () => h('button', { ...hoverProps, 'data-hovered': dataAttr(isHovered.value) })
  },
})

let wrapper: ReturnType<typeof mount> | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  disabled.value = false
})
const ptr = (type: string, pointerType: string) => new PointerEvent(type, { pointerType })

test('mouse enter -> data-hovered="true"; leave -> absent', async () => {
  wrapper = mount(Harness)
  const btn = wrapper.find('button')
  btn.element.dispatchEvent(ptr('pointerenter', 'mouse'))
  await nextTick()
  expect(btn.attributes('data-hovered')).toBe('true')
  btn.element.dispatchEvent(ptr('pointerleave', 'mouse'))
  await nextTick()
  expect(btn.attributes('data-hovered')).toBeUndefined()
})

test('touch pointerenter does not hover', async () => {
  wrapper = mount(Harness)
  const btn = wrapper.find('button')
  btn.element.dispatchEvent(ptr('pointerenter', 'touch'))
  await nextTick()
  expect(btn.attributes('data-hovered')).toBeUndefined()
})

test('isDisabled blocks hover and clears an active one', async () => {
  wrapper = mount(Harness)
  const btn = wrapper.find('button')
  btn.element.dispatchEvent(ptr('pointerenter', 'mouse'))
  await nextTick()
  expect(btn.attributes('data-hovered')).toBe('true')
  disabled.value = true
  await nextTick()
  expect(btn.attributes('data-hovered')).toBeUndefined()
  btn.element.dispatchEvent(ptr('pointerenter', 'mouse'))
  await nextTick()
  expect(btn.attributes('data-hovered')).toBeUndefined()
})
