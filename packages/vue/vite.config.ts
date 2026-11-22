import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: { index: 'src/index.ts', components: 'src/components.ts' },
      formats: ['es'],
    },
    rollupOptions: {
      external: [/^vue/, /^reka-ui/, /^@ismoiljon007\/styles/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
