// gltf-lite.mjs: just enough glTF reading and writing for tools/assets/prepare-models.mjs (no dependencies).
// Reads .gltf (JSON + external .bin) and .glb; reads accessors as plain arrays; writes .glb.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function load(file) {
  let g, bins;
  if (file.endsWith('.glb')) {
    const b = readFileSync(file), len = b.readUInt32LE(12);
    g = JSON.parse(b.subarray(20, 20 + len).toString());
    const binLen = b.readUInt32LE(20 + len);
    bins = [b.subarray(28 + len, 28 + len + binLen)];
  } else {
    g = JSON.parse(readFileSync(file, 'utf8'));
    bins = g.buffers.map(x => readFileSync(join(dirname(file), decodeURIComponent(x.uri))));
  }
  const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const TYPE = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array, 5125: Uint32Array, 5122: Int16Array, 5120: Int8Array };
  /** Accessor i as an array of tuples (normalized integers scaled to 0..1). */
  const read = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = SIZE[a.type], T = TYPE[a.componentType];
    const stride = v.byteStride ? v.byteStride / T.BYTES_PER_ELEMENT : n, buf = bins[v.buffer];
    const arr = new T(buf.buffer, buf.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), (a.count - 1) * stride + n);
    const max = T === Uint8Array ? 255 : T === Uint16Array ? 65535 : 1;
    const out = [];
    for (let k = 0; k < a.count; k++) out.push(Array.from(arr.subarray(k * stride, k * stride + n), x => (a.normalized ? x / max : x)));
    return out;
  };
  /** Raw bytes of accessor i's buffer view slice. */
  const bytes = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], buf = bins[v.buffer]; return buf.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); };
  return { g, bins, read, bytes };
}
