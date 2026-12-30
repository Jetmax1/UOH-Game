// person.js: the player as a real modelled person (UoH), replacing the blocky avatar.js figure once loaded.
//
// Model and animations are Quaternius' CC0 "Universal Base Characters" and "Universal Animation Library", slimmed into
// campus/public/models/character/ by tools/assets/prepare-models.mjs. Same interface as avatar.js: { root, pose, bike }.
//
// - Clothes are painted, not modelled: each body vertex takes the region of the bone that moves it most (spine and
//   upper arm to the elbow: T-shirt; pelvis, thighs, calves: trousers; feet: trainers; the rest: the skin texture).
//   The colours come from the palette (shirt, trousers, shoes), so the look stays one place to change.
// - One skinned ShaderMaterial with the world's two-tone light and fog, so the player sits in the scene like
//   everything else (no PBR, no normal maps).
// - On foot: idle, walk, jog and sprint blended by speed, each played at a rate that matches the ground speed so the
//   feet do not slide; a jump loop in the air.
// - On the bike (avatar.js's bicycle): a seated clip as the base pose, the pelvis moved onto the saddle, then
//   two-bone IK puts the feet on the pedals and the hands on the grips, with the knees bending forward and the elbows
//   out, every frame after the mixer.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { U, LIGHT, SHADE, FOG, palette } from './look.js';
import { buildBike, BIKE, buildScooter, SCOOTER } from './avatar.js';

const BASE = 'models/character/';
const SCALE = [0.9, 0.96, 0.9]; // the free kit's build is a superhero: a little slimmer and shorter for a student
const REGION = { skin: 0, shirt: 1, trousers: 2, shoes: 3 };

// on-foot clips and the ground speed (m/s) each one was animated at
const GAIT = [['Idle_Loop', 0], ['Walk_Loop', 1.5], ['Jog_Fwd_Loop', 3.4], ['Sprint_Loop', 6.2]];

// UoH: exported for npcs.js, which dresses each person in their own colours (outfit: { shirt, trousers, shoes })
export function personMaterial(map, { alphaTest = 0, clothes = false, tint = null, outfit = null } = {}) {
  const c = k => new THREE.Color(outfit?.[k] || palette[k]);
  return new THREE.ShaderMaterial({
    uniforms: { ...U, map: { value: map }, uAlphaTest: { value: alphaTest }, uClothes: { value: clothes ? 1 : 0 },
      uShirt: { value: c('shirt') }, uPants: { value: c('trousers') }, uShoes: { value: c('shoes') },
      uTint: { value: new THREE.Color(tint || '#ffffff') }, uTinted: { value: tint ? 1 : 0 } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      attribute float aRegion;
      varying vec2 vUv; varying vec3 vN, vWorld; varying float vRegion, vShade;
      ${SHADE}
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vUv = uv; vRegion = aRegion;
        vec4 wp = modelMatrix * vec4(transformed, 1.0); vWorld = wp.xyz;
        vShade = shade(modelMatrix[3].xyz + vec3(0.0, 1.0, 0.0), vec3(0.0)); // in or out of the shade as a whole: no self-shadow
        vN = normalize(mat3(modelMatrix) * objectNormal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${SHADE}${FOG}
      uniform sampler2D map; uniform float uAlphaTest, uClothes, uTinted; uniform vec3 uShirt, uPants, uShoes, uTint;
      varying vec2 vUv; varying vec3 vN, vWorld; varying float vRegion, vShade;
      void main() {
        vec4 t = texture2D(map, vUv);
        if (t.a < uAlphaTest) discard;
        vec3 col = t.rgb;
        if (uTinted > 0.5) col = uTint * (0.45 + 1.1 * dot(t.rgb, vec3(0.33))); // the kit's hair is grey, made to be tinted
        if (uClothes > 0.5) {
          float r = floor(vRegion + 0.5), fold = 0.9 + 0.25 * clamp(dot(t.rgb, vec3(0.33)) * 3.0 - 0.5, -0.5, 0.5);
          if (r == 1.0) col = uShirt * fold; else if (r == 2.0) col = uPants * fold; else if (r == 3.0) col = uShoes;
        }
        gl_FragColor = vec4(fog(twoTone(col, normalize(vN), vShade), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// region of every body vertex, from its strongest bone (and, for the upper arm, how far along it: short sleeves)
export function paintRegions(mesh) {
  const g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position;
  const bones = mesh.skeleton.bones.map(b => b.name), out = new Float32Array(si.count);
  for (let i = 0; i < si.count; i++) {
    let best = 0, w = -1;
    for (let k = 0; k < 4; k++) { const wk = sw.getComponent(i, k); if (wk > w) { w = wk; best = si.getComponent(i, k); } }
    const n = bones[best] || '';
    let r = REGION.skin;
    if (/^(foot|ball)/.test(n)) r = REGION.shoes;
    else if (/^(pelvis|thigh|calf)/.test(n)) r = REGION.trousers;
    else if (/^(spine|clavicle)/.test(n)) r = REGION.shirt;
    else if (/^upperarm/.test(n) && Math.abs(pos.getX(i)) < 0.4) r = REGION.shirt;
    out[i] = r;
  }
  g.setAttribute('aRegion', new THREE.BufferAttribute(out, 1));
}

// rotate `bone` (in world space) so the direction to `childWorld` points at `target`
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _w = new THREE.Quaternion();
function aim(bone, childWorld, target) {
  const o = bone.getWorldPosition(new THREE.Vector3());
  _a.subVectors(childWorld, o).normalize(); _b.subVectors(target, o).normalize();
  _q.setFromUnitVectors(_a, _b);
  bone.getWorldQuaternion(_w); _w.premultiply(_q);
  bone.parent.getWorldQuaternion(_p).invert();
  bone.quaternion.copy(_p.multiply(_w));
  bone.updateMatrixWorld(true);
}
/** Two-bone IK: upper → mid → end, end to `target`, the middle joint bending toward `pole` (a world direction). */
function reach(upper, mid, end, target, pole) {
  const H = upper.getWorldPosition(new THREE.Vector3()), K = mid.getWorldPosition(new THREE.Vector3()), A = end.getWorldPosition(new THREE.Vector3());
  const a = H.distanceTo(K), b = K.distanceTo(A);
  const toT = new THREE.Vector3().subVectors(target, H), d = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, toT.length()));
  const dir = toT.normalize(), p = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  aim(upper, K, H.clone().addScaledVector(dir, x).addScaledVector(p, h));
  aim(mid, end.getWorldPosition(new THREE.Vector3()), H.clone().addScaledVector(dir, d));
}

export async function loadPerson() {
  const loader = new GLTFLoader();
  const [body, hair, anims] = await Promise.all([
    loader.loadAsync(BASE + 'Superhero_Male_FullBody.gltf'), loader.loadAsync(BASE + 'Hair_SimpleParted.gltf'), loader.loadAsync(BASE + 'anims.glb'),
  ]);
  const root = new THREE.Group(), model = body.scene;
  model.rotation.y = Math.PI; model.scale.set(...SCALE); // the kit faces +z; the game's characters face -z
  root.add(model);

  let skinned = null;
  model.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const map = o.material.map, isBody = o.material.name.includes('Superhero');
    if (isBody) { paintRegions(o); skinned = o; } else o.geometry.setAttribute('aRegion', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count), 1));
    const isHair = o.material.name.includes('Hair'); // the eyebrows share the hair material
    o.material = personMaterial(map, { clothes: isBody, alphaTest: isBody ? 0 : 0.4, tint: isHair ? palette.hair : null });
    o.frustumCulled = false; // skinned bounds do not follow the animation
  });
  // the hair is rigged to the same skeleton: bind it to the body's bones by name
  const bonesByName = new Map(skinned.skeleton.bones.map(b => [b.name, b]));
  const hairMeshes = []; hair.scene.traverse(o => { if (o.isSkinnedMesh) hairMeshes.push(o); }); // collect first: moving them while traversing breaks the walk
  hairMeshes.forEach(o => {
    const bones = o.skeleton.bones.map(b => bonesByName.get(b.name) || b);
    o.bind(new THREE.Skeleton(bones, o.skeleton.boneInverses), o.bindMatrix);
    o.geometry.setAttribute('aRegion', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count), 1));
    o.material = personMaterial(o.material.map, { alphaTest: 0.4, tint: palette.hair });
    o.frustumCulled = false;
    skinned.parent.add(o);
  });

  const bone = n => bonesByName.get(n);
  const B = { pelvis: bone('pelvis'), spine: bone('spine_02'), thighL: bone('thigh_l'), calfL: bone('calf_l'), footL: bone('foot_l'), thighR: bone('thigh_r'), calfR: bone('calf_r'), footR: bone('foot_r'),
    armL: bone('upperarm_l'), foreL: bone('lowerarm_l'), handL: bone('hand_l'), armR: bone('upperarm_r'), foreR: bone('lowerarm_r'), handR: bone('hand_r') };

  // animation: one mixer, every clip as an action; weights are set by hand each frame
  const mixer = new THREE.AnimationMixer(model), act = {};
  for (const clip of anims.animations) { const a = mixer.clipAction(clip); a.play(); a.setEffectiveWeight(0); act[clip.name] = a; }
  const w = Object.fromEntries(Object.keys(act).map(k => [k, 0]));
  const blendTo = (targets, dt) => { // ease every clip's weight toward its target
    for (const k of Object.keys(act)) { w[k] += ((targets[k] || 0) - w[k]) * Math.min(1, dt * 10); act[k].setEffectiveWeight(w[k]); }
  };

  const { bike, wheels, crank } = buildBike(personMaterial.bikeMaterial || (personMaterial.bikeMaterial = new THREE.MeshBasicMaterial()));
  bike.visible = false; root.add(bike);
  const sc = buildScooter(personMaterial.bikeMaterial); sc.scooter.visible = false; root.add(sc.scooter);
  // the bike uses the world's vertex-coloured material: borrowed from the procedural avatar by player.js (setBikeMaterial)
  let roll = 0, pedal = 0;
  const v = new THREE.Vector3(), seat = new THREE.Vector3(), fwd = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);

  function pose(s) {
    const dt = Math.min(0.1, s.dt || 1 / 60), mps = s.mps || 0;
    const onScooter = s.riding && s.vehicle === 'scooter';
    bike.visible = s.riding && !onScooter; sc.scooter.visible = onScooter;
    if (onScooter) {
      for (const wh of sc.wheels) wh.rotation.x -= s.moved / SCOOTER.wheel;
      blendTo({ Sitting_Idle_Loop: 1 }, dt);
    } else if (s.riding) {
      roll += s.moved / 0.34; pedal -= s.moved / (0.34 * 2.4);
      for (const wh of wheels) wh.rotation.x = -roll;
      crank.rotation.x = pedal;
      blendTo({ Sitting_Idle_Loop: 1 }, dt);
    } else if (!s.ground) blendTo({ Jump_Loop: 1 }, dt);
    else { // on foot: the two gait clips either side of the current speed, cross-faded, each at a matching rate
      const t = {};
      let i = 0; while (i < GAIT.length - 1 && mps > GAIT[i + 1][1]) i++;
      if (i === GAIT.length - 1) t[GAIT[i][0]] = 1;
      else { const [n0, v0] = GAIT[i], [n1, v1] = GAIT[i + 1], k = Math.min(1, Math.max(0, (mps - v0) / (v1 - v0))); t[n0] = 1 - k; t[n1] = k; }
      blendTo(t, dt);
      for (const [n, v0] of GAIT) if (v0) act[n].timeScale = Math.max(0.6, Math.min(1.8, mps / v0 || 1));
    }
    model.position.set(0, 0, 0);
    mixer.update(dt);
    root.updateMatrixWorld(true);
    if (!s.riding) return;

    // on the bike: pelvis onto the saddle, a little lean, then feet to pedals and hands to grips (the scooter: its seat,
    // upright, feet on the floorboard)
    const S = onScooter ? SCOOTER : BIKE;
    root.localToWorld(seat.set(S.seat[0], S.seat[1] + 0.06, S.seat[2]));
    B.pelvis.getWorldPosition(v);
    model.position.add(root.worldToLocal(seat.clone()).sub(root.worldToLocal(v.clone())));
    root.updateMatrixWorld(true);
    root.localToWorld(fwd.set(0, 0, -1)).sub(root.getWorldPosition(v)).normalize();
    const lean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3().crossVectors(fwd, down).normalize(), onScooter ? -0.1 : -0.35);
    B.spine.getWorldQuaternion(_w); _w.premultiply(lean); B.spine.parent.getWorldQuaternion(_p).invert(); B.spine.quaternion.copy(_p.multiply(_w)); B.spine.updateMatrixWorld(true);
    for (const [side, thigh, calf, foot] of [[-1, B.thighL, B.calfL, B.footL], [1, B.thighR, B.calfR, B.footR]]) {
      // the left leg (bone _l) is on the rider's left: local -x when facing -z... the model is turned, so use the side its hip is on
      const hip = thigh.getWorldPosition(new THREE.Vector3()), local = root.worldToLocal(hip.clone()), s2 = Math.sign(local.x) || side;
      const pedalW = onScooter ? root.localToWorld(new THREE.Vector3(s2 * SCOOTER.feet[0], SCOOTER.feet[1] + 0.09, SCOOTER.feet[2]))
        : crank.localToWorld(new THREE.Vector3(s2 * 0.15, 0, s2 * BIKE.crank)).add(new THREE.Vector3(0, 0.09, 0));
      reach(thigh, calf, foot, pedalW, fwd);
    }
    for (const [arm, fore, hand] of [[B.armL, B.foreL, B.handL], [B.armR, B.foreR, B.handR]]) {
      const sh = root.worldToLocal(arm.getWorldPosition(new THREE.Vector3())), s2 = Math.sign(sh.x) || 1;
      const grip = onScooter ? root.localToWorld(new THREE.Vector3(s2 * SCOOTER.grips[0], SCOOTER.grips[1], SCOOTER.grips[2]))
        : root.localToWorld(new THREE.Vector3(s2 * 0.29, BIKE.bars[1] + 0.02, BIKE.bars[2] + 0.02));
      const out = root.localToWorld(new THREE.Vector3(s2, -0.6, 0.4)).sub(root.getWorldPosition(new THREE.Vector3())).normalize();
      reach(arm, fore, hand, grip, out);
    }
  }

  return { root, pose, bike, scooter: sc.scooter, setBikeMaterial(m) { for (const v of [bike, sc.scooter]) v.traverse(o => { if (o.isMesh) o.material = m; }); }, person: true };
}
