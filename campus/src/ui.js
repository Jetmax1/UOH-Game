// ui.js: UOH Stories' own face (step 5 of docs/3d-prototype-plan.md): the title screen over a slow flyover, a small
// in-game menu, and the About page with the credits, the "unofficial" disclaimer and how to report a problem.
// Everything a player reads lives in GAME below, so wording changes happen in one place.
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';

export const GAME = {
  name: 'UOH Stories',
  tagline: 'An unofficial, fan-made walk around the University of Hyderabad campus.',
  // Where players report a wrong place, a bug or a takedown request. Fill this in before shipping: until then the
  // About page says reporting is coming soon. It is shown publicly on the page.
  reportEmail: '',
  disclaimer: 'UOH Stories is an unofficial fan project. It is not made, endorsed or checked by the University of Hyderabad, and it uses none of the university\'s logos or marks. Places, names and descriptions may be wrong or out of date.',
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function installUI({ player, credits = [], onStart = () => {} }) {
  const root = document.createElement('div');
  root.id = 'ui';
  const report = GAME.reportEmail
    ? `Found a wrong place, a bug, or something that should not be here? Email <a href="mailto:${esc(GAME.reportEmail)}">${esc(GAME.reportEmail)}</a>.`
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
        <p class="fine">Unofficial fan project · not affiliated with the University of Hyderabad</p>
      </div>
    </section>
    <button type="button" class="menu-button" data-act="menu" aria-label="Menu" hidden>☰</button>
    <section class="menu panel" role="dialog" aria-label="Menu" hidden>
      <h2>${esc(GAME.name)}</h2>
      <div class="actions column">
        <button type="button" class="primary" data-act="resume">Back to the walk</button>
        <button type="button" data-act="about">About</button>
      </div>
      <p class="controls"><b>Computer:</b> click to look around · WASD to walk · Shift to run · Space to jump · Esc for this menu<br>
      <b>Phone:</b> left thumb to walk (push to the edge to run) · right thumb to look · Jump button</p>
    </section>
    <section class="about panel" role="dialog" aria-labelledby="about-name" hidden>
      <h2 id="about-name">About ${esc(GAME.name)}</h2>
      <p>${esc(GAME.tagline)} Walk the real layout of the campus: its roads, buildings, lakes and granite hills, built from open map data.</p>
      <h3>Not official</h3>
      <p>${esc(GAME.disclaimer)}</p>
      <h3>Report a problem</h3>
      <p>${report}</p>
      <h3>Credits</h3>
      <ul>
        <li>Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL).</li>
        ${credits.filter(c => !/OpenStreetMap/.test(c)).map(c => `<li>${esc(c)}</li>`).join('')}
        <li>Built on the campus-toolkit starter (MIT licence, © 2026 Stanford Simulator contributors).</li>
        <li>3D engine: three.js (MIT licence). Fonts: Space Grotesk and Inter (SIL Open Font Licence).</li>
        <li>Buildings, landmarks, rocks and trees are our own models. Reference photos: Wikimedia Commons contributors (looked at, never copied into the game).</li>
        <li>Rocks, trees and scrub are placed by the game, not surveyed: they show the kind of land, not where each boulder really is.</li>
      </ul>
      <div class="actions"><button type="button" class="primary" data-act="close-about">Close</button></div>
    </section>`;
  document.body.append(root);
  const $ = s => root.querySelector(s);
  const title = $('.title'), menu = $('.menu'), about = $('.about'), menuBtn = $('.menu-button');

  let state = 'title', back = 'title';
  const set = next => {
    state = next;
    title.hidden = next !== 'title';
    menu.hidden = next !== 'menu';
    about.hidden = next !== 'about';
    menuBtn.hidden = next !== 'play';
    player.setPaused(next !== 'play');
    document.body.dataset.ui = next;
    if (next !== 'play' && document.pointerLockElement) document.exitPointerLock?.();
    const first = root.querySelector(`.${next === 'play' ? 'menu-button' : next} button.primary`);
    if (next !== 'play') first?.focus({ preventScroll: true });
  };
  root.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'start') { set('play'); onStart(); }
    else if (act === 'resume') set('play');
    else if (act === 'menu') set('menu');
    else if (act === 'about') { back = state; set('about'); }
    else if (act === 'close-about') set(back);
  });
  // Esc: in play it opens the menu (the browser also releases pointer lock); in a panel it goes back
  addEventListener('keydown', e => {
    if (e.code !== 'Escape') return;
    if (state === 'play') set('menu');
    else if (state === 'about') set(back);
    else if (state === 'menu') set('play');
  });
  // losing pointer lock by Esc on desktop lands here too: show the menu rather than a frozen view
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && matchMedia('(pointer: fine)').matches) set('menu'); });

  set('title');
  return { get state() { return state; }, start: () => { set('play'); onStart(); }, set };
}
