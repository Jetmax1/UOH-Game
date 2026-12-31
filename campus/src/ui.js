// ui.js: UOH Stories' own face (step 5 of docs/3d-prototype-plan.md): the title screen over a slow flyover, a small
// in-game menu, and the About page with the credits, the disclaimer and how to report a problem.
// Everything a player reads lives in GAME below, so wording changes happen in one place.
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import { CATEGORIES, direction } from './discovery.js';

export const GAME = {
  name: 'UOH Stories',
  tagline: 'A 3D walk around the University of Hyderabad campus.',
  // Where players report a bug or a wrong place, or ask for a building to be made more accurate: the owner's Google
  // Form, open to University of Hyderabad accounts only (they sign in with Google; photos go to the owner's Drive).
  // Empty: the buttons are left out and the About page says reporting is coming soon.
  reportUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc7DHIhd3RpqE8Hx4q8aKk84Z0Zp7Be5Uvw4JtA7vvKMZ4iFQ/viewform',
  reportLabel: 'Report a problem or request a building',
  // The one place the game says it is not the university's own: keep it (the owner chose to keep it here only).
  disclaimer: 'UOH Stories is not made, endorsed or checked by the University of Hyderabad, and it uses none of the university\'s logos or marks. Places, names and descriptions may be wrong or out of date.',
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// UoH: starts = [{ key, label, hint }] offered on the title screen; onStart(key) gets the chosen one.
export function installUI({ player, credits = [], discovery = null, minimap = null, audio = null, starts = [], start = null, onStart = () => {}, onHelp = () => {}, tips = null, onPin = () => {} }) {
  const root = document.createElement('div');
  root.id = 'ui';
  // opens the form in a new tab, so the walk is still there when the player comes back
  const reportLink = (cls = '') => GAME.reportUrl
    ? `<a class="button ${cls}" href="${esc(GAME.reportUrl)}" target="_blank" rel="noopener noreferrer">${esc(GAME.reportLabel)}</a>` : '';
  const report = GAME.reportUrl
    ? `Found a bug, a wrong or missing place, or want your department or building made more like the real one (with reference photos)? Use the form: it needs a University of Hyderabad (@uohyd.ac.in) Google account.</p><p>${reportLink()}`
    : 'A way to report problems is coming soon.';
  root.innerHTML = `
    <section class="title" role="dialog" aria-labelledby="title-name">
      <div class="title-card">
        <h1 id="title-name">${esc(GAME.name)}</h1>
        <p class="tagline">${esc(GAME.tagline)}</p>
        <div class="actions">
          <button type="button" class="primary" data-act="start">Start walking</button>
          <button type="button" data-act="about">About</button>
        </div>
        ${starts.length > 1 ? `<div class="starts" role="radiogroup" aria-label="Where to start">
          <span class="starts-label">Start at</span>
          ${starts.map(s => `<button type="button" role="radio" data-start="${esc(s.key)}" title="${esc(s.hint || '')}" aria-checked="false">${esc(s.label)}</button>`).join('')}
        </div>` : ''}
        ${GAME.reportUrl ? `<p class="report-line">${reportLink('quiet')}</p>` : ''}
      </div>
    </section>
    <button type="button" class="menu-button" data-act="menu" aria-label="Menu" hidden>☰</button>
    <button type="button" class="help-button" data-act="help" aria-label="Controls (H)" title="Controls (H)" hidden>?</button>
    <button type="button" class="book-button" data-act="book" aria-label="Discovery book" hidden><span aria-hidden="true">📖</span> <b class="book-count"></b></button>
    <button type="button" class="minimap" data-act="map" aria-label="Campus map (M)" title="Campus map (M)" hidden><canvas width="160" height="160" aria-hidden="true"></canvas></button>
    <div class="toast" role="status" aria-live="polite" hidden></div>
    <div class="say" role="status" aria-live="polite" hidden><b></b><span></span><button type="button" class="pin-action" data-act="pin" hidden></button></div>
    <button type="button" class="pin-chip" data-act="map" hidden><i aria-hidden="true">➤</i><span></span></button>
    <section class="map panel" role="dialog" aria-labelledby="map-name" hidden>
      <h2 id="map-name">Campus map</h2>
      <canvas class="big" aria-label="Map of the campus with your position"></canvas>
      <p class="legend"><span class="you">▲</span> You &nbsp; <span class="dot">●</span> Places found &nbsp; <span class="ring">○</span> Still to find</p>
      <div class="actions"><button type="button" class="primary" data-act="close-map">Back to the walk</button></div>
    </section>
    <section class="book panel" role="dialog" aria-labelledby="book-name" hidden>
      <h2 id="book-name">Discovery book</h2>
      <p class="progress-text"></p>
      <div class="progress"><div class="progress-bar"></div></div>
      <p class="how">Walk up to a place to find it. Places you have not found yet say roughly where they are from you.</p>
      <div class="tips"></div>
      <div class="entries"></div>
      <div class="actions"><button type="button" class="primary" data-act="close-book">Back to the walk</button> <button type="button" data-act="reset-book">Start the book again</button></div>
    </section>
    <section class="menu panel" role="dialog" aria-label="Menu" hidden>
      <h2>${esc(GAME.name)}</h2>
      <div class="actions column">
        <button type="button" class="primary" data-act="resume">Back to the walk</button>
        <button type="button" data-act="book">Discovery book</button>
        <button type="button" data-act="map">Campus map</button>
        ${audio ? '<button type="button" data-act="sound" aria-pressed="true">Sound: on</button>' : ''}
        <button type="button" data-act="about">About</button>
        ${reportLink()}
      </div>
      <p class="controls"><b>Computer:</b> click (or drag) to look around · ← → to turn · WASD or ↑ ↓ to walk · Shift to run · Space to jump · E to hop on or off a bicycle · Q to ring the bell · R for a scooter · B for the discovery book · M for the campus map · F to pin a tip · H for these controls · Esc for this menu<br>
      <b>Phone:</b> left thumb to walk (push to the edge to run) · right thumb to look · Jump button · 🚲 bicycle · 🛵 scooter · tap the round map for the campus map</p>
    </section>
    <section class="about panel" role="dialog" aria-labelledby="about-name" hidden>
      <h2 id="about-name">About ${esc(GAME.name)}</h2>
      <p>${esc(GAME.tagline)} Walk the real layout of the campus: its roads, buildings, lakes and granite hills, built from open map data.</p>
      <h3>Not official</h3>
      <p>${esc(GAME.disclaimer)}</p>
      <h3>Report a problem</h3>
      <p>${report}</p>
      <h3>The earlier game</h3>
      <p>The first UoH campus game, a 2D pixel adventure, is still playable at <a href="classic/">classic</a>.</p>
      <h3>Credits</h3>
      <ul>
        <li>Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL).</li>
        ${credits.filter(c => !/OpenStreetMap/.test(c)).map(c => `<li>${esc(c)}</li>`).join('')}
        <li>Built on the campus-toolkit starter (MIT licence, © 2026 Stanford Simulator contributors).</li>
        <li>3D engine: three.js (MIT licence). Fonts: Space Grotesk and Inter (SIL Open Font Licence).</li>
        <li>The player and the people on campus, their animations, and the close-up trees, bushes, grass, flowers, and the reeds, ferns, pebbles and stones by the lakes: Quaternius (Universal Base Characters, Universal Animation Library, Stylized Nature MegaKit), CC0 public domain, <a href="https://quaternius.com" target="_blank" rel="noopener noreferrer">quaternius.com</a>. Thank you.</li>
        <li>Buildings, landmarks, rocks, the lakes' water and lily pads, the peacocks, the bicycle and the distant trees are our own models, and every sound is made by the game's own code (no recordings). Reference photos: Wikimedia Commons contributors (looked at, never copied into the game).</li>
        <li>Close-up road, paving and pavement textures: made from Asphalt 04 (Jenelle van Heerden, Sergej Majboroda), Concrete Pavers and Square Concrete Pavers (Amal Kumar), Poly Haven, CC0 public domain. Gravel: from Harvard Simulator, used with its author's permission.</li>
        <li>Tree positions and heights: High Resolution Canopy Height Maps v2, Meta and World Resources Institute, CC BY 4.0 (<a href="https://registry.opendata.aws/dataforgood-fb-forests" target="_blank" rel="noopener noreferrer">source</a>). Tree tops were picked out for this game. The map is made by a computer model from satellite pictures, so a tree can be a few metres off.</li>
        <li>The kinds of tree, the extra trees and thickets between the mapped ones, the rocks and the scrub are placed by the game, not surveyed.</li>
      </ul>
      <div class="actions"><button type="button" class="primary" data-act="close-about">Close</button></div>
    </section>`;
  document.body.append(root);
  const $ = s => root.querySelector(s);
  const title = $('.title'), menu = $('.menu'), about = $('.about'), menuBtn = $('.menu-button'), helpBtn = $('.help-button');
  const book = $('.book'), bookBtn = $('.book-button'), toast = $('.toast');
  if (!discovery?.total) bookBtn.remove();
  const mapPanel = $('.map'), miniBtn = $('.minimap'), mini = miniBtn.querySelector('canvas'), big = $('.map canvas.big');
  if (!minimap) miniBtn.remove();

  // ---- the minimap and the campus map (minimap.js draws; this keeps the canvases sized to the screen)
  const dpr = () => Math.min(2, devicePixelRatio || 1);
  const sizeCanvas = (cv) => { const w = Math.round(cv.clientWidth * dpr()), h = Math.round(cv.clientHeight * dpr()); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } };
  const view = () => ({ x: player.pos.x, z: player.pos.z, yaw: player.state.camYaw });
  // UoH (tips.js): the pinned destination and its route on both maps
  const extra = () => tips?.goal ? { pin: { ...tips.goal, label: tips.label }, route: tips.path } : {};
  const drawMap = () => { sizeCanvas(big); const v = view(); minimap.drawBig(big, v.x, v.z, v.yaw, discovery?.places || [], discovery?.found || new Set(), extra()); };
  let miniAt = 0;
  const tick = (t) => {
    if (!minimap || state !== 'play' || t - miniAt < 50) return; miniAt = t;      // 20 times a second is plenty
    sizeCanvas(mini); const v = view();
    minimap.drawMini(mini, v.x, v.z, v.yaw, discovery?.places || [], discovery?.found || new Set(), extra());
  };

  // ---- the discovery book
  const counts = () => { if (!discovery) return; bookBtn.querySelector('.book-count').textContent = `${discovery.count}/${discovery.total}`; };
  const renderBook = () => {
    const { count, total, places, found } = discovery, { x, z } = player.pos;
    $('.progress-text').textContent = count === total ? `All ${total} places found. Well walked.` : `${count} of ${total} places found`;
    $('.progress-bar').style.width = `${(100 * count) / total}%`;
    renderTips();
    $('.entries').innerHTML = CATEGORIES.map(([cat, label]) => {
      const items = places.filter(p => p.category === cat);
      if (!items.length) return '';
      const n = items.filter(p => found.has(p.key)).length;
      // found places first, in full; then the three nearest unfound ones as one-line hints
      const got = items.filter(p => found.has(p.key));
      const todo = items.filter(p => !found.has(p.key)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      const card = p => `<li class="found"><b>${esc(p.name)}</b><span>${esc(p.text)}</span>${p.trivia ? `<span class="trivia">${esc(p.trivia)}</span>` : ''}${p.sources?.length ? `<span class="src">Source: ${p.sources.slice(0, 2).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${i ? 'also' : esc(new URL(u).hostname.replace(/^www\./, ''))}</a>`).join(', ')}</span>` : ''}</li>`;
      const hint = p => `<li class="unknown">? <span>Not found yet, ${esc(direction(p, x, z))}</span></li>`;
      const more = todo.length > 3 ? `<li class="more">and ${todo.length - 3} more to find</li>` : '';
      return `<h3>${esc(label)} <span class="n">${n}/${items.length}</span></h3><ul>${got.map(card).join('')}${todo.slice(0, 3).map(hint).join('')}${more}</ul>`;
    }).join('');
  };
  // UoH (tips.js): tips heard, in the book, each pinnable (and the pinned one unpinnable) by click, tap or keyboard
  const renderTips = () => {
    const el = $('.tips'); if (!el || !tips) return;
    const heard = tips.heard();
    el.innerHTML = heard.length ? `<h3>Tips</h3><ul>${heard.map(k => {
      const t = tips.TIPS[k], on = tips.pinned === k;
      return `<li class="tip"><b>${esc(t.label)}</b><span>${esc(t.from)}: ${esc(t.text)}</span><button type="button" data-act="${on ? 'unpin' : 'pin-tip'}" data-tip="${esc(k)}">${on ? 'Unpin' : 'Pin'}</button></li>`;
    }).join('')}</ul>` : '';
  };
  const pinKey = () => (matchMedia('(pointer: coarse)').matches ? '' : ' <kbd>F</kbd>');
  let toastTimer = 0;
  // a card at the top of the screen for a few seconds: a place found, or a note (a lookout); action: { label } adds a
  // Pin button (F) while it shows
  const note = (small, title, text, action = null) => {
    toast.innerHTML = `<small>${esc(small)}</small><b>${esc(title)}</b><span>${esc(text)}</span>${action ? `<button type="button" class="pin-action" data-act="pin">Pin ${esc(action.label)}${pinKey()}</button>` : ''}`;
    toast.hidden = false; toast.classList.remove('out');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.classList.add('out'); toastTimer = setTimeout(() => { toast.hidden = true; }, 600); }, action ? 9000 : 5500);
  };
  const found = (p, action = null, extraText = '') => { counts(); note('Discovered', p.short || p.name, p.text + (extraText ? ` ${extraText}` : ''), action); };
  // UoH (npcs.js): what the person next to you says, until you walk away (name null hides it); action: a tip to pin
  const sayBox = $('.say'), sayBtn = sayBox.querySelector('.pin-action');
  const say = (name, text, action = null) => {
    if (!name) { sayBox.hidden = true; return; }
    sayBox.querySelector('b').textContent = name; sayBox.querySelector('span').textContent = text;
    sayBtn.hidden = !action; if (action) sayBtn.innerHTML = action.pinned ? `Pinned: ${esc(action.label)}` : `Pin ${esc(action.label)}${pinKey()}`;
    sayBtn.disabled = !!action?.pinned;
    sayBox.hidden = false;
  };
  // the pinned destination: name, distance and which way, under the place name (a tap opens the map)
  const chip = $('.pin-chip');
  const pinChip = info => {
    if (!info) { chip.hidden = true; return; }
    const d = info.d < 950 ? `${Math.round(info.d / 10) * 10} m` : `${(info.d / 1000).toFixed(1)} km`;
    chip.querySelector('span').textContent = `${info.label} · ${d} ${info.dir.word}`;
    chip.querySelector('i').style.transform = `rotate(${info.dir.angle - Math.PI / 2}rad)`;
    chip.hidden = state !== 'play';
  };
  const refreshTips = () => { if (state === 'book') renderTips(); };
  counts();

  let state = 'title', back = 'title';
  const set = next => {
    state = next;
    title.hidden = next !== 'title';
    menu.hidden = next !== 'menu';
    about.hidden = next !== 'about';
    book.hidden = next !== 'book';
    mapPanel.hidden = next !== 'map';
    if (miniBtn.isConnected) miniBtn.hidden = next !== 'play';
    menuBtn.hidden = next !== 'play'; helpBtn.hidden = next !== 'play';
    if (bookBtn.isConnected) bookBtn.hidden = next !== 'play';
    if (next === 'book') { renderBook(); book.scrollTop = 0; }
    if (next === 'map') drawMap(); // the panel is laid out as soon as it is shown
    player.setPaused(next !== 'play');
    document.body.dataset.ui = next;
    if (next !== 'play' && document.pointerLockElement) document.exitPointerLock?.();
    const first = root.querySelector(`.${next === 'play' ? 'menu-button' : next} button.primary`);
    if (next !== 'play') first?.focus({ preventScroll: true });
  };
  // the start point: one of the starts, highlighted; a click picks another
  let chosen = start || starts[0]?.key || null;
  const pick = key => {
    chosen = key;
    for (const b of root.querySelectorAll('[data-start]')) b.setAttribute('aria-checked', String(b.dataset.start === key));
  };
  pick(chosen);
  root.addEventListener('click', e => {
    const s = e.target.closest('[data-start]')?.dataset.start;
    if (s) { pick(s); return; }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'start') { set('play'); onStart(chosen); }
    else if (act === 'resume') set('play');
    else if (act === 'pin') onPin();
    else if (act === 'pin-tip') { tips?.pin(e.target.closest('[data-tip]').dataset.tip); renderTips(); }
    else if (act === 'unpin') { tips?.unpin(); renderTips(); }
    else if (act === 'help') onHelp();
    else if (act === 'menu') set('menu');
    else if (act === 'about') { back = state; set('about'); }
    else if (act === 'close-about') set(back);
    else if (act === 'book') set('book');
    else if (act === 'close-book') set('play');
    else if (act === 'map' && minimap) set('map');
    else if (act === 'close-map') set('play');
    else if (act === 'sound' && audio) { audio.unlock(); audio.setEnabled(!audio.enabled); soundLabel(); }
    else if (act === 'reset-book' && confirm('Start the discovery book again? Every place you found will be forgotten on this device.')) { discovery.reset(); counts(); renderBook(); }
  });
  // Esc: in play it opens the menu (the browser also releases pointer lock); in a panel it goes back
  addEventListener('keydown', e => {
    if (e.code === 'KeyB' && discovery?.total) { if (state === 'play') set('book'); else if (state === 'book') set('play'); return; }
    if (e.code === 'KeyH' && state === 'play') { onHelp(); return; }
    if (e.code === 'KeyF' && state === 'play' && !e.repeat) { onPin(); return; }
    if (e.code === 'KeyM' && minimap) { if (state === 'play') set('map'); else if (state === 'map') set('play'); return; }
    if (e.code !== 'Escape') return;
    if (state === 'play') set('menu');
    else if (state === 'book' || state === 'map') set('play');
    else if (state === 'about') set(back);
    else if (state === 'menu') set('play');
  });
  // losing pointer lock by Esc on desktop lands here too: show the menu rather than a frozen view
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && matchMedia('(pointer: fine)').matches) set('menu'); });

  const soundBtn = $('[data-act="sound"]');
  const soundLabel = () => { if (!soundBtn) return; soundBtn.textContent = `Sound: ${audio.enabled ? 'on' : 'off'}`; soundBtn.setAttribute('aria-pressed', String(audio.enabled)); };
  soundLabel();
  set('title');
  addEventListener('resize', () => { if (state === 'map') drawMap(); });
  return { get state() { return state; }, get start() { return key => { if (key) pick(key); set('play'); onStart(chosen); }; }, set, found, note, say, pinChip, refreshTips, tick };
}
