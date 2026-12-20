// smoke: the bombers are plain to see (Troy, 20 Dec 2026; src/campbombermark.js): a torpedo boat on its way is marked with its prey's place, a ring, a BOMBER tag and a dashed line are drawn; the switch and the address turn it off
// Run: node tests/bombermark.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`
  CAMP.bay.startOut = false;
  CAMP.levels[1].missions.push({ id: 'bm', kind: 'escort', par: 100, place: 'ceres', dock: 'ceres', rocks: [], objectives: [{ type: 'hold', secs: 100000 }], bonus: [],
    convoys: [], waves: [], traffic: [] });
  window.C = campNew(1, [], { seed: 5, god: false, mission: CAMP.levels[1].missions.length - 1 }); C.arrivedAt = 0; C.L.waves = []; C.waves = []; C.L.cues = [];
  const f = campSpawn(C, 'freighter', C.carrier.x + 300, C.carrier.y); f.id = 'freighter-x1'; C.by[f.id] = f; f.vmax = 0; f.cname = 'Hauler'; f.named = true; f.dest = { x: f.x + 90000, y: f.y };
  window.B = campSpawn(C, 'tboat', C.carrier.x + 3000, C.carrier.y + 200);
  for (let i = 0; i < 30; i++) { campStep(C, 1 / 30); C.events.length = 0; }
`);
console.log('A. the marks');
const M = J('campBomberMarks(C)');
check('1 the torpedo boat on its way is marked once, at its own place, with its prey\'s place', M.length === 1 && M[0].id === J('B.id') && Math.abs(M[0].x - J('B.x')) < 1e-6 && J('!!C.by[campTorpedoThreats(C)[0].target]') && M[0].tx === J('C.by[campTorpedoThreats(C)[0].target].x'), JSON.stringify(M));
check('2 the switch is on as shipped; the pulse is 0 to 1 and quicker while it arms', J('CAMP.flags.bombermark') === true && J('[0, 225, 450, 900].map(t => campBomberPulse(t, false))').every(v => v >= 0 && v <= 1) && J('campBomberPulse(150, true)') > 0.99 && J('campBomberPulse(450, false)') > 0.99);
check('3 a dead boat is not marked', J('(() => { B.hp = 0; const r = campBomberMarks(C).length; B.hp = B.maxHp; return r; })()') === 0);
check('4 the BOMBER tag is content (camp.bomber.tag)', J("uiText('camp.bomber.tag')") === 'BOMBER');
console.log('B. the picture (a scene that writes down what it is told)');
g.run(`window.__calls = []; const mk = () => { const o = { visible: true, setDepth() { return o; }, setVisible(v) { o.visible = v; return o; }, clear() { __calls.push('clear'); return o; }, lineStyle(w, c, a) { __calls.push(['line', w, c, a]); return o; }, strokeCircle(x, y, r) { __calls.push(['ring', x, y, r]); return o; }, lineBetween(a, b, c, d) { __calls.push(['dash', a, b, c, d]); return o; } }; return o; };
  const tx = () => { const t = { visible: true, setOrigin() { return t; }, setDepth() { return t; }, setPosition(x, y) { t.x = x; t.y = y; return t; }, setScale(s) { t.s = s; return t; }, setAlpha() { return t; }, setVisible(v) { t.visible = v; return t; }, destroy() { t.gone = true; } }; return t; };
  window.S = { camp: C, mode: 'play', mp: false, juice: {}, cameras: { main: { zoom: 0.5 } }, time: { now: 0 }, add: { graphics: mk, text: (x, y, s) => { const t = tx(); t.text = s; window.__tag = t; return t; } } };
  const P = CAMPJUICE.parts.find(p => p.id === 'bombermark'); P.reset(S); P.frame(S); window.__P = P;`);
const calls = J('__calls');
const ring = calls.find(c => c[0] === 'ring'), dashes = calls.filter(c => c[0] === 'dash');
check('5 a red ring round the boat, its size on the screen kept at any zoom (22 px at zoom 0.5 is 44 world px or more)', !!ring && Math.abs(ring[1] - J('B.x')) < 1e-6 && ring[3] >= 44 && calls.some(c => c[0] === 'line' && c[2] === J('CAMPBOMBER.color')), JSON.stringify(ring));
check('6 a dashed line from the boat toward its prey', dashes.length > 5, dashes.length);
check('7 a BOMBER tag over it', J('__tag && __tag.text === "BOMBER" && __tag.visible && __tag.y < B.y'));
check('with the new ship look on the mark is pink, not red (red is retired there); off, it is the table\'s red', J(`(() => { const was = CAMP.flags.shiplook; CAMP.flags.shiplook = true; const on = slookOn() ? [campBomberColor(), campBomberText()] : null; CAMP.flags.shiplook = false; const off = [campBomberColor(), campBomberText()]; CAMP.flags.shiplook = was; return !!on && on[0] === slookInt(SLOOK.C.foe) && on[1] === SLOOK.text.foe && off[0] === CAMPBOMBER.color && off[1] === CAMPBOMBER.text; })()`));
g.run(`CAMP.flags.bombermark = false; __P.frame(S);`);
check('8 the switch off: nothing shows', J('!S.juice.bomber.g.visible && !__tag.visible'));
g.run(`CAMP.flags.bombermark = true; location = { search: '?bombermark=0' }; __P.frame(S);`);
check('9 ?bombermark=0 in the address: nothing shows', J('!S.juice.bomber.g.visible'));
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
