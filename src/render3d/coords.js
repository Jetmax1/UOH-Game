/**
 * Mapping between the 2D simulation and the 3D scene.
 *
 * The simulation works on a flat plane in pixels: x grows east, y grows south.
 * The 3D scene uses Three.js axes: x east, y up, z south. For the spike one
 * scene unit is one simulation pixel, so nothing has to be converted except
 * the axis swap. Milestone 1 replaces pixels with real metres.
 */

/** Simulation (x, y) plus height → scene position {x, y, z}. */
export function simToScene(x, y, height = 0) {
  return { x, y: height, z: y };
}

/** Facing angle around the up axis for a simulation direction (0 = facing south, toward the camera). */
export function directionToYaw(direction) {
  switch (direction) {
    case 'up': return Math.PI;
    case 'left': return -Math.PI / 2;
    case 'right': return Math.PI / 2;
    default: return 0;
  }
}

/** Default building height in scene units, so footprints of different sizes get believable heights. */
export function buildingHeight(loc) {
  if (Number.isFinite(loc.height3d)) return loc.height3d;
  const footprint = Math.sqrt(Math.max(1, loc.width * loc.height));
  return Math.max(28, Math.min(90, footprint * 0.7));
}
