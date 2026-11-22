import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// The JS is bundled (not emitted by tsc) so imports are fully specified (`./utils/index.js`)
// and load in plain Node ESM — SSR servers externalize this package. Every component barrel
// is its own entry so the `./components/*` export keeps a `dist/components/<name>/index.js`.
const components = readdirSync('src/components', { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => `src/components/${d.name}/index.ts`)

export default defineConfig({
  build: {
    lib: {
      entry: ['src/index.ts', 'src/utils/index.ts', 'src/components/index.ts', ...components],
      formats: ['es'],
    },
    minify: false,
    reportCompressedSize: false,
    rollupOptions: {
      external: [/^tailwind-variants/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
