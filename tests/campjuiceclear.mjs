// smoke: the all-clear beat (src/campjuiceclear.js, 19 Dec 2026): the death that leaves no hostile alive after a fight of two or more rings out from him with three notes, once; not for a straggler, a ship that only left, or the end of the mission; off with the switch, ?allclear=0 or ?juice=0; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuiceclear.mjs   (exit code 1 on a failed check)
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
setup('allclear');
check('1 the switch is ON, and the piece is on the hook', J('CAMP.flags.allclear') === true && J(`campJuiceOn('allclear')`) === true);
check('2 the rule: the last of two or more deaths, just now, leaves none alive', J(`(() => { const f = (S, alive, t, over) => campJuiceClearNow(S, alive, t, over); return [
  f({ was: 1, kills: 2, boomAt: 1000 }, 0, 1010, false), f({ was: 1, kills: 1, boomAt: 1000 }, 0, 1010, false), f({ was: 1, kills: 3, boomAt: 1000 }, 0, 1000 + CAMPJCLEAR.since + 1, false),
  f({ was: 1, kills: 3, boomAt: 1000 }, 1, 1010, false), f({ was: 1, kills: 3, boomAt: 1000 }, 0, 1010, true), f({ was: null, kills: 3, boomAt: 1000 }, 0, 1010, false), f({ was: 0, kills: 3, boomAt: 1000 }, 0, 1010, false)]; })()`).join() === 'true,false,false,false,false,false,false');
check('3 an empty sky starts the count again; a mission that is over does not', J(`(() => { const a = { was: 1, kills: 1, boomAt: 0 }, b = { was: 1, kills: 1, boomAt: 0 }; campJuiceClearNow(a, 0, 10, false); campJuiceClearNow(b, 0, 10, true); return [a.kills, b.kills, a.was]; })()`).join() === '0,1,0');
check('4 three rings, one after the other, each opening and fading', J(`(() => { const R = CAMPJCLEAR.ring, a = campJuiceClearRingAt(0, 0), b = campJuiceClearRingAt(0, 1), c = campJuiceClearRingAt(R.gap, 1), d = campJuiceClearRingAt(R.ms, 0), e = campJuiceClearRingAt(R.ms / 2, 0); return a.r === R.r[0] && a.a === R.a && b === null && c.r === R.r[0] && d === null && e.r > (R.r[0] + R.r[1]) / 2 && e.a === R.a / 2; })()`) === true);
console.log('B. in a battle');
g.run(`foes().forEach(u => { u.hp = 0; }); C.ships = C.ships.filter(u => u.team !== 'alien'); campJuiceFrame(S, 16);
  window.boom = u => { u.hp = 0; ev({ type: 'boom', x: u.x, y: u.y, big: false, id: u.id, kind: u.kind, team: 'alien', by: me.id }); };
  window.wave = k => { const a = []; for (let i = 0; i < k; i++) a.push(campSpawn(C, 'raider', me.x + 300 + 40 * i, me.y)); campJuiceFrame(S, 16); return a; };`);
check('5 two hostiles die, the second the last: the clear, with a ring round his fighter', (g.run(`window.w = wave(2); boom(w[0]); campJuiceFrame(S, 16); window.mid = S.juice.clear.n; boom(w[1]); campJuiceFrame(S, 16);`), J('mid') === 0 && J('S.juice.clear.n') === 1 && J('rings.length') === 1 && J('rings[0][0] === me.x && rings[0][1] === me.y && rings[0][3] === CAMPJCLEAR.color')));
check('6 the three rings follow, and all are gone in about a second', (g.run(`C.t += CAMPJCLEAR.ring.gap * 2 + 10; campJuiceFrame(S, 16); window.a = rings.length; C.t += 1200; campJuiceFrame(S, 16);`), J('a') === 3 && J('rings.length') === 0));
check('7 a lone straggler killed: no clear; one that only leaves after a fight: no clear', (g.run(`window.n0 = S.juice.clear.n; window.w = wave(1); boom(w[0]); campJuiceFrame(S, 16); window.w = wave(3); boom(w[0]); boom(w[1]); campJuiceFrame(S, 16); C.t += CAMPJCLEAR.since + 50; C.ships = C.ships.filter(u => u !== w[2]); campJuiceFrame(S, 16);`), J('S.juice.clear.n === n0')));
check('8 a torpedo shot down and a pilot\'s pod are not deaths of the fight', (g.run(`window.w = wave(1); ev({ type: 'boom', x: 1, y: 1, id: 'torpedo-3', kind: 'torpedo' }); ev({ type: 'boom', x: 1, y: 1, id: 'x', kind: 'raider', team: 'alien', pod: true }); ev({ type: 'boom', x: 1, y: 1, id: mate.id, kind: 'fighter', team: 'earth' }); boom(w[0]); campJuiceFrame(S, 16);`), J('S.juice.clear.n === n0')));
check('9 in the cruiser the rings open from her', (g.run(`window.cp = C.cockpit; C.cockpit = null; window.w = wave(2); boom(w[0]); boom(w[1]); campJuiceFrame(S, 16); C.cockpit = cp;`), J('S.juice.clear.n === n0 + 1') && J('rings.length === 1 && rings[0][0] === C.carrier.x')));
check('10 nothing with the switch off, ?allclear=0 or ?juice=0, on a card, or when the mission is over', (g.run(`C.t += 5000; window.n1 = S.juice.clear.n; window.go = () => { const w = wave(2); boom(w[0]); boom(w[1]); campJuiceFrame(S, 16); return rings.length; };
  CAMP.flags.allclear = false; window.r = [go()]; CAMP.flags.allclear = true; campJuiceFrame(S, 16); location = { search: '?allclear=0' }; r.push(go()); location = { search: '?juice=0' }; r.push(go()); location = { search: '' }; campJuiceFrame(S, 16); S.mode = 'pause'; r.push(go()); S.mode = 'play'; C.result = 'won'; r.push(go()); C.result = null;`), J('S.juice.clear.n === n1') && J('r.join()') === '0,0,0,0,0'));
check('11 the same battle with the piece on and off ends in the same state, and it told only when on', (() => { const r = J(`twin('allclear', S2 => S2.juice.clear.n)`); return r[0] === true && r[1] > 0 && r[2] === 0; })(), JSON.stringify(J(`twin('allclear', S2 => S2.juice.clear.n).slice(1)`)));
check('12 the file shakes nothing, draws no random number and writes nothing to a ship', quiet('campjuiceclear.js'));
done('allclear');
