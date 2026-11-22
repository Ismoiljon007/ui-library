# ui-library

Vue 3 va Nuxt uchun UI komponentlar kutubxonasi. Komponentlar [Reka UI](https://reka-ui.com) ustiga qurilgan, stillar Tailwind CSS v4 bilan yozilgan.

Paketlar:

- `@ismoiljon007/styles` — CSS va tailwind-variants ta'riflari
- `@ismoiljon007/vue` — Vue 3 komponentlari
- `@ismoiljon007/nuxt` — Nuxt moduli

## O'rnatish

Paketlar GitHub Packages'da (scope `@ismoiljon007`). Loyihangizdagi `.npmrc`:

```ini
@ismoiljon007:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

`GITHUB_TOKEN` — `read:packages` huquqli token. Keyin:

```sh
pnpm add @ismoiljon007/vue @ismoiljon007/styles
```

## Vite + Tailwind v4

```sh
pnpm add -D tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [vue(), tailwindcss()] })
```

```css
/* main.css */
@import "@ismoiljon007/styles";
```

## Nuxt

```sh
pnpm add @ismoiljon007/nuxt @ismoiljon007/vue @ismoiljon007/styles
pnpm add -D tailwindcss @tailwindcss/vite
```

`@ismoiljon007/vue` va `@ismoiljon007/styles` ham to'g'ridan-to'g'ri bog'liqlik bo'lishi kerak: aks holda TypeScript ularni ilova ildizidan topa olmaydi (`.nuxt/components.d.ts` va `import { Button } from '@ismoiljon007/vue'` TS2307 beradi).

```ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@ismoiljon007/nuxt'],
  vite: { plugins: [tailwindcss()] },
  heroui: {
    prefix: '', // komponent nomlari prefiksi
    css: true, // @ismoiljon007/styles/css ni avtomatik qo'shish
    locale: 'en-US',
  },
})
```

## HeroUIProvider va locale

Ichki matnlar (masalan, `pending` holati yoki yopish tugmasi) `locale` ga qarab tarjima qilinadi. Hozir `en-US` va `ru-RU` mavjud.

```vue
<script setup lang="ts">
import { HeroUIProvider } from '@ismoiljon007/vue'
</script>

<template>
  <HeroUIProvider locale="ru-RU">
    <RouterView />
  </HeroUIProvider>
</template>
```

Yoki butun ilova uchun plagin sifatida: `app.use(createHeroUI({ locale: 'ru-RU' }))`.

## Button

```vue
<script setup lang="ts">
import { Button } from '@ismoiljon007/vue'
</script>

<template>
  <Button variant="primary" size="md" @click="save">Saqlash</Button>
  <Button variant="outline" disabled>O'chirilgan</Button>
  <Button variant="secondary" pending>Yuklanmoqda</Button>
  <Button variant="ghost" icon-only aria-label="Sozlamalar">
    <SettingsIcon />
  </Button>
</template>
```

`variant`: `primary`, `secondary`, `tertiary`, `danger`, `danger-soft`, `ghost`, `outline`. `size`: `sm`, `md`, `lg`.

## Ishlab chiqish

```sh
pnpm install
pnpm dev          # playground
pnpm dev:ref      # reference (vizual solishtirish uchun)
pnpm build
pnpm typecheck
pnpm test         # Nuxt brauzer testi uchun Playwright Chromium kerak
pnpm test:e2e     # vizual solishtirish
pnpm test:bundle  # bundle hajmi byudjeti
pnpm changeset    # versiya o'zgarishini yozish
```

Stillar upstream'dan `node packages/styles/scripts/upstream.mjs diff <from> <to>` orqali sinxronlanadi.

### Release

`release.yml` (Changesets → GitHub Packages) hozircha **o'chiq**: u faqat repo o'zgaruvchisi `RELEASE_ENABLED` `true` bo'lganda ishlaydi. Birinchi publish'dan oldin GitHub'da Settings → Secrets and variables → Actions → Variables bo'limida `RELEASE_ENABLED` = `true` qo'ying.

Shundan keyin `main` ga har push'da Changesets versiya PR'ini ochadi yoki yangi versiyalarni chiqaradi. Paketlar token'siz alohida qadamda build qilinadi; `pnpm release` faqat `changeset publish` ni ishga tushiradi.

## Ma'lum cheklovlar

- Standart temadagi `primary` va `danger` tugmalari WCAG AA kontrastidan past (masalan, primary `#fcfcfc` / `#0485f7` ≈ 3.58:1). Kerak bo'lsa CSS o'zgaruvchilarini qayta belgilang.
- Birinchi komponent (Button) byudjeti 7 KB gzip (o'lchangan: 6.9 KB); uning katta qismi umumiy tailwind-variants dvigateli.
