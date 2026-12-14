import { describe, it, expect } from 'vitest';
import { FrameStats } from '../src/game/FrameStats.js';
import { simToScene, directionToYaw, buildingHeight } from '../src/render3d/coords.js';
import { FEATURES } from '../src/config/features.js';

describe('FrameStats', () => {
  it('reports nearest-rank percentiles and fps', () => {
    const s = new FrameStats(100);
    for (let i = 1; i <= 100; i++) s.add(i);
    const r = s.summary();
    expect(r.p50).toBe(50);
    expect(r.p95).toBe(95);
    expect(r.p99).toBe(99);
    expect(r.fps).toBeCloseTo(1000 / 50.5, 5);
  });

  it('keeps only the last windowSize samples and ignores bad values', () => {
    const s = new FrameStats(3);
    [10, 20, 30, 40, NaN, 0, -5].forEach((v) => s.add(v));
    expect(s.samples).toEqual([20, 30, 40]);
  });

  it('is empty-safe', () => {
    expect(new FrameStats().summary()).toEqual({ fps: 0, p50: 0, p95: 0, p99: 0, count: 0 });
  });
});

describe('3D coordinate mapping', () => {
  it('maps sim y (south) onto scene z and height onto y', () => {
    expect(simToScene(10, 20, 5)).toEqual({ x: 10, y: 5, z: 20 });
  });

  it('faces the camera (south) by default', () => {
    expect(directionToYaw('down')).toBe(0);
    expect(directionToYaw('up')).toBe(Math.PI);
  });

  it('gives buildings a bounded height', () => {
    expect(buildingHeight({ width: 4, height: 4 })).toBe(28);
    expect(buildingHeight({ width: 1000, height: 1000 })).toBe(90);
    expect(buildingHeight({ width: 10, height: 10, height3d: 55 })).toBe(55);
  });
});

describe('renderer3d flag', () => {
  it('is off by default', () => {
    expect(FEATURES.renderer3d).toBe(false);
  });
});
