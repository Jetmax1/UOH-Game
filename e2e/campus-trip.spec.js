// The first five minutes (docs: the owner's playtest brief): a first visit starts at the IGM Library, finds it by
// walking forward, hears Divya's tip, pins Buffalo Lake with F, and rides the route to the lake's bank.
import { test, expect } from '@playwright/test';

const URL = 'http://127.0.0.1:4174/';

test('first visit: library found by walking forward, then Divya\'s tip leads by bicycle to Buffalo Lake', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto(URL);
  await page.waitForFunction(() => window.toolkit?.terrain, null, { timeout: 90_000 });
  await expect(page.getByRole('radio', { name: 'IGM Library' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'Start walking' }).click();

  // walk straight ahead: the library is found within 30 s of game time
  const secs = await page.evaluate(() => {
    const t = window.toolkit;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));
    let s = 0; while (t.discovery.count === 0 && s < 30) { t.step(30); t.discovery.update(performance.now() + s * 1000); s++; }
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
    return s;
  });
  expect(secs).toBeLessThan(30);
  await expect(page.locator('.book-count')).toHaveText('1/49');

  // Divya's tip, pinned with F
  await page.evaluate(async () => {
    const t = window.toolkit; await t.npcs.load(); t.step(5);
    const s = t.npcs.spots.find(q => q.kind === 'library'), d = s.people.find(p => p.p.name === 'Divya');
    t.player.go(d.x - s.u[0] * 1.5, d.z - s.u[1] * 1.5); t.step(5);
  });
  await expect(page.locator('#ui .say')).toContainText('Buffalo Lake');
  await page.keyboard.press('KeyF');
  await expect(page.locator('#ui .pin-chip')).toContainText('Buffalo Lake');

  // ride the route to the bank: the lake is discovered there and the pin clears
  const out = await page.evaluate(async () => {
    const t = window.toolkit; t.step(40); await new Promise(r => setTimeout(r, 1100)); t.tips.update(performance.now(), t.player, null, { found: t.discovery.found });
    const route = t.tips.path.slice(); t.player.ride(true);
    let wp = 1, frames = 0; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));
    while (frames < 30 * 240 && wp < route.length) {
      const p = t.player.pos, [x, z] = route[wp];
      if (Math.hypot(x - p.x, z - p.z) < 4) { wp++; continue; }
      t.player.look(Math.atan2(-(x - p.x), -(z - p.z)), -0.15); t.step(15); frames += 15; t.discovery.update(performance.now() + frames * 40);
    }
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); t.step(5);
    t.tips.update(performance.now(), t.player, null, { found: t.discovery.found });
    return { seconds: frames / 30, found: [...t.discovery.found], pinned: t.tips.pinned };
  });
  expect(out.found).toContain('buffalo_lake');
  expect(out.seconds).toBeLessThan(240);
  expect(out.pinned).toBeNull();
});
