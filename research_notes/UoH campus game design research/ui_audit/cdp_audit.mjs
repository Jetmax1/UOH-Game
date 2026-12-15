// Read-only UI measurement harness: serves an existing build folder over HTTP and drives headless Edge via CDP.
// Usage: node cdp_audit.mjs <distDir> <outDir> <browserExe>
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
const BROWSER = process.argv[4];
const PORT = 8765, DBG = 9333;
fs.mkdirSync(OUT, { recursive: true });

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.map': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const fp = path.join(DIST, p);
  if (!fp.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  fs.readFile(fp, (err, data) => {
    if (err) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1');

const profile = path.join(OUT, 'browser-profile');
const browser = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--mute-audio', `--remote-debugging-port=${DBG}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(url, opts) {
  for (let i = 0; i < 60; i++) { try { const r = await fetch(url, opts); return await r.json(); } catch (e) { await sleep(250); } }
  throw new Error('CDP not reachable');
}

const results = {};
try {
  const target = await getJSON(`http://127.0.0.1:${DBG}/json/new?about:blank`, { method: 'PUT' });
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
  });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) return { error: r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || '') };
    return r.result.value;
  };
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
  };

  await send('Page.enable'); await send('Runtime.enable');

  const MEASURE = `(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 60; i++) { const b = document.getElementById('btn-start-play'); if (b && b.getBoundingClientRect().width > 0) break; await sleep(250); }
    document.getElementById('btn-start-play')?.click();
    await sleep(2200);
    const vis = el => { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
    const rect = el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const q = s => document.querySelector(s);
    const btns = [...document.querySelectorAll('.hud-action-btn')].filter(vis).map(b => ({ id: b.id, ...rect(b), fs: getComputedStyle(b).fontSize }));
    const rows = [...new Set(btns.map(b => b.y))].length;
    const sels = ['#game-hud', '#hud-quest-ticker', '.stamina-wrapper', '#minimap-container', '#campus-chat-dock', '#mobile-dpad', '#mobile-action-buttons', '#toast-container'];
    const layout = {};
    for (const s of sels) { const e = q(s); layout[s] = e ? { visible: vis(e), ...rect(e) } : null; }
    const overlap = (a, b) => { const A = q(a), B = q(b); if (!vis(A) || !vis(B)) return null; const r1 = A.getBoundingClientRect(), r2 = B.getBoundingClientRect(); const w = Math.max(0, Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left)); const h = Math.max(0, Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top)); return Math.round(w * h); };
    const mobileBtns = [...document.querySelectorAll('.mobile-btn')].filter(vis).map(b => ({ id: b.id, ...rect(b) }));
    const canvas = q('#game-canvas');
    return {
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, coarse: matchMedia('(pointer: coarse)').matches },
      fontsOk: document.fonts ? document.fonts.check('8px "Press Start 2P"') : null,
      hudHeight: Math.round(q('#game-hud').getBoundingClientRect().height),
      hudShareOfViewportPct: Math.round(100 * q('#game-hud').getBoundingClientRect().height / innerHeight),
      hudButtonRows: rows, visibleHudButtons: btns.length,
      hudBtnHeights: [...new Set(btns.map(b => b.h))], hudBtnFontSizes: [...new Set(btns.map(b => b.fs))],
      layout, mobileBtns,
      overlaps: { minimap_vs_mobileActions: overlap('#minimap-container', '#mobile-action-buttons'), chat_vs_dpad: overlap('#campus-chat-dock', '#mobile-dpad'), hud_vs_toast: overlap('#game-hud', '#toast-container'), minimap_vs_hud: overlap('#minimap-container', '#game-hud'), chat_vs_mobileActions: overlap('#campus-chat-dock', '#mobile-action-buttons') },
      canvas: canvas ? { backingW: canvas.width, backingH: canvas.height, cssW: canvas.clientWidth, cssH: canvas.clientHeight } : null
    };
  })()`;

  const BEHAVIOUR = `(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const q = s => document.querySelector(s);
    const key = async (k, code) => { window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code, bubbles: true })); await sleep(200); window.dispatchEvent(new KeyboardEvent('keyup', { key: k, code, bubbles: true })); await sleep(150); };
    const gm = () => ({ open: !q('#generic-modal').classList.contains('hidden'), phone: !!q('#generic-modal .phone-device-frame'), idCard: !!q('#generic-modal .student-id-card'), settings: !!q('#btn-close-settings') });
    const out = {};
    await key('p', 'KeyP');
    out.afterPressingP = gm();
    out.focusAfterOpen = document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null;
    out.dialogRoles = document.querySelectorAll('[role=dialog],[aria-modal]').length;
    const t0 = q('#hud-time').textContent; await sleep(3000); const t1 = q('#hud-time').textContent;
    out.clockWhileModalOpen = { before: t0, after3s: t1, advanced: t0 !== t1 };
    await key('Escape', 'Escape');
    out.afterEscWithIdCardOpen = gm();
    await key('Escape', 'Escape');
    out.afterSecondEsc = gm();
    // open the map with M, then press Escape: does Escape close the map?
    await key('m', 'KeyM');
    out.mapOpenAfterM = !q('#map-modal').classList.contains('hidden');
    await key('Escape', 'Escape');
    out.afterEscWithMapOpen = { mapStillOpen: !q('#map-modal').classList.contains('hidden'), settingsOpened: gm() };
    await key('Escape', 'Escape'); await key('m', 'KeyM');
    // stacking: open phone via button, expand chat, see what is on top at the chat centre
    q('#btn-phone')?.click(); await sleep(300);
    if (q('#campus-chat-dock').classList.contains('minimized')) q('#btn-toggle-chat')?.click();
    await sleep(400);
    const r = q('#campus-chat-dock').getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    out.topElementAtChatCentreWithPhoneOpen = top ? (top.closest('#campus-chat-dock') ? 'chat-dock (above modal)' : (top.closest('.modal-root') ? 'modal' : (top.id || top.className))) : null;
    // toast behaviour: fire 3 toasts quickly and count how many survive
    return out;
  })()`;

  const configs = [
    { name: 'desktop_1920x1080', width: 1920, height: 1080, dpr: 1, mobile: false, touch: false, shot: false },
    { name: 'laptop_1366x768', width: 1366, height: 768, dpr: 1, mobile: false, touch: false, shot: true, behaviour: true },
    { name: 'laptop_1536x864', width: 1536, height: 864, dpr: 1, mobile: false, touch: false, shot: false },
    { name: 'tablet_1024x768_touch', width: 1024, height: 768, dpr: 2, mobile: true, touch: true, shot: false },
    { name: 'phone_landscape_844x390', width: 844, height: 390, dpr: 2, mobile: true, touch: true, shot: true },
    { name: 'phone_portrait_390x844', width: 390, height: 844, dpr: 2, mobile: true, touch: true, shot: true },
  ];

  for (const c of configs) {
    await send('Emulation.setDeviceMetricsOverride', { width: c.width, height: c.height, deviceScaleFactor: c.dpr, mobile: c.mobile });
    await send('Emulation.setTouchEmulationEnabled', { enabled: c.touch, maxTouchPoints: c.touch ? 5 : 1 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await sleep(1500);
    results[c.name] = await evaluate(MEASURE);
    if (c.shot) await shot(c.name);
    if (c.behaviour) { results[c.name + '_behaviour'] = await evaluate(BEHAVIOUR); await shot(c.name + '_phone_open_chat_expanded'); }
  }
  ws.close();
} catch (e) {
  results.error = String(e && e.stack || e);
} finally {
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 1));
  browser.kill();
  server.close();
  setTimeout(() => process.exit(0), 500);
}
