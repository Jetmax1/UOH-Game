/**
 * Save & progress persistence (save schema 2).
 *
 * Each save is stored as an envelope:
 *   { schema, gameVersion, savedAt, checksum, data }
 * where `checksum` is an FNV-1a hash of JSON.stringify(data). The data itself
 * is built by SaveData.buildSaveData(), so this file never needs to know
 * which game systems exist.
 *
 * Safety features:
 *  - The previous good save is copied to a backup key before every write.
 *  - A save that fails to parse or fails its checksum is copied to a
 *    quarantine key (never silently deleted) and the backup is used instead.
 *  - Saves from the old v1 key are migrated on first load.
 *  - A save written by a NEWER build is never overwritten by this build.
 *  - Storage-full errors are reported instead of thrown.
 *  - Only one tab writes: when a newer tab opens the game, older tabs stop
 *    saving so they cannot overwrite its progress.
 */

export const SAVE_SCHEMA = 2;

export const SAVE_KEYS = {
  primary: 'uoh_campus_save_v2',
  backup: 'uoh_campus_save_v2_backup',
  quarantine: 'uoh_campus_save_v2_quarantine'
};

/** Keys used by earlier builds, newest first. */
export const LEGACY_SAVE_KEYS = ['uoh_campus_adventure_save_v1'];

const WRITER_CHANNEL = 'uoh_campus_save_writer';

/** 32-bit FNV-1a hash, returned as 8 hex characters. */
export function fnv1a(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** Convert a v1 payload ({ version: 1, timestamp, ...fields }) into schema-2 data. */
export function migrateV1Payload(payload) {
  if (!payload || typeof payload !== 'object') return null;
  // eslint-disable-next-line no-unused-vars
  const { version, timestamp, quizProgress, ...data } = payload;
  return data;
}

function getDefaultStorage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    // Some privacy modes throw on any access to localStorage.
    return null;
  }
}

function isQuotaError(e) {
  return !!e && (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22 ||
    e.code === 1014
  );
}

export class SaveSystem {
  /**
   * @param {object} [options]
   * @param {Storage} [options.storage]  defaults to window.localStorage
   * @param {string}  [options.gameVersion]
   */
  constructor({ storage = getDefaultStorage(), gameVersion = 'dev' } = {}) {
    this.storage = storage;
    this.gameVersion = gameVersion;
    this.keys = { ...SAVE_KEYS };

    /** What happened on the last loadGame(): see loadGame() for values. */
    this.lastLoadStatus = 'not_loaded';
    /** True when a save from a newer build was found; this build will not overwrite it. */
    this.blockedByNewerSave = false;
    /** True when another tab has taken over saving. */
    this.blockedByOtherTab = false;
    /** True after suspend(): used right before a reload so the old state isn't written back. */
    this.suspended = false;
    this.lastSavedAt = null;
    this._channel = null;
  }

  get isAvailable() {
    return !!this.storage;
  }

  /** True when saveGame() will refuse to write. */
  get isWriteBlocked() {
    return this.blockedByNewerSave || this.blockedByOtherTab || this.suspended;
  }

  /** Stop all saving in this page (until reload). Call before reloading after a reset or import. */
  suspend() {
    this.suspended = true;
  }

  // ---------------------------------------------------------------------------
  // Envelope helpers
  // ---------------------------------------------------------------------------

  wrap(data) {
    return {
      schema: SAVE_SCHEMA,
      gameVersion: this.gameVersion,
      savedAt: Date.now(),
      checksum: fnv1a(JSON.stringify(data)),
      data
    };
  }

  /**
   * Parse and validate one stored string.
   * @returns {{ status: 'ok'|'legacy'|'newer'|'corrupt', data?: object, envelope?: object }}
   */
  parse(raw) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { status: 'corrupt' };
    }
    if (!parsed || typeof parsed !== 'object') return { status: 'corrupt' };

    if (typeof parsed.schema === 'number') {
      if (parsed.schema > SAVE_SCHEMA) return { status: 'newer', envelope: parsed };
      if (!parsed.data || typeof parsed.data !== 'object') return { status: 'corrupt' };
      if (parsed.checksum !== fnv1a(JSON.stringify(parsed.data))) return { status: 'corrupt' };
      return { status: 'ok', data: parsed.data, envelope: parsed };
    }

    if (parsed.version === 1) {
      const data = migrateV1Payload(parsed);
      return data ? { status: 'legacy', data } : { status: 'corrupt' };
    }

    return { status: 'corrupt' };
  }

  read(key) {
    try {
      return this.storage.getItem(key);
    } catch {
      return null;
    }
  }

  quarantine(raw) {
    try {
      this.storage.setItem(this.keys.quarantine, raw);
    } catch {
      // Storage is full or blocked; the original still sits under its own key until overwritten.
    }
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Write a save. Never throws.
   * @param {object} data  plain JSON-safe object from SaveData.buildSaveData()
   * @returns {{ ok: boolean, reason?: 'unavailable'|'suspended'|'newer_save'|'other_tab'|'quota'|'error' }}
   */
  saveGame(data) {
    if (!this.storage) return { ok: false, reason: 'unavailable' };
    if (this.suspended) return { ok: false, reason: 'suspended' };
    if (this.blockedByNewerSave) return { ok: false, reason: 'newer_save' };
    if (this.blockedByOtherTab) return { ok: false, reason: 'other_tab' };

    let serialized;
    try {
      serialized = JSON.stringify(this.wrap(data));
    } catch (e) {
      console.error('Save failed: game state could not be serialized.', e);
      return { ok: false, reason: 'error' };
    }

    try {
      // Keep the previous good save as a backup before replacing it.
      const previous = this.read(this.keys.primary);
      if (previous && this.parse(previous).status === 'ok') {
        this.storage.setItem(this.keys.backup, previous);
      }
      this.storage.setItem(this.keys.primary, serialized);
      this.lastSavedAt = Date.now();
      return { ok: true };
    } catch (e) {
      if (isQuotaError(e)) {
        console.warn('Save failed: browser storage is full.');
        return { ok: false, reason: 'quota' };
      }
      console.error('Save failed:', e);
      return { ok: false, reason: 'error' };
    }
  }

  /**
   * Load the best available save.
   * Sets this.lastLoadStatus to one of:
   *   'empty'     no save found
   *   'ok'        primary save loaded
   *   'backup'    primary was damaged (now quarantined); backup loaded
   *   'migrated'  an old v1 save was converted and loaded
   *   'corrupt'   saves exist but none could be read (originals quarantined)
   *   'newer'     the save is from a newer build; nothing loaded and saving is blocked
   *   'unavailable' browser storage cannot be used
   * @returns {object|null} save data, or null
   */
  loadGame() {
    if (!this.storage) {
      this.lastLoadStatus = 'unavailable';
      return null;
    }

    let sawDamage = false;

    const primaryRaw = this.read(this.keys.primary);
    if (primaryRaw) {
      const result = this.parse(primaryRaw);
      if (result.status === 'ok') {
        this.lastLoadStatus = 'ok';
        return result.data;
      }
      if (result.status === 'newer') {
        this.blockedByNewerSave = true;
        this.lastLoadStatus = 'newer';
        return null;
      }
      this.quarantine(primaryRaw);
      sawDamage = true;
    }

    const backupRaw = this.read(this.keys.backup);
    if (backupRaw) {
      const result = this.parse(backupRaw);
      if (result.status === 'ok') {
        this.lastLoadStatus = sawDamage ? 'backup' : 'ok';
        return result.data;
      }
      if (result.status === 'newer') {
        this.blockedByNewerSave = true;
        this.lastLoadStatus = 'newer';
        return null;
      }
    }

    for (const key of LEGACY_SAVE_KEYS) {
      const legacyRaw = this.read(key);
      if (!legacyRaw) continue;
      const result = this.parse(legacyRaw);
      if (result.status === 'legacy' || result.status === 'ok') {
        this.lastLoadStatus = 'migrated';
        // Write it under the new key straight away; the old key is left in place
        // until the player starts a new game, so a rollback build can still read it.
        this.saveGame(result.data);
        return result.data;
      }
      if (!sawDamage) this.quarantine(legacyRaw);
      sawDamage = true;
    }

    this.lastLoadStatus = sawDamage ? 'corrupt' : 'empty';
    return null;
  }

  hasSavedGame() {
    if (!this.storage) return false;
    return [this.keys.primary, this.keys.backup, ...LEGACY_SAVE_KEYS].some(k => !!this.read(k));
  }

  /** Remove every save (primary, backup and legacy). The quarantine copy is kept. */
  clearSave() {
    if (!this.storage) return false;
    try {
      this.storage.removeItem(this.keys.primary);
      this.storage.removeItem(this.keys.backup);
      for (const key of LEGACY_SAVE_KEYS) this.storage.removeItem(key);
      this.blockedByNewerSave = false;
      return true;
    } catch (e) {
      console.error('Failed to clear save:', e);
      return false;
    }
  }

  /** The current save as a JSON string the player can keep as a file, or null. */
  exportSave() {
    if (!this.storage) return null;
    const raw = this.read(this.keys.primary);
    if (raw && this.parse(raw).status === 'ok') return raw;
    const backup = this.read(this.keys.backup);
    if (backup && this.parse(backup).status === 'ok') return backup;
    return null;
  }

  /**
   * Replace the current save with an exported one.
   * @returns {{ ok: boolean, reason?: string }}
   */
  importSave(text) {
    if (!this.storage) return { ok: false, reason: 'unavailable' };
    const result = this.parse(String(text || ''));
    if (result.status === 'newer') return { ok: false, reason: 'newer_save' };
    if (result.status === 'corrupt') return { ok: false, reason: 'corrupt' };
    // Importing is an explicit player choice, so it may replace a newer save.
    this.blockedByNewerSave = false;
    return this.saveGame(result.data);
  }

  /**
   * Make this tab the only one that saves. Any older tab that has the game
   * open is told to stop saving. `onLost` runs in this tab if a newer tab
   * later takes over.
   */
  claimWriter(onLost) {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      this._channel = new BroadcastChannel(WRITER_CHANNEL);
      this._channel.onmessage = (event) => {
        if (event?.data?.type === 'claim' && !this.blockedByOtherTab) {
          this.blockedByOtherTab = true;
          if (onLost) onLost();
        }
      };
      this._channel.postMessage({ type: 'claim', at: Date.now() });
    } catch {
      // BroadcastChannel unsupported or blocked: fall back to last-writer-wins.
    }
  }
}
