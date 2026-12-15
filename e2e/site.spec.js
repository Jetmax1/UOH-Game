// The published site, assembled as Vercel serves it (npm run site:build, vercel.json): UOH Stories at the main URL, the
// earlier 2D game at /classic/, each loading its own files from its own folder.
import { test, expect } from '@playwright/test';

const SITE = 'http://127.0.0.1:4175/';

test('the main URL is UOH Stories, and About links to the 2D game at /classic/', async ({ page }) => {
  const bad = [];
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  await page.goto(SITE);
  await expect(page).toHaveTitle(/UOH Stories/);
  await page.waitForFunction(() => window.toolkit?.discovery, null, { timeout: 90_000 });
  expect(await page.evaluate(() => window.toolkit.discovery.total)).toBe(49);
  await page.getByRole('button', { name: 'About' }).click();
  await expect(page.getByRole('link', { name: 'classic' })).toHaveAttribute('href', 'classic/');
  expect(bad).toEqual([]);
});

test('the 2D game still runs from /classic/', async ({ page }) => {
  const bad = [];
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${SITE}classic/?debug=1`);
  await expect(page).toHaveTitle(/University of Hyderabad Campus Adventure/);
  await page.waitForFunction(() => !!window.__uohGame, null, { timeout: 30_000 });
  await page.locator('#btn-start-play').click();
  await page.waitForFunction(() => window.__uohGame.uiManager.isGameStarted);
  expect(errors).toEqual([]);
  expect(bad).toEqual([]);
});
