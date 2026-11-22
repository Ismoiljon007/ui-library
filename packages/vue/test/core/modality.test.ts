import { beforeEach, expect, test } from 'vitest'
import { dataAttr } from '../../src/core/data-attr'
import { __resetModalityForTests, useModality } from '../../src/core/modality'

beforeEach(() => __resetModalityForTests())

test('Tab -> keyboard, pointerdown -> pointer, only Shift -> unchanged', () => {
  const m = useModality()
  expect(m.value).toBeNull()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
  expect(m.value).toBe('keyboard')
  document.dispatchEvent(new PointerEvent('pointerdown'))
  expect(m.value).toBe('pointer')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }))
  expect(m.value).toBe('pointer')
})

test('modifier combos are ignored; mousedown -> pointer; click detail 0 -> virtual', () => {
  const m = useModality()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true }))
  expect(m.value).toBeNull()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', metaKey: true }))
  expect(m.value).toBeNull()
  for (const key of ['Meta', 'Control', 'Alt']) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key }))
    expect(m.value).toBeNull()
  }
  document.dispatchEvent(new MouseEvent('mousedown'))
  expect(m.value).toBe('pointer')
  document.dispatchEvent(new MouseEvent('click', { detail: 1 }))
  expect(m.value).toBe('pointer')
  document.dispatchEvent(new MouseEvent('click', { detail: 0 }))
  expect(m.value).toBe('virtual')
})

test('reset restores null and listeners stay installed once', () => {
  const m = useModality()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
  __resetModalityForTests()
  expect(m.value).toBeNull()
  expect(useModality()).toBe(m)
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
  expect(m.value).toBe('keyboard')
})

test('dataAttr', () => {
  expect(dataAttr(true)).toBe('true')
  expect(dataAttr(false)).toBeUndefined()
  expect(dataAttr(undefined)).toBeUndefined()
  expect(dataAttr(null)).toBeUndefined()
})
