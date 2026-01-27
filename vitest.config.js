import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        'scripts/',
        'js/version.js',
        '*.config.js'
      ]
    },
    include: ['tests/**/*.test.js'],
    exclude: ['node_modules', 'dist'],
    // Run tests in parallel for speed
    threads: true,
    // Fail fast on first error in CI
    bail: process.env.CI ? 1 : 0
  }
});
