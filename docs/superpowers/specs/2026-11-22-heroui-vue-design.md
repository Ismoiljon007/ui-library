# HeroUI Vue — dizayn hujjati

Sana: 2026-11-22 · Holat: tasdiqlangan (2026-11-22; builder-check o'tdi, foydalanuvchi javoblari kiritildi) · Ishchi nom: `heroui-vue` (nomni foydalanuvchi keyin o'zgartirishi mumkin)

## 1. Maqsad va sabab

Foydalanuvchi o'zining **barcha Vue/Nuxt loyihalarida** ishlatadigan shaxsiy UI kutubxona istaydi. Kutubxona **HeroUI v3** ko'rinishida bo'lishi kerak. HeroUI rasmiy ravishda faqat React uchun (React Aria ustida qurilgan), shuning uchun uni Vue 3 ga ko'chiramiz.

Asosiy talab — **tezlik**: sahifa tez ochilsin, interfeys qotmasin (animatsiya, scroll, katta ro'yxatlar ravon ishlasin).

Vizual manba — HeroUI'ning asl **Figma Kit V3 (Community)**:
https://www.figma.com/design/U7BZJUhnjize88MZ7LkytK/HeroUI-Figma-Kit-V3--Community-
Bu asl kit (o'zgartirilmagan), sahifalari koddagi komponentlar bilan deyarli 1:1 mos.

## 2. Maqsadlar, maqsad emaslar, anti-maqsadlar

**Maqsadlar**
- HeroUI v3.2.7 ning 73 ta komponentini Vue 3 da qayta yaratish, ko'rinishi asl HeroUI bilan bir xil.
- Har qanday Vue 3 loyihada ishlashi + Nuxt uchun module (auto-import, SSR).
- Tez: faqat ishlatilgan komponent va uning CSS'i yuklanadi; katta ro'yxatlar virtualizatsiya qilinadi; overlay kontenti faqat ochilganda render bo'ladi.
- Accessibility: har komponent WAI-ARIA APG klaviatura pattern'iga mos va axe-core'dan o'tadi. Reka xatti-harakati APG'ga mos bo'lsa — qabul qilinadi (React Aria bilan aynan bir xil bo'lishi shart emas). Qo'shimcha talablar: forma komponentlari yashirin native input orqali `<form>` submit/autofill'da ishlaydi; Table'da qatorlar tanlanadigan bo'lsa — grid klaviatura navigatsiyasi. *(mening qarorim)*
- Light/dark tema, CSS o'zgaruvchilar (oklch) orqali o'z ranglarini berish.

**Maqsad emas (hozircha)**
- Hujjatlar sayti (faqat playground bo'ladi).
- HeroUI Pro komponentlari, React Native, HeroUI v2 bilan moslik.
- Figma Code Connect / Figma'dan token eksport (tokenlar allaqachon CSS'da).

**Anti-maqsadlar** (texnik ishlasa ham muvaffaqiyatsizlik hisoblanadi)
- Sahifaga React runtime yuklanishi (React HeroUI'ni o'rash yo'li rad etilgan).
- JS animatsiya kutubxonalari (framer-motion, GSAP, motion-v). Animatsiyaning o'zi CSS transition/keyframes'da. JS faqat o'lchash (Tabs indikatori pozitsiyasi, Accordion balandligi) va gesture'lar (Drawer/Sheet/Toast swipe) uchun ishlatiladi — `@vueuse/core` yetarli. Ziddiyat bo'lsa "vizual farq yo'q" ustun. *(mening qarorim)*
- Asl HeroUI'dan ko'rinib turadigan vizual farqlar.
- Bitta komponent import qilinganda butun kutubxona bundle'ga tushishi.
- Options API.

## 3. Cheklovlar

- **Vue ≥ 3.5** (SSR-xavfsiz `useId()` uchun), Composition API + `<script setup lang="ts">`, TypeScript strict.
- **Tailwind CSS v4** majburiy (HeroUI CSS `@apply`, `@utility`, `@custom-variant` ishlatadi; iste'molchi loyiha Tailwind v4 bilan build qiladi).
- **Litsenziya:** `@heroui/styles` — **Apache-2.0**. Nusxa ko'chirish ruxsat etilgan, lekin: LICENSE faylini saqlash, `NOTICE` qo'shish, o'zgartirilgan fayllarda o'zgarish haqida izoh. Apache-2.0 "HeroUI" tovar belgisiga huquq bermaydi — agar paket ommaviy npm'ga chiqarilsa, nomida "HeroUI" bo'lmagani ma'qul.
- Brauzerlar: Tailwind v4 bazasi (Safari 16.4+, Chrome 111+, Firefox 128+) — oklch va zamonaviy selektorlar shuni talab qiladi. *(mening qarorim)*
- Muhit: Node 24, pnpm 11, macOS.

## 4. Ko'rib chiqilgan yo'llar

| Yo'l | Mohiyati | Afzallik | Kamchilik |
|---|---|---|---|
| **A. HeroUI CSS + Reka UI** ✅ tanlandi | Stillar HeroUI'dan ko'chiriladi, xatti-harakat (a11y, klaviatura, fokus) Reka UI'dan | Asl HeroUI bilan bir xil ko'rinish; Reka 2.11 deyarli barcha komponentlarni qoplaydi; real ish hajmi | Reka atributlari React Aria'nikidan farq qiladi — moslashtirish qatlami kerak |
| B. Hammasini noldan | Headless kutubxonasiz | To'liq nazorat, bundle biroz kichik | 3–4 barobar ko'p ish, a11y xatolari xavfi yuqori |
| C. React HeroUI'ni Vue'ga o'rash | veaury / web components | Eng tez boshlash | React runtime yuklanadi — tezlik talabiga zid. Rad etildi |

**Foydalanuvchi qarori:** A yo'li, `@heroui/styles` esa **bog'liqlik sifatida emas, kodi repoga ko'chiriladi** (to'liq o'z kutubxonasi bo'lsin).

## 5. Foydalanuvchi qaror qilgan qismlar

1. Barcha loyihalarda ishlatiladigan alohida kutubxona (bitta loyiha ichida emas).
2. Vue va Nuxt ikkalasida ishlashi kerak.
3. Ustuvorlik — runtime tezlik, qotmaslik.
4. Vizual manba — asl HeroUI Figma Kit V3.
5. A yo'li; HeroUI CSS kodi repoga ko'chiriladi.
6. Ro'yxatli komponentlar API'si — **gibrid**: tuzilma va nomlar HeroUI'dagidek, holat Vue odatiga ko'ra `v-model` (6.4).
7. Tillar — **ingliz va rus** (sana/raqam formatlari, screen reader matnlari). RTL kerak emas (6.8).
8. Tarqatish — **private GitHub repo + GitHub Packages** (6.9).

## 6. Arxitektura

### 6.1 Repo tuzilishi (pnpm monorepo) — *mening qarorim*

```
heroui-vue/
  packages/
    styles/      # @heroui/styles 3.2.7 nusxasi (CSS + tailwind-variants fayllari), LICENSE, NOTICE, UPSTREAM.md
    vue/         # Vue 3 komponentlari + core composable'lar
    nuxt/        # Nuxt module
  playground/    # Vite + Vue ilova: har komponent uchun sahifa, light/dark
  reference/     # Vite + React ilova: asl @heroui/react — vizual solishtirish uchun etalon
  docs/superpowers/specs/
```

Paket nomlari: `@<scope>/styles`, `@<scope>/vue`, `@<scope>/nuxt`. Scope'ni foydalanuvchi birinchi publish'dan oldin tanlaydi; hozircha `@heroui-vue/*`.

### 6.2 `packages/styles` — HeroUI CSS nusxasi

- `@heroui/styles@3.2.7` tarkibidan ko'chiriladi: `components/*.css` (86 ta), `src/components/*/*.styles.ts` (tailwind-variants `tv()` ta'riflari — framework'ga bog'liq emas), `base/`, `themes/default` + `themes/shared`, `utilities/`, `variants/`.
- `UPSTREAM.md`: qaysi versiyadan ko'chirilgani, o'zgartirilgan fayllar ro'yxati.
- `scripts/upstream-diff`: yangi `@heroui/styles` versiyasini yuklab, ko'chirilgan bazaga nisbatan farqni ko'rsatadi (yangilanishni qo'lda olib kelish uchun).
- Kirish nuqtalari: to'liq (`@<scope>/styles`) va har komponent alohida (`@<scope>/styles/components/button.css`) — faqat kerakli CSS'ni import qilish uchun.
- Qo'shimcha: Tailwind'siz loyihalar uchun oldindan build qilingan `dist/heroui-vue.min.css` (upstream'dagi `heroui.min.css` kabi). *(mening qarorim — arzon, "barcha loyihalar" talabini qoplaydi)*
- `tw-animate-css` bog'liqligi olib tashlanadi (HeroUI o'zi ham overlay'larda ishlatmaydi). `tv()` chaqiriqlari `twMerge: false` bilan (klasslar BEM, `tailwind-merge` ~20KB kerak emas) — *mening qarorim*, builder foydalanuvchi `class` birlashtirishda muammo topsa qayta ko'rib chiqadi.

### 6.3 Moslashtirish qatlami (eng muhim texnik qism)

HeroUI CSS'i React Aria qo'yadigan atributlarga tayanadi. Hisoblangan ehtiyoj (`components/*.css` bo'yicha):

`data-slot` (253), `data-placement` (85), `data-selected` (76), `data-focus-visible` (75), `data-hovered` (67), `data-pressed` (50), `data-focused` (49), `data-exiting` (48), `data-disabled` (47), `data-invalid` (39), `data-entering` (30), `data-orientation`, `data-focus-within`, `data-expanded`, `data-open`, `data-indeterminate`, `data-outside-month`, … hamda `aria-disabled/invalid/checked/selected/expanded`.

Reka boshqacha nomlaydi (`data-state="open|checked"`, `data-highlighted`, `data-side`). Shuning uchun `packages/vue/src/core` da umumiy composable'lar:

- `usePress` → `data-pressed` (pointer + klaviatura Enter/Space; touch'da scroll bo'lganda bekor bo'ladi).
- `useHover` → `data-hovered` (faqat `pointerType === 'mouse'`, touch'da "yopishib qolgan hover" bo'lmasin).
- `useFocusVisible` / `useFocusWithin` → `data-focus-visible`, `data-focused`, `data-focus-within` (global modality tracking: klaviatura vs pointer).
- `useEnterExit` → overlay'larda `data-entering` / `data-exiting`; Reka `Presence` bilan birga, exit animatsiyasi tugagach unmount.
- `usePlacement` → Reka `data-side`+`data-align` ni HeroUI `data-placement` qiymatlariga aylantiradi.
- Reka `data-state` → `data-selected` / `data-expanded` / `data-open` / `data-indeterminate` xaritasi (har komponentda kichik adapter).

Bu atributlar Reka primitive'lariga `v-bind` orqali qo'yiladi; HeroUI CSS'iga tegilmaydi.

### 6.4 Komponent API — *mening qarorlarim*

- **Nomlash:** tekis nomlar — `<Card>`, `<CardHeader>`, `<CardTitle>` (Vue/Nuxt auto-import va tree-shaking uchun eng qulayi; Reka ham shunday). Tuzilma HeroUI'dagi compound anatomiyaga 1:1 mos (`Card.Header` → `CardHeader`).
- **Props:** HeroUI'dagi semantik variantlar va nomlar saqlanadi (`variant="primary|secondary|tertiary|danger|danger-soft|ghost|outline"`, `size`, `fullWidth`, `isIconOnly` → Vue'da `icon-only` kabi kebab-case). Turlar `tv()` `VariantProps` dan olinadi.
- **Hodisalar:** Vue odatiga ko'ra `@click` (HeroUI'dagi `onPress` o'rniga); `data-pressed` baribir `usePress` orqali ishlaydi.
- **Holat:** `v-model` (`modelValue`), `v-model:open`, `v-model:checked` va h.k. — Reka bilan bir xil.
- **Ro'yxatli komponentlar (foydalanuvchi qarori — gibrid):** ListBox, Select, ComboBox, Autocomplete, TagGroup, Tabs, Table.
  - Anatomiya va nomlar HeroUI'dan: `SelectTrigger`, `SelectValue`, `SelectPopover`, `ListBox`, `ListBoxItem`, `ListBoxSection`…; elementlar `id` prop bilan (HeroUI'dagi kabi).
  - Holat `v-model` bilan: bitta tanlov → oddiy qiymat (`'uz'`), ko'p tanlov → massiv (`['uz','kz']`). `Set` va `selectedKeys`/`onSelectionChange` ishlatilmaydi. Tanlov rejimi HeroUI nomi bilan: `selection-mode="single|multiple"`.
  - Ikki xil to'ldirish: statik — slot ichida `ListBoxItem` lar; ma'lumotli — `:items` prop + scoped slot (`<template #item="{ item }">`). Virtualizatsiya faqat `:items` rejimida ishlaydi.
  - Mezon: HeroUI React hujjatidagi misolni Vue'ga o'girish faqat `.` → nom birlashtirish va `onSelectionChange` → `v-model` almashtirishdan iborat bo'lishi kerak.

```vue
<Select v-model="country">
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectPopover>
    <ListBox>
      <ListBoxItem id="uz">O'zbekiston</ListBoxItem>
      <ListBoxItem id="kz">Qozog'iston</ListBoxItem>
    </ListBox>
  </SelectPopover>
</Select>
```
- **`asChild`:** Reka'ning `as` / `asChild` imkoniyati ochiq qoldiriladi (masalan `Button` ni `RouterLink`/`NuxtLink` sifatida render qilish).
- IDlar Vue `useId()` orqali — SSR'da hydration mos keladi.

### 6.5 Tezlik talablari

- ESM, `sideEffects: ["**/*.css"]`, har komponent alohida entry — tree-shaking ishlashi build testida tekshiriladi (faqat `Button` import qilingan ilova bundle'ida `DatePicker` kodi bo'lmasligi kerak).
- Overlay'lar (Modal, Drawer, Popover, Tooltip, Dropdown, Select listbox) — kontent faqat ochilganda mount; `forceMount` default emas.
- Virtualizatsiya: `ListBox`, `Select`, `ComboBox`, `Autocomplete`, `Table` — `virtualize` prop orqali (`@tanstack/vue-virtual`, Reka bog'liqligi sifatida allaqachon bor).
- Animatsiya faqat `transform` / `opacity` (HeroUI CSS allaqachon shunday; yangi qo'shilgan animatsiyalar ham shu qoidaga bo'ysunadi), `prefers-reduced-motion` hurmat qilinadi.
- Katta ro'yxat komponentlarida `shallowRef` / `markRaw` — har elementni chuqur reaktiv qilmaslik.
- **Byudjet (builder aniqlashtiradi, taxminiy):** `Button` + CSS ≤ 6 KB gzip; 10 000 elementli `Select` 100 ms dan tez ochiladi va scroll 60 fps; 1 000 qatorli `Table` scroll'da long task (>50 ms) yo'q.

### 6.6 Nuxt module

- Moslik: `nuxt >= 3.13` (Nuxt 3 va 4), asosiy test Nuxt 4.x da (hozirgi `latest` 4.6). *(mening qarorim — module uchun ikkalasini qo'llash deyarli bepul)*
- `@<scope>/nuxt`: komponentlarni prefix bilan auto-import (default prefiks yo'q, `prefix` opsiyasi bor), CSS'ni ulash, `build.transpile` sozlash.
- Dark mode `.dark` klass / `data-theme` orqali — `@nuxtjs/color-mode` bilan mos.
- SSR: hydration ogohlantirishlarisiz ishlashi playground'ning Nuxt varianti bilan tekshiriladi.

### 6.7 Komponentlar qamrovi va Reka mosligi

Reka UI 2.11 da bor: Accordion, AlertDialog, Autocomplete, Avatar, Calendar, Checkbox, Collapsible, ColorArea, ColorField, ColorSlider, ColorSwatch, ColorSwatchPicker, Combobox, DateField, DatePicker, DateRangePicker, Dialog, Drawer, DropdownMenu, Field, Form, Label, Listbox, NumberField, Pagination, PinInput, Popover, Progress, RadioGroup, RangeCalendar, ScrollArea, Select, Separator, Slider, Switch, Tabs, TagGroup, TimeField, Toast, Toggle, ToggleGroup, Toolbar, Tooltip.

Reka'da yo'q — o'zimiz yozamiz: Table (+ virtualizatsiya), ProgressCircle, Meter, ScrollShadow, Breadcrumbs, SearchField, ButtonGroup, CloseButton, Link, Kbd, Chip, Badge, Card, Surface, Skeleton, Spinner, Typography, Fieldset, Description, ErrorMessage/FieldError, InputGroup, Sheet.

### 6.8 Tillar (i18n) — foydalanuvchi qarori: ingliz + rus

- Poydevor bosqichida `HeroProvider` (nom — builder'ga) komponenti: Reka `ConfigProvider` ni o'raydi, `locale` (`en-US` default, `ru-RU`) va ixtiyoriy `messages` override qabul qiladi. Provider'siz ham ishlaydi (default `en-US`).
- Screen reader / UI matnlari ("Close", "Next month", "Clear", "Loading"…) — `en` va `ru` lug'atlari `packages/vue/src/i18n` da; har komponent matnni faqat shu yerdan oladi (komponent ichida qattiq yozilgan matn bo'lmaydi).
- Sana/raqam formatlash — `@internationalized/date` / `@internationalized/number` + `Intl` (Reka bilan bir xil), shuning uchun boshqa tillar keyin faqat lug'at qo'shish bilan qo'shiladi.
- Nuxt module: `locale` opsiyasi; `@nuxtjs/i18n` ishlatilsa uning joriy tilidan olish.
- RTL — maqsad emas. Lekin HeroUI CSS'idagi logical property'lar (`ms-`, `pe-`) saqlanadi, buzilmaydi.

### 6.9 Tarqatish — foydalanuvchi qarori: private GitHub

- Private GitHub repo; paketlar GitHub Packages'ga publish qilinadi. Scope = foydalanuvchining GitHub username yoki org nomi (GitHub Packages talabi) — builder birinchi publish'dan oldin so'raydi.
- Versiyalash: Changesets; publish GitHub Actions orqali (tag yoki `main` ga merge'da).
- Iste'molchi loyihalar uchun README'da `.npmrc` sozlash yo'riqnomasi (`@<scope>:registry=https://npm.pkg.github.com` + token).
- Private bo'lgani uchun "HeroUI" nomi bo'yicha trademark muammosi yo'q; Apache-2.0 talablari (LICENSE, NOTICE) baribir bajariladi.

### 6.10 Bosqichlar — *mening qarorim (bog'liqlik tartibi bo'yicha)*

0. **Poydevor:** monorepo, `styles` nusxasi, tema, core composable'lar (6.3), i18n provider + en/ru lug'atlar (6.8), playground, React reference ilova, test infratuzilmasi, Nuxt module skeleti, GitHub Packages publish pipeline (6.9).
1. **Asosiy + formalar:** Button, ButtonGroup, CloseButton, Link, Kbd, Spinner, Separator, Surface, Card, Chip, Badge, Avatar, AvatarGroup, Skeleton, Typography, Label, Description, FieldError, ErrorMessage, Input, TextArea, TextField, InputGroup, Checkbox, CheckboxGroup, RadioGroup, Switch, Fieldset, Form.
2. **Overlay'lar:** Popover, Tooltip, Modal, AlertDialog, Drawer, Sheet, Dropdown, Toast.
3. **Kolleksiyalar va navigatsiya:** ListBox, Select, ComboBox, Autocomplete, TagGroup, Tabs, Accordion, Disclosure, DisclosureGroup, Breadcrumbs, Pagination, Toolbar, ToggleButton, ToggleButtonGroup, ScrollShadow, Table.
4. **Raqam, sana, progress:** NumberField, Slider, Meter, ProgressBar, ProgressCircle, SearchField, InputOTP, Calendar, RangeCalendar, DateField, TimeField, DatePicker, DateRangePicker.
5. **Rang:** ColorSwatch, ColorSwatchPicker, ColorField, ColorSlider, ColorArea, ColorPicker.

Har bosqich oxirida foydalanuvchi ishlaydigan natijani ko'radi (playground).

## 7. Tekshirish strategiyasi

- **Unit / behavior:** Vitest + `@vue/test-utils` — props → klasslar, `v-model`, klaviatura navigatsiyasi, data-atributlar to'g'ri qo'yilishi.
- **Vizual etalon:** `reference/` (asl `@heroui/react@3.2.7`) va `playground/` dagi bir xil misollarni Playwright bilan screenshot qilib solishtirish (light + dark, hover/focus/pressed/disabled holatlari). Asosiy "to'g'rilik" mezoni shu.
- **DOM paritet:** har komponent uchun kalit elementlarda `class` va `data-*` atributlar to'plami React versiyasi bilan solishtiriladi.
- **A11y:** Playwright + axe-core, har komponent sahifasida.
- **Tezlik:** bundle-size testi (6.5 byudjeti), tree-shaking testi, katta ro'yxat benchmark'i.
- **Figma:** bosqich oxirida ko'zdan solishtirish uchun.

## 8. Builder ixtiyoriga qoldirilganlar

- Ichki fayl tuzilishi, adapterlarni qanday umumlashtirish.
- Library build vositasi (Vite library mode / tsdown / unbuild).
- Aniq tezlik byudjeti raqamlari (6.5 dagi taxminlar asosida).
- Reka'da bor, lekin HeroUI anatomiyasiga to'g'ri kelmaydigan joylarda Reka'ni ishlatish yoki o'zimiz yozish.
