import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 3000,
    open: false,
    host: true
  },
  test: {
    // Unit tests only; browser tests in e2e/ are run by Playwright.
    include: ['tests/**/*.test.js']
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // No source maps in the published build: they would publish the full
    // source and its comments. Use `npm run dev` to debug.
    sourcemap: false
  }
});
