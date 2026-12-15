// Building names (campus/src/signs.js buildingNames): curated discovery-book names win over OpenStreetMap's, known
// misspellings are fixed, and no building gets a name it does not have.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildingNames } from '../campus/src/signs.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const names = buildingNames(data);
const idOf = (osm) => osm.replace(/^way\//, 'w').replace(/^relation\//, 'r');

describe('building names', () => {
  it('uses the discovery book name where a place is a building', () => {
    const admin = data.places.find((p) => p.key === 'administration_building');
    expect(names.get(idOf(admin.osm))).toBe('Administration Building');
    const canteen = data.places.find((p) => p.key === 'sukoon_canteen');
    expect(names.get(idOf(canteen.osm))).toBe('Sukoon Canteen');
  });

  it('only names buildings that have a name in OSM or the discovery book', () => {
    const real = new Set(data.buildings.filter((b) => b.name).map((b) => String(b.id)));
    for (const p of data.places) real.add(idOf(p.osm));
    for (const id of names.keys()) expect(real.has(id), id).toBe(true);
    expect(names.size).toBeGreaterThanOrEqual(50);
    expect([...names.values()]).not.toContain('Adminsitrative Block');
  });
});
