import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import Button from '../../src/components/button/Button.vue'

async function fire(el: Element) {
  el.dispatchEvent(new PointerEvent('pointerdown', { button: 0, pointerType: 'mouse', bubbles: true }))
  el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  await nextTick()
}

describe('Button', () => {
  test('default: <button type="button" data-slot="button"> and button classes', () => {
    const w = mount(Button, { slots: { default: 'Save' } })
    expect(w.element.tagName).toBe('BUTTON')
    expect(w.attributes('type')).toBe('button')
    expect(w.attributes('data-slot')).toBe('button')
    expect(w.classes()).toEqual(['button', 'button--md', 'button--primary'])
  })

  test('native button mirrors React Aria: tabindex="0" unless natively disabled (pending stays focusable)', () => {
    expect(mount(Button).attributes('tabindex')).toBe('0')
    expect(mount(Button, { props: { pending: true } }).attributes('tabindex')).toBe('0')
    expect(mount(Button, { props: { disabled: true } }).attributes('tabindex')).toBeUndefined()
  })

  test('variant/size/full-width/icon-only classes', () => {
    const w = mount(Button, {
      props: { variant: 'danger-soft', size: 'lg', fullWidth: true, iconOnly: true },
    })
    for (const c of ['button--danger-soft', 'button--lg', 'button--full-width', 'button--icon-only'])
      expect(w.classes()).toContain(c)
  })

  test('class="mt-4" merges with button classes', () => {
    const w = mount(Button, { attrs: { class: 'mt-4' } })
    expect(w.classes()).toEqual(expect.arrayContaining(['button', 'button--primary', 'mt-4']))
  })

  test('emits click', async () => {
    const w = mount(Button)
    await w.trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
  })

  test('disabled: native disabled, data-disabled, no click, no hover/press attrs', async () => {
    const w = mount(Button, { props: { disabled: true } })
    expect(w.attributes('disabled')).toBeDefined()
    expect(w.attributes('data-disabled')).toBe('true')
    await fire(w.element)
    expect(w.emitted('click')).toBeUndefined()
    expect(w.attributes('data-pressed')).toBeUndefined()
    expect(w.attributes('data-hovered')).toBeUndefined()
  })

  test('pending: aria-disabled, data-pending, not natively disabled, no click, submit -> button', async () => {
    const w = mount(Button, { props: { pending: true, type: 'submit' } })
    expect(w.attributes('aria-disabled')).toBe('true')
    expect(w.attributes('data-pending')).toBe('true')
    expect(w.attributes('disabled')).toBeUndefined()
    expect(w.attributes('data-disabled')).toBeUndefined()
    expect(w.attributes('type')).toBe('button')
    await fire(w.element)
    expect(w.emitted('click')).toBeUndefined()
    expect(w.attributes('data-pressed')).toBeUndefined()
    expect(w.attributes('data-hovered')).toBeUndefined()
  })

  test('type="submit" stays submit when not pending', () => {
    expect(mount(Button, { props: { type: 'submit' } }).attributes('type')).toBe('submit')
  })

  test('default button inside <form> does not submit', async () => {
    let submitted = 0
    const Form = defineComponent({
      render: () =>
        h('form', { onSubmit: (e: Event) => { e.preventDefault(); submitted++ } }, [h(Button, null, () => 'Go')]),
    })
    const w = mount(Form, { attachTo: document.body })
    await w.find('button').trigger('click')
    expect(submitted).toBe(0)
    w.unmount()
  })

  test('pointerdown (mouse) -> data-pressed; pointerenter (mouse) -> data-hovered', async () => {
    const w = mount(Button)
    await w.trigger('pointerdown', { button: 0, pointerType: 'mouse' })
    expect(w.attributes('data-pressed')).toBe('true')
    await w.trigger('pointerenter', { pointerType: 'mouse' })
    expect(w.attributes('data-hovered')).toBe('true')
    await w.trigger('pointerup', { pointerType: 'mouse' })
    expect(w.attributes('data-pressed')).toBeUndefined()
  })

  test('focus -> data-focused', async () => {
    const w = mount(Button, { attachTo: document.body })
    await w.trigger('focus')
    expect(w.attributes('data-focused')).toBe('true')
    w.unmount()
  })

  test('as="a" disabled: aria-disabled, defaultPrevented, no emit', async () => {
    const w = mount(Button, { props: { as: 'a', disabled: true }, attrs: { href: '/x' } })
    expect(w.attributes('aria-disabled')).toBe('true')
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true })
    w.element.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('click')).toBeUndefined()
  })

  test('asChild + RouterLink stub: child gets button classes and data-slot', () => {
    const RouterLink = defineComponent({ render() { return h('a', { href: '/x' }, this.$slots.default?.()) } })
    const w = mount(Button, { props: { asChild: true }, slots: { default: () => h(RouterLink, null, () => 'Go') } })
    expect(w.element.tagName).toBe('A')
    expect(w.attributes('data-slot')).toBe('button')
    expect(w.classes()).toContain('button')
  })

  test(':as = RouterLink/NuxtLink-like component: stays a link (no role=button, no forced tabindex, no key activation)', async () => {
    const RouterLink = defineComponent({ render() { return h('a', { href: '/x' }, this.$slots.default?.()) } })
    const w = mount(Button, { props: { as: RouterLink }, slots: { default: 'Go' } })
    expect(w.element.tagName).toBe('A')
    expect(w.attributes('data-slot')).toBe('button')
    expect(w.classes()).toContain('button')
    expect(w.attributes('role')).toBeUndefined()
    expect(w.attributes('tabindex')).toBeUndefined()
    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    w.element.dispatchEvent(space)
    expect(space.defaultPrevented).toBe(false) // Space keeps scrolling the page, as on any link
    w.element.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }))
    w.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    expect(w.emitted('click')).toBeUndefined() // the browser's own Enter activation is the only click
    w.element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(w.emitted('click')).toHaveLength(1)
  })

  test(':as = component, disabled: aria-disabled, click prevented, no emit', () => {
    const RouterLink = defineComponent({ render() { return h('a', { href: '/x' }, this.$slots.default?.()) } })
    const w = mount(Button, { props: { as: RouterLink, disabled: true } })
    expect(w.attributes('aria-disabled')).toBe('true')
    expect(w.attributes('role')).toBeUndefined()
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true })
    w.element.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('click')).toBeUndefined()
  })

  test('as="div": role=button, tabindex=0, Enter -> click', async () => {
    const w = mount(Button, { props: { as: 'div' } })
    expect(w.attributes('role')).toBe('button')
    expect(w.attributes('tabindex')).toBe('0')
    await w.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('click')).toHaveLength(1)
  })

  test.each([{ disabled: true }, { pending: true }, {}])(
    'asChild link with own onClick (RouterLink-like) %j',
    async (props) => {
      const navigate = vi.fn()
      const Link = defineComponent({
        render() {
          return h('a', { href: '/x', onClick: (e: MouseEvent) => { if (e.defaultPrevented) return; navigate() } }, 'Go')
        },
      })
      const w = mount(Button, { props: { asChild: true, ...props }, slots: { default: () => h(Link) } })
      w.element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      const active = Object.keys(props).length === 0
      expect(navigate).toHaveBeenCalledTimes(active ? 1 : 0)
      expect(w.emitted('click')?.length ?? 0).toBe(active ? 1 : 0)
    },
  )

  test('as="div": Space activates on keyup only, no repeat', async () => {
    const w = mount(Button, { props: { as: 'div' } })
    const down = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    w.element.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    expect(w.emitted('click')).toBeUndefined()
    w.element.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }))
    expect(w.emitted('click')).toHaveLength(1)
  })

  test('as="div": Enter with repeat does not click again', async () => {
    const w = mount(Button, { props: { as: 'div' } })
    w.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    w.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }))
    expect(w.emitted('click')).toHaveLength(1)
  })

  test('inactive click gate follows the element when `as` changes', async () => {
    const outside = vi.fn()
    document.addEventListener('click', outside)
    const w = mount(Button, { props: { as: 'div', pending: true }, attachTo: document.body })
    await w.setProps({ as: 'span' })
    expect(w.element.tagName).toBe('SPAN')
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true })
    w.element.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    expect(outside).not.toHaveBeenCalled() // stopped in capture phase on the new element
    expect(w.emitted('click')).toBeUndefined()
    w.unmount()
    document.removeEventListener('click', outside)
  })

  // Vue's event invoker stamps an event with the current time in the first Vue handler that sees
  // it; any other Vue handler for that event on the same element, attached in that same
  // millisecond, then skips it. Native clicks right after mount (testing-library's fireEvent,
  // el.click()) hit this unless Button keeps a single Vue click handler. The clock is pinned so
  // mount and click always share one millisecond.
  describe('native click in the same millisecond as mount', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] })
    })
    afterEach(() => {
      vi.useRealTimers()
    })

    const click = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))

    test('emits click exactly once', () => {
      const w = mount(Button, { slots: { default: 'Go' } })
      click(w.element)
      expect(w.emitted('click')).toHaveLength(1)
    })

    test('el.click() emits exactly once', () => {
      const w = mount(Button)
      ;(w.element as HTMLElement).click()
      expect(w.emitted('click')).toHaveLength(1)
    })

    test('as="div": Enter emits exactly once', () => {
      const w = mount(Button, { props: { as: 'div' } })
      w.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      expect(w.emitted('click')).toHaveLength(1)
    })

    test.each([{ disabled: true }, { pending: true }, {}])('asChild RouterLink-like link %j', (props) => {
      const navigate = vi.fn()
      const Link = defineComponent({
        render() {
          return h('a', { href: '/x', onClick: (e: MouseEvent) => { if (e.defaultPrevented) return; navigate() } }, 'Go')
        },
      })
      const w = mount(Button, { props: { asChild: true, ...props }, slots: { default: () => h(Link) } })
      click(w.element)
      const active = Object.keys(props).length === 0
      expect(navigate).toHaveBeenCalledTimes(active ? 1 : 0)
      expect(w.emitted('click')?.length ?? 0).toBe(active ? 1 : 0)
    })

    test('disabled / pending: no emit, default prevented', () => {
      for (const props of [{ disabled: true, as: 'a' }, { pending: true }]) {
        const w = mount(Button, { props })
        const ev = new MouseEvent('click', { bubbles: true, cancelable: true })
        w.element.dispatchEvent(ev)
        expect(ev.defaultPrevented).toBe(true)
        expect(w.emitted('click')).toBeUndefined()
      }
    })
  })
})
