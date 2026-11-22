import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    include: ['test/**/*.test.ts'],
    exclude: ['test/bundle/**', '**/node_modules/**'],
    typecheck: { checker: 'vue-tsc', include: ['test/**/*.test-d.ts'] },
  },
})
