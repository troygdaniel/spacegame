// smoke: the kill tally (src/campjuicetally.js, 19 Dec 2026): each kill of the fighter he flies chalks a stroke beside it, four and a slash for five, the run's whole count, shown a moment; only his kills; off with the switch, ?killtally=0 or ?juice=0; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicetally.mjs   (exit code 1 on a failed check)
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
  window.twin = (flag, read) => { const run = on => { CAMP.flags[flag] = on; const C2 = campNew("lab", [], { seed: 5 }); campStep(C2, 2); const f = C2.ships.find(u => u.team === "earth" && u.kind === "fighter" && u.hp > 0); campCockpitTake(C2, f.id); for (let i = 0; i < 3; i++) { const r = campSpawn(C2, "raider", f.x + Math.cos(f.rot) * (160 + 50 * i), f.y + Math.sin(f.rot) * (160 + 50 * i)); r.hp = 1; } /* (weak and dead ahead: he kills them himself) */ C2.cockpit.input.fire = true;
    const S2 = mkS(C2); for (let i = 0; i < 900; i++) { campStep(C2, 1 / 30); pump(C2, S2); } return [JSON.stringify(C2), read(S2)]; }; const a = run(true), b = run(false); CAMP.flags[flag] = true; return [a[0] === b[0] && a[0].length > 1000, a[1], b[1]]; };`);
const quiet = file => { const code = readFileSync(ROOT + "/src/" + file, "utf8").split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n"); return !/Math\.random|\.shake\(|\.hp\s*[-+]?=[^=]|C\.rng|u\.\w+\s*[-+]?=[^=]|me\.\w+\s*[-+]?=[^=]/.test(code); };
const done = id => { check("the piece is alive (it never threw) and no error was logged", J(`!CAMPJUICE.parts.find(p => p.id === "${id}").dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300)); console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`); process.exit(failed ? 1 : 0); };

console.log('A. the switch and the rule');
setup('killtally');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.killtally') === true && J(`campJuiceOn('killtally')`) === true);
check('2 the board shows the count up to its cap, then starts again', J('[0, 1, 5, 20, 21, 40, 41].map(campJuiceTallyShown)').join() === '0,1,5,20,1,20,1');
check('3 four strokes upright and the fifth a slash across them; the sixth starts a new five further right', J(`(() => { const L = campJuiceTallyStrokes(6), K = CAMPJTALLY; return L.length === 6 && L.slice(0, 4).every((q, i) => !q.slash && q.x0 === q.x1 && q.x0 === i * K.gap && q.y1 - q.y0 === K.h) && L[4].slash && L[4].x0 < 0 && L[4].x1 > 3 * K.gap && L[4].y0 > L[4].y1 && !L[5].slash && L[5].x0 > L[4].x1 && campJuiceTallyStrokes(0).length === 0; })()`) === true);
check('4 the newest stroke is drawn in, the board fades at the end and is over after its time', J(`(() => { const K = CAMPJTALLY, a = campJuiceTallyAt(0), b = campJuiceTallyAt(K.grow), c = campJuiceTallyAt(K.ms - K.fade / 2), d = campJuiceTallyAt(K.ms); return a.grow === 0 && a.a === 1 && b.grow === 1 && c.a === 0.5 && d === null && campJuiceTallyAt(-1) === null; })()`) === true);
console.log('B. in a battle');
g.run(`window.kill = (by, o) => ev(Object.assign({ type: 'boom', x: me.x + 200, y: me.y, big: false, id: 'raider-x', kind: 'raider', team: 'alien', by }, o || {}));`);
const snap = g.run('window.t0 = C.t; JSON.stringify(C)');
check('5 his kill: one stroke beside his fighter (right of it and below)', (g.run('kill(me.id); C.t += CAMPJTALLY.grow; campJuiceFrame(S, 16);'), J('S.juice.tally.n') === 1 && J('lines.length') === 1 && J('lines[0][0] > me.x && lines[0][1] > me.y && lines[0][4] === CAMPJTALLY.color')));
check('6 five kills: five lines, the last the slash; the sixth kill later in the run shows all six', (g.run('for (let i = 0; i < 4; i++) kill(me.id); C.t += CAMPJTALLY.grow; campJuiceFrame(S, 16); window.five = lines.length; C.t += 60000; campJuiceFrame(S, 16); window.gone = lines.length; kill(me.id); campJuiceFrame(S, 16);'), J('five') === 5 && J('gone') === 0 && J('lines.length') === 6 && J('S.juice.tally.drawn') === 6));
check('7 not his: a wingman\'s kill, the turrets\', a friend lost, a torpedo, a pod', (g.run(`window.n0 = S.juice.tally.n; kill(mate.id); kill(C.carrier.id); kill(undefined); kill(me.id, { team: 'earth' }); kill(me.id, { kind: 'torpedo' }); kill(me.id, { pod: true });`), J('S.juice.tally.n === n0')));
check('8 none in the cruiser, none with the switch off, ?killtally=0 or ?juice=0', (g.run(`window.cp = C.cockpit; C.cockpit = null; kill(me.id); C.cockpit = cp; CAMP.flags.killtally = false; kill(me.id); CAMP.flags.killtally = true; location = { search: '?killtally=0' }; kill(me.id); location = { search: '?juice=0' }; kill(me.id); location = { search: '' };`), J('S.juice.tally.n === n0')));
check('9 the sim is not written by any of it (the clock this test moved is put back)', g.run('C.t = t0; JSON.stringify(C)') === snap);
check('10 the same battle with the piece on and off ends in the same state, and it counted only when on (as many as the sim\'s own count of his kills)', (() => { const r = J(`twin('killtally', S2 => [S2.juice.tally.n, S2.camp.ownKills | 0])`); return r[0] === true && r[1][0] > 0 && r[1][0] === r[1][1] && r[2][0] === 0; })(), JSON.stringify(J(`twin('killtally', S2 => [S2.juice.tally.n, S2.camp.ownKills | 0]).slice(1)`)));
check('11 the file makes no sound, shakes nothing, draws no random number and writes nothing to a ship', quiet('campjuicetally.js') && !/\btone\(|\bburst\(|\bsfx\(/.test(readFileSync(ROOT + '/src/campjuicetally.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')));
done('killtally');
