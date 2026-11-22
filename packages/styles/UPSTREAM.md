# Upstream

- Source: `@heroui/styles`
- Version: 3.2.7
- Copied: 2026-11-22
- License: Apache-2.0 (see `LICENSE`, `NOTICE`)

Re-run with `node scripts/upstream.mjs copy <version>`.

## Mapping (upstream `package/` -> `packages/styles/`)

| From | To |
| --- | --- |
| `dist/index.css` | `css/index.css` |
| `dist/base` | `css/base` |
| `dist/components/*.css` (incl. `index.css`) | `css/components` |
| `dist/themes` | `css/themes` |
| `dist/utilities` | `css/utilities` |
| `dist/variants` | `css/variants` |
| `src` | `src` |
| `LICENSE` | `LICENSE` |

## Modifications

Each modified file starts with a `/* Modified by heroui-vue: ... */` header.

1. `css/index.css`: the `@import "tw-animate-css";` line and the comment above it are removed. Overlays use HeroUI's own keyframes in `base/overlay-motion.css`.
2. `src/**/*.ts`: `from "tailwind-variants"` is replaced with `from "tailwind-variants/lite"` (no tailwind-merge).
