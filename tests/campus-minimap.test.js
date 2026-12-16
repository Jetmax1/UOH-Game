// The minimap's geometry (campus/src/minimap.js): the projection and the heading-up turn. Drawing needs a canvas,
// so the browser test (e2e/campus-ui.spec.js) checks the pictures.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeProjection, headingUp, MAP_SCALE } from '../campus/src/minimap.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const campus = data.areas.find((a) => a.k === 'campus').rings[0];

describe('minimap projection', () => {
  const proj = makeProjection(data, MAP_SCALE.high);
  it('fits the whole campus on the map image', () => {
    for (let i = 0; i < campus.length; i += 2) {
      const [u, v] = proj.toMap(campus[i], campus[i + 1]);
      expect(u).toBeGreaterThan(0); expect(u).toBeLessThan(proj.w);
      expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(proj.h);
    }
  });
  it('puts north up and east right', () => {
    const [u0, v0] = proj.toMap(0, 0), [u1] = proj.toMap(100, 0), [, v1] = proj.toMap(0, -100);
    expect(u1).toBeGreaterThan(u0); // east (+x) is to the right
    expect(v1).toBeLessThan(v0);    // north (-z) is up
  });
  it('keeps the map image small enough for a phone', () => {
    for (const q of ['high', 'low']) {
      const p = makeProjection(data, MAP_SCALE[q]);
      expect(p.w * p.h * 4 / 1e6, q).toBeLessThan(q === 'low' ? 10 : 30); // megabytes of pixels
    }
  });
  it('turns the map so the way the player faces points up', () => {
    for (const yaw of [0, 0.7, Math.PI / 2, 2.5, -1.2]) {
      const t = headingUp(yaw), [dx, dz] = [-Math.sin(yaw), -Math.cos(yaw)]; // the view direction on the map (x, y-down)
      const x = dx * Math.cos(t) - dz * Math.sin(t), y = dx * Math.sin(t) + dz * Math.cos(t); // canvas rotate(t)
      expect(x).toBeCloseTo(0); expect(y).toBeCloseTo(-1);
    }
  });
});
