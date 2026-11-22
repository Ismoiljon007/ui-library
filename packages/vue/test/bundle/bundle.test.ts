import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { build } from 'vite'
import { expect, test } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const distEntry = resolve(here, '../../dist/index.js')
// Measured 6940 B at Stage 0 (JS 5472 + CSS 1468) against a realistic Vue baseline.
// ~75% of the JS delta is the shared tailwind-variants/lite engine, paid once for all
// components. Spec 6.5 marks the number as approximate.
const BUDGET_BYTES = 7168

const gz = (s: string) => gzipSync(s).length

async function buildFixture(name: 'baseline' | 'button'): Promise<{ js: string, css: string }> {
  if (!existsSync(distEntry)) {
    throw new Error(`${distEntry} is missing: run pnpm --filter @ismoiljon007/vue build first`)
  }
  const result = await build({
    configFile: false,
    mode: 'production',
    // vitest sets NODE_ENV=test, which would otherwise bundle Vue's dev build
    define: { 'process.env.NODE_ENV': '"production"' },
    root: resolve(here, 'fixtures', name),
    logLevel: 'silent',
    plugins: [vue(), tailwindcss()],
    resolve: { alias: { '@ismoiljon007/vue': distEntry } },
    build: { write: false, minify: true },
  })
  const outputs = (Array.isArray(result) ? result : [result]).flatMap(r =>
    'output' in r ? r.output : [],
  )
  let js = ''
  let css = ''
  for (const o of outputs) {
    if (o.type === 'chunk') {
      js += o.code
    }
    else if (o.fileName.endsWith('.css')) {
      css += String(o.source)
    }
  }
  return { js, css }
}

test('tree-shaking: HeroUIProvider code is absent when only Button is imported', async () => {
  const { js } = await buildFixture('button')
  expect(js).toMatch(/["'`]button["'`]/) // data-slot value
  expect(js).not.toContain('HeroUIProvider')
})

test('budget: Button (JS + CSS) <= 7 KB gzip', async () => {
  const [b, x] = await Promise.all([buildFixture('baseline'), buildFixture('button')])
  const jsDelta = gz(x.js) - gz(b.js)
  const cssDelta = gz(x.css) - gz(b.css)
  const delta = jsDelta + cssDelta
  console.info(`Button gzip delta: JS ${jsDelta} B + CSS ${cssDelta} B = ${delta} B (budget ${BUDGET_BYTES} B)`)
  expect(delta).toBeLessThanOrEqual(BUDGET_BYTES)
})
