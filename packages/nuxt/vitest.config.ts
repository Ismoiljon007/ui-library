import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // The browser test drives a dev-mode Nuxt server (first request compiles on demand) and a
    // real Chromium; cold CI runs exceed Vitest's 5 s default. @nuxt/test-utils only extends
    // the setup hook's timeout, not the tests'.
    testTimeout: 60_000,
  },
})
