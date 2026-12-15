// The player's character and bicycle (campus/src/avatar.js), built in Node (geometry only, no WebGL).
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { buildAvatar, BIKE } from '../campus/src/avatar.js';

const SHIN = 0.44;
const world = (obj, x, y, z) => { obj.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(obj.matrixWorld); };

describe('the character', () => {
  it('stands about 1.75 m tall with both soles on the ground', () => {
    const a = buildAvatar(new THREE.MeshBasicMaterial());
    a.pose({ phase: 0, speed: 0, ground: true, riding: false, moved: 0, t: 0 });
    a.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(a.root);
    expect(box.max.y).toBeGreaterThan(1.65); expect(box.max.y).toBeLessThan(1.85);
    for (const leg of a.parts.legs) expect(Math.abs(world(leg.knee, 0, -SHIN - 0.04, 0).y)).toBeLessThan(0.06);
  });

  it('swings opposite arm and leg while walking', () => {
    const a = buildAvatar(new THREE.MeshBasicMaterial());
    a.pose({ phase: 0.25, speed: 1, ground: true, riding: false, moved: 0.1, t: 0 });
    const [L, R] = a.parts.legs, [AL, AR] = a.parts.arms;
    expect(Math.sign(L.hip.rotation.x)).toBe(-Math.sign(R.hip.rotation.x));
    expect(Math.sign(AL.rotation.x)).toBe(-Math.sign(L.hip.rotation.x)); // left arm goes with the right leg
  });
});

describe('the bicycle', () => {
  it('is hidden on foot and shown when riding', () => {
    const a = buildAvatar(new THREE.MeshBasicMaterial());
    a.pose({ phase: 0, speed: 0, ground: true, riding: false, moved: 0, t: 0 });
    expect(a.bike.visible).toBe(false);
    a.pose({ phase: 0, speed: 0, ground: true, riding: true, moved: 0, t: 0 });
    expect(a.bike.visible).toBe(true);
  });

  it('keeps both feet on the pedals all the way round, and the wheels roll with distance', () => {
    const a = buildAvatar(new THREE.MeshBasicMaterial());
    for (let k = 0; k < 24; k++) {
      a.pose({ phase: 0, speed: 1, ground: true, riding: true, moved: 0.11, t: k / 30 });
      a.root.updateMatrixWorld(true);
      a.parts.legs.forEach((leg, i) => {
        const side = i ? 1 : -1;
        const pedal = world(a.parts.crank, side * 0.15, 0, side * BIKE.crank); pedal.y += 0.05; // top of the pedal (world up, not the crank's)
        const sole = world(leg.knee, 0, -SHIN, 0);
        expect(sole.distanceTo(new THREE.Vector3(side * 0.1, pedal.y, pedal.z).setX(sole.x)), `step ${k}, leg ${i}`).toBeLessThan(0.03);
      });
    }
    expect(Math.abs(a.parts.wheels[0].rotation.x)).toBeCloseTo((24 * 0.11) / 0.34, 3);
  });
});
