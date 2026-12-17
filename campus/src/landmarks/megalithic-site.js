// landmarks/megalithic-site.js: the Megalithic Burial Site near the Main Gate, on its OSM point (data.markers.megalithic).
//
// What the sources say (the discovery book's entry): a protected prehistoric burial site, five burials excavated in
// 2004-05, and a standing stone known as Menhir Rock, dated to about 2000 BC. No photographs were used: the stone's
// shape, the low ring of stones round a burial, the enclosure and its post are generic, so the trip to it ends at
// something recognisable. The board is left blank (no text of the protected-site notice is reproduced).
// Budget: 1 draw call.
import { boulder } from '../rocks.js';
import { merge } from './kit.js';

export default function megalithicSite({ THREE, at, heightAt, paint, mergeGeometries, material }) {
  const parts = [], y = heightAt(at.x, at.z);
  const put = (g, col, x, z, dy = 0) => { g.deleteAttribute('uv'); parts.push(paint(g, col).translate(at.x + x, heightAt(at.x + x, at.z + z) + dy, at.z + z)); };
  // the menhir: a tall weathered slab, a little out of true
  const stone = boulder(5, 2); stone.deleteAttribute('aTint'); stone.deleteAttribute('color');
  put(stone.scale(0.55, 1.7, 0.38).rotateZ(0.05).translate(0, 1.4, 0), '#8f877c', 0, 0);
  // a ring of low stones round a burial a few metres off (a cairn circle)
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2, s = boulder(20 + k, 1); s.deleteAttribute('aTint'); s.deleteAttribute('color');
    put(s.scale(0.35, 0.28, 0.3).rotateY(a), '#9c9488', 5 + Math.cos(a) * 2.4, 2 + Math.sin(a) * 2.4, 0.08);
  }
  // a low fence of posts and a rail round the site, and a blank board on a post at its gap
  const R = 9;
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    if (Math.abs(a - Math.PI * 1.5) < 0.18) continue; // the gap
    put(new THREE.BoxGeometry(0.1, 0.9, 0.1).translate(0, 0.45, 0), '#6b5b48', Math.cos(a) * R + 2, Math.sin(a) * R + 1);
  }
  for (let k = 0; k < 28; k++) {
    const a0 = (k / 28) * Math.PI * 2, a1 = ((k + 1) / 28) * Math.PI * 2;
    if (Math.abs((a0 + a1) / 2 - Math.PI * 1.5) < 0.25) continue;
    const x0 = Math.cos(a0) * R + 2, z0 = Math.sin(a0) * R + 1, x1 = Math.cos(a1) * R + 2, z1 = Math.sin(a1) * R + 1, L = Math.hypot(x1 - x0, z1 - z0);
    const g = new THREE.BoxGeometry(L, 0.06, 0.06).rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate(0, 0.75, 0);
    put(g, '#7a6852', (x0 + x1) / 2, (z0 + z1) / 2);
  }
  put(new THREE.BoxGeometry(1.1, 0.7, 0.06).translate(0, 1.3, 0), '#2f4a3a', 2, 1 - R - 1.2);
  put(new THREE.BoxGeometry(0.08, 1.0, 0.08).translate(0, 0.5, 0), '#4a3f33', 2, 1 - R - 1.2);
  const mesh = new THREE.Mesh(merge(mergeGeometries, parts.map(g => (g.index ? g.toNonIndexed() : g))), material);
  mesh.userData.clear = [Array.from({ length: 16 }, (_, k) => [at.x + 2 + Math.cos(k / 16 * Math.PI * 2) * (R + 2), at.z + 1 + Math.sin(k / 16 * Math.PI * 2) * (R + 2)])];
  return mesh;
}
