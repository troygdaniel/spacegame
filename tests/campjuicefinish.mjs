// smoke: the nearly-dead mark (src/campjuicefinish.js, 19 Dec 2026): the hit of his that first takes a hostile under three tenths of its hull cracks and rings once, later hits on it draw a white X; only his hull hits, off with the switch, ?finishmark=0 or ?juice=0; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicefinish.mjs   (exit code 1 on a failed check)
import { readFileSync } from "node:fs";
import { nodeGame, ROOT } from "./nodegame.mjs";
let failed = 0, n = 0;
const check = (name, cond, detail = "") => { n++; if (cond) console.log("  ok   " + name); else { failed++; console.log(`  FAIL ${name}${detail ? "  (" + String(detail).slice(0, 500) + ")" : ""}`); } };
const g = nodeGame(); g.run("campLabEnsure();");
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? "null"`));
const setup = flag => g.run(`CAMP.flags.cockpit = true; window.C = campNew("lab", [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0 && u !== me);
  window.lines = []; window.rings = []; window.notes = 0; window.G0 = { clear() { lines.length = 0; rings.length = 0; return this; }, lineStyle(w, c, a) { this.ls = [w, c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.ls[1], this.ls[2]]); return this; }, strokeCircle(x, y, r) { rings.push([x, y, r, this.ls[1], this.ls[2]]); return this; } };
  ["fillStyle", "fillCircle", "fillTriangle", "fillRect", "strokeRect", "beginPath", "arc", "strokePath", "moveTo", "lineTo", "fillPath", "closePath"].forEach(k => { G0[k] = function () { return this; }; });
  window.mkS = C1 => { const S1 = { camp: C1, mode: "play", add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() { window.shook = true; } } } }; campJuiceReset(S1); S1.juiceG = G0; return S1; };
  window.S = mkS(C);
  Object.keys(CAMP.flags).forEach(k => { if (CAMPJUICE.parts.some(p => p.flag === k && k !== "${flag}")) CAMP.flags[k] = false; }); /* (the other pieces draw too: off here so what is counted is this piece's) */
  window.ev = e => campJuiceEvent(S, e); window.foes = () => C.ships.filter(u => u.team === "alien" && u.hp > 0);
  window.pump = (C1, S1) => { C1.events.forEach(e => campJuiceEvent(S1, e)); C1.events.length = 0; campJuiceFrame(S1, 33); };
  window.twin = (flag, read) => { const run = on => { CAMP.flags[flag] = on; const C2 = campNew("lab", [], { seed: 5 }); campStep(C2, 2); const f = C2.ships.find(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0); campCockpitTake(C2, f.id); for (let i = 0; i < 3; i++) campSpawn(C2, "raider", f.x + 260 + 40 * i, f.y + 30 * i); C2.cockpit.input.fire = true;
    const S2 = mkS(C2); for (let i = 0; i < 900; i++) { campStep(C2, 1 / 30); pump(C2, S2); } return [JSON.stringify(C2), read(S2)]; }; const a = run(true), b = run(false); CAMP.flags[flag] = true; return [a[0] === b[0] && a[0].length > 1000, a[1], b[1]]; };`);
const quiet = file => { const code = readFileSync(ROOT + "/src/" + file, "utf8").split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n"); return !/Math\.random|\.shake\(|\.hp\s*[-+]?=[^=]|C\.rng|u\.\w+\s*[-+]?=[^=]|me\.\w+\s*[-+]?=[^=]/.test(code); };
const done = id => { check("the piece is alive (it never threw) and no error was logged", J(`!CAMPJUICE.parts.find(p => p.id === "${id}").dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300)); console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`); process.exit(failed ? 1 : 0); };

console.log('A. the switch and the rule');
setup('finishmark');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.finishmark') === true && J(`campJuiceOn('finishmark')`) === true);
check('2 nearly dead: alive and under the share of its whole hull', J('[campJuiceFinishIs({ hp: 29, maxHp: 100 }), campJuiceFinishIs({ hp: 30, maxHp: 100 }), campJuiceFinishIs({ hp: 0, maxHp: 100 }), campJuiceFinishIs(null), campJuiceFinishIs({ hp: 5 })]').join() === 'true,false,false,false,false');
check('3 the ring closes in and is over after its time; so is the X', J(`(() => { const K = CAMPJFINISH, a = campJuiceFinishRingAt(0), b = campJuiceFinishRingAt(K.ring.ms - 1), c = campJuiceFinishRingAt(K.ring.ms), x = campJuiceFinishXAt(0), y = campJuiceFinishXAt(K.x.ms); return a.r === K.ring.r[0] && b.r < a.r && b.r >= K.ring.r[1] - 0.01 && c === null && x.a === 1 && y === null && campJuiceFinishRingAt(-1) === null; })()`) === true);
console.log('B. in a battle');
g.run(`window.foe = campSpawn(C, 'raider', me.x + 300, me.y); window.hit = (by, o) => ev(Object.assign({ type: 'hit', x: foe.x, y: foe.y, id: foe.id, hull: true, side: 'own', by }, o || {})); window.hp0 = foe.hp;`);
const snap = g.run('window.t0 = C.t; JSON.stringify(C)');
check('4 a hit on a healthy hostile: nothing', (g.run('hit(me.id); campJuiceFrame(S, 16);'), J('S.juice.finish.n') === 0 && J('rings.length + lines.length') === 0));
check('5 his hit that leaves it nearly dead: one crack, a white ring on it; no X yet', (g.run('foe.hp = foe.maxHp * 0.2; hit(me.id); campJuiceFrame(S, 16);'), J('S.juice.finish.n') === 1 && J('rings.length') === 1 && J('rings[0][3] === CAMPJFINISH.color && rings[0][0] === foe.x') && J('lines.length') === 0));
check('6 his next hits on it: a white X of four ticks, and no second crack', (g.run('C.t += 50; hit(me.id); hit(me.id); campJuiceFrame(S, 16);'), J('S.juice.finish.n') === 1 && J('lines.length') === 4 && J('lines.every(l => l[4] === CAMPJFINISH.color)')));
check('7 both are gone after their time, and at once when it dies', (g.run('C.t += 400; campJuiceFrame(S, 16); window.a = rings.length + lines.length; hit(me.id); foe.hp = 0; campJuiceFrame(S, 16);'), J('a') === 0 && J('rings.length + lines.length') === 0 && J('S.juice.finish.xs.length') === 0));
check('8 not his: the wing\'s hit, a hit the shield took, a hit on a friend, a torpedo', (g.run(`foe.hp = foe.maxHp * 0.2; S.juice.finish.told = {}; window.n0 = S.juice.finish.n; hit(mate.id); hit(me.id, { hull: false }); hit(me.id, { side: 'foe' }); hit(me.id, { id: mate.id }); hit(me.id, { id: 'torpedo-1' });`), J('S.juice.finish.n === n0')));
check('9 none in the cruiser, none with the switch off, ?finishmark=0 or ?juice=0', (g.run(`window.cp = C.cockpit; C.cockpit = null; hit(me.id); C.cockpit = cp; CAMP.flags.finishmark = false; hit(me.id); CAMP.flags.finishmark = true; location = { search: '?finishmark=0' }; hit(me.id); location = { search: '?juice=0' }; hit(me.id); location = { search: '' };`), J('S.juice.finish.n === n0')));
check('10 the sim is not written by any of it (what this test moved is put back)', g.run('C.t = t0; foe.hp = hp0; JSON.stringify(C)') === snap);
check('11 the same battle with the piece on and off ends in the same state, and it told only when on', (() => { const r = J(`twin('finishmark', S2 => S2.juice.finish.n)`); return r[0] === true && r[1] > 0 && r[2] === 0; })());
check('12 the file shakes nothing, draws no random number and writes nothing to a ship', quiet('campjuicefinish.js'));
done('finishmark');
