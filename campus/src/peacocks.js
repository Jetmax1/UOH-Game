// peacocks.js: the campus's peafowl (UoH). Peacocks are the signature animal of the University of Hyderabad, which
// has hundreds of them (the discovery book's Peacock Lake entry), so the player meets them wherever they walk.
//
// - Our own low-poly models, no imports: a peacock (blue neck and breast, crest, the long folded train with its eyes,
//   a fan of eyes when it displays) and a peahen (brown, green neck, short tail). Six instanced meshes in all
//   (male body, male head and neck, train, fan, hen body, hen head), so six draw calls whatever the number of birds.
// - The birds follow the player: small groups (a peacock and his hens, or a few hens) live 20 to 120 m away on
//   open ground inside the campus, never in buildings, on roads or paving, in water or in trees, and a group that
//   falls far behind comes back ahead. Placed by the game, not surveyed: they show the campus's birds, not real ones.
// - Each bird walks (bobbing its head), pecks, looks round, runs from a player who comes too close (sooner on a
//   bike or a scooter), and a peacock now and then fans his train toward the player and shivers it. Peacocks call
//   "may-awe" (audio.js) now and then, when they display and sometimes when startled.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidMaterial, paint } from './look.js';

const TAU = Math.PI * 2;
const NECK = new THREE.Vector3(0, 0.6, -0.2);   // the head's pivot (base of the neck)
const TAIL = new THREE.Vector3(0, 0.55, 0.2);   // the fan's pivot (base of the train)

// ---- geometry helpers: every part non-indexed with position, normal and colour, so they merge
const clean = g => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const ball = (r, [sx, sy, sz], [x, y, z], hex, seg = 10) => clean(paint(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2)).scale(sx, sy, sz).translate(x, y, z), hex));
function rod(a, b, r0, r1, hex, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const g = new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return clean(paint(g, hex));
}
// colour each vertex by where it is (for two-tone bodies)
function tint(geo, fn) {
  const p = geo.attributes.position, c = geo.attributes.color, col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { col.set(fn(p.getX(i), p.getY(i), p.getZ(i))); c.setXYZ(i, col.r, col.g, col.b); }
  return geo;
}
// a flat disc facing `normal`, for the eyes on the train and the fan
function disc(r, centre, normal, hex, seg = 8) {
  const g = new THREE.CircleGeometry(r, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normal).normalize()));
  g.translate(...centre);
  return clean(paint(g, hex));
}
// an eye: bronze, green, blue and a dark heart, each a little in front of the last
const EYE = [['#c59a3c', 1], ['#2f8a5a', 0.76], ['#2f8fb8', 0.52], ['#14275e', 0.3]];
const eye = (r, centre, normal) => EYE.map(([hex, k], i) => disc(r * k, centre.map((v, j) => v + normal[j] * 0.004 * (i + 1)), normal, hex));

function legs(scale = 1) {
  const out = [];
  for (const x of [-0.06, 0.06]) {
    out.push(rod([x * scale, 0, -0.02], [x * scale, 0.4 * scale, 0.02], 0.016, 0.02, '#8c8478'));
    out.push(clean(paint(new THREE.BoxGeometry(0.05, 0.015, 0.11).scale(scale, 1, scale).translate(x * scale, 0.008, -0.04 * scale), '#7d756a')));
  }
  return out;
}

// the head and neck, built round the neck's base (the pivot), so pecking is one rotation
function headParts({ neck, head, face, s = 1 }) {
  const P = NECK.clone().multiplyScalar(s), H = [0, 0.95 * s, -0.31 * s];
  const parts = [
    rod([P.x, P.y, P.z], [0, 0.9 * s, -0.28 * s], 0.055 * s, 0.034 * s, neck, 8),
    ball(0.052 * s, [1, 0.95, 1.2], H, head),
    rod([0, H[1] - 0.005 * s, H[2] - 0.05 * s], [0, H[1] - 0.012 * s, H[2] - 0.1 * s], 0.012 * s, 0.002 * s, '#d8cdb5', 5), // beak
    ball(0.02 * s, [0.5, 0.8, 1.4], [0.045 * s, H[1] + 0.004 * s, H[2] - 0.005 * s], face, 6),
    ball(0.02 * s, [0.5, 0.8, 1.4], [-0.045 * s, H[1] + 0.004 * s, H[2] - 0.005 * s], face, 6),
  ];
  for (let i = 0; i < 5; i++) { // the crest: a little fan of bare shafts with blue tips
    const a = (i - 2) * 0.22, top = [Math.sin(a) * 0.05 * s, H[1] + 0.1 * s, H[2] + 0.02 * s + Math.cos(a) * 0.0];
    parts.push(rod([0, H[1] + 0.04 * s, H[2]], top, 0.004 * s, 0.003 * s, '#2b3b4a', 4), ball(0.013 * s, [1, 1, 0.6], top, neck, 6));
  }
  return mergeGeometries(parts).translate(-P.x, -P.y, -P.z);
}

function maleBody() {
  const body = tint(ball(1, [0.15, 0.17, 0.3], [0, 0.52, 0], '#1d4f9c', 12), (x, y, z) =>
    z < -0.08 ? '#1e56b0' : Math.abs(x) > 0.11 && y < 0.6 ? (Math.round(z * 30) % 2 ? '#a08559' : '#8a6d45') : '#5f7a3a');
  const wings = [-1, 1].map(k => tint(ball(1, [0.05, 0.11, 0.24], [k * 0.13, 0.55, 0.06], '#a08559', 8), (x, y, z) => (z > 0.2 ? '#9a5a2e' : Math.round(z * 25) % 2 ? '#b09363' : '#7d6440')));
  return mergeGeometries([body, ...wings, ...legs()]);
}
function henBody() {
  const s = 0.85;
  const body = tint(ball(1, [0.14, 0.15, 0.26], [0, 0.47, 0], '#7d6a52', 12), (x, y, z) => (z < -0.1 && y < 0.47 ? '#e2d9c8' : z < -0.12 ? '#6f8a62' : '#7d6a52'));
  const tail = clean(paint(new THREE.ConeGeometry(0.11, 0.34, 6).scale(1.2, 1, 0.45).rotateX(-Math.PI / 2 - 0.3).translate(0, 0.53, 0.3), '#6d5c48')); // short, raised a little
  return mergeGeometries([body, tail, ...legs(s)]);
}

// the folded train: a long tapering sweep from the base of the back to the ground, eyes along its top
function train() {
  const N = 14, S = 8, pos = [], col = [], idx = [];
  const at = t => [0, 0.52 - 0.47 * t ** 1.3, 0.2 + 1.35 * t];
  const width = t => 0.07 + 0.17 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.6), thick = t => 0.06 * (1 - 0.6 * t);
  const c0 = new THREE.Color('#3e6b30'), c1 = new THREE.Color('#7a8f3a'), c = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y, z] = at(t);
    for (let j = 0; j < S; j++) {
      const a = (j / S) * TAU;
      pos.push(x + Math.cos(a) * width(t), y + Math.sin(a) * thick(t), z);
      c.copy(c0).lerp(c1, t); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) {
    const a = i * S + j, b = i * S + (j + 1) % S, d = a + S, e = b + S;
    idx.push(a, d, b, b, d, e);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g = g.toNonIndexed();
  const parts = [g];
  for (const t of [0.42, 0.56, 0.7, 0.83, 0.95]) {
    const [x, y, z] = at(t), [, y2, z2] = at(t + 0.02), up = new THREE.Vector3(0, z2 - z, -(y2 - y)).normalize(); // the top surface's normal
    const n = t > 0.9 ? [0] : t > 0.6 ? [-0.5, 0.5] : [-0.66, 0, 0.66];
    for (const k of n) parts.push(...eye(0.045, [x + k * width(t) * 0.8, y + thick(t) * 0.9, z], [up.x, up.y, up.z]));
  }
  return mergeGeometries(parts);
}

// the fan, round its pivot: the eyes on the front (facing the bird's front, -z), plain brown quills behind
function fan() {
  const R = 1.3, from = -0.17, span = Math.PI + 0.34;
  const front = tint(clean(paint(new THREE.CircleGeometry(R, 40, from, span).rotateY(Math.PI), '#5a6b2e')), (x, y) => { const r = Math.hypot(x, y) / R; return r < 0.25 ? '#4a5a2a' : r < 0.6 ? '#5f7432' : '#6f8a3a'; });
  const back = clean(paint(new THREE.CircleGeometry(R * 0.96, 24, from, span).translate(0, 0, 0.02), '#8a6a48'));
  const parts = [front, back];
  for (const [r, n] of [[0.5, 7], [0.76, 11], [1.0, 15], [1.2, 19]]) {
    for (let i = 0; i < n; i++) {
      const a = from + 0.08 + (span - 0.16) * (n === 1 ? 0.5 : i / (n - 1)), x = -Math.cos(a) * r, y = Math.sin(a) * r;
      parts.push(...eye(r > 1.1 ? 0.075 : 0.065, [x, y, -0.003], [0, 0, -1]));
    }
  }
  return mergeGeometries(parts);
}

/**
 * The peafowl that wander round the player.
 * free(x, z): open ground inside the campus. groundAt(x, z): the height to stand on. audio: audio.js (optional).
 */
export function buildPeacocks({ free, groundAt, audio = null, count = 24, far = 150, rand = Math.random }) {
  const material = solidMaterial({ far, shade: 'root' });
  const kinds = {
    maleBody: maleBody(), maleHead: headParts({ neck: '#1f5fc0', head: '#1d4f9c', face: '#f2efe6' }),
    train: train(), fan: fan(),
    henBody: henBody(), henHead: headParts({ neck: '#3f7a5c', head: '#6d5c48', face: '#efe8da', s: 0.85 }),
  };
  const group = new THREE.Group(); group.name = 'peacocks';
  const mesh = {};
  for (const [k, g] of Object.entries(kinds)) {
    const m = new THREE.InstancedMesh(g, material, count);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.name = `peacocks:${k}`;
    mesh[k] = m; group.add(m);
  }

  const birds = Array.from({ length: count }, (_, i) => ({ i, alive: false }));
  const NEAR = 20, SPAWN = 120, GONE = far + 20;
  let callAt = -99, clock = 0;

  const pick = (px, pz, rMin, rMax) => {
    for (let k = 0; k < 24; k++) {
      const a = rand() * TAU, r = Math.sqrt(rMin * rMin + rand() * (rMax * rMax - rMin * rMin)), x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r;
      if (free(x, z)) return [x, z];
    }
    return null;
  };
  // a group: one peacock and up to three hens, or two or three hens
  function spawnGroup(px, pz, rMin, rMax) {
    const idle = birds.filter(b => !b.alive);
    if (!idle.length) return 0;
    const at = pick(px, pz, rMin, rMax);
    if (!at) return 0;
    const withMale = rand() < 0.7, n = Math.min(idle.length, withMale ? 1 + Math.floor(rand() * 4) : 2 + Math.floor(rand() * 2));
    let made = 0;
    for (let k = 0; k < n; k++) {
      const x = at[0] + (k ? (rand() - 0.5) * 8 : 0), z = at[1] + (k ? (rand() - 0.5) * 8 : 0);
      if (!free(x, z)) continue;
      Object.assign(idle[made], {
        alive: true, male: withMale && made === 0, x, z, y: groundAt(x, z), yaw: rand() * TAU, size: 0.92 + rand() * 0.16,
        state: 'stand', timer: rand() * 3, tx: x, tz: z, speed: 0, step: rand(), pitch: 0, look: 0, fan: 0, shiver: 0, callChance: 0,
      });
      made++;
    }
    return made;
  }
  const decide = (b, d) => {
    const r = rand();
    if (b.male && r < (d < 30 ? 0.3 : 0.1)) { b.state = 'display'; b.timer = 6 + rand() * 7; b.called = false; return; }
    if (r < 0.45) {
      const a = rand() * TAU, s = 3 + rand() * 10, x = b.x + Math.cos(a) * s, z = b.z + Math.sin(a) * s;
      if (free(x, z)) { b.state = 'walk'; b.tx = x; b.tz = z; b.timer = 15; return; }
    }
    b.state = r < 0.75 ? 'peck' : 'stand'; b.timer = 2 + rand() * 5;
  };
  const call = (b, odds) => {
    if (!audio || clock - callAt < 20 || rand() > odds) return;
    if (audio.peacockCall(b.x, b.y + 0.95, b.z)) callAt = clock;
  };

  // instance matrices
  const M = new THREE.Matrix4(), L = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), V = new THREE.Vector3();
  const put = (m, i, local = null) => { if (local) T.multiplyMatrices(M, local); else T.copy(M); m.setMatrixAt(i, T); };
  const pivot = (p, rx, ry, sx = 1, sy = 1, sz = 1) => { E.set(rx, ry, 0, 'YXZ'); Q.setFromEuler(E); return L.compose(V.copy(p), Q, S.set(sx, sy, sz)); };

  function update(dt, px, pz, { threat = 4.5, playing = true } = {}) {
    clock += dt;
    // fill the pool: the first groups close enough to meet soon, the rest further out
    // (the very first group close by, so there are peacocks in sight from the start)
    for (let k = 0; k < 3 && birds.some(b => !b.alive); k++) { if (birds.every(b => !b.alive)) spawnGroup(px, pz, 14, 35); else spawnGroup(px, pz, NEAR + 20, SPAWN); }
    for (const b of birds) {
      if (!b.alive) continue;
      const dx = b.x - px, dz = b.z - pz, d = Math.hypot(dx, dz);
      if (d > GONE) { b.alive = false; continue; }
      b.timer -= dt;
      // startled: run away from the player, closing the fan
      if (playing && d < threat && b.state !== 'flee') {
        b.state = 'flee'; b.timer = 2 + rand() * 1.5;
        const a = Math.atan2(dz, dx) + (rand() - 0.5) * 0.8; b.tx = b.x + Math.cos(a) * 14; b.tz = b.z + Math.sin(a) * 14;
        if (b.male) call(b, 0.15);
      }
      let want = 0;
      if (b.state === 'walk' || b.state === 'flee') {
        const ex = b.tx - b.x, ez = b.tz - b.z, left = Math.hypot(ex, ez);
        if (left < 0.4) b.timer = 0;
        else {
          const face = Math.atan2(-ex, -ez); // models face -z
          b.yaw += Math.atan2(Math.sin(face - b.yaw), Math.cos(face - b.yaw)) * Math.min(1, dt * (b.state === 'flee' ? 8 : 3));
          want = b.state === 'flee' ? 3.2 : 0.5;
        }
      } else if (b.state === 'display') {
        const face = Math.atan2(dx, dz); // turn the fan toward the player
        b.yaw += Math.atan2(Math.sin(face - b.yaw), Math.cos(face - b.yaw)) * Math.min(1, dt * 0.8);
        if (!b.called && b.fan > 0.9) { b.called = true; call(b, 0.3); }
      } else if (b.male && playing) call(b, dt / 400);
      b.speed += (want - b.speed) * Math.min(1, dt * 4);
      if (b.speed > 0.01) {
        const nx = b.x - Math.sin(b.yaw) * b.speed * dt, nz = b.z - Math.cos(b.yaw) * b.speed * dt;
        if (free(nx, nz)) { b.x = nx; b.z = nz; b.step += b.speed * dt / 0.28; } else { b.timer = 0; b.speed = 0; }
      }
      b.y += (groundAt(b.x, b.z) - b.y) * Math.min(1, dt * 10);
      if (b.timer <= 0) decide(b, d);
      // the fan opens over a second and a bit, and shivers while it is open
      b.fan = Math.max(0, Math.min(1, b.fan + dt * (b.state === 'display' ? 0.8 : -2.5)));
      // the head: bobbing on the walk, pecking at the ground, looking round
      const target = b.state === 'peck' ? (Math.sin(clock * 5 + b.i) > 0.2 ? 1.25 : 0.6) : b.state === 'flee' ? 0.35 : b.speed > 0.05 ? 0.12 + 0.12 * Math.sin(b.step * TAU) : 0;
      b.pitch += (target - b.pitch) * Math.min(1, dt * 9);
      b.look = b.state === 'stand' ? Math.sin(clock * 0.9 + b.i * 2) * 0.6 : b.look * (1 - Math.min(1, dt * 4));
    }

    // draw
    const used = { maleBody: 0, maleHead: 0, train: 0, fan: 0, henBody: 0, henHead: 0 };
    for (const b of birds) {
      if (!b.alive) continue;
      const lean = b.state === 'flee' ? 0.25 : 0;
      E.set(lean * -0.6, b.yaw, 0, 'YXZ'); Q.setFromEuler(E);
      M.compose(V.set(b.x, b.y, b.z), Q, S.set(b.size, b.size, b.size));
      const head = pivot(b.male ? NECK : NECK.clone().multiplyScalar(0.85), -b.pitch, b.look);
      if (b.male) {
        put(mesh.maleBody, used.maleBody++); put(mesh.maleHead, used.maleHead++, head);
        // the folded train shortens and lifts as the fan opens
        const k = 1 - b.fan;
        if (k > 0.02) put(mesh.train, used.train++, pivot(TAIL, -b.fan * 0.6, 0, 1, 1, k).multiply(T.makeTranslation(-TAIL.x, -TAIL.y, -TAIL.z)));
        if (b.fan > 0.02) {
          const e = b.fan * b.fan * (3 - 2 * b.fan), shiver = b.fan > 0.95 ? Math.sin(clock * 115) * 0.012 : 0;
          put(mesh.fan, used.fan++, pivot(TAIL, -0.2 + shiver, 0, e, e, 1));
        }
      } else {
        put(mesh.henBody, used.henBody++); put(mesh.henHead, used.henHead++, head);
      }
    }
    for (const [k, m] of Object.entries(mesh)) { m.count = used[k]; m.instanceMatrix.needsUpdate = true; }
  }

  return {
    group, update, birds, mesh,
    stats: { birds: count, drawCalls: Object.keys(mesh).length, triangles: Object.fromEntries(Object.entries(kinds).map(([k, g]) => [k, g.attributes.position.count / 3])) },
  };
}
