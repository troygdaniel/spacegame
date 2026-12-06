// smoke: the target's shield and hull bars under his own at the bottom centre (plain Node, a stand-in scene that records what is drawn)
// Card space-game-target-bars-under-mine (Troy, 5 Dec 2026; src/camptbars.js, using src/camphealth.js's own bar code). Run: node tests/camptbars.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`)), src = f => readFileSync(join(ROOT, f), 'utf8');
g.run(`window.Obj = function () { this.vis = true; this.text = ''; this.rects = []; };
['setScrollFactor', 'setDepth', 'setOrigin', 'lineStyle', 'strokeRect'].forEach(m => { Obj.prototype[m] = function () { return this; }; });
Obj.prototype.clear = function () { this.rects = []; return this; }; Obj.prototype.setColor = function (c) { this.color = c; return this; }; Obj.prototype.setText = function (t) { this.text = t; return this; }; Obj.prototype.setVisible = function (v) { this.vis = v; return this; };
Obj.prototype.setPosition = function (x, y) { this.x = x; this.y = y; return this; }; Obj.prototype.fillStyle = function (c) { this.col = c; return this; }; Obj.prototype.fillRect = function (x, y, w, h) { this.rects.push({ x, y, w, h, col: this.col }); return this; };
window.__scene = C => ({ camp: C, cameras: { main: {} }, hud: {}, mode: 'play', mp: false, time: { now: 1000 }, add: { graphics: () => new Obj(), text: () => new Obj() } });
window.__mk = lab => { CAMP.flags.cockpit = true; if (lab) campLabEnsure(); const C = window.C = campNew(lab ? 'lab' : 1, [], { seed: 3 }); if (!lab) campOrder(C, 'launch'); for (let i = 0; i < 90; i++) campStep(C, 1 / 30); const u = C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.hp > 0 && !x.docked); campCockpitTake(C, u.id); return C; };`);

console.log('A. the switches and the place');
check('Target bars (lab) ON, Target bars OFF, both rows of the N panel with words', J('[CAMP.flags.labbars, CAMP.flags.targetbars]').join() === 'true,false' && ['targetbars', 'labbars'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.kind === 'flag')`) && !/^camp\./.test(J(`uiText('camp.ui.tune.row.${id}')`))));
const G = J('(() => { const m = campHealthGeom(1), t = campTBarsGeom(1); return { m, t, W: typeof W === "number" ? W : 1280, H: typeof H === "number" ? H : 720 }; })()');
check('the block is 0.7 of his, centred like it, right under it (a few px below its foot), and does not reach the key strip at H-35', G.t.w === Math.round(G.m.w * 0.7) && Math.abs(G.t.x + G.t.w / 2 - G.W / 2) <= 1 && G.t.y - (G.m.y + G.m.h) >= 2 && G.t.y - (G.m.y + G.m.h) <= 6 && G.t.y + G.t.h <= G.H - 35, JSON.stringify(G));

console.log('B. in the lab: a target picked, hit, gone');
g.run('__mk(true); window.S = __scene(C);');
g.run('campTBarsSync(S);');
check('nothing picked: nothing is drawn and the texts are hidden (no empty frame)', J('S.hud.tbars.g.rects.length') === 0 && J('S.hud.tbars.tx.n.vis') === false && J('S.hud.tbars.tx.v.vis') === false);
g.run("campLabSpawn(C, 'skiff', 1, 'ahead'); window.E = C.ships.find(u => u.team === 'alien'); C.tgt = E.id; campTBarsSync(S);");
const t1 = J('({ host: campTBarsHostile(), n: S.hud.tbars.tx.n.text, nv: S.hud.tbars.tx.n.vis, v: S.hud.tbars.tx.v.text, nc: S.hud.tbars.tx.n.color, rects: S.hud.tbars.g.rects, G: campTBarsGeom(1), maxHp: E.maxHp, hp: E.hp })');
check('an enemy picked: the bars appear, named with its kind, with the numbers, the hull in the hostile mark colour, inside the block under his', t1.nv === true && /skiff/i.test(t1.n) && /H \d+\/\d+/.test(t1.v) && t1.nc === '#ffb0a4' && t1.rects.some(r => r.col === t1.host) && t1.rects.every(r => r.x >= t1.G.x - 1 && r.x + r.w <= t1.G.x + t1.G.w + 1 && r.y >= t1.G.y && r.y + r.h <= t1.G.y + t1.G.h + 1), JSON.stringify(t1));
const HOST = J('campTBarsHostile()'); const full = J(`S.hud.tbars.g.rects.filter(r => r.col === ${HOST}).map(r => r.w).sort((a, b) => b - a)[0]`);
g.run('E.hp = E.maxHp / 2; campTBarsSync(S);');
const half = J(`S.hud.tbars.g.rects.filter(r => r.col === ${HOST}).map(r => r.w).sort((a, b) => b - a)[0]`);
check('it updates live as the target is hit: half the hull is half the red bar', Math.abs(half / full - 0.5) < 0.06, [full, half].join());
g.run('E.hp = 0; campTBarsSync(S);');
check('the target dies: the bars go away cleanly', J('S.hud.tbars.g.rects.length') === 0 && J('S.hud.tbars.tx.n.vis') === false);
g.run("campLabSpawn(C, 'skiff', 2, 'ahead'); const a = C.ships.filter(u => u.team === 'alien' && u.hp > 0); C.tgt = a[0].id; campTBarsSync(S); window.n1 = S.hud.tbars.tx.n.text; C.tgt = a[1].id; campTBarsSync(S);");
check('the target changes: the block follows the new one at once', J('S.hud.tbars.tx.n.vis') === true && J('S.hud.tbars.g.rects.length') > 0);
g.run("C.tgt = ''; window.__held = campHeldNow; campHeldNow = () => ({ kind: 'friendly', id: 'cruiser', name: 'Cruiser', unit: C.carrier, post: null }); campTBarsSync(S); campHeldNow = __held;"); // (the held friendly is the HUD's numbering: a stand-in for it)
check('the cruiser picked as the friendly: its bars show in the health colour, not the hostile colour', J('S.hud.tbars.tx.n.vis') === true && J("S.hud.tbars.tx.n.color") === '#cfe9ff' && !J(`S.hud.tbars.g.rects.some(r => r.col === ${HOST})`));
g.run("C.fsel = ''; C.tgt = ''; CAMP.flags.healthbars = false; campLabSpawn(C, 'skiff', 1, 'ahead'); C.tgt = C.ships.filter(u => u.team === 'alien' && u.hp > 0)[0].id; campTBarsSync(S);");
check('the health bars switch off: no target bars either', J('S.hud.tbars.g.rects.length') === 0 && (g.run('CAMP.flags.healthbars = true;'), true));
g.run('CAMP.flags.labbars = false; campTBarsSync(S);');
check('Target bars (lab) off: nothing in the lab', J('S.hud.tbars.g.rects.length') === 0 && (g.run('CAMP.flags.labbars = true;'), true));

console.log('C. in the shipped game');
g.run("__mk(false); window.S2 = __scene(C); const e = campSpawn(C, 'skiff', C.carrier.x + 300, C.carrier.y); C.tgt = e.id; campTBarsSync(S2);");
check('level 1 with the lab switch on and Target bars off: nothing is drawn', J('!!C.tgt') && J('S2.hud.tbars.g.rects.length') === 0);
check('Target bars on: the same battle draws the block', (g.run('CAMP.flags.targetbars = true; campTBarsSync(S2);'), J('S2.hud.tbars.g.rects.length') > 0) && (g.run('CAMP.flags.targetbars = false;'), true));

console.log('D. what stays');
const sc = src('src/campaignscene.js'), tb = src('src/camptbars.js'), hl = src('src/camphealth.js');
check('the scene calls it every frame, the page loads it after camphealth.js, the same bar code draws it', /campTBarsSync\(this\)/.test(sc) && /camphealth\.js[\s\S]*camptbars\.js/.test(src('index.html')) && /campHealthBars\(V\.g, V\.tx, G/.test(tb));
check('his own bars are drawn as before (the one added argument is optional), the top right panel is not touched, no ring comes back, nothing is read by the sim', /campHealthBars\(V\.g, V\.tl, campHealthGeom\(size, 'left'\), mr, campHealthDrops\(V\.ml, mine\.id, mr, now\), now\)/.test(hl) && !/strokeCircle|campRing/.test(tb) && !/camptbars/.test(src('src/camptdisp.js')) && !/camptbars|campTBars/.test(src('src/campaign.js').replace(/\/\/[^\n]*/g, '')));
console.log(failed ? `\nCAMPTBARS FAIL (${failed})` : '\nCAMPTBARS PASS');
process.exit(failed ? 1 : 0);
