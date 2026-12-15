// UOH Stories on a slow phone: the production build with the CPU throttled 4x (roughly a low-end Android phone), to
// keep load time and memory in check as the map grows. Prints what it measured; budgets are generous on purpose.
import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

test('loads within budget on a throttled phone and keeps memory modest', async ({ page }) => {
  test.setTimeout(180_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const t0 = Date.now();
  await page.goto('http://127.0.0.1:4174/');
  await page.waitForFunction(() => window.toolkit?.terrain, null, { timeout: 120_000 });
  const loadS = (Date.now() - t0) / 1000;

  const m = await page.evaluate(async () => {
    const t = window.toolkit, scene = t.terrain.parent, seen = new Set();
    let geo = 0, tex = 0;
    const texBytes = (x) => { if (!x?.isTexture || seen.has(x)) return; seen.add(x); const [w, h] = x.userData.size || [x.image?.width || 0, x.image?.height || 0]; tex += w * h * 4 * (x.generateMipmaps ? 4 / 3 : 1); };
    scene.traverse((o) => {
      const g = o.geometry;
      if (g && !seen.has(g)) { seen.add(g); for (const a of Object.values(g.attributes)) if (!seen.has(a.array)) { seen.add(a.array); geo += a.array.byteLength; } if (g.index && !seen.has(g.index.array)) { seen.add(g.index.array); geo += g.index.array.byteLength; } }
      if (o.isInstancedMesh) for (const a of [o.instanceMatrix, o.instanceColor]) if (a && !seen.has(a.array)) { seen.add(a.array); geo += a.array.byteLength; }
      for (const u of Object.values(o.material?.uniforms || {})) texBytes(u.value);
    });
    const far = t.terrain.userData.material.uniforms.uMap.value; // its canvas is freed after upload: userData.size
    t.ui.start(); const b = await t.bench(60);
    return { quality: t.info.quality, heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6), geoMB: Math.round(geo / 1e6), texMB: Math.round(tex / 1e6),
      farTex: far.userData.size, near: t.info.ground ? [t.info.ground.rect.w, +t.info.ground.ms.toFixed(1)] : null, frameMs: b.ms, p90: b.p90, calls: b.calls };
  });
  console.log('phone budget:', JSON.stringify({ loadS, ...m }));
  expect(m.quality).toBe('low');
  expect(loadS).toBeLessThan(45);
  expect(m.heapMB).toBeLessThan(300);
  expect(m.geoMB).toBeLessThan(120);
  expect(m.texMB).toBeLessThan(64);
});
