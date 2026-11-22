import { expect, test } from 'vitest'
import * as components from '../src/components/button'
import * as lib from '../src/index'
import { componentNames } from '../src/components'

const isComponent = (v: unknown) => typeof v === 'object' && v !== null && ('setup' in v || 'render' in v || '__name' in v)

test('every componentNames entry is exported from index as a Vue component', () => {
  for (const name of componentNames) {
    expect(name in lib, name).toBe(true)
    expect(isComponent((lib as Record<string, unknown>)[name]), name).toBe(true)
  }
})

test('every component exported from index is in componentNames', () => {
  const exported = Object.entries(lib).filter(([, v]) => isComponent(v)).map(([k]) => k)
  expect([...exported].sort()).toEqual([...componentNames].sort())
  expect(components.Button).toBe(lib.Button)
})
