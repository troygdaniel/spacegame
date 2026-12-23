// smoke: his shield is a bubble he can see (Troy, 22 Dec 2026, option A): nothing at full and unhit; a hit lights the ring and an arc where it landed; blue over 60%, amber to 30%, red and flickering under it; the break fires once when the shield crosses to nothing; down, a dashed red ring pulses; LOOKS ONLY: a fixed-seed fight is the same with it on and off (plain Node, no Chrome)
// The rule is src/campbubble.js, the picture src/campbubbledraw.js; the numbers are CAMP.bubble; the switch is CAMP.flags.bubble. Run: node tests/bubble.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const mk = (bubble = 'table', more = {}) => { const g = nodeGame({ bubble, store: new Map(), ...more }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)); return { g, J }; };

console.log('A. the switch');
{ const { g, J } = mk();
  check('1 ON in the table with its numbers; a node test that has no word of it has it off; ?bubble=0 turns it off', J('[CAMP.flags.bubble, campBubbleOn(), typeof CAMP.bubble.hitMs]').join() === 'true,true,number' && mk(false).J('campBubbleOn()') === false && J(`(() => { location = { search: '?preview=1&bubble=0' }; const a = campBubbleOn(); location = { search: '' }; return a; })()`) === false);
  console.log('B. the colour and the flicker from the shield left');
  check('2 blue over 60%, amber from 60 down to 30%, red under 30%', J('[1, 0.8, 0.61].map(campBubbleBand)').join() === 'blue,blue,blue' && J('[0.6, 0.45, 0.3].map(campBubbleBand)').join() === 'amber,amber,amber' && J('[0.29, 0.1, 0.01].map(campBubbleBand)').join() === 'red,red,red' && J('[campBubbleColor(1), campBubbleColor(0.5), campBubbleColor(0.1)]').join() === J('[CAMP.bubble.colors.blue, CAMP.bubble.colors.amber, CAMP.bubble.colors.red]').join());
  check('3 it flickers only under 30%: steady at every moment above it, two values in turn below it', J('(() => { const at = f => { const s = new Set(); for (let t = 0; t < 1000; t += 16) s.add(campBubbleFlick(f, t)); return [...s].sort().join(); }; return [at(1), at(0.5), at(0.3), at(0.2), at(0)]; })()').join('|') === '1|1|1|0.35,1|1');
  console.log('C. what is drawn of the ring');
  check('4 full and not hit: nothing', J('[campBubbleRing(1, 1e9, 0), campBubbleRing(1, -1, 0), campBubbleRing(1, CAMP.bubble.hitMs, 0)]').join() === '0,0,0');
  check('5 a hit lights it, brightest at the hit, for under half a second; at full it is then nothing again', J('(() => { const a = campBubbleRing(1, 0, 0), b = campBubbleRing(1, 200, 0), c = campBubbleRing(1, CAMP.bubble.hitMs - 1, 0), d = campBubbleRing(1, CAMP.bubble.hitMs, 0); return a > b && b > c && c > 0 && d === 0 && CAMP.bubble.hitMs < 500; })()') === true);
  check('6 under full a very faint ring stays, and it fades out as the shield fills', J('(() => { const a = campBubbleRing(0.5, 1e9, 0), b = campBubbleRing(0.99, 1e9, 0), lit = campBubbleRing(0.5, 0, 0); return a > 0 && a <= 0.2 && b > 0 && b <= a && lit > a * 3; })()') === true);
  check('7 the arc where the shot landed: strongest at once with a white flash, spreading and fading, gone with the ring', J('(() => { const a = campBubbleArcAt(0, {}), b = campBubbleArcAt(225, {}), c = campBubbleArcAt(CAMP.bubble.hitMs, {}); return a.a === 1 && a.dot > b.dot && b.a > 0 && b.half > a.half && c.a === 0; })()') === true);
  check('8 down: no ring of the bubble; the dashed ring pulses slowly between a faint and a clear red, and quicker when asked', J('campBubbleRing(0, 0, 0)') === 0 && J('(() => { const v = []; for (let t = 0; t < 2100; t += 30) v.push(campBubbleDownAt(t, false)); const lo = Math.min(...v), hi = Math.max(...v); return lo >= 0.1 && hi <= 0.55 && hi - lo > 0.3 && CAMP.bubble.down.ms >= 900 && CAMP.bubble.down.fastMs < CAMP.bubble.down.ms / 2; })()') === true);
  console.log('D. the break fires once');
  check('9 the shield falling 0.8, 0.4, 0.1, 0, 0, 0: the break is on the frame it reaches nothing and on no other', J('(() => { const M = { was: null }; return [0.8, 0.4, 0.1, 0, 0, 0].map((f, i) => campBubbleTrack(M, f, i * 100)); })()').join() === 'false,false,false,true,false,false');
  check('10 it fills and goes down again: once more, and the count says two; a fighter first seen with no shield has had no break', J('(() => { const M = { was: null }; const r = [1, 0, 0, 0.2, 0.6, 0, 0].map((f, i) => campBubbleTrack(M, f, i * 100)); const N = { was: null }; return [r.join(), M.n, M.brokeAt, campBubbleTrack(N, 0, 5), campBubbleTrack(N, 0, 6)]; })()').join('|') === 'false,true,false,false,false,true,false|2|500|false|false');
  check('11 the break: shards that fly outward and fade, with one white ring that grows and is gone first', J('(() => { const a = campBubbleBreakAt(0, {}), b = campBubbleBreakAt(300, {}), c = campBubbleBreakAt(600, {}), d = campBubbleBreakAt(CAMP.bubble.brk.ms, {}); return a.a === 1 && a.k === 1 && b.k > a.k && c.k > b.k && c.a < b.a && b.ring.a > 0 && b.ring.k > 1 && c.ring.a === 0 && d.a === 0; })()') === true);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('E. the picture, on a stand-in scene');
const SCENE = `window.mkScene = C => {
    const G = { n: { clear: 0, fillCircle: 0, lineBetween: 0, strokeCircle: 0 }, cols: [], clear() { this.n.clear++; }, fillStyle() {}, lineStyle(w, c) { this.cols.push(c); }, fillCircle() { this.n.fillCircle++; }, lineBetween() { this.n.lineBetween++; }, strokeCircle() { this.n.strokeCircle++; }, fillTriangle() {}, fillRect() {}, setDepth() { return this; }, setBlendMode() { return this; } };
    const S = { camp: C, mode: 'play', time: { now: 0 }, sounds: [], sp: {}, add: { graphics: () => G }, cameras: { main: { zoom: 1, width: 1280 } }, battleSound(kind, name) { this.sounds.push(name); }, G };
    campJuiceReset(S); return S; };`;
const scene = bubble => { const { g, J } = mk(bubble);
  g.run(`{ location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; campLabEnsure(); CAMP.flags.cockpit = true; CAMPJUICE.parts.forEach(p => { if (p.flag !== 'bubble' && p.flag !== 'shieldflash') CAMP.flags[p.flag] = false; }); CAMP.flags.shieldflash = true; ${SCENE}
    window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id); C.events.length = 0;
    window.S = mkScene(C); window.V = S.juice.bubble;
    window.frame = (ms = 16) => { C.t += ms; S.G.cols.length = 0; for (const k in S.G.n) S.G.n[k] = 0; campJuiceFrame(S, ms); return Object.assign({ cols: [...new Set(S.G.cols)] }, S.G.n, V ? V.count : {}); };
    window.hit = hull => campJuiceEvent(S, { type: 'hit', x: me.x, y: me.y, id: me.id, hull, by: 'x', side: 'foe', a: 1 });
    window.sh = f => { me.fsh = CAMP.fshield.max * f; };
    window.snap = () => JSON.stringify(C.ships.map(u => [u.id, u.hp, u.fsh, u.x, u.y, u.rot])); window.s0 = snap(); }`);
  return { g, J }; };
{ const { g, J } = scene('table'); const B = J('CAMP.bubble.colors');
  check('1 his fighter has a shield here, and the picture is this piece\'s', J('campFShieldOn(C, me)') === true && J('campBubbleOwns(C, me, me.id)') === true && J(`!!CAMPJUICE.parts.find(p => p.id === 'bubble' && p.flag === 'bubble')`));
  const full = J('(sh(1), frame())');
  check('2 full and not hit: nothing at all is drawn', full.lineBetween + full.strokeCircle + full.fillCircle === 0, full);
  const lit = J('(sh(0.5), hit(false), frame())'), later = J('(() => { for (let i = 0; i < 40; i++) frame(); return frame(); })()');
  check('3 a shield hit at half: the ring and the arc where it landed, in amber, with the white flash; the old short arc is not drawn as well, and its sound still plays', lit.ring === 1 && lit.arcs === 1 && lit.strokeCircle === 1 && lit.lineBetween === J('CAMP.bubble.arc.segs') && lit.cols.indexOf(B.amber) >= 0 && lit.cols.indexOf(B.blue) < 0 && J('S.juice.shield.list.length') === 0 && J('S.sounds.join()') === 'shieldHit', lit);
  check('4 over half a second later: the arc is gone; under full only the faint ring is left, in blue', later.arcs === 0 && later.ring === 1 && later.lineBetween === 0 && later.cols.join() === String(B.blue), later);
  const red = J('(sh(0.2), hit(false), frame())'), blue = J('(() => { for (let i = 0; i < 40; i++) frame(); sh(0.9); hit(false); return frame(); })()');
  check('5 a hit at 20% is red; a hit at 90% is blue', red.cols.indexOf(B.red) >= 0 && red.arcs === 2 - 1 && blue.cols.indexOf(B.blue) >= 0 && blue.cols.indexOf(B.red) < 0, [red, blue]);
  const brk = J('(() => { for (let i = 0; i < 40; i++) frame(); sh(0.1); frame(); sh(0); hit(true); return frame(); })()'), n1 = J('V.M.n'), after = J('(() => { let s = 0; for (let i = 0; i < 20; i++) s += frame().shards; return [s > 0, V.M.n]; })()'), gone = J('(() => { for (let i = 0; i < 40; i++) frame(); return frame(); })()');
  check('6 THE BREAK, once: on the frame the shield reaches nothing the shards and the white ring are drawn; they fly for under a second; the count is one', brk.shards === J('CAMP.bubble.brk.shards') && brk.strokeCircle === 1 && n1 === 1 && after.join() === 'true,1' && gone.shards === 0 && gone.strokeCircle === 0, [brk, n1, after, gone]);
  check('7 while down: the dashed red ring, whole (every dash), pulsing; no ring of the bubble; a hull hit flashes red where it landed', gone.dashes === J('CAMP.bubble.down.dashes') && gone.ring === 0 && gone.cols.join() === String(B.red) && J('(() => { const v = new Set(); for (let i = 0; i < 70; i++) { frame(); } hit(true); return frame().fillCircle; })()') === 2, gone);
  const back = J('(() => { for (let i = 0; i < 30; i++) frame(); sh(0.3); const a = frame(); sh(1); const b = frame(); return [a, b]; })()');
  check('8 coming back: the dashes go, the blue ring is there while it fills, and at full nothing is drawn; no second break', back[0].dashes === 0 && back[0].ring === 1 && back[0].cols.join() === String(B.blue) && back[1].lineBetween + back[1].strokeCircle + back[1].fillCircle === 0 && J('V.M.n') === 1, back);
  check('9 nothing of the battle was written by the picture (the test set the shield itself)', J('(() => { sh(1); delete me.fsh; const a = snap(); frame(); hit(false); frame(); return a === snap(); })()') === true);
  check('10 in the cruiser, or on a wingman, nothing: only the fighter he flies', J('(() => { const w = C.ships.find(u => u.team === "earth" && u.kind === "fighter" && u.id !== me.id); return w ? campBubbleOwns(C, me, w.id) : false; })()') === false && J('campBubbleOwns(C, null, me.id)') === false);
  check('nothing was thrown, and no piece was switched off', g.errors.length === 0 && J('CAMPJUICE.parts.filter(p => p.dead).length') === 0, g.errors.join(' | '));
}
{ const { g, J } = scene(false);
  check('11 OFF: no bubble; a shield hit on his fighter is the short arc of before', J('(() => { sh(0.5); hit(false); const f = frame(); return [campBubbleOwns(C, me, me.id), f.ring || 0, S.juice.shield.list.length, f.lineBetween > 0]; })()').join() === 'false,0,1,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('F. LOOKS ONLY, and the wiring');
{ const run = bubble => mk(bubble, { cockpit: 'table' }).J(`(() => { location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; campLabEnsure(); const C = campNew('lab', [], { seed: 11 }); campCockpitStartPilot(C); for (let i = 0; i < 90; i++) campStep(C, 1 / 60); campLabSpawn(C, 'skiff', 3, 'ahead'); campLabSpawn(C, 'raider', 2, 'ahead');
    const log = [], ev = []; for (let i = 0; i < 60 * 30; i++) { campStep(C, 1 / 60); C.events.forEach(e => { if (e.type === 'boom' || e.type === 'hit') ev.push([i, e.type, e.id, !!e.hull]); }); C.events.length = 0; if (i % 30 === 0) log.push(C.ships.map(u => [u.id, Math.round(u.hp * 100), Math.round((u.fsh === undefined ? -1 : u.fsh) * 100), Math.round(u.x * 10), Math.round(u.y * 10)])); }
    return { on: campBubbleOn(), log: JSON.stringify(log), ev: JSON.stringify(ev), hits: ev.length }; })()`);
  const a = run('table'), b = run(false);
  check('1 a fixed-seed fight with it on and off: every hull, shield and place at every half second, and every hit and death at the same tick, the same', a.on === true && b.on === false && a.hits > 20 && a.log === b.log && a.ev === b.ev, [a.hits, a.log === b.log, a.ev === b.ev]);
  check('2 no rule of the battle names it', ['src/campaign.js', 'src/campfshield.js', 'src/campcockpit.js', 'src/campwing.js', 'tools/campaign-bot.mjs', 'tools/economy-sim.mjs'].every(f => !/campBubble|CAMP\.bubble\b|flags\.bubble\b/.test(src(f))));
  check('3 the two files are on the page; the bars under his ship are not touched; the harness has it off unless a test asks', /src\/campbubble\.js"><\/script>\s*<script src="src\/campbubbledraw\.js">/.test(src('index.html')) && !/campBubble/.test(src('src/campownbars.js') + src('src/campownbarsdraw.js')) && /bubble !== 'table'/.test(src('tests/nodegame.mjs')));
}
console.log(failed ? `\nBUBBLE FAIL (${failed} of ${n})` : `\nBUBBLE PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
