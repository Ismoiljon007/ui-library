import { mount } from '@vue/test-utils'
import { afterEach, expect, test } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import { HeroUIProvider, createHeroUI, resolveMessages, useHeroConfig } from '../../src/i18n'

const Probe = defineComponent({
  setup() {
    const config = useHeroConfig()
    return () => h('p', { 'data-locale': config.locale.value }, `${config.messages.value.close}|${config.messages.value.loading}`)
  },
})

let wrapper: ReturnType<typeof mount> | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

test('resolveMessages: ru-RU → Закрыть, uz-UZ → Close (fallback), override ustun', () => {
  expect(resolveMessages('ru-RU').close).toBe('Закрыть')
  expect(resolveMessages('uz-UZ').close).toBe('Close')
  expect(resolveMessages('en-US', { close: 'Dismiss' }).close).toBe('Dismiss')
})

test('provider yo‘q → en-US va Close', () => {
  wrapper = mount(Probe)
  expect(wrapper.text()).toBe('Close|Loading')
  expect(wrapper.attributes('data-locale')).toBe('en-US')
})

test('<HeroUIProvider locale="ru-RU"> ichidagi bola Загрузка ni oladi; prop o‘zgarsa reaktiv yangilanadi', async () => {
  wrapper = mount(HeroUIProvider, { props: { locale: 'ru-RU' }, slots: { default: () => h(Probe) } })
  expect(wrapper.text()).toBe('Закрыть|Загрузка')
  expect(wrapper.html()).toBe('<p data-locale="ru-RU">Закрыть|Загрузка</p>')
  await wrapper.setProps({ locale: 'en-US' })
  expect(wrapper.text()).toBe('Close|Loading')
  await wrapper.setProps({ messages: { close: 'Dismiss' } })
  expect(wrapper.text()).toBe('Dismiss|Loading')
})

test('app.use(createHeroUI({ locale: "ru-RU" })) → useHeroConfig().locale.value === "ru-RU"', async () => {
  const locale = ref('ru-RU')
  const el = document.createElement('div')
  const app = createApp(Probe)
  app.use(createHeroUI({ locale }))
  app.mount(el)
  expect(el.textContent).toBe('Закрыть|Загрузка')
  expect(el.querySelector('p')?.getAttribute('data-locale')).toBe('ru-RU')
  locale.value = 'en-US'
  await nextTick()
  expect(el.textContent).toBe('Close|Loading')
  app.unmount()
})
