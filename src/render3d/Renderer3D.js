import * as THREE from 'three';
import { simToScene, directionToYaw, buildingHeight } from './coords.js';

/**
 * Milestone 0 spike of the 3D view (docs/3d-prototype-plan.md).
 *
 * It draws the current outdoor section of the existing 2D world in 3D:
 * ground, roads, water, buildings as plain boxes, trees and the player. It
 * reads the simulation every frame and never changes it, so movement,
 * collision, discovery and quests behave exactly as in 2D.
 *
 * The art here is placeholder. It exists to measure frame times and to check
 * that the existing game works under a 3D camera.
 */

const COLORS = {
  ground: 0x7d9a52,
  road: 0x8a8580,
  trail: 0xb08a5a,
  water: 0x3d7fb8,
  building: 0xd9cbb0,
  roof: 0xa65a3c,
  landmark: 0xb9a37a,
  trunk: 0x6b4a2e,
  leaves: 0x4f7d3a,
  gulmohar: 0xc8452c,
  player: 0x2f6fd6,
  skin: 0xe0b08a
};

// Camera sits behind (south of) and above the player, so "up" on the keyboard walks away from the camera.
const CAMERA_OFFSET = new THREE.Vector3(0, 230, 250);
const CAMERA_LOOK_HEIGHT = 16;

export class Renderer3D {
  constructor(game, canvas2d) {
    this.game = game;
    this.canvas2d = canvas2d;

    this.canvas = document.createElement('canvas');
    this.canvas.id = 'game-canvas-3d';
    this.canvas.style.display = 'none';
    canvas2d.parentNode.insertBefore(this.canvas, canvas2d.nextSibling);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xbfd6e6, 700, 1800);

    this.camera = new THREE.PerspectiveCamera(45, 1, 2, 4000);

    this.hemi = new THREE.HemisphereLight(0xdbe9ff, 0x6b5a3a, 1.2);
    this.sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.world = new THREE.Group();
    this.scene.add(this.world);
    this.builtSection = null;

    this.playerMesh = this.makePlayer();
    this.scene.add(this.playerMesh);

    // "Press E" hint above the player's head. The 2D game draws this on its
    // canvas; here it is a DOM label so it stays sharp.
    this.prompt = document.createElement('div');
    this.prompt.id = 'prompt-3d';
    Object.assign(this.prompt.style, {
      position: 'fixed', left: '0', top: '0', zIndex: 20, display: 'none',
      padding: '3px 8px', borderRadius: '4px', pointerEvents: 'none',
      font: '600 13px Inter, sans-serif', color: '#fff', background: 'rgba(10,16,28,0.75)',
      transform: 'translate(-50%, -100%)', whiteSpace: 'nowrap'
    });
    document.body.appendChild(this.prompt);
    this.promptText = '';

    this.cameraTarget = new THREE.Vector3();
    this.cameraSnapped = false;
    this.active = false;

    this.resize();
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    window.visualViewport?.addEventListener('resize', this.onResize);
  }

  resize() {
    const w = Math.round(window.visualViewport?.width ?? window.innerWidth);
    const h = Math.round(window.visualViewport?.height ?? window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  }

  /** Show the 3D canvas (outdoors) or hand the screen back to the 2D canvas (interiors). */
  setActive(active) {
    if (this.active === active) return;
    this.active = active;
    this.canvas.style.display = active ? 'block' : 'none';
    this.canvas2d.style.display = active ? 'none' : 'block';
    if (!active) this.prompt.style.display = 'none';
    if (active) this.cameraSnapped = false;
  }

  render() {
    const { worldMap, player, timeSystem } = this.game;

    if (this.builtSection !== worldMap.currentSection) {
      this.buildWorld();
      this.cameraSnapped = false;
    }

    this.updatePlayer(player);
    this.updateCamera(player);
    this.updateLighting(timeSystem);
    this.updatePrompt(player);

    const fade = this.game.transitionFade || 0;
    this.canvas.style.filter = fade > 0 ? `brightness(${(1 - fade).toFixed(2)})` : '';

    this.renderer.render(this.scene, this.camera);
  }

  /** Draw-call and triangle counts for the debug overlay. */
  stats() {
    const info = this.renderer.info.render;
    return [`3D  ${info.calls} draws  ${(info.triangles / 1000).toFixed(1)}k tris`];
  }

  // ---------------------------------------------------------------------------
  // World

  buildWorld() {
    const wm = this.game.worldMap;
    this.disposeGroup(this.world);
    this.builtSection = wm.currentSection;

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(wm.width, wm.height),
      new THREE.MeshLambertMaterial({ color: COLORS.ground })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(wm.width / 2, 0, wm.height / 2);
    this.world.add(ground);

    this.addRoads(wm.roads);
    this.addWater(wm.waterBodies);
    this.addBuildings(wm.locations);
    this.addTrees(wm.denseForestTrees);
    this.addNPCs(wm.npcs);
  }

  /** NPCs are interactable, so they need to be visible: plain markers until Milestone 3. */
  addNPCs(npcs) {
    const body = new THREE.MeshLambertMaterial({ color: 0xe0a030 });
    const geo = new THREE.CapsuleGeometry(5, 10, 3, 8);
    for (const npc of npcs || []) {
      const mesh = new THREE.Mesh(geo, body);
      const p = simToScene(npc.x, npc.y, 10);
      mesh.position.set(p.x, p.y, p.z);
      this.world.add(mesh);
    }
  }

  addRoads(roads) {
    const paved = new THREE.MeshLambertMaterial({ color: COLORS.road });
    const trail = new THREE.MeshLambertMaterial({ color: COLORS.trail });
    for (const [x1, y1, x2, y2, w, isTrail] of roads || []) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) + w; // + w closes the gaps at joins, like round line caps in 2D
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, w), isTrail ? trail : paved);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = -Math.atan2(dy, dx);
      const mid = simToScene((x1 + x2) / 2, (y1 + y2) / 2, isTrail ? 0.4 : 0.6);
      mesh.position.set(mid.x, mid.y, mid.z);
      this.world.add(mesh);
    }
  }

  addWater(waterBodies) {
    const mat = new THREE.MeshLambertMaterial({ color: COLORS.water });
    for (const w of waterBodies || []) {
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.set(w.radiusX, w.radiusY, 1);
      const p = simToScene(w.x, w.y, 0.8);
      mesh.position.set(p.x, p.y, p.z);
      this.world.add(mesh);
    }
  }

  addBuildings(locations) {
    const wall = new THREE.MeshLambertMaterial({ color: COLORS.building });
    const landmark = new THREE.MeshLambertMaterial({ color: COLORS.landmark });
    const roof = new THREE.MeshLambertMaterial({ color: COLORS.roof });
    for (const loc of locations || []) {
      if (loc.isLake) continue;
      const isOpen = loc.isMajorWonder || loc.isGate || loc.isAmphitheatre || loc.isVolleyball || loc.isCheckDam;
      const h = isOpen ? 10 : buildingHeight(loc);
      const body = new THREE.Mesh(new THREE.BoxGeometry(loc.width, h, loc.height), isOpen ? landmark : wall);
      const c = simToScene(loc.x + loc.width / 2, loc.y + loc.height / 2, h / 2);
      body.position.set(c.x, c.y, c.z);
      this.world.add(body);

      if (!isOpen) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(loc.width + 4, 4, loc.height + 4), roof);
        cap.position.set(c.x, h + 2, c.z);
        this.world.add(cap);
      }
    }
  }

  addTrees(trees) {
    if (!trees?.length) return;
    const trunkGeo = new THREE.CylinderGeometry(2, 3, 14, 6);
    const crownGeo = new THREE.IcosahedronGeometry(14, 0);
    const trunkMat = new THREE.MeshLambertMaterial({ color: COLORS.trunk });
    const leafMat = new THREE.MeshLambertMaterial({ color: COLORS.leaves });
    const gulMat = new THREE.MeshLambertMaterial({ color: COLORS.gulmohar });

    const green = trees.filter((t) => t.type !== 'gulmohar');
    const red = trees.filter((t) => t.type === 'gulmohar');

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
    const greenCrowns = new THREE.InstancedMesh(crownGeo, leafMat, Math.max(1, green.length));
    const redCrowns = new THREE.InstancedMesh(crownGeo, gulMat, Math.max(1, red.length));
    greenCrowns.count = green.length;
    redCrowns.count = red.length;

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    trees.forEach((t, i) => {
      const scale = 0.85 + ((t.x * 7 + t.y * 13) % 30) / 100; // stable size variation
      p.set(t.x, 7 * scale, t.y);
      s.setScalar(scale);
      trunks.setMatrixAt(i, m.compose(p, q, s));
    });
    const placeCrowns = (list, mesh) => list.forEach((t, i) => {
      const scale = 0.85 + ((t.x * 7 + t.y * 13) % 30) / 100;
      p.set(t.x, 22 * scale, t.y);
      s.set(scale, scale * 0.9, scale);
      mesh.setMatrixAt(i, m.compose(p, q, s));
    });
    placeCrowns(green, greenCrowns);
    placeCrowns(red, redCrowns);

    this.world.add(trunks, greenCrowns, redCrowns);
  }

  disposeGroup(group) {
    const materials = new Set();
    group.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) materials.add(o.material);
    });
    materials.forEach((mat) => mat.dispose());
    group.clear();
  }

  // ---------------------------------------------------------------------------
  // Player and camera

  makePlayer() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(6, 12, 4, 10), new THREE.MeshLambertMaterial({ color: COLORS.player }));
    body.position.y = 12;
    const head = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 10), new THREE.MeshLambertMaterial({ color: COLORS.skin }));
    head.position.y = 28;
    const nose = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 4), head.material);
    nose.position.set(0, 28, 5); // points along +z, the yaw-0 facing (south)
    g.add(body, head, nose);
    this.playerBody = g;
    return g;
  }

  /** Where the player's feet are in the scene: the middle of the collision box, which is what the 2D game treats as the player's spot on the ground. */
  playerGroundPoint(player) {
    const b = player.getBounds();
    return simToScene(b.x + b.width / 2, b.y + b.height / 2, player.z || 0);
  }

  updatePlayer(player) {
    const p = this.playerGroundPoint(player);
    const bob = player.isMoving ? Math.abs(Math.sin(performance.now() / (player.isSprinting ? 70 : 110))) * 2 : 0;
    this.playerMesh.position.set(p.x, p.y + bob, p.z);
    this.playerMesh.rotation.y = directionToYaw(player.direction);
  }

  updateCamera(player) {
    const p = this.playerGroundPoint(player);
    this.cameraTarget.set(p.x, CAMERA_LOOK_HEIGHT, p.z);
    // In a tall, narrow window (phones) pull back so the same width of campus stays in view.
    const pullBack = Math.min(1.8, Math.max(1, 1 / this.camera.aspect));
    const desired = this.cameraTarget.clone().addScaledVector(CAMERA_OFFSET, pullBack);
    if (!this.cameraSnapped) {
      this.camera.position.copy(desired);
      this.cameraSnapped = true;
    } else {
      this.camera.position.lerp(desired, 0.12);
    }
    this.camera.lookAt(this.cameraTarget);
  }

  updatePrompt(player) {
    const it = player.nearbyInteractable;
    if (!this.active || !it) {
      this.prompt.style.display = 'none';
      return;
    }
    const d = it.data || {};
    const name = d.shortName || d.name || '';
    const verb = it.type === 'location' ? 'Visit' : 'Talk to';
    const text = name ? `E · ${verb} ${name}` : 'E · Interact';
    if (text !== this.promptText) {
      this.prompt.textContent = text;
      this.promptText = text;
    }
    const head = this.playerMesh.position.clone();
    head.y += 40;
    head.project(this.camera);
    const rect = this.canvas.getBoundingClientRect();
    this.prompt.style.left = `${rect.left + (head.x + 1) / 2 * rect.width}px`;
    this.prompt.style.top = `${rect.top + (1 - head.y) / 2 * rect.height}px`;
    this.prompt.style.display = 'block';
  }

  /** Sun height, colour and sky follow the game clock. Placeholder curve; Milestone 3 replaces it. */
  updateLighting(timeSystem) {
    const hour = timeSystem?.hour ?? 12;
    // Daylight from 6:00 to 18:30, peaking at noon.
    const t = (hour - 6) / 12.5;
    const daylight = t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
    const warm = t > 0 && t < 1 ? 1 - Math.min(1, daylight * 1.6) : 0; // strongest at dawn and dusk

    const sunAngle = t * Math.PI;
    const target = this.cameraTarget;
    this.sun.position.set(target.x + Math.cos(sunAngle) * -600, 80 + daylight * 700, target.z - 300);
    this.sun.target.position.copy(target);
    this.sun.intensity = 0.15 + daylight * 2.2;
    this.sun.color.setRGB(1, 0.95 - warm * 0.3, 0.85 - warm * 0.5);

    this.hemi.intensity = 0.35 + daylight * 0.9;

    const day = new THREE.Color(0xbfd6e6);
    const dusk = new THREE.Color(0xe8a878);
    const night = new THREE.Color(0x0b1430);
    const sky = night.clone().lerp(day, Math.min(1, daylight * 1.5)).lerp(dusk, warm * daylight * 1.8);
    this.scene.background = sky;
    this.scene.fog.color.copy(sky);
  }

  dispose() {
    window.removeEventListener('resize', this.onResize);
    window.visualViewport?.removeEventListener('resize', this.onResize);
    this.disposeGroup(this.world);
    this.renderer.dispose();
    this.canvas.remove();
    this.prompt.remove();
    this.canvas2d.style.display = 'block';
  }
}
