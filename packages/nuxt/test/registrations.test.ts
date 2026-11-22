import { expect, test } from 'vitest'
import { componentRegistrations } from '../src/registrations'

test('componentRegistrations("") va ("Hero")', () => {
  expect(componentRegistrations('')).toContainEqual({ name: 'Button', export: 'Button', filePath: '@ismoiljon007/vue' })
  expect(componentRegistrations('Hero')).toContainEqual({ name: 'HeroButton', export: 'Button', filePath: '@ismoiljon007/vue' })
})
