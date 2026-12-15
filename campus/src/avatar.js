// avatar.js: the player's character and their bicycle (UoH: UOH Stories' own, low-poly, no external models).
//
// A small rig of groups, all sharing one vertex-coloured material:
//   root (the player's position and facing; the character faces -z)
//   ├─ bike                 shown while riding: frame, two wheels that roll, crank and pedals that turn
//   └─ body                 lifted onto the saddle while riding
//      ├─ legs [L, R]       hip pivot → thigh → knee pivot → shin + shoe   (rotation.x > 0 swings forward)
//      └─ torso (pelvis)    chest, neck, head (face, hair), backpack, arms [L, R] (shoulder pivots)
// pose() sets every joint from the player's state each frame: a walk cycle driven by the stride phase (so feet
// never slide), an airborne tuck, a quiet idle, and on the bike a forward lean with hands on the bars and two-bone
// IK keeping each foot on its pedal.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint } from './look.js';

const THIGH = 0.44, SHIN = 0.44, HIP = 0.92; // standing hip height above the soles
const WHEEL = 0.34;                            // wheel radius (m)

// bicycle layout in rig space (ground at y = 0, facing -z)
export const BIKE = { rear: [0, WHEEL, 0.52], front: [0, WHEEL, -0.53], bb: [0, 0.3, 0.06], crank: 0.17, seat: [0, 0.96, 0.24], bars: [0, 1.04, -0.42] };

const col = (k, fallback) => palette[k] || fallback;
const piece = (geo, hex) => { const g = paint(geo, hex); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const merged = (parts, material) => new THREE.Mesh(mergeGeometries(parts), material);

// a cylinder from point a to point b
function rod(a, b, r, hex) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const g = new THREE.CylinderGeometry(r, r, L, 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return piece(g, hex);
}

// UoH: exported so bikes.js can park bicycles (of other colours) in the world
export function buildBike(material, frameHex = null) {
  const frame = frameHex || col('bikeFrame', '#b8402f'), dark = '#2a2a2b', steel = '#a7a9ab';
  const { rear, front, bb, seat, bars } = BIKE;
  const head = [0, 0.86, -0.38], seatTop = [0, 0.84, 0.19];
  const bike = new THREE.Group();
  bike.add(merged([
    rod(bb, seatTop, 0.025, frame), rod(seatTop, head, 0.024, frame), rod(bb, head, 0.026, frame), // main triangle
    rod(bb, rear, 0.018, frame), rod(seatTop, rear, 0.016, frame),                                   // stays
    rod(head, front, 0.02, frame), rod(head, [0, bars[1], bars[2]], 0.02, steel),                   // fork, stem
    rod([-0.25, bars[1], bars[2] - 0.02], [0.25, bars[1], bars[2] - 0.02], 0.016, steel),             // handlebar
    rod([-0.25, bars[1], bars[2] - 0.02], [-0.33, bars[1], bars[2] - 0.02], 0.022, dark),             // grips
    rod([0.25, bars[1], bars[2] - 0.02], [0.33, bars[1], bars[2] - 0.02], 0.022, dark),
    rod(seatTop, [0, seat[1] - 0.04, seat[2] + 0.02], 0.015, steel),                                  // seat post
    piece(new THREE.BoxGeometry(0.16, 0.05, 0.27).translate(0, seat[1] - 0.02, seat[2] + 0.02), dark), // saddle
    piece(new THREE.BoxGeometry(0.1, 0.02, 0.5).translate(0, WHEEL + 0.37, rear[2] - 0.02), frame),   // rear mudguard
  ], material));
  const wheel = at => {
    const g = new THREE.Group();
    g.position.set(...at);
    g.add(merged([
      piece(new THREE.TorusGeometry(WHEEL - 0.02, 0.03, 6, 20).rotateY(Math.PI / 2), dark),
      piece(new THREE.TorusGeometry(WHEEL - 0.06, 0.008, 4, 20).rotateY(Math.PI / 2), steel),
      ...[0, 1, 2, 3].map(k => piece(new THREE.BoxGeometry(0.008, (WHEEL - 0.06) * 2, 0.008).rotateX(k * Math.PI / 4), steel)), // spokes
      piece(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 8).rotateZ(Math.PI / 2), steel),                                  // hub
    ], material));
    return g;
  };
  const wheels = [wheel(rear), wheel(front)];
  const crank = new THREE.Group();
  crank.position.set(...bb);
  crank.add(merged([
    piece(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 16).rotateZ(Math.PI / 2).translate(0.05, 0, 0), steel), // chainring
    piece(new THREE.BoxGeometry(0.02, 0.02, BIKE.crank).translate(0.1, 0, BIKE.crank / 2), dark),               // arms
    piece(new THREE.BoxGeometry(0.02, 0.02, BIKE.crank).translate(-0.1, 0, -BIKE.crank / 2), dark),
    piece(new THREE.BoxGeometry(0.1, 0.025, 0.06).translate(0.15, 0, BIKE.crank), dark),                         // pedals
    piece(new THREE.BoxGeometry(0.1, 0.025, 0.06).translate(-0.15, 0, -BIKE.crank), dark),
  ], material));
  bike.add(...wheels, crank);
  return { bike, wheels, crank };
}

// UoH: a motor scooter of our own design (not modelled on any brand): front leg shield, floorboard, seat over the
// rear body, small wheels, headlight and mirrors. Same layout conventions as the bicycle (ground y = 0, faces -z).
export const SCOOTER = { seat: [0, 0.8, 0.3], feet: [0.13, 0.3, -0.16], grips: [0.32, 1.06, -0.47], wheel: 0.24 };
export function buildScooter(material, bodyHex = null) {
  const body = bodyHex || col('scooter', '#c3c9cf'), dark = '#26272a', trim = '#8d9298', light = '#f3eedc', red = '#b3261e';
  const W = SCOOTER.wheel, box = (w, h, d, x, y, z, hex, rx = 0) => piece(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), hex);
  const scooter = new THREE.Group();
  scooter.add(merged([
    box(0.44, 0.36, 0.72, 0, 0.5, 0.4, body),                        // rear body under the seat
    box(0.38, 0.1, 0.66, 0, 0.73, 0.32, dark),                       // seat
    box(0.4, 0.1, 0.12, 0, 0.62, 0.79, body),                        // tail
    box(0.18, 0.06, 0.02, 0, 0.6, 0.86, red),                        // tail light
    box(0.36, 0.07, 0.46, 0, 0.27, -0.14, trim),                     // floorboard
    box(0.46, 0.72, 0.1, 0, 0.62, -0.45, body, -0.18),               // front leg shield
    box(0.3, 0.22, 0.2, 0, 0.28, -0.4, body),                        // lower front
    rod([0, 0.95, -0.47], [0, 1.08, -0.5], 0.035, trim),             // steering column
    rod([-SCOOTER.grips[0], SCOOTER.grips[1], SCOOTER.grips[2]], [SCOOTER.grips[0], SCOOTER.grips[1], SCOOTER.grips[2]], 0.02, trim), // handlebar
    rod([-0.36, 1.06, -0.47], [-0.26, 1.06, -0.47], 0.025, dark), rod([0.26, 1.06, -0.47], [0.36, 1.06, -0.47], 0.025, dark), // grips
    box(0.26, 0.14, 0.12, 0, 1.08, -0.55, body),                     // headset
    box(0.16, 0.1, 0.03, 0, 1.08, -0.62, light),                     // headlight
    rod([-0.2, 1.08, -0.48], [-0.26, 1.24, -0.46], 0.01, dark), rod([0.2, 1.08, -0.48], [0.26, 1.24, -0.46], 0.01, dark), // mirror stalks
    box(0.08, 0.05, 0.02, -0.27, 1.26, -0.46, dark), box(0.08, 0.05, 0.02, 0.27, 1.26, -0.46, dark),
    rod([0, 0.42, -0.5], [0, W, -0.62], 0.03, trim),                  // front fork
    box(0.14, 0.04, 0.34, 0, W + 0.24, -0.62, body),                  // front mudguard
  ], material));
  const wheel = z => {
    const g = new THREE.Group(); g.position.set(0, W, z);
    g.add(merged([
      piece(new THREE.TorusGeometry(W - 0.05, 0.055, 6, 18).rotateY(Math.PI / 2), dark),
      piece(new THREE.CylinderGeometry(W - 0.07, W - 0.07, 0.09, 12).rotateZ(Math.PI / 2), trim),
      piece(new THREE.BoxGeometry(0.095, 0.03, (W - 0.08) * 2), '#5d6166'),
    ], material));
    return g;
  };
  const wheels = [wheel(0.55), wheel(-0.62)];
  scooter.add(...wheels);
  return { scooter, wheels };
}

export function buildAvatar(material) {
  const skin = col('skin', '#a8714f'), hair = col('hair', '#1e1916'), shirt = col('shirt', '#2f7d78'),
    pants = col('trousers', '#36435c'), shoes = col('shoes', '#efe9df'), pack = col('pack', '#c99a3a'), dark = '#2a2422';
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);

  // legs: hip pivot → thigh, knee pivot → shin + shoe
  const legs = [-1, 1].map(side => {
    const hip = new THREE.Group(), knee = new THREE.Group();
    hip.position.set(side * 0.1, HIP, 0);
    hip.add(merged([piece(new THREE.CapsuleGeometry(0.085, THIGH - 0.12, 3, 8).translate(0, -THIGH / 2, 0), pants)], material));
    knee.position.set(0, -THIGH, 0);
    knee.add(merged([
      piece(new THREE.CapsuleGeometry(0.07, SHIN - 0.14, 3, 8).translate(0, -SHIN / 2 + 0.02, 0), pants),
      piece(new THREE.BoxGeometry(0.12, 0.08, 0.26).translate(0, -SHIN + 0.02, -0.05), shoes),
      piece(new THREE.BoxGeometry(0.125, 0.025, 0.27).translate(0, -SHIN - 0.025, -0.05), dark), // sole
    ], material));
    hip.add(knee);
    body.add(hip);
    return { hip, knee };
  });

  // torso: pivots at the pelvis, so leaning tips the chest, head and arms together
  const torso = new THREE.Group();
  torso.position.set(0, HIP, 0);
  const face = [
    piece(new THREE.SphereGeometry(0.018, 6, 4).translate(-0.045, 0.73, -0.105), dark), // eyes
    piece(new THREE.SphereGeometry(0.018, 6, 4).translate(0.045, 0.73, -0.105), dark),
    piece(new THREE.BoxGeometry(0.03, 0.05, 0.04).translate(0, 0.69, -0.12), skin),    // nose
    piece(new THREE.BoxGeometry(0.06, 0.012, 0.01).translate(0, 0.645, -0.112), '#6e3b2c'), // mouth
  ];
  torso.add(merged([
    piece(new THREE.CapsuleGeometry(0.15, 0.08, 3, 10).scale(1.15, 1, 0.8).translate(0, 0.04, 0), pants),            // hips
    piece(new THREE.CapsuleGeometry(0.17, 0.26, 4, 10).scale(1.15, 1, 0.72).translate(0, 0.32, 0), shirt),           // chest
    piece(new THREE.CylinderGeometry(0.21, 0.19, 0.05, 10).scale(1, 1, 0.7).translate(0, 0.53, 0), shirt),           // collar line
    piece(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 8).translate(0, 0.58, 0), skin),                             // neck
    piece(new THREE.SphereGeometry(0.125, 14, 10).scale(0.92, 1.08, 0.98).translate(0, 0.72, -0.005), skin),      // head
    piece(new THREE.SphereGeometry(0.133, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.95, 1.05, 1.02).translate(0, 0.74, 0.012), hair), // hair
    piece(new THREE.BoxGeometry(0.2, 0.1, 0.06).translate(0, 0.76, 0.1), hair),                                     // back of the hair
    piece(new THREE.SphereGeometry(0.025, 6, 4).scale(0.6, 1, 1).translate(-0.118, 0.71, 0), skin),               // ears
    piece(new THREE.SphereGeometry(0.025, 6, 4).scale(0.6, 1, 1).translate(0.118, 0.71, 0), skin),
    ...face,
    piece(new THREE.BoxGeometry(0.3, 0.36, 0.14).translate(0, 0.33, 0.19), pack),                                 // backpack
    piece(new THREE.BoxGeometry(0.24, 0.12, 0.04).translate(0, 0.22, 0.27), pack),                                // its pocket
    piece(new THREE.BoxGeometry(0.035, 0.3, 0.02).translate(-0.1, 0.38, -0.1), dark),                             // straps
    piece(new THREE.BoxGeometry(0.035, 0.3, 0.02).translate(0.1, 0.38, -0.1), dark),
  ], material));
  const arms = [-1, 1].map(side => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.235, 0.5, 0);
    sh.add(merged([
      piece(new THREE.CapsuleGeometry(0.07, 0.12, 3, 8).translate(0, -0.1, 0), shirt),  // sleeve
      piece(new THREE.CapsuleGeometry(0.052, 0.36, 3, 8).translate(0, -0.33, 0), skin), // arm
      piece(new THREE.SphereGeometry(0.058, 8, 6).translate(0, -0.56, 0), skin),        // hand
    ], material));
    sh.rotation.z = side * 0.08;
    torso.add(sh);
    return sh;
  });
  body.add(torso);

  const { bike, wheels, crank } = buildBike(material);
  bike.visible = false;
  root.add(bike);
  const sc = buildScooter(material); sc.scooter.visible = false; root.add(sc.scooter);

  // two-bone IK in the leg's own y/z plane: angles that put the sole at (dy, dz) from the hip pivot
  const reach = (leg, dy, dz) => {
    const d = Math.min(THIGH + SHIN - 1e-3, Math.max(0.1, Math.hypot(dy, dz)));
    const phi = Math.atan2(-dz, -dy);                                     // 0: straight down, > 0: forward
    const a = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
    const k = Math.acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN));
    leg.hip.rotation.x = phi + a;                                         // knee in front of the line
    leg.knee.rotation.x = -(Math.PI - k);
  };

  let roll = 0, pedal = 0;
  const pedalAt = side => { // where a pedal is now, in rig space (side -1: left, +1: right)
    const ang = pedal + (side > 0 ? 0 : Math.PI);
    return [BIKE.bb[1] - Math.sin(ang) * BIKE.crank, BIKE.bb[2] + Math.cos(ang) * BIKE.crank]; // matches crank.rotation.x
  };

  /** Sets every joint. s: { phase 0..1, speed 0..1 (of walking pace), ground, riding, moved (m this frame), t (s) } */
  function pose(s) {
    const onScooter = s.riding && s.vehicle === 'scooter';
    bike.visible = s.riding && !onScooter; sc.scooter.visible = onScooter;
    if (onScooter) { // seated, feet on the floorboard, hands on the bars
      for (const w of sc.wheels) w.rotation.x -= s.moved / SCOOTER.wheel;
      body.position.set(0, SCOOTER.seat[1] - HIP + 0.05, SCOOTER.seat[2]);
      torso.rotation.x = -0.12; torso.position.y = HIP;
      legs.forEach(leg => reach(leg, SCOOTER.feet[1] + 0.05 - SCOOTER.seat[1] - 0.05, SCOOTER.feet[2] - SCOOTER.seat[2]));
      arms.forEach(a => { a.rotation.x = 1.1; });
      return;
    }
    if (s.riding) {
      roll += s.moved / WHEEL; pedal -= s.moved / (WHEEL * 2.4); // gear ratio: the crank turns slower than the wheels
      for (const w of wheels) w.rotation.x = -roll;
      crank.rotation.x = pedal;
      body.position.set(0, BIKE.seat[1] - HIP + 0.02, BIKE.seat[2]);
      torso.rotation.x = -0.42; torso.position.y = HIP;
      legs.forEach((leg, i) => { const [py, pz] = pedalAt(i ? 1 : -1); reach(leg, py + 0.05 - BIKE.seat[1] - 0.02, pz - BIKE.seat[2]); });
      arms.forEach(a => { a.rotation.x = 1.05; });
      return;
    }
    body.position.set(0, 0, 0);
    const swing = Math.sin(s.phase * Math.PI * 2) * s.speed, run = Math.min(1, s.speed);
    if (!s.ground) { // airborne: knees up, arms out a little
      legs.forEach((leg, i) => { leg.hip.rotation.x = 0.55 - i * 0.25; leg.knee.rotation.x = -0.9; });
      arms.forEach((a, i) => { a.rotation.x = -0.3 + i * 0.6; });
      torso.rotation.x = -0.08; torso.position.y = HIP;
      return;
    }
    legs.forEach((leg, i) => {
      const sw = i ? swing : -swing, lift = Math.max(0, Math.sin(s.phase * Math.PI * 2 + (i ? Math.PI / 2 : -Math.PI / 2))) * run;
      leg.hip.rotation.x = sw * 0.5;
      leg.knee.rotation.x = -(0.05 + lift * 0.9);
    });
    arms.forEach((a, i) => { a.rotation.x = (i ? -swing : swing) * 0.55; });
    const breathe = Math.sin(s.t * 1.8) * 0.012 * (1 - run);
    torso.rotation.x = -0.06 * run;
    torso.position.y = HIP + Math.abs(swing) * 0.03 + breathe;
    body.position.y = -Math.abs(Math.sin(s.phase * Math.PI * 2)) * 0.02 * run; // the stride's dip
  }

  return { root, pose, bike, scooter: sc.scooter, parts: { legs, arms, torso, crank, wheels } }; // parts: for tests and tweaking
}
