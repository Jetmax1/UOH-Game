import { describe, it, expect, beforeEach } from 'vitest';
import {
  SaveSystem,
  SAVE_KEYS,
  SAVE_SCHEMA,
  LEGACY_SAVE_KEYS,
  fnv1a
} from '../src/game/SaveSystem.js';
import { MemoryStorage, quotaError } from './helpers/memoryStorage.js';

const sample = () => ({
  currentSection: 'east',
  player: { x: 120, y: 340, currentInterior: null },
  time: { hour: 14, minute: 5, day: 3 },
  discovery: { discoveredIds: [36, 45], score: 150 },
  studentStats: { energy: 80, health: 100, money: 1234 }
});

describe('SaveSystem (schema 2)', () => {
  let storage;
  let saves;

  beforeEach(() => {
    storage = new MemoryStorage();
    saves = new SaveSystem({ storage, gameVersion: 'test' });
  });

  it('round-trips a save', () => {
    expect(saves.saveGame(sample())).toEqual({ ok: true });
    expect(saves.loadGame()).toEqual(sample());
    expect(saves.lastLoadStatus).toBe('ok');
  });

  it('stores an envelope with schema, version and a checksum', () => {
    saves.saveGame(sample());
    const env = JSON.parse(storage.getItem(SAVE_KEYS.primary));
    expect(env.schema).toBe(SAVE_SCHEMA);
    expect(env.gameVersion).toBe('test');
    expect(env.checksum).toBe(fnv1a(JSON.stringify(env.data)));
  });

  it('reports an empty slot', () => {
    expect(saves.loadGame()).toBeNull();
    expect(saves.lastLoadStatus).toBe('empty');
    expect(saves.hasSavedGame()).toBe(false);
  });

  it('keeps the previous save as a backup', () => {
    saves.saveGame({ ...sample(), currentSection: 'main' });
    saves.saveGame(sample());
    const backup = JSON.parse(storage.getItem(SAVE_KEYS.backup));
    expect(backup.data.currentSection).toBe('main');
  });

  it('falls back to the backup and quarantines a save with a bad checksum', () => {
    saves.saveGame({ ...sample(), currentSection: 'main' });
    saves.saveGame(sample());
    const env = JSON.parse(storage.getItem(SAVE_KEYS.primary));
    env.data.studentStats.money = 999999; // tampered / bit-flipped
    const damaged = JSON.stringify(env);
    storage.setItem(SAVE_KEYS.primary, damaged);

    const loaded = new SaveSystem({ storage }).loadGame();
    expect(loaded.currentSection).toBe('main');
    expect(storage.getItem(SAVE_KEYS.quarantine)).toBe(damaged);
  });

  it('falls back to the backup when the save is not valid JSON', () => {
    saves.saveGame({ ...sample(), currentSection: 'main' });
    saves.saveGame(sample());
    storage.setItem(SAVE_KEYS.primary, '{"schema":2,"data":{"trunc');
    const reader = new SaveSystem({ storage });
    expect(reader.loadGame().currentSection).toBe('main');
    expect(reader.lastLoadStatus).toBe('backup');
  });

  it('reports corrupt when nothing can be read, and keeps a copy', () => {
    storage.setItem(SAVE_KEYS.primary, 'not json');
    const reader = new SaveSystem({ storage });
    expect(reader.loadGame()).toBeNull();
    expect(reader.lastLoadStatus).toBe('corrupt');
    expect(storage.getItem(SAVE_KEYS.quarantine)).toBe('not json');
  });

  it('migrates a v1 save from the old key', () => {
    const v1 = { version: 1, timestamp: 1700000000000, quizProgress: {}, ...sample() };
    storage.setItem(LEGACY_SAVE_KEYS[0], JSON.stringify(v1));

    const reader = new SaveSystem({ storage });
    expect(reader.loadGame()).toEqual(sample());
    expect(reader.lastLoadStatus).toBe('migrated');
    // Written under the new key straight away.
    expect(JSON.parse(storage.getItem(SAVE_KEYS.primary)).data).toEqual(sample());
    // A second load reads the new key.
    const again = new SaveSystem({ storage });
    again.loadGame();
    expect(again.lastLoadStatus).toBe('ok');
  });

  it('refuses to load or overwrite a save from a newer build', () => {
    const future = JSON.stringify({ schema: SAVE_SCHEMA + 1, data: { anything: true } });
    storage.setItem(SAVE_KEYS.primary, future);

    const reader = new SaveSystem({ storage });
    expect(reader.loadGame()).toBeNull();
    expect(reader.lastLoadStatus).toBe('newer');
    expect(reader.saveGame(sample())).toEqual({ ok: false, reason: 'newer_save' });
    expect(storage.getItem(SAVE_KEYS.primary)).toBe(future);
  });

  it('reports a full disk instead of throwing', () => {
    storage.failWith = quotaError();
    expect(saves.saveGame(sample())).toEqual({ ok: false, reason: 'quota' });
  });

  it('works without any storage at all', () => {
    const none = new SaveSystem({ storage: null });
    expect(none.saveGame(sample())).toEqual({ ok: false, reason: 'unavailable' });
    expect(none.loadGame()).toBeNull();
    expect(none.lastLoadStatus).toBe('unavailable');
  });

  it('stops saving after suspend() (used before reloading on reset/import)', () => {
    saves.suspend();
    expect(saves.saveGame(sample())).toEqual({ ok: false, reason: 'suspended' });
    expect(storage.getItem(SAVE_KEYS.primary)).toBeNull();
  });

  it('clearSave removes primary, backup and legacy saves', () => {
    saves.saveGame(sample());
    saves.saveGame(sample());
    storage.setItem(LEGACY_SAVE_KEYS[0], '{}');
    saves.clearSave();
    expect(saves.hasSavedGame()).toBe(false);
  });

  it('exports and re-imports a save', () => {
    saves.saveGame(sample());
    const exported = saves.exportSave();

    const other = new SaveSystem({ storage: new MemoryStorage() });
    expect(other.importSave(exported)).toEqual({ ok: true });
    expect(other.loadGame()).toEqual(sample());
  });

  it('rejects an import that is not a save', () => {
    expect(saves.importSave('hello')).toEqual({ ok: false, reason: 'corrupt' });
    expect(saves.importSave(JSON.stringify({ schema: 2, checksum: 'x', data: {} }))).toEqual({ ok: false, reason: 'corrupt' });
  });
});
