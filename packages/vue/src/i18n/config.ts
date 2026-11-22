import { computed, inject, toValue, type InjectionKey, type MaybeRefOrGetter, type Plugin, type Ref } from 'vue'
import { resolveMessages, type HeroMessages } from './messages'

export interface HeroConfig {
  locale: Readonly<Ref<string>>
  messages: Readonly<Ref<HeroMessages>>
}

export const HERO_CONFIG_KEY: InjectionKey<HeroConfig> = Symbol('heroui-config')

export const DEFAULT_LOCALE = 'en-US'

export function createHeroConfig(
  locale: MaybeRefOrGetter<string | undefined>,
  overrides?: MaybeRefOrGetter<Partial<HeroMessages> | undefined>,
): HeroConfig {
  const resolvedLocale = computed(() => toValue(locale) || DEFAULT_LOCALE)
  return {
    locale: resolvedLocale,
    messages: computed(() => resolveMessages(resolvedLocale.value, toValue(overrides))),
  }
}

export function useHeroConfig(): HeroConfig {
  return inject(HERO_CONFIG_KEY, null) ?? createHeroConfig(DEFAULT_LOCALE)
}

export function createHeroUI(
  options: { locale?: MaybeRefOrGetter<string>; messages?: Partial<HeroMessages> } = {},
): Plugin {
  return {
    install(app) {
      app.provide(HERO_CONFIG_KEY, createHeroConfig(() => toValue(options.locale), options.messages))
    },
  }
}
