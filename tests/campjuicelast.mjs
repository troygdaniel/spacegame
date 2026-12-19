// smoke: the last-one mark (src/campjuicelast.js, 19 Dec 2026): two or more hostiles become one and it wears a pulsing diamond with two notes, once; gone when it dies or more arrive; not at the start, not for a lone arrival; off with the switch, ?lastone=0 or ?juice=0; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicelast.mjs   (exit code 1 on a failed check)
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
setup('lastone');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.lastone') === true && J(`campJuiceOn('lastone')`) === true);
check('2 two or more became one: yes; anything else: no', J('[campJuiceLastNew(2, 1), campJuiceLastNew(5, 1), campJuiceLastNew(1, 1), campJuiceLastNew(0, 1), campJuiceLastNew(null, 1), campJuiceLastNew(3, 2), campJuiceLastNew(2, 0)]').join() === 'true,true,false,false,false,false,false');
check('3 the diamond comes in from far out, then pulses between its two sizes', J(`(() => { const K = CAMPJLAST, a = campJuiceLastAt(0), b = campJuiceLastAt(K.snap + K.beat), c = campJuiceLastAt(K.snap + K.beat * 1.5 - K.snap); return a.r === K.from && Math.abs(b.r - (K.r[0] + (K.r[1] - K.r[0]) * (0.5 - 0.5 * Math.cos((K.snap + K.beat) / K.beat * 2 * Math.PI)))) < 1e-9 && b.r >= K.r[0] && b.r <= K.r[1] && b.a >= K.a[0] && b.a <= K.a[1] && campJuiceLastAt(-1) === null; })()`) === true);
console.log('B. in a battle');
g.run(`foes().forEach(u => { u.hp = 0; }); C.ships = C.ships.filter(u => u.team !== 'alien'); window.snap0 = () => JSON.stringify(C);`);
check('4 the first look tells nothing, and a lone hostile that arrives is not a last one', (g.run(`campJuiceFrame(S, 16); window.f1 = campSpawn(C, 'raider', me.x + 300, me.y); campJuiceFrame(S, 16);`), J('S.juice.last.n') === 0 && J('lines.length') === 0));
check('5 three hostiles, two die: the one left wears a diamond of four lines, told once', (g.run(`window.f2 = campSpawn(C, 'raider', me.x + 340, me.y); window.f3 = campSpawn(C, 'raider', me.x + 380, me.y); campJuiceFrame(S, 16); window.snap = snap0(); f1.hp = 0; campJuiceFrame(S, 16); window.mid = S.juice.last.n; f2.hp = 0; campJuiceFrame(S, 16); campJuiceFrame(S, 16);`), J('mid') === 0 && J('S.juice.last.n') === 1 && J('S.juice.last.id === f3.id') && J('lines.length') === 4 && J('lines.every(l => l[4] === CAMPJLAST.color)')));
check('6 more arrive: the mark goes; they die again: it is told again', (g.run(`window.f4 = campSpawn(C, 'raider', me.x + 420, me.y); campJuiceFrame(S, 16); window.a = lines.length; f4.hp = 0; campJuiceFrame(S, 16);`), J('a') === 0 && J('S.juice.last.n') === 2 && J('lines.length') === 4));
check('7 it dies: the mark goes; a torpedo and a ship the story holds back are not counted', (g.run(`f3.hp = 0; campJuiceFrame(S, 16);`), J('lines.length') === 0 && J(`campJuiceLastFoes({ ships: [{ team: 'alien', hp: 1 }, { team: 'alien', hp: 1, sfQuiet: true }, { team: 'alien', hp: 1, kind: 'torpedo' }, { team: 'earth', hp: 1 }, { team: 'alien', hp: 0 }] }).length`) === 1));
check('8 nothing with the switch off, ?lastone=0 or ?juice=0, on a card, or when the mission is over', (g.run(`window.n0 = S.juice.last.n; window.two = () => { f1.hp = 5; f2.hp = 5; campJuiceFrame(S, 16); f1.hp = 0; campJuiceFrame(S, 16); const k = lines.length; f2.hp = 0; campJuiceFrame(S, 16); return k; };
  CAMP.flags.lastone = false; window.r = [two()]; CAMP.flags.lastone = true; location = { search: '?lastone=0' }; r.push(two()); location = { search: '?juice=0' }; r.push(two()); location = { search: '' }; S.mode = 'pause'; r.push(two()); S.mode = 'play'; C.result = 'won'; r.push(two()); C.result = null;`), J('S.juice.last.n === n0') && J('r.join()') === '0,0,0,0,0'));
check('9 the sim is not written by drawing (the ships this test made and hurt are put back)', (g.run(`[f1, f2, f3].forEach(u => { u.hp = u.maxHp; }); C.ships = C.ships.filter(u => u !== f4); delete C.by[f4.id]; C.nextId--;`), g.run('snap0()') === g.run('snap')));
check('10 the same battle with the piece on and off ends in the same state, and it told only when on', (() => { const r = J(`twin('lastone', S2 => S2.juice.last.n)`); return r[0] === true && r[1] > 0 && r[2] === 0; })(), JSON.stringify(J(`twin('lastone', S2 => S2.juice.last.n).slice(1)`)));
check('11 the file shakes nothing, draws no random number and writes nothing to a ship', quiet('campjuicelast.js'));
done('lastone');
