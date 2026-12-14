import { describe, it, expect } from 'vitest';
import { QuestSystem } from '../src/game/QuestSystem.js';
import { DiscoverySystem } from '../src/game/DiscoverySystem.js';
import { applySaveData } from '../src/game/SaveData.js';
import locationsData from '../src/data/locations.json';
import questsData from '../src/data/quests.json';

const makeQuests = () => new QuestSystem(questsData, new DiscoverySystem(locationsData, null), null);
const induction = (qs) => qs.quests.find(q => q.id === 'freshman_induction');

describe('freshman induction quest', () => {
  it('starts in the main section, near the spawn point', () => {
    const qs = makeQuests();
    const [first, second] = induction(qs).objectives;
    const byId = Object.fromEntries(locationsData.map(l => [l.id, l]));
    expect(byId[first.targetLocationId].section).toBe('main');
    expect(byId[second.targetLocationId].section).toBe('main');
  });

  it('carries the old "check in at MH-K" progress over to the hostel objective', () => {
    const qs = makeQuests();
    qs.loadState({
      completedQuestIds: [],
      quests: [{ id: 'freshman_induction', objectives: [
        { id: 'visit_admin', completed: true },
        { id: 'visit_admission', completed: true },
        { id: 'checkin_mhk', completed: true }
      ] }]
    });
    const done = Object.fromEntries(induction(qs).objectives.map(o => [o.id, o.completed]));
    expect(done).toEqual({ visit_admission: true, visit_shops: false, checkin_hostel: true });
  });

  it('can point the hostel objective at the hostel the player chose', () => {
    const qs = makeQuests();
    qs.setObjectiveTarget('freshman_induction', 'checkin_hostel', 14, 'Check in at Ladies Hostel 8');
    qs.onLocationVisited(14);
    expect(induction(qs).objectives.find(o => o.id === 'checkin_hostel').completed).toBe(true);
  });
});

describe('hostel in saves', () => {
  const fakeGame = () => {
    const calls = [];
    return {
      calls,
      discoverySystem: { loadState() {} },
      questSystem: { loadState() {} },
      timeSystem: {},
      player: { x: 0, y: 0 },
      setHostel: (id) => calls.push(id)
    };
  };

  it('puts players from saves made before the hostel choice in MH-K, as before', () => {
    const g = fakeGame();
    applySaveData(g, { player: { x: 1, y: 2 } });
    expect(g.calls).toEqual([13]);
  });

  it('restores the chosen hostel, and leaves an unchosen one unset', () => {
    const chosen = fakeGame();
    applySaveData(chosen, { hostelId: 14 });
    expect(chosen.calls).toEqual([14]);

    const notYet = fakeGame();
    applySaveData(notYet, { hostelId: null });
    expect(notYet.calls).toEqual([]);
  });
});
