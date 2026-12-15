import { test, expect } from '@playwright/test';

/** Load the game with the debug handle, collecting uncaught page errors. */
async function openGame(page, { start = true } = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?debug=1');
  await page.waitForFunction(() => !!window.__uohGame);
  if (start) {
    await page.locator('#btn-start-play').click();
    await page.waitForFunction(() => window.__uohGame.uiManager.isGameStarted);
    // Let the title screen fade finish.
    await page.waitForTimeout(700);
  }
  return errors;
}

/** In-game minutes since day 1, 00:00. */
const clock = (page) => page.evaluate(() => {
  const t = window.__uohGame.timeSystem;
  return t.day * 1440 + t.hour * 60 + t.minute;
});

const topModal = (page) => page.evaluate(() => window.__uohGame.uiManager.modals.top());

test('loads without errors and the clock waits for Start', async ({ page }) => {
  const errors = await openGame(page, { start: false });
  const before = await clock(page);
  await page.waitForTimeout(1500);
  expect(await clock(page)).toBe(before);

  await page.locator('#btn-start-play').click();
  await page.waitForTimeout(1500);
  expect(await clock(page)).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

test('Esc opens Settings, the world pauses, and Esc closes it again', async ({ page }) => {
  const errors = await openGame(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#generic-modal')).toBeVisible();
  expect(await topModal(page)).toBe('generic-modal');

  const before = await clock(page);
  await page.waitForTimeout(1000);
  expect(await clock(page)).toBe(before);

  await page.keyboard.press('Escape');
  await expect(page.locator('#generic-modal')).toBeHidden();
  await page.waitForTimeout(800);
  expect(await clock(page)).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

test('Esc closes the window that is open instead of opening Settings over it', async ({ page }) => {
  await openGame(page);
  await page.keyboard.press('h');
  await expect(page.locator('#generic-modal')).toBeVisible();
  await expect(page.locator('#btn-close-phone')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.locator('#generic-modal')).toBeHidden();
  // Settings did not open.
  await expect(page.locator('#btn-close-settings')).toHaveCount(0);
});

test('P and H open only the phone; the ID card button opens only the ID card', async ({ page }) => {
  await openGame(page);
  for (const key of ['p', 'h']) {
    await page.keyboard.press(key);
    await expect(page.locator('#btn-close-phone')).toBeVisible();
    await expect(page.locator('#btn-close-profile')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('#generic-modal')).toBeHidden();
  }

  await page.locator('#btn-profile').click();
  await expect(page.locator('#btn-close-profile')).toBeVisible();
  await expect(page.locator('#btn-close-phone')).toHaveCount(0);
});

test('M opens the map and M closes it; keys pressed in a menu do not leak out', async ({ page }) => {
  await openGame(page);
  await page.keyboard.press('m');
  await expect(page.locator('#map-modal')).toBeVisible();

  // Q inside the map must not open the quest book after the map closes.
  await page.keyboard.press('q');
  await page.keyboard.press('m');
  await expect(page.locator('#map-modal')).toBeHidden();
  await page.waitForTimeout(300);
  await expect(page.locator('#book-modal')).toBeHidden();
});

test('keyboard advances dialogue line by line instead of restarting it', async ({ page }) => {
  await openGame(page);
  // Long lines (several seconds of typing) so each "finish typing" press
  // reliably lands while the line is still being typed.
  const pad = ' and so on'.repeat(15);
  const lines = ['Line one' + pad, 'Line two' + pad, 'Line three' + pad];
  await page.evaluate((dialogue) => window.__uohGame.uiManager.showNPCDialog({
    name: 'Test Guide', role: 'Tester', dialogue
  }), lines);
  const text = page.locator('#nes-dialog-text');
  await expect(page.locator('#dialog-modal')).toBeVisible();

  await page.keyboard.press('e'); // finish typing line one
  await expect(text).toHaveText(lines[0]);
  await page.keyboard.press('e'); // next line
  await page.keyboard.press('Enter'); // finish typing
  await expect(text).toHaveText(lines[1]);
  await page.keyboard.press('Enter');
  await page.keyboard.press(' ');
  await expect(text).toHaveText(lines[2]);
  await page.keyboard.press('e'); // close
  await expect(page.locator('#dialog-modal')).toBeHidden();
});

test('money, CGPA and semester survive a reload (the old save dropped them)', async ({ page }) => {
  const errors = await openGame(page);
  await page.evaluate(() => {
    const g = window.__uohGame;
    g.studentStats.money = 4321;
    g.academicSystem.cgpa = 6.4;
    g.semesterSystem.currentWeek = 7;
    g.player.x += 0; // no-op; position is saved as-is
    if (!g.autoSave()) throw new Error('autoSave returned false');
  });

  await page.reload();
  await page.waitForFunction(() => !!window.__uohGame);
  const restored = await page.evaluate(() => {
    const g = window.__uohGame;
    return {
      money: g.studentStats.money,
      cgpa: g.academicSystem.cgpa,
      week: g.semesterSystem.currentWeek,
      status: g.saveSystem.lastLoadStatus
    };
  });
  expect(restored).toEqual({ money: 4321, cgpa: 6.4, week: 7, status: 'ok' });
  expect(errors).toEqual([]);
});

test('a damaged save falls back to the backup', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    const g = window.__uohGame;
    g.studentStats.money = 1111;
    g.autoSave();
    g.studentStats.money = 2222;
    g.autoSave();
    g.saveSystem.suspend(); // stop the save-on-close from rewriting it
    localStorage.setItem('uoh_campus_save_v2', '{"schema":2,"data":{"broken');
  });

  await page.reload();
  await page.waitForFunction(() => !!window.__uohGame);
  const result = await page.evaluate(() => ({
    money: window.__uohGame.studentStats.money,
    status: window.__uohGame.saveSystem.lastLoadStatus,
    quarantined: !!localStorage.getItem('uoh_campus_save_v2_quarantine')
  }));
  expect(result).toEqual({ money: 1111, status: 'backup', quarantined: true });
});

test('a v1 save from the old build is migrated with its discoveries', async ({ page }) => {
  await page.goto('/?debug=1');
  await page.waitForFunction(() => !!window.__uohGame);
  await page.evaluate(() => {
    window.__uohGame.saveSystem.suspend(); // stop the save-on-close from writing a v2 save
    localStorage.clear();
    localStorage.setItem('uoh_campus_adventure_save_v1', JSON.stringify({
      version: 1,
      timestamp: Date.now(),
      currentSection: 'main',
      player: { x: 740, y: 320, currentInterior: null },
      time: { hour: 10, minute: 0, day: 2 },
      discovery: { discoveredIds: [36, 45, 98], score: 300 },
      quests: { completedQuestIds: [], quests: [] }
    }));
  });
  await page.reload();
  await page.waitForFunction(() => !!window.__uohGame);
  const result = await page.evaluate(() => ({
    status: window.__uohGame.saveSystem.lastLoadStatus,
    ids: window.__uohGame.discoverySystem.getState().discoveredIds.sort((a, b) => a - b),
    day: window.__uohGame.timeSystem.day
  }));
  expect(result).toEqual({ status: 'migrated', ids: [27, 36, 45], day: 2 });
});

test('Reset Game really starts over (the save-on-close does not undo it)', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    const g = window.__uohGame;
    g.studentStats.money = 9999;
    g.autoSave();
  });
  page.once('dialog', (d) => d.accept());
  await page.keyboard.press('Escape');
  const reloaded = page.waitForEvent('load');
  await page.locator('#btn-reset-game').click();
  await reloaded;
  await page.waitForFunction(() => !!window.__uohGame);
  expect(await page.evaluate(() => window.__uohGame.studentStats.money)).not.toBe(9999);
});

test('notifications stack (max 3) instead of replacing each other', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    document.getElementById('toast-container').replaceChildren(); // drop the welcome message
    const ui = window.__uohGame.uiManager;
    ui.showToast('First message', 'info');
    ui.showToast('Second message', 'success');
  });
  await expect(page.locator('#toast-container .toast:not(.toast-leaving)')).toHaveCount(2);
  await page.evaluate(() => {
    const ui = window.__uohGame.uiManager;
    ui.showToast('Second message', 'success'); // duplicate: refreshed, not stacked
    ui.showToast('Third message', 'info');
    ui.showToast('Fourth message', 'info');
  });
  await expect(page.locator('#toast-container .toast:not(.toast-leaving)')).toHaveCount(3);
  await expect(page.locator('#toast-container')).toContainText('Fourth message');
});

test('discovering a place shows a discovery card with the place name', async ({ page }) => {
  await openGame(page);
  const name = await page.evaluate(() => {
    const g = window.__uohGame;
    const loc = g.locations.find(l => !g.discoverySystem.isDiscovered(l.id));
    g.discoverySystem.discoverLocation(loc.id);
    return loc.name;
  });
  const card = page.locator('.discovery-card', { hasText: name });
  await expect(card).toBeVisible();
  await expect(card).toContainText(name);
  await expect(card).toContainText('New place discovered');
});

test('title screen offers Continue / New Game once there is a save', async ({ page }) => {
  await openGame(page, { start: false });
  await expect(page.locator('#btn-start-play')).toContainText('START');
  await expect(page.locator('#btn-new-game')).toHaveCount(0);

  // Play a moment: the first step discovers a place, which saves.
  await page.locator('#btn-start-play').click();
  await page.waitForFunction(() => window.__uohGame.discoverySystem.getDiscoveryStats().discovered > 0);
  await page.reload();
  await page.waitForFunction(() => !!window.__uohGame);
  await expect(page.locator('#btn-start-play')).toContainText('CONTINUE');
  await expect(page.locator('#title-save-summary')).toContainText('places discovered');

  page.once('dialog', (d) => d.accept());
  const reloaded = page.waitForEvent('load');
  await page.locator('#btn-new-game').click();
  await reloaded;
  await page.waitForFunction(() => !!window.__uohGame);
  await expect(page.locator('#btn-start-play')).toContainText('START');
});

test('the loading screen goes away by itself', async ({ page }) => {
  await page.goto('/?debug=1');
  await expect(page.locator('#loading-screen')).toHaveText('Loading campus…');
  await expect(page.locator('#loading-screen')).toBeHidden({ timeout: 4000 });
  await expect(page.locator('#btn-start-play')).toBeVisible();
});

test('dialogs trap focus, return it on Esc and keep status messages in the top layer', async ({ page }) => {
  await openGame(page);
  const settings = page.locator('#btn-settings');
  await page.keyboard.press('Tab');
  await settings.focus();
  await expect(settings).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');

  const dialog = page.locator('#generic-modal');
  await expect(dialog).toHaveAttribute('open', '');
  expect(await dialog.evaluate(el => el.matches(':modal'))).toBe(true);
  await page.keyboard.press('Tab');
  await expect(dialog.locator(':focus')).toBeVisible();
  await page.evaluate(() => window.__uohGame.uiManager.showToast('Settings status'));
  await expect(dialog.getByRole('status')).toContainText('Settings status');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(settings).toBeFocused();
});

test('touch controls follow pointer type and the HUD fits a phone viewport', async ({ browser, page, baseURL }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openGame(page);
  await expect(page.locator('#mobile-controls-overlay')).toBeHidden();

  const context = await browser.newContext({
    baseURL, viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true,
    reducedMotion: 'reduce'
  });
  try {
    const phone = await context.newPage();
    await openGame(phone);
    const viewport = await phone.locator('meta[name=viewport]').getAttribute('content');
    expect(viewport).toBe('width=device-width, initial-scale=1.0');
    await expect(phone.locator('#mobile-controls-overlay')).toBeVisible();
    expect(await phone.locator('#game-hud').evaluate(hud => hud.scrollWidth)).toBeLessThanOrEqual(360);
    await phone.locator('#btn-phone').tap();
    await expect(phone.locator('#btn-close-phone')).toBeVisible();
    await expect(phone.locator('#mobile-controls-overlay')).toBeHidden();
    await phone.evaluate(() => window.__uohGame.uiManager.showToast('Motion check'));
    await expect(phone.locator('.toast').filter({ hasText: 'Motion check' })).toHaveCSS('animation-name', 'none');
  } finally {
    await context.close();
  }
});

test('the Amphitheatre open mic closes at 9 PM and chai remains available later', async ({ page }) => {
  await openGame(page);
  const approach = (id, hour) => page.evaluate(({ id, hour }) => {
    const game = window.__uohGame;
    const loc = game.locations.find(place => place.id === id);
    game.worldMap.setSection(loc.section);
    game.currentInterior = null;
    game.player.x = loc.x + loc.width / 2;
    game.player.y = loc.y + loc.height / 2;
    game.timeSystem.hour = hour;
    game.timeSystem.minute = 0;
    game.snapCameraToPlayer();
  }, { id, hour });

  await approach(21, 19);
  await expect.poll(() => page.evaluate(() => window.__uohGame.player.nearbyInteractable?.data.id)).toBe(21);
  await page.keyboard.press('e');
  const target = page.getByRole('button', { name: 'Tap the beat' });
  await expect(target).toBeVisible();
  for (let hit = 0; hit < 5; hit++) await target.press('Enter');
  await expect(page.getByText('Open mic complete!', { exact: false })).toBeVisible();
  await expect(target).toBeHidden();

  await approach(21, 21);
  await page.keyboard.press('e');
  await expect(page.locator('#generic-modal')).toBeVisible();
  await expect(target).toHaveCount(0);
  await page.keyboard.press('Escape');

  await approach(9, 22);
  await expect.poll(() => page.evaluate(() => window.__uohGame.player.nearbyInteractable?.data.id)).toBe(9);
  await page.keyboard.press('e');
  await expect(page.getByRole('heading', { name: 'South Shopping Complex' })).toBeVisible();
  await page.getByRole('button', { name: 'Order' }).first().click();
  await expect(page.getByText('you enjoyed Piping Hot Irani Chai', { exact: false })).toBeVisible();
});

test.describe('honesty pass (feature flags off by default)', () => {
  test('no chat dock, no Social button, no energy bar, no fake semester', async ({ page }) => {
    await openGame(page);
    await expect(page.locator('#campus-chat-dock')).toBeHidden();
    await expect(page.locator('#btn-social')).toBeHidden();
    await expect(page.locator('#energy-fill')).toBeHidden();
    await expect(page.locator('#hud-period')).toContainText('Day 1');
    await expect(page.locator('#hud-period')).not.toContainText('Sem');
  });

  test('timed campus events never start', async ({ page }) => {
    await openGame(page);
    await page.evaluate(() => { window.__uohGame.eventSystem.eventCountdown = 0.2; });
    await page.waitForTimeout(1200);
    await expect(page.locator('#campus-event-banner')).toBeHidden();
    expect(await page.evaluate(() => window.__uohGame.eventSystem.activeEvent)).toBeFalsy();
  });

  test('scripted students are labelled NPC and talking opens a conversation', async ({ page }) => {
    await openGame(page);
    await page.evaluate(() => {
      const g = window.__uohGame;
      const npc = [...g.networkManager.remotePlayers.values()][0];
      g.handleInteraction({ type: 'student', data: npc });
    });
    await expect(page.locator('#dialog-modal')).toBeVisible();
    await expect(page.locator('#dialog-modal')).toContainText('NPC');
    await expect(page.locator('#btn-std-party')).toHaveCount(0);
  });

  test('fast travel only to places already discovered', async ({ page }) => {
    await openGame(page);
    const result = await page.evaluate(() => {
      const g = window.__uohGame;
      const undiscovered = g.locations.find(l => !g.discoverySystem.isDiscovered(l.id) && l.section !== g.worldMap.currentSection);
      const before = { x: g.player.x, y: g.player.y, section: g.worldMap.currentSection };
      const refused = g.fastTravelTo(undiscovered.id);
      const after = { x: g.player.x, y: g.player.y, section: g.worldMap.currentSection };
      g.discoverySystem.discoverLocation(33);
      const allowed = g.fastTravelTo(33);
      return { refused, moved: JSON.stringify(before) !== JSON.stringify(after), allowed };
    });
    expect(result).toEqual({ refused: false, moved: false, allowed: true });
  });

  test('the map list disables travel to undiscovered places', async ({ page }) => {
    await openGame(page);
    await page.keyboard.press('m');
    await expect(page.locator('#map-modal')).toBeVisible();
    const counts = await page.evaluate(() => {
      const g = window.__uohGame;
      const buttons = [...document.querySelectorAll('#map-modal [data-travel]')];
      const wrong = buttons.filter(b => b.disabled === g.discoverySystem.isDiscovered(Number(b.dataset.travel)));
      return { total: buttons.length, wrong: wrong.length };
    });
    expect(counts.total).toBeGreaterThan(0);
    expect(counts.wrong).toBe(0);
  });

  test('flags can be switched back on for testing with ?debug=1&features=', async ({ page }) => {
    await page.goto('/?debug=1&features=chat,energyMeter');
    await page.waitForFunction(() => !!window.__uohGame);
    await page.locator('#btn-start-play').click();
    await expect(page.locator('#campus-chat-dock')).toBeVisible();
    await expect(page.locator('#energy-fill')).toBeVisible();
  });
});

test.describe('first session', () => {
  test('a new game starts at 09:00 with nothing granted before Start', async ({ page }) => {
    await openGame(page, { start: false });
    const state = await page.evaluate(() => {
      const g = window.__uohGame;
      return { hour: g.timeSystem.hour, minute: g.timeSystem.minute, discovered: g.discoverySystem.getDiscoveryStats().discovered };
    });
    expect(state).toEqual({ hour: 9, minute: 0, discovered: 0 });

    await page.locator('#btn-start-play').click();
    // The first discovery comes within the first few seconds of play.
    await page.waitForFunction(() => window.__uohGame.discoverySystem.getDiscoveryStats().discovered > 0, null, { timeout: 5000 });
  });

  test('the clock runs at quarter speed until induction is done', async ({ page }) => {
    await openGame(page);
    const speeds = await page.evaluate(async () => {
      const g = window.__uohGame;
      const during = g.timeSystem.speedMultiplier;
      const q = g.questSystem.quests.find(x => x.id === 'freshman_induction');
      q.objectives.forEach(o => { o.completed = true; });
      g.questSystem.checkQuestCompletion(q);
      await new Promise(r => setTimeout(r, 300));
      return { during, after: g.timeSystem.speedMultiplier };
    });
    expect(speeds).toEqual({ during: 0.25, after: 1 });
  });

  test('the Academic Section allots a hostel the player chooses, and it is saved', async ({ page }) => {
    await openGame(page);
    await page.evaluate(() => window.__uohGame.discoverySystem.discoverLocation(37));
    const chooser = page.locator('.hostel-choice');
    await expect(chooser.first()).toBeVisible({ timeout: 5000 });
    await expect(chooser).toHaveCount(4);
    await page.locator('.hostel-choice[data-hostel-id="14"]').click();
    await expect(page.locator('#generic-modal')).toBeHidden();

    const state = await page.evaluate(() => {
      const g = window.__uohGame;
      const q = g.questSystem.quests.find(x => x.id === 'freshman_induction');
      const obj = q.objectives.find(o => o.id === 'checkin_hostel');
      const loc = g.locations.find(l => l.id === 14);
      return { hostelId: g.hostelId, target: obj.targetLocationId, hasRoom: !!g.interiors.getInterior(loc.interiorType) };
    });
    expect(state).toEqual({ hostelId: 14, target: 14, hasRoom: true });

    await page.reload();
    await page.waitForFunction(() => !!window.__uohGame);
    expect(await page.evaluate(() => window.__uohGame.hostelId)).toBe(14);
  });

  test('the chosen hostel room has a bed and the visit completes the objective', async ({ page }) => {
    await openGame(page);
    const result = await page.evaluate(() => {
      const g = window.__uohGame;
      g.setHostel(10);
      const loc = g.locations.find(l => l.id === 10);
      g.enterInterior(loc.interiorType, loc);
      const q = g.questSystem.quests.find(x => x.id === 'freshman_induction');
      return {
        name: g.currentInterior.name,
        hasBed: g.currentInterior.objects.some(o => o.isBed),
        done: q.objectives.find(o => o.id === 'checkin_hostel').completed
      };
    });
    expect(result.name).toContain('Tagore');
    expect(result.name).not.toContain('MHK');
    expect(result).toMatchObject({ hasBed: true, done: true });
  });
});
