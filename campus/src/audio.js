// audio.js: UOH Stories' sound (UoH). Every sound is made here with the Web Audio API, from noise and oscillators:
// no recordings, so there is nothing to license and nothing to download.
//
// - Ambience: wind (louder up on the rocks and when riding fast), lapping water near the lakes, and birds round the
//   listener: sparrow chirps, a koel's rising "ku-oo", a bulbul's warble and crows.
// - The player: footsteps on soil, on paving and roads, on granite and in water (one per stride, from the walk
//   cycle's phase), a thump on landing, tyre hiss on the bicycle, an engine on the scooter, and Q for the bell or
//   the horn.
// - Peacocks: peacocks.js calls peacockCall(x, y, z) for a bird the player can see; distant ones call by themselves.
//   Their "may-awe" is a two-syllable nasal sawtooth through two formant filters.
//
// Browsers only let sound start after a click or a key press, so the context is made on the first one (unlock()).
// The choice to have sound on or off is kept on this device (localStorage).
import * as THREE from 'three';
import { toPts, inside, closest } from './geom.js';

const KEY = 'uoh-stories:sound';
const rnd = (a, b) => a + Math.random() * (b - a);

// ---- pure helpers (tested in tests/campus-audio.test.js)

/** How many footfalls happened between two walk-cycle phases (0..1, one cycle = two strides). */
export function footfalls(prev, phase) {
  if (prev === phase) return 0;
  const wraps = phase < prev ? 1 : 0;            // the phase only moves forward, wrapping at 1
  const a = prev, b = phase + wraps;
  let n = 0;
  for (const at of [0.5, 1, 1.5]) if (a < at && b >= at) n++;
  return n;
}

/** What the player is standing on, for the footstep sound. */
export function surfaceKind({ y, ground, rock, paved, wet }) {
  if (wet) return 'water';
  if (rock > ground + 0.05 && y > ground + 0.05) return 'rock';
  return paved ? 'paved' : 'soil';
}

/** Sound on unless the player turned it off on this device. */
export function soundWanted(store = globalThis.localStorage) {
  try { return store?.getItem(KEY) !== 'off'; } catch { return true; }
}

// ---- the engine

export function createAudio({ data = null, heightAt = null, blocked = null, surfaceAt = null } = {}) {
  let ctx = null, master = null, bus = null, enabled = soundWanted(), mood = 'title';
  const water = (data?.areas || []).filter(a => a.k === 'water').map(a => a.rings.map(toPts));
  const stats = { calls: 0, birds: 0, steps: 0 };
  let ambient = null, noise = null, wind = null, rush = null, lap = null, tyre = null, engine = null;
  let nextBird = 0, nextFar = 0, waterNear = 0, waterAt = 0, prevPhase = 0, wasGround = true;

  const now = () => ctx.currentTime;
  const noiseBuffer = () => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0, last = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * 0.6 + last * 3; } // a little pinker than white
    return b;
  };
  const loop = (filterType, freq, q = 0.7, dest = null) => {
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true; src.loopStart = Math.random();
    const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(f).connect(g).connect(dest || bus); src.start();
    return { src, f, g };
  };
  // a sound placed in the world (or, without a position, in the listener's head)
  const out = (x, y, z, { ref = 8, roll = 1.1, max = 600, to = null } = {}) => {
    if (x == null) return to || bus;
    const p = ctx.createPanner();
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; p.maxDistance = max;
    p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z;
    p.connect(to || bus);
    return p;
  };
  const env = (g, t, peak, a, hold, r) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r);
    return t + a + hold + r;
  };
  const tone = (dest, type, t, dur, freqs, peak, a = 0.01, r = 0.05) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freqs[0][1], t);
    for (const [at, f] of freqs.slice(1)) o.frequency.linearRampToValueAtTime(f, t + at);
    const end = env(g, t, peak, a, Math.max(0, dur - a - r), r);
    o.connect(g).connect(dest); o.start(t); o.stop(end + 0.02);
    return o;
  };
  const burst = (dest, t, dur, type, freq, q, peak) => {
    const s = ctx.createBufferSource(); s.buffer = noise; s.playbackRate.value = rnd(0.8, 1.2);
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    const end = env(g, t, peak, 0.004, dur * 0.3, dur * 0.7);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(end + 0.02);
  };

  function build() {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = enabled ? 1 : 0;
    bus = ctx.createGain(); bus.gain.value = 0.9;
    bus.connect(comp).connect(master).connect(ctx.destination);
    // the background sits well under everything else: it should be noticed only when it stops
    ambient = ctx.createGain(); ambient.gain.value = 0.15; ambient.connect(bus);
    noise = noiseBuffer();
    wind = loop('lowpass', 420, 0.5, ambient);
    rush = loop('lowpass', 900, 0.5, ambient);
    lap = loop('lowpass', 420, 0.7, ambient);
    tyre = loop('lowpass', 500, 0.5);
    // the scooter's engine: two detuned saws through a low-pass, silent until ridden
    const eg = ctx.createGain(); eg.gain.value = 0;
    const ef = ctx.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 160;
    const e1 = ctx.createOscillator(), e2 = ctx.createOscillator();
    e1.type = e2.type = 'triangle'; e1.frequency.value = 42; e2.frequency.value = 42.7;
    e1.connect(ef); e2.connect(ef); ef.connect(eg).connect(bus); e1.start(); e2.start();
    engine = { g: eg, f: ef, o: [e1, e2] };
    document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else if (enabled) ctx.resume(); });
    return true;
  }

  /** Make (or wake) the audio context. Call from a click or key press. */
  function unlock() {
    if (!ctx && !build()) return;
    if (enabled && ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  addEventListener('pointerdown', unlock, { capture: true });
  addEventListener('keydown', unlock, { capture: true });

  function setEnabled(on) {
    enabled = !!on;
    try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch { /* private mode */ }
    if (!ctx) return enabled;
    master.gain.setTargetAtTime(enabled ? 1 : 0, now(), 0.05);
    if (enabled) ctx.resume().catch(() => {});
    return enabled;
  }

  // ---- one-off sounds

  const BIRDS = {
    sparrow(d, t) { // a burst of high chirps
      const n = 2 + Math.floor(Math.random() * 5), f = rnd(4200, 6200);
      for (let i = 0; i < n; i++) tone(d, 'sine', t + i * rnd(0.08, 0.14), 0.06, [[0, f], [0.06, f - rnd(700, 1400)]], 0.16, 0.005, 0.03);
    },
    koel(d, t) { // "ku-oo", each time a little higher
      const n = 3 + Math.floor(Math.random() * 3), f = rnd(560, 640);
      for (let i = 0; i < n; i++) {
        const s = t + i * 0.75, k = 1 + i * 0.06;
        tone(d, 'sine', s, 0.14, [[0, f * k], [0.14, f * k * 1.05]], 0.22, 0.01, 0.04);
        tone(d, 'sine', s + 0.2, 0.36, [[0, f * k * 1.15], [0.36, f * k * 1.5]], 0.26, 0.02, 0.08);
      }
    },
    bulbul(d, t) { // a short liquid warble
      let s = t;
      for (let i = 0, n = 4 + Math.floor(Math.random() * 3); i < n; i++) {
        const a = rnd(1500, 2900), b = a * rnd(0.8, 1.3), dur = rnd(0.07, 0.15);
        tone(d, 'sine', s, dur, [[0, a], [dur, b]], 0.17, 0.008, 0.03); s += dur + rnd(0.01, 0.05);
      }
    },
    crow(d, t) { // "caw", harsh and nasal
      for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) {
        const s = t + i * 0.45, f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 2; f.connect(d);
        tone(f, 'sawtooth', s, 0.3, [[0, 480], [0.08, 560], [0.3, 430]], 0.2, 0.02, 0.1);
        burst(f, s, 0.25, 'bandpass', 1500, 1, 0.05);
      }
    },
  };
  const BIRD_ODDS = [['sparrow', 0.4], ['bulbul', 0.35], ['koel', 0.15], ['crow', 0.1]];

  /** The peacock's call, "may-awe" two to four times, from (x, y, z). Loud: it carries across the campus. */
  function peacockCall(x, y, z, { far = false } = {}) {
    if (!ctx || !enabled || ctx.state !== 'running') return false;
    stats.calls++;
    const d = out(x, y, z, { ref: 10, roll: 1, to: far ? ambient : null });
    const dist = ctx.createBiquadFilter(); dist.type = 'lowpass'; dist.frequency.value = far ? 1800 : 7000; dist.connect(d);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 1050; f1.Q.value = 3; f1.connect(dist);
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2400; f2.Q.value = 4; f2.connect(dist);
    const raw = ctx.createGain(); raw.gain.value = 0.25; raw.connect(dist);
    const voice = ctx.createGain(); voice.connect(f1); voice.connect(f2); voice.connect(raw);
    // roughness: a fast wobble on the pitch
    const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = rnd(26, 34); depth.gain.value = 18; lfo.connect(depth);
    let t = now() + 0.05;
    const n = 2 + Math.floor(Math.random() * 3), base = rnd(0.92, 1.08);
    for (let i = 0; i < n; i++) {
      const k = base * rnd(0.97, 1.03);
      const a = tone(voice, 'sawtooth', t, 0.15, [[0, 700 * k], [0.12, 1000 * k], [0.15, 980 * k]], 0.18, 0.03, 0.06);
      const b = tone(voice, 'sawtooth', t + 0.21, 0.56, [[0, 820 * k], [0.15, 1160 * k], [0.56, 930 * k]], 0.22, 0.04, 0.18);
      depth.connect(a.frequency); depth.connect(b.frequency);
      t += 0.21 + 0.56 + rnd(0.45, 0.7);
    }
    lfo.start(); lfo.stop(t);
    return true;
  }

  const step = (kind, x, y, z, hard = 1) => {
    stats.steps++;
    const d = out(x, y, z, { ref: 2, roll: 1.5 }), t = now();
    // soft and muffled: only the low thud of a foot, never a click or a crunch, and the volume varies a little so
    // the steps don't tick like a clock (the owner found crisp steps tiring)
    hard *= 0.12 * rnd(0.75, 1);
    if (kind === 'water') burst(d, t, 0.18, 'lowpass', 600, 0.7, 0.35 * hard);
    else if (kind === 'rock') burst(d, t, 0.06, 'lowpass', 700, 0.7, 0.3 * hard);
    else burst(d, t, 0.09, 'lowpass', kind === 'paved' ? 550 : 400, 0.6, 0.3 * hard); // soil, grass and paving
  };
  function bell(vehicle) {
    if (!ctx || !enabled || ctx.state !== 'running') return;
    const t = now();
    if (vehicle === 'scooter') { for (const s of [0, 0.22]) { tone(bus, 'triangle', t + s, 0.16, [[0, 415]], 0.08, 0.01, 0.04); tone(bus, 'triangle', t + s, 0.16, [[0, 523]], 0.06, 0.01, 0.04); } return; }
    for (const s of [0, 0.16]) for (const [f, p] of [[2093, 0.08], [2093 * 2.76, 0.025], [2093 * 5.4, 0.01]]) tone(bus, 'sine', t + s, 0.9, [[0, f]], p, 0.002, 0.85); // ring-ring
  }

  // ---- every frame

  const F = new THREE.Vector3(), Up = new THREE.Vector3();
  const listener = (camera) => {
    const L = ctx.listener, p = camera.position, t = now();
    F.set(0, 0, -1).applyQuaternion(camera.quaternion); Up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    if (L.positionX) {
      L.positionX.setTargetAtTime(p.x, t, 0.02); L.positionY.setTargetAtTime(p.y, t, 0.02); L.positionZ.setTargetAtTime(p.z, t, 0.02);
      L.forwardX.setTargetAtTime(F.x, t, 0.02); L.forwardY.setTargetAtTime(F.y, t, 0.02); L.forwardZ.setTargetAtTime(F.z, t, 0.02);
      L.upX.setTargetAtTime(Up.x, t, 0.02); L.upY.setTargetAtTime(Up.y, t, 0.02); L.upZ.setTargetAtTime(Up.z, t, 0.02);
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(F.x, F.y, F.z, Up.x, Up.y, Up.z); }
  };
  const waterDistance = (x, z) => {
    let best = Infinity;
    for (const rings of water) {
      if (inside(rings, x, z)) return 0;
      for (const r of rings) for (let i = 0; i < r.length; i++) { const c = closest(x, z, ...r[i], ...r[(i + 1) % r.length]); if (c[2] < best) best = c[2]; }
    }
    return Math.sqrt(best);
  };

  /** Called every frame. mode: 'title', 'play' or 'paused' (a menu is open). */
  function update(dt, { camera, player, mode = 'play' }) {
    if (!ctx || ctx.state !== 'running') return;
    mood = mode;
    const t = now(), st = player.state, p = player.pos, playing = mode === 'play';
    listener(camera);
    bus.gain.setTargetAtTime(mode === 'paused' ? 0.15 : mode === 'title' ? 0.3 : 0.45, t, 0.3);

    // wind: always a breath of it, more up high (rocks, hills) and in the title's flyover; a rush of air when fast
    const ground = heightAt ? heightAt(p.x, p.z) : p.y, up = Math.max(0, Math.min(1, (p.y - ground) / 6));
    const gust = 0.5 + 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.077 + 1);
    wind.g.gain.setTargetAtTime(mode === 'title' ? 0.12 : 0.04 + 0.04 * gust + 0.06 * up, t, 0.8);
    wind.f.frequency.setTargetAtTime(250 + 200 * gust, t, 0.8);
    const speed = playing && st.riding ? st.speed : 0;
    rush.g.gain.setTargetAtTime(Math.max(0, (speed - 8) / 14) * 0.04, t, 0.6);

    // water lapping, by the distance to the nearest lake (checked 4 times a second)
    if (t - waterAt > 0.25) { waterAt = t; waterNear = water.length ? Math.max(0, 1 - waterDistance(p.x, p.z) / 45) : 0; }
    lap.g.gain.setTargetAtTime(mode === 'title' ? 0 : waterNear * (0.08 + 0.04 * Math.sin(t * 1.7) * Math.sin(t * 0.6)), t, 0.3);

    // the bicycle's tyres and the scooter's engine
    const bike = playing && st.vehicle === 'bike', sc = playing && st.vehicle === 'scooter';
    tyre.g.gain.setTargetAtTime(bike || sc ? Math.min(0.012, st.speed * 0.0012) : 0, t, 0.3);
    tyre.f.frequency.setTargetAtTime(250 + st.speed * 25, t, 0.3);
    engine.g.gain.setTargetAtTime(sc ? 0.012 + Math.min(0.012, st.speed * 0.0006) : 0, t, 0.4);
    for (const [i, o] of engine.o.entries()) o.frequency.setTargetAtTime(40 + st.speed * 2.5 + i * 0.6, t, 0.3);
    engine.f.frequency.setTargetAtTime(140 + st.speed * 8, t, 0.3);

    // footsteps from the walk cycle, and a thump on landing
    if (playing && !st.riding && st.ground) {
      const n = footfalls(prevPhase, st.phase);
      if (n) {
        const kind = surfaceKind({ y: p.y, ground, rock: surfaceAt ? surfaceAt(p.x, p.z) : -Infinity, paved: blocked ? blocked(p.x, p.z) : false, wet: waterNear === 1 });
        step(kind, p.x, p.y, p.z, st.sprint ? 1.25 : 1);
      }
    }
    if (playing && st.ground && !wasGround && !st.riding) { step('soil', p.x, p.y, p.z, 1.6); step(surfaceKind({ y: p.y, ground, rock: surfaceAt ? surfaceAt(p.x, p.z) : -Infinity, paved: blocked ? blocked(p.x, p.z) : false, wet: waterNear === 1 }), p.x, p.y, p.z, 1.2); }
    prevPhase = st.phase; wasGround = st.ground;

    // birds: one every 1.5 to 6 seconds, somewhere in the trees around the listener
    if (t > nextBird) {
      nextBird = t + rnd(10, 25);
      let r = Math.random(), kind = 'sparrow';
      for (const [k, w] of BIRD_ODDS) { if (r < w) { kind = k; break; } r -= w; }
      const a = Math.random() * Math.PI * 2, d = rnd(12, 60), c = camera.position;
      const bx = (mode === 'title' ? c.x : p.x) + Math.cos(a) * d, bz = (mode === 'title' ? c.z : p.z) + Math.sin(a) * d;
      const by = (heightAt ? heightAt(bx, bz) : c.y) + rnd(3, 9);
      BIRDS[kind](out(bx, mode === 'title' ? c.y - 20 : by, bz, { ref: 10, roll: 1, to: ambient }), t + 0.02);
      stats.birds++;
    }
    // a peacock somewhere far off, every 25 to 70 seconds
    if (!nextFar) nextFar = t + rnd(60, 120);
    if (t > nextFar && mode !== 'title') {
      nextFar = t + rnd(180, 300);
      const a = Math.random() * Math.PI * 2, d = rnd(120, 300);
      peacockCall(p.x + Math.cos(a) * d, p.y + 3, p.z + Math.sin(a) * d, { far: true });
    }
  }

  return {
    unlock, update, setEnabled, peacockCall, bell, stats,
    get enabled() { return enabled; },
    get state() { return ctx ? ctx.state : 'none'; },
    get mode() { return mood; },
  };
}
