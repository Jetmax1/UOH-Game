/**
 * Real-world coordinates for the 3D map (docs/3d-prototype-plan.md).
 *
 * One unit is one metre. Positions are measured east (x) and south (z) from a
 * fixed campus origin at 17.4700 N, 78.3080 E, the same origin the research
 * report uses for the 2D remap. Over a campus of about 4 km this flat
 * projection is accurate to well under a metre per kilometre.
 */

export const GEO_ORIGIN = Object.freeze({ lat: 17.47, lon: 78.308 });

// Metres per degree on the WGS84 ellipsoid at the campus's middle latitude.
// (The research report's 110,574 m per degree of latitude is the value at the
// equator; at 17.46 N it is about 0.1% more.)
const WGS84_A = 6_378_137;
const WGS84_E2 = (1 / 298.257223563) * (2 - 1 / 298.257223563);
export const CAMPUS_MID_LAT = 17.455;

/** Metres per degree of latitude and longitude at a given latitude (WGS84). */
export function metresPerDegree(latDeg) {
  const phi = (latDeg * Math.PI) / 180;
  const w = 1 - WGS84_E2 * Math.sin(phi) ** 2;
  const meridional = (WGS84_A * (1 - WGS84_E2)) / w ** 1.5;
  const normal = WGS84_A / Math.sqrt(w);
  return { lat: (meridional * Math.PI) / 180, lon: (normal * Math.cos(phi) * Math.PI) / 180 };
}

const SCALE = metresPerDegree(CAMPUS_MID_LAT);
export const M_PER_DEG_LAT = SCALE.lat; // ≈ 110,674
export const M_PER_DEG_LON = SCALE.lon; // ≈ 106,226

/** lat/lon → {x, z} in metres from the origin (x east, z south). */
export function project(lat, lon) {
  return {
    x: (lon - GEO_ORIGIN.lon) * M_PER_DEG_LON,
    z: (GEO_ORIGIN.lat - lat) * M_PER_DEG_LAT
  };
}

/** {x, z} in metres → lat/lon. */
export function unproject(x, z) {
  return {
    lat: GEO_ORIGIN.lat - z / M_PER_DEG_LAT,
    lon: GEO_ORIGIN.lon + x / M_PER_DEG_LON
  };
}

/**
 * Distance on the WGS84 ellipsoid using the local scale at the two points'
 * mean latitude. Independent of the fixed campus scale, and accurate to a few
 * centimetres over a few kilometres; used to check the projection.
 */
export function ellipsoidDistance(a, b) {
  const s = metresPerDegree((a.lat + b.lat) / 2);
  return Math.hypot((b.lat - a.lat) * s.lat, (b.lon - a.lon) * s.lon);
}

/** Great-circle distance on a sphere (about 0.3–0.5% off the ellipsoid here). */
export function haversine(a, b) {
  const R = 6_371_008.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
