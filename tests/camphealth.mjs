// smoke: health on the HUD: the bars' rows for a fighter and the cruiser, their places at the bottom (centre and left, clear of each other), the hit flash fade, the old rings off while the bars are on, the N rows
import { readFileSync } from 'node:fs';
// Card space-game-hud-health-bars (src/camphealth.js; Troy, 4 Dec 2026). Plain Node; the look is a picture and was not seen in Chrome.
// Run: node tests/camphealth.mjs   (exit code 1 on a failed check)
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
console.log('A. the rows');
check('a fighter at 30 of 120: hull 0.25, no shield bar', (() => { const r = J('campHealthRows({ carrier: {} }, { id: "f1", kind: "fighter", team: "earth", hp: 30, maxHp: 120 })'); return r && r.hull.share === 0.25 && r.shield === null; })());
check('the cruiser: both bars, the shield from C.shield', (() => { g.run('window.__C = campNew(1, [], {}); __C.shield = campShieldMax(__C) / 2;'); const r = J('campHealthRows(__C, __C.carrier)'); return r && r.shield && Math.abs(r.shield.share - 0.5) < 1e-9 && r.hull.share === 1; })());
check('nothing for no ship', J('campHealthRows(__C, null)') === null);
check('the cruiser\'s bars are named "Cruiser", not the kind and number of the code ("Carrier 1") (card space-game-bars-label-cruiser; Troy, 12 Dec 2026)', J('campHealthRows(__C, __C.carrier).name') === 'Cruiser', J('campHealthRows(__C, __C.carrier).name'));
check('so is she as the target held under his own bars; a fighter and a hostile keep their names', J('[campTBarsLabel(__C.carrier), campHealthRows(__C, { id: "skiff-3", kind: "skiff", team: "alien", hp: 5, maxHp: 10 }).name]').join() === 'Cruiser,Skiff 3', JSON.stringify(J('[campTBarsLabel(__C.carrier), campHealthRows(__C, { id: "skiff-3", kind: "skiff", team: "alien", hp: 5, maxHp: 10 }).name]')));
check('CAMPHEALTH.cruiserWord false: the old name', (() => { g.run('CAMPHEALTH.cruiserWord = false;'); const r = J('campHealthRows(__C, __C.carrier).name'); g.run('CAMPHEALTH.cruiserWord = true;'); return /^Carrier/.test(r); })());
console.log('B. the places');
const L = J('campHealthGeom(1, "left")'), M = J('campHealthGeom(1, "centre")'), B = J('campHealthGeom(2, "centre")');
check('the block is centred on the screen\'s width and ends above the key strip (H-35, 26 high), thick', Math.abs(L.x + L.w / 2 - J('W') / 2) <= 1 && L.y + L.h <= J('H') - 48 && L.y > J('H') / 2);
check('the bars are thick (10 px or more) and the block has room for the name and the numbers', L.barH >= 10 && L.nameH >= 15);
check('size 2 is twice as wide; size 0 or none falls back to 1', B.w === 2 * M.w && J('campHealthGeom(0, "left").w') === L.w);
console.log('C. the flash');
check('1 at the hit, fading, 0 after a second', J('campHealthFlash(100, 100)') === 1 && J('campHealthFlash(100, 600)') === 0.5 && J('campHealthFlash(100, 1100)') === 0 && J('campHealthFlash(100, 50)') === 0);
check('a bar that drops remembers the share before and when; another ship starts clean', (() => { const r = (sh, hu) => ({ shield: { share: sh }, hull: { share: hu } }); g.run('window.__M = {}'); J('campHealthDrops(__M, "a", ' + JSON.stringify(r(1, 1)) + ', 1000)'); const m = J('campHealthDrops(__M, "a", ' + JSON.stringify(r(0.5, 1)) + ', 2000)'); const n = J('campHealthDrops(__M, "b", ' + JSON.stringify(r(0.2, 0.2)) + ', 3000)'); return m.sw === 1 && m.st === 2000 && m.ht === null && n.st === null && n.s === 0.2; })());
console.log('D. the switches and the rows');
check('bars on, always-on ring off: the old rings are off; with the ring on or the bars off they are back', J('(() => { CAMP.flags.healthbars = true; CAMP.flags.alwaysring = false; const a = campHealthRingsOff(); CAMP.flags.alwaysring = true; const b = campHealthRingsOff(); CAMP.flags.alwaysring = false; CAMP.flags.healthbars = false; const c = campHealthRingsOff(); CAMP.flags.healthbars = true; return [a, b, c].join(); })()') === 'true,false,false');
check('the defaults: bars on, tint flash on, every ring off (always-on, hit ring, circles round items), size 1', J('[CAMP.flags.healthbars, CAMP.flags.hitflash, CAMP.flags.alwaysring, CAMP.flags.hitring, CAMP.flags.circles, CAMP.healthbars.size]').join() === 'true,true,false,false,false,1');
check('circles round items follows its switch (the helper the rings ask)', J('(() => { const a = campCircles(); CAMP.flags.circles = true; const b = campCircles(); CAMP.flags.circles = false; return [a, b].join(); })()') === 'false,true');
check('the N panel has the six rows in the view group', ['healthbars', 'hitflash', 'hitring', 'circles', 'healthsize', 'alwaysring'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'view')`)));
check('the hull arc skips every ship while the bars are on', (() => { g.run('CAMP.flags.healthbars = true; CAMP.flags.alwaysring = false;'); return J('slookArcDraw({ lineStyle() {}, strokePoints() {}, fillStyle() {} }, { camp: __C }, __C.carrier, 1)') === false; })());
// a long name and big numbers do not run into each other over the bars (night card space-game-night-polish-12dec: "CarriSr150/150" as a mission was won)
const FIT = J(`(() => { const mk = w => ({ text: '', width: 0, setText(t) { this.text = t; this.width = t.length * w; return this; }, setPosition() { return this; }, setVisible() { return this; } });
  const G0 = { fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {} }, G = campHealthGeom(1, 'left'), run = (name, sh, hp) => { const tx = { n: mk(8), v: mk(8) }; campHealthBars(G0, tx, G, { name, shield: sh ? { share: 1, now: sh, max: sh } : null, hull: { share: 1, now: hp, max: hp } }, null, 0); return tx.v.text; };
  return { long: run('Carrier', 150, 600), short: run('Hale', 15, 216), w: G.w }; })()`);
check('"Carrier" with S 150/150 and H 600/600 does not fit in the block: the numbers lose their maximums; "Hale" with S 15/15 and H 216/216 fits and is as it was', FIT.long === 'S 150  H 600' && FIT.short === 'S 15/15  H 216/216', JSON.stringify(FIT));
{ // h35 (night 13 Dec, a watch-through: at the launch the cruiser passed under Hale's bars and they were drawn over her)
  const U = J(`(() => { const R = { x: 640, y: 622, w: 200, h: 43 }; return [campHealthUnder(R, [{ x: 717, y: 598, r: 22 }]), campHealthUnder(R, [{ x: 640, y: 360, r: 10 }]), campHealthUnder(R, [{ x: 760, y: 622, r: 10 }]), campHealthUnder(R, [{ x: 760, y: 622, r: 25 }]), campHealthUnder(null, [{ x: 640, y: 622, r: 5 }]), campHealthUnder(R, [])]; })()`);
  check('h35 a ship under the bar block is seen (its middle inside, or its edge over the block\'s edge); one in the middle of the screen, or just clear of the side, is not', U.join() === 'true,false,false,true,false,false', U.join());
  const F = J(`(() => { const mk = () => ({ a: 1, setAlpha(v) { this.a = v; return this; } }), V = { g: mk(), tl: { n: mk(), v: mk() } }, T = { g: mk(), tx: { n: mk(), v: mk() }, none: mk() }, cr = { id: 'carrier-1', x: 0, y: 0, r: 30, hp: 100 }, me = { id: 'me', x: 0, y: 0, hp: 50 };
    const sc = { camp: { ships: [cr, me] }, hud: { tbars: T }, mode: 'play' }, cam = { worldView: { x: 0, y: 0 }, zoom: 1 }, keep = window.campPageHudBarsRect; window.campPageHudBarsRect = () => ({ x: 0, y: 0, w: 200, h: 40 });
    try { const out = []; campHealthUnderFade(sc, V, cam, me, 0); out.push(V.g.a); campHealthUnderFade(sc, V, cam, me, 90); out.push(V.g.a); campHealthUnderFade(sc, V, cam, me, 400); out.push(V.g.a, V.tl.n.a, V.tl.v.a, T.g.a, T.tx.v.a);
      cr.x = 900; campHealthUnderFade(sc, V, cam, me, 500); out.push(V.g.a); campHealthUnderFade(sc, V, cam, me, 900); out.push(V.g.a); sc.camp.ships = [me]; me.x = 0; campHealthUnderFade(sc, V, cam, me, 1000); out.push(V.g.a); return out; } finally { window.campPageHudBarsRect = keep; } })()`);
  check('h35 while the cruiser is under them the bars, their words and the target\'s block fade to ' + J('CAMPHEALTH_UNDER.a') + ' in about ' + J('CAMPHEALTH_UNDER.ms') + ' ms, and come back once she has passed; the ship he flies, under them or not, never fades them', F[0] === 0.3 && F.slice(2, 7).every(a => a === 0.3) && F[7] > 0.3 && F[7] < 1 && F[8] === 1 && F[9] === 1, JSON.stringify(F));
  check('h35 the scene asks for it once a frame, after the bars are drawn (picture only)', /\} else hide\(\);\n  campHealthUnderFade\(scene, V, cam, mine, now\);/.test(readFileSync(ROOT + '/src/camphealth.js', 'utf8')));
}
console.log(failed ? `\nHEALTH FAIL (${failed})` : '\nHEALTH PASS');
process.exit(failed ? 1 : 0);
