/**
 * Ground height lookup for the 3D map. The heightmap is a regular grid in
 * metres (see tools/map3d/build.mjs): sample (col, row) is at
 * x = x0 + col * dx, z = z0 + row * dz, and holds the height above `base`.
 */

/** Bilinear ground height at (x, z) in metres above heightmap.base; clamps outside the grid. */
export function sampleHeight(hm, x, z) {
  if (!hm) return 0;
  const fc = Math.min(hm.cols - 1, Math.max(0, (x - hm.x0) / hm.dx));
  const fr = Math.min(hm.rows - 1, Math.max(0, (z - hm.z0) / hm.dz));
  const c0 = Math.floor(fc);
  const r0 = Math.floor(fr);
  const c1 = Math.min(hm.cols - 1, c0 + 1);
  const r1 = Math.min(hm.rows - 1, r0 + 1);
  const tc = fc - c0;
  const tr = fr - r0;
  const h = (c, r) => hm.heights[r * hm.cols + c];
  const top = h(c0, r0) * (1 - tc) + h(c1, r0) * tc;
  const bottom = h(c0, r1) * (1 - tc) + h(c1, r1) * tc;
  return top * (1 - tr) + bottom * tr;
}
