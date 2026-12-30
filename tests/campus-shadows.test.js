import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { HIGH, PHONE } from '../campus/src/shadows.js';
import { solidMaterial, natureMaterial, U } from '../campus/src/look.js';

describe('shadow maps', () => {
  for (const [name, s] of Object.entries({ HIGH, PHONE })) it(`${name}: each map still covers its reach just before it is redrawn`, () => {
    for (const k of ['near', 'far']) expect(s[k].half).toBeGreaterThan(s[k].reach + s[k].step);
    expect(s.far.reach).toBeGreaterThan(s.near.reach);
    expect(2 * s.near.half / s.near.size).toBeLessThan(0.12); // metres a texel: sharp enough for dappled shade
  });
});

describe('wind and shade on the materials', () => {
  it('moves plants from the root, trees from the top, and nothing else', () => {
    expect(solidMaterial().defines).not.toHaveProperty('WIND_PLANT');
    expect(solidMaterial({ wind: 'plant', shade: 'root' }).defines).toMatchObject({ WIND_PLANT: 1, AT_ROOT: 1, FLUTTER: '0.0' });
    expect(natureMaterial({ wind: 'tree', leafy: true, shade: 5 }).defines).toMatchObject({ WIND_TREE: 1, TO_SUN: '5.00', FLUTTER: '1.0' });
  });
  it('shares one wind and one set of shadows between every material', () => {
    const a = solidMaterial(), b = natureMaterial();
    expect(a.uniforms.uWind).toBe(U.uWind); expect(b.uniforms.uShN).toBe(U.uShN);
    expect(new THREE.Vector2(U.uWind.value.x, U.uWind.value.y).length()).toBeCloseTo(1, 1);
  });
});
