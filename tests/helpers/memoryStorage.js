/** Minimal in-memory stand-in for window.localStorage. */
export class MemoryStorage {
  constructor() {
    this.map = new Map();
    /** When set, setItem throws this error (to simulate a full disk etc.). */
    this.failWith = null;
  }

  getItem(key) {
    return this.map.has(key) ? this.map.get(key) : null;
  }

  setItem(key, value) {
    if (this.failWith) throw this.failWith;
    this.map.set(key, String(value));
  }

  removeItem(key) {
    this.map.delete(key);
  }

  clear() {
    this.map.clear();
  }

  key(i) {
    return Array.from(this.map.keys())[i] ?? null;
  }

  get length() {
    return this.map.size;
  }
}

export function quotaError() {
  const e = new Error('The quota has been exceeded.');
  e.name = 'QuotaExceededError';
  e.code = 22;
  return e;
}
