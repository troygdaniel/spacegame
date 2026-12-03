// smoke: every Campaign station is the 3D station model baked from above: the switch, the frames, the scale, the wiring (plain Node, no Chrome)
// Card space-game-stations-are-the-3d-model (Troy, 2 Dec 2026: "the space station.. when zoomed out.. make it look like the 3d model", for every station).
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name + (detail ? '  ' + String(detail).slice(0, 160) : '')); else { failed++; console.log('  FAIL ' + name + (detail ? '  ' + detail : '')); } };
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
const off = nodeGame({ store: new Map() }), on = nodeGame({ store: new Map(), worldlook: 'table', station3d: 'table' });
const J = (g, e) => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
check('a node test with no word of it sees the flat-cut steel stations (the flag is off)', J(off, 'orbStBakeOn()') === false && J(off, 'CAMP.flags.station3d') === false);
check('in the table the 3D stations are on', J(on, 'orbStBakeOn()') === true);
check('the switch is also the address: ?station3d=0 is off', /station3d/.test(src('src/orbstbake.js')) && /URLSearchParams/.test(src('src/orbstbake.js')));
// a frame: hundreds of filled polygons on a 2D context
const f = J(on, `(() => { const calls = { fill: 0, move: 0, color: new Set() }, ctx = { clearRect() {}, beginPath() {}, moveTo() { calls.move++; }, lineTo() {}, closePath() {}, fill() { calls.fill++; }, stroke() {}, set fillStyle(v) { calls.color.add(v); }, set strokeStyle(v) {}, set lineWidth(v) {}, set lineJoin(v) {} }; orbStBakeFrame(ctx, 0); return { fill: calls.fill, colors: calls.color.size }; })()`);
check('a frame paints hundreds of polygons in many colours: a solid model, not a flat shape', f.fill > 250 && f.colors > 30, JSON.stringify(f));
const a = J(on, `(() => { const ctx = { _p: [], clearRect() {}, beginPath() { this._o = []; }, moveTo(x, y) { this._o.push([x, y]); }, lineTo(x, y) { this._o.push([x, y]); }, closePath() {}, fill() { this._p.push(this._o); }, stroke() {}, set fillStyle(v) {}, set strokeStyle(v) {}, set lineWidth(v) {}, set lineJoin(v) {} }; orbStBakeFrame(ctx, 0); const xs = ctx._p.flat().map(q => q[0]), ys = ctx._p.flat().map(q => q[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), S: ORBSTBAKE.size }; })()`);
check('the picture fits its canvas (nothing is cut off at an edge)', a.x0 > 2 && a.y0 > 2 && a.x1 < a.S - 2 && a.y1 < a.S - 2, JSON.stringify(a));
// the texture: made once, eight frames, the scale in world px per canvas px
const tx = J(on, `(() => { const made = {}, sc = { textures: { exists: k => !!made[k], createCanvas: (k, w, h) => { made[k] = 1; return { getContext: () => ({ clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke() {} }), refresh() {} }; } } }, r = orbStBakeTexture(sc), r2 = campStationTexture(sc, { station: 'hex' }), n1 = Object.keys(made).length; orbStBakeTexture(sc); return { r, same: r2.key === r.key, n1, n2: Object.keys(made).length }; })()`);
check('one set of frames for every station (hex or ring): eight textures, made once', tx.r.frames === 8 && tx.n1 === 8 && tx.n2 === 8 && tx.same === true, JSON.stringify(tx));
check('the scale is 0.2 world px a model unit (the carrier is 98 units, the new cruiser 32 px): the station is about 230 px across', Math.abs(tx.r.scale * 0.34 - 0.2) < 1e-9 && J(on, 'ORBSTBAKE.size * ORBSTBAKE.world / ORBSTBAKE.ppu') > 200 && J(on, 'ORBSTBAKE.size * ORBSTBAKE.world / ORBSTBAKE.ppu') < 260);
check('the slot (100 units) is wider than the new cruiser (17 px) at that scale', 100 * J(on, 'ORBSTBAKE.world') >= 17);
check('the docking ring round a station follows the picture (about 1.5 times the station\'s own radius)', J(on, 'campStationRadius()') > 60 && J(off, 'campStationRadius()') === 32);
// the Lunar Base: Luna is a moon the level adds (no `base` field), so the station stands beside it because it is an OUTPOST of level 1 (ORCH's photo: "there is NO station anywhere at Luna")
const lu = J(on, `(() => { const pl = campPlaces(1), L = CAMP.levels[1]; return { name: campStationName(pl.luna, 'luna', 1), earth: campStationName(pl.earth, 'earth', 1), vesta: campStationName(pl.vesta, 'vesta', 1), at: campStationAt(pl.luna, 'luna', 1), luna: [pl.luna.x, pl.luna.y, pl.luna.r], start: L.startAt, ceres: campStationAt(pl.ceres, 'ceres', 1), ceresP: [pl.ceres.x, pl.ceres.y, pl.ceres.r] }; })()`);
check('the Lunar Base and Earth Orbital have a station, a place with no outpost (Vesta) has none', lu.name === 'Lunar Base' && !!lu.earth && lu.vesta === null, JSON.stringify([lu.name, lu.earth, lu.vesta]));
check('the Lunar Base stands on the side away from where the cruiser starts (she starts 130 east of Luna) and clear of Luna\'s disc', lu.at.x < lu.luna[0] && Math.hypot(lu.at.x - lu.luna[0], lu.at.y - lu.luna[1]) > lu.luna[2] + 80, JSON.stringify(lu));
check('the station of the Works stands clear of Ceres\'s disc, up and to the right as it always did', lu.ceres.x > lu.ceresP[0] && lu.ceres.y < lu.ceresP[1] && Math.hypot(lu.ceres.x - lu.ceresP[0], lu.ceres.y - lu.ceresP[1]) > lu.ceresP[2] + 80, JSON.stringify(lu.ceres));
check('with the switch off the station stands where it always stood (70 east, 60 north of its place)', JSON.stringify(J(off, "campStationAt({ x: 10, y: 20, r: 90 }, 'ceres', 1)")) === JSON.stringify({ x: 80, y: -40 }));
// the spin: a frame swap every few seconds, and a least size zoomed out
const sp = J(on, `(() => { const im = { active: true, tex: null, sc: null, setTexture(k) { this.tex = k; }, setScale(s) { this.sc = s; } }, sc = { cameras: { main: { zoom: 1 } } }; orbStBakeSpin(sc, [im], 0); const a = [im.tex, im.sc]; sc.cameras.main.zoom = 0.02; orbStBakeSpin(sc, [im], 7100); return { a, b: [im.tex, im.sc], per: ORBSTBAKE.period }; })()`);
check('the frame turns every few seconds, and a far-out view draws the station up so it stays a shape', sp.a[0] === 'orbst-0' && sp.b[0] === 'orbst-1' && sp.b[1] > sp.a[1], JSON.stringify(sp));
check('the scene makes one image a station, keeps them to spin, and the old look is still there behind the switch', /stationImgs/.test(src('src/campaignscene.js')) && /orbStBakeSpin/.test(src('src/campaignscene.js')) && /cstation-/.test(src('src/campworldstation.js')));
check('the file is loaded by index.html after the station model and view', /orbstmodel\.js[\s\S]*orbstview\.js[\s\S]*orbstdraw\.js[\s\S]*orbstbake\.js/.test(src('index.html')));
check('no text and no image file: shapes only', !/fillText|\.png|\.jpg/.test(src('src/orbstbake.js')));
console.log(failed ? `\n${failed} of ${n} failed` : `\nall ${n} checks passed`); process.exit(failed ? 1 : 0);
