// impostors.js: the trees beyond the close-up ones, drawn as pictures of the real models (UoH).
//
// At load every kind of tree (species.js) is photographed once from 8 sides into one texture. A distant tree is then a
// single upright card that turns to the camera and shows the side it should: two triangles instead of two thousand, so
// the far groves keep their true shapes. The picture holds no light: it stores which way each leaf faces and how deep in
// the crown it lies, and the card is lit by the same sun, shadows and haze as everything else.
import * as THREE from 'three';
import { U, LIGHT, SHADE, FOG } from './look.js';

const VIEWS = 8;

/** Draw every kind from every side: columns are views, rows are kinds. red, green: facing (x, z); blue: depth in the
 *  crown (above 0.5) or the bark (below); alpha: cover. */
export function bakeTrees(renderer, kinds, atlas, bark, tile = 160) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, VIEWS, kinds.length, 0, 0, 40), used = [];
  cam.position.z = 20;
  const material = (map, leaf) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, blending: THREE.NoBlending, vertexColors: true, defines: leaf ? { LEAF: 1 } : {}, uniforms: { map: { value: map }, uBark: { value: 1 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN, vC; varying float vY; void main() { vY = position.y; vUv = uv; vN = normal; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`uniform sampler2D map; varying vec2 vUv; varying vec3 vN, vC; varying float vY;
      void main() {
        if (vY < 0.0) discard; // the buried foot of the trunk would show in the tile below
        vec4 t = texture2D(map, vUv);
        vec3 n = normalize(vN);
        #ifdef LEAF
        if (t.a < 0.4) discard;
        float k = 0.55 + 0.45 * clamp(max(vC.r, vC.g) * t.r / 1.3, 0.0, 1.0);
        #else
        float k = 0.45 * t.r;
        #endif
        gl_FragColor = vec4(n.x * 0.5 + 0.5, n.z * 0.5 + 0.5, k, 1.0);
      }`,
  });
  const wood = material(bark, false), leaves = material(atlas, true);
  kinds.forEach((k, row) => { for (let v = 0; v < VIEWS; v++) for (const [geo, mat] of [[k.bark, wood], [k.leaf, leaves]]) {
    const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.frustumCulled = false;
    // turned so that side v faces the camera, squeezed into its tile with a little margin
    m.matrix.makeTranslation(v + 0.5, row + 0.01, 0).multiply(new THREE.Matrix4().makeScale(0.49 / k.R, 0.98 / k.H, 0.49 / k.R)).multiply(new THREE.Matrix4().makeRotationY(-v / VIEWS * Math.PI * 2));
    scene.add(m); used.push(m);
  } });
  const target = new THREE.WebGLRenderTarget(tile * VIEWS, tile * kinds.length, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const was = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
  renderer.setClearColor(was, alpha);
  wood.dispose(); leaves.dispose();
  return target.texture;
}

/** The card every far tree is drawn with: x -1..1 (half-widths), y 0..1 (heights). Per tree: aKind, colour, matrix. */
export function cardGeometry() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0), 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 6, 0), 11);
  return g;
}

export function impostorMaterial(kinds, { far, near = 0 }) {
  const n = kinds.length;
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, defines: { KINDS: n, VIEWS: VIEWS.toFixed(1) },
    uniforms: { ...U, uFar: { value: far }, uNear: { value: near }, uAtlas: { value: null },
      uSize: { value: kinds.map(k => new THREE.Vector2(k.R / 0.98, k.H / 0.98)) }, uBark: { value: kinds.map(k => new THREE.Color(k.spec.bark)) } },
    vertexShader: /* glsl */`
      attribute float aKind;
      uniform vec3 uSunDir; uniform vec2 uSize[KINDS]; uniform vec3 uBark[KINDS];
      ${SHADE}
      varying vec3 vWorld, vCrown, vBark; varying vec2 vUv, vTurn; varying float vView, vKind, vShade;
      void main() {
        mat4 m = modelMatrix * instanceMatrix;
        int k = int(aKind + 0.5);
        vec3 root = m[3].xyz, to = cameraPosition - root; float s = length(m[0].xyz), d = max(length(to.xz), 0.01);
        vec2 dir = to.xz / d; // toward the camera
        vTurn = vec2(m[0].x, -m[0].z) / s; // the tree's own turn: cos, sin
        float a = atan(dir.x, dir.y) - atan(vTurn.y, vTurn.x);
        vView = a / 6.2831853 * VIEWS;
        float tilt = 0.6 * atan(max(to.y, 0.0), d); // seen from above, lean back a little to face the camera
        vec3 up = vec3(-dir.x * sin(tilt), cos(tilt), -dir.y * sin(tilt));
        vec2 size = uSize[k] * s;
        vec3 p = root + vec3(dir.y, 0.0, -dir.x) * position.x * size.x + up * position.y * size.y;
        vWorld = p; vUv = vec2(position.x * 0.5 + 0.5, position.y); vKind = aKind; vCrown = instanceColor; vBark = uBark[k];
        vShade = shade(root + vec3(0.0, size.y * 0.6, 0.0) + uSunDir * (size.x + 1.0), vec3(0.0));
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D uAtlas; uniform float uFar, uNear;
      varying vec3 vWorld, vCrown, vBark; varying vec2 vUv, vTurn; varying float vView, vKind, vShade;
      void main() {
        float dist = distance(vWorld, cameraPosition);
        // the same dither as look.js's materials: far trees fade out, and close ones hand over to the models
        float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float fade = smoothstep(uFar * 0.85, uFar, dist);
        if (fade > 0.0 && dither < fade) discard;
        if (uNear > 0.0 && dither >= smoothstep(uNear * 0.9, uNear, dist)) discard;
        // between two sides, a short dithered change from one picture to the next
        float other = fract(52.9829189 * fract(dot(gl_FragCoord.yx + 37.0, vec2(0.06711056, 0.00583715))));
        float side = mod(floor(vView) + step(other, smoothstep(0.3, 0.7, fract(vView))), VIEWS);
        vec2 scale = vec2(1.0 / VIEWS, 1.0 / float(KINDS)), dx = dFdx(vUv) * scale, dy = dFdy(vUv) * scale;
        vec4 t = textureGrad(uAtlas, (vec2(side, floor(vKind + 0.5)) + clamp(vUv, 0.01, 0.99)) * scale, dx, dy);
        if (t.a < 0.36) discard;
        t.rgb = clamp(t.rgb / t.a, 0.0, 1.0); // the empty background is black: take it back out of the soft edges
        vec2 f = t.rg * 2.0 - 1.0;
        vec3 n = normalize(vec3(f.x * vTurn.x + f.y * vTurn.y, sqrt(max(0.0, 1.0 - dot(f, f))), -f.x * vTurn.y + f.y * vTurn.x));
        vec3 col = t.b > 0.5 ? vCrown * clamp((t.b - 0.55) / 0.45, 0.0, 1.0) * 1.3 : vBark * t.b / 0.45;
        gl_FragColor = vec4(fog(twoTone(col, n, vShade), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
