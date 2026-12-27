// not in the smoke: the lock-on volley in the real scene (card space-game-night-lockon): one Chrome, muted. node tests/campzvolley-boot.mjs
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// The cockpit is ON for every player (CAMP.flags.cockpit true, ?cockpit=0 is only the tests' way back). This boots mission 1.1 with NO address switch (a boot is run with what a player has) and, with real key events, checks what only a browser shows:
//   A  the switch is on with no ?cockpit in the address; the page HUD's bottom key row names C (Cockpit, then Hand back while it is flown) and the H keys page has its line (Pilot's stick: take, auto target)
//   B  the first hostiles seen light the C chip (the teaching note) where it stands in the key row
//   C  TAKING THE STICK, the glide (card space-game-b7-camera-lead-stick): C moves the camera from the cruiser to the fighter over about 0.4 s (eased, the view closing in to the cockpit's 3 times), the pale ring shrinks onto the fighter and goes, the CRUISER AUTO pill fades in
//   D  THE AUTO-TARGET (card space-game-fly-fighter-aim-help): a hostile crossing ahead and off the nose: the guns track it (a mint ring on the screen at the lead point), Space held sends the shots along the lead point and not along the nose
//   E  C again hands it back: the camera glides back to the cruiser and the view goes out, the pill fades, no ring is left, the aim is gone
//   F  the game logged no error
// It is not part of the smoke (Chrome is slow and shares one lock): the gate's chrome-batch.sh runs it with the other boots when a landing flips a default.   node tests/campcockpit-boot.mjs
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const VK = { KeyZ: 90, KeyK: 75, KeyL: 76, Enter: 13, KeyC: 67, Space: 32, KeyH: 72 };
const t = await launch('', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)), S = `game.scene.getScene('Campaign')`;
  const kd = code => ({ windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code === 'Space' ? ' ' : code === 'Enter' ? 'Enter' : code.replace(/^Key/, '').toLowerCase() });
  const keyDown = code => t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(code)));
  const keyUp = code => t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(code)));
  const key = async (code, wait = 60) => { await keyDown(code); await t.run(wait); await keyUp(code); await t.run(wait); };
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  const keyRow = () => j(`(document.querySelector('.ph-first') || { innerText: '' }).innerText`);
  const view = () => j(`(() => { const c = ${S}.cameras.main, C = ${S}.camp, f = C.cockpit ? C.by[C.cockpit.id] : null, X = ${S}.camX, m = campCamMid(c); return { z: c.zoom, glide: !!(X && X.glide), ring: !!(X && X.ring), pill: X ? X.tagA : 0, toFighter: f ? Math.hypot(m.x - f.x, m.y - f.y) : null, toCruiser: Math.hypot(m.x - C.carrier.x, m.y - C.carrier.y) }; })()`);

  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(900);
  await t.ev('Object.assign(CAMP.cockpit, { zvShip: 1, zvM1: 1, zvOre: 0 })'); // (the volley is for the lab and the lane; this suite is of the volley in the real scene: on for the ship, in Mission 1 too, and free of ore)
  await t.ev('CAMP.flags.starthale = false'); // (a battle starts with Troy flying Hale since card space-game-start-as-hale-launch-from-cruiser; this suite flies and watches the cruiser, so it keeps the old start: the N switch Start as Hale off, as tests/campaign.mjs pins its other N rows)
  await t.ev(`localStorage.setItem('longhaul.campaign', ${JSON.stringify(JSON.stringify({ level: 1, mission: 0, techs: [], ore: 60, bonus: { fighters: 0, escorts: 0 }, results: {} }))})`);
  await key('KeyK'); await settle(`game.scene.isActive('CampHub') && game.scene.getScene('CampHub').player`); await t.run(900);
  await key('KeyL'); await t.run(400); await key('KeyL'); // (the first L opens the briefing, the second launches)
  if (await settle(`game.scene.isActive('CampWarp')`, 30)) { await t.run(1500); await key('Enter'); }
  check('the Campaign scene starts on the mission', await settle(`game.scene.isActive('Campaign') && ${S}.camp`));
  for (let i = 0; i < 4 && (await j(`${S}.mode`)) !== 'play'; i++) { await key('Enter'); await t.run(700); }
  check('the battle is in play', (await j(`${S}.mode`)) === 'play');
  await t.ev(`(() => { const C = ${S}.camp; C.god = true; while (C.t < 12000) campTick(C, 0.1); return 1; })()`); await t.run(600); // the pilots are out beside the cruiser

  await key('KeyC', 40); await t.run(800);
  console.log('Z. the Z volley in the real scene');
  await t.ev(`(() => { const C = ${S}.camp, f = C.by[C.cockpit.id]; C.god = true; window.campSeen = () => true; for (let i = 0; i < 3; i++) { const u = campSpawn(C, 'raider', f.x + Math.cos(f.rot) * (300 + i * 80), f.y + Math.sin(f.rot) * (300 + i * 80) + (i - 1) * 40); u.vx = 0; u.vy = 0; u.hold = true; u.hp = u.maxHp = 30; } return 1; })()`);
  await t.ev(`CAMP.cockpit.zvShip = 1`);
  await keyDown('KeyZ'); await t.run(900);
  const mid = await j(`({ locks: ${S}.camp.cockpit.lock ? ${S}.camp.cockpit.lock.list.length : -1, mark: !!${S}.hud.lockMark, how: !!${S}.hud.lockHow && ${S}.hud.lockHow.visible && /Z VOLLEY/.test(${S}.hud.lockHow.text), meter: !!${S}.hud.crMis && /PULSES +10.10/.test(${S}.hud.crMis.text), page: (() => { const e = document.querySelectorAll(".ph-stock .ph-mw")[1]; return !!e && e.textContent === "PULSES" && document.querySelectorAll(".ph-stock .ph-pip.on").length === 10; })() })`);
  check('holding Z in the scene: locks taken, brackets drawn, the Z VOLLEY line, the full charge meter and the page HUD stock panel (PULSES, ten pips lit) shown', mid.locks >= 2 && mid.mark && mid.how && mid.meter && mid.page, JSON.stringify(mid));
  await keyUp('KeyZ'); await t.run(3000);
  const after = await j(`({ left: ${S}.camp.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.maxHp === 30).length, ch: ${S}.camp.cockpit.lock.ch })`);
  check('released: the pulses killed the locked ships and the charge went down', after.left <= 1 && after.ch < 10, JSON.stringify(after));
  const errs = (await j(`window.__errors || []`)).concat(t.errors || []);
  check('no error', errs.length === 0, JSON.stringify(errs).slice(0, 400));
}
catch (e) { console.log('  FAIL threw ' + (e && e.message)); bad++; }
finally { try { await t.close(); } catch (e) { /* closed */ } }
console.log(bad ? 'ZVOLLEY BOOT FAIL (' + bad + ')' : 'ZVOLLEY BOOT PASS'); process.exit(bad ? 1 : 0);
