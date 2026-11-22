import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { defineComponent, h } from 'vue'
import { dataAttr, useFocusRing, useFocusWithin } from '../../src/core'
import { __resetModalityForTests } from '../../src/core/modality'

const RingHarness = defineComponent({
  setup() {
    const { isFocused, isFocusVisible, focusProps } = useFocusRing()
    return () =>
      h('button', {
        ...focusProps,
        'data-focus-visible': dataAttr(isFocusVisible.value),
        'data-focused': dataAttr(isFocused.value),
      })
  },
})

const WithinHarness = defineComponent({
  setup() {
    const { isFocusWithin, focusWithinProps } = useFocusWithin()
    return () =>
      h('div', { ...focusWithinProps, 'data-focus-within': dataAttr(isFocusWithin.value) }, [
        h('input', { id: 'a' }),
        h('input', { id: 'b' }),
      ])
  },
})

let wrapper: ReturnType<typeof mount> | undefined
beforeEach(() => __resetModalityForTests())
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

function mountRing() {
  wrapper = mount(RingHarness, { attachTo: document.body })
  return wrapper.find('button')
}

test('focus after keyboard -> data-focus-visible="true"', async () => {
  const btn = mountRing()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
  ;(btn.element as HTMLElement).focus()
  await wrapper!.vm.$nextTick()
  expect(btn.attributes('data-focused')).toBe('true')
  expect(btn.attributes('data-focus-visible')).toBe('true')
})

test('focus after pointerdown -> data-focused present, data-focus-visible absent', async () => {
  const btn = mountRing()
  document.dispatchEvent(new PointerEvent('pointerdown'))
  ;(btn.element as HTMLElement).focus()
  await wrapper!.vm.$nextTick()
  expect(btn.attributes('data-focused')).toBe('true')
  expect(btn.attributes('data-focus-visible')).toBeUndefined()
})

test('programmatic focus (modality null) -> data-focus-visible="true"', async () => {
  const btn = mountRing()
  ;(btn.element as HTMLElement).focus()
  await wrapper!.vm.$nextTick()
  expect(btn.attributes('data-focus-visible')).toBe('true')
})

test('keyboard while focused turns focus-visible on', async () => {
  const btn = mountRing()
  document.dispatchEvent(new PointerEvent('pointerdown'))
  ;(btn.element as HTMLElement).focus()
  await wrapper!.vm.$nextTick()
  expect(btn.attributes('data-focus-visible')).toBeUndefined()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
  await wrapper!.vm.$nextTick()
  expect(btn.attributes('data-focus-visible')).toBe('true')
})

test('blur removes both attributes', async () => {
  const btn = mountRing()
  ;(btn.element as HTMLElement).focus()
  await wrapper!.vm.$nextTick()
  ;(btn.element as HTMLElement).blur()
  await wrapper!.vm.$nextTick()
  expect(btn.attributes('data-focused')).toBeUndefined()
  expect(btn.attributes('data-focus-visible')).toBeUndefined()
})

test('focus-within: inside focus, a->b keeps it, outside removes it', async () => {
  const out = document.createElement('button')
  document.body.appendChild(out)
  wrapper = mount(WithinHarness, { attachTo: document.body })
  const root = wrapper.find('div')
  const a = wrapper.find('#a').element as HTMLElement
  const b = wrapper.find('#b').element as HTMLElement
  expect(root.attributes('data-focus-within')).toBeUndefined()
  a.focus()
  await wrapper.vm.$nextTick()
  expect(root.attributes('data-focus-within')).toBe('true')
  b.focus()
  await wrapper.vm.$nextTick()
  expect(root.attributes('data-focus-within')).toBe('true')
  out.focus()
  await wrapper.vm.$nextTick()
  expect(root.attributes('data-focus-within')).toBeUndefined()
  out.remove()
})
