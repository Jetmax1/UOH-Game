// npcs.js: people at the campus's busy spots (UoH). First batch: the two canteens (Sukoon / Gops, UGC-NRC) and the
// IGM Library steps.
//
// - Everyone is made up: common first names, no real people. They sit round plastic tables with chai, order at the
//   counter, chat standing up, sit on benches by the library, and one walks up and down. Walk up close and the
//   nearest one says a line (ui.say): small talk and gentle hints about the game, nothing about real people,
//   politics or sensitive places.
// - The same CC0 Quaternius characters as the player (person.js's clothes shader), male and female bodies, five
//   hairstyles, each person in their own colours. Their animations come from a separate small file (npc-anims.glb),
//   and nothing loads until the player first comes within LOAD metres of a spot.
// - Each spot is built in front of its building: from the nearest road or path toward the building, stopped short of
//   it, on open ground. A spot is drawn and animated only within palette.npcFar of the camera (each person is two or
//   three skinned meshes, so a spot is ten to fifteen draw calls).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { personMaterial, paintRegions } from './person.js';
import { toPts, inside, closest } from './geom.js';

const BASE = 'models/character/', LOAD = 220, TALK = 4.5;
const SHIRTS = ['#8e2f3a', '#d4a03a', '#2f7d78', '#eeeae0', '#2f4f7a', '#6b7a3a', '#c0573f', '#5a4a7a', '#e0b8c8'];
const TROUSERS = ['#2f3f5c', '#22252b', '#b9a27a', '#e9e4d8', '#3b4a63'];
const SHOES = ['#efe9df', '#3a2f28', '#6b4a34'];
const HAIR_COL = ['#1f1610', '#2a1d16', '#3a2a1e', '#151515'];

// who is where, per kind of spot, in the spot's frame: u metres out from the building toward the path, v along it;
// pose: sit / sitTalk / stand / talk / order / walk; face: [u, v] to look at
const LAYOUTS = {
  canteen: {
    tables: [[1.2, -2.4], [1.8, 2.6]],
    counter: [-1.25, 0.2],
    people: [
      { name: 'Anjali', f: 1, at: [1.2, -3.25], face: [1.2, -2.4], pose: 'sitTalk', say: 'Exams start Monday. I am living on chai till then.' },
      { name: 'Rahul', at: [1.2, -1.55], face: [1.2, -2.4], pose: 'sit', say: 'Sit, sit. There is always room for one more.' },
      { name: 'Priya', f: 1, at: [2.05, -2.4], face: [1.2, -2.4], pose: 'sitTalk', say: 'Have you found Mushroom Rock yet? It is out in the forest to the south-east.' },
      { name: 'Arjun', at: [1.8, 3.45], face: [1.8, 2.6], pose: 'sitTalk', say: 'Peacocks were all over the road this morning.' },
      { name: 'Sneha', f: 1, at: [2.65, 2.6], face: [1.8, 2.6], pose: 'sit', say: 'The Maggi here is worth the wait.' },
      { name: 'Kiran', at: [-0.6, 0.2], face: [-2, 0.2], pose: 'order', say: 'Two chai and one Maggi, please.' },
      { name: 'Meera', f: 1, at: [3.6, 0.4], face: [2.6, 2.2], pose: 'talk', say: 'Are you coming to the amphitheatre later?' },
    ],
  },
  library: {
    benches: [[2.2, -4.5], [2.2, 4.5]],
    people: [
      { name: 'Vikram', at: [2.2, -5.1], face: [4, -5.1], pose: 'sit', say: 'Been here since morning. One more chapter.' },
      { name: 'Fatima', f: 1, at: [2.2, -3.9], face: [4, -3.9], pose: 'sitTalk', say: 'Press B and you will see every place you have found.' },
      { name: 'Joseph', at: [2.2, 4.5], face: [4, 4.5], pose: 'sit', say: 'Shh, people are studying inside.' },
      { name: 'Divya', f: 1, at: [4.4, 0.2], face: [4.4, 1.4], pose: 'talk', tip: 'buffalo_lake', say: 'Buffalo Lake is lovely in the evening. Take a cycle, it is a long walk.' },
      { name: 'Sameer', at: [4.4, 1.4], face: [4.4, 0.2], pose: 'talk', say: 'I am saving the IGM steps for the exam week crowd.' },
      { name: 'Lakshmi', f: 1, at: [1.5, -8], to: [1.5, 9], pose: 'walk', say: 'Late for class again!' },
    ],
  },
  // the North Gate (Main Gate): a guard post on the verge just inside the gate. Frame: u away from the road, v along
  // it into the campus, from the road's edge
  gate: {
    booth: [1.8, 5],
    chairs: true,
    people: [
      { name: 'Security', outfit: { shirt: '#2f4170', trousers: '#262a33', shoes: '#1d1a17' }, at: [0.4, 2.6], face: [-3, 2.6], pose: 'stand', tip: 'admin', say: 'Welcome to campus! Press M for the map if you lose your way.' },
      { name: 'Security', outfit: { shirt: '#2f4170', trousers: '#262a33', shoes: '#1d1a17' }, at: [1.6, 8], face: [-3, 8], pose: 'sit', say: 'Walking or cycling? There is a bike stand just inside the gate.' },
    ],
  },
  // the Lecture Hall Complex (Zakir Hussain): a crowd outside, as if a lecture has just ended
  lhc: {
    benches: [[2.6, -6.5]],
    people: [
      { name: 'Aditya', at: [2.0, -1.2], face: [2.9, -0.4], pose: 'talk', say: 'That class ran twenty minutes over.' },
      { name: 'Nikhil', at: [2.9, -0.4], face: [2.0, -1.2], pose: 'talk', say: 'Canteen or library? Canteen, obviously.' },
      { name: 'Ayesha', f: 1, at: [3.0, -1.6], face: [2.3, -0.6], pose: 'stand', say: 'Who has notes from this morning?' },
      { name: 'Pooja', f: 1, at: [3.4, 3.0], face: [2.5, 3.6], pose: 'talk', say: 'Have you seen the amphitheatre? You can climb right to the top.' },
      { name: 'Rohan', at: [2.5, 3.6], face: [3.4, 3.0], pose: 'talk', say: 'My next class is across campus. I am taking a cycle.' },
      { name: 'Harini', f: 1, at: [2.6, -7.1], face: [4.5, -7.1], pose: 'sitTalk', say: 'Ten minutes break. Then two more lectures.' },
      { name: 'Professor', outfit: { shirt: '#e8e4da', trousers: '#4a4a52', shoes: '#3a2f28' }, at: [1.2, -9], to: [1.2, 9], pose: 'walk', say: 'Good afternoon. Do not be late for the next one.' },
    ],
  },
};
export const SPOTS = [
  { place: 'sukoon_canteen', kind: 'canteen' },
  { place: 'ugc_nrc_canteen', kind: 'canteen' },
  { place: 'igm_library', kind: 'library', toward: [0, -1] }, // on the lawn in front of the entrance (north)
  { marker: 'main_gate', kind: 'gate', place: 'main_gate' },
  { place: 'lecture_hall_complex', kind: 'lhc' },
];

/** Is (x, z) on the ground one of the groups uses? */
export const frameAt = (frames, x, z) => frames.some(s => { const dx = x - s.x, dz = z - s.z, a = dx * s.u[0] + dz * s.u[1], b = dx * s.v[0] + dz * s.v[1]; return a > -1.5 && a < 6 && b > -10 && b < 10; });

/** Where each spot stands: { place, kind, x, z, u: [ux, uz] (out from the building), v: [vx, vz] }. */
export function spotFrames(data, { blocked = () => false } = {}) {
  const paths = data.paths.map(p => toPts(p.p));
  return SPOTS.map(s => {
    if (s.marker) { // a gate: on the right-hand verge just inside, off the road
      const m = data.markers?.[s.marker];
      if (!m) return null;
      const f = [-Math.sin(m.yaw), -Math.cos(m.yaw)], r = [-f[1], f[0]];
      let w = 8, bd = Infinity; // the road's width at the gate
      for (const p of data.paths) if (p.k === 'road') { const pts = toPts(p.p); for (let i = 1; i < pts.length; i++) { const c = closest(m.x, m.z, ...pts[i - 1], ...pts[i]); if (c[2] < bd) { bd = c[2]; w = p.w; } } }
      // the first verge spot (right side first, then left; a little further in each time) where the post, its guards
      // and their chair are all on clear ground
      for (const along of [6, 10, 14, 18]) for (const side of [1, -1]) for (let o = w / 2 + 2; o < w / 2 + 12; o += 1) {
        const u = [r[0] * side, r[1] * side], x = m.x + u[0] * o + f[0] * along, z = m.z + u[1] * o + f[1] * along;
        const pts = [[0, 0], [0.4, 2.6], [1.8, 5], [3, 5], [1.6, 8], [0, 9]].map(([a, b]) => [x + u[0] * a + f[0] * b, z + u[1] * a + f[1] * b]);
        // v must stay "into the campus" and u "away from the road", so the left side mirrors v's partner
        if (pts.every(([px, pz]) => !blocked(px, pz))) return { ...s, x, z, u, v: f };
      }
      return null;
    }
    const p = data.places.find(q => q.key === s.place);
    if (!p || !p.ring) return null;
    const ring = toPts(p.ring);
    // toward the nearest road or path from the building's centre (or the side given: a library's entrance)
    let best = null;
    for (const pts of paths) for (let i = 1; i < pts.length; i++) { const c = closest(p.x, p.z, ...pts[i - 1], ...pts[i]); if (!best || c[2] < best[2]) best = c; }
    const dx = s.toward ? s.toward[0] * 100 : best[0] - p.x, dz = s.toward ? s.toward[1] * 100 : best[1] - p.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    // from the building's edge that way (for a given side, the middle of its furthest part: the entrance block), out
    // until the whole layout's ground is clear
    let ox = p.x, oz = p.z, d = 0;
    if (s.toward) {
      const tip = ring.reduce((b, q) => (q[0] * ux + q[1] * uz > b[0] * ux + b[1] * uz ? q : b)), at = ring.filter(q => (tip[0] - q[0]) * ux + (tip[1] - q[1]) * uz < 1.5);
      ox = at.reduce((n, q) => n + q[0], 0) / at.length; oz = at.reduce((n, q) => n + q[1], 0) / at.length;
    } else while (d < L && inside([ring], p.x + ux * d, p.z + uz * d)) d += 0.5;
    const ok = (x, z) => !inside([ring], x, z) && !blocked(x, z);
    const v = [-uz, ux];
    for (let out = 1.5; out < 12; out += 0.5) {
      const x = ox + ux * (d + out), z = oz + uz * (d + out);
      const corners = [[-1, -6], [-1, 6], [5, -6], [5, 6], [2, 0], [5, 0]].map(([a, b]) => [x + ux * a + v[0] * b, z + uz * a + v[1] * b]);
      if (corners.every(c => ok(...c))) return { ...s, x, z, u: [ux, uz], v };
    }
    // that side is cramped: try the other sides of the building, longest walls first, from the middle of each
    const edges = ring.map((q, i) => { const n = ring[(i + 1) % ring.length], L2 = Math.hypot(n[0] - q[0], n[1] - q[1]); return { q, n, L: L2 }; }).filter(e => e.L > 8).sort((a, b) => b.L - a.L);
    for (const e of edges) {
      const tx = (e.n[0] - e.q[0]) / e.L, tz = (e.n[1] - e.q[1]) / e.L, mx = (e.q[0] + e.n[0]) / 2, mz = (e.q[1] + e.n[1]) / 2;
      let nu = [tz, -tx]; if (inside([ring], mx + nu[0], mz + nu[1])) nu = [-tz, tx]; // out of the building
      const nv = [-nu[1], nu[0]];
      for (let out = 1.5; out < 10; out += 0.5) {
        const x = mx + nu[0] * out, z = mz + nu[1] * out;
        const corners = [[-1, -6], [-1, 6], [5, -6], [5, 6], [2, 0], [5, 0]].map(([a, b]) => [x + nu[0] * a + nv[0] * b, z + nu[1] * a + nv[1] * b]);
        if (corners.every(c => ok(...c))) return { ...s, x, z, u: nu, v: nv };
      }
    }
    return null; // nowhere clear: better no crowd than one standing in the road
  }).filter(Boolean);
}

// plastic chairs and tables, benches, chai glasses: one merged prop mesh per spot
function props(layout, frame, heightAt) {
  const parts = [], W = (a, b) => [frame.x + frame.u[0] * a + frame.v[0] * b, frame.z + frame.u[1] * a + frame.v[1] * b];
  const put = (g, col, [a, b], dy = 0) => { const [x, z] = W(a, b); g.translate(x, heightAt(x, z) + dy, z); g.deleteAttribute('uv'); parts.push(paint(g.index ? g.toNonIndexed() : g, col)); };
  for (const t of layout.tables || []) {
    put(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16), '#e8e4da', t, 0.72);
    put(new THREE.CylinderGeometry(0.05, 0.07, 0.72, 8).translate(0, 0.36, 0), '#d8d3c8', t);
    for (const [da, db] of [[0.12, 0.08], [-0.1, 0.15], [0.05, -0.14]]) put(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 8).translate(0, 0.045, 0), '#d9b26a', [t[0] + da, t[1] + db], 0.74); // chai
  }
  for (const p of layout.people) if (p.pose === 'sit' || p.pose === 'sitTalk') {
    if (layout.benches && !layout.chairs) continue;
    const dx = (p.face[0] - p.at[0]) * frame.u[0] + (p.face[1] - p.at[1]) * frame.v[0], dz = (p.face[0] - p.at[0]) * frame.u[1] + (p.face[1] - p.at[1]) * frame.v[1];
    const a = Math.atan2(-dx, -dz); // the chair faces the table (its back is on local +z)
    const seat = new THREE.BoxGeometry(0.44, 0.05, 0.44).translate(0, 0.45, 0), back = new THREE.BoxGeometry(0.44, 0.42, 0.04).translate(0, 0.68, 0.22);
    for (const g of [seat, back]) { g.rotateY(a); put(g, '#c9472f', p.at); }
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const leg = new THREE.CylinderGeometry(0.018, 0.018, 0.45, 5).translate(lx, 0.225, lz).rotateY(a); put(leg, '#b03e29', p.at); }
  }
  if (layout.counter) { // a serving counter in front of the wall, with a steel top and a few glasses
    const along = Math.atan2(frame.v[0], frame.v[1]);
    const box = (w, h, d, y, col, dv = 0) => put(new THREE.BoxGeometry(d, h, w).translate(0, y + h / 2, 0).rotateY(along), col, [layout.counter[0], layout.counter[1] + dv]);
    box(2.4, 1.0, 0.55, 0, '#c4a678'); box(2.5, 0.05, 0.62, 1.0, '#cfd3d6');
    for (const dv of [-0.6, -0.4, 0.5]) put(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 8).translate(0, 0.045, 0), '#d9b26a', [layout.counter[0], layout.counter[1] + dv], 1.05);
  }
  if (layout.booth) { // a guard post: a small cabin with a window toward the road, a flat roof
    const along = Math.atan2(frame.v[0], frame.v[1]), [a, b] = layout.booth;
    const box = (w, h, d, y, col, du = 0, dv = 0) => put(new THREE.BoxGeometry(d, h, w).translate(0, y + h / 2, 0).rotateY(along), col, [a + du, b + dv]);
    box(2.2, 2.4, 2.0, 0, '#e3d8c2'); box(2.6, 0.15, 2.4, 2.4, '#8d8a84');
    box(1.4, 0.9, 0.05, 1.1, '#3e4852', -1.02);           // window to the road
    box(0.9, 2.0, 0.05, 0, '#6b4a34', 0, -1.11);            // door
    box(2.24, 0.5, 2.04, 0, '#c9b48a');                    // plinth band
  }
  for (const b of layout.benches || []) {
    const [x, z] = W(...b), along = Math.atan2(frame.v[0], frame.v[1]);
    for (const g of [new THREE.BoxGeometry(0.45, 0.08, 2.2).translate(0, 0.45, 0), new THREE.BoxGeometry(0.4, 0.45, 0.12).translate(0, 0.225, -0.9), new THREE.BoxGeometry(0.4, 0.45, 0.12).translate(0, 0.225, 0.9)]) {
      g.rotateY(along).translate(x, heightAt(x, z), z); g.deleteAttribute('uv'); parts.push(paint(g.toNonIndexed(), '#a9a39a'));
    }
  }
  return parts;
}

// onSay(person | null): who is talking to the player now (main.js adds their tip); without it, ui.say shows the line
export function installNpcs({ data, heightAt, blocked, ui = null, quality = 'high', onSay = null }) {
  const group = new THREE.Group(); group.name = 'npcs';
  const frames = spotFrames(data, { blocked });
  const far = palette.npcFar ?? (quality === 'low' ? 60 : 90);
  const propMat = solidMaterial({ far });
  const spots = frames.map(f => {
    const layout = LAYOUTS[f.kind], g = new THREE.Group(); g.name = `npcs:${f.place}`;
    const parts = props(layout, f, heightAt);
    group.add(g);
    return { ...f, layout, group: g, parts, people: [], built: false };
  });
  let assets = null, loading = null, saying = null;

  async function load() {
    const loader = new GLTFLoader(), get = n => loader.loadAsync(BASE + n);
    const [male, female, anims, ...hair] = await Promise.all([get('Superhero_Male_FullBody.gltf'), get('Superhero_Female_FullBody.gltf'), get('npc-anims.glb'),
      ...['Hair_SimpleParted', 'Hair_Buzzed', 'Hair_Beard', 'Hair_Long', 'Hair_Buns'].map(h => get(h + '.gltf'))]);
    for (const b of [male, female]) b.scene.traverse(o => { if (o.isSkinnedMesh && o.material.name.includes('Superhero')) paintRegions(o); });
    const [parted, buzzed, beard, long, buns] = hair;
    assets = { male, female, clips: anims.animations, hair: { m: [[parted], [buzzed], [buzzed, beard], [parted, beard]], f: [[long], [buns], [long]] } };
  }

  // one person: a cloned skinned body in their own clothes, hair bound to its bones, a mixer with their pose
  function makePerson(p, i, frame) {
    const body = p.f ? assets.female : assets.male, model = cloneSkinned(body.scene);
    model.rotation.y = Math.PI; model.scale.set(...(p.f ? [0.86, 0.92, 0.86] : [0.9, 0.96, 0.9]));
    const outfit = p.outfit || { shirt: SHIRTS[(i * 3 + frame.x | 0) % SHIRTS.length], trousers: TROUSERS[(i * 5 + 1) % TROUSERS.length], shoes: SHOES[i % SHOES.length] };
    const hairCol = HAIR_COL[i % HAIR_COL.length];
    let skinned = null;
    model.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const isBody = o.material.name.includes('Superhero'), isHair = o.material.name.includes('Hair');
      if (!o.geometry.attributes.aRegion) o.geometry.setAttribute('aRegion', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count), 1));
      o.material = personMaterial(o.material.map, { clothes: isBody, alphaTest: isBody ? 0 : 0.4, tint: isHair ? hairCol : null, outfit });
      o.frustumCulled = false;
      if (isBody) skinned = o;
    });
    const bones = new Map(skinned.skeleton.bones.map(b => [b.name, b]));
    const styles = assets.hair[p.f ? 'f' : 'm'][i % assets.hair[p.f ? 'f' : 'm'].length];
    for (const h of styles) {
      const hs = cloneSkinned(h.scene), meshes = [];
      hs.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
      for (const o of meshes) {
        o.bind(new THREE.Skeleton(o.skeleton.bones.map(b => bones.get(b.name) || b), o.skeleton.boneInverses), o.bindMatrix);
        if (!o.geometry.attributes.aRegion) o.geometry.setAttribute('aRegion', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count), 1));
        o.material = personMaterial(o.material.map, { alphaTest: 0.4, tint: hairCol });
        o.frustumCulled = false; skinned.parent.add(o);
      }
    }
    const root = new THREE.Group(); root.add(model);
    const mixer = new THREE.AnimationMixer(model);
    const clip = n => assets.clips.find(c => c.name === n);
    const pick = { sit: 'Sitting_Idle_Loop', sitTalk: 'Sitting_Talking_Loop', stand: 'Idle_Loop', talk: 'Idle_Talking_Loop', order: 'Interact', walk: 'Walk_Loop' }[p.pose];
    const action = mixer.clipAction(clip(pick) || clip('Idle_Loop'));
    action.play(); action.time = (i * 1.7) % action.getClip().duration; // not all in step
    if (p.pose === 'order') action.setLoop(THREE.LoopPingPong);
    const W = (a, b) => [frame.x + frame.u[0] * a + frame.v[0] * b, frame.z + frame.u[1] * a + frame.v[1] * b];
    const place = (a, b, fa, fb) => {
      const [x, z] = W(a, b), [tx, tz] = W(fa, fb);
      root.position.set(x, heightAt(x, z) + (p.pose === 'sit' || p.pose === 'sitTalk' ? 0.0 : 0), z);
      root.rotation.y = Math.atan2(-(tx - x), -(tz - z)); // models face -z
    };
    place(p.at[0], p.at[1], p.face?.[0] ?? p.to[0], p.face?.[1] ?? p.to[1]);
    // the walker goes back and forth along its line
    let t = 0;
    const update = dt => {
      mixer.update(dt);
      if (p.pose !== 'walk') return;
      t += dt;
      const L = Math.hypot(p.to[0] - p.at[0], p.to[1] - p.at[1]), period = L / 1.35, s = (t % (2 * period)) / period, k = s < 1 ? s : 2 - s;
      const a = p.at[0] + (p.to[0] - p.at[0]) * k, b = p.at[1] + (p.to[1] - p.at[1]) * k, ahead = s < 1 ? p.to : p.at;
      place(a, b, ahead[0], ahead[1]);
    };
    return { root, update, p, get x() { return root.position.x; }, get z() { return root.position.z; } };
  }

  function build(spot) {
    spot.built = true;
    if (spot.parts.length) {
      const geo = mergeAll(spot.parts);
      if (geo) spot.group.add(new THREE.Mesh(geo, propMat));
    }
    // phones: at most four people a spot (each is a few skinned meshes and an animation to run)
    spot.layout.people.slice(0, quality === 'low' ? 4 : 99).forEach((p, i) => { const person = makePerson(p, i, spot); spot.people.push(person); spot.group.add(person.root); });
  }

  let clock = 0, tick = 0;
  function update(dt, px, pz, { playing = true, onFoot = true } = {}) {
    clock += dt; tick++;
    let near = null, nd = Infinity;
    for (const s of spots) {
      const d = Math.hypot(px - s.x, pz - s.z);
      if (!assets && !loading && d < LOAD) loading = load().catch(e => { console.warn('npcs not loaded', e); });
      if (assets && !s.built && d < LOAD) build(s);
      s.group.visible = s.built && d < far;
      if (!s.group.visible) continue;
      // animate each person every other frame (half of them on each), with twice the time step: they mostly sit and
      // chat, so it can't be seen, and it halves the cost
      for (const [k, person] of s.people.entries()) {
        if ((tick + k) % 2 === 0) person.update(dt * 2);
        const pd = Math.hypot(px - person.x, pz - person.z);
        if (pd < nd) { nd = pd; near = person; }
      }
    }
    // the nearest person says their line while the player stands close, on foot
    const who = playing && onFoot && near && nd < TALK ? near : null;
    if (who !== saying) { saying = who; if (onSay) onSay(who?.p || null); else ui?.say?.(who ? who.p.name : null, who ? who.p.say : ''); }
  }

  // the ground each group uses (u -1.5..6, v -10..10 in its frame): plants and rocks keep off it
  const clearAt = (x, z) => frameAt(spots, x, z);
  return { group, update, spots, clearAt, get ready() { return !!assets; }, load: () => loading || (loading = load()),
    stats: { spots: spots.length, people: spots.reduce((n, s) => n + s.layout.people.length, 0) } };
}

function mergeAll(parts) { return parts.length ? mergeGeometries(parts) : null; }
