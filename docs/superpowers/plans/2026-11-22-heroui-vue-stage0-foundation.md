# HeroUI Vue — 0-bosqich (poydevor + Button) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Monorepo, HeroUI CSS nusxasi, core composable'lar, i18n, Button komponenti, playground + React etalon, vizual/DOM/a11y/bundle testlari, Nuxt module skeleti va publish pipeline — ya'ni keyingi 72 komponent quriladigan to'liq ishlaydigan poydevor.

**Architecture:** pnpm monorepo: `packages/styles` (upstream `@heroui/styles@3.2.7` CSS + `tv()` nusxasi), `packages/vue` (Reka UI ustidagi Vue komponentlari + React Aria atributlarini qo'yuvchi core composable'lar), `packages/nuxt` (module). `playground/` (Vue) va `reference/` (asl `@heroui/react`) bir xil misollarni ko'rsatadi; `e2e/` ularni Playwright bilan piksel va DOM darajasida solishtiradi. Button — butun zanjirni (CSS → composable → komponent → build → Nuxt SSR → vizual test) uchidan-uchiga isbotlovchi birinchi komponent.

**Tech Stack:** Node 24, pnpm 12, TypeScript 5.9.3, Vue 3.5.46, reka-ui 2.11.0, Tailwind CSS 4.3.5, tailwind-variants 3.3.1 (`/lite`), Vite 8.3.8, Vitest 5.1.1 + happy-dom 21 + @vue/test-utils 2.6.0, Playwright 1.65.1 + @axe-core/playwright 4.14.0 + pixelmatch 7 + pngjs 7, Nuxt 4.6.4 + @nuxt/module-builder 1.0.4 + @nuxt/test-utils 4.4.0, Changesets 3.

**Spec:** `docs/superpowers/specs/2026-11-22-heroui-vue-design.md`

## Global Constraints

- Upstream manba: `@heroui/styles@3.2.7`; vizual etalon: `@heroui/react@3.2.7` (peer'lari: `react-aria-components@1.22.1`, `react-aria@^3.53.1`, `@react-aria/utils@^3.34.1`, `@react-aria/ssr@^3.10.1`, `@internationalized/date@^3.12.4`, `react`/`react-dom` 19.3.1).
- Vue ≥ 3.5, faqat Composition API + `<script setup lang="ts">`, TypeScript strict. Options API yo'q.
- TypeScript **5.9.3** hamma joyda (`@nuxt/module-builder@1.0.4` `typescript ^5.9.3` talab qiladi; TS 7 ishlatilmaydi).
- Tailwind CSS v4 (4.3.5) — iste'molchi o'zi build qiladi; HeroUI CSS fayllariga faqat UPSTREAM.md da qayd etilgan o'zgarishlar.
- Litsenziya Apache-2.0: `LICENSE` saqlanadi, `NOTICE` qo'shiladi, har o'zgartirilgan faylning boshida bir qatorli izoh: `/* Modified by heroui-vue: <nima o'zgardi> */`.
- `tv()` faqat `tailwind-variants/lite` dan (tailwind-merge yo'q). `tw-animate-css` bog'liqlik emas.
- Holat atributlari (`data-pressed`, `data-hovered`, `data-focused`, `data-focus-visible`, `data-focus-within`, `data-disabled`, `data-pending`, …) yoqilganda qiymati aynan `"true"`, o'chganda **atribut umuman yo'q** (hech qachon `"false"`). Sabab: HeroUI CSS `[data-pressed="true"]` ni tekshiradi, React Aria `|| undefined` qo'yadi.
- Focus-visible qoidasi (React Aria bilan bir xil): element fokusda va oxirgi modality `pointer` **emas** → `data-focus-visible="true"`.
- Nomlash: tekis nomlar (`CardHeader`). HeroUI'dagi `isX` boolean prop → Vue'da `x` (`isIconOnly` → `iconOnly` / `icon-only`, `isDisabled` → `disabled`, `isPending` → `pending`). `onPress` → `@click`.
- IDlar faqat Vue `useId()` orqali. Server'da `window`/`document` ga murojaat yo'q (setup ichida ham).
- UI/screen reader matnlari faqat `packages/vue/src/i18n` lug'atlaridan; default locale `en-US`, qo'shimcha `ru-RU`.
- Paketlar: `@heroui-vue/styles`, `@heroui-vue/vue`, `@heroui-vue/nuxt` (scope vaqtincha). ESM only, `"sideEffects": ["**/*.css"]`.
- Kutubxona paketlarida React, framer-motion, GSAP, motion-v bog'liqligi yo'q.
- Brauzerlar: Safari 16.4+, Chrome 111+, Firefox 128+. Nuxt `>=3.13`, test Nuxt 4.6.x da.

## Review Focus

1. **Touch'da bosib, keyin scroll qilish** — `data-pressed` darhol o'chishi kerak (brauzer `pointercancel` yuboradi), tugma "bosilgan" holatda qotib qolmasin. → Task 4 testi.
2. **Disabled / pending tugma** — hover/press atributlari qo'yilmaydi, `click` emit bo'lmaydi; pending tugma fokuslanadigan qoladi (`aria-disabled="true"`, native `disabled` emas), `type="submit"` pending paytida `button` bo'ladi. → Task 6 testi.
3. **Tugma link sifatida (`as="a"` / `asChild` + `RouterLink`)** — disabled bo'lsa navigatsiya to'xtaydi (`preventDefault`), `aria-disabled="true"`. → Task 6 testi.
4. **SSR** — server HTML'da holat atributlari yo'q, hydration ogohlantirishi yo'q, `document` yo'q muhitda render xatosiz. → Task 6 (node env) va Task 10 (Nuxt brauzer) testlari.
5. **Foydalanuvchi `class` bergan holat** — `<Button class="mt-4">` da `button`, variant klasslari va `mt-4` hammasi bor (twMerge yo'q, hech biri yo'qolmaydi); `<form>` ichida default `type="button"` formani yubormaydi. → Task 6 testi.

---

## Fayl tuzilmasi

```
heroui-vue/
  package.json  pnpm-workspace.yaml  tsconfig.base.json  .gitignore  .npmrc  README.md
  .changeset/config.json
  .github/workflows/ci.yml  .github/workflows/release.yml
  packages/styles/
    package.json  LICENSE  NOTICE  UPSTREAM.md  tsconfig.json
    css/            # upstream dist/*.css nusxasi (index.css, base/, components/, themes/, utilities/, variants/)
    src/            # upstream src/ nusxasi (index.ts, utils/, components/*/*.styles.ts)
    scripts/upstream.mjs          # copy + diff buyruqlari
    test/styles.test.ts  test/upstream-diff.test.ts
  packages/vue/
    package.json  vite.config.ts  vitest.config.ts  tsconfig.json  tsconfig.build.json
    src/index.ts  src/components.ts
    src/core/{data-attr,modality,use-focus-ring,use-focus-within,use-hover,use-press,index}.ts
    src/i18n/{messages,config,index}.ts  src/i18n/HeroUIProvider.vue
    src/components/button/{Button.vue,index.ts}
    test/core/*.test.ts  test/i18n/*.test.ts  test/button/*.test.ts
    test/bundle/{bundle.test.ts, fixtures/baseline/*, fixtures/button/*}
  packages/nuxt/
    package.json  src/module.ts  src/registrations.ts  src/runtime/plugin.ts
    test/registrations.test.ts  test/module.test.ts  test/fixtures/basic/{nuxt.config.ts,app.vue,assets/main.css,package.json}
  playground/   # Vite + Vue: index.html, src/{main.ts,App.vue,example.css}, src/pages/ButtonPage.vue
  reference/    # Vite + React: index.html, src/{main.tsx,App.tsx,example.css}, src/pages/ButtonPage.tsx
  e2e/          # package.json, playwright.config.ts, manifest.ts, helpers.ts, visual.spec.ts, dom-parity.spec.ts, a11y.spec.ts
```

---

### Task 1: Monorepo va `packages/styles` (HeroUI CSS nusxasi)

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.npmrc`
- Create: `packages/styles/{package.json,tsconfig.json,LICENSE,NOTICE,UPSTREAM.md,scripts/upstream.mjs}`, `packages/styles/css/**`, `packages/styles/src/**` (skript orqali)
- Test: `packages/styles/test/styles.test.ts`

**Interfaces:**
- Produces: `@heroui-vue/styles` paketi. Exports (upstream kalitlari saqlanadi, yo'llar o'zgaradi):
  `"."` → `{ style: ./css/index.css, types: ./dist/index.d.ts, import: ./dist/index.js }`, `"./css"` → `./css/index.css`, `"./base"` → `./css/base/base.css`, `"./components/*.css"` → `./css/components/*.css`, `"./components/*"` → `./dist/components/*/index.js`, `"./themes/default"` → `./css/themes/default/index.css`, `"./utilities"` → `./css/utilities/index.css`, `"./variants"` → `./css/variants/index.css`, `"./min.css"` → `./dist/heroui-vue.min.css`.
- Produces: JS: `buttonVariants` va upstream'dagi barcha `*Variants`, `type ButtonVariants`, `tv`, `cn`, `type VariantProps` (hammasi `tailwind-variants/lite` dan).
- Produces: `scripts/upstream.mjs` eksportlari: `MAPPING: Array<{ from: string; to: string }>`, `fetchUpstream(version: string, dir: string): Promise<string>` (npm pack + extract, `package/` yo'lini qaytaradi), CLI `node scripts/upstream.mjs copy <version>`.

- [ ] **Step 1: `git init`, mavjud spec'ni birinchi commit qilish**

Run: `cd /Users/macbookair/heroui-vue && git init -b main && git add docs && git commit -m "docs: add heroui-vue design spec"`
Expected: `1 file changed`.

- [ ] **Step 2: Root fayllar**

`pnpm-workspace.yaml`: `packages/*`, `playground`, `reference`, `e2e`. Root `package.json`: `"private": true`, `"type": "module"`, `"packageManager": "pnpm@12.16.1"`, `"engines": { "node": ">=24" }`, scripts: `build` = `pnpm -r --filter "./packages/**" build`, `test` = `pnpm -r --filter "./packages/**" test`, `typecheck` = `pnpm -r typecheck`, `dev` = `pnpm --filter playground dev`, `dev:ref` = `pnpm --filter reference dev`, `test:e2e` = `pnpm --filter e2e test`, `test:bundle` = `pnpm --filter @heroui-vue/vue test:bundle`. devDependencies: `typescript@5.9.3`. `tsconfig.base.json`: `strict`, `target ES2022`, `module ESNext`, `moduleResolution bundler`, `verbatimModuleSyntax`, `skipLibCheck`, `noUncheckedIndexedAccess`. `.gitignore`: `node_modules`, `dist`, `.nuxt`, `.output`, `test-results`, `playwright-report`.

- [ ] **Step 3: `scripts/upstream.mjs` — `MAPPING`, `fetchUpstream`, `copy` buyrug'i**

`MAPPING` (upstream `package/` ichidan → `packages/styles/`):
`dist/index.css → css/index.css`, `dist/base → css/base`, `dist/components/*.css (index.css bilan) → css/components`, `dist/themes → css/themes`, `dist/utilities → css/utilities`, `dist/variants → css/variants`, `src → src`, `LICENSE → LICENSE`.
`copy` mapping bo'yicha ko'chiradi va ikki o'zgarishni qo'llaydi: (a) `css/index.css` dan `@import "tw-animate-css";` qatori va uning ustidagi izoh olib tashlanadi; (b) `src/**/*.ts` dagi `from "tailwind-variants"` → `from "tailwind-variants/lite"`. O'zgargan har faylga `/* Modified by heroui-vue: … */` sarlavhasi qo'shiladi. `fetchUpstream` `npm pack @heroui/styles@<v> --pack-destination <dir>` + `tar -xzf`.

- [ ] **Step 4: Ko'chirish**

Run: `cd packages/styles && node scripts/upstream.mjs copy 3.2.7 && ls css/components/*.css | wc -l && grep -rl 'from "tailwind-variants"' src | wc -l`
Expected: `86` (85 komponent CSS + `index.css`, upstream'dagidek), keyin `0`.

- [ ] **Step 5: `package.json`, `NOTICE`, `UPSTREAM.md`**

`package.json`: name `@heroui-vue/styles`, version `0.0.0`, `"type": "module"`, exports (Interfaces'dagidek), `"files": ["css", "dist", "src", "LICENSE", "NOTICE"]`, `"sideEffects": ["**/*.css"]`, dependencies `tailwind-variants@3.3.1`, peerDependencies `tailwindcss >=4.0.0`, devDependencies `tailwindcss@4.3.5`, `@tailwindcss/cli@4.3.5`, `@tailwindcss/postcss@4.3.5`, `postcss`, `vitest@5.1.1`. Scripts: `build` = `tsc -p tsconfig.json && tailwindcss -i ./css/index.css -o ./dist/heroui-vue.min.css --minify`, `test` = `vitest run`, `typecheck` = `tsc --noEmit -p tsconfig.json`. `tsconfig.json`: `src/` → `dist/`, `declaration: true`.
`NOTICE`: "This product includes software developed by HeroUI (https://heroui.com), @heroui/styles 3.2.7, licensed under Apache-2.0." `UPSTREAM.md`: versiya, sana, MAPPING jadvali, ikki o'zgarish ro'yxati.

- [ ] **Step 6: Failing testlarni yozish — `test/styles.test.ts`**

```ts
test('css/index.css Tailwind v4 bilan xatosiz compile bo‘ladi va HeroUI klasslarini beradi', async () => {
  const css = await compile('@import "../css/index.css";')   // postcss([tailwind()]).process(..., { from: test/entry.css })
  expect(css).toContain('.button--primary')
  expect(css).toContain('--accent:')
  expect(css).toContain('.dark')
  expect(css).not.toContain('tw-animate')
})
test('buttonVariants default klasslari', () => {
  expect(buttonVariants()).toBe('button button--md button--primary')
  expect(buttonVariants({ variant: 'danger-soft', size: 'lg', isIconOnly: true, fullWidth: true }).split(' '))
    .toEqual(expect.arrayContaining(['button--danger-soft', 'button--lg', 'button--icon-only', 'button--full-width']))
})
test('twMerge yo‘q: ziddiyatli klasslar ham saqlanadi', () => {
  expect(tv({ base: 'px-2' })({ class: 'px-4' })).toBe('px-2 px-4')
})
// Eslatma: tailwind-variants 3.3.1 da `cn(...)` satr emas, funksiya qaytaradi (`cn('a','b')()` → 'a b') — upstream re-export'i shunday qoladi.
```

- [ ] **Step 7: `pnpm install`, testni ishga tushirish**

Run: `pnpm install && pnpm --filter @heroui-vue/styles test`
Expected: PASS (lite `tv` natijasi oldindan tekshirilgan: `buttonVariants()` → `"button button--md button--primary"`).

- [ ] **Step 8: Build**

Run: `pnpm --filter @heroui-vue/styles build && grep -c "button--primary" packages/styles/dist/heroui-vue.min.css && ls packages/styles/dist/components/button/index.js`
Expected: son ≥ 1, fayl mavjud.

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "feat(styles): copy @heroui/styles 3.2.7 with lite tv and without tw-animate"
```

---

### Task 2: `upstream.mjs diff` — yangi HeroUI versiyasini solishtirish

**Files:**
- Modify: `packages/styles/scripts/upstream.mjs`
- Test: `packages/styles/test/upstream-diff.test.ts`

**Interfaces:**
- Consumes: `MAPPING`, `fetchUpstream` (Task 1).
- Produces: `diffTrees(oldDir: string, newDir: string): Promise<{ added: string[]; removed: string[]; changed: string[] }>` (faqat MAPPING'dagi yo'llar, yo'llar `package/` ga nisbatan, saralangan). CLI: `node scripts/upstream.mjs diff <from> <to>` — ikkala versiyani yuklab, ro'yxatni va `git diff --no-index` natijasini chiqaradi; farq yo'q bo'lsa `No upstream changes` va exit 0.

- [ ] **Step 1: Failing test**

```ts
test('diffTrees qo‘shilgan, o‘chirilgan va o‘zgargan fayllarni topadi', async () => {
  // tmp/old/package/dist/components/a.css='x', b.css='y'; tmp/new/package/dist/components/a.css='x2', c.css='z'
  expect(await diffTrees(oldDir, newDir)).toEqual({
    added: ['dist/components/c.css'], removed: ['dist/components/b.css'], changed: ['dist/components/a.css'],
  })
})
test('MAPPING tashqarisidagi fayllar e’tiborga olinmaydi', async () => {
  // faqat new/package/README.md farq qiladi
  expect(await diffTrees(oldDir, newDir)).toEqual({ added: [], removed: [], changed: [] })
})
```

- [ ] **Step 2: Run → FAIL** (`diffTrees is not a function`). Run: `pnpm --filter @heroui-vue/styles test upstream-diff`
- [ ] **Step 3: `diffTrees` va `diff` buyrug'ini yozish**
- [ ] **Step 4: Run → PASS**, keyin tarmoq bilan tekshirish: `node packages/styles/scripts/upstream.mjs diff 3.2.7 3.2.7` → `No upstream changes`.
- [ ] **Step 5: Commit** — `git commit -am "feat(styles): add upstream diff command"`

---

### Task 3: Core — `dataAttr`, modality, `useFocusRing`, `useFocusWithin`

**Files:**
- Create: `packages/vue/{package.json,tsconfig.json,vitest.config.ts}`, `packages/vue/src/core/{data-attr,modality,use-focus-ring,use-focus-within,index}.ts`
- Test: `packages/vue/test/core/{modality,focus}.test.ts`

**Interfaces:**
- Produces:
  - `dataAttr(value: boolean | null | undefined): 'true' | undefined`
  - `type Modality = 'keyboard' | 'pointer' | 'virtual'`; `useModality(): Readonly<ShallowRef<Modality | null>>`; `__resetModalityForTests(): void`
  - `useFocusRing(): { isFocused: Readonly<Ref<boolean>>; isFocusVisible: Readonly<Ref<boolean>>; focusProps: { onFocus(e: FocusEvent): void; onBlur(e: FocusEvent): void } }`
  - `useFocusWithin(): { isFocusWithin: Readonly<Ref<boolean>>; focusWithinProps: { onFocusin(e: FocusEvent): void; onFocusout(e: FocusEvent): void } }`

`packages/vue/package.json` (shu task'da yaratiladi, Task 6 build qismini to'ldiradi): name `@heroui-vue/vue`, `"type": "module"`, `"sideEffects": ["**/*.css"]`, peerDependencies `vue >=3.5.0`, dependencies `reka-ui@2.11.0`, `@heroui-vue/styles: workspace:*`, devDependencies `vue@3.5.46`, `vitest@5.1.1`, `happy-dom@21.0.4`, `@vue/test-utils@2.6.0`, `@vitejs/plugin-vue@6.0.11`, `vite@8.3.8`, `vue-tsc@3.3.14`. `vitest.config.ts`: `environment: 'happy-dom'`, vue plugin.

Modality qoidalari (React Aria `useFocusVisible` bilan bir xil): `document` ga capture listener'lar, birinchi `useModality()` chaqiruvida va faqat `typeof document !== 'undefined'` bo'lsa, bir marta o'rnatiladi. `keydown`: `metaKey`/`ctrlKey` bilan yoki `key` ∈ {Meta, Control, Shift, Alt} bo'lsa — e'tiborsiz, aks holda `keyboard`. `pointerdown`/`mousedown` → `pointer`. `click` bilan `detail === 0` (screen reader'ning virtual click'i) → `virtual`. Boshlang'ich qiymat `null`.

- [ ] **Step 1: Failing testlar**

```ts
// modality.test.ts
test('Tab → keyboard, pointerdown → pointer, faqat Shift → o‘zgarmaydi', () => {
  const m = useModality()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' })); expect(m.value).toBe('keyboard')
  document.dispatchEvent(new PointerEvent('pointerdown')); expect(m.value).toBe('pointer')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); expect(m.value).toBe('pointer')
})
test('dataAttr', () => { expect(dataAttr(true)).toBe('true'); expect(dataAttr(false)).toBeUndefined(); expect(dataAttr(undefined)).toBeUndefined() })

// focus.test.ts — harness: <button v-bind="focusProps" :data-focus-visible="dataAttr(isFocusVisible)" :data-focused="dataAttr(isFocused)">
test('klaviaturadan keyin fokus → data-focus-visible="true"', async () => { /* keydown Tab, el.focus() */ expect(btn.attributes('data-focus-visible')).toBe('true') })
test('pointerdown dan keyin fokus → data-focused bor, data-focus-visible yo‘q', ...)
test('dasturiy fokus (modality null) → data-focus-visible="true"', ...)
test('fokusda turganda klaviatura bosilsa → focus-visible yoqiladi', ...)
test('blur → ikkala atribut yo‘q', ...)
// harness: <div v-bind="focusWithinProps" :data-focus-within="dataAttr(isFocusWithin)"><input id="a"><input id="b"></div><button id="out">
test('ichkaridagi input fokusi → data-focus-within="true"; a→b o‘tishda saqlanadi; tashqariga → yo‘q', ...)
```

- [ ] **Step 2: Run → FAIL.** Run: `pnpm --filter @heroui-vue/vue exec vitest run test/core`
- [ ] **Step 3: Yuqoridagi signaturalar bo'yicha yozish.** `isFocusVisible = computed(() => isFocused.value && modality.value !== 'pointer')`. `useFocusWithin` da `focusout` → `relatedTarget` `currentTarget` ichida bo'lsa holat saqlanadi.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(vue): add modality, focus ring and focus-within composables"`

---

### Task 4: Core — `useHover`, `usePress`

**Files:**
- Create: `packages/vue/src/core/{use-hover,use-press}.ts`; Modify: `packages/vue/src/core/index.ts`
- Test: `packages/vue/test/core/{hover,press}.test.ts`

**Interfaces:**
- Produces:
  - `useHover(options?: { isDisabled?: MaybeRefOrGetter<boolean> }): { isHovered: Readonly<Ref<boolean>>; hoverProps: { onPointerenter(e: PointerEvent): void; onPointerleave(e: PointerEvent): void } }`
  - `usePress(options?: { isDisabled?: MaybeRefOrGetter<boolean> }): { isPressed: Readonly<Ref<boolean>>; pressProps: { onPointerdown; onPointerup; onPointercancel; onPointerleave; onKeydown; onKeyup } }` (barcha handler'lar mos `PointerEvent`/`KeyboardEvent` oladi, `void` qaytaradi)

`usePress` faqat **vizual holatni** boshqaradi; `click`ni o'zi chaqirmaydi (native `click` ishlatiladi). Qoidalar: `pointerdown` (`button === 0`) → true; `pointerup`/`pointercancel`/`pointerleave` → false; `keydown` Enter yoki Space (`repeat` emas) → true, `keyup` shu tugma → false; true bo'lganda `window` `blur` va (`pointerType === 'touch'` bo'lsa) `window` `scroll` (capture) → false; listener'lar false bo'lganda olib tashlanadi. `isDisabled` true bo'lsa hech narsa yoqilmaydi va yoqilgan holat darhol o'chadi. `useHover`: faqat `pointerType === 'mouse'`; `isDisabled` bo'lsa yoqilmaydi va true → false.

- [ ] **Step 1: Failing testlar**

```ts
test('sichqoncha: pointerdown → data-pressed="true", pointerup → yo‘q', ...)
test('o‘ng tugma (button=2) → bosilmaydi', ...)
test('Review Focus #1: touch pointerdown, keyin pointercancel → data-pressed yo‘q', ...)
test('touch pointerdown, keyin window scroll → data-pressed yo‘q', ...)
test('Enter/Space keydown → true, keyup → false; repeat keydown holatni o‘zgartirmaydi', ...)
test('isDisabled ref true bo‘lib qolsa bosilgan holat o‘chadi', ...)
test('hover: pointerType mouse → data-hovered="true"; touch → yo‘q; pointerleave → yo‘q', ...)
test('hover: isDisabled → yoqilmaydi', ...)
```

- [ ] **Step 2: Run → FAIL.** Run: `pnpm --filter @heroui-vue/vue exec vitest run test/core`
- [ ] **Step 3: Yozish.**
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** — `git commit -am "feat(vue): add hover and press state composables"`

---

### Task 5: i18n — lug'atlar, `useHeroConfig`, `createHeroUI`, `HeroUIProvider`

**Files:**
- Create: `packages/vue/src/i18n/{messages.ts,config.ts,HeroUIProvider.vue,index.ts}`
- Test: `packages/vue/test/i18n/i18n.test.ts`

**Interfaces:**
- Produces:
  - `interface HeroMessages { close: string; loading: string }` (1-bosqichdagi CloseButton va Spinner'ning birinchi iste'molchilari; HeroUI React'dagi matnlar `"Close"`, `"Loading"`)
  - `messages: { en: HeroMessages; ru: HeroMessages }` — `en = { close: 'Close', loading: 'Loading' }`, `ru = { close: 'Закрыть', loading: 'Загрузка' }`
  - `resolveMessages(locale: string, overrides?: Partial<HeroMessages>): HeroMessages` — til `locale.split('-')[0].toLowerCase()`, lug'at bo'lmasa `en`
  - `interface HeroConfig { locale: Readonly<Ref<string>>; messages: Readonly<Ref<HeroMessages>> }`, `HERO_CONFIG_KEY: InjectionKey<HeroConfig>`
  - `useHeroConfig(): HeroConfig` — inject, topilmasa `en-US` / `en`
  - `createHeroUI(options?: { locale?: MaybeRefOrGetter<string>; messages?: Partial<HeroMessages> }): Plugin` — `app.provide(HERO_CONFIG_KEY, …)`
  - `<HeroUIProvider locale? messages?>` (default `locale = 'en-US'`) — `HERO_CONFIG_KEY` ni provide qiladi va slot'ni Reka `<ConfigProvider :locale>` ichida render qiladi.

- [ ] **Step 1: Failing testlar**

```ts
test('resolveMessages: ru-RU → Закрыть, uz-UZ → Close (fallback), override ustun', () => {
  expect(resolveMessages('ru-RU').close).toBe('Закрыть')
  expect(resolveMessages('uz-UZ').close).toBe('Close')
  expect(resolveMessages('en-US', { close: 'Dismiss' }).close).toBe('Dismiss')
})
test('provider yo‘q → en-US va Close', ...)
test('<HeroUIProvider locale="ru-RU"> ichidagi bola Загрузка ni oladi; prop o‘zgarsa reaktiv yangilanadi', ...)
test('app.use(createHeroUI({ locale: "ru-RU" })) → useHeroConfig().locale.value === "ru-RU"', ...)
```

- [ ] **Step 2: Run → FAIL.** Run: `pnpm --filter @heroui-vue/vue exec vitest run test/i18n`
- [ ] **Step 3: Yozish.**
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(vue): add en/ru i18n config and HeroUIProvider"`

---

### Task 6: `Button` komponenti va `@heroui-vue/vue` build

**Files:**
- Create: `packages/vue/src/components/button/{Button.vue,index.ts}`, `packages/vue/src/{index.ts,components.ts}`, `packages/vue/{vite.config.ts,tsconfig.build.json}`
- Modify: `packages/vue/package.json` (exports, scripts)
- Test: `packages/vue/test/button/{button.test.ts,button.ssr.test.ts,button.types.test-d.ts}`, `packages/vue/test/exports.test.ts`

**Interfaces:**
- Consumes: `buttonVariants`, `type ButtonVariants` (`@heroui-vue/styles`); `dataAttr`, `useFocusRing`, `useHover`, `usePress` (Task 3–4); `Primitive`, `type PrimitiveProps` (`reka-ui`).
- Produces:
  - `Button` va `interface ButtonProps extends PrimitiveProps { variant?: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'danger-soft' | 'ghost' | 'outline'; size?: 'sm' | 'md' | 'lg'; fullWidth?: boolean; iconOnly?: boolean; disabled?: boolean; pending?: boolean; type?: 'button' | 'submit' | 'reset' }`; emits `click: [event: MouseEvent]`
  - `src/index.ts`: `Button`, `HeroUIProvider`, `createHeroUI`, `useHeroConfig`, core composable'lar va barcha type'lar
  - `src/components.ts`: `export const componentNames = ['Button', 'HeroUIProvider'] as const` (Nuxt module shundan o'qiydi)
  - Build: `dist/index.js` + `preserveModules` bilan har fayl alohida, `dist/**/*.d.ts`. Exports `".": { types: ./dist/index.d.ts, import: ./dist/index.js }`, `"./components": { types, import }` → `dist/components.js`.

Variant union'lari `.vue` faylda aniq yoziladi (Vue compiler `VariantProps` shartli turlarini hal qila olmasligi mumkin), lekin type-test ularni `ButtonVariants` bilan tenglashtiradi.

Render qoidalari:
- Root: `<Primitive :as="as ?? 'button'" :as-child="asChild" data-slot="button" :class="buttonVariants({ variant, size, fullWidth, isIconOnly: iconOnly })">`; `mergeProps(pressProps, hoverProps, focusProps)`; `isDisabled` composable'larga `disabled || pending` sifatida beriladi.
- Atributlar: `data-pressed`, `data-hovered`, `data-focused`, `data-focus-visible` composable'lardan; `data-disabled = dataAttr(disabled)`, `data-pending = dataAttr(pending)`.
- Native `<button>`: `type` (default `'button'`; pending bo'lsa `submit` → `button`), `disabled` faqat `disabled` prop'da; pending → `aria-disabled="true"` (fokuslanadigan qoladi).
- Native bo'lmagan element (`as="a"`, `asChild`): disabled yoki pending → `aria-disabled="true"`; `as` `button`/`a` emas va `asChild` yo'q bo'lsa → `role="button"`, `tabindex="0"`, Enter/Space → `el.click()`.
- `onClick`: `disabled || pending` → `event.preventDefault()` va emit yo'q; aks holda `emit('click', event)`.

- [ ] **Step 1: Failing testlar — `button.test.ts`**

```ts
test('default: <button type="button" data-slot="button"> va button button--md button--primary', () => {
  const w = mount(Button, { slots: { default: 'Save' } })
  expect(w.element.tagName).toBe('BUTTON'); expect(w.attributes('type')).toBe('button')
  expect(w.attributes('data-slot')).toBe('button')
  expect(w.classes()).toEqual(['button', 'button--md', 'button--primary'])
})
test('variant/size/full-width/icon-only klasslari', ...) // danger-soft, lg → button--danger-soft, button--lg, button--full-width, button--icon-only
test('Review Focus #5: class="mt-4" → button, button--primary va mt-4 hammasi bor', ...)
test('click emit qilinadi', ...)
test('Review Focus #2: disabled → native disabled, data-disabled="true", click emit yo‘q, hover/press atributlari yo‘q', ...)
test('Review Focus #2: pending → aria-disabled="true", data-pending="true", native disabled YO‘Q, click emit yo‘q; type="submit" → "button"', ...)
test('Review Focus #5: <form> ichida default tugma bosilsa submit hodisasi chaqirilmaydi', ...)
test('pointerdown (mouse) → data-pressed="true"; pointerenter (mouse) → data-hovered="true"', ...)
test('Review Focus #3: as="a" href="/x" disabled → aria-disabled="true", click event.defaultPrevented === true, emit yo‘q', ...)
test('Review Focus #3: asChild + <RouterLink> stub → bola elementda button klasslari va data-slot="button"', ...)
test('as="div" → role="button", tabindex="0", Enter → click emit', ...)
```

`button.ssr.test.ts` (`// @vitest-environment node`):
```ts
test('Review Focus #4: renderToString xatosiz, data-slot bor, holat atributlari yo‘q', async () => {
  const html = await renderToString(createSSRApp({ render: () => h(Button, null, () => 'Hi') }))
  expect(html).toContain('data-slot="button"')
  expect(html).not.toMatch(/data-(pressed|hovered|focused|focus-visible)/)
})
```

`button.types.test-d.ts`:
```ts
expectTypeOf<ButtonProps['variant']>().toEqualTypeOf<ButtonVariants['variant']>()
expectTypeOf<ButtonProps['size']>().toEqualTypeOf<ButtonVariants['size']>()
```

`exports.test.ts`: `componentNames` dagi har nom `index.ts` eksportlarida bor va Vue komponenti; `index.ts` dagi har komponent `componentNames` da bor.

- [ ] **Step 2: Run → FAIL.** Run: `pnpm --filter @heroui-vue/vue exec vitest run --typecheck`
- [ ] **Step 3: `Button.vue`, `index.ts`, `components.ts` ni yozish.**
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Build sozlamalari**

`vite.config.ts`: `build.lib = { entry: { index: 'src/index.ts', components: 'src/components.ts' }, formats: ['es'] }`, `rollupOptions.external: [/^vue/, /^reka-ui/, /^@heroui-vue\/styles/]`, `output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' }`. Scripts: `build` = `vite build && vue-tsc -p tsconfig.build.json --declaration --emitDeclarationOnly --outDir dist`, `test` = `vitest run --typecheck`, `typecheck` = `vue-tsc --noEmit`.

- [ ] **Step 6: Build tekshiruvi**

Run: `pnpm --filter @heroui-vue/vue build && ls packages/vue/dist/components/button/ && ! grep -rq "HeroUIProvider" packages/vue/dist/components/button && echo CLEAN`
Expected: papkada Button'ning `.js` va `.d.ts` fayllari, oxirida `CLEAN`.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat(vue): add Button and library build"`

---

### Task 7: `playground` (Vue) va `reference` (React) ilovalari

**Files:**
- Create: `playground/{package.json,index.html,vite.config.ts,src/main.ts,src/App.vue,src/example.css,src/pages/ButtonPage.vue}`
- Create: `reference/{package.json,index.html,vite.config.ts,src/main.tsx,src/App.tsx,src/example.css,src/pages/ButtonPage.tsx}`
- Create: `e2e/manifest.ts`

**Interfaces:**
- Consumes: `Button` (`@heroui-vue/vue`), `@heroui-vue/styles` CSS; `reference` da `Button` (`@heroui/react@3.2.7`), `@heroui/styles` CSS.
- Produces: ikkala ilova URL kontrakti — `/?c=<component>&theme=light|dark`; `theme=dark` bo'lsa `<html class="dark">`. Har misol `<section data-example="<id>" class="example">` (`full-width` uchun `class="example example--wide"`) ichida. `example.css` ikkala ilovada bir xil: `.example { display: inline-block; padding: 8px } .example--wide { display: block; width: 320px }`, `body` → `bg-background text-foreground`. Port: playground `5173`, reference `5174` (`strictPort`).
- Produces: `e2e/manifest.ts`: `export const manifest: Record<string, { id: string; states: Array<'default' | 'hover' | 'pressed' | 'focus'> }[]>` — `button` uchun: `button-primary`, `button-secondary`, `button-tertiary`, `button-danger`, `button-danger-soft`, `button-ghost`, `button-outline`, `button-sm`, `button-lg`, `button-icon-only`, `button-full-width` (holatlar: hammasi), `button-disabled`, `button-pending` (faqat `default`).

Misollar ikkala ilovada bir xil matn va bir xil inline SVG ikonka bilan (`icon-only` uchun `aria-label="Settings"`). `pending` misolida React'da `isPending`, Vue'da `pending`; matn `Saving`.

- [ ] **Step 1: `reference` — Vite + React 19.3.1, `@vitejs/plugin-react@6.3.0`, `@tailwindcss/vite@4.3.5`, `@heroui/react@3.2.7` va Global Constraints'dagi peer'lar aniq versiyada. CSS: `@import "@heroui/styles";` + `example.css`.**
- [ ] **Step 2: `playground` — Vite + Vue, `@tailwindcss/vite`, `@heroui-vue/vue` va `@heroui-vue/styles` (`workspace:*`). CSS: `@import "@heroui-vue/styles";` + `example.css`.**
- [ ] **Step 3: Qo'lda tekshirish**

Run: `pnpm install && pnpm dev` va `pnpm dev:ref` (ikki terminal), `http://localhost:5173/?c=button` va `http://localhost:5174/?c=button` (va `&theme=dark`) ni ochish.
Expected: ikkalasida 13 ta misol, ko'zga bir xil ko'rinadi; konsolda xato yo'q.

- [ ] **Step 4: Commit** — `git add -A && git commit -m "feat: add Vue playground and React reference apps for Button"`

---

### Task 8: E2E — vizual, DOM paritet va a11y testlari

**Files:**
- Create: `e2e/{package.json,playwright.config.ts,helpers.ts,visual.spec.ts,dom-parity.spec.ts,a11y.spec.ts}`

**Interfaces:**
- Consumes: Task 7 URL kontrakti va `manifest`.
- Produces:
  - `openExample(page: Page, app: 'vue' | 'react', component: string, theme: 'light' | 'dark'): Promise<void>`
  - `applyState(page: Page, locator: Locator, state: 'default' | 'hover' | 'pressed' | 'focus'): Promise<void>` — `hover` → `locator.hover()`; `pressed` → hover + `page.mouse.down()`; `focus` → `locator.focus()`. `locator` — misol ichidagi birinchi element.
  - `compareScreenshots(a: Buffer, b: Buffer): { diffRatio: number; diff: Buffer }` (pixelmatch `threshold: 0.1`; o'lchamlar farq qilsa `diffRatio = 1`)
  - `snapshotDom(locator: Locator): Promise<DomNode>` — `interface DomNode { tag: string; classes: string[] /* saralangan */; attrs: Record<string, string>; children: DomNode[] }`; `attrs` faqat: `role`, `type`, `disabled`, `tabindex`, `aria-*`, va `HERO_DATA_ATTRS` dagi `data-*`. `id`, `data-rac`, `data-react-aria-*` tashlanadi.
  - `HERO_DATA_ATTRS: Set<string>` — `packages/styles/css/**/*.css` dan `/data-[a-z-]+/g` bilan yig'iladi.

`playwright.config.ts`: faqat `chromium`, `viewport: { width: 1280, height: 720 }`, `webServer`: `pnpm --filter playground dev --port 5173 --strictPort` va `pnpm --filter reference dev --port 5174 --strictPort`. Skrinshotlar `animations: 'disabled'` bilan, nishon — `[data-example="<id>"]` section.

- [ ] **Step 1: Testlarni yozish**

```ts
// visual.spec.ts — manifest × ['light','dark'] × states
test(`${id} ${theme} ${state}: Vue va React piksel bo‘yicha bir xil`, async ({ browser }) => {
  // ikkala ilovani alohida page'da ochish, applyState, section screenshot
  const { diffRatio, diff } = compareScreenshots(reactPng, vuePng)
  if (diffRatio > 0.001) await testInfo.attach('diff', { body: diff, contentType: 'image/png' })
  expect(diffRatio).toBeLessThanOrEqual(0.001)
})
test('ikkala ilovadagi data-example id’lar manifest bilan aynan bir xil', ...)

// dom-parity.spec.ts — manifest × states (faqat light)
test(`${id} ${state}: DOM (klasslar + HeroUI data/aria atributlari) bir xil`, async () => {
  expect(await snapshotDom(vueLocator)).toEqual(await snapshotDom(reactLocator))
})

// a11y.spec.ts — ['light','dark']
test(`button ${theme}: axe violations yo‘q`, async ({ page }) => {
  const r = await new AxeBuilder({ page }).include('[data-example]').analyze()
  expect(r.violations).toEqual([])
})
```

- [ ] **Step 2: Ishga tushirish**

Run: `pnpm --filter e2e exec playwright install chromium && pnpm test:e2e`
Expected: hammasi PASS. Agar vizual yoki DOM farq chiqsa — bu Button/composable'dagi xato: React atributlarini (`data-*` qiymatlari, `type`, `aria-disabled`) qayta ko'rib, `packages/vue` ni tuzating. Test chegarasini oshirmang.

- [ ] **Step 3: Commit** — `git add -A && git commit -m "test: add visual, DOM parity and axe e2e suites"`

---

### Task 9: Bundle va tree-shaking testi

**Files:**
- Create: `packages/vue/test/bundle/{bundle.test.ts,vitest.bundle.config.ts}`, `packages/vue/test/bundle/fixtures/{baseline,button}/{index.html,main.ts,main.css}`
- Modify: `packages/vue/package.json` (`test:bundle` script)

**Interfaces:**
- Consumes: `@heroui-vue/vue` **build qilingan** `dist` (Task 6), `@heroui-vue/styles` CSS.
- Produces: `buildFixture(name: 'baseline' | 'button'): Promise<{ js: string; css: string }>` (Vite `build()` API, `@tailwindcss/vite`, `write: false`).

Fixture CSS (selektiv import, upstream `base.css` izohida ko'rsatilgan usul): `@import "tailwindcss"; @import "@heroui-vue/styles/base"; @import "@heroui-vue/styles/themes/default"; @import "@heroui-vue/styles/utilities"; @import "@heroui-vue/styles/variants";` + `button` fixture'da qo'shimcha `@import "@heroui-vue/styles/components/button.css";`. `baseline/main.ts`: `createApp({ render: () => h('div') }).mount('#app')`; `button/main.ts`: xuddi shu, lekin `h(Button, null, () => 'Hi')` va `import { Button } from '@heroui-vue/vue'`.

- [ ] **Step 1: Testlarni yozish**

```ts
test('tree-shaking: faqat Button import qilinganda HeroUIProvider kodi bundle’da yo‘q', async () => {
  const { js } = await buildFixture('button')
  expect(js).toMatch(/["'`]button["'`]/)    // data-slot qiymati
  expect(js).not.toContain('HeroUIProvider')
})
test('byudjet: Button (JS + CSS) ≤ 6 KB gzip', async () => {
  const [b, x] = await Promise.all([buildFixture('baseline'), buildFixture('button')])
  const delta = gz(x.js) - gz(b.js) + gz(x.css) - gz(b.css)
  expect(delta).toBeLessThanOrEqual(6144)
})
```

- [ ] **Step 2: Ishga tushirish**

Run: `pnpm --filter @heroui-vue/vue build && pnpm test:bundle`
Expected: PASS; natijadagi `delta` ni test logida chiqaring (`console.info`) — keyingi bosqichlar uchun boshlang'ich raqam.

- [ ] **Step 3: Commit** — `git add -A && git commit -m "test(vue): add tree-shaking and size budget test"`

---

### Task 10: Nuxt module skeleti (SSR + hydration)

**Files:**
- Create: `packages/nuxt/{package.json,src/module.ts,src/registrations.ts,src/runtime/plugin.ts}`
- Create: `packages/nuxt/test/fixtures/basic/{package.json,nuxt.config.ts,app.vue,assets/main.css}`
- Test: `packages/nuxt/test/{registrations.test.ts,module.test.ts}`

**Interfaces:**
- Consumes: `componentNames` (`@heroui-vue/vue/components`), `createHeroUI`, `useHeroConfig` (`@heroui-vue/vue`).
- Produces:
  - `interface ModuleOptions { prefix: string; css: boolean; locale: string }`, defaults `{ prefix: '', css: true, locale: 'en-US' }`, configKey `heroui`, `compatibility: { nuxt: '>=3.13' }`
  - `componentRegistrations(prefix: string): Array<{ name: string; export: string; filePath: '@heroui-vue/vue' }>`
  - Module setup: har registratsiya uchun `addComponent`; `css` true bo'lsa `nuxt.options.css` ga `@heroui-vue/styles`; `build.transpile` ga `@heroui-vue/vue`; `runtimeConfig.public.heroui.locale = options.locale`; `addPlugin(runtime/plugin)` → `nuxtApp.vueApp.use(createHeroUI({ locale }))`.

Module Tailwind'ni o'zi qo'shmaydi: iste'molchi `@tailwindcss/vite` ni ulaydi (README'da yoziladi). Fixture: `vite.plugins: [tailwindcss()]`, `heroui: { locale: 'ru-RU' }`; `app.vue`: `<Button>Hello</Button>` va `<p id="close">{{ useHeroConfig().messages.value.close }}</p>`.

- [ ] **Step 1: Failing testlar**

```ts
test('componentRegistrations("") va ("Hero")', () => {
  expect(componentRegistrations('')).toContainEqual({ name: 'Button', export: 'Button', filePath: '@heroui-vue/vue' })
  expect(componentRegistrations('Hero')).toContainEqual({ name: 'HeroButton', export: 'Button', filePath: '@heroui-vue/vue' })
})
// module.test.ts — @nuxt/test-utils/e2e: setup({ rootDir: fixtures/basic, browser: true })
test('SSR HTML: auto-import qilingan Button va ru locale', async () => {
  const html = await $fetch('/')
  expect(html).toContain('data-slot="button"')
  expect(html).toMatch(/class="button button--md button--primary"/)
  expect(html).toContain('Закрыть')
})
test('Review Focus #4: brauzerda hydration ogohlantirishi yo‘q', async () => {
  const page = await createPage(); const logs: string[] = []
  page.on('console', m => logs.push(m.text()))
  await page.goto(url('/'), { waitUntil: 'networkidle' })
  expect(logs.filter(t => /hydration/i.test(t))).toEqual([])
})
```

- [ ] **Step 2: Run → FAIL.** Run: `pnpm --filter @heroui-vue/nuxt test`
- [ ] **Step 3: Module'ni yozish.** `package.json`: name `@heroui-vue/nuxt`, `@nuxt/module-builder@1.0.4` (`build` = `nuxt-module-build build`, `dev:prepare` = `nuxt-module-build build --stub && nuxi prepare test/fixtures/basic`), dependencies `@nuxt/kit@4.6.4`, `@heroui-vue/vue`/`@heroui-vue/styles` `workspace:*`; devDependencies `nuxt@4.6.4`, `@nuxt/test-utils@4.4.0`, `vitest@5.1.1`, `@playwright/test@1.65.1`.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(nuxt): add module skeleton with SSR and locale"`

---

### Task 11: CI, Changesets, GitHub Packages publish va README

**Files:**
- Create: `.changeset/config.json`, `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `.npmrc`, `README.md`
- Modify: `package.json` (`release` script, `@changesets/cli` devDependency), `packages/{styles,vue,nuxt}/package.json` (`publishConfig`, `repository`)

**Interfaces:**
- Produces: `pnpm changeset` → versiya; `main` ga push'da `release.yml` paketlarni `https://npm.pkg.github.com` ga publish qiladi.

Qarorlar: har paketda `"publishConfig": { "registry": "https://npm.pkg.github.com" }`; `playground`, `reference`, `e2e` — `"private": true`. `.changeset/config.json`: `baseBranch: "main"`, `access: "restricted"`, `ignore: ["playground", "reference", "e2e"]`. `ci.yml` (push + PR): pnpm 12, Node 24, `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm build`, `pnpm test`, `pnpm test:bundle`, `pnpm --filter e2e exec playwright install --with-deps chromium`, `pnpm test:e2e`, Nuxt testlari. `release.yml`: `permissions: { contents: write, pull-requests: write, packages: write }`, `actions/setup-node` `registry-url: https://npm.pkg.github.com`, `changesets/action` `publish: pnpm release` (`release` = `pnpm build && changeset publish`), `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`. README: o'rnatish (`.npmrc`: `@<scope>:registry=https://npm.pkg.github.com` + `//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}`), Vite + Tailwind ulash, Nuxt ulash (`@tailwindcss/vite` + `modules: ['@heroui-vue/nuxt']`), `HeroUIProvider`/`locale`, Button misoli.

Scope `@heroui-vue` — vaqtinchalik. GitHub Packages scope'ni repo egasi (username yoki org) bilan bir xil bo'lishini talab qiladi; haqiqiy birinchi publish'dan oldin foydalanuvchidan nomni so'rab, hamma joyda almashtiriladi. GitHub'da repo yaratish va push — foydalanuvchi tasdig'i bilan, bu reja doirasida emas.

- [ ] **Step 1: Fayllarni yozish.**
- [ ] **Step 2: Tekshirish**

Run: `pnpm build && pnpm -r --filter "./packages/**" publish --dry-run --no-git-checks 2>&1 | grep -E "Tarball Contents|@heroui-vue/|npm.pkg.github.com"`
Expected: uchta paket, har birida `dist/` (styles'da `css/`, `LICENSE`, `NOTICE` ham), registry `npm.pkg.github.com`.
Run: `node -e "for (const f of ['ci','release']) require('yaml').parse(require('fs').readFileSync('.github/workflows/'+f+'.yml','utf8'))"` (yoki `pnpm dlx yaml-lint`)
Expected: xatosiz.

- [ ] **Step 3: To'liq yakuniy tekshiruv**

Run: `pnpm typecheck && pnpm build && pnpm test && pnpm test:bundle && pnpm test:e2e && pnpm --filter @heroui-vue/nuxt test`
Expected: hammasi PASS.

- [ ] **Step 4: Commit** — `git add -A && git commit -m "ci: add CI, changesets and GitHub Packages release"`

---

## Bu bosqichga kirmaganlar (va qayerga ketgani)

- `useEnterExit`, `usePlacement`, Reka `data-state` → HeroUI atribut xaritalari (spec 6.3) — 2-bosqich (overlay'lar) rejasiga: birinchi iste'molchisi va real CSS bilan sinovi o'sha yerda. Spec 8-bo'lim adapterlarni qanday umumlashtirishni builder'ga qoldirgan.
- `@nuxtjs/i18n` joriy tilidan locale olish (spec 6.8) — 1-bosqich rejasiga, CloseButton (`close` matnining birinchi iste'molchisi) bilan birga.
- WebKit/Firefox'da vizual solishtirish — 1-bosqich oxirida qo'shiladi; 0-bosqichda faqat Chromium.
