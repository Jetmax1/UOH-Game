// main.js: load one baked campus (data/<name>.json, pick it with ?data=<name>; default: the offline sample),
// build the world in stages while the HTML loading bar moves, then run the loop.
//
// The world, in drawing terms: sky dome, terrain (one mesh + far plane), building chunks (one draw call per 250 m),
// landmarks, tree cells (one InstancedMesh per prototype per cell), the player. Everything shares the uniforms and
// shader chunks in look.js.
import * as THREE from 'three';
import { makeHeightField, buildTerrain, loadGroundDetail } from './terrain.js';
import { paintGround } from './ground.js';
import { buildStreets } from './streets.js';
import { buildBikeStands } from './bikes.js';
import { loadPerson } from './person.js';
import { loadNature } from './nature.js';
import { buildSigns, buildingNames, nearestBuilding } from './signs.js';
import { buildWalls } from './walls.js';
import { buildBuildings } from './buildings.js';
import { buildTrees } from './trees.js';
import { decodeTrees } from './treemap.js';
import { buildRocks } from './rocks.js';
import { buildSky } from './sky.js';
import { buildShadows, HIGH, PHONE } from './shadows.js';
import { createPlayer } from './player.js';
import { installTouch } from './touch.js';
import { installUI, GAME } from './ui.js';
import { installDiscovery } from './discovery.js';
import { installDebug } from './debug.js';
import { LANDMARKS, buildLandmarks } from './landmarks/index.js';
import { installMinimap } from './minimap.js';
import { createAudio } from './audio.js';
import { buildPeacocks } from './peacocks.js';
import { planLakes, buildWater, steepestBank } from './water.js';
import { startPoints, savedStart, saveStart } from './starts.js';
import { buildPavements } from './pavements.js';
import { planDividers, buildDividers } from './dividers.js';
import { installNpcs, spotFrames, frameAt } from './npcs.js';
import { buildGraph, route, planGoals, turnsOf } from './routes.js';
import { installTips, TIPS, NEXT } from './tips.js';
import { buildWaySigns } from './waysigns.js';
import { toPts, inside, area, closest } from './geom.js';
import { palette, LOW, U } from './look.js';

const $ = id => document.getElementById(id);
const bar = (p, text) => { $('bar').style.transform = `scaleX(${p})`; if (text) $('status').textContent = text; };
const tick = () => new Promise(r => setTimeout(r, 0)); // let the bar paint between build stages
const fail = msg => { $('status').textContent = msg; $('loading').classList.add('error'); throw new Error(msg); };

async function load(name) { // streamed, so the bar moves while the file downloads
  const res = await fetch(`data/${encodeURIComponent(name)}.json`).catch(() => null);
  if (!res || !res.ok) fail(`Could not load data/${name}.json. Run tools/fetch_campus.py first (see README).`);
  const total = +res.headers.get('Content-Length') || 0, reader = res.body.getReader(), parts = [];
  for (let got = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (total) bar(0.4 * got / total);
  }
  return JSON.parse(await new Blob(parts).text());
}

async function main() {
  const canvas = $('view');
  const gl = canvas.getContext('webgl2');
  if (!gl) fail('This needs WebGL 2. Try a recent Chrome, Firefox or Safari.');
  const params = new URLSearchParams(location.search), name = params.get('data') || 'uoh_campus';
  // UoH: a computer drawing in software (no usable graphics card: SwiftShader, llvmpipe; also CI machines) gets the
  // light settings, a low resolution and no close-up model greenery, so it stays playable. ?nature=1 forces it on.
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|softpipe|software/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '');
  // UoH: phones get shorter draw distances and a capped pixel ratio (look.js LOW). ?quality=low|high overrides.
  const quality = params.get('quality') || (software || matchMedia('(pointer: coarse)').matches ? 'low' : 'high');
  if (software) palette.maxPixelRatio = 0.6;
  if (quality === 'low') { Object.assign(palette, LOW); U.uFog.value.set(...palette.fog); } // U was built before LOW
  bar(0.02, `Loading ${name}`);
  // UoH: the real trees, fetched alongside; without them (?trees=0) the scatter alone plants the campus
  const realTrees = name === 'uoh_campus' && params.get('trees') !== '0' ? fetch('data/uoh_trees.bin').then(async res => (res.ok ? decodeTrees(await res.arrayBuffer()) : null)).catch(() => null) : null;
  const data = await load(name);
  const credits = data.credits || [];
  const full = [...(credits.some(c => c.includes('OpenStreetMap')) ? [] : ['© OpenStreetMap contributors']), ...credits].join(' · ');
  // UoH: on narrow screens a one-line credit that opens to the full text when tapped (the OSM credit always shows)
  $('credit').innerHTML = '<span class="short">© OpenStreetMap contributors · Copernicus DEM <u>more</u></span><span class="full"></span>';
  $('credit').querySelector('.full').textContent = full;
  $('credit').addEventListener('click', () => $('credit').classList.toggle('open'));
  const slow = setTimeout(() => bar(0.6, 'Still building: big campuses take a while'), 12000);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, palette.maxPixelRatio ?? 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.3, 9000);

  bar(0.45, 'Terrain and ground'); await tick();
  // UoH: the lakes are dug into the ground first (water.js), so everything else stands on the dug terrain
  const lakes = planLakes(data, makeHeightField(data.terrain).heightAt);
  const field = makeHeightField(data.terrain, lakes.carve), { heightAt } = field;
  const dividerPlan = planDividers(data); // UoH: the middles of the dual roads, their gaps, zebra crossings and speed breakers
  const ground = paintGround(data, field, renderer, { dividers: dividerPlan, nearSize: palette.nearSize ?? 2048, nearScale: palette.nearScale ?? 4, max: palette.groundMax ?? 4096 });
  const terrain = buildTerrain(field, ground.texture, ground.near);
  scene.add(terrain);
  // UoH: close-up ground detail (asphalt, pavers, pavement, gravel); the game runs fine without it if it fails
  const groundDetailReady = ground.near?.classes ? loadGroundDetail(terrain, renderer).catch(e => { console.warn('ground detail not loaded', e); return false; }) : Promise.resolve(false);
  const water = buildWater(lakes, heightAt, { far: quality === 'low' ? 110 : 160 });
  scene.add(water.group);

  bar(0.6, 'Buildings'); await tick();
  const buildings = buildBuildings(data, heightAt, new Set(Object.keys(LANDMARKS)));
  const landmarks = buildLandmarks(buildings.records, heightAt, data.markers);
  const walls = buildWalls(data, heightAt); // UoH: the campus boundary wall and its gates
  scene.add(walls.group);
  scene.add(buildings.group, landmarks.group);

  bar(0.7, 'Rocks and scrub'); await tick();
  // UoH: where to start: the title screen offers the start points; ?start=<key> picks one from a link
  const roadSegs = data.paths.filter(p => p.k === 'road').map(p => ({ w: p.w, pts: toPts(p.p) }));
  const onRoad = (x, z) => roadSegs.some(r => r.pts.some((q, i) => i && closest(x, z, ...r.pts[i - 1], ...q)[2] < (r.w / 2 + 0.6) ** 2));
  const starts = startPoints(data, { inBuilding: (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z)), wet: (x, z) => !!lakes.lakeAt(x, z), onRoad });
  // keep each start spot clear of boulders, scrub and trees, so the first view is the place, not a bush
  const startClear = (x, z) => starts.some(q => Math.hypot(x - q.x, z - q.z) < 9);
  // and no tree between a start and the entrance or gate it frames, nor in the middle of a group of people (npcs.js)
  const frames = spotFrames(data, { blocked: (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z)) || !!lakes.lakeAt(x, z) || onRoad(x, z) });
  const treeClear = (x, z) => startClear(x, z) || frameAt(frames, x, z) || starts.some(q => { const e = q.edge || q.gate; return e && closest(x, z, q.x, q.z, ...e)[2] < 49; });
  // UoH: Buffalo Lake Cliff (the climbers' name), on the lake's steepest bank
  const buffalo = lakes.lakes.find(l => l.name === 'Buffalo Lake');
  const rocks = buildRocks(data, heightAt, buildings, ground, { avoid: (x, z) => landmarks.clearAt(x, z) || startClear(x, z), lakes, cliffs: buffalo ? [steepestBank(buffalo, heightAt)] : [] });
  scene.add(rocks.group);

  bar(0.8, 'Trees and sky'); await tick();
  // UoH: bike stands first, so trees and lamps keep clear of them
  const bikes = buildBikeStands(data, heightAt, buildings); // bike stands with a ride prompt
  const dividers = buildDividers(dividerPlan, heightAt);
  const trees = buildTrees(data, heightAt, buildings, ground, (x, z) => rocks.occupied(x, z) || bikes.occupied(x, z) || landmarks.clearAt(x, z) || treeClear(x, z), await realTrees, dividers.shrubs);
  const treeTextures = trees.bake(renderer, quality === 'low' ? 98 : 176); // the pictures of the far trees
  const sky = buildSky();
  const streets = buildStreets(data, heightAt, buildings, bikes.occupied, dividerPlan.inBand); // UoH (polish): street lamps
  // UoH: raised pavements with kerbs along the roads 6 m and wider
  const pavements = buildPavements(data, heightAt, buildings, { wet: (x, z) => !!lakes.lakeAt(x, z), dividers: dividerPlan, stripes: dividers.stripes });
  scene.add(dividers.group, trees.group, sky.mesh, streets.group, bikes.group, pavements.group);

  // ground you can stand on above the terrain: boulders, and landmarks you can climb (the amphitheatre's seats)
  const standOn = (x, z) => Math.max(rocks.surfaceAt(x, z), landmarks.surfaceAt(x, z), pavements.surfaceAt(x, z), dividers.surfaceAt(x, z));
  const player = createPlayer({ camera, dom: canvas, heightAt, buildings, surfaceAt: standOn, trunkAt: trees.trunkAt, wallAt: walls.blocked, deepAt: water.deepAt, kerbAt: dividers.kerbAt });
  scene.add(player.rig);
  // spawn at data.spawn (UoH: just inside the Main Gate) or the origin, at the nearest point outside every
  // building (spiral search)
  const sp = data.spawn || { x: 0, z: 0 };
  for (let k = 0, a = 0; k < 400; k++, a += 0.7) {
    const r = k * 0.8, x = sp.x + Math.cos(a) * r, z = sp.z + Math.sin(a) * r;
    if (!buildings.grid.at(x, z).some(b => inside(b.rings, x, z))) { player.go(x, z); break; }
  }
  if (sp.yaw != null) player.look(sp.yaw);
  // UoH: sound (all made in code, audio.js) and the campus's peacocks (peacocks.js), which call through it
  const audio = createAudio({ data, heightAt, blocked: ground.blocked, surfaceAt: standOn });
  const campusRings = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts));
  const peacocks = buildPeacocks({
    audio, count: quality === 'low' ? 14 : 24, far: quality === 'low' ? 110 : 150,
    groundAt: (x, z) => Math.max(heightAt(x, z), standOn(x, z)),
    free: (x, z) => (!campusRings.length || campusRings.some(r => inside(r, x, z))) && !ground.blocked(x, z) && !buildings.grid.at(x, z).some(b => inside(b.rings, x, z)) && !landmarks.clearAt(x, z) && !trees.trunkAt(x, z, 0.6) && !bikes.occupied(x, z),
  });
  scene.add(peacocks.group);
  // Q rings the bicycle's bell (or sounds the scooter's horn)
  addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat && started && ui?.state === 'play' && player.state.riding) audio.bell(player.state.vehicle); });
  const touch = installTouch({ player, dom: canvas, hint: $('hint') });
  // UoH: the modelled person (CC0, Quaternius) loads in the background and replaces the simple figure when ready
  // UoH: the modelled trees and ground cover (CC0, Quaternius) load in the background too
  let nature = null;
  const inBuildingAt = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const natureReady = software && params.get('nature') !== '1' ? Promise.resolve(false) : loadNature({ data, heightAt, buildings, trees, treeTextures, lakes, rocks, avoid: (x, z) => viewClear(x, z),
    // low plants grow on any open campus ground, the start spots and the people's lawns included
    open: (x, z) => !ground.blocked(x, z) && campusRings.some(r => inside(r, x, z)) && !inBuildingAt(x, z) && !landmarks.clearAt(x, z) && !rocks.occupied(x, z, 1.05) && !bikes.occupied(x, z),
    free: (x, z) => !ground.blocked(x, z) && !inBuildingAt(x, z) && !landmarks.clearAt(x, z) && !rocks.occupied(x, z) && !bikes.occupied(x, z) && !npcs?.clearAt(x, z) && !startClear(x, z) })
    .then(n => { nature = n; scene.add(n.group); info.nature = n.stats; return true; })
    .catch(e => { console.warn('nature models not loaded; keeping the simple trees', e); return false; });
  // UoH: name boards, direction signs and warning signs (text drawn once the font has loaded)
  const names = buildingNames(data);
  const signsReady = buildSigns({ data, heightAt, buildings, free: (x, z) => !inBuildingAt(x, z) && !landmarks.clearAt(x, z) && !trees.trunkAt(x, z, 1) && !bikes.occupied(x, z) && !rocks.occupied(x, z) })
    .then(s => { scene.add(s.group); info.signs = s.stats; return s; })
    .catch(e => { console.warn('signs not built', e); return null; });
  const personReady = loadPerson().then(p => { player.setAvatar(p); return true; }).catch(e => { console.warn('person model not loaded; keeping the simple figure', e); return false; });
  // UOH Stories: the title screen first (a slow flyover behind it), then the walk. ?title=0 skips it (tests, dev).
  let started = params.get('title') === '0';
  let ui = null;
  // UoH (first five minutes): the road and path network, where each tip's trip ends, and the tips themselves
  const graph = buildGraph(data);
  const igmStart = starts.find(s => s.key === 'igm');
  const walkable = (x, z) => !inBuildingAt(x, z) && !rocks.occupied(x, z, 1.1) && !lakes.lakeAt(x, z) && !trees.trunkAt(x, z, 0.9);
  const goals = planGoals({ data, graph, lakes, heightAt, clear: walkable, ground: (x, z) => Math.max(heightAt(x, z), standOn(x, z)), lookouts: rocks.lookouts, from: igmStart ? [igmStart.x, igmStart.z] : [data.spawn.x, data.spawn.z] });
  // the lake's reveal: no reeds or bushes between the trip's goal and the water
  function viewClear(x, z) { const g = goals.buffalo_lake; return !!g && Math.hypot(x - (g.x + g.shore[0]) / 2, z - (g.z + g.shore[1]) / 2) < 11; }
  const tips = installTips({ goals, routeTo: (ax, az, bx, bz) => route(graph, ax, az, bx, bz).pts, getUI: () => ui });
  scene.add(tips.group);
  // signposts at the turns of the first trip (library to Buffalo Lake), so nobody has to stop at every fork
  if (igmStart && goals.buffalo_lake) {
    const r = route(graph, igmStart.x, igmStart.z, goals.buffalo_lake.x, goals.buffalo_lake.z);
    scene.add(buildWaySigns(turnsOf(graph, r.pts), 'BUFFALO LAKE', { heightAt, ok: (x, z) => walkable(x, z) && !onRoad(x, z) }));
  }
  const discovery = installDiscovery({ places: data.places, player, onFind: p => {
    // a discovery can suggest the next place (the lake: its cliff; the Administration Building: the megalithic site)
    const next = NEXT[p.key] && goals[NEXT[p.key]] ? NEXT[p.key] : null;
    tips.setOffer(next);
    ui?.found(p, next ? { label: TIPS[next].label } : null, next ? TIPS[next].text : '');
    if (next) setTimeout(() => { if (tips.offer === next) tips.setOffer(null); }, 9000);
  } });
  // UoH: the minimap and campus map (drawn once from the map data; hand-built landmarks picked out)
  const minimap = installMinimap({ data, quality, highlight: new Set(Object.keys(LANDMARKS)) });
  const linked = starts.find(s => s.key === params.get('start'))?.key;
  const goTo = key => {
    const s = starts.find(q => q.key === key) || starts[0];
    if (!s) return;
    player.go(s.x, s.z); player.look(s.yaw);
    if (!linked) saveStart(s.key);
  };
  let hintWatch = 0;
  function showHint(ms = 25000) {
    const hint = $('hint'), s0 = { x: player.pos.x, z: player.pos.z }, t0 = performance.now();
    hint.classList.remove('gone'); clearInterval(hintWatch);
    hintWatch = setInterval(() => {
      if (Math.hypot(player.pos.x - s0.x, player.pos.z - s0.z) > 15 || performance.now() - t0 > ms) { hint.classList.add('gone'); clearInterval(hintWatch); }
    }, 500);
  }
  ui = installUI({ player, credits, discovery, minimap, audio, starts, start: linked || savedStart(), tips, onPin: () => { tips.pinOffer(); if (talking) onSay(talking); },
    onStart: key => { if (!started || linked) goTo(key); started = true; showHint(); }, onHelp: () => showHint(15000) });
  // UoH: people at the canteens and the library (loaded only when the player first comes near one)
  // who is talking to the player: their line, and the tip they give (pinnable while they talk)
  let talking = null, npcOffer = null;
  const onSay = p => {
    talking = p;
    if (!p) { ui.say(null); if (npcOffer && tips.offer === npcOffer) tips.setOffer(null); npcOffer = null; return; }
    const k = p.tip ? tips.setOffer(p.tip) : null;
    npcOffer = k;
    ui.say(p.name, k ? TIPS[k].text : p.say, k ? { label: TIPS[k].label, pinned: tips.pinned === k } : null);
  };
  const npcs = installNpcs({ data, heightAt, ui, quality, onSay, blocked: (x, z) => inBuildingAt(x, z) || !!lakes.lakeAt(x, z) || onRoad(x, z) });
  scene.add(npcs.group);
  if (started) { started = false; ui.start(); }
  document.title = `${GAME.name} · a walk around the University of Hyderabad`;
  // the controls hint: shown when play begins (and again from Help: ? or H), it fades once the player has walked a
  // little way or after a while

  // place names: the smallest named area under the player, at most 4 times a second
  const named = data.areas.filter(a => a.name).map(a => ({ name: a.name, rings: a.rings.map(toPts) })).map(a => ({ ...a, size: Math.abs(area(a.rings[0])) })).sort((a, b) => a.size - b.size);
  let placeAt = 0;
  const place = t => {
    if (t - placeAt < 250) return; placeAt = t;
    // UoH: the building beside the player by its real name (unnamed ones, only when right next to them, as what they
    // are), else the named area around them
    const p = player.pos, nb = nearestBuilding(buildings, names, p.x, p.z, 18);
    const label = nb?.name || (nb && nearestBuilding(buildings, names, p.x, p.z, 6) ? 'University building' : '');
    $('place').textContent = label || named.find(a => inside(a.rings, p.x, p.z))?.name || '';
    // UoH: standing on top of Buffalo Lake Cliff: say so, once a visit
    for (const l of rocks.lookouts) {
      const d = Math.hypot(p.x - l.x, p.z - l.z);
      if (d < 4 && p.y > l.y - 1.2 && !l.here && started && ui.state === 'play') { l.here = true; ui.note('Lookout', 'Buffalo Lake Cliff', 'Campus climbers call the rock face here the Buffalo Lake Cliff. The whole lake is below you.'); }
      else if (d > 15) l.here = false;
    }
  };

  // UoH: at a bike stand, on foot, while playing: offer a ride
  let promptAt = 0, promptShown = '';
  const prompt = t => {
    if (t - promptAt < 200) return; promptAt = t;
    const at = started && ui.state === 'play' && !player.state.riding ? bikes.near(player.pos.x, player.pos.z) : null;
    // with a trip pinned, the stand says why a bicycle helps
    const why = tips.pinned ? ` · quicker to ${TIPS[tips.pinned].label}` : '';
    const html = at ? (touch.active ? `Tap <kbd>🚲</kbd> bicycle or <kbd>🛵</kbd> scooter${why}` : `<kbd>E</kbd> Bicycle &nbsp; <kbd>R</kbd> Scooter${why}`) : '';
    if (html === promptShown) return;
    promptShown = html; $('prompt').innerHTML = html; $('prompt').hidden = !html;
  };

  const resize = () => {
    const w = innerWidth || 1280, h = innerHeight || 800; // a hidden pane can report 0x0
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  // UoH: cast shadows (shadows.js), except when drawing in software; ?shadows=0 turns them off to compare
  const shadows = software || params.get('shadows') === '0' ? null : buildShadows({ renderer, settings: quality === 'low' ? PHONE : HIGH, heightAt, trees,
    solids: () => [buildings.group, landmarks.group, walls.group, rocks.group, streets.group, bikes.group], actors: () => [player.rig, npcs.group, peacocks.group] });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) U.uWind.value.z = 0.25; // a breath of wind only

  let orbit = 2.2;
  const frame = (dt, draw = true) => {
    player.update(dt);
    water.update(dt);
    U.uWind.value.w += dt;
    U.uClear.value = started && !window.toolkit?.freeCam ? player.state.camDist - 0.4 : 0;
    const fc = window.toolkit?.freeCam; // debug: a free camera { pos: [x, y, z], at: [x, y, z] }
    if (fc) { camera.position.set(...fc.pos); camera.lookAt(...fc.at); }
    else if (!started) { // behind the title: circle the academic core and Buffalo Lake, slowly
      orbit += dt * 0.035;
      const x = 40 + Math.cos(orbit) * 420, z = 20 + Math.sin(orbit) * 420;
      camera.position.set(x, heightAt(x, z) + 150, z); camera.lookAt(40, heightAt(40, 20) + 10, 20);
    }
    sky.update(camera.position); trees.update(camera.position); rocks.update(camera.position); streets.update(camera.position); pavements.update(camera.position); dividers.update(camera.position); bikes.update(camera.position); walls.update(camera.position); nature?.update(camera.position); terrain.userData.update(camera.position);
    place(performance.now());
    prompt(performance.now());
    if (started && ui.state === 'play') discovery.update(performance.now());
    // the peacocks keep clear of the player: further on a bike, further still on a scooter
    const st = player.state, playing = started && ui.state === 'play';
    npcs.update(dt, player.pos.x, player.pos.z, { playing, onFoot: !st.riding });
    tips.update(performance.now(), player, camera, { found: discovery.found });
    peacocks.update(dt, player.pos.x, player.pos.z, { playing, threat: st.vehicle === 'scooter' ? 12 : st.riding ? 9 : st.sprint ? 7 : 4.5 });
    audio.update(dt, { camera, player, mode: !started ? 'title' : playing ? 'play' : 'paused' });
    ui.tick(performance.now());
    if (!draw) return;
    shadows?.update(camera, player.pos);
    renderer.render(scene, camera);
  };
  const info = { name, quality, software, ground: ground.near, buildings: buildings.stats, landmarks: landmarks.stats, rocks: rocks.stats, trees: trees.stats, streets: streets.stats, bikes: bikes.stats, walls: walls.stats, peacocks: peacocks.stats, water: water.stats, pavements: pavements.stats, dividers: dividers.stats };
  installDebug({ renderer, frame, player, heightAt, info });
  window.toolkit.rocks = rocks; // UoH: rocks.surfaceAt / occupied, for checks from the console
  window.toolkit.standOn = standOn; // UoH: everything above the terrain you can stand on (rocks, the amphitheatre)
  window.toolkit.ui = ui;       // ui.start() skips the title from a script; ui.start('igm') starts at a start point
  window.toolkit.starts = starts;
  window.toolkit.discovery = discovery;
  window.toolkit.terrain = terrain;
  window.toolkit.bikes = bikes;
  window.toolkit.walls = walls;
  window.toolkit.minimap = minimap;
  window.toolkit.audio = audio;
  window.toolkit.water = water;
  window.toolkit.lakes = lakes;
  window.toolkit.peacocks = peacocks;
  window.toolkit.personReady = personReady;
  window.toolkit.natureReady = natureReady;
  Object.defineProperty(window.toolkit, 'nature', { get: () => nature }); // toolkit.nature.foliage: the ground layer
  window.toolkit.groundDetailReady = groundDetailReady;
  window.toolkit.pavements = pavements;
  window.toolkit.dividers = Object.assign(dividers, { plan: dividerPlan });
  window.toolkit.shadows = shadows;
  window.toolkit.wind = U.uWind.value; // x, z direction, strength, time
  window.toolkit.npcs = npcs;
  window.toolkit.tips = tips;
  window.toolkit.goals = goals;
  window.toolkit.graph = graph;
  groundDetailReady.then(ok => { if (ok) pavements.setTexture(terrain.userData.material.uniforms.uDS.value); });
  window.toolkit.signsReady = signsReady;
  window.toolkit.layers = () => ({ trees: trees.group, rocks: rocks.group, nature: nature?.group, streets: streets.group, buildings: buildings.group }); // debug: switch layers off to measure them
  console.info('toolkit: built', info);

  let last = performance.now();
  renderer.setAnimationLoop(t => { frame(Math.min(0.1, (t - last) / 1000)); last = t; });
  clearTimeout(slow);
  bar(1, '');
  $('loading').classList.add('done');
}

main().catch(e => { console.error(e); if (!$('loading').classList.contains('error')) fail(`Something went wrong: ${e.message}`); });
