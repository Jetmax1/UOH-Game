// landmarks/main-gate.js: the Main Gate on the Gachibowli side, where HCU Main Road begins (data.markers.main_gate).
//
// What the references show (visual reference only; nothing traced or imported):
// - Wikimedia Commons "HCU.jpg": the entrance road, divided, with a planted median; a tall flagpole flying the
//   national flag; a pale carved stone on the median; palms; high-tension pylons beyond. No arch or gatehouse is
//   visible.
// - Commons "University of Hyderabad.jpg": a low wall clad in grey granite with the university's name in raised
//   letters, on a paved forecourt. Commons "University Of Hyderabad.jpg": a row of tall palms behind a fence.
// - UoH Herald and Telangana Today (Jan 2021): a 10 x 12 ft university logo carved on a natural campus rock,
//   unveiled in front of the main gate, facing the main road.
// Deliberately left out: the logo on the rock and the name on the wall. This is an unofficial fan map, and those are
// the university's marks. The rock and the wall are here, blank.
// The arrangement (which side of the road, how far in) is an estimate; correct it from a visit. Not solid: the player
// can walk through these props (collision covers buildings and rocks only).
// Budget: 1 draw call, a few thousand triangles.
import { boulder } from '../rocks.js';
import { merge } from './kit.js';

const GRANITE = '#7f8289', STONE = '#d3cabd', PAVING = '#bdb3a4', KERB = '#d9d4c8', POLE = '#cfd2d4';
const SAFFRON = '#ff9933', WHITE = '#f4f4f0', GREEN = '#138808', NAVY = '#000080';
const PALM_TRUNK = '#8a7a66', PALM_LEAF = '#5c7a3a';

export default function mainGate({ THREE, at, heightAt, paint, mergeGeometries, material }) {
  // frame: u metres into the campus along the road, v metres to the right of someone walking in
  const f = [-Math.sin(at.yaw), -Math.cos(at.yaw)], r = [-f[1], f[0]];
  const P = (u, v) => [at.x + f[0] * u + r[0] * v, at.z + f[1] * u + r[1] * v];
  const turn = Math.atan2(f[0], f[1]); // rotation.y that points a part's local +z into the campus
  const parts = [];
  // a part built around its own origin (local +z = into the campus, +x = to the left), dropped at (u, v) on the ground
  const place = (geo, u, v, dy = 0, spin = 0) => {
    const [x, z] = P(u, v);
    parts.push(geo.rotateY(turn + spin).translate(x, heightAt(x, z) + dy, z));
  };
  const put = (geo, col, u, v, dy = 0, spin = 0) => place(paint(geo, col), u, v, dy, spin);
  // boxes and cylinders that stand on their base (dy is where the bottom goes)
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  const cyl = (rt, rb, h, seg) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0);

  // the name wall: grey granite on a paved forecourt, set back on the left, facing the road (blank: see above)
  put(box(16, 0.4, 7), PAVING, 9, -12, -0.3, Math.PI / 2);
  put(box(13, 0.6, 0.9), GRANITE, 9, -13.6, -0.35, Math.PI / 2);
  put(box(12.4, 2.3, 0.6), GRANITE, 9, -13.6, 0.2, Math.PI / 2);
  put(box(12.8, 0.18, 0.8), KERB, 9, -13.6, 2.5, Math.PI / 2);

  // the carved rock: a pale boulder about 3.6 x 3 m just outside the gate, facing the main road (blank)
  const rock = boulder(11, 2);
  rock.deleteAttribute('aTint'); rock.deleteAttribute('color');
  put(rock.scale(2.1, 1.7, 1.2).translate(0, 1.2, 0), STONE, -16, -6, -0.2, Math.PI);
  put(cyl(3.4, 3.6, 0.7, 16), KERB, -16, -6, -0.3); // its planted kerb
  put(cyl(3.1, 3.1, 0.78, 16), '#6f7d45', -16, -6, -0.3); // planting, just above the kerb

  // the flagpole and the national flag (2:3), on a stepped base on the left verge
  const H = 28, fw = 6, fh = 4;
  put(cyl(2.4, 2.6, 0.8, 12), KERB, 22, -15, -0.3);
  put(cyl(1.6, 1.8, 0.5, 12), KERB, 22, -15, 0.5);
  put(cyl(0.12, 0.22, H, 8), POLE, 22, -15, 1);
  put(new THREE.SphereGeometry(0.3, 8, 6).translate(0, H + 0.2, 0), POLE, 22, -15, 1);
  // three bands with a gentle wave, flying away from the road
  const band = (y, col) => {
    const g = new THREE.PlaneGeometry(fw, fh / 3, 12, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + fw / 2; p.setZ(i, Math.sin(x * 0.9) * 0.25 * (x / fw)); }
    g.translate(fw / 2 + 0.15, y, 0);
    return paint(g, col);
  };
  const flag = mergeGeometries([band(H - fh / 6, SAFFRON), band(H - fh / 2, WHITE), band(H - (5 * fh) / 6, GREEN),
    paint(new THREE.RingGeometry(0.42, 0.56, 24).translate(fw / 2 + 0.15, H - fh / 2, 0.12), NAVY),
    paint(new THREE.RingGeometry(0.42, 0.56, 24).rotateY(Math.PI).translate(fw / 2 + 0.15, H - fh / 2, -0.12), NAVY)]);
  const back = flag.clone();
  back.index ? back.index.array.reverse() : (() => { const p = back.attributes.position.array, c = back.attributes.color.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]]; [c[i + 3 + k], c[i + 6 + k]] = [c[i + 6 + k], c[i + 3 + k]]; } })();
  const [fx, fz] = P(22, -15);
  for (const g of [flag, back]) parts.push(g.rotateY(turn - Math.PI / 2).translate(fx, heightAt(fx, fz) + 1, fz));

  // palms in a row along the left side, beyond the side road that joins about 35 m in
  const palm = (h) => {
    const leaves = [];
    for (let k = 0; k < 8; k++) {
      const leaf = new THREE.ConeGeometry(0.45, 4.2, 4, 1).rotateX(Math.PI / 2 + 0.55).translate(0, h - 0.6, 2.0).rotateY((k / 8) * Math.PI * 2);
      leaves.push(paint(leaf, PALM_LEAF));
    }
    return mergeGeometries([paint(new THREE.CylinderGeometry(0.22, 0.3, h, 7).translate(0, h / 2, 0), PALM_TRUNK), ...leaves].map(g => g.index ? g.toNonIndexed() : g));
  };
  for (let i = 0; i < 7; i++) place(palm(10 + (i % 3) * 1.2), 46 + i * 9, -11, 0, i * 0.7);

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  return mesh;
}
