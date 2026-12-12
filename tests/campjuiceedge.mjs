// smoke: the red glow at the screen's edge on a hull hit (src/campjuiceedge.js, night card space-game-night-round4-12dec): on the side the shot came from, stronger and longer with less hull, only a hull hit on the fighter he flies, one glow for a burst, none with no page HUD, with the switch off, ?hurtedge=0 or ?juice=0; no sound; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuiceedge.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (View) with its words', J('CAMP.flags.hurtedge') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'hurtedge' && r.kind === 'flag' && r.flag === 'hurtedge' && r.group === 'view')`) && J(`uiText('camp.ui.tune.row.hurtedge')`) === 'Red edge glow on a hull hit');
check('2 the glow sits on the window\'s border on the side the shot came from: right, left, below, above, a corner; none with no angle', J(`[0, Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4].map(a => { const p = campJuiceEdgeAt(a); return p.x + ' ' + p.y; }).join('|')`) === '100 50|0 50|50 100|50 0|100 100' && J('campJuiceEdgeAt(undefined)') === null && J('campJuiceEdgeAt(NaN)') === null);
check('3 the less hull, the stronger and the longer; at its most under the low mark; never outside its two ends', J(`(() => { const K = CAMPJEDGE, a = campJuiceEdgeLook(1), b = campJuiceEdgeLook(0.6), c = campJuiceEdgeLook(K.low), d = campJuiceEdgeLook(0.05), e = campJuiceEdgeLook(-3), f = campJuiceEdgeLook(9); return a.a === K.a[0] && a.ms === K.ms[0] && b.a > a.a && b.ms > a.ms && c.a === K.a[1] && c.ms === K.ms[1] && d.a === c.a && e.a === c.a && f.a === a.a; })()`) === true);
check('4 the background is a glow of the warning red at that place', J(`campJuiceEdgeCss({ x: 0, y: 50 })`).indexOf('at 0% 50%') > 0 && J(`campJuiceEdgeCss({ x: 0, y: 50 })`).indexOf(J('CAMPJEDGE.color')) > 0);

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me);
  window.anim = []; window.made = [];
  window.mkEl = () => { const el = { style: { cssText: '', background: '' }, attrs: {}, parentNode: null, setAttribute(k, v) { this.attrs[k] = v; }, animate(k, o) { const a = { k, o, cancelled: false, cancel() { this.cancelled = true; } }; anim.push(a); return a; } }; made.push(el); return el; };
  window.root = { kids: [], firstChild: null, ownerDocument: { createElement: () => mkEl() }, appendChild(el) { this.kids.push(el); el.parentNode = this; this.firstChild = this.kids[0]; }, insertBefore(el, b) { this.kids.unshift(el); el.parentNode = this; this.firstChild = el; } };
  window.S = { camp: C, mode: 'play', add: {}, cameras: { main: { zoom: 1, shake() {} } }, pageHud: { root } }; campJuiceReset(S);
  window.hit = o => campJuiceEvent(S, Object.assign({ type: 'hit', x: me.x, y: me.y, id: me.id, hull: true, by: 'raider-9', side: 'foe', a: Math.PI }, o || {}));`);
const snap = g.run('window.t0 = C.t; window.hp0 = me.hp; JSON.stringify(C)');
check('5 a hull hit from the left: one element is made in the page HUD\'s root (taking no pointer), the glow is on the left border, and it fades from its strength to nothing', (g.run('hit();'), J('made.length') === 1 && J('root.kids.length') === 1 && /pointer-events:none/.test(J('made[0].style.cssText')) && J('made[0].style.background').indexOf('at 0% 50%') > 0 && J('anim.length') === 1 && J('anim[0].k[0].opacity') === J('campJuiceEdgeLook(me.hp / me.maxHp).a') && J('anim[0].k[1].opacity') === 0 && J('anim[0].o.duration') === J('campJuiceEdgeLook(me.hp / me.maxHp).ms')));
check('6 a burst is one glow; a later hit from the right starts a new one on the right, in the same element, and ends the old', (g.run('C.t += 30; hit(); C.t += CAMPJEDGE.gap; hit({ a: 0 });'), J('anim.length') === 2 && J('made.length') === 1 && J('anim[0].cancelled') === true && J('made[0].style.background').indexOf('at 100% 50%') > 0));
check('7 with the hull low the glow is at its strongest and longest', (g.run('C.t += 500; me.hp = me.maxHp * 0.1; hit(); me.hp = hp0;'), J('anim[2].k[0].opacity') === J('CAMPJEDGE.a[1]') && J('anim[2].o.duration') === J('CAMPJEDGE.ms[1]')));
check('8 not his hull: a hit his shield took whole, a wingman, the cruiser, a hit with no way; none in the cruiser', (g.run(`C.t += 500; window.a0 = anim.length; hit({ hull: false }); hit({ id: mate.id }); hit({ id: C.carrier.id }); hit({ a: undefined }); window.cp = C.cockpit; C.cockpit = null; hit(); C.cockpit = cp;`), J('anim.length === a0')));
check('9 none with no page HUD, with the switch off (a glow that is up is ended), with ?hurtedge=0 or ?juice=0', (g.run(`const ph = S.pageHud; S.pageHud = null; hit(); S.pageHud = ph; hit(); window.a1 = anim.length; CAMP.flags.hurtedge = false; campJuiceFrame(S, 16); window.c1 = anim[anim.length - 1].cancelled; C.t += 500; hit(); CAMP.flags.hurtedge = true; location = { search: '?hurtedge=0' }; hit(); location = { search: '?juice=0' }; hit(); location = { search: '' };`), J('a1 === a0 + 1') && J('c1') === true && J('anim.length === a1')));
check('10 a new root (the page HUD made again) gets a new element', (g.run(`C.t += 500; made[0].parentNode = null; hit();`), J('made.length') === 2));
check('11 the sim is not written by any of it (the clock this test moved is put back)', g.run('C.t = t0; JSON.stringify(C)') === snap);
const code = readFileSync(ROOT + '/src/campjuiceedge.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('12 the file makes no sound, shakes nothing and writes nothing to a ship', !/\bsfx\(|\btone\(|\bburst\(|\.shake\(|\.hp\s*[-+]?=[^=]|battleSound/.test(code));
check('13 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'hurtedge').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
