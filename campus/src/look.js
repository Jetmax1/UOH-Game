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
export const LOW = { dividerFar: 260, treeFill: [6.6, 13], thicketGap: 7.5, pavementFar: 160, treeFar: 650, rockFar: 650, rockNear: 100, smallRockFar: 200, scrubFar: 170, maxPixelRatio: 1.5, nearSize: 1024, nearScale: 3, groundMax: 2048, modelTreeNear: 50, coverFar: 40, bushFar: 80, foliageFull: 7, foliageThin: 17, signAtlasScale: 0.5,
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
  pavement: '#bdb3a1', pavers: '#a68a7c', pavementWidth: 1.8, kerb: '#dcd6ca', kerbStripe: ['#e4b42a', '#2a2a2a'], signFar: 260, marking: '#f1eee6', median: '#7f9450',
  lawn: '#86a04f', lawnWidth: 7, lawnMinArea: 150, shore: '#7c9850', shoreWidth: 9,
  // big soft patches painted over the ground: laterite showing through, dry grass
  groundPatches: ['rgba(152, 80, 48, 0.20)', 'rgba(150, 82, 52, 0.14)', 'rgba(104, 118, 58, 0.14)', 'rgba(196, 176, 130, 0.10)'],
  // (each kind of tree has its own greens and bark: species.js; crowns colours the bushes round the lawns)
  crowns: ['#5f7b3e', '#6f8946', '#7b9350'],
  avenueStep: 15, // metres between the trees along a road
  dividerFar: 420, // dividers.js
  lampStep: 36, lampFar: 320,
  // UoH (greenery, nature.js): model trees within this distance, then trees.js's simple ones; ground cover nearer still
  modelTreeNear: 55, coverFar: 58, bushFar: 100,
  // granite tors and scrub (rocks.js): boulder colours (one per boulder, then jittered), scrub colours, placement
  granite: ['#a69d93', '#b0a497', '#9d9890', '#8f8a80'], scrub: ['#6e6f3f', '#7a7446', '#5f6a3a', '#857a52'],
  rockStep: 45, rockKeep: 0.3, rockReliefWeight: 0.06, scrubSpacing: [8, 26],
  rockNear: 160, rockFar: 1000, smallRockFar: 320, scrubFar: 260, // draw distances (m); see docs/style-guide.md, Cost
  treeFill: [5, 9], thicketGap: 5, // metres between trunks where the real trees (treemap.js) leave gaps: in the forest, on open ground
  treeSpacing: [6.2, 19], // trees over the whole campus (OSM maps hardly any): metres between trunks in a grove, in a clearing
  foliageFull: 15, foliageThin: 28, // the ground layer: every plant within `full` m, then thinning over about `thin` m more
  treeFar: 750,                                        // draw trees out to this distance (m); the toolkit's 1600 suits a 1-2 km map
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
  // cast shadows (shadows.js fills these in): maps and matrices for near, far and moving things; how far each reaches
  uShOn: { value: 0 }, uShN: { value: null }, uShF: { value: null }, uShA: { value: null },
  uShMN: { value: new THREE.Matrix4() }, uShMF: { value: new THREE.Matrix4() }, uShMA: { value: new THREE.Matrix4() },
  uShFocus: { value: new THREE.Vector2() }, uShReach: { value: new THREE.Vector2(1, 2) },
  // wind: the direction it blows to (x, z), its strength (0 = still) and the time (main.js advances it)
  uWind: { value: new THREE.Vector4(0.83, 0.56, 1, 0) },
  uClear: { value: 0 }, // metres from the camera to the player (player.js): leaves nearer than that thin out in front of them
};

// Two-tone lighting. One sun; each fragment is lit or in shade with a tight terminator. Shade multiplies the
// surface's own colour (it keeps its hue: red stays red, grass stays green) and never gets brighter than ~60% of lit.
// `shadow` is the cast shadow (0 = in shadow, 1 = lit): sunlight() below.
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

// Cast shadows (UoH, shadows.js). shade(p, n): sunlight on a surface from everything that stands still; sunlight(p, n)
// adds the people and animals. 1 = lit, 0 = in shadow; both fade to lit at the end of their reach. n lifts the point
// off its own surface, so that a wall does not shadow itself.
export const SHADE = /* glsl */`
uniform highp sampler2DShadow uShN, uShF, uShA; uniform mat4 uShMN, uShMF, uShMA; uniform vec2 uShFocus, uShReach; uniform float uShOn;
bool within(vec3 c) { return all(lessThan(abs(c - 0.5), vec3(0.495))); }
float soft(highp sampler2DShadow m, vec3 c, float t) { // 4 looks round the point, each already blended by the card
  return 0.25 * (texture(m, c + vec3(-0.4, -0.95, 0.0) * t) + texture(m, c + vec3(0.95, -0.4, 0.0) * t) + texture(m, c + vec3(0.4, 0.95, 0.0) * t) + texture(m, c + vec3(-0.95, 0.4, 0.0) * t));
}
float shade(vec3 p, vec3 n) {
  float d = distance(p.xz, uShFocus);
  if (uShOn < 0.5 || d > uShReach.y) return 1.0;
  float s = 1.0, w = 1.0 - smoothstep(uShReach.x * 0.8, uShReach.x, d);
  vec3 c = (uShMN * vec4(p + n * 0.07, 1.0)).xyz;
  if (!within(c)) w = 0.0;
  if (w < 1.0) {
    vec3 f = (uShMF * vec4(p + n * 0.45, 1.0)).xyz;
    if (within(f)) s = mix(texture(uShF, f), 1.0, smoothstep(uShReach.y * 0.75, uShReach.y, d));
  }
  return w > 0.0 ? mix(s, soft(uShN, c, 1.0 / float(textureSize(uShN, 0).x)), w) : s;
}
float sunlight(vec3 p, vec3 n) {
  float s = shade(p, n);
  vec3 a = (uShMA * vec4(p + n * 0.03, 1.0)).xyz;
  if (uShOn > 0.5 && s > 0.0 && within(a)) s = min(s, mix(1.0, soft(uShA, a, 1.0 / float(textureSize(uShA, 0).x)), smoothstep(0.5, 0.42, distance(a.xy, vec2(0.5)))));
  return s;
}`;

// Wind (UoH): gusts are broad waves that travel over the ground, so a whole field leans together and then the next.
// off: the vertex relative to its plant's root (m). PLANTS lean from the root; TREES bend slowly, only near the top;
// flutter (0 or 1) adds the small quick movement of leaves.
export const WIND = /* glsl */`
uniform vec4 uWind;
float gustAt(vec2 p) {
  float a = dot(p, uWind.xy), b = dot(p, vec2(-uWind.y, uWind.x)), t = uWind.w;
  float w = 0.5 + 0.5 * sin(a * 0.13 - t * 1.25 + 1.7 * sin(b * 0.05 + t * 0.13));
  return w * (0.3 + 0.7 * (0.5 + 0.5 * sin(a * 0.031 - t * 0.33 + b * 0.022)));
}
vec3 leaves(vec3 off, float g, float ph) { return 0.03 * uWind.z * (0.4 + g) * sin(uWind.w * vec3(3.1, 3.7, 2.7) + off.yzx * 2.7 + ph); }
vec3 swayPlant(vec3 off, vec2 root, float g, float flutter) {
  float h = max(off.y, 0.0), ph = dot(root, vec2(1.7, 2.3));
  float lean = uWind.z * h * h / (h + 0.25) * (0.06 + 0.62 * g + 0.10 * sin(uWind.w * 2.7 + ph));
  off.xz += uWind.xy * lean; off.y -= 0.3 * lean * min(1.0, lean / (h + 0.01));
  return off + flutter * min(h * 2.0, 1.0) * leaves(off, g, ph);
}
vec3 swayTree(vec3 off, vec2 root, float g, float flutter) {
  float k = max(off.y, 0.0) / 7.0, ph = dot(root, vec2(0.7, 1.3)); k *= min(k, 1.0);
  off.xz += uWind.z * k * (uWind.xy * (0.05 + 0.26 * g) + 0.05 * vec2(sin(uWind.w * 1.3 + ph), cos(uWind.w * 1.1 + ph)));
  return off + flutter * leaves(off, g, ph);
}`;

// How a plant or a crowd of small things is shaded and moved, for the two materials below.
// wind: 'plant' | 'tree' | null, leafy: its leaves flutter too.
// shade: 'pixel' (each pixel looks up its own shadow), 'root' (one look at the foot of the plant, for grass) or a number:
// each vertex looks that many metres nearer the sun, so a crown is not blacked out by its own shadow yet still darkens
// away from the sun and under its neighbours.
const plantDefines = ({ wind = null, leafy = false, shade = 'pixel' }) => ({
  ...(wind ? { [wind === 'tree' ? 'WIND_TREE' : 'WIND_PLANT']: 1, FLUTTER: leafy ? '1.0' : '0.0' } : {}),
  ...(shade === 'pixel' ? {} : { VSHADE: 1, ...(shade === 'root' ? { AT_ROOT: 1 } : { TO_SUN: shade.toFixed(2) }) }),
});
const PLANT_VERTEX = /* glsl */`
  uniform vec3 uSunDir;
  ${SHADE}${WIND}
  varying float vShade, vGust;`;
const PLANT_MOVE = /* glsl */`
  vec3 root = m[3].xyz; vGust = 0.0;
  #if defined(WIND_TREE) || defined(WIND_PLANT)
  vGust = gustAt(root.xz);
  #endif
  #ifdef VSHADE
    #ifdef AT_ROOT
    vShade = shade(root + vec3(0.0, 0.3, 0.0), vec3(0.0));
    #else
    vShade = shade(wp.xyz + uSunDir * TO_SUN, vec3(0.0));
    #endif
  #endif
  #ifdef WIND_TREE
  wp.xyz = root + swayTree(wp.xyz - root, root.xz, vGust, FLUTTER);
  #endif
  #ifdef WIND_PLANT
  wp.xyz = root + swayPlant(wp.xyz - root, root.xz, vGust, FLUTTER);
  #endif
  vWorld = wp.xyz;`;
const PLANT_FRAGMENT = /* glsl */`
  varying float vShade, vGust;
  float lightOn(vec3 n) {
    #ifdef VSHADE
    return vShade;
    #else
    return sunlight(vWorld, n);
    #endif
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
export function solidMaterial({ far = 0, near = null, ...plant } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uFar: { value: far }, uNear: { value: near ?? 0 } },
    defines: { ...(far ? { FADE: 1 } : {}), ...(near !== null ? { FADEIN: 1 } : {}), ...plantDefines(plant) },
    vertexColors: true,
    vertexShader: /* glsl */`
      varying vec3 vCol, vN, vWorld;
      ${PLANT_VERTEX}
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
        vec4 wp = m * vec4(position, 1.0);
        ${PLANT_MOVE}
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${SHADE}${FOG}
      varying vec3 vCol, vN, vWorld;
      ${PLANT_FRAGMENT}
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
        vec3 n = normalize(vN), col = vCol;
        #ifdef WIND_PLANT
        col *= 0.96 + 0.16 * vGust; // grass pales as a gust lays it over
        #endif
        gl_FragColor = vec4(fog(twoTone(col, n, lightOn(n)), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// UoH (greenery): the material for the Quaternius nature models (nature.js): a base-colour texture (leaves, grass,
// flowers; alpha-tested cut-outs) or a flat colour (bark), per-instance tint, two-tone light, fog, and a dissolve out
// over the band before `far` metres (FADE, the mirror of solidMaterial's FADEIN). Shares one program per kind.
export function natureMaterial({ map = null, color = '#ffffff', far = 0, alphaTest = 0.5, recolor = false, vcol = false, clear = false, ...plant } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, map: { value: map }, uColor: { value: new THREE.Color(color) }, uFar: { value: far }, uAlphaTest: { value: alphaTest } },
    defines: { ...(map ? { USE_TEX: 1 } : {}), ...(far ? { FADE: 1 } : {}), ...(recolor ? { RECOLOR: 1 } : {}), ...(vcol ? { VCOL: 1 } : {}), ...(clear ? { CLEAR: 1 } : {}), ...plantDefines(plant) },
    side: THREE.DoubleSide, vertexColors: vcol, // vcol (species.js): shade or colour per vertex; aTint: how much of the tree's own colour applies
    vertexShader: /* glsl */`
      varying vec2 vUv; varying vec3 vN, vWorld, vTint;
      #ifdef VCOL
      attribute float aTint;
      #endif
      ${PLANT_VERTEX}
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
        m = m * instanceMatrix;
        #endif
        vTint = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
        vTint = instanceColor;
        #endif
        #ifdef VCOL
        vTint = color * mix(vec3(1.0), vTint, aTint);
        #endif
        vUv = uv;
        vec4 wp = m * vec4(position, 1.0);
        ${PLANT_MOVE}
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${SHADE}${FOG}
      uniform sampler2D map; uniform vec3 uColor; uniform float uFar, uAlphaTest, uClear;
      varying vec2 vUv; varying vec3 vN, vWorld, vTint;
      ${PLANT_FRAGMENT}
      void main() {
        #ifdef FADE
        float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (dither < smoothstep(uFar * 0.9, uFar, distance(vWorld, cameraPosition))) discard;
        #endif
        #ifdef CLEAR
        // leaves between the camera and the player thin out round the line of sight, so a thicket never hides them
        vec3 eye = (viewMatrix * vec4(vWorld, 1.0)).xyz; float reach = uClear + eye.z;
        if (reach > 0.0 && dither > smoothstep(0.7, 1.7, length(eye.xy * uClear / max(0.1, -eye.z) + vec2(0.0, 0.6))) + 1.0 - smoothstep(0.0, 0.5, reach)) discard;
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
        vec3 n = normalize(vN);
        #ifndef VCOL
        if (!gl_FrontFacing) n = -n;
        #endif
        gl_FragColor = vec4(fog(twoTone(col * vTint, n, lightOn(n)), vWorld), 1.0);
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
