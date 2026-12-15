// The discovery book's rules (campus/src/discovery.js) and the baked places (campus/public/data/uoh_campus.json).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { reached, direction, installDiscovery, STORE, CATEGORIES } from '../campus/src/discovery.js';
import { toPts, inside } from '../campus/src/geom.js';

const square = { key: 'sq', x: 50, z: 50, pts: [[40, 40], [60, 40], [60, 60], [40, 60]] };
const point = { key: 'pt', x: 0, z: 0 };
const memory = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };

describe('reaching a place', () => {
  it('an outline counts from its edge (14 m) or inside, a point within 18 m', () => {
    expect(reached(square, 50, 50)).toBe(true);
    expect(reached(square, 73, 50)).toBe(true);   // 13 m from the east edge
    expect(reached(square, 75, 50)).toBe(false);  // 15 m
    expect(reached(point, 17, 0)).toBe(true);
    expect(reached(point, 19, 0)).toBe(false);
  });

  it('gives a rough direction from the player (+x east, +z south)', () => {
    expect(direction({ x: 0, z: -1200 }, 0, 0)).toBe('about 1.2 km north');
    expect(direction({ x: 300, z: 300 }, 0, 0)).toBe('about 400 m south-east');
    expect(direction({ x: 10, z: 10 }, 0, 0)).toBe('very close');
  });
});

describe('the book', () => {
  const player = { pos: { x: 100, z: 100 } };
  const places = [{ key: 'a', x: 100, z: 100, category: 'nature' }, { key: 'b', x: 900, z: 900, category: 'gate' }];

  it('finds a place when the player reaches it, once, and remembers it', () => {
    const store = memory(), seen = [];
    const d = installDiscovery({ places, player, onFind: (p) => seen.push(p.key), storage: store });
    d.update(1000); d.update(2000);
    expect(seen).toEqual(['a']);
    expect(d.count).toBe(1); expect(d.total).toBe(2);
    expect(JSON.parse(store.getItem(STORE))).toEqual(['a']);
    const again = installDiscovery({ places, player: { pos: { x: 0, z: 0 } }, storage: store });
    expect(again.found.has('a')).toBe(true);
  });

  it('ignores saved keys for places that no longer exist, and survives broken or missing storage', () => {
    const d = installDiscovery({ places, player, storage: memory({ [STORE]: '["gone","b"]' }) });
    expect([...d.found]).toEqual(['b']);
    expect(installDiscovery({ places, player, storage: memory({ [STORE]: '{not json' }) }).count).toBe(0);
    expect(() => installDiscovery({ places, player, storage: { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } } }).update(1)).not.toThrow();
  });

  it('can start again', () => {
    const store = memory();
    const d = installDiscovery({ places, player, storage: store });
    d.update(1000); d.reset();
    expect(d.count).toBe(0); expect(store.getItem(STORE)).toBe('[]');
  });
});

describe('the baked places', () => {
  const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
  const places = data.places || [];
  const campus = data.areas.filter((a) => a.k === 'campus').map((a) => a.rings.map(toPts));
  const cats = new Set(CATEGORIES.map(([c]) => c));

  it('has a real list: unique keys, known categories, text and an OSM source for each', () => {
    expect(places.length).toBeGreaterThanOrEqual(20);
    expect(new Set(places.map((p) => p.key)).size).toBe(places.length);
    for (const p of places) {
      expect(cats.has(p.category), `${p.key}: ${p.category}`).toBe(true);
      expect(p.name.length).toBeGreaterThan(2);
      expect(p.text.length, p.key).toBeGreaterThan(10);
      expect(p.osm, p.key).toMatch(/^(node|way|relation)\/\d+$/);
    }
  });

  it('puts every place inside (or right at the edge of) the campus', () => {
    for (const p of places) {
      const ok = campus.some((rings) => inside(rings, p.x, p.z)) || (p.ring && toPts(p.ring).some(([x, z]) => campus.some((rings) => inside(rings, x, z))));
      expect(ok, `${p.key} at ${p.x}, ${p.z}`).toBe(true);
    }
  });

  it('never uses Google-derived positions (sources may cite pages, but no maps.app.goo.gl pins)', () => {
    for (const p of places) for (const s of p.sources) expect(s, p.key).not.toMatch(/maps\.app\.goo\.gl|google\.[a-z.]+\/maps/);
  });
});
