// Cast shadows and wind (campus/src/shadows.js, look.js WIND), checked on the drawn pixels.
import { test, expect } from '@playwright/test';

test('trees and buildings cast shadows and the plants move in the wind', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://127.0.0.1:4174/?title=0&nature=1');
  await page.waitForFunction(() => window.toolkit?.natureReady, null, { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const t = window.toolkit; await t.natureReady;
    if (!t.shadows) return { software: t.info.software };
    const gl = t.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const shot = () => { t.step(1); const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const diff = (a, b) => { let n = 0, darker = 0; for (let i = 0; i < a.length; i += 4) { const d = a[i] + a[i + 1] + a[i + 2] - b[i] - b[i + 1] - b[i + 2]; if (Math.abs(d) > 24) { n++; if (d < 0) darker++; } } return [n / (W * H), darker / Math.max(1, n)]; };
    t.player.go(-330, 130); const y = t.heightAt(-330, 130);
    t.freeCam = { pos: [-330, y + 2, 130], at: [-350, y + 0.6, 120] };
    t.step(60);
    t.wind.z = 0; // still air: only the shadows differ
    const lit = shot(), update = t.shadows.update; t.shadows.update = () => { t.terrain.userData.material.uniforms.uShOn.value = 0; };
    const bare = shot(); t.shadows.update = update; shot();
    t.wind.z = 1; const a = shot(); t.step(20); const b = shot();
    // the maps are kept while the player stands still
    const before = t.shadows.maps.near.draws; t.step(3); shot();
    return { shadow: diff(lit, bare), wind: diff(a, b), redrawn: t.shadows.maps.near.draws - before, glError: gl.getError() };
  });
  expect(errors).toEqual([]);
  test.skip(!!r.software, 'no graphics card: the game leaves shadows out');
  expect(r.shadow[0]).toBeGreaterThan(0.05); // part of the view is in shade
  expect(r.shadow[1]).toBeGreaterThan(0.95); // and shade only darkens
  expect(r.wind[0]).toBeGreaterThan(0.02);
  expect(r.redrawn).toBe(0);
  expect(r.glError).toBe(0);
});
