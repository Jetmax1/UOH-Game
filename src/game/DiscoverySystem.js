import { soundManager } from './AudioSynth.js';
import { locationRegistry } from './LocationRegistry.js';

/**
 * Campus Discovery & Exploration Progression System
 */
export class DiscoverySystem {
  constructor(locationsData, onDiscoveryCallback) {
    this.locations = locationsData;
    this.discoveredIds = new Set();
    this.score = 0;
    this.onDiscoveryCallback = onDiscoveryCallback;
  }

  loadState(savedData) {
    if (!savedData) return;
    if (savedData.discoveredIds && Array.isArray(savedData.discoveredIds)) {
      // Map old IDs to current ones and drop any place that no longer exists,
      // so removed places can't inflate the "discovered" count.
      const knownIds = new Set(this.locations.map(l => l.id));
      this.discoveredIds = new Set(
        savedData.discoveredIds
          .map(id => locationRegistry.migrateId(id))
          .filter(id => knownIds.has(id))
      );
    }
    if (typeof savedData.score === 'number') {
      this.score = savedData.score;
    }
  }

  getState() {
    return {
      discoveredIds: Array.from(this.discoveredIds),
      score: this.score
    };
  }

  isDiscovered(locationId) {
    const canonicalId = locationRegistry.migrateId(locationId);
    return this.discoveredIds.has(canonicalId);
  }

  discoverLocation(locationId) {
    const canonicalId = locationRegistry.migrateId(locationId);
    if (!canonicalId || this.discoveredIds.has(canonicalId)) return false;

    const loc = locationRegistry.getById(canonicalId) || this.locations.find(l => l.id === canonicalId);
    if (!loc) return false;

    this.discoveredIds.add(canonicalId);
    const pts = loc.points || 50;
    this.score += pts;

    soundManager.playDiscovery();

    if (this.onDiscoveryCallback) {
      this.onDiscoveryCallback(loc, pts, this.score);
    }

    return true;
  }

  addDirectScore(points, reason = '') {
    this.score += points;
    return this.score;
  }

  getDiscoveryStats() {
    const total = this.locations.length;
    const discovered = this.locations.filter(loc => this.discoveredIds.has(loc.id)).length;
    const percent = total > 0 ? Math.round((discovered / total) * 100) : 0;

    const categories = {};
    for (const loc of this.locations) {
      const cat = loc.category || 'other';
      if (!categories[cat]) {
        categories[cat] = { total: 0, discovered: 0 };
      }
      categories[cat].total += 1;
      if (this.discoveredIds.has(loc.id)) {
        categories[cat].discovered += 1;
      }
    }

    return {
      total,
      discovered,
      percent,
      score: this.score,
      categories
    };
  }

  getAllLocationsWithStatus() {
    return this.locations.map(loc => ({
      ...loc,
      isDiscovered: this.discoveredIds.has(loc.id)
    }));
  }
}
