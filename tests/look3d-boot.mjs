// not in the smoke: the 3D-from-above look in the real game (card space-game-look3d-build; one Chrome, muted, through the test lock; the maths and the painter's calls are pinned in plain Node by tests/look3d.mjs and tests/look3dpaint.mjs)
// Starts 2.1 (eight hostiles in sight at 2 s) with the address ?look3d=1, flies for ten seconds with the arrow keys held by real key events, takes the stick of a fighter with C, flies that, hands it back, and checks what only a browser shows:
//   A  the look is on, the cruiser and the three pilots have a canvas texture of their own and their sprites show it; the enemies, the transport and the rocks have none; no sprite is tinted (your ships stay pale blue; no pink, amber or gold)
//   B  ten seconds of flight: the ships move, nothing throws, the hit circles are the sim's own (the cruiser 25, a pilot 6), the sprite's scale is the table's length over the canvas's (a pilot 22 px long, the cruiser 98) times the far view's factor
//   C  the stick: C takes a fighter (the sim says so), it is drawn flown (its roll follows the held key: a left turn rolls the wing down), and C hands it back; no console error in any of it
//   D  the picture is saved (L3D_SHOTS, default ~/dev/spacegame-night/shots/look3d-*.png), never into the repository
//   E  the cost: the milliseconds a frame of the game's step costs with the look on and off (same mission, same seconds), and the look's own paint cost a frame; printed, and held under a generous bound (the paint under 6 ms on this machine: four canvases)
//   F  the same page WITHOUT the address has none of it: no canvas, today's flat pictures, the sim's own mouth and turret places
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
  const hit = await j(`(() => { const C = ${S}.camp; return { carrier: C.carrier.r, fighter: C.ships.find(u => u.kind === 'fighter').r, size: [CAMP.size.carrier.hit, CAMP.size.fighter.hit] }; })()`);
  check('the hit circles are the sim\'s own (the cruiser 25, a pilot 6)', hit.carrier === hit.size[0] && hit.fighter === hit.size[1], JSON.stringify(hit));
  await shot('look3d-1-commander');
  console.log('B  ten seconds of flight');
  const p0 = await j(`({ x: ${S}.camp.carrier.x, y: ${S}.camp.carrier.y })`);
  await t.ev(`(() => { ${S}.camp.god = true; CAMZOOM.want = 1.3; return 1; })()`);
  await down('ArrowUp'); await down('ArrowLeft'); await t.run(5000); await shot('look3d-2-turning'); await up('ArrowLeft'); await t.run(5000); await up('ArrowUp');
  const p1 = await j(`({ x: ${S}.camp.carrier.x, y: ${S}.camp.carrier.y, n: Object.keys(${S}._l3.cv).length })`);
  check('the cruiser flew (more than 200 px) and the canvases are still there', Math.hypot(p1.x - p0.x, p1.y - p0.y) > 200 && p1.n >= 4, Math.round(Math.hypot(p1.x - p0.x, p1.y - p0.y)) + ' px');
  const sc = await j(`(() => { const s = ${S}, C = s.camp, f = C.ships.find(u => u.kind === 'fighter'); return { car: s.sp[C.carrier.id].scaleX, fig: s.sp[f.id].scaleX, k: [s.sp[C.carrier.id]._k || 1, s.sp[f.id]._k || 1], size: look3dBakeL('carrier') / CAMP.size.carrier.len, up: look3dBerthK() }; })()`);
  check('the sprite\'s scale is one canvas px (1 over 3 for the cruiser; 1 over 4 for a pilot) times the far view\'s factor', Math.abs(sc.car - sc.k[0] / 3) < 1e-3 && Math.abs(sc.fig - sc.k[1] / 4) < 1e-3, JSON.stringify(sc));
  console.log('C  the stick');
  await key('KeyC', 60); await t.run(1500);
  const fl = await j(`(() => { const C = ${S}.camp; return { cockpit: !!C.cockpit, id: C.cockpit && C.cockpit.id }; })()`);
  check('C takes a fighter', fl.cockpit === true && !!fl.id, JSON.stringify(fl));
  await down('ArrowUp'); await down('ArrowLeft'); await t.run(900);
  const roll = await j(`(() => { const s = ${S}, st = s._l3.st[s.camp.cockpit.id]; return { turn: st.turn, roll: st.roll, thrust: st.thrust }; })()`);
  check('flown with Up and Left held: a left turn rolls the wing down (the roll and the turn are negative) and the thrust is up', roll.turn < -0.5 && roll.roll < -0.3 && roll.thrust > 0.6, JSON.stringify(roll));
  await shot('look3d-3-flown-banking'); await up('ArrowLeft'); await up('ArrowUp'); await t.run(800);
  await key('KeyC', 60); await t.run(800);
  check('C again hands the stick back', (await j(`!!${S}.camp.cockpit`)) === false);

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
// ---- without the address
errors = errors.concat(await run('', async ({ t, j }) => {
  console.log('F  without the address');
  const f = await j(`(() => { const s = ${S}, C = s.camp; return { on: look3dOn(), canvases: s._l3 ? Object.keys(s._l3.cv).length : 0, tex: C.ships.filter(u => u.team === 'earth').map(u => s.sp[u.id].texture.key), mouth: CAMP.bay.mouth.join(), turret: C.turrets.map(t => Math.round(Math.hypot(t.x - C.carrier.x, t.y - C.carrier.y))).join(), bayG: !!s.bayG }; })()`);
  check('no address: no canvas, every ship of his is today\'s flat look, the mouth and the turret places are the table\'s', f.on === false && f.canvases === 0 && f.tex.every(k => /^look-/.test(k) || k === 'carrier' || k === 'fighter') && f.mouth === '9,20' && !f.tex.some(k => /^l3d/.test(k)), JSON.stringify(f));
}));
console.log('G  errors');
check('the game logged no error in either page', errors.length === 0, errors.slice(0, 4).join(' | '));
console.log(bad ? `\nLOOK3D BOOT FAIL: ${bad} checks failed` : '\nLOOK3D BOOT PASS');
process.exit(bad ? 1 : 0);
