// smoke: every hit on the fighter he flies is felt (Troy, 21 Dec 2026): the ship's flash, the sparks from the side of the shot, the red at the window's edge that stacks under fire and never blinks, the shake by the size of the hit, the hull arc and the slow red pulse of a badly hurt ship; ?hurtcues=0 and the flag off are all zeros and the scene's own shake; a fixed-seed battle is the same ship for ship with it on and off (plain Node, no Chrome: nothing here was looked at on a screen)
// The rule is src/camphurtcues.js (campHurtCuesOn, campHurtCuesBig, campHurtCuesLevel, campHurtCuesHit, campHurtCuesAt), the picture src/camphurtcuesdraw.js (a feel piece of src/campjuice.js, campHurtCuesCss, campHurtCuesOwnsShake);
// the numbers are CAMP.hurtcues; the switch is CAMP.flags.hurtcues.
// Run: node tests/hurtcues.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const mk = (hurtcues = 'table') => { const g = nodeGame({ hurtcues, store: new Map() }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)); return { g, J }; };

console.log('A. the switch and the numbers');
{
  const { g, J } = mk();
  check('1 the switch is ON in the table and its numbers are one block; a node test that has no word of it has it off', J('CAMP.flags.hurtcues') === true && J('campHurtCuesOn()') === true && J('typeof CAMP.hurtcues.vig.cap') === 'number' && mk(false).J('CAMP.flags.hurtcues') === false);
  check('2 ?hurtcues=0 (off, false, no) turns it off; another word or another name does not', J(`['?hurtcues=0', '?a=1&hurtcues=off', '?hurtcues=false', '?hurtcues=no', '?hurtcues=1', '?nohurtcues=0', '?hurtcues=00'].map(q => { location = { search: q }; return campHurtCuesOn() ? 1 : 0; }).join('')`) === '0000111' && (g.run(`location = { search: '' }`), true));
  check('3 the two hull marks are the hurt gun\'s own (the smoke is drawn at the same ones)', J('CAMP.hurtcues.low === CAMP.hurt.low && CAMP.hurtcues.bad === CAMP.hurt.bad'));

  console.log('B. one hit');
  // a hit at t = 1000 that took `share` of the hull, from the angle a; then what is shown `after` ms later with the hull at frac
  g.run(`window.one = (share, a, hull, after, frac, still) => { const S = campHurtCuesNew(), c = Object.assign({}, campHurtCuesHit(S, 1000, share, a, hull, !!still)); return { c, A: campHurtCuesAt(S, 1000 + (after || 0), frac == null ? 1 : frac, !!still, {}), S }; };`);
  const K = J('CAMP.hurtcues');
  const small = J('one(0.04, Math.PI, true, 0)'), big = J('one(0.3, Math.PI, true, 0)');
  check('4 a small hull hit is seen: the flash, the red edge, a few sparks, a shake of a few px, the arc', small.c.k > 0 && small.c.k < 0.5 && small.A.flash > 0.3 && small.A.vig >= K.vig.add[0] && small.A.vig < K.vig.add[1] && small.c.sparks >= K.sparks.n[0] && small.c.shakePx >= K.shake.px[0] && small.c.shakePx < 4.5 && small.c.shakeMs === K.shake.ms && near(small.A.read, K.readout.a) && small.A.readFlash === 1, JSON.stringify(small));
  check('5 a big hit is all of it, stronger: full strength, the most sparks, the most shake, more red; never over the caps', big.c.k === 1 && big.A.flash > small.A.flash && near(big.A.flash, K.flash.a) && big.A.vig > small.A.vig && big.A.vig <= K.vig.cap && big.c.sparks === K.sparks.n[1] && big.c.shakePx === K.shake.px[1] && J('one(5, 0, true, 0).c.shakePx') === K.shake.px[1], JSON.stringify(big));
  check('6 the flash is white first, then red, and over in its time', J('one(0.1, 0, true, 10).A.flashColor') === K.flash.colorWhite && J('one(0.1, 0, true, 100).A.flashColor') === K.flash.colorRed && J(`one(0.1, 0, true, ${K.flash.ms}).A.flash`) === 0);
  check('7 a hit the shield took whole: a small shake and nothing red, no sparks, no arc', (() => { const s = J('one(0, Math.PI, false, 0)'); return s.c.k === 0 && s.c.sparks === 0 && s.c.shakePx > 0 && s.c.shakePx < K.shake.px[0] && s.A.flash === 0 && s.A.vig === 0 && s.A.read === 0; })());
  check('8 the side: the red leans to where the shot came from (right, left, below, above) and the clear middle moves the other way; no way known: no lean and no sparks', J(`[0, Math.PI, Math.PI / 2, -Math.PI / 2].map(a => { const A = one(0.1, a, true, 0).A; return Math.round(A.bx) + ' ' + Math.round(A.by); }).join('|')`) === '1 0|-1 0|0 1|0 -1'
    && J('campHurtCuesCss(1, 0)').indexOf('at ' + (50 - K.vig.bias) + '% 50%') > 0 && J('campHurtCuesCss(0, -1)').indexOf('at 50% ' + (50 + K.vig.bias) + '%') > 0 && J('campHurtCuesCss(0, 0)').indexOf('at 50% 50%') > 0 && J('campHurtCuesCss(0, 0)').indexOf(K.vig.color) > 0
    && (() => { const u = J('one(0.1, undefined, true, 0)'); return u.A.bx === 0 && u.A.by === 0 && u.c.sparks === 0 && u.A.vig > 0; })());
  check('9 it all goes: the red falls every step and is gone in its time, the shake runs down, the arc is gone a second and a half on; a whole hull is then calm (every number 0)', J(`(() => { const S = campHurtCuesNew(); campHurtCuesHit(S, 1000, 0.3, 0, true, false); let last = 9, ok = true; for (let t = 0; t <= CAMP.hurtcues.vig.ms; t += 20) { const A = campHurtCuesAt(S, 1000 + t, 1, false, {}); if (!(A.vig < last)) ok = false; last = A.vig; if (t === 60 && !(A.shake > 0 && A.shake < CAMP.hurtcues.shake.px[1])) ok = false; } const Z = campHurtCuesAt(S, 1000 + CAMP.hurtcues.readout.ms, 1, false, {}); return ok && last === 0 && Object.keys(Z).every(k => Z[k] === 0 || k === 'readColor'); })()`) === true);
  check('10 with reduced motion: no shake and no sparks; the flash, the red and the arc stay', (() => { const s = J('one(0.3, 0, true, 0, 1, true)'); return s.c.shakePx === 0 && s.c.sparks === 0 && s.A.flash > 0 && s.A.vig > 0 && s.A.read > 0; })());
  check('11 the shake has one number that ends it: CAMP.hurtcues.shake.k = 0', (g.run('CAMP.hurtcues.shake.k = 0'), J('one(0.3, 0, true, 0).c.shakePx') === 0 && J('one(0, 0, false, 0).c.shakePx') === 0) && (g.run('CAMP.hurtcues.shake.k = 2'), J('one(0.3, 0, true, 0).c.shakePx') === 2 * K.shake.px[1]) && (g.run('CAMP.hurtcues.shake.k = 1'), true));

  console.log('C. under fire');
  const fire = J(`(() => { const S = campHurtCuesNew(), V = CAMP.hurtcues.vig; let max = 0, min = 9, jump = 0, was = 0, shakes = 0; for (let t = 0; t < 4000; t += 10) { if (t % 150 === 0) { const c = campHurtCuesHit(S, t, 0.18, t % 300 ? 0 : Math.PI, true, false); if (c.shakePx > 0) shakes++; } const A = campHurtCuesAt(S, t, 1, false, {}); if (A.vig > max) max = A.vig; if (t >= 450) { if (A.vig < min) min = A.vig; if (A.vig - was > jump) jump = A.vig - was; } was = A.vig; } return { max, min, jump, shakes, cap: V.cap, bx: campHurtCuesAt(S, 3990, 1, false, {}).bx }; })()`);
  check('12 a hit every 150 ms for four seconds: the red rises to its cap and stays under it, it never falls to nothing between two hits (no strobe), and a hit lifts it by less than a first hit does', fire.max <= fire.cap + 1e-9 && fire.max > fire.cap * 0.95 && fire.min > 0.12 && fire.jump < fire.max - fire.min + 1e-9 && fire.jump < K.vig.cap * 0.75, JSON.stringify(fire));
  check('13 fire from both sides: the lean is between them, never past one side', Math.abs(fire.bx) < 0.6, JSON.stringify(fire));
  check('14 a weaker hit does not cut short a stronger shake that has just begun; a stronger one takes over', J(`(() => { const S = campHurtCuesNew(); const a = campHurtCuesHit(S, 0, 0.3, 0, true, false).shakePx, b = campHurtCuesHit(S, 20, 0.01, 0, true, false).shakePx, c = campHurtCuesHit(S, 40, 0.3, 0, true, false).shakePx; return a > 0 && b === 0 && c > 0; })()`) === true);

  console.log('D. the hull');
  const lv = J('[1, 0.61, 0.6, 0.59, 0.31, 0.3, 0.29, 0.01, 0, -1].map(campHurtCuesLevel)');
  check('15 whole enough, hurt under 60 percent, badly hurt under 30; a ship that is gone has none', lv.join('') === '0001112200', lv.join(''));
  const calm = f => J(`campHurtCuesAt(campHurtCuesNew(), 5000, ${f}, false, {})`);
  check('16 no hit, hull over the mark: nothing. Hurt: the arc stays, amber, and no red at the edge. Badly hurt: the arc is red and stronger, the edge and the ship pulse red', (() => { const a = calm(0.8), b = calm(0.5), c = calm(0.2); return a.read === 0 && a.vig === 0 && a.glow === 0 && b.read === K.readout.hold[1] && b.readColor === K.readout.colors[1] && b.vig === 0 && b.glow === 0 && b.smoke === 1 && c.read > b.read && c.readColor === K.readout.colors[2] && c.vig > 0 && c.glow > 0 && c.smoke === 2 && c.bx === 0; })());
  const beat = J(`(() => { const S = campHurtCuesNew(), P = CAMP.hurtcues.pulse; let lo = 9, hi = 0, step = 0, was = null; for (let t = 0; t <= P.ms * 2; t += 16) { const v = campHurtCuesAt(S, t, 0.2, false, {}).vig; lo = Math.min(lo, v); hi = Math.max(hi, v); if (was != null) step = Math.max(step, Math.abs(v - was)); was = v; } return { lo, hi, step, still: campHurtCuesAt(S, 123, 0.2, true, {}).vig, still2: campHurtCuesAt(S, 777, 0.2, true, {}).vig }; })()`);
  check('17 the pulse is slow and soft: between its two numbers, a small step a frame, and it stands still with reduced motion', near(beat.lo, K.pulse.a[0], 0.01) && near(beat.hi, K.pulse.a[1], 0.01) && beat.step < 0.02 && beat.still === beat.still2 && beat.still > K.pulse.a[0] && beat.still < K.pulse.a[1], JSON.stringify(beat));
  check('18 a hit on a badly hurt ship rides over the pulse and comes back down to it', J(`(() => { const S = campHurtCuesNew(); campHurtCuesHit(S, 0, 0.18, 0, true, false); const a = campHurtCuesAt(S, 0, 0.2, false, {}).vig, b = campHurtCuesAt(S, 5000, 0.2, false, {}).vig; return a > CAMP.hurtcues.pulse.a[1] && b <= CAMP.hurtcues.pulse.a[1] && b >= CAMP.hurtcues.pulse.a[0]; })()`) === true);

  console.log('E. off: all zeros');
  const zeros = () => J(`(() => { const S = campHurtCuesNew(), c = Object.assign({}, campHurtCuesHit(S, 0, 0.3, 0, true, false)), A = campHurtCuesAt(S, 10, 0.1, false, {}); return Object.values(c).concat(Object.values(A), [campHurtCuesBig(0.3), campHurtCuesLevel(0.1)]).every(v => v === 0); })()`);
  check('19 the flag off: a big hit on a nearly dead ship answers 0 for everything', (g.run('CAMP.flags.hurtcues = false'), zeros()) && (g.run('CAMP.flags.hurtcues = true'), !zeros()));
  check('20 ?hurtcues=0: the same', (g.run(`location = { search: '?hurtcues=0' }`), zeros()) && (g.run(`location = { search: '' }`), !zeros()));
}

console.log('F. the picture, on a stand-in scene');
// a battle of mission 1.1 with him in a fighter; a scene that counts what is drawn, shaken and written to the page
const SCENE = `window.mkScene = C => { const el = () => ({ style: { cssText: '', background: '', opacity: '' }, attrs: {}, parentNode: null, setAttribute(k, v) { this.attrs[k] = v; } });
    const root = { kids: [], firstChild: null, ownerDocument: { createElement: () => { const e = el(); root.made.push(e); return e; } }, made: [], appendChild(e) { this.kids.push(e); e.parentNode = this; this.firstChild = this.kids[0]; }, insertBefore(e) { this.kids.unshift(e); e.parentNode = this; this.firstChild = e; } };
    const G = { n: { clear: 0, fillCircle: 0, lineBetween: 0 }, clear() { this.n.clear++; }, fillStyle() {}, lineStyle() {}, fillCircle() { this.n.fillCircle++; }, lineBetween() { this.n.lineBetween++; }, setDepth() { return this; }, setBlendMode() { return this; } };
    const S = { camp: C, mode: 'play', time: { now: 0 }, add: { graphics: () => G }, cameras: { main: { zoom: 1, width: 1280, shakes: [], shake(ms, k, force) { this.shakes.push([ms, Math.round(k * 1280 * 100) / 100, force]); } } }, pageHud: { root }, G, root };
    campJuiceReset(S); return S; };`;
{
  const { g, J } = mk();
  g.run(`{ campLabEnsure(); CAMP.flags.cockpit = true; CAMP.flags.hurtedge = false; CAMP.flags.hullsmoke = false; /* (the older glow at one side makes an element of its own in the same root, and a badly hurt ship's smoke is drawn on the same Graphics: both off here, so what is counted is this piece's) */ ${SCENE} window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
    window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me); window.S = mkScene(C); window.Q = S.juice.cues;
    window.ev = o => Object.assign({ type: 'hit', x: me.x, y: me.y, id: me.id, hull: true, by: 'raider-9', side: 'foe', a: Math.PI }, o || {});
    window.frame = ms => { S.time.now += ms || 16; campJuiceFrame(S, ms || 16); };
    window.hit = (dmg, o) => { me.hp -= dmg || 0; campJuiceEvent(S, ev(o)); }; }`);
  const snap = g.run('window.hp0 = me.hp; JSON.stringify(C)');
  check('21 calm: a frame with a whole hull draws nothing of it, makes no element and shakes nothing', (g.run('frame(); frame();'), J('S.G.n.fillCircle') === 0 && J('S.G.n.lineBetween') === 0 && J('S.root.made.length') === 0 && J('S.cameras.main.shakes.length') === 0));
  check('22 a hull hit from the left that took a fifth of the hull: the view shakes at once by the most (forced, so the scene\'s own small shake does not win), and the next frame draws the flash, the arc and the sparks, and the edge is red, leaning left', (g.run('hit(me.maxHp * 0.2); frame();'),
    J('S.cameras.main.shakes.length') === 1 && J('S.cameras.main.shakes[0]').join() === [J('CAMP.hurtcues.shake.ms'), J('CAMP.hurtcues.shake.px[1]'), true].join() && J('S.G.n.fillCircle') === 2 && J('S.G.n.lineBetween') === 12 + J('CAMP.hurtcues.sparks.n[1]') && J('S.root.made.length') === 1 && /pointer-events:none/.test(J('S.root.made[0].style.cssText')) && +J('S.root.made[0].style.opacity') > 0.3
    && J('S.root.made[0].style.background').indexOf('at ' + (50 + J('CAMP.hurtcues.vig.bias')) + '% 50%') > 0), JSON.stringify([J('S.cameras.main.shakes'), J('S.G.n'), J('S.root.made.map(e => e.style)')]).slice(0, 600));
  check('23 the scene is told the shake is this piece\'s for a hit on his fighter, and not for the cruiser\'s or a wingman\'s', J('campHurtCuesOwnsShake(S, ev())') === true && J('campHurtCuesOwnsShake(S, ev({ id: C.carrier.id }))') === false && J('campHurtCuesOwnsShake(S, ev({ id: mate.id }))') === false);
  check('24 it fades by itself: two seconds on the element is clear again and only the hurt ship\'s arc is drawn (the hull is at 80 percent: nothing)', (g.run('for (let i = 0; i < 125; i++) frame(); S.G.n.fillCircle = 0; S.G.n.lineBetween = 0; frame();'), J('S.root.made[0].style.opacity') === '0' && J('S.G.n.fillCircle') === 0 && J('S.G.n.lineBetween') === 0));
  check('25 badly hurt and not hit: the arc and the red glow are drawn every frame and the edge pulses, with no element made again', (g.run('me.hp = me.maxHp * 0.2; S.G.n.fillCircle = 0; S.G.n.lineBetween = 0; frame(); window.o1 = S.root.made[0].style.opacity; for (let i = 0; i < 40; i++) frame(); window.o2 = S.root.made[0].style.opacity;'), J('S.G.n.fillCircle') === 2 * 41 && J('S.G.n.lineBetween') === 12 * 41 && +J('o1') > 0 && +J('o2') > 0 && J('o1 !== o2') && J('S.root.made.length') === 1 && J('S.cameras.main.shakes.length') === 1));
  check('26 not his: a wingman\'s hit, the cruiser\'s, and none while he flies the cruiser (the red is cleared)', (g.run(`me.hp = hp0; for (let i = 0; i < 130; i++) frame(); window.s0 = S.cameras.main.shakes.length; campJuiceEvent(S, ev({ id: mate.id })); campJuiceEvent(S, ev({ id: C.carrier.id })); me.hp = me.maxHp * 0.2; frame(); window.cp = C.cockpit; C.cockpit = null; hit(1); frame(); window.o3 = S.root.made[0].style.opacity; C.cockpit = cp; me.hp = hp0;`), J('S.cameras.main.shakes.length === s0') && J('o3') === '0' && J('campHurtCuesOwnsShake(S, ev())') === true));
  check('27 off (the flag, ?hurtcues=0, ?juice=0, a card up): no shake of its own, nothing drawn, the edge clear, and the scene keeps its own shake', (g.run(`window.offs = []; const tryOff = (on, off) => { on(); me.hp = hp0; frame(); S.G.n.fillCircle = 0; S.G.n.lineBetween = 0; const s1 = S.cameras.main.shakes.length; hit(me.maxHp * 0.7); frame(); offs.push(S.cameras.main.shakes.length === s1 && S.G.n.fillCircle === 0 && S.G.n.lineBetween === 0 && S.root.made[0].style.opacity === '0' && campHurtCuesOwnsShake(S, ev()) === false); off(); };
    tryOff(() => { CAMP.flags.hurtcues = false; }, () => { CAMP.flags.hurtcues = true; }); tryOff(() => { location = { search: '?hurtcues=0' }; }, () => { location = { search: '' }; }); tryOff(() => { location = { search: '?juice=0' }; }, () => { location = { search: '' }; });
    S.mode = 'won'; me.hp = hp0; frame(); const s1 = S.cameras.main.shakes.length; hit(me.maxHp * 0.7); frame(); offs.push(S.cameras.main.shakes.length === s1 && S.root.made[0].style.opacity === '0'); S.mode = 'play'; me.hp = hp0;`), J('offs').join() === 'true,true,true,true'), JSON.stringify(J('offs')));
  check('28 a battle started again on the same page HUD: the element is found, not made twice, and starts clear', (g.run(`me.hp = me.maxHp * 0.2; frame(); window.o4 = S.root.made[0].style.opacity; campJuiceReset(S); window.o5 = S.root.made[0].style.opacity; frame(); me.hp = hp0;`), +J('o4') > 0 && J('o5') === '0' && J('S.root.made.length') === 1 && J('S.root.kids.length') === 1));
  check('29 the sim is not written by any of it (the hull this test moved is put back)', g.run('me.hp = hp0; JSON.stringify(C)') === snap);
  check('30 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'hurtcues').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
  const code = f => readFileSync(ROOT + '/src/' + f, 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  check('31 neither file draws a random number, makes a sound or writes to a ship; the rule file knows no scene', !/Math\.random|campRand|campBetween|\brng\b|\bsfx\(|battleSound|\.(hp|fsh|x|y|vx|vy|rot)\s*[-+*]?=[^=]/.test(code('camphurtcues.js') + code('camphurtcuesdraw.js').replace(/[SQ]\.(hp|id)\s*=/g, '')) && !/cameras|\.add\.|document|style/.test(code('camphurtcues.js')));
  const html = readFileSync(ROOT + '/index.html', 'utf8'), at = f => html.indexOf('src/' + f);
  check('32 the page loads the rule, then the picture, after the feel hook and the table', at('campaign.js') > 0 && at('campjuice.js') > at('campaign.js') && at('camphurtcues.js') > at('campjuice.js') && at('camphurtcuesdraw.js') > at('camphurtcues.js'));
}

console.log('G. the look does not touch the sim');
{
  // mission 1.2 from a fixed seed, him in a fighter among the pirates as the page has them (toughpirates), every event heard and every frame drawn by the stand-in scene: on, off, and ?hurtcues=0
  const battle = (hurtcues, addr) => {
    const g = nodeGame({ hurtcues, toughpirates: 'table', store: new Map() }), J = e => JSON.parse(g.run(`JSON.stringify(${e})`));
    g.run(`{ ${SCENE} location = { search: '${addr || ''}' }; const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C); const S = window.S = mkScene(C); window.hits = 0; window.low = 1;
      for (let i = 0; i < 60 * 120; i++) { campStep(C, 1 / 60); const F = campCockpitFlown(C); C.events.splice(0).forEach(e => { if (e.type === 'hit' && F && e.id === F.id && e.hull) hits++; campJuiceEvent(S, e); }); if (F) low = Math.min(low, F.hp / F.maxHp); S.time.now += 1000 / 60; campJuiceFrame(S, 1000 / 60); } }`);
    return { C: g.run('JSON.stringify(C)'), ships: J('C.ships.map(u => [u.id, u.kind, u.team, u.hp, u.x, u.y, u.rot, u.vx, u.vy])'), hits: J('hits'), low: J('low'), shakes: J('S.cameras.main.shakes.length'), drawn: J('S.G.n.fillCircle + S.G.n.lineBetween'), dead: J(`!!CAMPJUICE.parts.find(p => p.id === 'hurtcues').dead`), errors: g.errors.filter(e => /hurtcues/i.test(e)), t: J('C.t') }; // (other feel pieces want more of a scene than this stand-in has and switch themselves off, the same in all three runs: only this piece's errors count)
  };
  const on = battle('table'), off = battle(false), addr = battle('table', '?hurtcues=0');
  check('33 in 120 s of mission 1.2 his fighter takes hull hits, and with it on they are shaken and drawn; off and ?hurtcues=0 shake nothing and draw only what the other pieces draw', on.hits > 2 && on.shakes > 0 && on.drawn > off.drawn && off.drawn === addr.drawn && !on.dead && on.errors.length === 0 && off.shakes === 0 && addr.shakes === 0, JSON.stringify({ hits: on.hits, low: on.low, shakes: on.shakes, drawn: [on.drawn, off.drawn, addr.drawn], errors: on.errors, dead: on.dead, off: off.shakes, addr: addr.shakes, t: on.t }));
  check('34 the battle is the same ship for ship with it on and off: every hull, place, heading and speed', on.ships.length > 5 && JSON.stringify(on.ships) === JSON.stringify(off.ships) && JSON.stringify(on.ships) === JSON.stringify(addr.ships) && on.hits === off.hits);
  check('35 and the whole battle state is the same to the last number', on.C === off.C && on.C === addr.C);
}
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
