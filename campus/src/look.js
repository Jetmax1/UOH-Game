// look.js: THE place to make the campus yours.
//
// Everything visual comes from the one `palette` object below and the two shader chunks after it (two-tone light,
// fog). UoH: the toolkit's neutral "clay model" defaults are replaced by the UoH look in docs/style-guide.md.
//
// Colours are sRGB hex here; THREE.Color converts them to linear for the shaders, and every material ends with the
// same fog() call so nothing pops out at distance.
import * as THREE from 'three';

// Lighter settings for phones (main.js applies them when the device is touch-first or ?quality=low). Draw distances
// only: what is near the player looks the same everywhere.
export const LOW = { pavementFar: 160, treeFar: 650, treeLod: 150, rockFar: 650, rockNear: 100, smallRockFar: 200, scrubFar: 170, maxPixelRatio: 1.5, nearSize: 1024, nearScale: 3, groundMax: 2048, modelTreeNear: 50, coverFar: 40, bushFar: 80, signAtlasScale: 0.5,
  fog: [0.0003, 0.00005, 1 / 40, 0.85] }; // trees stop at 650 m on phones: a little more haze

export const palette = {
  // UoH: a clear Deccan winter morning on a red-earth campus. Every value comes from docs/style-guide.md; change the
  // guide first, then this.
  // buildings (extruded OSM footprints): each building picks ONE wall family by its id (cream, white, khaki infill,
  // granite cladding), weighted, then jitters its lightness a little
  walls: [['#e6dcc4', 0.45], ['#e9ebe8', 0.20], ['#c8b78c', 0.20], ['#9a9790', 0.15]], // fallback when schemes is empty
  // UoH (polish): colour schemes, [wall, accent, floor bands 0/1, weight]. The accent paints the cornice, the plinth
  // and (with bands) a slab band at every floor: the painted-band look of Indian campus buildings
  schemes: [
    ['#e6dcc4', '#a9553a', 1, 0.22], // cream, terracotta bands
    ['#ebe8df', '#5d7c97', 0, 0.12], // white, blue-grey cornice
    ['#e8d6a2', '#8e3d36', 1, 0.14], // pale yellow, maroon bands
    ['#d9c59a', '#6e5a44', 0, 0.12], // buff, brown
    ['#b65a3e', '#efe8da', 1, 0.12], // red brick, white bands
    ['#e6c4a6', '#f4efe4', 1, 0.10], // peach, white bands
    ['#cfd0c8', '#a24b32', 0, 0.10], // light grey, brick red
    ['#9a9790', '#d8d2c4', 0, 0.08], // granite cladding, light trim
  ],
  wall: '#e6dcc4',        // fallback and landmark default: cream plaster
  wallJitter: 0.04,
  roof: '#b3ada2',        // flat roofs: weathered concrete
  roofPitched: '#9c6b55', // the few pitched roofs: clay tile
  trim: '#f0eadb',        // painted parapet / cornice band
  base: '#a49480',        // base course: red dust splashed on the lower wall
  glass: '#4e555c',       // deep window recesses behind grilles, not reflective
  accentBand: '#8e3d36',  // the occasional maroon band (DCIS); for landmarks
  // ground paint
  ground: '#a39f6b', grass: '#8f9c5a', park: '#839654', wood: '#6f7c48', pitch: '#97a35e',
  // UoH (lakes): the ground under the lakes is wet mud now; the water itself is water.js's surface
  water: '#6e6c4c', path: '#b07a58', road: '#6f6c68', steps: '#c5bba9', paving: '#c6bba8',
  // UoH (polish): streets and lawns. Pavements line roads 6 m and wider; markings show on the near ground only
  pavement: '#bdb3a1', pavementWidth: 1.8, kerb: '#dcd6ca', kerbStripe: ['#e4b42a', '#2a2a2a'], signFar: 260, marking: '#f1eee6', median: '#7f9450',
  lawn: '#86a04f', lawnWidth: 7, lawnMinArea: 150, shore: '#7c9850', shoreWidth: 9,
  // big soft patches painted over the ground: laterite showing through, dry grass
  groundPatches: ['rgba(152, 80, 48, 0.20)', 'rgba(150, 82, 52, 0.14)', 'rgba(104, 118, 58, 0.14)', 'rgba(196, 176, 130, 0.10)'],
  // trees: neem, rain tree, cluster fig. Crowns pick one of these, then jitter hue and value per tree
  crowns: ['#5f7b3e', '#6f8946', '#7b9350'], conifer: '#4f6a3a', trunk: '#5c3b2b',
  // UoH (polish): flowering crowns (gulmohar, amaltas, jacaranda, pink tabebuia), mostly along the avenues
  blooms: ['#c9532f', '#d6ad38', '#9479b4', '#d77a96'], bloomShare: 0.16, avenueStep: 15,
  lampStep: 36, lampFar: 320,
  // UoH (greenery, nature.js): model trees within this distance, then trees.js's simple ones; ground cover nearer still
  modelTreeNear: 90, coverFar: 70, bushFar: 140,
  // granite tors and scrub (rocks.js): boulder colours (one per boulder, then jittered), scrub colours, placement
  granite: ['#a69d93', '#b0a497', '#9d9890', '#8f8a80'], scrub: ['#6e6f3f', '#7a7446', '#5f6a3a', '#857a52'],
  rockStep: 45, rockKeep: 0.3, rockReliefWeight: 0.06, scrubStep: 16, scrubKeep: 0.25,
  rockNear: 160, rockFar: 1000, smallRockFar: 320, scrubFar: 260, // draw distances (m); see docs/style-guide.md, Cost
  campusTreeStep: 13, campusTreeKeep: -0.1, // greenery: about twice as many as the polish pass (24, 0.0); UoH is mostly tree cover // sparse trees over the whole campus (OSM maps hardly any): grid step (m), threshold
  treeFar: 750, treeLod: 220,                           // draw trees out to this distance (m); the toolkit's 1600 suits a 1-2 km map
  // the player (identity is step 5 of the plan)
  body: '#f0ebe2', accent: '#2f5d8a',
  shirt: '#2f7d78', trousers: '#36435c', shoes: '#efe9df', hair: '#2a1d16', // the player's clothes and hair (avatar.js, person.js)
  // sky and light: winter mid-morning, sun in the south-east
  skyTop: '#6ea2d6', skyMid: '#a9c7e2', horizon: '#e4dfd2', horizonSun: '#f2e4c8', sun: '#fff2d8',
  sunElevation: 40, sunAzimuth: 140,      // degrees; azimuth from north, clockwise
  sunTint: [1.0, 0.96, 0.89],             // lit = albedo * sunTint
  shadeMul: [0.63, 0.66, 0.76],           // shade = albedo * shadeMul (cool sky, a little warmer than the default)
  bounce: [0.10, 0.06, 0.03],             // warm light bounced off the red earth onto walls
  fog: [0.00025, 0.00005, 1 / 40, 0.85],  // step 7: ~22% at 1 km, ~50% at 3 km; hides where trees stop, keeps the campus legible from the air
  fogDesat: 0.12,
};

const v3 = a => new THREE.Vector3(...a);
const lin = hex => new THREE.Color(hex);
const sunDir = () => {
  const e = THREE.MathUtils.degToRad(palette.sunElevation), a = THREE.MathUtils.degToRad(palette.sunAzimuth);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); // -z is north
};

// Shared uniforms: every material spreads these in, so changing one value here changes the whole world.
export const U = {
  uSunDir: { value: sunDir() }, uSunTint: { value: v3(palette.sunTint) }, uShadeMul: { value: v3(palette.shadeMul) },
  uBounce: { value: v3(palette.bounce) }, uHorizon: { value: lin(palette.horizon) }, uHorizonSun: { value: lin(palette.horizonSun) },
  uFog: { value: new THREE.Vector4(...palette.fog) }, uFogDesat: { value: palette.fogDesat },
  uSkyTop: { value: lin(palette.skyTop) }, uSkyMid: { value: lin(palette.skyMid) }, uSunColor: { value: lin(palette.sun) },
};

// Two-tone lighting. One sun; each fragment is lit or in shade with a tight terminator. Shade multiplies the
// surface's own colour (it keeps its hue: red stays red, grass stays green) and never gets brighter than ~60% of lit.
// There are no shadow maps in the starter; `shadow` is there so you can plug one in (0 = in cast shadow, 1 = lit).
export const LIGHT = /* glsl */`
uniform vec3 uSunDir, uSunTint, uShadeMul, uBounce;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 twoTone(vec3 albedo, vec3 n, float shadow) {
  float ndl = dot(n, uSunDir);
  float lit = smoothstep(-0.05, 0.12, ndl) * shadow;
  float wall = 1.0 - abs(n.y);
  vec3 sun = albedo * uSunTint;
  vec3 form = albedo * mix(uShadeMul, vec3(0.80, 0.80, 0.86), 0.6) + albedo * uBounce * wall; // turned away: sees sky
  vec3 castShade = albedo * uShadeMul + albedo * uBounce * wall * 0.5;                            // in a cast shadow
  vec3 shade = ndl < 0.0 ? form : castShade;
  shade *= min(1.0, 0.6 * luma(sun) / max(luma(shade), 1e-4));
  sun *= mix(1.0, mix(0.82, 1.0, clamp(ndl, 0.0, 1.0)), wall); // two sunlit faces of a box still differ
  return mix(shade, sun, lit);
}`;

// Fog to the horizon colour: exponential distance fog plus analytic height fog, capped so far silhouettes survive.
// The fog colour is the sky's horizon colour in the view direction, so terrain melts into the sky dome (sky.js).
export const FOG = /* glsl */`
uniform vec3 uHorizon, uHorizonSun; uniform vec4 uFog; uniform float uFogDesat;
vec3 horizonColor(vec3 dir) {
  vec2 d = normalize(dir.xz + 1e-5), s = normalize(uSunDir.xz + 1e-5);
  return mix(uHorizon, uHorizonSun, pow(max(dot(d, s), 0.0), 4.0));
}
vec3 fog(vec3 col, vec3 wp) {
  vec3 v = wp - cameraPosition; float d = length(v), k = uFog.z;
  float fd = 1.0 - exp(-uFog.x * d);
  float hi = abs(v.y) > 0.01 ? (exp(-k * cameraPosition.y) - exp(-k * wp.y)) / (k * v.y) * d : exp(-k * cameraPosition.y) * d;
  float f = min(1.0 - (1.0 - fd) * exp(-uFog.y * max(hi, 0.0)), uFog.w);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uFogDesat * f);
  return mix(col, horizonColor(v / max(d, 1e-3)), f);
}`;

// One shared material for anything coloured per vertex (trees, the player, hand-built landmarks). Instanced meshes
// with instance colours multiply them in where the vertex attribute aTint says so. Share it: a new ShaderMaterial
// per object costs a program switch.
// UoH (step 7): solidMaterial({ far }) dissolves the object over the last 15% before `far` metres (a screen-door
// dither), so trees and rocks drawn to a set distance fade out instead of popping. Materials with the same `far`
// setting share one program.
// UoH (greenery): solidMaterial({ near }) does the opposite inside `near` metres: it dissolves IN over the same band
// where nature.js's model trees dissolve OUT, with the same dither, so each pixel shows exactly one of the two.
// near starts at 0 (off) and is set once the models have loaded (material.uniforms.uNear).
export function solidMaterial({ far = 0, near = null } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uFar: { value: far }, uNear: { value: near ?? 0 } },
    defines: { ...(far ? { FADE: 1 } : {}), ...(near !== null ? { FADEIN: 1 } : {}) },
    vertexColors: true,
    vertexShader: /* glsl */`
      varying vec3 vCol, vN, vWorld;
      #ifdef USE_INSTANCING_COLOR
      attribute float aTint; // how much the per-instance colour applies (trees: crown 1, trunk 0)
      #endif
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
        m = m * instanceMatrix;
        #endif
        vCol = color;
        #ifdef USE_INSTANCING_COLOR
        vCol *= mix(vec3(1.0), instanceColor, aTint);
        #endif
        vec4 wp = m * vec4(position, 1.0); vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      varying vec3 vCol, vN, vWorld;
      uniform float uFar, uNear;
      void main() {
        float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        #ifdef FADE
        float k = smoothstep(uFar * 0.85, uFar, distance(vWorld, cameraPosition));
        if (k > 0.0 && dither < k) discard;
        #endif
        #ifdef FADEIN
        if (uNear > 0.0 && dither >= smoothstep(uNear * 0.9, uNear, distance(vWorld, cameraPosition))) discard;
        #endif
        gl_FragColor = vec4(fog(twoTone(vCol, normalize(vN), 1.0), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// UoH (greenery): the material for the Quaternius nature models (nature.js): a base-colour texture (leaves, grass,
// flowers; alpha-tested cut-outs) or a flat colour (bark), per-instance tint, two-tone light, fog, and a dissolve out
// over the band before `far` metres (FADE, the mirror of solidMaterial's FADEIN). Shares one program per kind.
export function natureMaterial({ map = null, color = '#ffffff', far = 0, alphaTest = 0.5, recolor = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, map: { value: map }, uColor: { value: new THREE.Color(color) }, uFar: { value: far }, uAlphaTest: { value: alphaTest } },
    defines: { ...(map ? { USE_TEX: 1 } : {}), ...(far ? { FADE: 1 } : {}), ...(recolor ? { RECOLOR: 1 } : {}) },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      varying vec2 vUv; varying vec3 vN, vWorld, vTint;
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
        m = m * instanceMatrix;
        #endif
        vTint = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
        vTint = instanceColor;
        #endif
        vUv = uv;
        vec4 wp = m * vec4(position, 1.0); vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D map; uniform vec3 uColor; uniform float uFar, uAlphaTest;
      varying vec2 vUv; varying vec3 vN, vWorld, vTint;
      void main() {
        #ifdef FADE
        float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (dither < smoothstep(uFar * 0.9, uFar, distance(vWorld, cameraPosition))) discard;
        #endif
        vec3 col = uColor;
        #ifdef USE_TEX
        vec4 t = texture2D(map, vUv);
        if (t.a < uAlphaTest) discard;
        #ifdef RECOLOR
        col *= 0.55 + 0.9 * dot(t.rgb, vec3(0.299, 0.587, 0.114)) / 0.45; // the texture's light and shade, our colour
        #else
        col *= t.rgb;
        #endif
        #endif
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        gl_FragColor = vec4(fog(twoTone(col * vTint, n, 1.0), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// Paint a geometry with one colour as a vertex attribute (so differently coloured parts can be merged into one mesh).
export function paint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
