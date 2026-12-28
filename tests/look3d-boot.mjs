// not in the smoke: the 3D-from-above look in the real game (card space-game-look3d-build; one Chrome, muted, through the test lock; the maths and the painter's calls are pinned in plain Node by tests/look3d.mjs and tests/look3dpaint.mjs)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// Starts 2.1 (eight hostiles in sight at 2 s) with the address ?look3d=1, flies for ten seconds with the arrow keys held by real key events, takes the stick of a fighter with C, flies that, hands it back, and checks what only a browser shows:
//   A  the look is on, the cruiser and the three pilots have a canvas texture of their own and their sprites show it; the enemies, the transport and the rocks have none; no sprite is tinted (your ships stay pale blue; no pink, amber or gold)
//   A2 the least size (card space-game-look3d-min-size): at the start zoom, zoomed out and zoomed in, the hull on the screen is at least 40 px (a pilot) and 110 px (the cruiser), true size when the camera is close enough; two pictures at two zooms are saved
//   B  ten seconds of flight: the ships move, nothing throws, the hit circles are the sim's own (the cruiser 25, a pilot 6), the sprite's scale is the table's length over the canvas's (a pilot 22 px long, the cruiser 98) times the far view's factor
//   C  the stick: C takes a fighter (the sim says so), it is drawn flown (its roll follows the held key: a left turn rolls the wing down), and C hands it back; no console error in any of it
//   C2 the deck: all three pilots are recalled, land (a ghost carries each round astern onto its berth, the Sloop shows them parked), and launched again off the bow (they appear at the third berth, 10.8 px ahead of her middle, small and growing as they climb)
//   D  the picture is saved (L3D_SHOTS, default ~/dev/spacegame-night/shots/look3d-*.png), never into the repository
//   E  the cost: the milliseconds a frame of the game's step costs with the look on and off (same mission, same seconds), and the look's own paint cost a frame; printed, and held under a generous bound (the paint under 6 ms on this machine: four canvases)
//   F  the same page with ?look3d=0 has none of it: no canvas, today's flat pictures, the sim's own mouth and turret places; F2 with no address the look and the chatter are ON (card space-game-chatter-look3d-default-on)
//   G  the game logged no error in either                                                   node tests/look3d-boot.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs');
const OUT = process.env.L3D_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const VK = { KeyK: 75, KeyL: 76, KeyC: 67, ArrowUp: 38, ArrowLeft: 37, Enter: 13 };
const S = `game.scene.getScene('Campaign')`;
const kd = code => ({ windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code.startsWith('Arrow') ? code : code.replace('Key', '').toLowerCase() });
const run = async (addr, body) => {
  const t = await launch(addr, ROOT), j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`));
  const down = c => t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(c))), up = c => t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(c)));
  const key = async (c, wait = 60) => { await down(c); await t.run(wait); await up(c); await t.run(wait); };
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  const shot = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, name + '.png'), Buffer.from(r.data, 'base64')); } };
  try {
    await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(900);
    await t.ev('CAMP.flags.starthale = false'); // (a battle starts with Troy flying Hale since card space-game-start-as-hale-launch-from-cruiser; this suite flies and watches the cruiser, so it keeps the old start: the N switch Start as Hale off, as tests/campaign.mjs pins its other N rows)
    await t.ev('(campSizeAll(22, 27.5, 32), 1)'); // this suite pins the 2 Dec sizes (live sizes, cards space-game-ship-sizes-live-tuning and space-game-fighters-as-big-as-enemies)
    const done = { score: 2000, bonuses: ['swift'], t: 100, hull: 800, lost: 0, tries: 1 };
    await t.ev(`localStorage.setItem('longhaul.campaign', ${JSON.stringify(JSON.stringify({ level: 2, mission: 0, techs: ['shield'], ore: 60, bonus: { fighters: 0, escorts: 0 }, results: { '1.1': done, '1.2': done, '1.3': done } }))})`);
    await key('KeyK'); await settle(`game.scene.isActive('CampHub') && game.scene.getScene('CampHub').player`); await t.run(900);
    await key('KeyL'); await t.run(400); await key('KeyL');
    if (await settle(`game.scene.isActive('CampWarp')`, 30)) { await t.run(1500); await key('Enter'); }
    await settle(`game.scene.isActive('Campaign') && ${S}.camp`);
    for (let i = 0; i < 4 && (await j(`${S}.mode`)) !== 'play'; i++) { await key('Enter'); await t.run(700); }
    await t.run(2500); await settle(`${S}.camp.ships.some(u => u.team !== 'earth' && u.team !== 'neutral') || ${S}.camp.t > 9000`, 40);
    await body({ t, j, key, down, up, shot });
    return t.errors.slice();
  } finally { await t.close(); }
};

let errors = [], cost = {};
// ---- with the address
errors = errors.concat(await run('?look3d=1', async ({ t, j, key, down, up, shot }) => {
  console.log('A  the look is on');
  const a = await j(`(() => { const s = ${S}, C = s.camp, mine = C.ships.filter(u => u.team === 'earth'), others = C.ships.filter(u => u.team !== 'earth'); return { on: look3dOn(), level: C.L.id, mine: mine.map(u => [u.kind, s.sp[u.id].texture.key, s.sp[u.id].tintTopLeft === 0xffffff || !s.sp[u.id].isTinted]), others: others.map(u => s.sp[u.id].texture.key.slice(0, 4)), canvases: Object.keys(s._l3 ? s._l3.cv : {}).length, hostiles: others.filter(u => u.team !== 'neutral').length }; })()`);
  check('the look is on, in 2.1 with hostiles about', a.on === true && a.level === 'resources' && a.hostiles >= 4, JSON.stringify([a.on, a.level, a.hostiles]));
  check('the cruiser and the three pilots have a canvas texture of their own, shown by their sprites, and none is tinted', a.mine.filter(m => /^l3d-/.test(m[1])).length === 4 && a.mine.every(m => m[2]) && a.canvases === 4, JSON.stringify(a.mine));
  check('the enemies have none: their pictures are the flat look\'s (look-...)', a.others.length > 0 && a.others.every(k => k === 'look' || k === 'ship' || !/^l3d/.test(k)), JSON.stringify(a.others.slice(0, 5)));
  const LEN = await j('[CAMP.size.fighter.len, CAMP.size.carrier.len, CAMP.size.carrier.hit, CAMP.size.fighter.hit]'); // (the sizes are live numbers, card space-game-ship-sizes-live-tuning: read, not written here)
  const hit = await j(`(() => { const C = ${S}.camp; return { carrier: C.carrier.r, fighter: C.ships.find(u => u.kind === 'fighter').r, size: [CAMP.size.carrier.hit, CAMP.size.fighter.hit] }; })()`);
  check('the hit circles are the sim\'s own (the cruiser\'s and a pilot\'s, CAMP.size)', hit.carrier === hit.size[0] && hit.fighter === hit.size[1], JSON.stringify(hit));
  const ml = await j(`(() => { const s = ${S}, C = s.camp, f = C.ships.find(u => u.kind === 'fighter'); return { fighter: slookMarkLen(s, f), carrier: slookMarkLen(s, C.carrier), k: [s.sp[f.id]._k || 1, s.sp[C.carrier.id]._k || 1] }; })()`);
  check('the rings and arcs are sized by the hull, not by the canvas: a pilot and the cruiser as long as their CAMP.size lengths and the flat look\'s margin 6 (card space-game-cruiser-shorter) times the far view\'s factor', Math.abs(ml.fighter - (LEN[0] + 6) * ml.k[0]) < 0.5 && Math.abs(ml.carrier - (LEN[1] + 6) * ml.k[1]) < 0.5, JSON.stringify(ml));
  console.log('A2 the least size on the screen');
  const sz = async w => { await t.ev(`(() => { CAMZOOM.want = ${w}; return 1; })()`); await t.run(1600); return j(`(() => { const s = ${S}, C = s.camp, f = C.ships.find(u => u.kind === 'fighter'), z = s.cameras.main.zoom; return { zoom: z, fighter: CAMP.size.fighter.len * (s.sp[f.id]._k || 1) * z, carrier: CAMP.size.carrier.len * (s.sp[C.carrier.id]._k || 1) * z, kf: s.sp[f.id]._k, kc: s.sp[C.carrier.id]._k, hit: [C.carrier.r, f.r], fz: s.sp[C.carrier.id]._fz === true }; })()`); };
  const z1 = await sz(1), z2 = await sz(0.4), z3 = await sz(1.6);
  await shot('look3d-7-min-size-zoom-' + z2.zoom.toFixed(2));
  const zFar = await sz(0.1); await shot('look3d-8-min-size-zoom-' + zFar.zoom.toFixed(2));
  check('zoomed out (' + z2.zoom.toFixed(2) + ' and ' + zFar.zoom.toFixed(2) + ') a pilot and the cruiser are TRUE size on the screen (card space-game-ships-true-scale-zoom: no least size; their CAMP.size lengths times the zoom), factor 1', [z2, zFar].every(z => Math.abs(z.fighter - LEN[0] * z.zoom) < 0.5 && Math.abs(z.carrier - LEN[1] * z.zoom) < 0.5 && z.kf === 1 && z.kc === 1), JSON.stringify([z2, zFar]));
  check('at the closest zoom (' + z3.zoom.toFixed(2) + ') the cruiser is her true size (her CAMP.size length x zoom) and a pilot his, factor 1', z3.kc === 1 && z3.kf === 1 && Math.abs(z3.carrier - LEN[1] * z3.zoom) < 0.5 && Math.abs(z3.fighter - LEN[0] * z3.zoom) < 0.5, JSON.stringify(z3));
  check('the hit circles do not move with the picture (the cruiser\'s and a pilot\'s CAMP.size hit, at every zoom), and the far view\'s signal shapes do not take his ships', [z1, z2, z3, zFar].every(z => z.hit[0] === LEN[2] && Math.abs(z.hit[1] - LEN[3]) < 0.5), JSON.stringify([z1.hit, zFar.hit, zFar.fz]));
  await t.ev(`(() => { CAMZOOM.want = 1; return 1; })()`); await t.run(1200);
  await shot('look3d-1-commander');
  console.log('B  ten seconds of flight');
  const p0 = await j(`({ x: ${S}.camp.carrier.x, y: ${S}.camp.carrier.y })`);
  await t.ev(`(() => { ${S}.camp.god = true; CAMZOOM.want = 1.3; return 1; })()`);
  await down('ArrowUp'); await down('ArrowLeft'); await t.run(5000); await shot('look3d-2-turning'); await up('ArrowLeft'); await t.run(5000); await up('ArrowUp');
  const p1 = await j(`({ x: ${S}.camp.carrier.x, y: ${S}.camp.carrier.y, n: Object.keys(${S}._l3.cv).length })`);
  check('the cruiser flew (more than 200 px) and the canvases are still there', Math.hypot(p1.x - p0.x, p1.y - p0.y) > 200 && p1.n >= 4, Math.round(Math.hypot(p1.x - p0.x, p1.y - p0.y)) + ' px');
  const sc = await j(`(() => { const s = ${S}, C = s.camp, f = C.ships.find(u => u.kind === 'fighter'); return { car: s.sp[C.carrier.id].scaleX, fig: s.sp[f.id].scaleX, k: [s.sp[C.carrier.id]._k || 1, s.sp[f.id]._k || 1], size: look3dBakeL('carrier') / CAMP.size.carrier.len, up: look3dBerthK() }; })()`);
  const hk = await j(`(() => { const s = ${S}, C = s.camp, f = C.ships.find(u => u.kind === 'fighter'); return look3dDKind('fighter', f, C) === 'guard' ? M1STORY.hale.k * (CAMP.hale && CAMP.hale.size > 0 ? CAMP.hale.size : 1) : 1; })()`); // (Hale's own ship, the guard design, is drawn M1STORY.hale.k times the pilot's length: 1.45, 8 Dec 2026, "make it look like the escort"; times CAMP.hale.size, 0.87 since 11 Dec, "maybe a little smaller"; any other design is 1)
  check('the sprite\'s scale is one canvas px (1 over 3 for the cruiser; 1 over 4 for a pilot, times 1.45 times 0.87 for the guard design of Hale\'s ship) times the far view\'s factor', Math.abs(sc.car - sc.k[0] / 3) < 1e-3 && Math.abs(sc.fig - sc.k[1] / 4 * hk) < 1e-3, JSON.stringify([sc, hk]));
  console.log('C  the stick');
  await key('KeyC', 60); await t.run(1500);
  const fl = await j(`(() => { const C = ${S}.camp; return { cockpit: !!C.cockpit, id: C.cockpit && C.cockpit.id }; })()`);
  check('C takes a fighter', fl.cockpit === true && !!fl.id, JSON.stringify(fl));
  await down('ArrowUp'); await down('ArrowLeft'); await t.run(900);
  const roll = await j(`(() => { const s = ${S}, st = s._l3.st[s.camp.cockpit.id]; return { turn: st.turn, roll: st.roll, thrust: st.thrust }; })()`);
  check('flown with Up and Left held: a left turn rolls the wing down (the roll and the turn are negative) and the thrust is up', roll.turn < -0.5 && roll.roll < -0.3 && roll.thrust > 0.6, JSON.stringify(roll));
  await shot('look3d-3-flown-banking'); await up('ArrowLeft'); await up('ArrowUp'); await t.run(800);
  for (let i = 0; i < 6 && (await j(`!!${S}.camp.cockpit`)); i++) { await key('KeyC', 60); await t.run(800); } // (C cycles the pilots, then the cruiser)
  check('C again (cycling on through the pilots) hands the stick back', (await j(`!!${S}.camp.cockpit`)) === false);

  console.log('C2 the deck: landing and launch');
  await t.ev(`(() => { const C = ${S}.camp; C.god = true; window.__ghosts = 0; window.__first = null; const g0 = look3dGhosts; window.look3dGhosts = function (sc) { if (sc._l3 && sc._l3.ghosts && sc._l3.ghosts.length) window.__ghosts = Math.max(window.__ghosts, sc._l3.ghosts.length); return g0.apply(this, arguments); }; C.carrier.vx = 0; C.carrier.vy = 0; C.carrier.spin = 0; campWingOrder(C, 'fighters', 'recall', null, 'test'); return 1; })()`); // (the cruiser glides on since Endless drift: still it before the pilots come home)
  let landed = false; for (let i = 0; i < 60 && !landed; i++) { await t.run(250); landed = (await j(`${S}.camp.bay.fighters`)) === 3; if (i === 6) await shot('look3d-4-landing'); }
  await t.run(1500);
  const dk = await j(`(() => { const s = ${S}, C = s.camp; return { bay: C.bay.fighters, ghosts: window.__ghosts, left: s._l3.ghosts.length, fighters: C.ships.filter(u => u.kind === 'fighter' && u.hp > 0).length, cv: Object.keys(s._l3.cv).filter(k => /fighter|ghost/.test(k)).length }; })()`);
  check('all three pilots landed (the bay has 3), a ghost carried them on (up to ' + dk.ghosts + ' at once), none is left, and no fighter canvas is left over', dk.bay === 3 && dk.ghosts >= 1 && dk.left === 0 && dk.fighters === 0 && dk.cv === 0, JSON.stringify(dk));
  await t.ev(`(() => { ${S}.camp.cruiserStop = true; return 1; })()`); await shot('look3d-5-parked');
  await t.ev(`(() => { const C = ${S}.camp; window.__born = []; const s = ${S}; campOrder(C, 'launch', null, 'test'); return 1; })()`);
  const lau = []; for (let i = 0; i < 14; i++) { await t.run(150); lau.push(await j(`(() => { const s = ${S}, C = s.camp, c = C.carrier, f = C.ships.filter(u => u.kind === 'fighter' && u.hp > 0).sort((a, b) => a.id < b.id ? -1 : 1)[0]; if (!f) return null; const cs = Math.cos(c.rot), sn = Math.sin(c.rot), dx = f.x - c.x, dy = f.y - c.y, sp = s.sp[f.id]; return { id: f.id, lx: Math.round(dx * cs + dy * sn), ly: Math.round(-dx * sn + dy * cs), scale: Math.round(sp.scaleX * 1e4) / 1e4, k: sp._k || 1 }; })()`)); if (i === 3) await shot('look3d-6-launching'); }
  const first = lau.find(x => x);
  check('a launched pilot appears at the third berth, ahead of her middle on the centre line (about 3.5 px ahead, 0 to the side), and is first drawn small (about 0.38 of its flying size)', !!first && first.lx >= 2 && first.lx <= LEN[1] && /* (one cruiser length now, 0.4 of one before: 21 px of 32 at the first look after the launch is 150 ms on and the cruiser glides on since Endless drift; a berth is a place on the hull: it moves with the cruiser's length, 25 px of 80, was 24 of 32 allowed at 3.5) */ Math.abs(first.ly) <= 3 && first.scale < 0.25 * 0.6, JSON.stringify(first));
  const sc2 = lau.filter(x => x && x.id === first.id).map(x => x.scale);
  const lastK = (lau.filter(x => x).pop() || {}).k || 1;
  check('and it grows as it climbs (the sprite\'s scale rises and ends at 1/4 times the least-size factor, and 1.45 times 0.87 for the guard design: its own size)', sc2.length >= 5 && sc2[sc2.length - 1] > sc2[0] * 1.8 && Math.abs(sc2[sc2.length - 1] - 0.25 * lastK * hk) < 0.01, JSON.stringify([sc2, lastK, hk]));
  // who's who (card space-game-look3d-whos-who): hostiles brought beside the cruiser, two zooms
  await t.ev(`(() => { const C = ${S}.camp; C.god = true; ['skiff', 'cutter', 'skiff'].forEach((k, i) => { const u = campSpawn(C, k, C.carrier.x + 120 + i * 40, C.carrier.y - 90 + i * 70); u.team = 'alien'; }); return 1; })()`).catch(() => {});
  for (const w of [0.4, 0.1]) { await t.ev(`(() => { CAMZOOM.want = ${w}; return 1; })()`); await t.run(1500); await shot('look3d-9-whos-who-zoom-' + w); }
  const glow = await j(`(() => { const x = L3D.C.glow, h = parseInt(x.substr(5, 2), 16), r = parseInt(x.substr(1, 2), 16); return { blueEngine: h > 200 && r < 90, hullBlue: [L3D.C.metal, L3D.C.metalDk, L3D.C.deck].every(c => parseInt(c.substr(5, 2), 16) - parseInt(c.substr(1, 2), 16) >= 40), stripe: L3D.designs.carrier.parts.some(q => q.c === L3D.C.stripe) && L3D.designs.fighter.parts.some(q => q.c === L3D.C.stripe) }; })()`);
  check('his engines are a clear bright blue, his hull has a strong blue cast, each design has its blue stripe', glow.blueEngine && glow.hullBlue && glow.stripe, JSON.stringify(glow));
  console.log('E  the cost (the game\'s own step, real time, 300 frames each; the same mission and the same seconds)');
  await t.ev(`(() => { window.__real = performance.now.bind(performance); return 1; })()`).catch(() => {});
  const measure = async () => (await j(`(() => { const r0 = (window.__realNow || performance.now.bind(performance)); const a = r0(); tick(300); return (r0() - a) / 300; })()`));
  await t.run(300);
  const on = [], off = [];
  for (let i = 0; i < 3; i++) { on.push(await measure()); }
  await t.ev(`(() => { look3dSet(false); return 1; })()`); await t.run(500);
  for (let i = 0; i < 3; i++) { off.push(await measure()); }
  await t.ev(`(() => { look3dSet(true); return 1; })()`); await t.run(500);
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const paint = await j(`(() => { const s = ${S}; const f = window.look3dFrame; let total = 0, calls = 0; window.look3dFrame = function () { const a = performance.now(); const r = f.apply(this, arguments); total += performance.now() - a; calls++; return r; }; tick(120); window.look3dFrame = f; return { perFrame: total / 120, calls }; })()`);
  cost = { on: med(on), off: med(off), paint: paint.perFrame, calls: paint.calls };
  console.log(`      a step with the look on ${cost.on.toFixed(2)} ms, off ${cost.off.toFixed(2)} ms (the difference ${(cost.on - cost.off).toFixed(2)} ms); the look's own paint ${cost.paint.toFixed(2)} ms a frame for ${(paint.calls / 120).toFixed(1)} canvases`);
  check('the paint of the four canvases costs under 6 ms a frame here (and the look adds under 8 ms to a step)', cost.paint < 6 && cost.on - cost.off < 8, JSON.stringify(cost));
  writeFileSync(join(OUT, 'look3d-cost.json'), JSON.stringify(cost, null, 1));
}));
// ---- the look turned off: ?look3d=0 (the look is ON with no address since card space-game-chatter-look3d-default-on)
errors = errors.concat(await run('?look3d=0', async ({ t, j }) => {
  console.log('F  with ?look3d=0');
  const f = await j(`(() => { const s = ${S}, C = s.camp; return { len: CAMP.size.carrier.len, on: look3dOn(), canvases: s._l3 ? Object.keys(s._l3.cv).length : 0, tex: C.ships.filter(u => u.team === 'earth').map(u => s.sp[u.id].texture.key), mouth: CAMP.bay.mouth.join(), turret: C.turrets.map(t => Math.round(Math.hypot(t.x - C.carrier.x, t.y - C.carrier.y))).join(), bayG: !!s.bayG }; })()`);
  check('?look3d=0: no canvas, every ship of his is today\'s flat look, the mouth and the turret places are the table\'s', f.on === false && f.canvases === 0 && f.tex.every(k => /^look-/.test(k) || k === 'carrier' || k === 'fighter') && f.mouth === [2.9, 6.5].map(v => +(v * f.len / 32).toFixed(3)).join() /* (the mouth is the bay's own numbers for the 32-long cruiser times her length over 32: 7.25,16.25 at 80) */ && !f.tex.some(k => /^l3d/.test(k)), JSON.stringify(f));
}));
// ---- no address: the look is the game's own (ON in the table)
errors = errors.concat(await run('', async ({ t, j }) => {
  console.log('F2 without the address');
  const f = await j(`(() => { const s = ${S}; return { on: look3dOn(), canvases: s._l3 ? Object.keys(s._l3.cv).length : 0, chatter: chatxOn() }; })()`);
  check('no address: the 3D look is ON (the table\'s switch) and his ships have canvases of their own; the chatter is ON too', f.on === true && f.canvases >= 1 && f.chatter === true, JSON.stringify(f));
}));
console.log('G  errors');
check('the game logged no error in either page', errors.length === 0, errors.slice(0, 4).join(' | '));
console.log(bad ? `\nLOOK3D BOOT FAIL: ${bad} checks failed` : '\nLOOK3D BOOT PASS');
process.exit(bad ? 1 : 0);
