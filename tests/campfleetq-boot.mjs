// not in the smoke: the fleet orders in the real scene (card space-game-q-fleet-orders): one Chrome, muted. node tests/campfleetq-boot.mjs
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// ?lab=1&quick=1 (the quick Mission 1 loop, flying Hale): the Q list has the four orders; 3 sends Hale home on his own and a key takes the stick back; 4 recalls the pilots, Hale docks, a flight key launches him; the arrows do not fly the cruiser
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const VK = { KeyW: 87, KeyE: 69, Digit2: 50, Digit1: 49, Tab: 9, Enter: 13, KeyQ: 81, Digit3: 51, Digit4: 52, Digit0: 48, ArrowUp: 38, ArrowLeft: 37, KeyM: 77 };
const t = await launch('?lab=1&quick=1&dock0=0', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)), S = `game.scene.getScene('Campaign')`;
  const kd = code => ({ windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code });
  const down = code => t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(code))), up = code => t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(code)));
  const key = async (code, wait = 80) => { await down(code); await t.run(wait); await up(code); await t.run(wait); };
  const order = async n => { await key('KeyQ', 60); await key('Digit' + n, 60); }; // Q, then the order's digit (a bare digit right after W or E would pick from that list)
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  await t.waitFor('!!(window.game && game.scene.scenes.length)', 30000, 'the game'); await t.clock();
  check('Mission 1 in play, flying Hale', await settle(`game.scene.isActive('Campaign') && ${S}.camp && ${S}.mode === 'play' && ${S}.camp.cockpit`));
  await t.run(1500);
  check('the mode is on in the lab', await j('campFleetQOn(' + S + '.camp)') === true);
  check('the Q list has the four orders, as its digits run: 1 Fly to the goal, 2 Defend the cruiser, 3 With me (or W), 0 Dock last (Troy, 18 Dec 2026: e8d2abcf, dbba416e)', (await j(`campPanelList(${S}.camp, 'cruiser').map(r => r.id).join()`)) === 'fq1,fq3,fq2,fq4', await j(`campPanelList(${S}.camp, 'cruiser').map(r => r.id).join()`));
  await key('KeyQ', 60); await t.run(500); await t.shot('fleetq-q'); // (the picture: the Q list with the four orders)
  await key('KeyQ', 60); // Q again shuts the list: it stays open until its key, Esc or an order (it does not fade inside this walk), and the W1 and E2 picks that used to take it over left this boot on 17 Dec 2026 (264dafc0). Left open, the Q of the next order shut it and the digit was a bare number key (src/campnumkeys.js), not the list's row
  check('Q again shuts the list', (await j(`campPanelOpen(${S}.pn)`)) === '', await j(`campPanelOpen(${S}.pn)`));
  // W and E, Enter, and the top-left panel (Troy, 7 Dec: W1 Noor, W2 Pim; E1 the transport, E2 the miner; Enter sends the pilot; the panel shows the picked ship)
  for (let i = 0; i < 40 && !(await j(`campFriNumbered(${S}.camp).length >= 2`)); i++) await t.run(1000);
  const lists = await j(`({ w: campPanelList(${S}.camp, 'fleet').filter(r => r.who).map(r => r.who).join(), e: campFriNumbered(${S}.camp).map(x => x.number + ':' + x.name).join() })`);
  check('W is Noor and Pim (no Hale); E is the transport and the miner (no Me)', lists.w === 'pilot:green,pilot:yellow' && lists.e === '1:Transport,2:Miner', JSON.stringify(lists));
  check('nothing picked: the top-left panel shows no ship (its bars are hidden)', await j(`(() => { const e = document.querySelector('.ph-pickrow'); const top = document.querySelector('.ph-ship > .ph-row'); return (!e || e.style.display === 'none') && !!top && top.style.display === 'none'; })()`));
  // (W1 / E2 picked a pilot and a friend by digit until 17 Dec 2026; W and E now order the wing at the mouse, src/campwemouse.js: 264dafc0. That is pinned in tests/wemouse.mjs and tests/m1deploy-rclick.mjs; the two checks of the old pick are gone from this boot.)
  await t.shot('fleetq-pick');
  // the arrows do not fly the cruiser while Hale is flown (they are Hale's), and with Hale docked they do not fly it either
  await t.ev(`(() => { const C = ${S}.camp; C.carrier.x += 2500; C.carrier.y += 0; return 1; })()`); // the cruiser is far: Hale has a way to go
  await order(2); await t.run(1500);
  check('2: Defend the cruiser: the order is in force and Hale is flying home with no key pressed', await j(`${S}.camp.fq.mode === 'defend'`) && await j(`(() => { const C = ${S}.camp, f = campCockpitFlown(C); return !!f && (C.fq.home === 'defend' || campDist(f, C.carrier) < 600) && Math.hypot(f.vx, f.vy) > 20; })()`), JSON.stringify(await j(`(() => { const C = ${S}.camp, f = campCockpitFlown(C); return { mode: C.fq.mode, home: C.fq.home, wrote: C.fq.wrote, d: f ? Math.round(campDist(f, C.carrier)) : -1, sp: f ? Math.round(Math.hypot(f.vx, f.vy)) : -1, menu: C.menu || null, panel: C.panel || null }; })()`)));
  await down('ArrowLeft'); await t.run(300); await up('ArrowLeft');
  check('a key of the stick takes it back at once', (await j(`${S}.camp.fq.home`)) === '');
  await order(0); check('0: Dock: the pilots are recalled', await j(`${S}.camp.fq.mode === 'dock' && campFleetQPilots(${S}.camp).every(u => u.order && u.order.type === 'recall')`));
  check('Hale docks by himself and the cruiser takes the stick (refilling)', await settle(`${S}.camp.fq.docked === true && ${S}.camp.cockpit === null`, 120), await j(`[${S}.camp.fq.docked, !!${S}.camp.cockpit, ${S}.camp.fq.home]`));
  await key('KeyM', 80); await t.run(400); await key('Enter', 80); await t.run(600); // the map, then fly there (Enter): docked, the trip is a burn
  check('docked: the map sends the cruiser, in a burn, and Hale stays aboard', await j(`(() => { const C = ${S}.camp; return !!(C.nav && C.nav.on && C.nav.fast) && C.fq.docked === true; })()`), await j(`[${S}.camp.nav, ${S}.camp.fq.docked]`));
  await key('KeyM', 80); await t.run(300);
  await t.ev(`(() => { const C = ${S}.camp; C.carrier.hp = C.carrier.maxHp * 0.6; return 1; })()`); await t.run(4500);
  check('docked: the hull mends by itself', await j(`${S}.camp.carrier.hp >= ${S}.camp.carrier.maxHp - 1`));
  await down('ArrowUp'); await t.run(300); await up('ArrowUp'); await t.run(300);
  check('a flight key launches Hale at once', await j(`${S}.camp.fq.docked === false && !!campCockpitFlown(${S}.camp)`));
  await t.run(4000);
  check('the pilots are out with him and stay out (the dock order does not call them in again)', await j(`campFleetQPilots(${S}.camp).length >= 2 && campFleetQPilots(${S}.camp).every(u => u.order && u.order.type !== 'recall')`), await j(`campFleetQPilots(${S}.camp).map(u => u.order && u.order.type)`));
  // order 1 to the freighter: the cruiser arrives beside her and settles (no spinning), Hale follows on his own
  await t.ev(`(() => { const C = ${S}.camp; C.fq.mode = 'go'; return 1; })()`);
  for (let i = 0; i < 40 && !(await j(`!!${S}.camp.by['freighter-t1']`)); i++) await t.run(1000);
  await order(1); await t.run(30000);
  const r0 = await j(`${S}.camp.carrier.rot`); await t.run(6000);
  const fz = await j(`(() => { const C = ${S}.camp, c = C.carrier, f = C.by['freighter-t1'], h = campCockpitFlown(C); return { rot: c.rot, d: f ? campDist(c, f) : -1, sp: Math.hypot(c.vx, c.vy), fsp: f ? Math.hypot(f.vx, f.vy) : -1, home: C.fq.home, hale: h ? campDist(h, c) : -1 }; })()`);
  check('order 1: the cruiser has settled beside the freighter (a steady gap, her speed, her heading, no spinning)', fz.d > 40 && fz.d < 400 && Math.abs(fz.sp - fz.fsp) < 12 && Math.abs(fz.rot - r0) < 0.3, JSON.stringify([r0, fz]));
  check('and Hale is flying with the cruiser on autopilot (order 1 flies him too)', fz.home === 'go' && fz.hale > 0 && fz.hale < 1200, JSON.stringify(fz));
  const errs = await j(`(window.__errs || [])`); check('no error', Array.isArray(errs) && errs.length === 0, JSON.stringify(errs).slice(0, 200));
} finally { await t.close(); }
console.log(bad ? `FLEET Q BOOT FAIL (${bad})` : 'FLEET Q BOOT PASS'); process.exit(bad ? 1 : 0);
