// smoke: Cleaner marks round your ship (src/feat_lookmarks.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-lookmarks.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ lookmarks: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.lookmarks') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('lookmarks') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.lookmarks')") === 'Cleaner marks round your ship' && J("campTuneDefault('lookmarks')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?lookmarks=0' }"); const a = J("campFeatureOn('lookmarks')"); g.run("location = { search: '?lookmarks=1' }"); const b = J("campFeatureOn('lookmarks')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.lookmarks') === false);
// ---- the marks (src/lookmarks.js) ----
const near = (a, b) => Math.abs(a - b) < 1e-6;
{ const P = J('lookMarksPosts(100, 200, 20, 1, 0.5, 1, {})');
  check('the posts fill from the foot: the shield on the left, the hull on the right', P.sh[0] === 80 && P.sh[1] === 216 && near(P.sh[3], 200) && P.hull[0] === 120 && P.hull[1] === 216 && near(P.hull[3], 184), JSON.stringify(P));
  const Z = J('lookMarksPosts(100, 200, 20, 0.5, 0.25, 0.5, {})');
  check('they keep their size on the screen when the view is out', Z.sh[0] === 60 && Z.hull[0] === 140 && near(Z.sh[1] - Z.sh[3], 16) && near(Z.hull[1] - Z.hull[3], 32), JSON.stringify(Z));
  const N = J('lookMarksPosts(0, 0, 20, 1, -1, 0, {})');
  check('no shield, no shield post; an empty hull, no hull post', N.sh === null && N.hull === null); }
check('the hull post is the red one under 35 percent, and only then beats', J('lookMarksLow(0.34)') === true && J('lookMarksLow(0.35)') === false && J('lookMarksPulse(123, false, false)') === 1 && J('[0, 100, 200, 300, 400].every(t => { const v = lookMarksPulse(t, true, false); return v >= 0.6 - 1e-9 && v <= 1 + 1e-9; })') && J('lookMarksPulse(100, true, false) !== lookMarksPulse(300, true, false)') && J('lookMarksPulse(300, true, true)') === 1);
{ const c = J('lookMarksChevron(0, 0, 20, 1, 0, [])'), d = J('lookMarksChevron(0, 0, 20, 1, Math.PI / 2, [])');
  check('the chevron stands 16 px outside the brackets on the goal\'s side, its point outward', c.length === 6 && near(c[2], 39) && near(c[3], 0) && near(c[0], 33) && near(c[1], -5) && near(c[5], 5) && near(d[3], 39) && near(d[2], 0), JSON.stringify(c)); }
check('the pink arc stands 1.6 s after the hit, fades in half a second, and is nothing before a hit', J('lookMarksThreat(0)') === 1 && J('lookMarksThreat(1600)') === 1 && near(J('lookMarksThreat(1850)'), 0.5) && J('lookMarksThreat(2100)') === 0 && J('lookMarksThreat(-5)') === 0 && J('lookMarksThreat(1e12)') === 0);
check('a hit on the shield is a bright arc for 380 ms that widens as it fades', J('lookMarksHit(0, {}).u') === 1 && J('lookMarksHit(190, {}).u') === 0.5 && J('lookMarksHit(190, {}).half > lookMarksHit(0, {}).half') && J('lookMarksHit(380, {}).u') === 0 && J('lookMarksHit(-1, {}).u') === 0);
// the piece, on a stand-in scene whose Graphics count what they are asked to draw
g.run(`globalThis.LMT = (() => {
  const mk = () => { const o = { n: { clear: 0, line: 0, arc: 0, stroke: 0 }, styles: [] }; ['setDepth', 'beginPath', 'moveTo', 'lineTo', 'fillStyle', 'fillCircle', 'strokeCircle'].forEach(k => { o[k] = () => o; }); o.clear = () => { o.n.clear++; o.n.line = 0; o.n.arc = 0; o.n.stroke = 0; o.styles = []; return o; }; o.lineStyle = (w, c, a) => { o.styles.push([w, c, a]); return o; }; o.lineBetween = () => { o.n.line++; return o; }; o.arc = () => { o.n.arc++; return o; }; o.strokePath = () => { o.n.stroke++; return o; }; return o; };
  const me = { id: 'f1', kind: 'fighter', hp: 100, maxHp: 100, x: 500, y: 300, r: 12 };
  const s = { juice: { ok: true }, mode: 'play', camp: { t: 5000, ships: [me], by: { f1: me } }, cameras: { main: { zoom: 1 } }, add: { graphics: mk }, rvbMarkG: mk(), mk, me };
  const p = CAMPJUICE.parts.find(q => q.id === 'lookmarks'); p.reset(s);
  return { s, p, me, mk, add: mk() };
})()`);
check('the piece is one of the feel hook\'s, behind its own switch', J('!!LMT.p && LMT.p.flag === "lookmarks"') === true);
check('before its first frame, and with the switch off, nothing is its own', J('lookMarksOwns(LMT.s)') === false && J('lookMarksOwns(null)') === false && J('lookMarksBubble(LMT.s, LMT.add, LMT.me, 0, 0, 30, 0xffffff, { hits: [] }, 0, false, 1)') === false);
g.run('LMT.p.frame(LMT.s, 0.016, LMT.me, LMT.add)');
check('flying a fighter: the marks are its own, and the review\'s brackets are wiped for the dim pair', J('lookMarksOwns(LMT.s)') === true && J('LMT.s.rvbMarkG.n.clear') === 1 && J('LMT.s.lookMarksG.n.stroke') >= 2);
check('a whole hull and no shield: one post (the hull, amber), no red light, no pink arc', J('LMT.s.lookMarksG.n.line') === 1 && J('LMT.add.n.line') === 0 && J('LMT.s.lookMarksG.n.arc') === 0 && J('LMT.s.lookMarksG.styles.some(q => q[1] === LOOKMARKS.post.hull)') && !J('LMT.s.lookMarksG.styles.some(q => q[1] === LOOKMARKS.post.low)'));
check('the brackets are the dim ones', J('LMT.s.lookMarksG.styles.some(q => q[1] === CINEHUD.canvas.mark && Math.abs(q[2] - 0.95 * LOOKMARKS.dim) < 1e-9)'));
g.run('LMT.me.hp = 20; LMT.p.event(LMT.s, { type: "hit", id: "f1", a: 1.2, hull: true }, LMT.me); LMT.s.camp.t += 100; LMT.p.frame(LMT.s, 0.016, LMT.me, LMT.add)');
check('hurt and hit: the hull post is red with its light, and the pink arc is on the side the shot came from', J('LMT.s.lookMarksG.styles.some(q => q[1] === LOOKMARKS.post.low)') && J('LMT.add.n.line') === 1 && J('LMT.s.lookMarksG.n.arc') === 1 && J('LMT.s.juice.lookmarks.hitA') === 1.2 && J('LMT.s.lookMarksG.styles.some(q => q[1] === LOOKMARKS.threat.color)'));
g.run('LMT.p.event(LMT.s, { type: "hit", id: "other", a: 3, hull: true }, LMT.me)');
check('a hit on another ship moves nothing', J('LMT.s.juice.lookmarks.hitA') === 1.2);
g.run('LMT.s.camp.t += 5000; LMT.p.frame(LMT.s, 0.016, LMT.me, LMT.add)');
check('the pink arc is gone 2.1 s after the last hit', J('LMT.s.lookMarksG.n.arc') === 0);
{ const B = J('(() => { const a = LMT.mk(); const r = lookMarksBubble(LMT.s, a, LMT.me, 0, 0, 30, 0x7fe0ea, { hits: [{ t0: 900, a: 0.5, hull: false }, { t0: 900, a: 1, hull: true }, { t0: -1e9, a: 0, hull: false }] }, 1000, false, 1); return [r, a.n.arc]; })()');
  check('his shield\'s glass is not drawn while the marks are on: a fresh hit on the shield is one arc, a hull hit and an old hit none', B[0] === true && B[1] === 1, JSON.stringify(B)); }
g.run('LMT.s.mode = "intro"; LMT.p.frame(LMT.s, 0.016, LMT.me, LMT.add)');
check('in the story before the flight nothing is drawn and nothing is its own', J('lookMarksOwns(LMT.s)') === false && J('LMT.s.lookMarksG.n.stroke') === 0);
g.run('LMT.s.mode = "play"; LMT.p.frame(LMT.s, 0.016, LMT.me, LMT.add); LMT.p.idle(LMT.s)');
check('switched off (the hook calls idle): wiped, and the old marks are the others\' again', J('lookMarksOwns(LMT.s)') === false && J('LMT.s.lookMarksG.n.stroke') === 0);
check('with the switch off the piece is not run by the hook', (() => { const h = nodeGame(); return h.run('campJuiceOn("lookmarks")') === false && h.run('lookMarksOwns({ juice: { lookmarks: { owns: false } } })') === false; })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
