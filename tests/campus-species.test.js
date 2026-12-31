import { describe, it, expect } from 'vitest';
import { KINDS, growTree, allTrees, named } from '../campus/src/species.js';
import { kindFor } from '../campus/src/trees.js';

describe('the kinds of tree', () => {
  it('grows every kind whole: finite, light enough, the crown above a walker, the foot in the ground', () => {
    for (const t of allTrees()) {
      for (const g of [t.bark, t.leaf, t.solid]) for (const k of ['position', 'normal', 'uv', 'color', 'aTint']) expect(g.attributes[k].array.every(Number.isFinite), `${t.name} ${k}`).toBe(true);
      expect((t.bark.attributes.position.count + t.leaf.attributes.position.count) / 3, t.name).toBeLessThan(3200);
      t.bark.computeBoundingBox(); expect(t.bark.boundingBox.min.y).toBeLessThan(-0.2);
      expect(t.H).toBeGreaterThan(t.spec.shrub ? 2 : 4); expect(t.H).toBeLessThan(18);
    }
  });
  it('grows a kind the same every time, and different kinds to different shapes', () => {
    expect(growTree(KINDS[0], 3).leaf.attributes.position.array).toEqual(growTree(KINDS[0], 3).leaf.attributes.position.array);
    expect(new Set(allTrees().map(t => `${t.R.toFixed(1)}/${t.H.toFixed(1)}`)).size).toBe(KINDS.length);
  });
  it('puts wide trees only where there is room, eucalyptus in stands, and mixes the rest', () => {
    const big = new Set(KINDS.flatMap((k, i) => (k.big ? [i] : []))), seen = new Set();
    for (let i = 0; i < 400; i++) { const k = kindFor({ room: 6, u: i / 400, w: (i * 0.37) % 1 }); expect(big.has(k)).toBe(false); seen.add(KINDS[k].name); }
    expect(seen.size).toBeGreaterThanOrEqual(6);
    expect(named('eucalyptus')).toContain(kindFor({ room: 6, u: 0.5, w: 0.2, stand: 0.8 }));
    const road = Array.from({ length: 100 }, (_, i) => KINDS[kindFor({ u: i / 100, w: (i * 0.61) % 1, road: 1 })].name);
    expect(road.filter(n => n === 'neem').length).toBeGreaterThan(60); // one road, mostly one kind
  });
});
