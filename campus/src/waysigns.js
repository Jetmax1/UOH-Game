// waysigns.js: signposts for one route (UoH, first five minutes): at each junction where the route turns (or where
// it goes straight on past other branches), a small brown board on two posts, on the right of someone arriving,
// facing them: the destination's name and an arrow. Our own design (park-trail brown, cream letters), one merged
// mesh with its text in a small canvas atlas: two draw calls for the whole route.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, natureMaterial, solidMaterial, paint } from './look.js';

const W = 256, H = 96;

export function buildWaySigns(turns, label, { heightAt, ok = () => true, back = 7, side = 6 } = {}) {
  const group = new THREE.Group(); group.name = 'waysigns';
  if (!turns.length) return group;
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H * turns.length;
  const ctx = canvas.getContext('2d'), textured = [], solid = [], placed = [];
  turns.forEach((t, i) => {
    const [ix, iz] = t.inDir, rx = -iz, rz = ix; // the arriving player's heading and right (+x east, +z south)
    let at = null;
    for (const s of [side, side + 2, side + 4, side - 2]) for (const b of [back, back + 4, back + 8]) {
      const x = t.x - ix * b + rx * s, z = t.z - iz * b + rz * s;
      if (!at && ok(x, z)) at = [x, z];
    }
    if (!at) return;
    const y = H * i, arrow = t.turn === 'left' ? '←' : t.turn === 'right' ? '→' : '↑';
    ctx.fillStyle = '#5d3d26'; ctx.fillRect(0, y, W, H);
    ctx.strokeStyle = '#e9dcc0'; ctx.lineWidth = 3; ctx.strokeRect(5, y + 5, W - 10, H - 10);
    ctx.fillStyle = '#f3ead8'; ctx.textBaseline = 'middle';
    ctx.font = '700 44px "Space Grotesk", Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
    const leftArrow = t.turn === 'left';
    ctx.fillText(arrow, leftArrow ? 34 : W - 34, y + H / 2 + 2);
    let px = 30; const f = q => `700 ${q}px "Space Grotesk", Inter, system-ui, sans-serif`;
    ctx.font = f(px); while (ctx.measureText(label).width > W - 86 && px > 12) { px--; ctx.font = f(px); }
    ctx.fillText(label, leftArrow ? W / 2 + 20 : W / 2 - 20, y + H / 2 + 2);
    // the board, facing the arriving player (its +z face toward them), 1.6 x 0.6 m at 1.6 m
    const yaw = Math.atan2(-ix, -iz), g0 = heightAt(...at);
    const face = new THREE.PlaneGeometry(1.6, 0.6).translate(0, 1.9, 0.03);
    const uv = face.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / turns.length);
    const put = g => g.rotateY(yaw).translate(at[0], g0, at[1]);
    textured.push(put(face));
    solid.push(put(paint(new THREE.BoxGeometry(1.68, 0.68, 0.05).translate(0, 1.9, 0), '#4a301d')));
    for (const sx of [-0.65, 0.65]) solid.push(put(paint(new THREE.BoxGeometry(0.09, 2.2, 0.09).translate(sx, 1.1, -0.05), '#4a301d')));
    placed.push({ x: at[0], z: at[1], turn: t.turn });
  });
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const clean = (gs, keep) => gs.map(g => { for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; });
  if (textured.length) group.add(new THREE.Mesh(mergeGeometries(clean(textured, ['position', 'normal', 'uv'])), natureMaterial({ map: tex, far: palette.signFar ?? 260, alphaTest: 0 })));
  if (solid.length) group.add(new THREE.Mesh(mergeGeometries(clean(solid, ['position', 'normal', 'color'])), solidMaterial({ far: palette.signFar ?? 260 })));
  group.userData.signs = placed;
  return group;
}
