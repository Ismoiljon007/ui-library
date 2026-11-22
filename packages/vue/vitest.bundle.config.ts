import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/bundle/**/*.test.ts'],
    testTimeout: 120_000,
  },
})
