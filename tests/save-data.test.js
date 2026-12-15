import { describe, it, expect } from 'vitest';
import { buildSaveData, applySaveData } from '../src/game/SaveData.js';
import { DiscoverySystem } from '../src/game/DiscoverySystem.js';
import { QuestSystem } from '../src/game/QuestSystem.js';
import { UniversityProgression } from '../src/multiplayer/UniversityProgression.js';
import { ClubSystem } from '../src/multiplayer/ClubSystem.js';
import { SocialSystem } from '../src/multiplayer/SocialSystem.js';
import { StudentStats } from '../src/studentlife/StudentStats.js';
import { AcademicSystem } from '../src/studentlife/AcademicSystem.js';
import { SemesterSystem } from '../src/studentlife/SemesterSystem.js';
import locationsData from '../src/data/locations.json';
import questsData from '../src/data/quests.json';

/** A Game-shaped object with the real persisted systems and light stubs for the rest. */
function makeGame() {
  const game = {
    player: { x: 740, y: 320, currentInterior: null },
    timeSystem: { hour: 9, minute: 0, day: 1 },
    worldMap: {
      currentSection: 'main',
      setSection(id) { this.currentSection = id; }
    },
    lastExteriorCoords: null,
    currentInterior: null,
    discoverySystem: new DiscoverySystem(locationsData, null),
    progression: new UniversityProgression(),
    clubSystem: new ClubSystem(),
    socialSystem: new SocialSystem(),
    studentStats: new StudentStats(),
    academicSystem: new AcademicSystem(),
    semesterSystem: new SemesterSystem(),
    // Mimics Game.enterInterior: moves the player inside and records the current
    // position as the way out.
    enterInterior(type) {
      if (type === 'missing_building') return;
      this.lastExteriorCoords = { x: this.player.x, y: this.player.y + 16, section: this.worldMap.currentSection };
      this.currentInterior = { type };
      this.player.currentInterior = type;
      this.player.x = 50;
      this.player.y = 60;
    }
  };
  game.questSystem = new QuestSystem(structuredClone(questsData), game.discoverySystem, null);
  return game;
}

/** Push every persisted system away from its defaults. */
function playSomeOfTheGame(game) {
  game.player.x = 1111;
  game.player.y = 777;
  game.worldMap.setSection('east');
  game.timeSystem.hour = 17;
  game.timeSystem.minute = 42;
  game.timeSystem.day = 4;
  game.discoverySystem.discoverLocation(45);
  game.discoverySystem.discoverLocation(51);
  game.progression.addXp(250, 'test');
  game.studentStats.money = 4321;
  game.studentStats.energy = 37;
  game.academicSystem.cgpa = 6.1;
  game.academicSystem.attendedClasses = 3;
  game.academicSystem.totalClasses = 9;
  game.semesterSystem.currentSemester = 2;
  game.semesterSystem.currentWeek = 5;
}

const throughJson = (obj) => JSON.parse(JSON.stringify(obj));

describe('buildSaveData / applySaveData', () => {
  it('includes every persisted system', () => {
    const data = buildSaveData(makeGame());
    for (const key of [
      'currentSection', 'lastExteriorCoords', 'player', 'time', 'discovery', 'quests',
      'progression', 'clubs', 'social', 'studentStats', 'academic', 'semester'
    ]) {
      expect(data, `save is missing "${key}"`).toHaveProperty(key);
      if (!['lastExteriorCoords'].includes(key)) expect(data[key]).not.toBeNull();
    }
  });

  it('round-trips money, energy, CGPA and semester (the systems the old save dropped)', () => {
    const source = makeGame();
    playSomeOfTheGame(source);
    const target = makeGame();
    applySaveData(target, throughJson(buildSaveData(source)));

    expect(target.studentStats.money).toBe(4321);
    expect(target.studentStats.energy).toBe(37);
    expect(target.academicSystem.cgpa).toBe(6.1);
    expect(target.academicSystem.attendedClasses).toBe(3);
    expect(target.semesterSystem.currentSemester).toBe(2);
    expect(target.semesterSystem.currentWeek).toBe(5);
  });

  it('round-trips the whole save unchanged', () => {
    const source = makeGame();
    playSomeOfTheGame(source);
    const saved = throughJson(buildSaveData(source));

    const target = makeGame();
    applySaveData(target, saved);
    expect(throughJson(buildSaveData(target))).toEqual(saved);
  });

  it('restores the outdoor position when the save was made inside a building', () => {
    const source = makeGame();
    source.player.x = 900;
    source.player.y = 400;
    source.worldMap.setSection('south');
    source.enterInterior('library');
    const saved = throughJson(buildSaveData(source));
    expect(saved.lastExteriorCoords).toEqual({ x: 900, y: 416, section: 'south' });

    const target = makeGame();
    applySaveData(target, saved);
    expect(target.player.currentInterior).toBe('library');
    expect(target.lastExteriorCoords).toEqual({ x: 900, y: 416, section: 'south' });
  });

  it('puts the player outside if the saved building no longer exists', () => {
    const target = makeGame();
    applySaveData(target, {
      currentSection: 'main',
      player: { x: 50, y: 60, currentInterior: 'missing_building' },
      lastExteriorCoords: { x: 300, y: 500, section: 'west' }
    });
    expect(target.currentInterior).toBeNull();
    expect(target.player).toMatchObject({ x: 300, y: 500, currentInterior: null });
    expect(target.worldMap.currentSection).toBe('west');
  });

  it('ignores malformed values instead of breaking the game', () => {
    const target = makeGame();
    applySaveData(target, {
      player: { x: 'NaN', y: null },
      time: { hour: 'noon' },
      lastExteriorCoords: { x: undefined }
    });
    expect(target.player.x).toBe(740);
    expect(target.timeSystem.hour).toBe(9);
    expect(target.lastExteriorCoords).toBeNull();
  });
});
