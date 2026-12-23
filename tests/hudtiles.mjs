// smoke: the tiles at the left edge say what is going on (Troy, 23 Dec 2026, mock B; src/campcrewtabs.js): a tile shows the countdown of its pilot (Hale aboard the cruiser: the bay's own count; a wing pilot being mended: his repair), with a ring that drains and a plain word; nothing is counted in flight; the numbers are the sim's own and nothing is written to it
// Run: node tests/hudtiles.mjs   (exit code 1 on a failed check). The real rules (campStep at 60 a second) on the lane's mission 1.1, as tests/crewtabs.mjs and tests/baycount.mjs.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false; CAMP.flags.dockone = true; ${tune}
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.St = () => campDock0State(C); window.Fl = () => campCockpitFlown(C);
    window.until = (f, max) => { let i = 0; for (; i < max && !f(); i++) __tick(1); return i; };
    __tick(360); window.c = C.carrier;
    window.sq = id => campCrewTabsSquad(id); window.U = id => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq(id) && u.hp > 0);
    window.T = id => campCrewTabsModel(C).tiles.find(t => t.id === id);
    window.calm = () => { C.ships.filter(u => u.team === 'alien').forEach(u => { u.hp = 0; }); C.waves.forEach(w => { w.at = 1e12; }); };
    window.far = d => { const f = Fl(); f.x = c.x + d; f.y = c.y + 60; f.vx = c.vx || 0; f.vy = c.vy || 0; };
    window.ready = () => St() === 'deck' && C.dock0.svc === '';
    // dock, and write down every tick aboard what Hale's tile and the bay's own row say
    window.ride = (done, max) => { const log = [], mem = {}; far(700); campDock0KeyCode(C, 'Digit0'); until(() => St() === 'landing', 3600); for (let i = 0; i < max; i++) { const t = T('hale'), R = campBayCountRow(C), k = t.count; log.push({ st: St(), id: k ? k.id : '', n: k ? k.n : -1, word: k ? k.word : '', hold: k ? k.hold : null, row: R ? R.n : -1, left: k ? campCrewTabsDrain(mem, 'hale', k) : -1 }); if (done()) break; __tick(1); } return log; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. in flight nothing is counted');
{ const { J } = mk();
  check('1 the tabs are on, and no tile has a countdown', J('campCrewTabsOn(C)') === true && J('campCrewTabsModel(C).tiles.map(t => t.count)').every(x => x === null));
  check('2 the tile\'s state is as it was (the wing\'s word on Hale\'s, what a pilot is doing on his)', J('[T("hale").state, T("pim").state === campTdispDoing(C, U("pim"))]').join('|') === 'whole wing|true');
}

console.log('B. Hale aboard, hurt, with ore: the tile counts the bay\'s own seconds');
{ const { J, run } = mk();
  run('calm(); C.ore = 500; CAMP.flags.slowmend = false; Fl().hp = Fl().maxHp * 0.4; window.__log = ride(ready, 3600);');
  const log = J('__log'), last = log[log.length - 1], body = log.slice(0, -1);
  check('1 a number on every tick from the landing until he is ready, the very number of the bay\'s row (src/campbaycount.js)', body.length > 60 && body.every(r => r.id === 'ready' && r.n >= 1 && r.n === r.row), body.filter(r => r.n !== r.row).length);
  check('2 the word says it plainly, with the seconds: "docked · ready in 5 s" down to 1', body[0].word === 'docked · ready in ' + body[0].n + ' s' && body[0].n === 5 && body[body.length - 1].n === 1, [body[0].word, body[body.length - 1].n]);
  check('3 the ring drains: full at the start, never rising, nearly empty at the end', body[0].left === 1 && body.every((r, i) => !i || r.left <= body[i - 1].left + 1e-9) && body[body.length - 1].left < 0.1, [body[0].left, body[body.length - 1].left]);
  check('4 ready on the deck: nothing is timed (no ring), the word says he is docked and ready', last.id === 'deck' && last.n === 0 && last.word === 'docked · ready' && last.left === 0, last);
  check('5 the tile is not dimmed while he is aboard, and he may leave (the count does not hold him)', body.every(r => r.hold === false));
  run('campDock0Leave(C); until(() => St() === "out" || St() === "", 600); __tick(120);');
  check('6 away again: no countdown', J('T("hale").count') === null, J('[St(), T("hale").count]'));
}

console.log('C. the repair that holds him');
{ const { J, run } = mk();
  run('calm(); C.ore = 500; CAMP.flags.slowmend = true; Fl().hp = Fl().maxHp * 0.3; window.__log = ride(ready, 3600);');
  const fix = J('__log').filter(r => r.id === 'fix');
  check('1 while his hull is mended below the tile says "docked · repair N s", N the game\'s own count, and it holds him', fix.length > 60 && fix.every(r => r.n === r.row && r.word === 'docked · repair ' + r.n + ' s' && r.hold === true), fix.slice(0, 2));
  check('2 the seconds fall to 1 and the ring with them', fix[0].n > 3 && fix[fix.length - 1].n === 1 && fix[0].left === 1 && fix[fix.length - 1].left < fix[0].left, [fix[0].n, fix[fix.length - 1].left]);
}

console.log('D. a wing pilot being mended in the bay');
{ const { J, run } = mk();
  run('calm(); C.ore = 500; const u = U("pim"); u.hp = u.maxHp * 0.1; until(() => campRepairing(C) > 0, 3600);');
  const a = J('(() => { const t = T("pim"), r = C.repairs[0]; return { out: t.out, id: t.count && t.count.id, n: t.count && t.count.n, want: Math.ceil((r.until - C.t) / 1000), frac: t.count && t.count.frac, share: (r.until - C.t) / r.total, word: t.count && t.count.word, hold: t.count && t.count.hold, state: t.state, noor: T("noor").count, cruiser: T("cruiser").count, rs: campRepairState(C) }; })()');
  check('1 Pim\'s tile counts his repair: the seconds of the sim\'s own clock (campRepairState), a plain word', a.out === false && a.id === 'repair' && a.n === a.want && a.n === a.rs.next && a.word === 'repair ' + a.n + ' s' && a.hold === true, a);
  check('2 the ring is the share of the mend still to go', Math.abs(a.frac - a.share) < 1e-9 && a.frac > 0.9 && a.frac <= 1, a);
  check('3 nobody else\'s tile counts', a.noor === null && a.cruiser === null);
  const b = J('(() => { __tick(60); const t = T("pim"); return t.count ? { n: t.count.n, frac: t.count.frac } : null; })()');
  check('4 a second later: one fewer, and less of the ring', a.n >= 3 && !!b && b.n === a.n - 1 && b.frac < a.frac, [a.n, b]);
  const d = J('(() => { until(() => !campRepairing(C), 3600); __tick(5); const t = T("pim"); return [t.out, t.count]; })()');
  check('5 mended and out again: the count is gone', d[0] === true && d[1] === null, d);
}

console.log('E. the ring\'s share (pure)');
{ const { J } = mk();
  check('1 the sim\'s own share where it is known; else the share of the most this count has shown; a new count starts full; none: 0 and forgotten', J('(() => { const m = {}; return [campCrewTabsDrain(m, "a", { id: "repair", n: 3, ms: 3000, frac: 0.25 }), campCrewTabsDrain(m, "h", { id: "ready", n: 4, ms: 4000, frac: null }), campCrewTabsDrain(m, "h", { id: "ready", n: 2, ms: 2000, frac: null }), campCrewTabsDrain(m, "h", { id: "fix", n: 9, ms: 9000, frac: null }), campCrewTabsDrain(m, "h", { id: "deck", n: 0, ms: 0, frac: null }), campCrewTabsDrain(m, "h", null), Object.keys(m).length]; })()').join() === '0.25,1,0.5,1,0,0,0');
  check('2 nothing here writes to the battle: the model is asked twice and the battle is the same', J('(() => { const a = JSON.stringify([C.t, C.ore, C.repairs, C.dock0, C.ships.map(u => [u.id, u.hp, u.x, u.y])]); campCrewTabsModel(C); campCrewTabsModel(C); return a === JSON.stringify([C.t, C.ore, C.repairs, C.dock0, C.ships.map(u => [u.id, u.hp, u.x, u.y])]); })()') === true);
}

console.log('F. the view');
{ const { g, J } = mk();
  g.run(`{ const mkEl = tag => { const e = { tag, children: [], parentNode: null, _cls: '', _text: '', innerHTML: '', style: { setProperty(k, v) { this[k] = v; } } };
      Object.defineProperty(e, 'className', { get() { return e._cls; }, set(v) { e._cls = v; } }); Object.defineProperty(e, 'textContent', { get() { return e._text; }, set(v) { e._text = v; } });
      e.appendChild = c => { c.parentNode = e; e.children.push(c); return c; }; e.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 30, bottom: 50 }); return e; };
    window.V = campCrewTabsBuild({ createElement: mkEl }); window.paint = () => campCrewTabsPaint(V, campCrewTabsModel(C)); paint(); }`);
  check('1 in flight no ring is shown on any tile', J('["hale", "pim", "noor", "cruiser"].map(id => V.tiles[id].cd.style.display)').join() === 'none,none,none,none');
  const a = J('(() => { C.waves.forEach(w => { w.at = 1e12; }); C.ships.filter(u => u.team === "alien").forEach(u => { u.hp = 0; }); C.ore = 500; const u = U("pim"); u.hp = u.maxHp * 0.1; until(() => campRepairing(C) > 0, 3600); paint(); const P = V.tiles.pim, t = T("pim"); return { disp: P.cd.style.display, n: P.cdN._text, want: String(t.count.n), v: P.cdRing.style["--v"], frac: String(Math.round(t.count.frac * 100)), line: P.state._text, word: t.count.word, cls: P.el._cls, noor: V.tiles.noor.cd.style.display }; })()');
  check('2 Pim being mended: the ring is up over his face with the seconds, drained to the share left, and his line says so; the tile is marked (cd) and not dimmed', a.disp === '' && a.n === a.want && a.v === a.frac && a.line === a.word && / cd( |$)/.test(a.cls) && !/ off( |$)/.test(a.cls) && a.noor === 'none', a);
  check('3 the style has the ring over the face, in the warning amber', /\.crt-cd \{ position: absolute;/.test(src('src/campcrewtabs.css')) && /\.crt-cdr \{[^}]*conic-gradient\(var\(--ph-warn\)/.test(src('src/campcrewtabs.css')));
  check('4 no error was logged', g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nHUD TILES PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
