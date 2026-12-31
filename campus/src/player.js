// player.js: a simple character and a third-person camera.
//
// - WASD / arrows to walk (relative to where the camera looks), Shift to sprint, Space to jump, E to ride. Click the canvas for
//   pointer lock, then the mouse turns the camera.
// - Collision is 2D against building footprints (cheap, exact enough), plus terrain height from heightAt(), so the
//   player walks on the same surface the GPU draws.
// - UoH: surfaceAt(x, z) adds standable surfaces over the terrain (granite boulders, rocks.js). A small ledge (STEP)
//   or a slope gentler than CLIMB is walked up; anything steeper blocks like a wall, so steep granite is climbed by
//   jumping onto it (the test is against the feet, so a jump clears what a step cannot).
// - The step phase advances by distance walked, not by time, so the feet never slide whatever the speed.
// - The camera sits over the shoulder at ~4.5 m and pulls in when a building or the ground is in the way (a short
//   march along the view ray against the same footprints), snapping in fast and easing back out.
// - UoH: touch (touch.js) drives the same player through setMove / setRun / jump / lookBy: an analog stick (its
//   push scales the walking speed) and drag-to-look. Pointer lock is only asked for by a mouse.
// - UoH: the character is avatar.js (a low-poly person with a walk cycle). E (or the phone's bike button) hops on
//   and off a bicycle: about twice walking pace, three times when sprinting, with a slower, leaning turn.
// Keep the distance-driven phase.
import * as THREE from 'three';
import { solidMaterial } from './look.js';
import { buildAvatar } from './avatar.js';
import { inside, closest } from './geom.js';

const R = 0.35, WALK = 4.2, SPRINT = 9, STRIDE = 1.5, DIST = 4.5, EYE = 1.55, STEP = 0.25, CLIMB = 0.8;
const RIDE = 8.5, RIDE_FAST = 13, RIDE_DIST = 5.6; // the bicycle: cruising and sprinting speed (m/s), camera distance
const SCOOT = 15, SCOOT_FAST = 22, SCOOT_DIST = 6.4; // UoH: the motor scooter (R or 🛵), about twice the bicycle

// UoH (lakes): deepAt(x, z) is how much deeper than wading depth the water is there (water.js, 0 where it is
// shallow or dry): the player can't walk deeper into it, but can always walk out.
export function createPlayer({ camera, dom, heightAt, buildings, surfaceAt = null, trunkAt = null, wallAt = null, deepAt = null, kerbAt = null }) {
  const groundAt = surfaceAt ? (x, z) => Math.max(heightAt(x, z), surfaceAt(x, z)) : heightAt;
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const st = { yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false, stick: [0, 0], run: false, paused: false, riding: false, vehicle: null, speed: 0, t: 0 };
  const keys = new Set();

  // character: avatar.js (a simple figure, and the bicycle they can ride) until person.js's model has loaded and
  // setAvatar() swaps it in
  const mat = solidMaterial({ shade: 'root' });
  let avatar = buildAvatar(mat);
  const rig = new THREE.Group(); rig.add(avatar.root);

  // ---- input
  const jump = () => { if (st.ground && !st.paused) { st.vy = st.riding ? 3.5 : 5; st.ground = false; } };
  // vehicles: null (on foot), 'bike' or 'scooter'. ride() toggles the bicycle, ride(true/false) sets it, ride('scooter')
  // toggles the scooter; switching straight from one to the other is allowed
  const ride = (on = st.vehicle !== 'bike') => {
    if (st.paused) return st.riding;
    const kind = on === 'scooter' ? (st.vehicle === 'scooter' ? null : 'scooter') : on ? 'bike' : null;
    st.vehicle = kind; st.riding = !!kind; st.speed = 0;
    return st.riding;
  };
  const lookBy = (dx, dy) => { st.camYaw -= dx; st.camPitch = Math.min(0.9, Math.max(-1.2, st.camPitch - dy)); };
  addEventListener('keydown', e => { keys.add(e.code); if (e.code === 'Space') jump(); if (e.code === 'KeyE' && !e.repeat) ride(); if (e.code === 'KeyR' && !e.repeat) ride('scooter'); });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  // pointer lock can be refused (embedded frames, some phones): keep playing with the keys instead of throwing
  dom.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; try { dom.requestPointerLock?.()?.catch?.(() => {}); } catch { /* refused */ } });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== dom) return;
    lookBy(e.movementX * 0.0025, e.movementY * 0.0025);
  });

  // ---- collision: push the circle out of nearby footprint edges (only below the roof)
  const near = (x, z) => { const s = new Set(); for (const [a, b] of [[R, R], [-R, R], [R, -R], [-R, -R]]) for (const r of buildings.grid.at(x + a, z + b)) s.add(r); return s; };
  function collide() {
    // UoH: tree trunks are circles: step out to their edge (checked at the four points round the player that can touch)
    if (trunkAt) for (const [a, b] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) {
      const t = trunkAt(pos.x + a, pos.z + b, R);
      if (!t) continue;
      const dx = pos.x - t[0], dz = pos.z - t[1], d = Math.hypot(dx, dz) || 1e-3, want = t[2] + R;
      if (d < want) { pos.x = t[0] + dx / d * want; pos.z = t[1] + dz / d * want; }
    }
    // UoH: the campus boundary wall: step back out of any panel the player overlaps (twice, for corners)
    if (wallAt) for (let k = 0; k < 2; k++) {
      const c = wallAt(pos.x, pos.z, R);
      if (!c) break;
      const dx = pos.x - c[0], dz = pos.z - c[1], d = Math.hypot(dx, dz) || 1e-3, want = R + 0.13;
      pos.x = c[0] + dx / d * want; pos.z = c[1] + dz / d * want;
    }
    for (const b of near(pos.x, pos.z)) {
      if (pos.y > b.top - 0.2 || pos.y + 1.8 < b.base - 2) continue;
      let best = null;
      for (const r of b.rings) for (let i = 0; i < r.length; i++) {
        const c = closest(pos.x, pos.z, ...r[i], ...r[(i + 1) % r.length]);
        if (!best || c[2] < best[2]) best = c;
      }
      if (!best) continue;
      const d = Math.sqrt(best[2]), into = inside(b.rings, pos.x, pos.z);
      if (!into && d >= R) continue;
      const nx = (pos.x - best[0]) / (d || 1), nz = (pos.z - best[1]) / (d || 1), s = into ? -1 : 1; // inside: out past the nearest edge
      pos.x = best[0] + nx * s * R; pos.z = best[1] + nz * s * R;
    }
  }
  const solid = (x, y, z) => y < groundAt(x, z) + 0.25 || (trunkAt && y < groundAt(x, z) + 3.2 && trunkAt(x, z, 0.25)) || [...buildings.grid.at(x, z)].some(b => y < b.top + 0.7 && y > b.base - 3 && inside(b.rings, x, z));

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  function update(dt) {
    dt = Math.min(dt, 0.05);
    fwd.set(-Math.sin(st.camYaw), 0, -Math.cos(st.camYaw)); right.set(-fwd.z, 0, fwd.x);
    move.set(0, 0, 0);
    if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(fwd);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(fwd);
    if (keys.has('KeyD')) move.add(right);
    if (keys.has('KeyA')) move.sub(right);
    // UoH: the arrow keys turn the camera (left and right), so the game plays from the keyboard alone
    if (!st.paused) st.camYaw += ((keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)) * 2.0 * dt;
    if (st.paused) move.set(0, 0, 0); // a menu or the title is open: gravity and the camera still run, input does not
    st.sprint = !st.paused && (keys.has('ShiftLeft') || keys.has('ShiftRight') || st.run);
    // the touch stick: x right, y forward, its length (0..1) scales the speed, so a light push walks slowly
    let push = 1;
    if (move.lengthSq() === 0 && !st.paused && (st.stick[0] || st.stick[1])) {
      move.addScaledVector(fwd, st.stick[1]).addScaledVector(right, st.stick[0]);
      push = Math.min(1, Math.hypot(st.stick[0], st.stick[1]));
    }
    const x0 = pos.x, z0 = pos.z;
    st.t += dt;
    if (st.riding) {
      // the bicycle: speed eases up and down, and it rolls where it faces, turning toward the input like a bike
      const sc = st.vehicle === 'scooter', target = move.lengthSq() > 0 ? (st.sprint ? (sc ? SCOOT_FAST : RIDE_FAST) : (sc ? SCOOT : RIDE) * push) : 0;
      st.speed += (target - st.speed) * Math.min(1, dt * (target > st.speed ? (sc ? 1.1 : 1.6) : 2.5));
      if (move.lengthSq() > 0) {
        const want = Math.atan2(-move.x, -move.z);
        st.yaw += Math.atan2(Math.sin(want - st.yaw), Math.cos(want - st.yaw)) * Math.min(1, dt * (sc ? 2.6 : 3.5));
      }
      pos.x += -Math.sin(st.yaw) * st.speed * dt; pos.z += -Math.cos(st.yaw) * st.speed * dt;
    } else if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar((st.sprint ? SPRINT : WALK * push) * dt);
      pos.add(move);
      const want = Math.atan2(-move.x, -move.z); // turn toward where it walks
      st.yaw += Math.atan2(Math.sin(want - st.yaw), Math.cos(want - st.yaw)) * Math.min(1, dt * 12);
    }
    collide();
    // too steep to walk onto (a rise of more than STEP + CLIMB x the distance moved): slide along it, keeping
    // whichever axis still fits, else stay put
    if (surfaceAt) {
      // (kerbAt: a road divider's kerb is a step, however fast one comes: a jump clears it, a bicycle goes round)
      const ok = (x, z) => { const g = groundAt(x, z); return g <= pos.y + STEP + (kerbAt?.(x, z) ? 0 : CLIMB * Math.hypot(x - x0, z - z0)); };
      if (!ok(pos.x, pos.z)) {
        if (ok(pos.x, z0)) pos.z = z0;
        else if (ok(x0, pos.z)) pos.x = x0;
        else { pos.x = x0; pos.z = z0; }
      }
    }
    const deeper = (x, z) => { const d = deepAt(x, z); return d > 0 && d > deepAt(x0, z0) + 1e-3; };
    if (deepAt && deeper(pos.x, pos.z)) { // slide along the water's edge, else stay put
      if (!deeper(pos.x, z0)) pos.z = z0;
      else if (!deeper(x0, pos.z)) pos.x = x0;
      else { pos.x = x0; pos.z = z0; }
      if (st.riding && Math.hypot(pos.x - x0, pos.z - z0) < 0.5 * st.speed * dt) st.speed *= 0.5;
    }
    const g = groundAt(pos.x, pos.z);
    st.vy -= 14 * dt; pos.y += st.vy * dt;
    if (pos.y <= g) { pos.y = g; st.vy = 0; st.ground = true; }
    else if (st.ground && pos.y - g < 0.4 && st.vy <= 0) pos.y = g; // stick to downhill slopes

    // step phase by distance: one full cycle per two strides
    const moved = Math.hypot(pos.x - x0, pos.z - z0);
    st.phase = (st.phase + moved / (STRIDE * (st.sprint ? 1.6 : 1) * 2)) % 1;
    if (st.riding && moved < 0.5 * st.speed * dt) st.speed = moved / dt; // ran into something: lose the speed
    rig.position.copy(pos);
    rig.rotation.y = st.yaw;
    avatar.pose({ phase: st.phase, speed: Math.min(1.4, moved / dt / WALK), ground: st.ground, riding: st.riding, vehicle: st.vehicle, moved, t: st.t, dt, mps: moved / dt });

    // camera: orbit the pivot, pull in when blocked
    const pivot = new THREE.Vector3(pos.x, pos.y + EYE, pos.z);
    const dir = new THREE.Vector3(Math.sin(st.camYaw) * Math.cos(st.camPitch), -Math.sin(st.camPitch), Math.cos(st.camYaw) * Math.cos(st.camPitch));
    const want = (st.vehicle === 'scooter' ? SCOOT_DIST : st.riding ? RIDE_DIST : DIST) * (st.sprint ? 1.12 : 1);
    let free = want;
    for (let t = 0.3; t <= want; t += 0.25) { const p = pivot.clone().addScaledVector(dir, t); if (solid(p.x, p.y, p.z)) { free = Math.max(0.3, t - 0.3); break; } }
    st.camDist = free < st.camDist ? free : st.camDist + (free - st.camDist) * Math.min(1, dt * 3);
    camera.position.copy(pivot).addScaledVector(dir, st.camDist);
    rig.visible = st.camDist > 1.2; // pressed against a wall: don't fill the screen with the back of the character
    camera.lookAt(pivot);
    const fov = (camera.aspect < 1 ? 75 : 55) + (st.sprint && moved > 0 ? 4 : 0) + (st.riding ? Math.min(8, st.speed * 0.4) : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }

  return {
    rig, pos, state: st, update,
    go(x, z) { pos.set(x, groundAt(x, z), z); st.vy = 0; collide(); pos.y = groundAt(pos.x, pos.z); },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; },
    // touch and other on-screen controls
    setMove(x, y) { st.stick[0] = x; st.stick[1] = y; },
    setRun(on) { st.run = on; },
    setPaused(on) { st.paused = on; if (on) keys.clear(); },
    jump, lookBy, ride,
    /** Swap the character (person.js once its model has loaded). Its bicycle gets the world's vertex-colour material. */
    setAvatar(a) { a.setBikeMaterial?.(mat); rig.remove(avatar.root); avatar = a; rig.add(a.root); },
    get avatar() { return avatar; },
  };
}
