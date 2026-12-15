/**
 * Builds and applies the save-data object for a Game.
 *
 * Every system that has progress the player would miss must appear in BOTH
 * buildSaveData() and applySaveData(). tests/save-data.test.js checks each
 * one round-trips, so a system left out of the save fails the tests.
 */

const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);

/** Collect the game state into a plain, JSON-safe object. */
export function buildSaveData(game) {
  return {
    currentSection: game.worldMap?.currentSection || 'main',
    lastExteriorCoords: game.lastExteriorCoords || null,
    player: {
      x: game.player.x,
      y: game.player.y,
      currentInterior: game.player.currentInterior || null
    },
    time: {
      hour: game.timeSystem.hour,
      minute: game.timeSystem.minute,
      day: game.timeSystem.day
    },
    discovery: game.discoverySystem.getState(),
    quests: game.questSystem.getState(),
    progression: game.progression ? game.progression.serialize() : null,
    clubs: game.clubSystem ? game.clubSystem.serialize() : null,
    social: game.socialSystem ? game.socialSystem.serialize() : null,
    studentStats: game.studentStats ? game.studentStats.serialize() : null,
    academic: game.academicSystem ? game.academicSystem.serialize() : null,
    semester: game.semesterSystem ? game.semesterSystem.serialize() : null,
    hostelId: game.hostelId ?? null
  };
}

/**
 * Restore saved state into a Game. Values that are missing or malformed are
 * skipped so the system keeps its defaults. The building the player was in
 * is re-entered last, once everything else is restored.
 */
export function applySaveData(game, saved) {
  if (!saved || typeof saved !== 'object') return false;

  game.discoverySystem.loadState(saved.discovery);
  game.questSystem.loadState(saved.quests);

  // Saves from before the hostel choice have no hostelId field: those players
  // were all placed in MH-K (#13).
  const hostelId = 'hostelId' in saved ? saved.hostelId : 13;
  if (typeof hostelId === 'number' && typeof game.setHostel === 'function') {
    game.setHostel(hostelId);
  }

  if (saved.progression) game.progression?.deserialize(saved.progression);
  if (saved.clubs) game.clubSystem?.deserialize(saved.clubs);
  if (saved.social) game.socialSystem?.deserialize(saved.social);
  if (saved.studentStats) game.studentStats?.deserialize(saved.studentStats);
  if (saved.academic) game.academicSystem?.deserialize(saved.academic);
  if (saved.semester) game.semesterSystem?.deserialize(saved.semester);

  if (saved.time) {
    if (isFiniteNumber(saved.time.hour)) game.timeSystem.hour = saved.time.hour;
    if (isFiniteNumber(saved.time.minute)) game.timeSystem.minute = saved.time.minute;
    if (isFiniteNumber(saved.time.day)) game.timeSystem.day = saved.time.day;
  }

  if (typeof saved.currentSection === 'string' && game.worldMap) {
    game.worldMap.setSection(saved.currentSection);
  }

  if (saved.player && isFiniteNumber(saved.player.x) && isFiniteNumber(saved.player.y)) {
    game.player.x = saved.player.x;
    game.player.y = saved.player.y;
  }

  const exterior = saved.lastExteriorCoords;
  const validExterior = exterior && isFiniteNumber(exterior.x) && isFiniteNumber(exterior.y) ? exterior : null;

  if (saved.player?.currentInterior && typeof game.enterInterior === 'function') {
    game.enterInterior(saved.player.currentInterior, null, false);
    if (game.currentInterior) {
      // enterInterior() records the player's current (interior) position as the
      // way out, so put back the real outdoor position from the save.
      if (validExterior) game.lastExteriorCoords = { ...validExterior };
    } else if (validExterior) {
      // The building no longer exists in this version: stand outside instead.
      if (typeof validExterior.section === 'string') game.worldMap?.setSection(validExterior.section);
      game.player.x = validExterior.x;
      game.player.y = validExterior.y;
      game.player.currentInterior = null;
      game.lastExteriorCoords = null;
    }
  } else if (validExterior) {
    game.lastExteriorCoords = { ...validExterior };
  }

  return true;
}
