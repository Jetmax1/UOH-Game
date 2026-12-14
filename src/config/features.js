/**
 * Feature flags.
 *
 * Systems that are unfinished, or that would mislead players about what the
 * game is, are switched off here instead of being deleted, so they can be
 * finished and switched back on later. Turning a flag on restores the old
 * behaviour exactly.
 *
 * For testing, flags can be overridden in dev builds or with ?debug=1, e.g.
 *   /?debug=1&features=campusEvents,chat        (turn on)
 *   /?debug=1&features=-fastTravelToUndiscovered (turn off)
 */
const DEFAULT_FEATURES = {
  /**
   * Timed "live" campus events every few minutes, with a made-up leaderboard of
   * other players. Off until events have real rules, an opt-in, and real results.
   */
  campusEvents: false,

  /**
   * "Multiplayer" between tabs of the same browser. There is no server, so the
   * only "other player" this can ever show is the player's own other tab.
   */
  crossTabPresence: false,

  /** Chat dock. Off: there is no one to chat with in a single-player game. */
  chat: false,

  /**
   * Friends list, squads/parties, and the student "ID card" for scripted
   * students. Off: the friends shown were pre-filled and the "online" dots fake.
   */
  squads: false,

  /**
   * Energy meter. Off until it means something: it drained in about three
   * minutes, nothing happened at zero, and only buying food refilled it.
   */
  energyMeter: false,

  /** "Sem 1 Wk 1" in the HUD. Off until the academic calendar actually advances. */
  semesterCalendar: false,

  /**
   * Fast travel to places the player has not discovered yet. Off: teleporting
   * would let the player fill the Discovery Book without exploring.
   */
  fastTravelToUndiscovered: false,

  /**
   * Experimental 3D view of the outdoor world (docs/3d-prototype-plan.md,
   * Milestone 0). The simulation stays 2D; only the drawing changes. Three.js
   * is loaded only when this is on. Interiors still draw in 2D.
   */
  renderer3d: false
};

function readOverrides() {
  try {
    if (typeof window === 'undefined') return {};
    const params = new URLSearchParams(window.location.search);
    const allowed = import.meta.env?.DEV || params.get('debug') === '1';
    const raw = params.get('features');
    if (!allowed || !raw) return {};
    const overrides = {};
    for (const part of raw.split(',')) {
      const name = part.trim().replace(/^[-+]/, '');
      if (name in DEFAULT_FEATURES) overrides[name] = !part.trim().startsWith('-');
    }
    return overrides;
  } catch {
    return {};
  }
}

export const FEATURES = Object.freeze({ ...DEFAULT_FEATURES, ...readOverrides() });

export function isEnabled(name) {
  return FEATURES[name] === true;
}
