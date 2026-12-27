// smoke: the painted fleet (src/paintships_fleet.js, _pirates.js, _aliens.js): every ship kind of the game's tables but the pilots' fighter has a painter, each paints cleanly at every size, heading, damage step and bank, and the lengths keep the game's order (plain Node, a stand-in PAINTSHIPS and a mock canvas)
// Troy, 27 Dec 2026: "make the ships look waaay better" (the sampler's take A). The framework (src/paintships.js) is the core helper's and is not on this branch: the stand-in below has the contract's shape.
//   A  without PAINTSHIPS the three files do nothing and throw nothing
//   B  every kind the game can put in the flying view (its own tables, read from the game) has a painter, or is on the explained skip list; nothing else is registered; no file takes a name that is the core's
//   C  each painter: 3 sizes x 8 headings x 4 damage steps x 3 banks (and as a leader and as the ace) on a checking canvas: no exception, no NaN, no negative radius, save and restore balanced, something drawn
//   D  each painter's len keeps the order of the game's own lengths (CAMP.size, else SLOOKDRAW.len; the supply ship's from its picture's scale)
//   E  picture only: the files name no rule of the sim and draw no random number
// Run: node tests/paintships-fleet.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const FILES = ['src/paintships_fleet.js', 'src/paintships_pirates.js', 'src/paintships_aliens.js'], src = f => readFileSync(ROOT + '/' + f, 'utf8');
const load = withIt => { const ctx = vm.createContext(withIt ? { PAINTSHIPS: { kinds: {}, add(kind, painter) { this.kinds[kind] = painter; } } } : {}); FILES.forEach(f => vm.runInContext(src(f), ctx, { filename: f })); return ctx; };

// ---- A ----
let bare = null, err = ''; try { bare = load(false); } catch (e) { err = String(e); }
check('A  without PAINTSHIPS the files load and do nothing', !!bare && vm.runInContext('PAINTFLEET === null', bare) === true, err);

// ---- B ----
const ctx = load(true), P = ctx.PAINTSHIPS.kinds, F = vm.runInContext('PAINTFLEET', ctx), have = Object.keys(P);
const g = nodeGame();
const game = JSON.parse(g.run(`(function () { if (typeof m1storyKind === 'function') m1storyKind(); if (typeof m2storyLook === 'function') m2storyLook();
  var k = {}, put = function (a) { a.forEach(function (x) { k[x] = 1; }); };
  put(Object.keys(SLOOK.K)); put(Object.keys(CAMP_LOOK)); put(Object.keys(CAMP_LOOK_SUPPLY)); put(Object.keys(CAMP.pirate.kinds)); put(Object.keys(CAMP.torpedo.boats)); put(Object.keys(CAMP.rival.kinds)); put(Object.keys(CAMP.traffic.kinds)); put(Object.keys(PIRATES)); put(['carrier', 'fighter', 'freighter', 'mother', 'tower', 'tender', 'guard']);
  var len = {}; Object.keys(k).forEach(function (x) { len[x] = SLOOK.K[x] ? slookLen(x) : x === 'tender' ? CAMP_LOOK_SUPPLY.tender.scale * slookLen('freighter') : x === 'guard' ? slookLen('fighter') : 0; });
  return JSON.stringify({ kinds: Object.keys(k), len: len }); })()`));
const skip = F.skip, missing = game.kinds.filter(k => !P[k] && !skip[k]), extra = have.filter(k => game.kinds.indexOf(k) < 0);
check('B  the game names its kinds (at least the eighteen of the Campaign and the story\'s three with no cockpit)', game.kinds.length >= 21 && ['carrier', 'freighter', 'tender', 'guard', 'bodyguard', 'patrol', 'miner', 'skiff', 'cutter', 'brute', 'tboat', 'pirateleader', 'raider', 'drone', 'gunship', 'lancer', 'tower', 'mother', 'skiff0', 'cutter0', 'brute0'].every(k => game.kinds.indexOf(k) >= 0), game.kinds.join(' '));
check('B  every kind of the game has a painter or is on the skip list', missing.length === 0, 'no painter: ' + missing.join(' '));
check('B  the skip list is explained and is only the pilots\' fighter', Object.keys(skip).join() === 'fighter' && skip.fighter.length > 20 && !P.fighter);
check('B  nothing is registered that the game does not have', extra.length === 0, extra.join(' '));
check('B  PAINTFLEET.kinds lists what was registered', F.kinds.slice().sort().join() === have.slice().sort().join());
check('B  each painter has the contract\'s shape: a len and a draw', have.every(k => P[k].len > 0 && isFinite(P[k].len) && typeof P[k].draw === 'function'));
check('B  no file of the fleet has a name that is the core helper\'s', FILES.every(f => !/\/(paintships|paintships_fighters|paintfly)\.js$/.test(f)) && FILES.every(f => existsSync(ROOT + '/' + f)));

// ---- C: a canvas that checks every call ----
function mockCtx(bad) {
  const st = { globalCompositeOperation: 'source-over', globalAlpha: 1, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineJoin: 'miter', lineCap: 'butt', font: '', depth: 0, calls: 0, low: 0 };
  const grad = { addColorStop(o, c) { if (!(o >= 0 && o <= 1)) bad.push('colour stop at ' + o); if (/NaN|undefined/.test(c)) bad.push('colour stop ' + c); } };
  return new Proxy({}, {
    get(t, k) {
      if (k === '_st') return st; if (k in st) return st[k];
      return function () {
        const a = Array.from(arguments); st.calls++;
        a.forEach((v, i) => { if (typeof v === 'number' && !isFinite(v)) bad.push(String(k) + ' argument ' + i + ' is ' + v); });
        if (k === 'arc' && !(a[2] >= 0)) bad.push('arc radius ' + a[2]);
        if (k === 'ellipse' && (!(a[2] >= 0) || !(a[3] >= 0))) bad.push('ellipse radius ' + a[2] + ', ' + a[3]);
        if (k === 'arcTo' && !(a[4] >= 0)) bad.push('arcTo radius ' + a[4]);
        if (k === 'createRadialGradient') { if (!(a[2] >= 0) || !(a[5] >= 0)) bad.push('gradient radius ' + a[2] + ', ' + a[5]); return grad; }
        if (k === 'createLinearGradient') return grad;
        if (k === 'setLineDash') a[0].forEach(v => { if (!(v >= 0) || !isFinite(v)) bad.push('dash ' + v); });
        if (k === 'save') st.depth++; if (k === 'restore') { st.depth--; if (st.depth < st.low) st.low = st.depth; }
      };
    },
    set(t, k, v) { if ((typeof v === 'number' && !isFinite(v)) || (typeof v === 'string' && /NaN|undefined/.test(v)) || v === undefined) bad.push('set ' + String(k) + ' = ' + v); st[k] = v; return true; }
  });
}
const SIZES = [8, 25, 110], ROLLS = [-0.9, 0, 0.6]; let runs = 0;
have.forEach(kind => {
  const bad = []; let thrown = '', drew = true, depth = true;
  try {
    for (const unit of SIZES) for (let h = 0; h < 8; h++) for (let dmg = 0; dmg <= 3; dmg++) for (const roll of ROLLS) for (const who of [0, 1, 2]) {
      if (who && !(dmg === 1 && roll === 0)) continue;                                                // as a leader and as the ace: once a size and heading
      const a = h * Math.PI / 4, c = mockCtx(bad), o = { kind, unit, side: 'foe', pilot: null, leader: who === 1, ace: who === 2, roll, light: [Math.cos(-a - 2.42), Math.sin(-a - 2.42)], dmg, t: 0.4 + h * 0.37, px: 1 / unit,
        tone: (rgb, k) => 'rgb(' + rgb.map(v => Math.round(Math.min(255, v * (0.5 + 0.64 * k)))).join(',') + ')', mix: (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), css: (rgb, al) => 'rgba(' + rgb.map(v => v | 0).join(',') + ',' + (al === undefined ? 1 : al) + ')' };
      P[kind].draw(c, o); runs++;
      if (c._st.depth !== 0 || c._st.low < 0) depth = false; if (c._st.calls < 40) drew = false;
    }
    const c = mockCtx(bad); P[kind].draw(c, { kind }); if (c._st.depth !== 0) depth = false;                // a bare call (no light, no size): still clean
  } catch (e) { thrown = String(e && e.stack || e).split('\n').slice(0, 3).join(' | '); }
  check(`C  ${kind}: paints at 3 sizes, 8 headings, 4 damage steps, 3 banks, as a leader and as the ace: no exception`, !thrown, thrown);
  check(`C  ${kind}: no NaN, no negative radius, no bad colour`, bad.length === 0, [...new Set(bad)].slice(0, 5).join('; '));
  check(`C  ${kind}: save and restore balanced, and a hull was drawn`, depth && drew);
});
check('C  the runs were made', runs >= have.length * 3 * 8 * 4 * 3, String(runs));
{ // damage draws more than a clean hull (plates and soot, not a tint), and each step more than the last
  const count = (kind, dmg) => { const c = mockCtx([]); P[kind].draw(c, { kind, unit: 25, px: 0.04, light: [-0.7, -0.7], roll: 0, dmg, t: 0 }); return c._st.calls; };
  const flat = have.filter(k => !(count(k, 0) < count(k, 1) && count(k, 1) < count(k, 2) && count(k, 2) < count(k, 3)));
  check('C  every damage step adds scorches and torn plates to every hull', flat.length === 0, flat.join(' '));
}

// ---- D ----
{ const wrong = [];
  have.forEach(a => have.forEach(b => { const la = game.len[a], lb = game.len[b]; if (!(la > 0) || !(lb > 0) || la <= lb * 1.03) return; if (!(P[a].len > P[b].len)) wrong.push(`${a} ${la} > ${b} ${lb} but len ${P[a].len} <= ${P[b].len}`); }));
  check('D  the game gives every painted kind a length', have.every(k => game.len[k] > 0), have.filter(k => !(game.len[k] > 0)).join(' '));
  check('D  the painters\' lens keep the order of the game\'s lengths', wrong.length === 0, wrong.slice(0, 4).join('; '));
  check('D  the story\'s ships with no cockpit are as long as their kinds', ['skiff', 'cutter', 'brute'].every(k => P[k].len === P[k + '0'].len));
}

// ---- E ----
{ const all = FILES.map(src).join('\n');
  check('E  picture only: no random number, no clock, nothing of the sim written', !/Math\.random|Date\.now|performance\.now/.test(all) && !/\bCAMP\.[a-zA-Z.]+\s*=[^=]/.test(all) && !/\bC\.(ships|by|t)\b/.test(all));
  check('E  no web, no image file, no Phaser', !/https?:\/\/|fetch\(|new Image|Phaser\./.test(all));
  check('E  the page does not load them yet (the merger adds the tags after src/paintships.js)', FILES.every(f => src('index.html').indexOf(f) < 0) || /src\/paintships\.js/.test(src('index.html')));
}
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
