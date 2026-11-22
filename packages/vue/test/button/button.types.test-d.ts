import type { ButtonVariants } from '@ismoiljon007/styles'
import { expectTypeOf, test } from 'vitest'
import type { ButtonProps } from '../../src/components/button'

test('ButtonProps variant/size match ButtonVariants', () => {
  expectTypeOf<ButtonProps['variant']>().toEqualTypeOf<ButtonVariants['variant']>()
  expectTypeOf<ButtonProps['size']>().toEqualTypeOf<ButtonVariants['size']>()
})
