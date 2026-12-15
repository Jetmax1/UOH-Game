import { defineConfig } from '@playwright/test';

/**
 * Browser tests (e2e/). Run with: npm run test:e2e
 *
 * Locally this uses the Microsoft Edge already installed on Windows, so no
 * browser download is needed. On CI it uses Playwright's own Chromium
 * (installed by `npx playwright install --with-deps chromium`).
 */
const PORT = 4173;
export const CAMPUS_PORT = 4174;

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: process.env.CI ? undefined : 'msedge',
    headless: true,
    viewport: { width: 1366, height: 768 },
    trace: 'retain-on-failure'
  },
  webServer: [
    {
      command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
      url: `http://127.0.0.1:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000
    },
    {
      // the new 3D game (campus/): e2e/campus-*.spec.js
      command: `npm run campus:build && npx vite preview --config campus/vite.config.js --host 127.0.0.1 --port ${CAMPUS_PORT} --strictPort`,
      url: `http://127.0.0.1:${CAMPUS_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000
    }
  ]
});
