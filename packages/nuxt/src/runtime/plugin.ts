import { createHeroUI } from '@ismoiljon007/vue'
import { defineNuxtPlugin, useRuntimeConfig } from '#imports'

export default defineNuxtPlugin((nuxtApp) => {
  const { locale } = useRuntimeConfig().public.heroui
  nuxtApp.vueApp.use(createHeroUI({ locale }))
})
