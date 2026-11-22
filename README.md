# heroui-vue

HeroUI v3 ko'rinishi Vue 3 va Nuxt uchun. Komponentlar [Reka UI](https://reka-ui.com) ustiga qurilgan; CSS `@heroui/styles` 3.2.7 dan ko'chirilgan (Apache-2.0, `packages/styles/LICENSE` va `NOTICE` ga qarang).

Paketlar:

- `@heroui-vue/styles` — HeroUI CSS va tailwind-variants ta'riflari
- `@heroui-vue/vue` — Vue 3 komponentlari
- `@heroui-vue/nuxt` — Nuxt moduli

## O'rnatish

Paketlar GitHub Packages'da. Scope hozircha vaqtinchalik `@heroui-vue` (GitHub Packages scope'ning repo egasi bilan bir xil bo'lishini talab qiladi, shuning uchun u o'zgarishi mumkin). Loyihangizdagi `.npmrc`:

```ini
@heroui-vue:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

`GITHUB_TOKEN` — `read:packages` huquqli token. Keyin:

```sh
pnpm add @heroui-vue/vue @heroui-vue/styles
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
@import "@heroui-vue/styles";
```

## Nuxt

```sh
pnpm add @heroui-vue/nuxt @heroui-vue/vue @heroui-vue/styles
pnpm add -D tailwindcss @tailwindcss/vite
```

`@heroui-vue/vue` va `@heroui-vue/styles` ham to'g'ridan-to'g'ri bog'liqlik bo'lishi kerak: aks holda TypeScript ularni ilova ildizidan topa olmaydi (`.nuxt/components.d.ts` va `import { Button } from '@heroui-vue/vue'` TS2307 beradi).

```ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@heroui-vue/nuxt'],
  vite: { plugins: [tailwindcss()] },
  heroui: {
    prefix: '', // komponent nomlari prefiksi
    css: true, // @heroui-vue/styles/css ni avtomatik qo'shish
    locale: 'en-US',
  },
})
```

## HeroUIProvider va locale

Ichki matnlar (masalan, `pending` holati yoki yopish tugmasi) `locale` ga qarab tarjima qilinadi. Hozir `en-US` va `ru-RU` mavjud.

```vue
<script setup lang="ts">
import { HeroUIProvider } from '@heroui-vue/vue'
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
import { Button } from '@heroui-vue/vue'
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
pnpm dev:ref      # reference (React HeroUI bilan solishtirish uchun)
pnpm build
pnpm typecheck
pnpm test         # Nuxt brauzer testi uchun Playwright Chromium kerak
pnpm test:e2e     # vizual solishtirish
pnpm test:bundle  # bundle hajmi byudjeti
pnpm changeset    # versiya o'zgarishini yozish
```

### Release

`release.yml` (Changesets → GitHub Packages) hozircha **o'chiq**: u faqat repo o'zgaruvchisi `RELEASE_ENABLED` `true` bo'lganda ishlaydi. Birinchi publish'dan oldin repo egasi:

1. Scope'ni tanlaydi (GitHub Packages talabi: repo egasining username yoki org nomi) va `@heroui-vue` ni repo bo'ylab almashtiradi (`package.json` lar, import'lar, `.npmrc`, shu README).
2. GitHub'da Settings → Secrets and variables → Actions → Variables bo'limida `RELEASE_ENABLED` = `true` qo'yadi.

Shundan keyin `main` ga har push'da Changesets versiya PR'ini ochadi yoki yangi versiyalarni chiqaradi. Paketlar token'siz alohida qadamda build qilinadi; `pnpm release` faqat `changeset publish` ni ishga tushiradi.

## Ma'lum cheklovlar

- Standart temadagi `primary` va `danger` tugmalari WCAG AA kontrastidan past, xuddi upstream HeroUI'dagidek (masalan, primary `#fcfcfc` / `#0485f7` ≈ 3.58:1). Kerak bo'lsa CSS o'zgaruvchilarini qayta belgilang.
- Birinchi komponent (Button) byudjeti 7 KB gzip (o'lchangan: 6.9 KB); uning katta qismi umumiy tailwind-variants dvigateli.

## Litsenziya

Apache-2.0 (`LICENSE`; har bir paket o'z `LICENSE` nusxasi bilan chiqadi). Ko'chirilgan HeroUI CSS uchun `packages/styles/NOTICE` ga qarang.
