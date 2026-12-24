// smoke: no launch at a mission's start (Troy, 23 Dec 2026; src/startout.js): the flight begins with Hale, Noor and Pim out beside the cruiser in their formation's places, at her speed, and he has the stick; the walk's launch scene ends the walk and no launch is played; the story's beats come when they did and the bay's own talk is not said; ?startout=0 is the launch as it was, to the number (plain Node)
// Run: node tests/startout.mjs   (exit code 1 on a failed check)
//   A  the switch
//   B  the start of missions 1.1, 1.2 and 1.3 as the scene makes the battle: who he flies, where the three are, how fast, what the bay said
//   C  the walk's launch scene and the scene's afterIntro: no launch is asked for; the docking after a win, key 0, the slip and the lab are not touched
//   D  the story: every beat at the second it had; Mission 1.1's talk of the launch is not said and the scene after it comes when it did
//   E  the switch off (?startout=0, or the flag): the start as it was, to the number; the wiring
import { readFileSync } from 'node:fs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function mk(opts = {}, addr = '') { // the page he plays: the page's switches, and this one as the table has it
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { startout: 'table' }, opts));
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/index.html' }; look3dSet(true); }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
// the battle as the scene makes it (src/campaignscene.js makeCamp): campNew, the stick, then the places
const START = mi => `(() => { const C = campNew(1, [], { seed: 1, mission: ${mi} }); campCockpitStartPilot(C); const put = startoutPlace(C); return { C, put }; })()`;
const SNAP = `(C => { const c = C.carrier, cs = Math.cos(c.rot), sn = Math.sin(c.rot), H = wingspotsHull(C, c);
  return { t: C.t, flown: C.cockpit ? C.cockpit.id : '', settle: !!(C.cockpit && C.cockpit.settle), bay: C.bay.fighters, q: C.launchQ.length, events: C.events.map(e => e.type), fq: campFleetQOn(C), mode: C.fq ? C.fq.mode : '', hull: [H.hl, H.hw],
    ships: C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').map(u => { const dx = u.x - c.x, dy = u.y - c.y, s = u.cockpit && campFleetQOn(C) ? campFleetQSlotAt(C, 'hale', 0) : campFlightSlot(C, u, c);
      return { id: u.id, squad: u.squad, flown: !!u.cockpit, docked: !!u.docked, hp: u.hp, x: u.x, y: u.y, fx: dx * cs + dy * sn, fy: -dx * sn + dy * cs, d: Math.hypot(dx, dy), rel: Math.hypot(u.vx - c.vx, u.vy - c.vy), nose: Math.abs(Math.atan2(Math.sin(u.rot - c.rot), Math.cos(u.rot - c.rot))), off: s ? Math.hypot(u.x - s.x, u.y - s.y) : -1, launchAt: u.launchAt, order: u.order }; }) }; })`;
const NAMES = ['1.1', '1.2', '1.3'];
const P = mk(), J = P.J;

console.log('A. the switch');
check('1 ON in the table; a node suite that has no word of it has it off (tests/nodegame.mjs), and the page suites too', J('startoutOn()') === true && J('CAMP.flags.startout') === true && nodeGame().run('startoutOn()') === false && nodeGame(Object.assign({}, NODEGAME_PAGE)).run('startoutOn()') === false);
check('2 ?startout=0 (off, false, no) in the address turns it off; any other word of the address does not', ['?startout=0', '?preview=1&startout=off', '?startout=false&x=1', '?startout=no#a'].every(a => mk({}, a).J('startoutOn()') === false) && ['?startout=1', '?keylaunch=0', '?xstartout=0'].every(a => mk({}, a).J('startoutOn()') === true));
check('3 the page he plays has the fleet orders on (the night build), so the places are the V on the cruiser', J(`(${SNAP})(${START(0)}.C).fq`) === true && J('CAMP.flags.laneall') === true);

console.log('B. the start of a mission');
NAMES.forEach((name, mi) => {
  const S = J(`(() => { const r = ${START(mi)}; return Object.assign((${SNAP})(r.C), { put: r.put }); })()`), f = S.ships, hale = f.find(u => u.flown), wing = f.filter(u => !u.flown);
  check(`${name}  4 he has the stick of the red squad's fighter (Hale) at the first frame, and the launch settle is not running`, !!hale && hale.squad === 'red' && S.flown === hale.id && S.settle === false && S.t === 0, S);
  check(`${name}  5 the three are out (none aboard, the bay and its queue empty) and all three were put`, f.length === 3 && S.put === 3 && f.every(u => !u.docked && u.hp > 0) && S.bay === 0 && S.q === 0 && wing.map(u => u.squad).sort().join() === 'green,yellow', S);
  check(`${name}  6 each is at rest beside her: her velocity to the number, nose with hers`, f.every(u => u.rel < 1e-9 && u.nose < 1e-9), f.map(u => [u.rel, u.nose]));
  check(`${name}  7 each is in its formation's own place (not a new number): Hale at the point of the V, a pilot back on each side`, f.every(u => u.off < 1e-6) && Math.abs(hale.fy) < 1e-6 && hale.fx > 0 && wing.every(u => u.fx > 0 && u.fx < hale.fx) && wing[0].fy * wing[1].fy < 0, f.map(u => [u.id, u.fx, u.fy, u.off]));
  check(`${name}  8 beside her: within 400 px of her middle, clear of her hull and of each other`, f.every(u => u.d < 400 && (Math.abs(u.fx) > S.hull[0] + 8 || Math.abs(u.fy) > S.hull[1] + 8)) && f.every(a => f.every(b => a === b || Math.hypot(a.x - b.x, a.y - b.y) > 40)), f.map(u => [u.d, u.fx, u.fy]));
  check(`${name}  9 the bay let nobody go: no 'launch' event is left for the scene (no bay light, no beep, no climb off the deck); the stick's own events are`, S.events.indexOf('launch') < 0 && S.events.indexOf('cockpit') >= 0, S.events);
  check(`${name} 10 the dock prompt waits as it did after a launch (u.launchAt is the battle's start), and the pilots guard the cruiser`, f.every(u => u.launchAt === 0) && wing.every(u => u.order && u.order.type === 'guard' && u.order.at && u.order.at.kind === 'carrier'), f.map(u => [u.launchAt, u.order]));
  const L = J(`(() => { const C = ${START(mi)}.C; let worst = 0, far = 0; for (let i = 0; i < 300; i++) { campStep(C, 1 / 60); const c = C.carrier; C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter' && !u.cockpit) { const s = campFlightSlot(C, u, c); worst = Math.max(worst, Math.hypot(u.x - s.x, u.y - s.y)); far = Math.max(far, Math.hypot(u.vx - c.vx, u.vy - c.vy)); } }); } const h = campCockpitFlown(C); return { worst, far, hale: h ? Math.hypot(h.vx, h.vy) : -1, mode: C.fq ? C.fq.mode : '' }; })()`);
  check(`${name} 11 five seconds on, hands off: the pilots have held their places (under 12 px, under 25 px/s of her) and Hale has not moved by himself`, L.worst < 12 && L.far < 25 && L.hale < 1e-6 && L.mode === 'go', L);
});
{
  const R = J(`(() => { const C = ${START(0)}.C, h = campCockpitFlown(C), x0 = h.x; C.cockpit.input.thrust = 1; for (let i = 0; i < 60; i++) campStep(C, 1 / 60); return { moved: Math.hypot(h.x - x0, h.vy), sp: Math.hypot(h.vx, h.vy) }; })()`);
  check('12 the stick is his from the first tick: thrust held for a second and he is flying', R.sp > 50 && R.moved > 10, R);
}

console.log('C. no launch is played');
{
  const WALK = (ev, extra) => `(() => { const w = walkNew('${ev}', { level: 1, mission: 0, techs: [] }), hand = []; w.steps = ['launch']; const h = { handOff(k, d) { hand.push(k); w.handedOff = true; }, reset() {} }; walkTick(w, h, 16); const mid = { id: walkId(w), launchBay: w.launchBay === true }; walkTick(w, h, 16); return { hand, mid, done: w.done, bay: w.ctx.bay || '', target: w.target, rear: rearBayOn() ${extra || ''} }; })()`;
  const a = J(WALK('start')), r = J(WALK('retry'));
  check('13 the walk\'s launch scene ends the walk at once: no scene is handed the screen, and the mission\'s start data carries no launch form (a first try and a retry)', [a, r].every(x => x.rear === true && x.hand.length === 0 && x.mid.launchBay === true && x.done === true && x.bay === '' && x.target && x.target.walkin === true && !('bay' in x.target) && x.target.level === 1), [a, r]);
  const Q = mk({}, '?startout=0'), a0 = Q.J(WALK('start')), r0 = Q.J(WALK('retry'));
  check('14 ?startout=0: the same scene gives the flight the launch, long on a first try and short on a retry, as before', a0.bay === 'long' && a0.target.bay === 'long' && r0.bay === 'short' && r0.target.bay === 'short' && a0.hand.length === 0 && a0.done === true, [a0, r0]);
  const AFTER = `(() => { const calls = [], was = rbayStart; rbayStart = (s, form) => { calls.push(form); return true; }; const sc = { via: 'retry', walkin: true, d0: { bay: 'long' }, mode: 'intro', hid: 0, hideCard() { this.hid++; }, showBrief() { calls.push('brief'); } }; Campaign.prototype.afterIntro.call(sc); rbayStart = was; return { calls, mode: sc.mode, hid: sc.hid }; })()`;
  const on = J(AFTER), off = mk({}, '?startout=0').J(AFTER);
  check('15 the flight scene, even handed a launch form, plays none: its mode is the flight\'s at once; ?startout=0: it starts the launch as before', on.calls.length === 0 && on.mode === 'play' && on.hid === 1 && off.calls.join() === 'long' && off.hid === 1, [on, off]);
  const src = f => rd(f);
  check('16 only the start is touched: the launch\'s own player, the docking after a win, key 0, the slip\'s docking and First Flight have no word of the switch', ['src/rearbaydraw.js', 'src/rearbay.js', 'src/walkin.js', 'src/campdock0.js', 'src/slipdock.js', 'src/campschool.js', 'src/campkeylaunch.js', 'src/launchac.js', 'src/hangarplay.js'].every(f => !/startout(On|Place|Slot)|flags\.startout/.test(src(f))));
  check('17 the docking after a win is still asked of the flight\'s scene (src/walkin.js), with the switch on', /event === 'won' && !c\.noLanding && scene && scene\.camp && typeof rbayStart === 'function'\) \{[^\n]*rbayStart\(scene, 'dock'/.test(src('src/walkin.js')) && J('rearBayOn() && typeof rbayStart === "function"') === true);
  const lab = J(`(() => { const C = campNew(1, [], { seed: 1 }); C.lab = true; const a = JSON.stringify(C.ships.map(u => [u.x, u.y, u.vx, u.vy])); const put = startoutPlace(C); return { put, same: a === JSON.stringify(C.ships.map(u => [u.x, u.y, u.vx, u.vy])), ev: C.events.filter(e => e.type === 'launch').length }; })()`);
  check('18 a lab battle (the Flight Lab, First Flight) keeps its own start: nothing is put', lab.put === 0 && lab.same === true && lab.ev === 3, lab);
  const back = J(`(() => { const C = ${START(1)}.C; const h = campCockpitFlown(C); for (let i = 0; i < 30; i++) campStep(C, 1 / 60); const pilots = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && !u.cockpit); const again = campLaunch(C, 'fighter'); return { again: !!again && again.launchAt === C.t, ev: C.events.filter(e => e.type === 'launch').length, n: pilots.length }; })()`);
  check('19 a launch later in the mission (a pilot mended aboard) is a launch as before: its event is told', back.again === true && back.ev === 1, back);
}

console.log('D. the story');
const BEATS = (mi, secs) => `(() => { const C = ${START(mi)}.C, out = [], seen = {}; C.events.splice(0);
  for (let i = 0; i < ${secs} * 60; i++) { campStep(C, 1 / 60); C.events.splice(0).forEach(e => { if (['say', 'cue', 'wave'].indexOf(e.type) < 0) return; const k = e.type + ':' + (e.key || e.id || e.name || ''); if (seen[k]) return; seen[k] = 1; out.push(Math.round(C.t / 100) / 10 + ' ' + k); }); }
  const F = C.m1 && C.m1.flow; return { out, done: F ? Object.keys(F.done) : [], endAt: F ? F.endAt : {}, hint: C.m1 && C.m1.dep && C.m1.dep.hint ? C.m1.dep.hint.id : '', obj: (C.objectives || []).length }; })()`;
{
  const Q = mk({}, '?startout=0');
  NAMES.forEach((name, mi) => {
    const on = J(BEATS(mi, 70)), off = Q.J(BEATS(mi, 70));
    const keys = o => o.out.map(x => x.split(' ')[1]).join('|'), secs = o => o.out.map(x => parseFloat(x)), slip = Math.max(0, ...secs(on).map((t, i) => Math.abs(t - (secs(off)[i] || 0))));
    check(`${name} 20 the first 70 s, hands off: every line said, every cue and every wave comes, in the order and at the moment it came with the launch (${mi ? 'to the tick' : 'within a second: the unsaid scene is timed as read out'}), and there is at least one`, on.out.length > 0 && keys(on) === keys(off) && slip <= (mi ? 0 : 1), [on.out, off.out]);
    if (mi < 2) check(`${name} 21 the story's radio scenes that came due are the same ones (${mi ? "1.2's first, Vance's offer" : "1.1's two"})`, on.done.length > 0 && on.done.join() === off.done.join(), [on.done, off.done]);
  });
  const SAID = `(() => { const C = ${START(0)}.C, ids = [], seen = {}; let hint = ''; for (let i = 0; i < 40 * 60; i++) { campStep(C, 1 / 60); const d = C.m1scene; if (d && !d.done && !seen[d.id]) { seen[d.id] = 1; ids.push(d.id + '@' + Math.round(C.t / 1000)); } if (i === 600) hint = C.m1.dep && C.m1.dep.hint ? C.m1.dep.hint.id : ''; } const F = C.m1.flow; return { ids, launchEnd: F.endAt.launch, roadDone: !!F.done.road, hint }; })()`;
  const on = J(SAID), off = Q.J(SAID);
  check('22 1.1: with the launch, the pilots\' talk of it ("You nearly clipped the clamp.") opens the mission and the escorts\' scene follows 12 s after it ends', off.ids.length === 2 && /^launch@/.test(off.ids[0]) && /^road@/.test(off.ids[1]), off);
  check('23 1.1: with no launch that talk is not said; the escorts\' scene is the first one spoken, and within a second of when it was', on.ids.length === 1 && /^road@/.test(on.ids[0]) && Math.abs(parseInt(on.ids[0].split('@')[1], 10) - parseInt(off.ids[1].split('@')[1], 10)) <= 1 && Math.abs(on.launchEnd - off.launchEnd) < 1, [on, off]);
  check('24 1.1: the first key hint of the quiet road still comes (the same one, up at 10 s)', on.hint !== '' && on.hint === off.hint, [on.hint, off.hint]);
  check('25 the launch\'s scene is the only one marked as the bay\'s, in every mission\'s table', J(`M1FLOW.scenes.filter(s => s.bay).map(s => s.id)`).join() === 'launch' && !/\bbay: true/.test(rd('src/m2story.js') + rd('src/m3story.js')));
}

console.log('E. the switch off, and the wiring');
{
  const FULL = mi => `(() => { const r = ${START(mi)}; const C = r.C; return { put: r.put, settle: C.cockpit.settle, ev: C.events.map(e => e.type), ships: C.ships.map(u => [u.id, u.x, u.y, u.vx, u.vy, u.rot, u.launchAt]) }; })()`;
  const BARE = mi => `(() => { const C = campNew(1, [], { seed: 1, mission: ${mi} }); campCockpitStartPilot(C); return { put: 0, settle: C.cockpit.settle, ev: C.events.map(e => e.type), ships: C.ships.map(u => [u.id, u.x, u.y, u.vx, u.vy, u.rot, u.launchAt]) }; })()`;
  const A = mk({}, '?startout=0'), B = mk({ startout: false });
  NAMES.forEach((name, mi) => {
    const want = JSON.stringify(J(BARE(mi))), a = A.J(FULL(mi)), b = B.J(FULL(mi));
    check(`${name} 26 ?startout=0, and the flag off: the battle the scene makes is the battle of before, to the number (the three at the bay's mouth at 140 px/s, the settle, the three launch events)`, JSON.stringify(a) === want && JSON.stringify(b) === want && a.put === 0 && a.settle === true && a.ev.filter(t => t === 'launch').length === 3, a);
    const s = A.J(`(() => { const C = ${START(mi)}.C, c = C.carrier; return C.ships.filter(u => u.kind === 'fighter' && u.team === 'earth').map(u => Math.round(Math.hypot(u.vx - c.vx, u.vy - c.vy))); })()`);
    check(`${name} 27 and there the three leave the bay at the launch's speed`, s.length === 3 && s.every(v => v === 140), s);
  });
  check('28 campNew by itself is not touched (the bots and the suites start as they always did): the places are put only by the scene', J(`(() => { const C = campNew(1, [], { seed: 1 }); return C.events.filter(e => e.type === 'launch').length; })()`) === 3 && /campCockpitStartPilot\(C\);[^\n]*\n\s*if \(typeof startoutPlace === 'function'\) startoutPlace\(C\);/.test(rd('src/campaignscene.js')) && !/startoutPlace/.test(rd('src/campaign.js')));
  const html = rd('index.html'), file = rd('src/startout.js'), code = file.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  check('29 the file has one script tag, after the fleet orders, the flights and the cockpit; it is pure: no Phaser, no page, no clock', html.split('src/startout.js').length === 2 && ['src/campfleetq.js', 'src/campflight.js', 'src/campcockpit.js', 'src/campaign.js'].every(f => html.indexOf(f) > 0 && html.indexOf(f) < html.indexOf('src/startout.js')) && !/Phaser|document\.|window\.|Date\.now|performance\.|Math\.random|setTimeout/.test(code));
  check('30 the table\'s row says whose words it is and how to turn it off', /startout: true,\s+\/\/ NO LAUNCH AT A MISSION'S START \(Troy, 23 Dec 2026[^\n]*\?startout=0/.test(rd('src/campaign.js')));
}
console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
