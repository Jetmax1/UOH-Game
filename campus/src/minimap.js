// minimap.js (UoH): where am I? A small round map in the corner that turns with the player (the way they face is
// always up, an N on the rim shows north), and a full campus map (M key or a tap on the minimap) with a "you are
// here" arrow, the places already found named and the ones still to find marked but not named, so the discovery
// book keeps its surprises.
//
// The campus is drawn ONCE into an offscreen canvas at MAP_SCALE pixels per metre (light, map-like colours: this is
// a map, not the 3D ground), from the same data the world is built from: the campus outline, water, green areas,
// paving, roads by width, footpaths, every building (hand-built landmarks picked out). Each frame only copies and
// turns that image, a few dozen times a second at most.
const COL = {
  outside: '#cbc4b0', campus: '#e4dcbf', boundary: '#a4502f',
  water: '#8fb7c8', park: '#c3d29c', grass: '#c3d29c', wood: '#aabf88', pitch: '#b5cd8a', paving: '#ddd5c3',
  road: '#ffffff', roadEdge: '#a3967d', path: '#b9875f',
  building: '#cbbba2', buildingEdge: '#8c7d69', landmark: '#c98763', landmarkEdge: '#8a4a2c',
  you: '#a4502f', found: '#2b2622', todo: '#6f7c48', pin: '#e09a1a', route: '#e09a1a',
};
export const MAP_SCALE = { high: 0.5, low: 0.3 };   // pixels per metre of the offscreen campus image
export const MINI_RADIUS_M = 230;                    // metres from the player to the minimap's rim

const pairs = f => { const out = []; for (let i = 0; i < f.length; i += 2) out.push([f[i], f[i + 1]]); return out; };

/** World (x east, z south, metres) to map pixels: north up, east right, over the campus outline plus a margin. */
export function makeProjection(data, scale, margin = 120) {
  const ring = pairs(data.areas.find(a => a.k === 'campus').rings[0]);
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 -= margin; z0 -= margin; x1 += margin; z1 += margin;
  const w = Math.ceil((x1 - x0) * scale), h = Math.ceil((z1 - z0) * scale);
  return { x0, z0, x1, z1, scale, w, h, toMap: (x, z) => [(x - x0) * scale, (z - z0) * scale] };
}

/** The canvas rotation that puts the view direction (-sin yaw, -cos yaw) straight up on a heading-up map. */
export const headingUp = yaw => yaw;

/** Draws the campus once. `doc` makes the canvas (a document, or anything with createElement). */
export function drawBase(data, proj, { doc = document, highlight = new Set() } = {}) {
  const cv = doc.createElement('canvas'); cv.width = proj.w; cv.height = proj.h;
  const g = cv.getContext('2d'), s = proj.scale;
  const poly = (rings, fill, stroke, lw = 1) => {
    g.beginPath();
    for (const r of rings) { const p = pairs(r); p.forEach(([x, z], i) => { const [u, v] = proj.toMap(x, z); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); }
    if (fill) { g.fillStyle = fill; g.fill('evenodd'); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  };
  const line = (flat, width, color, dash) => {
    g.beginPath(); pairs(flat).forEach(([x, z], i) => { const [u, v] = proj.toMap(x, z); i ? g.lineTo(u, v) : g.moveTo(u, v); });
    g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]);
  };
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = COL.outside; g.fillRect(0, 0, proj.w, proj.h);
  const campus = data.areas.find(a => a.k === 'campus');
  poly(campus.rings, COL.campus);
  for (const k of ['wood', 'park', 'grass', 'pitch', 'paving', 'water']) for (const a of data.areas) if (a.k === k) poly(a.rings, COL[k]);
  const roads = data.paths.filter(p => p.k === 'road'), paths = data.paths.filter(p => p.k !== 'road');
  for (const p of paths) line(p.p, Math.max(1, p.w * s * 0.8), COL.path, [3, 3]);
  for (const p of roads) line(p.p, p.w * s * 1.7 + 3, COL.roadEdge);   // drawn wider than life so they read when shrunk   // casing first, then every road's fill over it
  for (const p of roads) line(p.p, Math.max(2, p.w * s * 1.7), COL.road);
  for (const b of data.buildings) {
    const hi = highlight.has(b.id);
    poly(b.rings, hi ? COL.landmark : COL.building, hi ? COL.landmarkEdge : COL.buildingEdge, 1);
  }
  poly(campus.rings, null, COL.boundary, 2.5);
  return cv;
}

/** A player arrow, pointing up, centred on (0, 0), r across. */
function arrow(g, r) {
  g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.72, r * 0.8); g.lineTo(0, r * 0.38); g.lineTo(-r * 0.72, r * 0.8); g.closePath();
  g.fillStyle = COL.you; g.fill(); g.lineWidth = Math.max(1.5, r * 0.18); g.strokeStyle = '#fff'; g.stroke();
}

export function installMinimap({ data, quality = 'high', highlight = new Set(), doc = document }) {
  const proj = makeProjection(data, MAP_SCALE[quality] || MAP_SCALE.high);
  const base = drawBase(data, proj, { doc, highlight });

  // UoH (tips.js): the pinned destination and the route to it, in map pixels under the current transform
  const drawRoute = (g, route, at, lw) => {
    if (!route || route.length < 2) return;
    g.beginPath(); route.forEach(([px, pz], i) => { const [u, v] = at(px, pz); i ? g.lineTo(u, v) : g.moveTo(u, v); });
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = 'rgb(255 255 255 / .9)'; g.lineWidth = lw * 1.9; g.stroke();
    g.strokeStyle = COL.route; g.lineWidth = lw; g.stroke();
  };
  const drawPin = (g, u, v, r) => {
    g.beginPath(); g.arc(u, v - r * 1.2, r, Math.PI * 0.85, Math.PI * 0.15); g.lineTo(u, v); g.closePath();
    g.fillStyle = COL.pin; g.fill(); g.lineWidth = Math.max(1.5, r * 0.3); g.strokeStyle = '#fff'; g.stroke();
    g.beginPath(); g.arc(u, v - r * 1.2, r * 0.4, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
  };

  /** The round minimap: centred on (x, z), turned so the view (yaw) points up. extra: { pin: { x, z }, route }. */
  function drawMini(cv, x, z, yaw, places = [], found = new Set(), extra = {}) {
    const g = cv.getContext('2d'), W = cv.width, R = W / 2, k = R / (MINI_RADIUS_M * proj.scale);
    g.clearRect(0, 0, W, W);
    g.save();
    g.beginPath(); g.arc(R, R, R - 1, 0, Math.PI * 2); g.clip();
    g.fillStyle = COL.outside; g.fillRect(0, 0, W, W);
    g.translate(R, R); g.rotate(headingUp(yaw)); g.scale(k, k);
    const [u, v] = proj.toMap(x, z);
    g.imageSmoothingEnabled = true;
    g.drawImage(base, -u, -v);
    for (const p of places) {                                                                   // found places: dots
      if (!found.has(p.key)) continue;
      const [pu, pv] = proj.toMap(p.x, p.z);
      g.beginPath(); g.arc(pu - u, pv - v, 3.2 / k, 0, Math.PI * 2); g.fillStyle = COL.found; g.fill();
    }
    drawRoute(g, extra.route, (px, pz) => { const [a, b] = proj.toMap(px, pz); return [a - u, b - v]; }, 4 / k);
    g.restore();
    if (extra.pin) { // the pin, upright, on the map if it is within reach, else at the rim pointing its way
      const [pu, pv] = proj.toMap(extra.pin.x, extra.pin.z), dx = (pu - u) * k, dy = (pv - v) * k;
      const c = Math.cos(headingUp(yaw)), s2 = Math.sin(headingUp(yaw)), rx = dx * c - dy * s2, ry = dx * s2 + dy * c, rr = Math.hypot(rx, ry), lim = R * 0.84;
      const f = rr > lim ? lim / rr : 1;
      drawPin(g, R + rx * f, R + ry * f, R * 0.075);
    }
    g.save(); g.translate(R, R); arrow(g, R * 0.13); g.restore();                                 // you, facing up
    g.beginPath(); g.arc(R, R, R - 1.5, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = 'rgb(43 38 34 / .55)'; g.stroke();
    const nx = R + Math.sin(yaw) * (R - R * 0.14), ny = R - Math.cos(yaw) * (R - R * 0.14);   // north on the rim
    g.beginPath(); g.arc(nx, ny, R * 0.11, 0, Math.PI * 2); g.fillStyle = '#2b2622'; g.fill();
    g.fillStyle = '#fff'; g.font = `700 ${Math.round(R * 0.14)}px 'Space Grotesk', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('N', nx, ny + 0.5);
  }

  /** The whole campus, north up, fitted to the canvas; places found are named, the rest marked. */
  function drawBig(cv, x, z, yaw, places = [], found = new Set(), extra = {}) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    const k = Math.min(W / proj.w, H / proj.h), ox = (W - proj.w * k) / 2, oy = (H - proj.h * k) / 2;
    const at = (px, pz) => { const [u, v] = proj.toMap(px, pz); return [ox + u * k, oy + v * k]; };
    g.clearRect(0, 0, W, H); g.fillStyle = COL.outside; g.fillRect(0, 0, W, H);
    g.imageSmoothingEnabled = true; g.drawImage(base, ox, oy, proj.w * k, proj.h * k);
    const dpr = W / (cv.clientWidth || W);
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (const p of places) {
      const [u, v] = at(p.x, p.z), got = found.has(p.key);
      g.beginPath(); g.arc(u, v, (got ? 3.5 : 4) * dpr, 0, Math.PI * 2);
      if (got) { g.fillStyle = COL.found; g.fill(); } else { g.lineWidth = 1.5 * dpr; g.strokeStyle = COL.todo; g.stroke(); }
      if (!got) continue;
      g.font = `600 ${Math.round(11 * dpr)}px Inter, system-ui, sans-serif`;
      g.lineWidth = 3 * dpr; g.strokeStyle = 'rgb(255 255 255 / .85)'; g.strokeText(p.short || p.name, u, v + 5 * dpr);
      g.fillStyle = COL.found; g.fillText(p.short || p.name, u, v + 5 * dpr);
    }
    drawRoute(g, extra.route, at, 3.5 * dpr);
    if (extra.pin) {
      const [pu, pv] = at(extra.pin.x, extra.pin.z);
      drawPin(g, pu, pv, 8 * dpr);
      if (extra.pin.label) {
        g.font = `700 ${Math.round(12 * dpr)}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom';
        g.lineWidth = 3 * dpr; g.strokeStyle = 'rgb(255 255 255 / .9)'; g.strokeText(extra.pin.label, pu, pv - 20 * dpr);
        g.fillStyle = '#7a4a08'; g.fillText(extra.pin.label, pu, pv - 20 * dpr);
      }
    }
    const [u, v] = at(x, z);
    g.beginPath(); g.arc(u, v, 16 * dpr, 0, Math.PI * 2); g.fillStyle = 'rgb(164 80 47 / .18)'; g.fill();
    g.save(); g.translate(u, v); g.rotate(-yaw); arrow(g, 10 * dpr); g.restore();            // you, facing your way
    g.font = `700 ${Math.round(14 * dpr)}px 'Space Grotesk', system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillStyle = '#2b2622'; g.fillText('N ↑', 12 * dpr, 10 * dpr);
  }

  return { proj, base, drawMini, drawBig, stats: { width: proj.w, height: proj.h, scale: proj.scale } };
}
