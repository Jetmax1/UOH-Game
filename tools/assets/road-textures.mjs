// road-textures.mjs: makes the road, pavement and paving textures (campus/public/textures/ground/) from three CC0
// pictures by Poly Haven (polyhaven.com), kept in tools/assets-src/road/ (not in the repository):
//   asphalt_04.jpg, concrete_pavers.jpg, square_concrete_pavers.jpg (the 1k "Diffuse" JPGs)
//
//   node tools/assets/road-textures.mjs
//
// Each is shrunk to 512 px and lightened. The zigzag pavers are coloured stone by stone, faded red among grey, as on
// Hyderabad's footpaths. Drawn in Microsoft Edge through Playwright, so no image library is needed.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const src = n => `data:image/jpeg;base64,${readFileSync(`tools/assets-src/road/${n}.jpg`).toString('base64')}`;
const browser = await chromium.launch({ channel: 'msedge' }), page = await browser.newPage();
const make = (url, how) => page.evaluate(async ([url, how]) => {
  const img = new Image(); img.src = url; await img.decode();
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S), p = d.data;
  // the stones: 7 across, 12 rows, every other row shifted by half a stone, the joints between rows a wave
  const W = S / 7, H = S / 12, red = (r, k) => [1, 0, 0, 1, 0, 1, 0][(((k + r * 3) % 7) + 7) % 7];
  const stone = (x, y) => {
    let r = Math.floor((y - 4) / H); // each joint bulges down below the upper row's own joints
    const wave = q => (q + 1) * H + 4 * (1 + Math.max(-1, Math.min(1, 1.8 * Math.cos(2 * Math.PI * (x - (q % 2 ? 0 : W / 2)) / W)))) - 1;
    r = Math.floor(y / H); if (y > wave(r)) r++; else if (y < wave(r - 1)) r--;
    r = (r + 12) % 12; return [r, Math.floor((x - (r % 2 ? 0 : W / 2)) / W + 7) % 7];
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4; let v = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255;
    if (how === 'zigzag') { const t = red(...stone(x, y)) ? [1.62, 1.12, 1.0] : [1.42, 1.38, 1.3]; for (let k = 0; k < 3; k++) p[i + k] = 255 * Math.min(1, (0.75 * v + 0.25 * p[i + k] / 255) * t[k] * 1.12); }
    else for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, p[i + k] * 1.25);
  }
  g.putImageData(d, 0, 0); return c.toDataURL('image/webp', 0.82).split(',')[1];
}, [url, how]);
for (const [out, from, how] of [['asphalt', 'asphalt_04', ''], ['sidewalk', 'concrete_pavers', 'zigzag'], ['pavers', 'square_concrete_pavers', '']]) {
  const b = Buffer.from(await make(src(from), how), 'base64'); writeFileSync(`campus/public/textures/ground/${out}.webp`, b); console.log(out, `${(b.length / 1024).toFixed(0)} KB`);
}
await page.setContent(`<body style="margin:0"><img src="data:image/webp;base64,${readFileSync('campus/public/textures/ground/sidewalk.webp').toString('base64')}" style="width:512px">`);
if (process.argv[2]) await page.screenshot({ path: process.argv[2], clip: { x: 0, y: 0, width: 512, height: 512 } });
await browser.close();
