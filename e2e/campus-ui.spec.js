// UOH Stories' title screen, menu and About page (campus/src/ui.js).
import { test, expect } from '@playwright/test';

const URL = 'http://127.0.0.1:4174/';

test('title, About, start, menu: the player only moves while walking', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
  await expect(page).toHaveTitle(/UOH Stories/);
  await expect(page.getByRole('heading', { name: 'UOH Stories', level: 1 })).toBeVisible();
  await expect(page.getByText('not affiliated with the University of Hyderabad')).toBeVisible();

  // keys do nothing on the title
  const pos = () => page.evaluate(() => [window.toolkit.player.pos.x, window.toolkit.player.pos.z]);
  const p0 = await pos();
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.toolkit.step(20)); await page.keyboard.up('KeyW');
  expect(await pos()).toEqual(p0);

  // About: the disclaimer and the credits the licences ask for
  await page.getByRole('button', { name: 'About' }).click();
  const about = page.getByRole('dialog', { name: 'About UOH Stories' });
  await expect(about).toBeVisible();
  for (const text of ['not made, endorsed or checked by the University of Hyderabad', 'OpenStreetMap contributors', 'Open Database Licence', 'Copernicus', 'campus-toolkit', 'three.js']) {
    await expect(about).toContainText(text);
  }
  await about.getByRole('button', { name: 'Close' }).click();

  // start walking: now keys move the player
  await page.getByRole('button', { name: 'Start walking' }).click();
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.toolkit.step(20)); await page.keyboard.up('KeyW');
  const p1 = await pos();
  expect(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])).toBeGreaterThan(1);

  // Esc opens the menu, which pauses; "Back to the walk" resumes
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Back to the walk' })).toBeVisible();
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.toolkit.step(20)); await page.keyboard.up('KeyW');
  expect(await pos()).toEqual(p1);
  await page.getByRole('button', { name: 'Back to the walk' }).click();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
});
