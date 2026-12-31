// treemap.js: the file of real trees (campus/public/data/uoh_trees.bin), written by tools/map3d/fetch-canopy.mjs.
//
// Each tree is a top of the 1 m canopy height map: a place to the nearest metre and a height. The trees are sorted by
// row, so each one is stored as the distance to the one before (one to three bytes) and its height (one byte).
//   'UTR2', then little-endian: u32 trees, i16 x0, z0, u16 w (metres), u16 cell, nx, nz; nx * nz bytes of cover
//   (0..255: the share of that square under trees); then per tree the step (7 bits a byte, low first) and height * 10.
const HEAD = 20;

/** trees: [x, z, height] in whole metres (height in tenths); cover: { cell, nx, nz, data }. */
export function encodeTrees({ x0, z0, w, trees, cover }) {
  const sorted = trees.map(([x, z, h]) => [(z - z0) * w + (x - x0), Math.min(255, Math.round(h * 10))]).sort((a, b) => a[0] - b[0]), body = [];
  let was = 0;
  for (const [at, h] of sorted) { let d = at - was; was = at; while (d > 127) { body.push((d & 127) | 128); d >>>= 7; } body.push(d, h); }
  const out = new Uint8Array(HEAD + cover.data.length + body.length), v = new DataView(out.buffer);
  out.set([85, 84, 82, 50]); v.setUint32(4, sorted.length, true); v.setInt16(8, x0, true); v.setInt16(10, z0, true);
  [w, cover.cell, cover.nx, cover.nz].forEach((n, i) => v.setUint16(12 + i * 2, n, true));
  out.set(cover.data, HEAD); out.set(body, HEAD + cover.data.length);
  return out;
}

/** { count, at(i) -> [x, z, height], coverAt(x, z) -> 0..1 }, or null when it is not such a file. */
export function decodeTrees(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.length < HEAD || String.fromCharCode(...b.subarray(0, 4)) !== 'UTR2') return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), count = v.getUint32(4, true), x0 = v.getInt16(8, true), z0 = v.getInt16(10, true);
  const [w, cell, nx, nz] = [0, 1, 2, 3].map(i => v.getUint16(12 + i * 2, true)), cover = b.subarray(HEAD, HEAD + nx * nz);
  const place = new Uint32Array(count), height = new Uint8Array(count);
  let o = HEAD + nx * nz, at = 0;
  for (let i = 0; i < count; i++) {
    let d = 0, s = 0, k; do { if (o >= b.length) return null; k = b[o++]; d |= (k & 127) << s; s += 7; } while (k & 128);
    at += d; place[i] = at; height[i] = b[o++];
  }
  const cellAt = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? 0 : cover[j * nx + i] / 255);
  return {
    count, at: i => [x0 + place[i] % w, z0 + Math.floor(place[i] / w), height[i] / 10],
    coverAt(x, z) { // blended between the squares' middles
      const u = (x - x0) / cell - 0.5, q = (z - z0) / cell - 0.5, i = Math.floor(u), j = Math.floor(q), a = u - i, c = q - j;
      return (cellAt(i, j) * (1 - a) + cellAt(i + 1, j) * a) * (1 - c) + (cellAt(i, j + 1) * (1 - a) + cellAt(i + 1, j + 1) * a) * c;
    },
  };
}
