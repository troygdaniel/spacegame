// smoke: Painted briefing map (src/feat_briefpaint.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-briefpaint.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ briefpaint: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.briefpaint') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('briefpaint') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.briefpaint')") === 'Painted briefing map' && J("campTuneDefault('briefpaint')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?briefpaint=0' }"); const a = J("campFeatureOn('briefpaint')"); g.run("location = { search: '?briefpaint=1' }"); const b = J("campFeatureOn('briefpaint')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.briefpaint') === false);
// ---- the painted map itself (src/briefpaint.js) ----
const gs = nodeGame({ briefpaint: 'table', cinema: 'table' }), S = e => JSON.parse(gs.run(`JSON.stringify(${e}) ?? 'null'`));
gs.run(`
  window.__plan = walkinBriefPlan(1, 0); window.__F = WALKINBRIEF.frame;
  window.__at = (i, t) => { const st = walkinBriefNew(__plan); if (st.wide && typeof briefwideEnd === 'function') briefwideEnd(__plan, st); const run = () => { for (let q = 0; q < 25; q++) walkinBriefTick(__plan, st, 0.1); }; run(); for (let k = 1; k <= i; k++) { walkinBriefGo(__plan, st, k); run(); } return walkinBriefNow(__plan, st); }; /* 2.5 s into the beat: the camera has arrived, the road is drawn, the mark is up */
  window.__beat = kind => __plan.beats.findIndex(b => b.marks.some(m => m.kind === kind));
  window.__pp = (n, clock, convoy) => briefPaintPlan(__plan, n, n.view, clock, __F, convoy);
`);
check('the mission has a moving briefing with a road, a threat and a goal to paint', S('!!__plan && !!__plan.road && __beat("threat") > 0 && __beat("route") > 0') === true);
check('a world stands exactly where the map draws a place\'s dot, and covers the dot and its thin ring', (() => {
  const r = S(`(() => { const n = __at(__beat('route'), 30), v = n.view, P = __pp(n, 3, true), pt = (x, y) => ({ x: __F.x + __F.w / 2 + (x - v.cx) * v.s, y: __F.y + __F.h / 2 + (y - v.cy) * v.s });
    const dots = Object.keys(__plan.places).filter(id => { const p = __plan.places[id]; if (!p || p.hidden) return false; const q = pt(p.x, p.y); return !(q.x < __F.x + 8 || q.x > __F.x + __F.w - 8 || q.y < __F.y + 8 || q.y > __F.y + __F.h - 8); });
    return { ids: P.worlds.map(w => w.id).join(), dots: dots.join(), n: P.worlds.length, on: P.worlds.every(w => { const p = __plan.places[w.id], q = pt(p.x, p.y); return Math.abs(q.x - w.x) < 1e-6 && Math.abs(q.y - w.y) < 1e-6 && w.r >= Math.max(p.kind === 'star' ? 6 : 4, (p.r || 60) * v.s) + 4; }) }; })()`);
  return r.n > 0 && r.ids === r.dots && r.on === true;
})());
check('no halo and no pirates before the briefing has marked a threat; then a pink halo round the dashed ring, breathing, and three skiffs circling inside it', (() => {
  const r = S(`(() => { const a = __pp(__at(0, 30), 1, true), n = __at(__beat('threat'), 30), b = __pp(n, 1, true), c = __pp(n, 1 + Math.PI / BRIEFPAINT.halo.rate, true), m = n.marks.find(x => x.kind === 'threat'), ring = Math.max(12, m.r * n.view.s), h = b.halos[0];
    return { before: [a.halos.length, a.skiffs.length].join(), halos: b.halos.length, skiffs: b.skiffs.length, wider: h.r >= ring, a: h.a, breathes: Math.abs(c.halos[0].r - h.r) > 0.01, inside: b.skiffs.every(q => Math.hypot(q.x - h.x, q.y - h.y) <= ring), moves: Math.hypot(b.skiffs[0].x - c.skiffs[0].x, b.skiffs[0].y - c.skiffs[0].y) > 1 }; })()`);
  return r.before === '0,0' && r.halos >= 1 && r.skiffs === 3 * r.halos && r.wider === true && r.a > 0 && r.a <= S('BRIEFPAINT.halo.a') + 1e-9 && r.breathes === true && r.inside === true && r.moves === true;
})());
check('the cruiser waits where the road begins until the road is drawn, then moves along the drawn part and never past its head; her transport is beside her only where the mission has one', (() => {
  const r = S(`(() => { const n0 = __at(0, 30), n1 = __at(__beat('route'), 30), v = n1.view, pt = (p, vv) => ({ x: __F.x + __F.w / 2 + (p.x - vv.cx) * vv.s, y: __F.y + __F.h / 2 + (p.y - vv.cy) * vv.s });
    const a0 = __pp(n0, 7, true), A0 = pt(__plan.road.a, n0.view), A = pt(__plan.road.a, v), B = pt(__plan.road.b, v), len = Math.hypot(B.x - A.x, B.y - A.y), fs = [1, 5, 9, 13, 19.9].map(t => { const P = __pp(n1, t, true); return P.ship ? Math.hypot(P.ship.x - A.x, P.ship.y - A.y) / len : -1; });
    const P = __pp(n1, 5, true), Q = __pp(n1, 5, false);
    return { r0: n0.route, r1: n1.route, start: a0.ship ? Math.hypot(a0.ship.x - A0.x, a0.ship.y - A0.y) : 0, glow0: a0.glow, fs, rot: P.ship && Math.abs(P.ship.rot - Math.atan2(B.y - A.y, B.x - A.x)) < 1e-9, glow: P.glow && [Math.abs(P.glow.ax - A.x) < 1e-6, P.glow.a], tow: !!P.tow, towOff: P.tow && P.ship ? Math.hypot(P.tow.x - P.ship.x, P.tow.y - P.ship.y) : 0, noTow: Q.tow }; })()`);
  const seen = r.fs.filter(f => f >= 0);
  if (!(seen.length >= 2)) console.log('    ' + JSON.stringify(r));
  return r.r0 === 0 && r.r1 > 0.99 && r.start < 1e-6 && r.glow0 === null && seen.length >= 2 && seen.every(f => f <= r.r1 + 1e-9) && seen.some((f, i) => i > 0 && f > seen[i - 1]) && r.rot === true && r.glow[0] === true && r.glow[1] === S('BRIEFPAINT.route.a') && r.tow === true && r.towOff > 5 && r.towOff < 40 && r.noTow === null;
})());
check('the sky drifts slowly and stays inside its picture', S('[0, 10, 31.4, 62.8, 200].map(t => __pp(__at(0, 30), t, false).skyX).every(x => x >= 0 && x <= BRIEFPAINT.sky.drift)') === true && S('__pp(__at(0, 30), 0, false).skyX') === 0);
check('in node (no page) the three hooks do nothing: no pictures, the map\'s queued drawing is kept, its road keeps its colour', S("(() => { const was = WALKINBRIEFLOOK.route; let cleared = 0; const w = { plan: __plan, names: [] }, a = briefPaintOpen({}, w, o => o), b = briefPaintUnder(w, { clear() { cleared++; } }), c = briefPaintFrame({}, w, __at(0, 30), __at(0, 30).view); return [a, b, c, cleared, w.bp === undefined, WALKINBRIEFLOOK.route === was]; })()").join() === 'false,false,false,0,true,true');
gs.run(`
  window.__paintPage = () => {
    const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any }), ctx = () => new Proxy({ measureText: s => ({ width: 9 }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (t, k) => (k in t ? t[k] : any), set: () => true });
    document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx() }) }; CINESTILL.ok = null; CINESTILL.sky = null; Phaser = { BlendModes: { ADD: 1 } };
    const made = [], keys = {}, obj = (kind, key) => { const o = { kind, vis: true, add: false, x: 0, y: 0, depth: 0, cleared: 0, lines: 0, texture: { key } }; const p = new Proxy(o, { get: (t, k) => (k in t ? t[k] : k === 'setVisible' ? v => { t.vis = !!v; return p; } : k === 'setPosition' ? (x, y) => { t.x = x; t.y = y; return p; } : k === 'setTexture' ? kk => { t.texture = { key: kk }; return p; } : k === 'setBlendMode' ? () => { t.add = true; return p; } : k === 'clear' ? () => { t.cleared++; return p; } : k === 'lineBetween' ? () => { t.lines++; return p; } : () => p) }); made.push(o); return p; };
    const s = { textures: { exists: k => k in keys, addCanvas(k, c) { keys[k] = c; }, get: k => ({ getSourceImage: () => ({ width: 156 }) }) }, add: { image: (x, y, key) => obj('image', key), graphics: () => obj('graphics', '') } };
    return { s, made, keys, own: (o, d) => { o.depth = d; return o; }, off() { document = undefined; Phaser = undefined; CINESTILL.ok = null; CINESTILL.sky = null; CINESTILL.worlds = {}; CINESTILL.ships = {}; CINESTILL.glows = {}; briefPaintRoad(false); } };
  };
`);
check('on a page: the pictures are made once (a sky under the map\'s drawing, the rest over it and under its labels), the flat ground is dropped and the road is amber, and a frame puts each picture in its place', (() => {
  const r = S(`(() => {
    const P = __paintPage(), D = WALKINBRIEFLOOK.depth, was = WALKINBRIEFLOOK.route, w = { plan: __plan, names: [], clock: 5 }, up = briefPaintOpen(P.s, w, P.own);
    const sky = P.made.find(o => o.texture.key === 'briefpaint-sky' && o.depth < D), over = P.made.filter(o => o !== sky), g = { n: 0, clear() { this.n++; } };
    const under = briefPaintUnder(w, g), amber = WALKINBRIEFLOOK.route, n = __at(__beat('home'), 30); /* the last beat: the whole road, every mark so far */ w.clock = 5; const fr = briefPaintFrame(P.s, w, n, n.view), plan = briefPaintPlan(__plan, n, n.view, 5, __F, w.bp.convoy);
    const shown = k => P.made.filter(o => o.vis && o.texture.key.indexOf(k) === 0).length, first = plan.worlds[0], wim = P.made.find(o => o.vis && o.texture.key.indexOf('briefpaint-world-' + first.id) === 0);
    const out = { up, sky: !!sky, depths: over.every(o => o.depth > D && o.depth < D + 1), keys: Object.keys(P.keys).length, made: P.made.length, under, cleared: g.n, amber: amber === BRIEFPAINT.route.col && was !== amber, fr,
      worlds: [shown('briefpaint-world-'), plan.worlds.length].join(), halos: [P.made.filter(o => o.vis && o.add && /255-111-168/.test(o.texture.key)).length, plan.halos.length].join(), skiffs: [shown('briefpaint-ship-skiff'), plan.skiffs.length].join(),
      ship: !!plan.ship === (shown('briefpaint-ship-carrier') === 1), at: wim && Math.abs(wim.x - first.x) < 1e-6 && Math.abs(wim.y - first.y) < 1e-6, convoy: w.bp.convoy };
    const made = P.made.length, keys = Object.keys(P.keys).length; briefPaintFrame(P.s, w, n, n.view); out.again = P.made.length === made && Object.keys(P.keys).length === keys;
    location = { search: '?briefpaint=0' }; out.offUnder = briefPaintUnder(w, g); out.offCleared = g.n; out.back = WALKINBRIEFLOOK.route === was; out.offFrame = briefPaintFrame(P.s, w, n, n.view); out.hidden = P.made.every(o => !o.vis); location = { search: '' };
    P.off(); return out; })()`);
  const ok = r.up === true && r.sky === true && r.depths === true && r.keys >= 4 && r.under === true && r.cleared === 1 && r.amber === true && r.fr === true && r.worlds.split(',')[0] === r.worlds.split(',')[1] && +r.worlds.split(',')[0] > 0
    && r.halos.split(',')[0] === r.halos.split(',')[1] && r.skiffs.split(',')[0] === r.skiffs.split(',')[1] && r.ship === true && r.at === true && r.convoy === true && r.again === true && r.offUnder === false && r.offCleared === 1 && r.back === true && r.offFrame === false && r.hidden === true;
  if (!ok) console.log('    ' + JSON.stringify(r) + ' ' + gs.errors.join(' | ')); return ok;
})());
check('the look adds no information of its own and takes none away: it names no content key and writes no word', (() => { const src = readFileSync(new URL('../src/briefpaint.js', import.meta.url), 'utf8'); return !/uiText\(|setText\(|fillText\(/.test(src); })());
check('nothing was said on the error console (the map\'s game)', gs.errors.length === 0, gs.errors.join(' | '));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
