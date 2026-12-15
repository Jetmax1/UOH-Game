// UOH Stories' title screen, menu and About page (campus/src/ui.js).
import { test, expect } from '@playwright/test';

const URL = 'http://127.0.0.1:4174/';

test('title, About, start, menu: the player only moves while walking', async ({ page }) => {
  await page.goto(URL);
  await page.waitForFunction(() => window.toolkit, null, { timeout: 60_000 });
  await expect(page).toHaveTitle(/UOH Stories/);
  await expect(page.getByRole('heading', { name: 'UOH Stories', level: 1 })).toBeVisible();
  await expect(page.getByText('not affiliated with the University of Hyderabad')).toBeVisible();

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
    const N = t.layers().nature, drawn = N.children.reduce((a, m) => a + m.count, 0);
    return { person, nature, isPerson: !!t.player.avatar.person, drawn, simpleNear: t.layers().trees.children[0].material.uniforms.uNear.value };
  });
  expect(r.person).toBe(true); expect(r.isPerson).toBe(true);
  expect(r.nature).toBe(true); expect(r.drawn).toBeGreaterThan(50);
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
