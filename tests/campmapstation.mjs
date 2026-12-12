// smoke: the Tab map's station picture: which places have one, where it stands beside its planet, its least size, the plain dock mark gives way, the switch, nothing of the sim written
// Night card space-game-night-looks-12dec (src/campmapstation.js; the parked card "Tab map shows the 3D station picture, not a plain mark"). Plain Node, a stand-in scene.
// Run: node tests/campmapstation.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

console.log('A. which places, and where');
const lv = J('Object.keys(CAMP.levels).map(Number).filter(n => CAMP.levels[n] && CAMP.levels[n].outposts && Object.keys(CAMP.levels[n].outposts).length)[0]');
const list = J(`campMapStationList({ level: ${lv} }, true)`), ops = J(`Object.keys(CAMP.levels[${lv}].outposts).filter(id => campPlaces(${lv})[id] && !campPlaces(${lv})[id].hidden)`);
check('a level with outposts has a station picture for each outpost place', ops.length > 0 && ops.every(id => list.some(m => m.id === id)), JSON.stringify({ lv, ops, list }));
check('each stands where the flight view puts it (campStationAt) and names its place', list.every(m => J(`(() => { const p = campPlaces(${lv})['${m.id}'], at = campStationAt(p, '${m.id}', ${lv}); return at.x === ${m.x} && at.y === ${m.y} && p.x === ${m.px} && p.y === ${m.py}; })()`)));
check('a place with no station has none', J(`campMapStationList({ level: ${lv} }, true).every(m => !!campStationName(campPlaces(${lv})[m.id], m.id, ${lv}))`) && J(`Object.keys(campPlaces(${lv})).length`) >= list.length);
const sp = J('campMapStationSpot({ x: 100, y: 100 }, { x: 103, y: 96 }, 10, 15)'), d = Math.hypot(sp.x - 100, sp.y - 100);
check('far out, the picture is pushed clear of its planet along the same line (disc, ring, gap, half the picture)', near(d, 10 + J('CAMPMAPST.ring + CAMPMAPST.gap') + 15) && near((sp.x - 100) / d, 0.6) && near((sp.y - 100) / d, -0.8), JSON.stringify(sp));
check('zoomed in, it is at its own spot', JSON.stringify(J('campMapStationSpot({ x: 100, y: 100 }, { x: 400, y: 100 }, 10, 15)')) === JSON.stringify({ x: 400, y: 100 }));
check('never under the least size; its true size once that is bigger', J('campMapStationSize(0.01, 226)') === J('CAMPMAPST.least') && near(J('campMapStationSize(0.5, 226)'), 113));

console.log('B. on the map (a stand-in scene)');
const run = flag => J(`(() => {
  const was = CAMP.flags.mapstation; CAMP.flags.mapstation = ${flag};
  const made = [], img = key => { const o = { key, vis: true, setDepth() { return o; }, setAlpha() { return o; }, setScrollFactor(v) { o.sf = v; return o; }, setPosition(x, y) { o.x = x; o.y = y; return o; }, setScale(k) { o.k = k; return o; }, setVisible(v) { o.vis = v; return o; }, setTexture(k) { o.key = k; return o; } }; made.push(o); return o; };
  const s = { camp: { level: ${lv} }, add: { image: (x, y, key) => img(key) }, textures: { exists: () => true, get: () => ({ getSourceImage: () => ({ width: 384 }) }), createCanvas: () => ({ getContext: () => ({}), refresh() {} }) } };
  const pl = campPlaces(${lv}), id = '${ops[0]}', p = pl[id], mp = { objs: [], fit: { cx: p.x, cy: p.y, s: 0.02 }, whole: true }, F = { x: 0, y: 0, w: 800, h: 600 }, X = x => 400 + (x - p.x) * 0.02, Y = y => 300 + (y - p.y) * 0.02;
  campMapStationSync(s, mp, X, Y, F, 0); campMapStationSync(s, mp, X, Y, F, 16);
  const im = mp.st ? mp.st.imgs[id] : null, out = { made: made.length, owned: mp.objs.length, has: campMapStationHas(mp, id), im: im ? { x: im.x, y: im.y, w: im.k * 384, vis: im.vis, sf: im.sf } : null, r: Math.max(5, (p.r || 60) * 0.02) };
  CAMP.flags.mapstation = was; return out; })()`);
const on = run(true), off = run(false);
check('one image per station, made once (a second frame makes none) and owned by the map (it goes when the map closes)', on.made === list.length && on.owned === on.made, JSON.stringify(on));
check('it is on the screen, fixed to it, the least size across, and clear of its planet', on.im && on.im.vis && on.im.sf === 0 && near(on.im.w, J('CAMPMAPST.least')) && Math.hypot(on.im.x - 400, on.im.y - 300) >= on.r + on.im.w / 2, JSON.stringify(on));
check('the map then leaves out its plain dock mark for that place (campMapStationHas)', on.has === true && /m\.outpost && !\(typeof campMapStationHas === 'function' && campMapStationHas\(mp, m\.id\)\)/.test(readFileSync(ROOT + '/src/campmapdraw.js', 'utf8')));
check('the switch off: nothing is made and the plain mark is drawn as before', off.made === 0 && off.has === false, JSON.stringify(off));
check('on by default', J('campMapStationOn()') === true);
const code = readFileSync(ROOT + '/src/campmapstation.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('drawing only: no place, ship or map row is written, no random number', !/\b(p|C|pl\[[^\]]+\])\.(x|y|r)\s*[-+*]?=[^=]/.test(code) && !/Math\.random/.test(code) && !/mp\.rows|mp\.fit\s*=/.test(code));
console.log('L. the legend row for the docks (night card space-game-night-critic-12dec)');
const swOn = J(`(() => { CAMP.flags.mapstation = true; window.campStationTexture = window.campStationTexture || (() => null); return campMapSwatch('outpost', 0xcfe6ff, true); })()`), swOff = J(`(() => { CAMP.flags.mapstation = false; const r = campMapSwatch('outpost', 0xcfe6ff, true); CAMP.flags.mapstation = true; return r; })()`);
check('with the station pictures on the legend\'s dock sign is the station\'s outline (a wheel, its hub and an arm), in the row\'s colour; off, it is the thin ring the map then draws', swOn.shapes.length === 3 && swOn.shapes[0].t === 'ring' && swOn.shapes[2].t === 'poly' && swOn.color === '#cfe6ff' && swOff.shapes.length === 1 && swOff.shapes[0].t === 'ring', JSON.stringify([swOn, swOff]));
check('the sign stays inside the swatch box (8 px each way) and its markup is numbers and colours only', swOn.shapes.every(x => x.t === 'poly' ? x.pts.every(v => Math.abs(v) <= 7.5) : Math.abs(x.x) + x.r + (x.w || 0) / 2 <= 7.5) && /^<svg viewBox="-8 -8 16 16" width="16" height="16">(<(polygon|circle) [^>]*\/>)+<\/svg>$/.test(J(`campMapSwatchSvg(campMapSwatch('outpost', 0xcfe6ff, true))`)), JSON.stringify(swOn));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
