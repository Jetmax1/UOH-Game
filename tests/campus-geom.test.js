// inside() sorts long outlines into bands to answer faster (campus/src/geom.js): the answers must be the plain ones.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { inside, toPts, rng } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const plain = (rings, x, z) => { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

describe('inside', () => {
  it('agrees with the plain test for every mapped area, at random points and at the corners themselves', () => {
    const r = rng(3); let long = 0, wrong = 0;
    for (const a of data.areas) {
      const rings = a.rings.map(toPts), xs = rings[0].map(p => p[0]), zs = rings[0].map(p => p[1]);
      if (rings[0].length >= 24) long++;
      const x0 = Math.min(...xs) - 5, x1 = Math.max(...xs) + 5, z0 = Math.min(...zs) - 5, z1 = Math.max(...zs) + 5;
      const pts = [...Array.from({ length: 300 }, () => [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)]), ...rings[0], ...rings[0].map(p => [p[0] + 1, p[1]])];
      for (const [x, z] of pts) if (inside(rings, x, z) !== plain(rings, x, z)) wrong++;
    }
    expect(long).toBeGreaterThan(3);
    expect(wrong).toBe(0);
  });
});
