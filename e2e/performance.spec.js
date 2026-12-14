import { devices, test } from '@playwright/test';

test.skip(process.env.UOH_PERF_BASELINE !== '1', 'Opt-in timing measurement');
test.use(devices['Pixel 5']);

test('records the opening walk under desktop mobile emulation', async ({ page, browser }, testInfo) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/?debug=1&seed=2026');
  await page.locator('#btn-start-play').tap();
  await page.keyboard.down('d');

  const result = await page.evaluate(async () => {
    const frames = [];
    await new Promise(resolve => {
      let first;
      let previous;
      function sample(now) {
        first ??= now;
        if (previous !== undefined) frames.push(now - previous);
        previous = now;
        if (now - first >= 5000) resolve();
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
    const sorted = [...frames].sort((a, b) => a - b);
    const percentile = value => Number(sorted[Math.ceil(sorted.length * value) - 1].toFixed(1));
    return {
      frameCount: frames.length,
      medianFrameMs: percentile(0.50),
      p95FrameMs: percentile(0.95),
      framesOver33Ms: frames.filter(ms => ms > 33.4).length
    };
  });
  await page.keyboard.up('d');
  const record = { browser: browser.version(), cpuThrottle: 4, sampleSeconds: 5, ...result };
  console.log(JSON.stringify(record));
  await testInfo.attach('mobile-emulation-baseline.json', {
    body: JSON.stringify(record, null, 2),
    contentType: 'application/json'
  });
});
