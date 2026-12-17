// smoke: Noor's and Pim's fighters look a little different (src/camppilotlooks.js, card space-game-pim-gives-room-ships-differ): each wing pilot has a colour of her or his own uniform and a shape of its own (Noor a teal hull with a deeper stripe down the spine, Pim orange across the wings), Hale's picture is as it was, the 3D painter paints them, the switch off is the old picture, nothing of the sim is written
// Run: node tests/camppilotlooks.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026, on a picture of mission 1.1: "have the ships look a little different so i can tell them apart (noor, pim)".
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
g.run(`window.C = campNew(1, [], { seed: 3 }); for (let i = 0; i < 240; i++) campStep(C, 1 / 60);
  window.P = id => C.ships.find(u => u.pilot === id) || { kind: 'fighter', team: 'earth', pilot: id, squad: CAMP.pilots.find(p => p.id === id).squad, x: 0, y: 0, rot: 0, hp: 1 };
  window.rec = () => { const fills = []; const ctx = new Proxy({ fills }, { get: (t, k) => { if (k in t) return t[k]; if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} }); return () => {}; }, set: (t, k, v) => { if (k === 'fillStyle' && typeof v === 'string') t.fills.push(v); return true; } }); return ctx; };
  window.rgb = h => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * 0.92)).join(',') + ')';`);

console.log('A. who wears what');
const L = J(`['wedge', 'kara', 'apollo'].map(id => campPilotLook(P(id)))`), [hale, noor, pim] = L;
check('each of the three pilots has a look: Hale, Noor, Pim', L.every(Boolean) && L.map(k => k.who).join() === 'hale,noor,pim', JSON.stringify(L));
const uni = J(`['hale', 'noor', 'pim'].map(id => CREWLOOK.CAST.find(p => p.id === id).uni)`);
check('the colours are the uniforms\' own (src/crewlook.js), and Hale\'s is the blue of the patch his hull already has: nothing new was picked', noor.color === uni[1].light && pim.color === uni[2].light && hale.color === J('L3D.C.stripe') && L.every((k, i) => k.deep === uni[i].main), JSON.stringify([L.map(k => k.color), uni.map(u => u.light)]));
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), far = (a, b) => Math.hypot(...hex(a).map((v, i) => v - hex(b)[i]));
check('the three colours differ: Noor\'s teal and Pim\'s orange are far apart (over 150 of 441), and each is over 90 from Hale\'s blue', far(noor.color, pim.color) > 150 && far(noor.color, hale.color) > 90 && far(pim.color, hale.color) > 150, [far(noor.color, pim.color), far(noor.color, hale.color), far(pim.color, hale.color)].map(Math.round).join());
check('not colour alone: the shapes differ too (Noor the spine, Pim the wings, Hale his one patch)', noor.cue === 'spine' && pim.cue === 'wings' && hale.cue === 'patch');
check('blue against orange is the pair a colour-blind eye keeps: Noor\'s colour has more blue than red, Pim\'s more red than blue, by 60 or more', hex(noor.color)[2] - hex(noor.color)[0] > 60 && hex(pim.color)[0] - hex(pim.color)[2] > 60);
check('a ship that is no pilot\'s fighter has none: the cruiser, a guard, a hostile, a fighter with no pilot', J(`[campPilotLook(C.carrier), campPilotLook({ kind: 'bodyguard', team: 'neutral', squad: 'green', pilot: 'kara' }), campPilotLook({ kind: 'fighter', team: 'alien', squad: 'green', pilot: 'kara' }), campPilotLook({ kind: 'fighter', team: 'earth', squad: 'green' })]`).every(v => v === null));

console.log('B. the picture (the 3D painter)');
const D = J(`(() => { const b = L3D.designs.fighter, n = campPilotLooksDesign(P('kara'), b), p = campPilotLooksDesign(P('apollo'), b), h = campPilotLooksDesign(P('wedge'), b);
  return { hale: h, same: campPilotLooksDesign(P('kara'), b) === n, base: b.parts.length, n: n.parts.map(q => [q.c, !!q.one, q.p]), p: p.parts.map(q => [q.c, !!q.one, q.p]), b: b.parts.map(q => [q.c, !!q.one, q.p]), keep: ['name', 'seed', 'w', 'canopy', 'engines', 'flaps', 'lines'].every(k => n[k] === b[k] && p[k] === b[k]), untouched: b.parts.length === 5 && b.parts[4].one === 1 }; })()`);
check('Hale\'s fighter is painted from the kind\'s own design, as before (no design of his own)', D.hale === null);
check('Noor\'s and Pim\'s are the same ship: the same hull shapes, canopy, engines, flaps and lines; the design is made once', D.keep && D.same && D.untouched && [D.n, D.p].every(d => JSON.stringify(d.slice(0, 4).map(q => q[2])) === JSON.stringify(D.b.slice(0, 4).map(q => q[2]))));
const paints = J('PILOTLOOKS.paint'), metals = J('[L3D.C.metalDk, L3D.C.metalDk, L3D.C.metal, L3D.C.metal]'), want = who => metals.map(m => J(`campPilotLooksMix('${m}', '${paints[who]}', PILOTLOOKS.tint)`));
check('the WHOLE SHIP is painted, wings and body (Troy, 16 Dec 2026): Noor\'s all teal, Pim\'s all orange, far from each other (over 220 of 441) and from Hale\'s bare metal (over 100)', J('PILOTLOOKS.tint') >= 0.7 && JSON.stringify(D.n.slice(0, 4).map(q => q[0])) === JSON.stringify(want('noor')) && JSON.stringify(D.p.slice(0, 4).map(q => q[0])) === JSON.stringify(want('pim')) && [0, 1, 2, 3].every(i => far(D.n[i][0], D.p[i][0]) > 220 && far(D.n[i][0], metals[i]) > 100 && far(D.p[i][0], metals[i]) > 100), JSON.stringify([D.n.map(q => q[0]), D.p.map(q => q[0]), metals]));
check('the tinted parts are still painted as worn metal (not flat: the light band and the scuffs stay), so it is the same class of ship', J(`campPilotLooksDesign(P('kara'), L3D.designs.fighter).parts.slice(1, 4).every(q => !q.flat)`) === true);
const nl = D.n[D.n.length - 1], pl = D.p[D.p.length - 1];
const trims = J(`['noor', 'pim'].map(w => CREWLOOK.CAST.find(p => p.id === w).uni.trim)`), nt = D.n[D.n.length - 2];
check('the one blue patch is gone from theirs; in its place, on both sides, the bright trim of the uniform (Noor\'s pink wing tips, with her deep stripe; Pim\'s pale yellow band)', D.n.length === D.base + 1 && D.p.length === D.base && nl[0] === noor.deep && nt[0] === trims[0] && pl[0] === trims[1] && !nl[1] && !nt[1] && !pl[1] && Math.max(...nt[2].map(q => q[1])) === 0.3 && Math.min(...nt[2].map(q => q[1])) > 0.2 && !D.n.concat(D.p).some(q => q[0] === J('L3D.C.stripe')));
const xs = q => q[2].map(p => p[0]), ys = q => q[2].map(p => p[1]);
check('Noor\'s is along the spine: over 0.7 of the hull long, within 0.04 of the centre line', Math.max(...xs(nl)) - Math.min(...xs(nl)) > 0.7 && Math.max(...ys(nl)) <= 0.04, JSON.stringify(nl[2]));
check('Pim\'s is across the wings: out to the wing tip (0.3), none of it on the fuselage (all of it over 0.1 out), inside the wing\'s own outline', Math.max(...ys(pl)) === 0.3 && Math.min(...ys(pl)) > 0.1 && Math.min(...xs(pl)) >= -0.27 && Math.max(...xs(pl)) <= 0.02, JSON.stringify(pl[2]));
const fills = who => J(`(() => { const c = rec(), u = P('${who}'); look3dFrame(c, 'fighter', { roll: 0, thrust: 0.5, turn: 0 }, { t: 0, design: campPilotLooksDesign(u, L3D.designs.fighter) }); return c.fills; })()`);
const fh = fills('wedge'), fn = fills('kara'), fp = fills('apollo'), rgb = h => J(`rgb('${h}')`);
check('painted: Noor\'s frame fills her deep teal stripe and not the blue patch; Pim\'s his pale yellow band; Hale\'s the blue patch and neither', fn.includes(rgb(noor.deep)) && !fh.includes(rgb(noor.deep)) && !fp.includes(rgb(noor.deep)) && !fn.includes(rgb(J('L3D.C.stripe'))) && fp.includes(rgb(trims[1])) && !fp.includes(rgb(trims[0])) && fn.includes(rgb(trims[0])) && fh.includes(rgb(J('L3D.C.stripe'))) && !fh.includes(rgb(noor.color)) && !fh.includes(rgb(pim.color)), JSON.stringify([fn.length, fp.length, fh.length]));
check('the engines are the same blue on all three (blue is "yours")', [fh, fn, fp].every(f => f.filter(v => v.indexOf('rgba(190,235,255') === 0).length === 2));
const code = f => readFileSync(ROOT + '/' + f, 'utf8');
check('the painter asks for the pilot\'s design once a frame for a fighter, and a landing ghost keeps it', /st\.dz = o\.design = kind === 'fighter' && dk === 'fighter' && typeof campPilotLooksDesign === 'function'/.test(code('src/look3dpaint.js')) && /design: g\.dz/.test(code('src/look3dpaint.js')) && /const S = \(o && o\.design\) \|\| L3D\.designs\[kind\]/.test(code('src/look3dpaint.js')));
check('Hale\'s ship from mission 1.2 on (the escort\'s picture, src/m1story.js) is not a fighter design here: it is left alone', /dk === 'fighter'/.test(code('src/look3dpaint.js')) && J(`campPilotLooksDesign(P('kara'), null)`) === null);

console.log('C. the flat picture (the 3D look off): the same sign as strokes');
const sn = J(`campPilotLooksStrokes({ x: 100, y: 50, rot: 0 }, 40, campPilotLook(P('kara')))`), sp = J(`campPilotLooksStrokes({ x: 100, y: 50, rot: 0 }, 40, campPilotLook(P('apollo')))`), sh = J(`campPilotLooksStrokes({ x: 100, y: 50, rot: 0 }, 40, campPilotLook(P('wedge')))`);
check('Noor: one stroke along the nose, through the middle; Pim: one across it, behind the middle; Hale: none', sn.length === 1 && sn[0].y0 === 50 && sn[0].y1 === 50 && sn[0].x0 > 100 && sn[0].x1 < 100 && sp.length === 1 && Math.abs(sp[0].x0 - sp[0].x1) < 1e-9 && sp[0].x0 < 100 && sp[0].y0 < 50 && sp[0].y1 > 50 && sh.length === 0, JSON.stringify([sn, sp, sh]));
check('in the pilot\'s colour, turned with the ship, sized by the hull', sn[0].color === parseInt(noor.color.slice(1), 16) && sp[0].color === parseInt(pim.color.slice(1), 16) && Math.abs(J(`campPilotLooksStrokes({ x: 0, y: 0, rot: Math.PI / 2 }, 40, campPilotLook(P('kara')))`)[0].x0) < 1e-9 && Math.abs(J(`campPilotLooksStrokes({ x: 0, y: 0, rot: 0 }, 80, campPilotLook(P('kara')))`)[0].x0 - 2 * (sn[0].x0 - 100)) < 1e-9);
check('the scene calls it once a frame, and it leaves a ship the 3D look paints, and a far signal shape, alone', /campPilotLooksSync\(this\)/.test(code('src/campaignscene.js')) && /sp\._l3 === true \|\| sp\._sg === true/.test(code('src/camppilotlooks.js')));

console.log('D. the switch, and drawing only');
check('on by default (CAMP.flags.pilotlooks)', J('campPilotLooksOn()') === true);
const off = J(`(() => { CAMP.flags.pilotlooks = false; const c = rec(), u = P('kara'), d = campPilotLooksDesign(u, L3D.designs.fighter); look3dFrame(c, 'fighter', { roll: 0, thrust: 0.5, turn: 0 }, { t: 0, design: d }); const v = [campPilotLooksOn(), campPilotLook(u), d, c.fills]; CAMP.flags.pilotlooks = true; return v; })()`);
check('the flag off: no look, no design, and Noor\'s frame is painted call for call as Hale\'s (today\'s picture)', off[0] === false && off[1] === null && off[2] === null && JSON.stringify(off[3]) === JSON.stringify(fh));
check('the address ?pilotlooks=0 is the switch too', J(`(() => { const was = location; location = { search: '?preview=1&pilotlooks=0' }; const v = [campPilotLooksOn(), campPilotLook(P('kara'))]; location = was; return v.concat([campPilotLooksOn()]); })()`).join() === 'false,,true');
const src = code('src/camppilotlooks.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('nothing of a ship is written and no random number is used', !/\bu\.(vx|vy|x|y|rot|hp|order|squad|pilot)\s*[-+*]?=[^=]/.test(src) && !/Math\.random/.test(src));
check('the fighter kind\'s own design is not changed by asking (Hale and the parked fighters on the deck paint from it)', J('L3D.designs.fighter.parts.length') === 5 && J('L3D.designs.fighter.parts[4].c') === J('L3D.C.stripe'));
check('it has its script tag, beside the painter\'s', /<script src="src\/camppilotlooks\.js"><\/script>\s*<script src="src\/look3dpaint\.js">/.test(code('index.html')));

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
