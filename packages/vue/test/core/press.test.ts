import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { dataAttr, usePress } from '../../src/core'

const disabled = ref(false)
const Harness = defineComponent({
  setup() {
    const { isPressed, pressProps } = usePress({ isDisabled: disabled })
    return () => h('button', { ...pressProps, 'data-pressed': dataAttr(isPressed.value) })
  },
})

let wrapper: ReturnType<typeof mount> | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  disabled.value = false
})

function mountIt() {
  wrapper = mount(Harness, { attachTo: document.body })
  return wrapper.find('button')
}
const ptr = (type: string, init: PointerEventInit = {}) =>
  new PointerEvent(type, { bubbles: true, button: 0, pointerType: 'mouse', ...init })

test('mouse: pointerdown -> data-pressed="true", pointerup -> absent', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBe('true')
  btn.element.dispatchEvent(ptr('pointerup'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('right button (button=2) does not press', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown', { button: 2 }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('pointerleave clears pressed', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown'))
  btn.element.dispatchEvent(ptr('pointerleave'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('touch pointerdown then pointercancel clears pressed', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown', { pointerType: 'touch' }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBe('true')
  btn.element.dispatchEvent(ptr('pointercancel', { pointerType: 'touch' }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('touch pointerdown then window scroll clears pressed', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown', { pointerType: 'touch' }))
  await nextTick()
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('mouse press is not cleared by scroll', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown'))
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBe('true')
})

test('window blur clears pressed', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown'))
  await nextTick()
  window.dispatchEvent(new Event('blur'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('Enter/Space keydown -> true, keyup -> false; repeat does not change state', async () => {
  const btn = mountIt()
  for (const key of ['Enter', ' ']) {
    btn.element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    await nextTick()
    expect(btn.attributes('data-pressed')).toBe('true')
    btn.element.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }))
    await nextTick()
    expect(btn.attributes('data-pressed')).toBeUndefined()
  }
  btn.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
  btn.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('isDisabled turning true clears pressed; disabled blocks new presses', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBe('true')
  disabled.value = true
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
  btn.element.dispatchEvent(ptr('pointerdown'))
  btn.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('window listeners removed after release and on unmount', async () => {
  const add = vi.spyOn(window, 'addEventListener')
  const remove = vi.spyOn(window, 'removeEventListener')
  const btn = mountIt()
  btn.element.dispatchEvent(ptr('pointerdown', { pointerType: 'touch' }))
  await nextTick()
  const added = add.mock.calls.filter(([t]) => t === 'blur' || t === 'scroll').length
  expect(added).toBe(2)
  btn.element.dispatchEvent(ptr('pointerup', { pointerType: 'touch' }))
  await nextTick()
  expect(remove.mock.calls.filter(([t]) => t === 'blur' || t === 'scroll').length).toBe(2)
  btn.element.dispatchEvent(ptr('pointerdown'))
  await nextTick()
  wrapper!.unmount()
  wrapper = undefined
  expect(remove.mock.calls.filter(([t]) => t === 'blur' || t === 'scroll').length).toBe(3)
  add.mockRestore()
  remove.mockRestore()
})

test('keyup of a different press key does not release; keyup of the same key does', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await nextTick()
  btn.element.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBe('true')
  btn.element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})

test('keyboard press is released when the element loses focus', async () => {
  const btn = mountIt()
  btn.element.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBe('true')
  btn.element.dispatchEvent(new FocusEvent('blur'))
  await nextTick()
  expect(btn.attributes('data-pressed')).toBeUndefined()
})
