/**
 * Content checks: every place ID, quiz key and interior that one data file
 * points at must exist, and text known to be wrong must not come back.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import locations from '../src/data/locations.json';
import quests from '../src/data/quests.json';
import quizQuestions from '../src/data/quizQuestions.json';
import gameConfig from '../src/data/gameConfig.json';
import { Interiors } from '../src/game/Interiors.js';
import { UOH_CLUBS } from '../src/multiplayer/ClubSystem.js';
import { ScheduleSystem } from '../src/studentlife/ScheduleSystem.js';
import { UOH_DEPARTMENTS } from '../src/studentlife/AcademicSystem.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

const byId = new Map(locations.map((l) => [l.id, l]));
const OFF_CAMPUS_IDS = [87, 88, 90, 92, 93, 94, 95];

/** IDs that must name a real, on-campus place (or be null where allowed). */
function expectOnCampus(id, where) {
  const loc = byId.get(id);
  expect(loc, `${where}: place #${id} does not exist`).toBeTruthy();
  expect(loc.offCampus, `${where}: #${id} (${loc.name}) is off campus`).toBeFalsy();
}

function listFiles(dir, exts) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listFiles(full, exts));
    else if (exts.some((e) => name.endsWith(e))) out.push(full);
  }
  return out;
}

describe('places', () => {
  it('has 95 places with unique IDs, and the title screen says so', () => {
    expect(locations.length).toBe(95);
    expect(byId.size).toBe(95);
    const html = read('index.html');
    expect(html).toContain('95 PLACES');
    expect(html).toContain('Discover 95 places');
  });

  it('marks the places outside the campus, and only those', () => {
    const off = locations.filter((l) => l.offCampus).map((l) => l.id).sort((a, b) => a - b);
    expect(off).toEqual(OFF_CAMPUS_IDS);
    for (const id of OFF_CAMPUS_IDS) {
      expect(byId.get(id).description).toContain('Not part of the university');
    }
  });

  it('offers only on-campus residential places as starting hostels', () => {
    expect(gameConfig.newGame.hostelChoices.length).toBeGreaterThan(0);
    for (const id of gameConfig.newGame.hostelChoices) {
      expectOnCampus(id, 'hostelChoices');
      expect(byId.get(id).category).toBe('residential');
    }
  });
});

describe('quests', () => {
  const objectives = quests.flatMap((q) => q.objectives.map((o) => ({ quest: q.id, ...o })));

  it('targets places that exist', () => {
    for (const o of objectives) {
      if (o.targetLocationId === null || o.targetLocationId === undefined) continue;
      expectOnCampus(o.targetLocationId, `${o.quest}.${o.id}`);
    }
  });

  it('quotes the same building number in the text as the one it targets', () => {
    for (const o of objectives) {
      const m = /\(Building (\d+)\)/.exec(o.description);
      if (m) expect(Number(m[1]), `${o.quest}.${o.id}`).toBe(o.targetLocationId);
    }
  });
});

describe('interiors', () => {
  const scenes = new Interiors().interiorScenes;

  it('every place with a door leads to an interior that points back to it', () => {
    for (const loc of locations.filter((l) => l.hasInterior)) {
      const scene = scenes[loc.interiorType];
      expect(scene, `#${loc.id} interiorType "${loc.interiorType}"`).toBeTruthy();
      expect(scene.locationId, `${loc.interiorType}.locationId`).toBe(loc.id);
    }
  });

  it('every interior can be entered from the map, or is flagged as not on it yet', () => {
    for (const [id, scene] of Object.entries(scenes)) {
      if (scene.locationId === null) {
        expect(scene.notOnMapYet, `${id} has no place and no notOnMapYet flag`).toBe(true);
        continue;
      }
      const loc = byId.get(scene.locationId);
      expect(loc, `${id}.locationId #${scene.locationId}`).toBeTruthy();
      expect(loc.interiorType, `#${loc.id} should open ${id}`).toBe(id);
    }
  });

  it('quiz podiums use quiz sets that exist', () => {
    for (const [id, scene] of Object.entries(scenes)) {
      for (const obj of scene.objects || []) {
        if (obj.isQuizTrigger) expect(quizQuestions[obj.quizKey], `${id}: ${obj.quizKey}`).toBeTruthy();
      }
    }
  });
});

describe('other references', () => {
  it('the tech modal quiz buttons use quiz sets that exist', () => {
    const keys = [...read('src/ui/UIManager.js').matchAll(/data-quiz="([^"]+)"/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(quizQuestions[key], key).toBeTruthy();
  });

  it('club HQs and club missions point at on-campus places', () => {
    for (const club of UOH_CLUBS) expectOnCampus(club.hqLocationId, `${club.id} HQ`);

    const src = read('src/multiplayer/ClubSystem.js');
    const ids = [...src.matchAll(/locationId === (\d+)/g)].map((m) => Number(m[1]));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expectOnCampus(id, 'club mission');

    for (const club of UOH_CLUBS) {
      for (const mission of club.missions) {
        for (const m of mission.desc.matchAll(/#(\d+)/g)) expectOnCampus(Number(m[1]), mission.id);
      }
    }
  });

  it('schedule entries point at on-campus places', () => {
    for (const s of new ScheduleSystem().schedule) {
      if (s.useHostel) continue;
      if (s.targetLocId !== null) expectOnCampus(s.targetLocId, `schedule ${s.time}`);
    }
  });

  it('departments point at on-campus places or none', () => {
    for (const d of UOH_DEPARTMENTS) {
      if (d.locationId !== null) expectOnCampus(d.locationId, `department ${d.id}`);
    }
  });

  it('campus event hunt steps point at on-campus places', () => {
    const src = read('src/multiplayer/CampusEventSystem.js');
    const ids = [...src.matchAll(/targetId: (\d+)/g)].map((m) => Number(m[1]));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expectOnCampus(id, 'campus event');
  });
});

describe('text that was wrong must not come back', () => {
  // Internal IDs such as disc_masoom_rock stay lowercase so old saves still
  // load; only the capitalised, player-facing spelling is checked.
  const BANNED = [
    [/Masoom|MASOOM/, 'the rock is called Mushroom Rock'],
    [/Zakir Food Court/i, 'there is no Zakir food court; the canteen is Sukoon (Gops)'],
    [/Param-Ganga/i, 'not an SCIS machine'],
    [/national geological monument/i, 'the rock has no such listing'],
    [/400,000/, 'the library holds around 4 lakh volumes'],
    [/Gundla Kunta/i, 'not a lake on this campus']
  ];
  const files = [
    ...listFiles(join(ROOT, 'src'), ['.js', '.json', '.css']),
    join(ROOT, 'index.html')
  ];

  for (const [pattern, why] of BANNED) {
    it(`does not say ${pattern} (${why})`, () => {
      const hits = files
        .filter((f) => pattern.test(readFileSync(f, 'utf8')))
        .map((f) => relative(ROOT, f));
      expect(hits).toEqual([]);
    });
  }
});
