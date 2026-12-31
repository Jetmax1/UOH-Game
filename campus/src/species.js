// species.js: the campus's trees, grown in code (UoH; replaces the kit's three trees and the toolkit's round ones).
//
// Each kind is a common tree of the Deccan with its own habit: the wide umbrella of a rain tree, a dense round neem,
// a flat flowering gulmohar, a banyan with hanging roots, a pale tall eucalyptus, a columnar ashoka, a wild date palm,
// a thin thorny babul. Which kind stands where is the game's guess (trees.js), not a survey.
//
// How one is grown: clumps of foliage are spread over the crown's outline first; a few main limbs then reach for the
// middle of their share of the clumps and branch out to each. So the outline is always full and every clump is held
// up by wood. A clump is a dark core with leaf sprays (cut-out cards, leafAtlas) standing out of it; its normals point
// outward from the crown, so light falls across the tree as a whole and not across single cards.
import * as THREE from 'three';
import { rng } from './geom.js';

// leaf sprays in the atlas (4 x 2 tiles)
const YELLOW = new THREE.Color('#d4c031');
const FINE = 0, BROAD = 1, HANG = 2, FEATHER = 3, FLOWER = 4, FROND = 5, FILL = 6;

// trunk: clear height, r: its radius. Crown outline: centre height cy, half-width rx, half-height ry, cut off below
// `low` (-1 = a whole ball, 0 = a dome). clumps x clump (radius); leaf: spray, card: its size (m), fill: cards a clump.
// room: metres of space it wants. greens: leaf colours. sprigs: the share of sprays that are yellow flower spikes.
// The game is set on a winter morning: gulmohar and amaltas flower in early summer, so here they are plain green.
export const KINDS = [
  { name: 'neem', trunk: 2.4, r: 0.23, cy: 5.7, rx: 3.3, ry: 2.7, low: -0.55, clumps: 21, clump: 1.3, leaf: FINE, card: 1.25, fill: 21, limbs: 5, bark: '#6b5a4a', greens: ['#64803f', '#6f8a45', '#5c763b'] },
  { name: 'neem', trunk: 2.9, r: 0.21, cy: 6.7, rx: 2.8, ry: 3.4, low: -0.6, clumps: 19, clump: 1.25, leaf: FINE, card: 1.2, fill: 20, limbs: 4, bark: '#6b5a4a', greens: ['#6c8842', '#77924b', '#617c3e'] },
  { name: 'rain tree', trunk: 2.7, r: 0.42, cy: 6.0, rx: 6.0, ry: 2.6, low: -0.12, clumps: 27, clump: 1.7, leaf: FEATHER, card: 1.75, fill: 19, limbs: 6, big: true, bark: '#5d5046', greens: ['#5a7639', '#64803f'] },
  { name: 'gulmohar', trunk: 2.2, r: 0.25, cy: 4.9, rx: 4.2, ry: 1.9, low: -0.1, clumps: 19, clump: 1.2, leaf: FEATHER, card: 1.4, fill: 17, limbs: 5, bark: '#7d7266', greens: ['#7b9a48', '#6f8f43'] },
  { name: 'copper pod', trunk: 3.1, r: 0.27, cy: 6.6, rx: 4.6, ry: 2.7, low: -0.25, clumps: 23, clump: 1.35, leaf: FEATHER, card: 1.4, fill: 18, limbs: 5, sprigs: 0.045, bark: '#85807a', greens: ['#5f7c44', '#678356', '#56733d'] },
  { name: 'amaltas', trunk: 2.3, r: 0.17, cy: 5.3, rx: 2.6, ry: 2.3, low: -0.5, clumps: 14, clump: 1.05, leaf: FEATHER, card: 1.15, fill: 16, limbs: 4, bark: '#85796a', greens: ['#7c9a4a', '#87a355'] },
  { name: 'banyan', trunk: 1.9, r: 0.7, cy: 5.9, rx: 5.7, ry: 3.5, low: -0.4, clumps: 33, clump: 1.75, leaf: BROAD, card: 1.45, fill: 18, limbs: 7, roots: 12, big: true, bark: '#76695b', greens: ['#51713a', '#5a793f'] },
  { name: 'peepal', trunk: 2.8, r: 0.42, cy: 7.2, rx: 4.1, ry: 4.2, low: -0.6, clumps: 27, clump: 1.5, leaf: BROAD, card: 1.3, fill: 18, limbs: 6, big: true, bark: '#83776a', greens: ['#71904a', '#7d9b52'] },
  { name: 'ashoka', trunk: 1.0, r: 0.15, column: 9.6, rx: 1.15, clumps: 15, clump: 0.95, leaf: HANG, card: 1.25, fill: 15, bark: '#5f5348', greens: ['#53753b', '#5d7e42'] },
  { name: 'eucalyptus', trunk: 6.0, r: 0.22, cy: 11.2, rx: 2.5, ry: 4.0, low: -0.85, clumps: 15, clump: 1.05, leaf: HANG, card: 1.35, fill: 15, limbs: 5, leader: 13, thin: true, bark: '#c9bfae', greens: ['#7b8d62', '#6f835a', '#84956b'] },
  { name: 'eucalyptus', trunk: 4.6, r: 0.19, cy: 9.0, rx: 2.9, ry: 3.4, low: -0.8, clumps: 13, clump: 1.0, leaf: HANG, card: 1.3, fill: 14, limbs: 5, leader: 10.5, thin: true, bark: '#bcae9b', greens: ['#75885c', '#80936a'] },
  { name: 'wild date palm', palm: true, trunk: 4.6, r: 0.2, rx: 2.4, bark: '#6a5a48', greens: ['#6d8450', '#768c5b'] },
  { name: 'babul', trunk: 1.1, r: 0.13, cy: 3.5, rx: 2.9, ry: 1.1, low: -0.2, clumps: 13, clump: 0.85, leaf: FINE, card: 0.95, fill: 13, limbs: 5, thin: true, bark: '#4c4036', greens: ['#7d8850', '#87905a', '#737f49'] },
  { name: 'babul', trunk: 1.5, r: 0.15, cy: 4.5, rx: 2.3, ry: 1.7, low: -0.5, clumps: 13, clump: 0.85, leaf: FINE, card: 0.95, fill: 13, limbs: 4, thin: true, bark: '#4c4036', greens: ['#78854c', '#828d55'] },
  { name: 'mango', trunk: 1.8, r: 0.32, cy: 4.7, rx: 3.5, ry: 3.0, low: -0.5, clumps: 25, clump: 1.4, leaf: BROAD, card: 1.2, fill: 18, limbs: 5, bark: '#5b4f44', greens: ['#517340', '#5b7d42', '#638142'] },
  // the lower storey of the forest: thickets as tall as a person or two, light enough to stand by the hundred
  { name: 'lantana', shrub: true, trunk: 0.35, r: 0.05, cy: 1.55, rx: 1.75, ry: 1.35, low: -0.85, clumps: 7, clump: 0.8, leaf: BROAD, card: 1.0, fill: 11, limbs: 4, sprigs: 0.05, bark: '#5d5142', greens: ['#56753a', '#637f42', '#4d6a36'] },
];
export const named = n => KINDS.map((k, i) => [k, i]).filter(([k]) => k.name === n).map(([, i]) => i);

/** Bark (brown, furrowed) and leaf geometry under construction. */
class Mesh3 {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.tint = []; }
  vert(p, n, u, v, c, t) { this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.uv.push(u, v); this.col.push(c.r, c.g, c.b); this.tint.push(t); }
  geometry() {
    const g = new THREE.BufferGeometry(), a = (k, d, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(d, n));
    a('position', this.pos, 3); a('normal', this.nor, 3); a('uv', this.uv, 2); a('color', this.col, 3); a('aTint', this.tint, 1);
    return g;
  }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);

// a tapering tube along points (radii per point)
function tube(m, pts, radii, sides, color) {
  const rings = pts.map((p, i) => {
    const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
    const a = V(d.y, -d.x, 0.001).normalize(), b = d.clone().cross(a).normalize();
    return Array.from({ length: sides + 1 }, (_, k) => { const t = k / sides * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return { p: p.clone().addScaledVector(n, radii[i]), n }; });
  });
  let along = 0;
  for (let i = 1; i < pts.length; i++) {
    const v0 = along, v1 = along += pts[i].distanceTo(pts[i - 1]) / 1.6, w = Math.max(1, Math.round(radii[0] * 5));
    for (let k = 0; k < sides; k++) for (const [r, s, v] of [[i - 1, k, v0], [i - 1, k + 1, v0], [i, k, v1], [i - 1, k + 1, v0], [i, k + 1, v1], [i, k, v1]]) m.vert(rings[r][s].p, rings[r][s].n, s / sides * w, v, color, 0);
  }
}
const arch = (a, b, lift, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return a.clone().lerp(b, t).addScaledVector(UP, lift * 4 * t * (1 - t)); });

const uvOf = (tile, u, v) => [(tile % 4 + 0.02 + 0.96 * u) / 4, 1 - ((Math.floor(tile / 4) + 0.02 + 0.96 * (1 - v)) / 2)];

/** Grow one kind: { bark, leaf, solid } geometries, its half-width R and height H (m) and the trunk's radius. */
export function growTree(spec, seed = 1) {
  const r = rng(seed * 101 + 7), wood = new Mesh3(), leaf = new Mesh3(), blobs = [], bark = new THREE.Color(spec.bark), dark = bark.clone().multiplyScalar(0.8);
  const rnd = (a, b) => a + (b - a) * r();
  const lean = rnd(-0.35, 0.35), turn = r() * 6.28, trunkTop = spec.leader ?? spec.column ?? spec.trunk + 0.5;
  const axis = y => V(Math.cos(turn) * lean * (y / trunkTop) ** 1.5 + 0.07 * Math.sin(y * 1.3), y, Math.sin(turn) * lean * (y / trunkTop) ** 1.5 + 0.07 * Math.cos(y * 1.1) - 0.07);
  const N = Math.max(5, Math.round(trunkTop / 1.1)), ys = Array.from({ length: N + 1 }, (_, i) => trunkTop * (i / N) ** 1.25);
  // the trunk: flared at the foot, buried a little so that slopes never show its end
  tube(wood, [V(0, -0.5, 0), ...ys.map(axis)], [spec.r * 1.7, ...ys.map(y => spec.r * (1 + 0.6 * Math.exp(-y * 3)) * (1 - (spec.leader || spec.column ? 0.82 : 0.25) * y / trunkTop))], spec.r > 0.3 ? 9 : 7, bark);

  const centre = spec.palm ? V(0, spec.trunk, 0) : spec.column ? V(0, spec.column * 0.55, 0) : V(0, spec.cy, 0);
  const topY = spec.palm ? spec.trunk + 1.5 : spec.column ? spec.column : spec.cy + spec.ry, botY = spec.palm ? spec.trunk - 1.5 : spec.column ? spec.trunk : spec.cy + spec.ry * Math.max(-1, spec.low) - 0.5;
  // light within the crown: dark low down and inside, bright at the top
  const tone = (p, deep) => (0.74 + 0.4 * Math.min(1, Math.max(0, (p.y - botY) / (topY - botY)))) * deep * rnd(0.93, 1.07);
  const n = V(0, 0, 0), c = new THREE.Color();
  const shadeNormal = (p, d) => n.copy(p).sub(centre).normalize().multiplyScalar(0.75).addScaledVector(d, 0.6).addScaledVector(UP, 0.2).normalize();
  function card(p, facing, size, tile, deep, spin = r() * 6.28, spike = false) {
    const a = V(facing.z, 0, -facing.x); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize();
    const b = facing.clone().cross(a).normalize(), ca = Math.cos(spin), sa = Math.sin(spin), right = a.clone().multiplyScalar(ca).addScaledVector(b, sa), up = b.multiplyScalar(ca).addScaledVector(a, -sa);
    const k = tone(p, deep);
    if (spike) c.copy(YELLOW).multiplyScalar(k); else c.setRGB(k, k, k); // a flower spike keeps its own colour
    const at = (u, v) => p.clone().addScaledVector(right, (u - 0.5) * size).addScaledVector(up, (v - 0.5) * size);
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const q = at(u, v); leaf.vert(q, shadeNormal(q, facing), ...uvOf(tile, u, v), c, spike ? 0 : 1); }
  }
  function clump(p, R, squash = 0.8) {
    if (!spec.thin) { // the dark leafy core: no sky through the middle of a dense crown
      const core = new THREE.IcosahedronGeometry(R * 0.74, 0).attributes.position, d = V(0, 0, 0);
      for (let i = 0; i < core.count; i++) {
        d.fromBufferAttribute(core, i); d.y *= squash; const q = p.clone().add(d), k = tone(q, 0.78);
        leaf.vert(q, shadeNormal(q, d.normalize()), ...uvOf(FILL, [0, 1, 0.5][i % 3], i % 3 === 2 ? 1 : 0), c.setRGB(k, k, k), 1);
      }
    }
    const fill = spec.fill;
    for (let i = 0; i < fill; i++) { // sprays all round it, evenly spread, a few loose ones further out
      const y = 1 - 2 * (i + 0.5) / fill, a = i * 2.39996 + r() * 0.7, h = Math.sqrt(1 - y * y), d = V(Math.cos(a) * h, y, Math.sin(a) * h);
      const q = p.clone().add(V(d.x * R, d.y * R * squash, d.z * R).multiplyScalar(rnd(0.62, 0.98)));
      const f = d.clone().add(V(rnd(-0.6, 0.6), rnd(-0.3, 0.6), rnd(-0.6, 0.6))).normalize();
      const hang = spec.leaf === HANG; if (hang) { f.y *= 0.25; f.normalize(); }
      const spike = !!spec.sprigs && d.y > 0 && r() < spec.sprigs * 2; // on the upper side only
      card(q, f, spec.card * rnd(0.8, 1.2) * (spike ? 0.5 : 1), spike ? FLOWER : spec.leaf, i % 5 === 4 ? 0.85 : 1, hang ? rnd(-0.35, 0.35) : undefined, spike);
    }
  }

  if (spec.palm) {
    const top = axis(trunkTop);
    for (let i = 0; i < 26; i++) { // fronds: from upright in the middle to hanging at the edge
      const a = i * 2.39996, e = 1.25 - 1.75 * (i / 25), L = spec.rx * rnd(0.95, 1.15), dir = V(Math.cos(a), 0, Math.sin(a)), side = V(-dir.z, 0, dir.x), pts = [];
      for (let k = 0; k <= 4; k++) { const t = k / 4; pts.push(top.clone().addScaledVector(dir, L * t * Math.cos(e) * (1 - 0.1 * t) + 0.05).addScaledVector(UP, L * (t * Math.sin(e) - 0.42 * t * t))); }
      const k0 = 0.75 + 0.35 * Math.max(0, Math.sin(e)); c.setRGB(k0, k0, k0);
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { // two blades folded up from the rib
        const w = 0.42, q = (j, o) => pts[j].clone().addScaledVector(side, s * o * w).addScaledVector(UP, o * 0.16);
        for (const [j, o] of [[k, 0], [k + 1, 0], [k + 1, 1], [k, 0], [k + 1, 1], [k, 1]]) { const p = q(j, o); leaf.vert(p, shadeNormal(p, UP), ...uvOf(FROND, j / 4, 0.5 + s * 0.5 * o), c, 1); }
      }
    }
    blobs.push([top.clone().add(V(0, 0.1, 0)), spec.rx * 0.78, 0.55]);
  } else if (spec.column) {
    for (let i = 0; i < spec.clumps; i++) {
      const t = i / (spec.clumps - 1), y = spec.trunk + 0.5 + t * (spec.column - spec.trunk - 0.6), w = spec.rx * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.8))) * (1 - 0.45 * t), a = i * 2.4;
      clump(axis(y).add(V(Math.cos(a) * w * 0.4, 0, Math.sin(a) * w * 0.4)), spec.clump * (1.05 - 0.45 * t), 1.15);
      if (i % 3 === 1) blobs.push([axis(y), spec.rx * (1.05 - 0.45 * t), 1.5]);
    }
  } else {
    // clumps over the crown's outline (a spiral), pushed in and out so that it is never a perfect ball
    const L = spec.limbs, lobes = Array.from({ length: 3 }, () => [r() * 6.28, rnd(0.06, 0.14)]), limbs = Array.from({ length: L }, () => []), spin = r() * 6.28;
    for (let i = 0; i < spec.clumps; i++) {
      const y = 0.96 - (0.96 - spec.low) * (i + 0.3) / spec.clumps, a = i * 2.39996 + spin, h = Math.sqrt(1 - y * y);
      const k = (1 + lobes.reduce((s, [p, w], j) => s + w * Math.sin((j + 2) * a + p), 0)) * rnd(0.9, 1.08);
      const p = V(Math.cos(a) * h * Math.max(0.4, spec.rx - spec.clump * 0.8) * k, spec.cy + y * Math.max(0.3, spec.ry - spec.clump * 0.6) * rnd(0.92, 1.05), Math.sin(a) * h * Math.max(0.4, spec.rx - spec.clump * 0.8) * k);
      const R = spec.clump * rnd(0.85, 1.15); clump(p, R);
      limbs[Math.floor((((a - spin) / 6.28318) % 1) * L) % L].push([p, R]);
    }
    for (const list of limbs) {
      if (!list.length) continue;
      const mid = list.reduce((s, [p]) => s.add(p), V(0, 0, 0)).divideScalar(list.length), out = Math.hypot(mid.x, mid.z);
      const from = axis(Math.min(trunkTop - 0.15, Math.max(spec.trunk * 0.85, mid.y - out * 1.1 - 0.6))), knee = from.clone().lerp(mid, 0.58), R0 = spec.r * (spec.leader ? 0.42 : 0.62);
      tube(wood, arch(from, knee, spec.low > -0.3 ? 0.35 : 0.12, 3), [R0, R0 * 0.85, R0 * 0.7, R0 * 0.55], 6, bark);
      for (const [p] of list) tube(wood, arch(knee, p, 0.15, 2), [R0 * 0.5, R0 * 0.32, 0.02], 4, dark);
      blobs.push([mid, Math.max(...list.map(([p, R]) => Math.min(p.distanceTo(mid), spec.rx * 0.45) + R * 0.75)), Math.min(1, spec.ry / spec.rx + 0.15)]);
    }
    for (let i = 0; i < (spec.roots || 0); i++) { // a banyan lets roots down from its limbs
      const a = i * 2.4 + 0.6, d = spec.rx * rnd(0.22, 0.62), x = Math.cos(a) * d, z = Math.sin(a) * d, w = rnd(0.03, 0.1);
      tube(wood, [V(x, -0.3, z), V(x + rnd(-0.15, 0.15), 2.2, z + rnd(-0.15, 0.15)), V(x * 0.95, spec.cy - 0.6, z * 0.95)], [w * 1.4, w, w], 5, dark);
    }
  }

  // what casts the shadow: a few plain blobs and the trunk (shadows.js cuts holes in the crown, aTint 1)
  const solid = new Mesh3(), zero = new THREE.Color(1, 1, 1);
  tube(solid, [V(0, -0.5, 0), axis(Math.min(trunkTop, centre.y))], [spec.r * 1.2, spec.r * 0.8], 4, zero);
  for (const [p, R, squash] of blobs) { const g = new THREE.IcosahedronGeometry(R, 0).attributes.position; for (let i = 0; i < g.count; i++) solid.vert(V(g.getX(i), g.getY(i) * squash, g.getZ(i)).add(p), UP, 0, 0, zero, 1); }
  const L = leaf.geometry(), pos = L.attributes.position; let R = 0.5, H = 1;
  for (let i = 0; i < pos.count; i++) { R = Math.max(R, Math.hypot(pos.getX(i), pos.getZ(i))); H = Math.max(H, pos.getY(i)); }
  return { name: spec.name, spec, bark: wood.geometry(), leaf: L, solid: solid.geometry(), R, H, trunkR: spec.r };
}

let grown = null;
/** Every kind, grown once. */
export const allTrees = () => (grown ??= KINDS.map((k, i) => growTree(k, i + 1)));

// ---- textures, drawn in code: light and shade only; the colour comes from the tree
function dataTexture(ctx, w, h, repeat) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data, out = new Uint8Array(d.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // rows bottom up; clear pixels take a middle grey, so that edges do not darken
    const s = (y * w + x) * 4, t = ((h - 1 - y) * w + x) * 4, a = d[s + 3];
    for (let k = 0; k < 3; k++) out[t + k] = a ? d[s + k] : 200;
    out[t + 3] = a;
  }
  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
export function leafAtlas(S = 256) {
  const c = document.createElement('canvas'); c.width = S * 4; c.height = S * 2;
  const g = c.getContext('2d', { willReadFrequently: true }), r = rng(5), rnd = (a, b) => a + (b - a) * r();
  const grey = v => `rgb(${v},${v},${v})`;
  // one leaf from (x, y) along angle a: length l, half-width w (in tiles)
  const blade = (x, y, a, l, w, v = rnd(165, 250)) => {
    g.save(); g.translate(x * S, y * S); g.rotate(a); g.fillStyle = grey(v); g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(l * S * 0.4, -w * S * 2, l * S, 0); g.quadraticCurveTo(l * S * 0.4, w * S * 2, 0, 0); g.fill();
    g.strokeStyle = grey(v * 0.8); g.lineWidth = Math.max(0.7, S / 300); g.beginPath(); g.moveTo(0, 0); g.lineTo(l * S * 0.85, 0); g.stroke(); g.restore();
  };
  const tile = (n, draw) => { g.save(); g.beginPath(); g.rect((n % 4) * S, Math.floor(n / 4) * S, S, S); g.clip(); g.translate((n % 4) * S, Math.floor(n / 4) * S); draw(); g.restore(); };
  // a compound leaf: a stalk with leaflets on both sides
  const pinnate = (x, y, a, l, leaflet, w, step) => {
    for (let t = 0.12; t <= 1; t += step) { const px = x + Math.cos(a) * l * t, py = y + Math.sin(a) * l * t, k = leaflet * (1 - 0.45 * Math.abs(t - 0.45)); for (const s of [-1, 1]) blade(px, py, a + s * rnd(0.85, 1.15), k, w); }
    blade(x + Math.cos(a) * l * 0.95, y + Math.sin(a) * l * 0.95, a, leaflet, w);
  };
  tile(FINE, () => { for (let i = 0; i < 15; i++) { const a = i * 2.4 + r(), d = rnd(0.0, 0.16); pinnate(0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, a + rnd(-0.4, 0.4), rnd(0.2, 0.31), 0.115, 0.02, 0.14); } });
  tile(BROAD, () => { for (let i = 0; i < 34; i++) { const a = i * 2.4, d = 0.3 * Math.sqrt(1 - i / 34); blade(0.5 + Math.cos(a) * d * 0.8, 0.5 + Math.sin(a) * d * 0.8, a + rnd(-0.8, 0.8), rnd(0.15, 0.22), rnd(0.036, 0.048)); } });
  tile(HANG, () => { for (let i = 0; i < 46; i++) blade(rnd(0.15, 0.85), rnd(0.03, 0.62), Math.PI / 2 + rnd(-0.45, 0.45), rnd(0.2, 0.34), rnd(0.014, 0.022)); });
  tile(FEATHER, () => { for (let i = 0; i < 13; i++) { const a = i * 2.4 + r() * 0.5; pinnate(0.5 + Math.cos(a) * 0.05, 0.5 + Math.sin(a) * 0.05, a, rnd(0.3, 0.4), 0.075, 0.015, 0.075); } });
  tile(FLOWER, () => { for (let i = 0; i < 60; i++) { const a = i * 2.4, d = 0.42 * Math.sqrt(i / 60) * rnd(0.8, 1.05); for (let k = 0; k < 5; k++) blade(0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, k * 1.257 + a, 0.055, 0.018, rnd(200, 255)); } });
  tile(FROND, () => { g.fillStyle = grey(190); g.fillRect(0, S * 0.485, S * 0.97, S * 0.03); for (let t = 0.04; t < 0.98; t += 0.026) for (const s of [-1, 1]) blade(t, 0.5, s * rnd(0.75, 0.95), 0.55 * (1 - 0.75 * t * t) * Math.min(1, 0.4 + t * 3), 0.013); });
  tile(FILL, () => { g.fillStyle = grey(150); g.fillRect(0, 0, S, S); for (let i = 0; i < 260; i++) blade(rnd(-0.1, 1), rnd(-0.1, 1), r() * 6.28, rnd(0.09, 0.16), rnd(0.02, 0.035), rnd(140, 235)); });
  return dataTexture(g, c.width, c.height);
}
export function barkTexture(S = 128) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true }), r = rng(8);
  g.fillStyle = 'rgb(214,214,214)'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 170; i++) { // furrows and ridges, wrapping round the edges
    const x = r() * S, y = r() * S, l = S * (0.1 + 0.3 * r()), v = r() < 0.55 ? 140 + r() * 40 : 225 + r() * 30, j = (r() - 0.5) * S * 0.06;
    g.strokeStyle = `rgba(${v},${v},${v},0.75)`; g.lineWidth = 1 + r() * 2.4;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + j, y + oy + l / 2, x + ox, y + oy + l); g.stroke(); }
  }
  return dataTexture(g, S, S, true);
}
