<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'
import { provide } from 'vue'
import { DEFAULT_LOCALE, HERO_CONFIG_KEY, createHeroConfig } from './config'
import type { HeroMessages } from './messages'

const props = withDefaults(defineProps<{ locale?: string; messages?: Partial<HeroMessages> }>(), {
  locale: DEFAULT_LOCALE,
  messages: undefined,
})

provide(
  HERO_CONFIG_KEY,
  createHeroConfig(
    () => props.locale,
    () => props.messages,
  ),
)
</script>

<template>
  <ConfigProvider :locale="props.locale">
    <slot />
  </ConfigProvider>
</template>
