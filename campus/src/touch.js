// touch.js: on-screen controls for phones and tablets (step 4 of docs/3d-prototype-plan.md).
//
// - Left half of the screen: a floating stick. It appears where the thumb lands; how far you push it sets the
//   walking speed, and pushing it to the rim (RUN_AT) runs.
// - Right half: drag to look around. Several fingers work at once (one walking, one looking).
// - A Jump button, bottom right, and above it a Bike button that hops on and off the bicycle (UoH).
// Pointer Events throughout, so it works for touch and pen alike and ignores the mouse (the mouse keeps pointer lock
// and WASD). The controls only show once the device reports a coarse pointer or the first touch arrives, so desktop
// players never see them.
const STICK = 56;          // stick radius in CSS px: the knob's travel
const RUN_AT = 0.92;       // push past this (0..1) to run
const LOOK = 0.0055;       // radians per CSS px dragged

export function installTouch({ player, dom, hint }) {
  const ui = document.createElement('div');
  ui.id = 'touch';
  ui.innerHTML = `
    <div class="stick-zone"></div>
    <div class="stick" hidden><div class="knob"></div></div>
    <button class="jump" type="button" aria-label="Jump">Jump</button>
    <button class="bike" type="button" aria-label="Bicycle" aria-pressed="false">🚲</button>
    <button class="scooter" type="button" aria-label="Scooter" aria-pressed="false">🛵</button>`;
  document.body.append(ui);
  const zone = ui.querySelector('.stick-zone'), stick = ui.querySelector('.stick'), knob = ui.querySelector('.knob'), jumpBtn = ui.querySelector('.jump');

  let shown = false;
  const show = () => {
    if (shown) return;
    shown = true;
    ui.classList.add('on');
    if (hint) hint.innerHTML = 'Walk toward what you see: discover places as you reach them<br>Left thumb: walk · Right thumb: look · 🚲 or 🛵 to ride · ? for help';
  };
  if (matchMedia('(pointer: coarse)').matches) show();

  // ---- the stick (left half)
  let stickId = null, cx = 0, cy = 0;
  const moveStick = (x, y) => {
    let dx = x - cx, dy = y - cy;
    const d = Math.hypot(dx, dy), k = d > STICK ? STICK / d : 1;
    dx *= k; dy *= k;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const mx = dx / STICK, my = -dy / STICK, run = Math.hypot(mx, my) > RUN_AT;
    player.setMove(mx, my);
    player.setRun(run);
    stick.classList.toggle('run', run);
  };
  const endStick = () => { stickId = null; stick.hidden = true; knob.style.transform = ''; player.setMove(0, 0); player.setRun(false); stick.classList.remove('run'); };

  // ---- look (right half: anywhere on the canvas not taken by the stick)
  const looks = new Map(); // pointerId -> last [x, y]

  const isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen';
  const down = e => {
    if (!isTouch(e)) return;
    show();
    e.preventDefault();
    if (e.currentTarget === zone && stickId === null) {
      stickId = e.pointerId; cx = e.clientX; cy = e.clientY;
      stick.style.left = `${cx}px`; stick.style.top = `${cy}px`; stick.hidden = false;
      moveStick(cx, cy);
    } else {
      looks.set(e.pointerId, [e.clientX, e.clientY]);
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = e => {
    if (e.pointerId === stickId) { e.preventDefault(); moveStick(e.clientX, e.clientY); return; }
    const last = looks.get(e.pointerId);
    if (!last) return;
    e.preventDefault();
    player.lookBy((e.clientX - last[0]) * LOOK, (e.clientY - last[1]) * LOOK);
    looks.set(e.pointerId, [e.clientX, e.clientY]);
  };
  const up = e => {
    if (e.pointerId === stickId) endStick();
    looks.delete(e.pointerId);
  };
  for (const el of [zone, dom]) {
    el.addEventListener('pointerdown', down, { passive: false });
    el.addEventListener('pointermove', move, { passive: false });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  jumpBtn.addEventListener('pointerdown', e => { e.preventDefault(); show(); player.jump(); jumpBtn.classList.add('down'); });
  const bikeBtn = ui.querySelector('.bike');
  const scooterBtn = ui.querySelector('.scooter');
  const syncBike = () => { bikeBtn.setAttribute('aria-pressed', String(player.state.vehicle === 'bike')); scooterBtn.setAttribute('aria-pressed', String(player.state.vehicle === 'scooter')); };
  bikeBtn.addEventListener('pointerdown', e => { e.preventDefault(); show(); player.ride(); syncBike(); });
  scooterBtn.addEventListener('pointerdown', e => { e.preventDefault(); show(); player.ride('scooter'); syncBike(); });
  addEventListener('keydown', e => { if (e.code === 'KeyE' || e.code === 'KeyR') setTimeout(syncBike); }); // keys keep the buttons in step
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) jumpBtn.addEventListener(t, () => jumpBtn.classList.remove('down'));
  // a phone call, an app switch or a rotation must not leave the player walking
  addEventListener('blur', () => { endStick(); looks.clear(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { endStick(); looks.clear(); } });

  return { ui, show, get active() { return shown; } };
}
