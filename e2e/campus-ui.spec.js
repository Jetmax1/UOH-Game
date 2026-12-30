// UOH Stories' title screen, menu and About page (campus/src/ui.js).
import { test, expect } from '@playwright/test';

const URL = 'http://127.0.0.1:4174/';

test('title, About, start, menu: the player only moves while walking', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
  await expect(page).toHaveTitle(/UOH Stories/);
  await expect(page.getByRole('heading', { name: 'UOH Stories', level: 1 })).toBeVisible();

  // the report link on the title screen (checked again with the About page below)
  const form = /docs\.google\.com\/forms\/d\/e\/.+\/viewform/;
  const titleReport = page.getByRole('link', { name: 'Report a problem or request a building' }).first();
  await expect(titleReport).toBeVisible();
  await expect(titleReport).toHaveAttribute('href', form);

  // where to start: four choices, IGM Library picked for a first visit
  const startsGroup = page.getByRole('radiogroup', { name: 'Where to start' });
  await expect(startsGroup.getByRole('radio')).toHaveCount(4);
  await expect(startsGroup.getByRole('radio', { name: 'IGM Library' })).toHaveAttribute('aria-checked', 'true');

  // keys do nothing on the title
  const pos = () => page.evaluate(() => [window.toolkit.player.pos.x, window.toolkit.player.pos.z]);
  const p0 = await pos();
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.toolkit.step(20)); await page.keyboard.up('KeyW');
  expect(await pos()).toEqual(p0);

  // About: the disclaimer and the credits the licences ask for
  await page.getByRole('button', { name: 'About' }).click();
  const about = page.getByRole('dialog', { name: 'About UOH Stories' });
  await expect(about).toBeVisible();
  for (const text of ['not made, endorsed or checked by the University of Hyderabad', 'OpenStreetMap contributors', 'Open Database Licence', 'Copernicus', 'campus-toolkit', 'three.js']) {
    await expect(about).toContainText(text);
  }
  // reporting: the form opens in a new tab
  for (const link of [about.getByRole('link', { name: 'Report a problem or request a building' })]) {
    await expect(link).toHaveAttribute('href', form);
    await expect(link).toHaveAttribute('target', '_blank');
  }
  await expect(about).toContainText('@uohyd.ac.in');
  await about.getByRole('button', { name: 'Close' }).click();

  // start walking: now keys move the player
  await page.getByRole('button', { name: 'Start walking' }).click();
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.toolkit.step(20)); await page.keyboard.up('KeyW');
  const p1 = await pos();
  expect(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])).toBeGreaterThan(1);

  // Esc opens the menu, which pauses; "Back to the walk" resumes
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Back to the walk' })).toBeVisible();
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.toolkit.step(20)); await page.keyboard.up('KeyW');
  expect(await pos()).toEqual(p1);
  await expect(page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Report a problem or request a building' })).toBeVisible();
  // sound: on by default, switched off from the menu and remembered on this device
  const sound = page.getByRole('button', { name: 'Sound: on' });
  await expect(sound).toBeVisible();
  await sound.click();
  await expect(page.getByRole('button', { name: 'Sound: off' })).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('uoh-stories:sound'))).toBe('off');
  await page.getByRole('button', { name: 'Sound: off' }).click();
  expect(await page.evaluate(() => [window.toolkit.audio.enabled, window.toolkit.peacocks.birds.filter(b => b.alive).length > 5])).toEqual([true, true]);
  await page.getByRole('button', { name: 'Back to the walk' }).click();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
});

test('discovery book: reaching a place finds it, the book shows it, and it is remembered', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
  await page.evaluate(() => localStorage.removeItem('uohstories.found.v1'));
  await page.getByRole('button', { name: 'Start walking' }).click();
  const total = await page.evaluate(() => window.toolkit.discovery.total);
  await expect(page.getByRole('button', { name: 'Discovery book' })).toContainText(`0/${total}`);

  await page.evaluate(() => {
    const t = window.toolkit, p = t.discovery.places.find((q) => q.key === 'igm_library');
    t.go(p.x, p.z); t.discovery.update(performance.now() + 1e6);
  });
  await expect(page.getByRole('status')).toContainText('IGM Library');
  await expect(page.getByRole('button', { name: 'Discovery book' })).toContainText(`1/${total}`);

  await page.keyboard.press('KeyB');
  const book = page.getByRole('dialog', { name: 'Discovery book' });
  await expect(book).toContainText(`1 of ${total} places found`);
  await expect(book).toContainText('The main university library');
  await page.keyboard.press('Escape');
  await expect(book).toBeHidden();

  await page.reload();
  await page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
  expect(await page.evaluate(() => [...window.toolkit.discovery.found])).toEqual(['igm_library']);
});

test('E hops on the bicycle: about twice walking pace, and E hops off again', async ({ page }) => {
  await page.goto(URL + '?title=0');
  await page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
  const run = (riding) => page.evaluate((r) => {
    const t = window.toolkit, P = t.player;
    t.go(560, -760); P.look(2.2, -0.08); P.ride(r); t.step(2);
    const a = { x: P.pos.x, z: P.pos.z };
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); t.step(150); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
    return Math.hypot(P.pos.x - a.x, P.pos.z - a.z);
  }, riding);
  const walked = await run(false), rode = await run(true);
  expect(rode).toBeGreaterThan(walked * 1.6);
  await page.keyboard.press('KeyE');
  expect(await page.evaluate(() => window.toolkit.player.state.riding)).toBe(false);
  await page.keyboard.press('KeyE');
  expect(await page.evaluate(() => window.toolkit.player.state.riding)).toBe(true);
});

test('the modelled person and the close-up greenery load, and About credits them', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'warning' && /not loaded/.test(m.text())) errors.push(m.text()); });
  await page.goto(URL + '?title=0&nature=1'); // forced on: a machine without a GPU (CI) skips it by default
  await page.waitForFunction(() => window.toolkit?.natureReady, null, { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const t = window.toolkit, person = await t.personReady, nature = await t.natureReady;
    t.go(560, -760); t.step(3); // by the Main Gate road: trees, grass and bushes all near
    t.step(30); // the ground layer is planted a few cells a frame
    const drawn = t.nature.drawn - t.nature.foliage.drawn, ground = t.nature.foliage.drawn;
    return { person, nature, isPerson: !!t.player.avatar.person, drawn, ground, simpleNear: t.layers().trees.children[0].material.uniforms.uNear.value };
  });
  expect(r.person).toBe(true); expect(r.isPerson).toBe(true);
  expect(r.nature).toBe(true); expect(r.drawn).toBeGreaterThan(50);
  expect(r.ground).toBeGreaterThan(100); // grass and undergrowth on the open ground (foliage.js)
  expect(r.simpleNear).toBeGreaterThan(0); // the simple trees hand over to the models near the player
  expect(errors).toEqual([]);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'About' }).click();
  await expect(page.getByRole('dialog', { name: 'About UOH Stories' })).toContainText('Quaternius');
});

test('a bike stand by the Main Gate: walking up offers a ride, and E takes it', async ({ page }) => {
  await page.goto(URL + '?title=0');
  await page.waitForFunction(() => window.toolkit?.bikes, null, { timeout: 60_000 });
  const prompt = page.locator('#prompt');
  await expect(prompt).toBeHidden();
  await page.evaluate(() => { const t = window.toolkit, g = t.bikes.stands[0]; t.go(g.x - Math.sin(g.yaw) * 2.5, g.z - Math.cos(g.yaw) * 2.5); });
  await expect(prompt).toBeVisible();
  await expect(prompt).toContainText('Bicycle');
  await expect(prompt).toContainText('Scooter');
  await page.keyboard.press('KeyE');
  expect(await page.evaluate(() => window.toolkit.player.state.riding)).toBe(true);
  await expect(prompt).toBeHidden();
});

test('R rides a scooter, much faster than the bicycle; signs and name boards stand by the roads', async ({ page }) => {
  await page.goto(URL + '?title=0');
  await page.waitForFunction(() => window.toolkit?.signsReady, null, { timeout: 60_000 });
  const run = (kind) => page.evaluate((k) => {
    const t = window.toolkit, P = t.player;
    t.go(560, -760); P.look(2.2, -0.08); P.ride(false); if (k) P.ride(k === 'scooter' ? 'scooter' : true); t.step(2);
    const a = { x: P.pos.x, z: P.pos.z };
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); t.step(240); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
    return Math.hypot(P.pos.x - a.x, P.pos.z - a.z);
  }, kind);
  const bike = await run('bike'), scooter = await run('scooter');
  expect(scooter).toBeGreaterThan(bike * 1.4);
  await page.evaluate(() => window.toolkit.player.ride(false));
  await page.keyboard.press('KeyR');
  expect(await page.evaluate(() => window.toolkit.player.state.vehicle)).toBe('scooter');
  await page.keyboard.press('KeyE'); // straight from the scooter onto a bicycle
  expect(await page.evaluate(() => window.toolkit.player.state.vehicle)).toBe('bike');

  const s = await page.evaluate(async () => { const S = await window.toolkit.signsReady; return { ...S.stats, rows: S.signs.map((x) => x.rows.length), names: S.boards.map((b) => b.name) }; });
  expect(s.signs).toBeGreaterThanOrEqual(10);
  expect(s.approaches).toBeGreaterThanOrEqual(20); // blue roadside signs with arrows to the important buildings
  expect(s.boards).toBeGreaterThanOrEqual(25);
  expect(Math.min(...s.rows)).toBeGreaterThanOrEqual(2);
  expect(s.names).toContain('Indira Gandhi Memorial Library');
  expect(s.names).not.toContain('Adminsitrative Block'); // OSM's misspelling is fixed
});

test('the boundary wall stops the player away from the gates', async ({ page }) => {
  await page.goto(URL + '?title=0');
  await page.waitForFunction(() => window.toolkit?.walls, null, { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const t = window.toolkit, P = t.player, W = t.walls;
    const d = await fetch('data/uoh_campus.json').then((x) => x.json()), f = d.areas.find((a) => a.k === 'campus').rings[0];
    const ring = []; for (let i = 0; i < f.length; i += 2) ring.push([f[i], f[i + 1]]);
    const inside = (x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, zi] = ring[i], [xj, zj] = ring[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
    // a wall panel far from any opening; stand 4 m inside it and walk straight out for 8 s
    let found = null;
    for (let a = 0; a < Math.PI * 2 && !found; a += 0.05) for (let rr = 300; rr < 3000 && !found; rr += 5) {
      const px = Math.cos(a) * rr, pz = Math.sin(a) * rr;
      if (W.blocked(px, pz, 0.3) && W.openings.every((o) => Math.hypot(o.x - px, o.z - pz) > 60)) found = { a, rr };
    }
    P.go(Math.cos(found.a) * (found.rr - 4), Math.sin(found.a) * (found.rr - 4));
    P.look(Math.atan2(-Math.cos(found.a), -Math.sin(found.a)), -0.1); t.step(2); // view direction (cos a, sin a): outward
    const start = { x: P.pos.x, z: P.pos.z }, wasInside = inside(start.x, start.z);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); t.step(240); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
    return { wasInside, stillInside: inside(P.pos.x, P.pos.z), moved: Math.hypot(P.pos.x - start.x, P.pos.z - start.z) };
  });
  expect(r.wasInside).toBe(true);
  expect(r.moved).toBeGreaterThan(2);     // it walked up to the wall (and may slide along it)
  expect(r.stillInside).toBe(true);      // but never through it
});

test('the minimap turns with the player, and M opens the campus map with you on it', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.toolkit?.minimap, null, { timeout: 60_000 });
  const mini = page.getByRole('button', { name: 'Campus map (M)' });
  await expect(mini).toBeHidden();                                   // not on the title screen
  await page.getByRole('button', { name: 'Start walking' }).click();
  await expect(mini).toBeVisible();
  const box = await mini.boundingBox(), vw = page.viewportSize().width;
  expect(box.x + box.width).toBeGreaterThan(vw - 40);                // top right
  expect(box.y).toBeLessThan(40);
  // the minimap shows the campus (many colours), and turning the camera changes it
  const pixels = () => page.evaluate(() => {
    window.toolkit.step(3);
    const cv = document.querySelector('#ui .minimap canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let sum = 0; const colours = new Set();
    for (let i = 0; i < d.length; i += 4 * 7) { sum += d[i] + d[i + 1] * 3 + d[i + 2] * 7; colours.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); }
    return { sum, colours: colours.size };
  });
  await page.waitForTimeout(120);
  const a = await pixels();
  expect(a.colours).toBeGreaterThan(8);
  await page.evaluate(() => { window.toolkit.player.state.camYaw += 1.3; });
  await page.waitForTimeout(120);
  const b = await pixels();
  expect(b.sum).not.toBe(a.sum);
  // M: the campus map, drawn, with the game paused behind it; M again goes back
  await page.keyboard.press('KeyM');
  const map = page.getByRole('dialog', { name: 'Campus map' });
  await expect(map).toBeVisible();
  await expect(map).toContainText('Still to find');
  const drawn = await page.evaluate(() => {
    const cv = document.querySelector('#ui .map canvas.big'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    const colours = new Set(); for (let i = 0; i < d.length; i += 4 * 101) colours.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
    return { w: cv.width, colours: colours.size };
  });
  expect(drawn.w).toBeGreaterThan(200);
  expect(drawn.colours).toBeGreaterThan(8);
  await page.keyboard.press('KeyM');
  await expect(map).toBeHidden();
  // a click on the minimap opens it too
  await mini.click();
  await expect(map).toBeVisible();
  await map.getByRole('button', { name: 'Back to the walk' }).click();
  await expect(mini).toBeVisible();
});
