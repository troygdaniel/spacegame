// smoke: the Flight Lab, first landing (card space-game-flight-lab; Troy, 4 Dec 2026): a Campaign mission with no goal and no score, enemies on demand, mend, clear, reset, the fighter or the cruiser; src/camplab.js
// plain Node. The level is made lazily (no table that walks CAMP.levels sees it), nothing ends the run (a won or a lost is never set, the cruiser is never lost), the spawn counts and places, the keys, the address, the Long Haul untouched.
//   A  the level: lazy, one mission with no waves and no convoys, a field with no Earth; the address ?lab
//   B  a battle: no result whatever happens, the cruiser comes back whole, the fighter is taken at the start and again after a loss
//   C  spawn: counts 1 to 8, the kinds, ahead / around / far; clear removes them with no kill counted; mend and reset
//   D  the keys and the strip (a stand-in scene); the Long Haul and the other levels untouched
// Run: node tests/camplab.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

console.log('A. the level and the address');
check('the lab level is not in the table until it is asked for (nothing that walks CAMP.levels sees it)', J('Object.keys(CAMP.levels).join()') === '1,2,3,home');
g.run('campLabEnsure();');
check('then it is: one mission of kind lab with no waves and no convoys, a field with no Earth and no objectives', J('Object.keys(CAMP.levels).join()') === '1,2,3,home,lab' && J('campMissions("lab").length') === 1 && J('campMissionRow("lab", 0).waves.length') === 0 && J('campMissionRow("lab", 0).convoys.length') === 0 && J('CAMP.levels.lab.earth') === false && J('!campMissionRow("lab", 0).objectives'));
check('the address: ?lab, ?lab=1, on, true, yes open it; ?lab=0, ?labs, ?campaign=1 and nothing do not', ['?lab', '?lab=1', '?x=2&lab=on', '?LAB=True', '?lab=yes'].every(s => J(`campLabAddr(${JSON.stringify(s)})`) === true) && ['?lab=0', '?labs=1', '?campaign=1', '', '?lab=no'].every(s => J(`campLabAddr(${JSON.stringify(s)})`) === false));

console.log('B. a battle');
g.run(`window.mk = () => { window.C = campNew('lab', [], { seed: 1 }); for (let i = 0; i < 90; i++) campStep(C, 1 / 30); return C; };`); g.run('mk();');
check('a lab battle is the lab\'s: C.lab, no result, the cruiser and the wing out, and the fighter is taken at the start (the lab flies the fighter)', J('!!C.lab') && J('C.result') === null && J('C.ships.filter(u => u.kind === "fighter").length') === 3 && J('!!C.cockpit'));
check('nothing ends it: with the cruiser at 0 hull and the Earth side lost, a won and a lost are never set', (g.run('C.carrier.hp = 0; for (let i = 0; i < 60; i++) campStep(C, 1 / 30); campEnd(C, "lost", "carrier"); campEnd(C, "won", "x");'), J('C.result') === null));
g.run('mk(); C.carrier.hp = 3; campStep(C, 1 / 30);');
check('the cruiser is never lost: under a quarter of its hull it is whole again', J('C.carrier.hp === C.carrier.maxHp'));
g.run('mk(); campLabFly(C, "cruiser");');
check('the F2 switch: the cruiser flown gives the fighter back; the fighter again takes one', J('!C.cockpit') && (g.run('campLabFly(C, "fighter");'), J('!!C.cockpit') && J('C.lab.fly') === 'fighter'));
g.run('mk(); C.ships.filter(u => u.kind === "fighter").forEach(u => { u.hp = 0; }); for (let i = 0; i < 4; i++) campStep(C, 1 / 30);');
check('a fighter he flew and lost: the run goes on, no result', J('C.result') === null);

console.log('C. spawn, clear, mend, reset');
g.run('mk();');
const counts = [0, 1, 3, 8, 12, 40].map(k => J(`(() => { campLabClear(C); return campLabSpawn(C, "skiff", ${k}, "ahead"); })()`));
check('the count is 1 to 30: 0 makes 1, 40 makes 30 (the least and the most)', counts.join() === '1,1,3,8,12,30', counts.join());
const kinds = ['skiff', 'cutter', 'brute', 'patrol', 'tboat', 'raider', 'drone', 'gunship'].map(k => J(`(() => { campLabClear(C); return [campLabSpawn(C, "${k}", 2, "ahead"), C.ships.filter(u => u.lab).map(u => u.kind).join()]; })()`));
check('every kind is made, two of each; an unknown kind makes none', kinds.every((r, i) => r[0] === 2) && J('campLabSpawn(C, "dragon", 3, "ahead")') === 0, JSON.stringify(kinds));
check('hostile kinds go for the cruiser (goal carrier); the patrol is a neutral ship', (g.run('campLabClear(C); campLabSpawn(C, "raider", 2, "ahead"); campLabSpawn(C, "patrol", 1, "ahead");'), J('C.ships.filter(u => u.lab && u.team === "alien").every(u => u.goal === "carrier")') && J('C.ships.filter(u => u.lab && u.team === "neutral").length') === 1));
const place = w => J(`(() => { campLabClear(C); const e = campLabEye(C); e.rot = 1.0; campLabSpawn(C, "skiff", 4, "${w}"); const u = C.ships.filter(x => x.lab); const d = u.map(x => Math.hypot(x.x - e.x, x.y - e.y)); const ang = u.map(x => Math.abs(Math.atan2(Math.sin(Math.atan2(x.y - e.y, x.x - e.x) - e.rot), Math.cos(Math.atan2(x.y - e.y, x.x - e.x) - e.rot)))); return { d: d.map(Math.round), ahead: ang.every(a => a < 0.6), spread: Math.max(...ang) > 0.4 }; })()`);
check('ahead: 700 px off, in front of the ship he flies; around: 600 px, all the way round; far: 2,400 px, in front', (() => { const a = place('ahead'), r = place('around'), f = place('far'); return a.d.every(x => x === 700) && a.ahead && r.d.every(x => x === 600) && r.spread && f.d.every(x => x === 2400) && f.ahead; })(), JSON.stringify([place('ahead'), place('around')]));
g.run('mk(); campLabSpawn(C, "raider", 4, "around"); const k0 = C.kills;');
check('clear takes every enemy out with no kill counted and nothing respawns', (g.run('window.kb = C.kills; campLabClear(C); for (let i = 0; i < 90; i++) campStep(C, 1 / 30);'), J('C.ships.filter(u => u.team === "alien").length') === 0 && J('C.kills') === J('kb')));
g.run('mk(); C.carrier.hp = 40; C.ships.filter(u => u.kind === "fighter").forEach(u => { u.hp = 1; }); campLabHeal(C);');
check('mend: the cruiser\'s hull, the fighters\' hulls', J('C.carrier.hp === C.carrier.maxHp') && J('C.ships.filter(u => u.kind === "fighter").every(u => u.hp === u.maxHp)'));
g.run('mk(); C.ships.filter(u => u.kind === "fighter").forEach(u => { u.hp = 0; }); C.ships = C.ships.filter(u => u.kind !== "fighter" || u.hp > 0); campLabHeal(C);');
check('a lost wing comes back out beside the cruiser', J('C.ships.filter(u => u.kind === "fighter" && u.hp > 0).length') >= 1);
g.run('mk(); campLabSpawn(C, "gunship", 3, "ahead"); C.carrier.x = 999; C.carrier.y = -400; C.carrier.vx = 80; C.carrier.hp = 20; campLabReset(C);');
check('reset: the field as it began: no enemy, the cruiser mended, at the start, still', J('C.ships.filter(u => u.team === "alien" || u.lab).length') === 0 && J('C.carrier.hp === C.carrier.maxHp') && J('C.carrier.x') === 0 && J('C.carrier.y') === 0 && J('C.carrier.vx') === 0);

console.log('D. the keys, the strip, the rest of the game');
g.run(`window.T = []; window.toast = (s, t) => { T.push(t); }; window.ev = (code, shift) => ({ code, shiftKey: !!shift }); window.S = { camp: null }; mk(); S.camp = C;`);
check('PageDown and PageUp choose the kind (round), Shift with them the count (1 to 30), End the place (round)', (() => { g.run('campLabKey(S, ev("PageDown")); campLabKey(S, ev("PageDown"));'); const k = J('C.lab.kind'); g.run('campLabKey(S, ev("PageUp"));'); const k2 = J('C.lab.kind'); g.run('for (let i = 0; i < 40; i++) campLabKey(S, ev("PageDown", true));'); const hi = J('C.lab.n'); g.run('for (let i = 0; i < 40; i++) campLabKey(S, ev("PageUp", true));'); const lo = J('C.lab.n'); g.run('campLabKey(S, ev("End")); campLabKey(S, ev("End"));'); return k === 'brute' && k2 === 'cutter' && hi === 30 && lo === 1 && J('C.lab.where') === 'far'; })());
check('Insert spawns what is set, Delete removes every enemy, Home mends, Shift+Home resets, F2 switches the ship; every one says so; other keys are not the lab\'s', (() => { g.run('C.lab.n = 3; C.lab.kind = "skiff"; C.lab.where = "ahead"; T.length = 0;'); const a = J('campLabKey(S, ev("Insert"))') && J('C.ships.filter(u => u.lab).length') === 3; const b = J('campLabKey(S, ev("Delete"))') && J('C.ships.filter(u => u.lab).length') === 0; g.run('C.carrier.hp = 50;'); const c = J('campLabKey(S, ev("Home"))') && J('C.carrier.hp === C.carrier.maxHp'); const d = J('campLabKey(S, ev("Home", true))'); const e = J('campLabKey(S, ev("F2"))') && J('C.lab.fly') === 'cruiser'; const f = J('campLabKey(S, ev("KeyA"))') === false && J('campLabKey({ camp: { lab: null } }, ev("Insert"))') === false; return a && b && c && d && e && f && J('T.length') >= 5; })(), J('T.length'));
check('a Mac has no Insert: V spawns too (the same as Insert), and the strip says "V or Ins spawn" and the fn forms of the other keys', (g.run('mk(); S.camp = C; C.lab.kind = "raider"; C.lab.n = 2; C.lab.where = "ahead"; campLabKey(S, ev("KeyV"));'), J('C.ships.filter(u => u.lab).length') === 2) && J('campLabKey(S, ev("KeyV"))') === true && /V or Ins spawn/.test(src('src/camplab.js')) && ['fn+Backspace', 'fn+Left', 'fn+Right', 'fn+Up', 'fn+Down'].every(w => src('src/camplab.js').includes(w)) && J('CAMPLAB.keys.spawn2') === 'KeyV');
check('the scene: the lab\'s keys come before the panels\' in play and only in the lab; the strip and the address are wired; the file is in the page once', /C && C\.lab && !typing && typeof campLabKey === 'function' && campLabKey\(this, e\)/.test(src('src/campaignscene.js')) && /campLabStrip\(this\)/.test(src('src/campaignscene.js')) && /campLabAddr\(\) && !CAMP_ADDR\.used/.test(src('src/title.js')) && (src('index.html').match(/src\/camplab\.js/g) || []).length === 1);
check('a battle of any other level is not the lab\'s (no C.lab, ends as before); the Long Haul files do not mention the lab', (() => { g.run('window.C1 = campNew(1, [], { seed: 1 });'); return J('C1.lab') === undefined || J('C1.lab') === null; })() && !/campLab|camplab/.test(src('src/feel.js') + src('src/clickmove.js') + src('src/enemies.js')));
console.log('F. tonnes of enemies');
g.run('mk(); campLabSpawn(C, "raider", 30, "ahead"); campLabSpawn(C, "raider", 30, "around"); campLabSpawn(C, "drone", 5, "far");');
check('60 hostile ships alive at most: a 65th makes the oldest go (35 raiders + 30 spawned ... the first ones are the ones removed), none is counted as a kill', J('C.ships.filter(u => u.lab && u.team === "alien" && u.hp > 0).length') === 60 && J('C.ships.filter(u => u.lab && u.kind === "drone").length') === 5 && J('C.ships.filter(u => u.lab && u.kind === "raider").length') === 55 && J('(C.stats && C.stats.kills) || 0') === 0);
check('every ship still alive is in the by-id table, none removed is', J('C.ships.every(u => C.by[u.id] === u)') && J('Object.keys(C.by).length') === J('C.ships.length'));
g.run('mk(); C.lab.n = 1; S.camp = C; campLabKey(S, { code: "PageDown", shiftKey: true, altKey: true });');
check('Shift+Alt+PageDown steps the count by 5, Shift alone by 1, never past 30 or under 1', J('C.lab.n') === 6 && (g.run('campLabKey(S, { code: "PageDown", shiftKey: true });'), J('C.lab.n') === 7) && (g.run('for (let i = 0; i < 9; i++) campLabKey(S, { code: "PageDown", shiftKey: true, altKey: true });'), J('C.lab.n') === 30) && (g.run('for (let i = 0; i < 9; i++) campLabKey(S, { code: "PageUp", shiftKey: true, altKey: true });'), J('C.lab.n') === 1));
g.run('mk(); campLabSpawn(C, "raider", 30, "ahead");');
check('30 ahead stand in a narrow arc of three ranks, none on top of another', (() => { const p = J('C.ships.filter(u => u.lab).map(u => [Math.round(u.x), Math.round(u.y)])'); return new Set(p.map(q => q.join())).size === 30; })());
{ g.run('mk(); campLabSpawn(C, "gunship", 30, "around"); campLabSpawn(C, "raider", 30, "ahead");'); const t0 = performance.now(); g.run('for (let i = 0; i < 300; i++) campStep(C, 1 / 30);'); const ms = (performance.now() - t0) / 300; console.log('       (60 hostile ships: ' + ms.toFixed(2) + ' ms a step in plain node, of 16.7 ms for 60 frames a second)'); check('60 ships: a step of the sim costs well under a frame (under 8 ms in plain node)', ms < 8, ms.toFixed(2)); }

console.log('E. the enemy feel');
g.run('mk(); campLabSpawn(C, "raider", 2, "ahead"); campStep(C, 1 / 30); window.U = C.ships.find(u => u.lab);');
const b0 = J('({ hp: U.hp, v: U.vmax, t: U.turn })');
g.run('CAMPLAB.feel.hp = 2; CAMPLAB.feel.speed = 1.5; CAMPLAB.feel.turn = 0.5; campStep(C, 1 / 30);');
check('hull x2 doubles it and keeps its share; speed x1.5 and turn x0.5 apply live', J('U.hp') === b0.hp * 2 && J('U.maxHp') === b0.hp * 2 && Math.abs(J('U.vmax') - b0.v * 1.5) < 1e-6 && Math.abs(J('U.turn') - b0.t * 0.5) < 1e-9);
g.run('CAMPLAB.feel.hp = 1; CAMPLAB.feel.speed = 1; CAMPLAB.feel.turn = 1; campStep(C, 1 / 30);');
check('back to 1 gives the original numbers', J('U.hp') === b0.hp && J('U.vmax') === b0.v && J('U.turn') === b0.t);
g.run('CAMPLAB.feel.dmg = 3; campStep(C, 1 / 30);');
check('damage x3 reaches the shots (C.dmgS)', Math.abs(J('C.dmgS / C.lab.dmg0') - 3) < 1e-9);
g.run('CAMPLAB.feel.dmg = 99; CAMPLAB.feel.hp = -4; campStep(C, 1 / 30);');
check('a number far out is held to its limit (damage 5, hull 0.1)', Math.abs(J('C.dmgS / C.lab.dmg0') - 5) < 1e-9 && Math.abs(J('U.maxHp / U.lab0.max') - 0.1) < 1e-9);
g.run('CAMPLAB.feel.dmg = 1; CAMPLAB.feel.hp = 1;');
check('a battle of another level is not touched by the feel', (g.run('window.C1 = campNew(1, [], { seed: 1 }); CAMPLAB.feel.hp = 3; for (let i = 0; i < 30; i++) campStep(C1, 1 / 30); CAMPLAB.feel.hp = 1;'), J('C1.ships.every(u => !u.lab0)')));
check('every feel number is an N row in the Foes group, with words', ['labhp', 'labspeed', 'labturn', 'labrate', 'labdmg', 'labshot'].every(id => J('CAMP_TUNE.rows.some(r => r.id === "' + id + '" && r.group === "foes")') && src('content/text/camptune.md').includes('camp.ui.tune.row.' + id + ' |')));

check('the strip no longer hints Shift+PgUp/Dn, F2 or F3 (card space-game-lab-keys-row-keycaps); the keys still do their work (the key table)', !/Shift\+PgUp|F2 |F3 mark/.test(src('src/camplab.js').split('\n').filter(l => l.includes('want = ')).join('')) && J("CAMPLAB.keys.fly") === 'F2' && J("CAMPLAB.keys.mark") === 'F3');
check('the bottom key row sits at the bottom right, drawn as keycaps (a raised cap with a lip, capitals)', /\.ph-first \{[^}]*right: 1\.1em/.test(src('src/camppagehud.css')) && !/\.ph-first \{[^}]*left: 50%/.test(src('src/camppagehud.css')) && /\.ph-first \.ph-k \{[^}]*border-bottom[^}]*text-transform: uppercase|\.ph-first \.ph-k \{[^}]*text-transform: uppercase[^}]*border-bottom/.test(src('src/camppagehud.css')));
check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nFLIGHT LAB FAIL: ${failed} of ${n} checks failed` : `\nFLIGHT LAB PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
