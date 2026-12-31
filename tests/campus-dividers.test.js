// Raised dividers, zebra crossings and speed breakers (campus/src/dividers.js), on the real campus map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { planDividers, buildDividers } from '../campus/src/dividers.js';
import { toPts } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const plan = planDividers(data), div = buildDividers(plan, heightAt);

describe('dividers', () => {
  it('runs between the halves of the dual roads, never down the middle of one', () => {
    expect(div.stats.metres).toBeGreaterThan(8000);
    let on = 0, n = 0;
    for (const p of data.paths) if (p.k === 'road' && p.w >= 6) {
      const pts = toPts(p.p);
      for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); for (let d = 0; d < L; d += 2) { n++; if (plan.onDivider(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * d / L, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * d / L)) on++; } }
    }
    expect(n).toBeGreaterThan(5000);
    expect(on).toBe(0); // so trips that follow the roads never meet a kerb
  });

  it('leaves every footpath and side road open where it crosses', () => {
    const cross = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
    let shut = 0;
    for (const p of data.paths) { const pts = toPts(p.p); for (let i = 1; i < pts.length; i++) for (const run of plan.runs) {
      if (Math.min(...run.map(q => Math.hypot(q.x - pts[i][0], q.z - pts[i][1]))) > 300) continue;
      for (let j = 1; j < run.length; j++) if (cross(pts[i - 1], pts[i], [run[j - 1].x, run[j - 1].z], [run[j].x, run[j].z])) shut++;
    } }
    expect(shut).toBe(0);
  });

  it('is a step too high to walk up but low enough to jump, and the speed breakers can be ridden over', () => {
    for (const run of plan.runs) { const p = run[run.length >> 1], rise = div.surfaceAt(p.x, p.z) - heightAt(p.x, p.z); expect(rise).toBeGreaterThan(0.25); expect(rise).toBeLessThan(0.75); expect(div.kerbAt(p.x, p.z)).toBe(true); }
    for (const h of plan.humps) { const o = (h.from + h.to) / 2, x = h.x - h.uz * o, z = h.z + h.ux * o, rise = div.surfaceAt(x, z) - heightAt(x, z); expect(rise).toBeGreaterThan(0.04); expect(rise).toBeLessThan(0.1); }
  });

  it('keeps clear of the start and the Main Gate, and has crossings for people', () => {
    for (const g of [data.spawn, data.markers.main_gate]) expect(plan.onDivider(g.x, g.z)).toBeNull();
    expect(plan.zebras.length).toBeGreaterThan(10);
    for (const z of plan.zebras) expect(plan.onDivider(z.x, z.z)).toBeNull();
  });
});
