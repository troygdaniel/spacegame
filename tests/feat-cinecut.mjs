// smoke: Comic cuts between screens (src/feat_cinecut.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-cinecut.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ cinecut: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.cinecut') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('cinecut') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.cinecut')") === 'Comic cuts between screens' && J("campTuneDefault('cinecut')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?cinecut=0' }"); const a = J("campFeatureOn('cinecut')"); g.run("location = { search: '?cinecut=1' }"); const b = J("campFeatureOn('cinecut')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.cinecut') === false);
// ---- the cut itself (src/cinecut.js) ----
const gs = nodeGame({ cinecut: 'table', cinema: 'table' }), S = e => JSON.parse(gs.run(`JSON.stringify(${e}) ?? 'null'`));
check('the cut is for the way into the flight from another screen, and for nothing else', S("[cineCutWants('WalkIn', 'Campaign', { level: 1 }), cineCutWants('CampHub', 'Campaign', {}), cineCutWants('Campaign', 'Campaign', {}), cineCutWants('WalkIn', 'Title', {}), cineCutWants('Campaign', 'CampHub', {}), cineCutWants('WalkIn', 'Campaign', { quick: true })]").join() === 'true,true,false,false,false,false');
check('the caption is the mission\'s number and name in the briefing card\'s own words; a flight with no mission has none', (() => {
  const w = S("cineCutWords({ level: 1, mission: 0 })"), want = S("uiText('camp.ui.mission', { n: campMissionNoAll(1, 0), of: campMissions(1).length, title: uiText('camp.m.1.1.title') }).toUpperCase()");
  return w === want && w.indexOf(S("uiText('camp.m.1.1.title')").toUpperCase()) > 0 && S("cineCutWords({ level: 'lab' })") === '' && S("cineCutWords({ level: 1, mission: 99 })") === '' && S("cineCutWords({ level: 1 })") === S("cineCutWords({ level: 1, mission: 0 })");
})());
check('the time is today\'s or less: the page is gone by 580 ms (280 down and 300 up) and the flight starts sooner than it did', (() => {
  const T = S('CINECUT.ms'); return T.total <= 580 && T.start <= 280 && S('cineCutPlan(CINECUT.ms.total).page') === false && S('cineCutPlan(CINECUT.ms.total - 1).page') === true && S('cineCutPlan(CINECUT.ms.start).starts') === true && S('cineCutPlan(CINECUT.ms.start - 1).starts') === false;
})());
check('it opens on the old picture whole, which shrinks into a panel on the left of the page', (() => {
  const a = S('cineCutPlan(0)'), b = S('cineCutPlan(CINECUT.ms.shrink)'), m = S('CINECUT.margin');
  return a.page === true && a.old.x === 0 && a.old.y === 0 && a.old.w === 1 && a.old.h === 1 && a.old.rot === 0 && a.old.wipe === 0 && a.next === null && a.cap === null
    && Math.abs(b.old.x - m) < 1e-9 && Math.abs(b.old.w - S('CINECUT.split')) < 1e-9 && b.old.h < 1 && b.old.rot < 0 && b.old.x + b.old.w < 0.5;
})());
check('the new picture is never shown before its scene has started; it comes in from the right, beside the old panel, then opens to the whole window', (() => {
  const T = S('CINECUT.ms'), a = S('cineCutPlan(CINECUT.ms.slide[0] - 1)'), b = S('cineCutPlan(CINECUT.ms.slide[1])'), c = S('cineCutPlan(CINECUT.ms.total - 0.001)'), o = S('cineCutPlan(CINECUT.ms.slide[1])').old;
  return T.slide[0] >= T.start && a.next === null && Math.abs(b.next.x - S('CINECUT.gap')) < 1e-9 && b.next.x >= o.x + o.w && b.next.w < 0.5 && b.next.lw === 1 && c.next.x < 0.001 && c.next.y < 0.001 && c.next.w > 0.999 && c.next.h > 0.999 && c.next.lw < 0.01 && S('cineCutPlan(CINECUT.ms.total)').next === null;
})());
check('the old panel is wiped and gone before the new one opens over it', (() => { const T = S('CINECUT.ms'); return T.oldOut[1] <= T.open[0] + 100 && S('cineCutPlan(CINECUT.ms.wipe[1]).old.wipe') > 1 && S('cineCutPlan(CINECUT.ms.oldOut[1]).old') === null && S('cineCutPlan((CINECUT.ms.oldOut[0] + CINECUT.ms.oldOut[1]) / 2).old.a') === 0.5; })());
check('the caption slams on, moves to the corner as the picture opens, stays, slides away, and the cut is over', (() => {
  const T = S('CINECUT.ms'), a = S('cineCutPlan(CINECUT.ms.cap)'), b = S('cineCutPlan(CINECUT.ms.cap + 30)'), c = S('cineCutPlan(CINECUT.ms.total + 200)'), d = S('cineCutPlan(CINECUT.ms.cap + CINECUT.ms.capHold + CINECUT.ms.capOut / 2)'), end = T.cap + T.capHold + T.capOut;
  return a.cap === null && b.cap.k > 1 && b.cap.x > 0.5 && c.cap.k === 1 && c.cap.x < 0.05 && c.cap.y < 0.1 && c.cap.gone === 0 && c.page === false && c.done === false && d.cap.gone > 0 && d.cap.gone < 1 && S(`cineCutPlan(${end})`).cap === null && S(`cineCutPlan(${end})`).done === true && end <= 2000;
})());
gs.run(`
  window.__scene = (key, o) => { const s = Object.assign({ leaving: false, fades: [], started: [], scene: { key, start(k, d) { s.started.push([k, d]); } }, cameras: { main: { fadeOut(ms) { s.fades.push(ms); }, once(ev, fn) { s.onFade = fn; } } } }, o || {}); return s; };
`);
check('in node (no page) go() is the dip it was: the scene leaves, fades 280 ms, and starts the next one when the fade is over', S("(() => { const s = __scene('WalkIn'); const took = cineCutGo(__scene('WalkIn'), 'Campaign', { level: 1, mission: 0 }); go(s, 'Campaign', { level: 1 }); const before = s.started.length; s.onFade(); return [took, s.leaving, s.fades.join(), before, s.started.length, s.started[0][0]]; })()").join() === 'false,true,280,0,1,Campaign');
gs.run(`
  window.__page = () => { // a page that can paint: a canvas that answers every call, a body that keeps what is on it, a game with its events and a canvas
    const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any }), ctx = () => new Proxy({ measureText: s => ({ width: String(s).length * 9 }), draws: 0 }, { get: (t, k) => (k === 'drawImage' ? (() => { t.draws++; }) : k in t ? t[k] : any), set: (t, k, v) => { t[k] = v; return true; } });
    const body = { kids: [], appendChild(e) { e.parentNode = body; body.kids.push(e); }, removeChild(e) { body.kids = body.kids.filter(x => x !== e); e.parentNode = null; } };
    const mk = () => { const c = ctx(); return { width: 0, height: 0, style: {}, parentNode: null, getContext: () => c, c }; };
    document = { createElement: () => mk(), body }; CINESTILL.ok = null;
    const ev = {}, fade = { isRunning: false, red: 0, green: 0, blue: 0, resets: 0, reset() { this.resets++; this.isRunning = false; } };
    const game = { canvas: Object.assign(mk(), { width: 1280, height: 720, getBoundingClientRect: () => ({ left: 10, top: 20, width: 640, height: 360 }) }), events: { on(k, f) { (ev[k] = ev[k] || []).push(f); }, off(k, f) { ev[k] = (ev[k] || []).filter(x => x !== f); } }, scene: { getScene: () => ({ cameras: { main: { fadeEffect: fade } } }) } };
    const frame = ms => { (ev.step || []).slice().forEach(f => f(0, ms)); (ev.postrender || []).slice().forEach(f => f()); };
    return { body, game, ev, fade, frame, off() { document = undefined; CINESTILL.ok = null; if (CINECUT.st) cineCutEnd(CINECUT.st); } };
  };
`);
check('on a page: the scene leaves at once, the next starts once when the cut says (not before, and within the old 280 ms), the flight\'s own black rise is stopped once, and the cut takes itself away', (() => {
  const r = S(`(() => {
    const P = __page(), s = __scene('WalkIn', { game: P.game }), took = cineCutGo(s, 'Campaign', { level: 1, mission: 0 }), el = P.body.kids[0], out = { took, leaving: s.leaving, fades: s.fades.length, on: P.body.kids.length, through: el && el.style.pointerEvents, fixed: el && el.style.position };
    P.frame(16.7); out.first = [s.started.length, CINECUT.st.q]; out.box = [el.style.left, el.style.top, el.style.width, el.style.height].join();   // the first frame keeps the old picture: the clock starts there
    let n = 0; while (!s.started.length && n < 40) { P.frame(16.7); n++; } out.startedAt = CINECUT.st.q; out.frames = n; P.fade.isRunning = true;
    P.frame(16.7); P.frame(16.7); out.resets = P.fade.resets; P.fade.isRunning = true; P.frame(16.7); out.resets2 = P.fade.resets;
    const q0 = CINECUT.st.q; P.frame(900); out.longFrame = CINECUT.st.q - q0;   // one long frame (the flight being made) counts as one step
    let m = 0; while (CINECUT.st && m < 400) { P.frame(16.7); m++; } out.over = CINECUT.st === null; out.left = P.body.kids.length; out.starts = s.started.length; out.listeners = (P.ev.step || []).length + (P.ev.postrender || []).length; out.size = [el.width, el.height].join();
    P.off(); return out; })()`);
  const ok = r.took === true && r.leaving === true && r.fades === 0 && r.on === 1 && r.through === 'none' && r.fixed === 'fixed' && r.box === '10px,20px,640px,360px' && r.first.join() === '0,0' && r.startedAt >= S('CINECUT.ms.start') && r.startedAt < 280
    && r.resets === 1 && r.resets2 === 1 && r.longFrame === S('CINECUT.ms.step') && r.over === true && r.left === 0 && r.starts === 1 && r.listeners === 0 && r.size === '1280,720';
  if (!ok) console.log('    ' + JSON.stringify(r) + ' ' + gs.errors.join(' | ')); return ok;
})());
check('a warp\'s white flash is left as it is; a cut that is ended early still starts the flight; a second cut ends the first', (() => {
  const r = S(`(() => {
    const P = __page(), s = __scene('WalkIn', { game: P.game }); P.fade.red = 255; P.fade.green = 255; P.fade.blue = 255; cineCutGo(s, 'Campaign', { level: 1, mission: 0 });
    for (let i = 0; i < 12; i++) P.frame(16.7); P.fade.isRunning = true; P.frame(16.7); const white = P.fade.resets; cineCutEnd(CINECUT.st);
    const s2 = __scene('CampHub', { game: P.game }); cineCutGo(s2, 'Campaign', { level: 1, mission: 0 }); const st = CINECUT.st; cineCutEnd(st); const early = s2.started.length;
    const s3 = __scene('WalkIn', { game: P.game }), s4 = __scene('WalkIn', { game: P.game }); cineCutGo(s3, 'Campaign', {}); cineCutGo(s4, 'Campaign', {}); const two = [s3.started.length, P.body.kids.length].join();
    P.off(); return { white, early, two, end: s4.started.length }; })()`);
  return r.white === 0 && r.early === 1 && r.two === '1,1' && r.end === 1;
})());
check('with the switch off, with no motion wanted, or from the flight itself, the hook answers false and go() fades as ever', (() => {
  const r = S(`(() => {
    const P = __page(), a = __scene('Campaign', { game: P.game }), b = __scene('WalkIn', { game: P.game }), c = __scene('WalkIn', { game: P.game });
    const fromFlight = cineCutGo(a, 'Campaign', {}); location = { search: '?cinecut=0' }; go(b, 'Campaign', {}); location = { search: '' };
    const was = matchMedia; matchMedia = () => ({ matches: true }); const still = cineCutGo(c, 'Campaign', {}); matchMedia = was;
    const out = { fromFlight, off: [b.leaving, b.fades.join(), P.body.kids.length].join(), still, cLeaving: c.leaving }; P.off(); return out; })()`);
  return r.fromFlight === false && r.off === 'true,280,0' && r.still === false && r.cLeaving === false;
})());
check('drawn on a context: the page with both panels mid-cut, only the caption once the flight is whole', (() => {
  const r = S(`(() => { const calls = [], any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any }), c = new Proxy({ measureText: s => ({ width: String(s).length * 9 }) }, { get: (t, k) => (k in t ? t[k] : (...a) => { calls.push(k === 'fillText' ? 'text:' + a[0] : k === 'drawImage' ? 'img:' + a[0] : String(k)); return any; }), set: () => true });
    cineCutDraw(c, 1280, 720, cineCutPlan(300), 'A', 'B', 'MISSION 1: X'); const mid = calls.filter(x => /^(img|text)/.test(x)).join(); calls.length = 0;
    cineCutDraw(c, 1280, 720, cineCutPlan(900), 'A', 'B', 'MISSION 1: X'); const late = calls.filter(x => /^(img|text|fillRect)/.test(x)).join(); return [mid, late]; })()`);
  return r[0] === 'img:A,img:B,text:MISSION 1: X' && r[1] === 'fillRect,fillRect,text:MISSION 1: X';
})());
check('nothing was said on the error console (the cut\'s game)', gs.errors.length === 0, gs.errors.join(' | '));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
