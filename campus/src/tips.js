// tips.js: local tips and the pinned destination (UoH, first five minutes). People and discoveries suggest a next
// place to go; the player can pin it (F, or the button), and the game then shows it:
// - a tall light beam over the spot in the world, a marker and the route on the minimap and the campus map, and a
//   chip under the place name with the distance and which way it lies from where the player is looking;
// - at a bike stand, a nudge to take a bicycle;
// - on arrival (the place is discovered, or the player reaches the spot), the pin clears.
// Tips the player has heard stay in the discovery book (pinnable again from there). Heard tips and the pin are kept
// on this device. Every tip's text is in TIPS below; goals are computed from the map at load (main.js).
import * as THREE from 'three';

export const TIPS = {
  buffalo_lake: { label: 'Buffalo Lake', place: 'buffalo_lake', from: 'Divya',
    text: 'Buffalo Lake is lovely in the evening. It is a fair way, so take a cycle from the stand.' },
  cliff: { label: 'Buffalo Lake Cliff', from: 'Discovery book',
    text: 'Campus climbers call the rock face on the south shore the Buffalo Lake Cliff. Boulder steps up its back lead to a lookout.' },
  admin: { label: 'Administration Building', place: 'administration_building', from: 'Security',
    text: 'First time here? The Administration Building is just up this road.' },
  megalithic: { label: 'Megalithic Burial Site', place: 'megalithic_site', from: 'Discovery book',
    text: 'Older than anything else here: a protected burial site near the Main Gate, with a standing stone dated to about 2000 BC.' },
};
// what a discovery offers next: place key -> tip key
export const NEXT = { buffalo_lake: 'cliff', administration_building: 'megalithic' };

const STORE = 'uohstories.tips.v1';

export function loadTipState(storage = globalThis.localStorage) {
  try { const s = JSON.parse(storage?.getItem(STORE) || '{}'); return { heard: (s.heard || []).filter(k => TIPS[k]), pinned: TIPS[s.pinned] ? s.pinned : null }; } catch { return { heard: [], pinned: null }; }
}

/** The 8-way direction word for an angle from the player's view: 'ahead', 'ahead right', 'right', ... */
export function relativeDir(dx, dz, yaw) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; // camera forward and right (+x east, +z south)
  const a = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz); // 0 ahead, + to the right
  return { angle: a, word: ['behind', 'behind left', 'left', 'ahead left', 'ahead', 'ahead right', 'right', 'behind right'][(Math.round(a / (Math.PI / 4)) + 4 + 8) % 8] };
}

export function installTips({ goals, routeTo, getUI = () => null, storage = globalThis.localStorage }) {
  const state = loadTipState(storage);
  const save = () => { try { storage?.setItem(STORE, JSON.stringify(state)); } catch { /* private mode */ } };
  let offer = null, path = null, pathFrom = null;

  // the beam: a tall glowing column over the goal (drawn over the fog, so it reads from far off) and a ring on the ground
  const group = new THREE.Group(); group.name = 'tips:beacon'; group.visible = false;
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: 0.42, depthWrite: false, fog: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 70, 12, 1, true).translate(0, 35, 0), beamMat);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 32).rotateX(-Math.PI / 2).translate(0, 0.12, 0), ringMat);
  beam.renderOrder = ring.renderOrder = 3;
  group.add(beam, ring);

  const goalOf = k => goals[k] || null;
  const hear = k => { if (k && !state.heard.includes(k)) { state.heard.push(k); save(); getUI()?.refreshTips?.(); } };
  function pin(k) {
    if (!TIPS[k] || !goalOf(k)) return false;
    hear(k);
    state.pinned = k; path = null; save();
    getUI()?.refreshTips?.();
    getUI()?.note?.('Pinned', TIPS[k].label, 'Follow the light, the minimap or the signposts. M opens the map.');
    return true;
  }
  function unpin() { state.pinned = null; path = null; save(); getUI()?.refreshTips?.(); }

  /** Something is offering a tip now (a person nearby, a discovery card), or null. */
  function setOffer(k) {
    offer = k && TIPS[k] && goalOf(k) ? k : null;
    if (offer) hear(offer);
    return offer;
  }
  const pinOffer = () => (offer && offer !== state.pinned ? pin(offer) : false);

  let checkAt = 0;
  function update(t, player, camera, { found = new Set() } = {}) {
    const k = state.pinned, g = goalOf(k);
    group.visible = !!g;
    if (!g) { getUI()?.pinChip?.(null); return; }
    const p = player.pos, dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz);
    group.position.set(g.x, g.y ?? 0, g.z);
    beamMat.opacity = Math.min(0.42, Math.max(0, (d - 15) / 60) * 0.42); ring.visible = d < 120;
    ring.scale.setScalar(1 + 0.12 * Math.sin(t / 300));
    // arrived: the place is in the book, or the player is at the spot
    if ((TIPS[k].place && found.has(TIPS[k].place)) || d < 8) { unpin(); return; }
    getUI()?.pinChip?.({ label: TIPS[k].label, d, dir: relativeDir(dx, dz, player.state.camYaw) });
    // the route, recomputed when the player strays from it
    if (t - checkAt > 1000) {
      checkAt = t;
      const off = pathFrom ? Math.hypot(p.x - pathFrom[0], p.z - pathFrom[1]) : Infinity;
      if (!path || off > 40) { path = routeTo(p.x, p.z, g.x, g.z); pathFrom = [p.x, p.z]; }
    }
  }

  return {
    group, update, pin, unpin, setOffer, pinOffer, state, TIPS,
    get label() { return state.pinned ? TIPS[state.pinned].label : null; },
    get pinned() { return state.pinned; }, get offer() { return offer; },
    get goal() { return goalOf(state.pinned); }, get path() { return state.pinned ? path : null; },
    heard: () => state.heard.filter(k => goalOf(k)),
  };
}
