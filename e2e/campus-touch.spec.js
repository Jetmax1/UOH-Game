// The 3D game's phone controls (campus/src/touch.js), driven with real touch input on an emulated phone.
import { test, expect } from '@playwright/test';

const URL = 'http://127.0.0.1:4174/';
const ready = (page) => page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
const pos = (page) => page.evaluate(() => { const p = window.toolkit.player.pos; return [p.x, p.y, p.z]; });
const step = (page, n) => page.evaluate((k) => window.toolkit.step(k), n);

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('shows the touch controls, uses the light preset, and the stick, look and jump all work', async ({ page }) => {
    await page.goto(URL);
    await ready(page);
    await expect(page.locator('#touch')).toHaveClass(/on/);
    await page.getByRole('button', { name: 'Start walking' }).tap();
    await expect(page.getByRole('button', { name: 'Jump' })).toBeVisible();
    expect(await page.evaluate(() => window.toolkit.info.quality)).toBe('low');
    expect(await page.evaluate(() => window.toolkit.renderer.getPixelRatio())).toBeLessThanOrEqual(1.5);

    const cdp = await page.context().newCDPSession(page);
    const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });

    // left thumb: a light push forward walks slowly
    const p0 = await pos(page);
    await touch('touchStart', [{ x: 80, y: 650, id: 1 }]);
    await touch('touchMove', [{ x: 80, y: 622, id: 1 }]);
    await step(page, 30);
    const p1 = await pos(page);
    const walk = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
    expect(walk).toBeGreaterThan(1);
    expect(walk).toBeLessThan(3.5);

    // pushed to the rim: runs, while a second finger on the right turns the camera
    const yaw0 = await page.evaluate(() => window.toolkit.player.state.camYaw);
    await touch('touchMove', [{ x: 80, y: 560, id: 1 }]);
    await touch('touchMove', [{ x: 80, y: 560, id: 1 }, { x: 300, y: 400, id: 2 }]);
    await touch('touchMove', [{ x: 80, y: 560, id: 1 }, { x: 340, y: 400, id: 2 }]);
    // touch input reaches the page asynchronously (later when the page is busy): wait until the look has turned
    await expect.poll(() => page.evaluate(() => window.toolkit.player.state.camYaw), { timeout: 5000 }).not.toBeCloseTo(yaw0, 2);
    await step(page, 30);
    const p2 = await pos(page);
    expect(Math.hypot(p2[0] - p1[0], p2[2] - p1[2])).toBeGreaterThan(7);
    expect(await page.evaluate(() => window.toolkit.player.state.camYaw)).not.toBeCloseTo(yaw0, 2);

    // let go: stops
    await touch('touchEnd', []);
    await step(page, 5);
    const p3 = await pos(page);
    await step(page, 20);
    const p4 = await pos(page);
    expect(Math.hypot(p4[0] - p3[0], p4[2] - p3[2])).toBeLessThan(0.05);

    // jump
    await page.getByRole('button', { name: 'Jump' }).tap();
    // the highest point reached (real frames also run between steps, so a fixed moment can miss the peak)
    let top = -Infinity;
    for (let i = 0; i < 12; i++) { await step(page, 1); top = Math.max(top, (await pos(page))[1]); }
    expect(top - p4[1]).toBeGreaterThan(0.3);
  });
});

test('on a desktop the touch controls stay hidden and the full preset is used', async ({ page }) => {
  await page.goto(URL);
  await ready(page);
  await expect(page.locator('#touch')).not.toHaveClass(/on/);
  const { quality, software } = await page.evaluate(() => window.toolkit.info);
  expect(quality).toBe(software ? 'low' : 'high'); // a machine without a GPU (CI) gets the light settings
});
