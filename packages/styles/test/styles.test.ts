import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import tailwind from '@tailwindcss/postcss'
import { describe, expect, test } from 'vitest'
import { buttonVariants, tv } from '../src/index'

const entry = fileURLToPath(new URL('./entry.css', import.meta.url))

async function compile(source: string) {
  const result = await postcss([tailwind()]).process(source, { from: entry })
  return result.css
}

describe('@ismoiljon007/styles', () => {
  test('css/index.css compiles with Tailwind v4 and yields HeroUI classes', async () => {
    const css = await compile('@import "../css/index.css";')
    expect(css).toContain('.button--primary')
    expect(css).toContain('--accent:')
    expect(css).toContain('.dark')
    expect(css).not.toContain('--tw-enter-opacity')
  })

  test('buttonVariants default classes', () => {
    expect(buttonVariants()).toBe('button button--md button--primary')
    expect(
      buttonVariants({ variant: 'danger-soft', size: 'lg', isIconOnly: true, fullWidth: true }).split(' '),
    ).toEqual(
      expect.arrayContaining(['button--danger-soft', 'button--lg', 'button--icon-only', 'button--full-width']),
    )
  })

  test('no twMerge: conflicting classes are preserved', () => {
    expect(tv({ base: 'px-2' })({ class: 'px-4' })).toBe('px-2 px-4')
  })
})
