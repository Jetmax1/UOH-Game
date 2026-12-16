// landmarks/kit.js: small builders shared by the UoH landmarks. Everything is built in world coordinates (local
// metres, +x east, +z south) so a landmark can follow its real map footprint edge by edge.
//
// Frames: a "facade" part is drawn in its own plane, x along the wall, y up, +z out of the wall, centred on x = 0, and
// put in place with onEdge(). Edges come from ringEdges(): rings are outer-CCW-positive with holes negative (as the
// bake writes them), so each edge's normal points away from the building mass, into the courtyard for a hole.
import * as THREE from 'three';

/** Edges of a ring [[x, z], ...]: start point, length, unit tangent and outward normal. */
export function ringEdges(ring) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 0.3) continue;
    out.push({ a, b, len, t: [dx / len, dz / len], n: [dz / len, -dx / len] });
  }
  return out;
}

/** Moves a facade part (x along the wall, +z outward) to distance s along edge e, `out` metres off the wall face. */
export function onEdge(geo, e, s, out = 0, y = 0) {
  // local x runs against the edge so that (x, y, z) stays right-handed with z = outward normal
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(-e.t[0], 0, -e.t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(e.n[0], 0, e.n[1]));
  m.setPosition(e.a[0] + e.t[0] * s + e.n[0] * out, y, e.a[1] + e.t[1] * s + e.n[1] * out);
  return geo.applyMatrix4(m);
}

/** A THREE.Shape from map rings, in the (x, -z) plane that extrude()/cap() turn back into world x, z. */
export function shapeOf(rings) {
  const toV = ([x, z]) => new THREE.Vector2(x, -z);
  const shape = new THREE.Shape(rings[0].map(toV));
  for (const h of rings.slice(1)) shape.holes.push(new THREE.Path(h.map(toV)));
  return shape;
}

/** Walls (and caps) of the footprint from y0 to y1. */
export function extrude(rings, y0, y1) {
  const g = new THREE.ExtrudeGeometry(shapeOf(rings), { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 });
  return g.rotateX(-Math.PI / 2).translate(0, y0, 0);
}

/** A flat roof over the footprint at height y, facing up. */
export function cap(rings, y) {
  return new THREE.ShapeGeometry(shapeOf(rings)).rotateX(-Math.PI / 2).translate(0, y, 0);
}

/** Traces a round arch (centre cx, radius r, springing at height spring) into a path, left to right. */
export function arch(path, cx, r, spring, seg = 10) {
  for (let i = 0; i <= seg; i++) { const a = Math.PI - (i / seg) * Math.PI; path.lineTo(cx + Math.cos(a) * r, spring + Math.sin(a) * r); }
}

/** A flat round-headed window (or recess) of width w and total height h, bottom at y, facing +z. */
export function archWindow(w, h, y = 0, seg = 8) {
  const r = w / 2, s = new THREE.Shape();
  s.moveTo(-r, y); s.lineTo(r, y); s.lineTo(r, y + h - r);
  for (let i = 1; i <= seg; i++) { const a = (i / seg) * Math.PI; s.lineTo(Math.cos(a) * r, y + h - r + Math.sin(a) * r); }
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

/** A flat rectangle w x h, bottom at y, facing +z. */
export function rect(w, h, y = 0) {
  return new THREE.PlaneGeometry(w, h).translate(0, y + h / 2, 0);
}

/**
 * A wall slab in its own plane (x across, y up, extruded `depth` toward +z from z = 0) with round-arched openings.
 * openings: [{ x, r, spring, y }]: y = 0 cuts the arch up from the bottom edge (a doorway or arcade), y > 0 is a hole.
 */
export function archedWall(w, h, depth, openings) {
  const shape = new THREE.Shape(); shape.moveTo(-w / 2, 0);
  for (const o of openings.filter(o => !o.y).sort((p, q) => p.x - q.x)) { shape.lineTo(o.x - o.r, 0); arch(shape, o.x, o.r, o.spring); shape.lineTo(o.x + o.r, 0); }
  shape.lineTo(w / 2, 0); shape.lineTo(w / 2, h); shape.lineTo(-w / 2, h); shape.closePath();
  for (const o of openings.filter(o => o.y > 0)) { const p = new THREE.Path(); p.moveTo(o.x - o.r, o.y); arch(p, o.x, o.r, o.spring); p.lineTo(o.x + o.r, o.y); p.closePath(); shape.holes.push(p); }
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 });
}

/** A low segmental curve of width w rising `rise` above y = 0 (a curved parapet), facing +z, depth d. */
export function hump(w, rise, d, seg = 10) {
  const r = (w * w / 4 + rise * rise) / (2 * rise), cy = rise - r, a0 = Math.asin(w / 2 / r), s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  for (let i = 0; i <= seg; i++) { const a = -a0 + (2 * a0 * i) / seg; s.lineTo(Math.sin(a) * r, cy + Math.cos(a) * r); }
  s.lineTo(w / 2, 0); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 });
}

/** The ground beside edge e from s0 to s1 along it and out0 to out1 out from it, as a ring [[x, z] x 4] (a porch's
 *  footprint, to keep trees and signs off it: see userData.clear in index.js). */
export function edgeQuad(e, s0, s1, out0, out1) {
  const at = (s, o) => [e.a[0] + e.t[0] * s + e.n[0] * o, e.a[1] + e.t[1] * s + e.n[1] * o];
  return [at(s0, out0), at(s1, out0), at(s1, out1), at(s0, out1)];
}

/** Clips a ring to the half-plane where f(x, z) >= 0 (f linear), Sutherland-Hodgman. */
export function clipRing(ring, f) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], fp = f(...p), fq = f(...q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}

/** Merges parts into one flat-shaded geometry (drop uvs, de-index so faces stay flat). */
export function merge(mergeGeometries, parts) {
  const geo = mergeGeometries(parts.map(g => { g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.uv2) g.deleteAttribute('uv2'); return g; }));
  geo.computeVertexNormals();
  return geo;
}
