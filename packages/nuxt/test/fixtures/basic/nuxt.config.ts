import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['../../../src/module'],
  compatibilityDate: '2026-01-01',
  vite: {
    plugins: [tailwindcss()],
  },
  heroui: { locale: 'ru-RU' },
})
