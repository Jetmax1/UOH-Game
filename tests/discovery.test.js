import { describe, it, expect } from 'vitest';
import { DiscoverySystem } from '../src/game/DiscoverySystem.js';
import locationsData from '../src/data/locations.json';

describe('DiscoverySystem', () => {
  it('maps the old Mushroom Rock ID (98) to #27 when loading', () => {
    const d = new DiscoverySystem(locationsData, null);
    d.loadState({ discoveredIds: [98], score: 0 });
    expect(d.isDiscovered(27)).toBe(true);
  });

  it('drops IDs for places that no longer exist', () => {
    const d = new DiscoverySystem(locationsData, null);
    d.loadState({ discoveredIds: [36, 4242, 'no_such_place', null], score: 10 });
    expect(d.getState().discoveredIds).toEqual([36]);
    expect(d.getDiscoveryStats().discovered).toBe(1);
  });

  it('never reports more than 100% discovered', () => {
    const d = new DiscoverySystem(locationsData, null);
    d.loadState({ discoveredIds: [...locationsData.map(l => l.id), 4242], score: 0 });
    const stats = d.getDiscoveryStats();
    expect(stats.discovered).toBe(stats.total);
    expect(stats.percent).toBe(100);
  });

  it('awards points once per place', () => {
    const calls = [];
    const d = new DiscoverySystem(locationsData, (loc, pts) => calls.push([loc.id, pts]));
    expect(d.discoverLocation(36)).toBe(true);
    expect(d.discoverLocation(36)).toBe(false);
    expect(calls.length).toBe(1);
    expect(d.score).toBe(calls[0][1]);
  });
});
