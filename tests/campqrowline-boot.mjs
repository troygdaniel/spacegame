// not in the smoke: the always-on order line in the real game (one Chrome, muted, through the test lock; card space-game-q-row-always-visible, Troy 28 Nov 2026)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// Boots mission 1.1 and checks what only a browser shows: the numbered orders stand on screen BEFORE any key, small and dim, along the very top and clear of the left and mission panels; Q brightens them and opens the full row; Q again leaves them dim; Pictures go to HUNT_SHOTS.
//   node tests/campqrowline-boot.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
const OUT = process.env.HUNT_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const LEVEL = Number(arg('level', 1)), MISSION = Number(arg('mission', 1));
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const note = s => console.log('  note ' + s);
const VK = { KeyQ: 81, KeyK: 75, KeyL: 76, Backspace: 8, KeyS: 83, Enter: 13, Tab: 9, ArrowUp: 38 };
const t = await launch('', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)), S = `game.scene.getScene('Campaign')`;
  const zr = async () => (await j(`campKeyCodes('zoomreset')[0] || ''`)) || 'KeyQ'; // the key that puts the zoom and the view back and opens the cruiser list, read from the key table (Q since card space-game-keys5-qwe; it was S)
  const kd = code => ({ windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code === 'Backspace' ? 'Backspace' : code === 'Tab' ? 'Tab' : code === 'ArrowUp' ? 'ArrowUp' : code.replace(/^(Key|Digit)/, '').toLowerCase() });
  const keyDown = async code => { await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(code))); };
  const keyUp = async code => { await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(code))); };
  const key = async (code, wait = 60) => { await keyDown(code); await t.run(wait); await keyUp(code); await t.run(wait); };
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, `qrowline-${LEVEL}${MISSION}-${name}.png`), Buffer.from(r.data, 'base64')); await t.run(60); } };
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  // game pixels to the page's: the canvas may be scaled to the window
  await t.waitFor(`!!(window.game && game.canvas)`, 30000, 'the canvas');
  const toPage = (gx, gy) => j(`(() => { const b = typeof fillSafeRect === 'function' ? fillSafeRect(game.canvas) : game.canvas.getBoundingClientRect(); return { x: b.left + ${gx} * b.width / 1280, y: b.top + ${gy} * b.height / 720 }; })()`); // (the 1280 by 720 maths of this walk are the SAFE AREA's: with ?fill=1 the game is bigger than that and the safe area stands in the middle of it: src/fillwindow.js fillSafeRect, card space-game-boots-fill-screens)
  const mouse = async (type, gx, gy, extra = {}) => { const p = await toPage(gx, gy); await t.send('Input.dispatchMouseEvent', Object.assign({ type, x: p.x, y: p.y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1 }, extra)); };
  const drag = async (x0, y0, x1, y1, steps = 8) => { await mouse('mouseMoved', x0, y0, { buttons: 0 }); await mouse('mousePressed', x0, y0); await t.run(40); for (let i = 1; i <= steps; i++) { await mouse('mouseMoved', x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, { button: 'left', buttons: 1 }); await t.run(30); } await mouse('mouseReleased', x1, y1); await t.run(60); };
  const click = async (x, y) => { await mouse('mouseMoved', x, y, { buttons: 0 }); await mouse('mousePressed', x, y); await t.run(40); await mouse('mouseReleased', x, y); await t.run(60); };
  const cam = () => j(`(() => { const c = ${S}.cameras.main, ca = ${S}.camp.carrier; const fx = typeof fillSX === 'function' ? fillSX(c) : c.scrollX, fy = typeof fillSY === 'function' ? fillSY(c) : c.scrollY; return { sx: fx, sy: fy, z: c.zoom, follow: !!c._follow, panned: !!${S}.panned, mark: !!(${S}.dragMark && ${S}.dragMark.on), cx: ca.x, cy: ca.y, mid: { x: fx + 640, y: fy + 360 } }; })()`);

  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(900);
  const res = { score: 2000, bonuses: ['swift'], t: 100, hull: 800, lost: 0, tries: 1 }, results = {};
  for (let l = 1; l <= LEVEL; l++) for (let m = 1; m <= 3; m++) if (l < LEVEL || m < MISSION) results[l + '.' + m] = res;
  await t.ev(`localStorage.setItem('longhaul.campaign', ${JSON.stringify(JSON.stringify({ level: LEVEL, mission: MISSION - 1, techs: LEVEL === 1 ? [] : ['shield'], ore: 60, bonus: { fighters: 0, escorts: 0 }, results }))})`);
  await key('KeyK'); await settle(`game.scene.isActive('CampHub') && game.scene.getScene('CampHub').player`); await t.run(900);
  await key('KeyL'); await t.run(400); await key('KeyL'); // (card space-game-ready-l-briefing-first: the first L opens the briefing, the second launches)
  if (await settle(`game.scene.isActive('CampWarp')`, 30)) { await t.run(1500); await key('Enter'); }
  check('the Campaign scene starts on the mission', await settle(`game.scene.isActive('Campaign') && ${S}.camp`));
  for (let i = 0; i < 4 && (await j(`${S}.mode`)) !== 'play'; i++) { await key('Enter'); await t.run(700); }
  check('the battle is in play', (await j(`${S}.mode`)) === 'play');
  const R = async q => j(`(() => { const e = document.querySelector(${JSON.stringify(q)}); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(), c = game.canvas.getBoundingClientRect(); return { l: Math.round(b.left - c.left), t: Math.round(b.top - c.top), r: Math.round(b.right - c.left), b: Math.round(b.bottom - c.top), cw: Math.round(c.width), ch: Math.round(c.height), op: +getComputedStyle(e).opacity, text: e.innerText.replace(/\\s+/g, ' ') }; })()`);
  await t.run(1500); await snap('before-q');
  const a0 = await R('.ph-qamb'), ship = await R('.ph-ship'), goal = await R('.ph-goal');
  check('A the order line is on screen with no key pressed: Goal, Target ... in digits', !!a0 && /1 Goal/.test(a0.text) && /2 Target/.test(a0.text), JSON.stringify(a0));
  check('A ... small and dim: the opacity is about a half, its height under a line', !!a0 && a0.op > 0.3 && a0.op < 0.7 && a0.b - a0.t < a0.ch * 0.04, JSON.stringify(a0));
  check('A ... along the very top, above the left panel and the mission panel (nothing overlaps)', !!a0 && !!ship && a0.b <= ship.t + 1 && (!goal || a0.b <= goal.t + 1), JSON.stringify([a0, ship, goal]));
  await key('KeyQ', 90); await t.run(700); await snap('after-q');
  const fade = async want => { let r = null; for (let i = 0; i < 40; i++) { r = await R('.ph-qamb'); if (r && want(r)) break; await sleep(100); } return r; }; // the page's CSS opacity fade runs on the real clock, not the stepped one: read it until it has settled (8-GEN: it read 0.97 once)
  const a1 = await fade(r => r.op > 0.95), q1 = await R('.ph-qrow');
  check('B Q brightens it (opacity 1) and opens the full row', !!a1 && a1.op > 0.95 && !!q1 && /Goal/.test(q1.text), JSON.stringify([a1, q1]));
  const g1 = await R('.ph-goal'), s1 = await R('.ph-ship'), cross = (a, b) => !!a && !!b && Math.min(a.r, b.r) > Math.max(a.l, b.l) && Math.min(a.b, b.b) > Math.max(a.t, b.t);
  check('B the open row covers neither the goal panel nor the left panel: it stands under the goal panel (bug day 1 Dec 2026: beside the left panel it hid the goal\'s title and number at 1280 to 1920 wide)', !!q1 && !cross(q1, g1) && !cross(q1, s1) && (!g1 || q1.t >= g1.b), JSON.stringify([q1, g1, s1]));
  await key('KeyQ', 90); await t.run(900);
  const a2 = await fade(r => r.op < 0.7), q2 = await R('.ph-qrow');
  check('C Q again shuts the row and the line goes dim again, still on show', !!a2 && a2.op < 0.7 && !q2, JSON.stringify([a2, q2]));
  const errs = await j(`(window.__errs || []).length`); check('D the game logged no error', t.errors.length === 0, t.errors.slice(0, 3).join(' | '));
} finally { await t.close(); }
console.log(bad ? `\nQ ROW LINE FAIL: ${bad} checks failed` : '\nQ ROW LINE PASS'); process.exit(bad ? 1 : 0);
