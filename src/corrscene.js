// ---------- THE CORRIDOR SCENES: THE RULES (card space-game-corridor-scenes-every-mission; Troy, 12 Dec 2026: "the intro, that scene... lets do that for every mission change. that is, if i have progressed.. have scripts for the next scene that reflect it. also, i think to keep things fresh.. create multiple versions, variations.. so that we're always learning about the characters. the locations of the characters.. who is talking to who.. etc.. can change in the corridor"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// After a mission is won and the next one is chosen in the ready room, a short scene plays in the opening's corridor on the way to the briefing: a few of the crew, standing where this version puts them, say five to eight lines. Each mission
// change has several versions (src/corrscripts.js: Troy's file to edit); a version not seen yet comes first, and when all are seen they come round again, the one seen longest ago first. This file is PURE (no Phaser, no canvas): the settings,
// the switch, what has been seen (kept in the browser beside the save), the picker, the hook into the walk (src/walkin.js walkNew asks corridorSteps in one line), the check that a script is well formed, and the scene's clock: the camera
// coming in, who stands where and faces whom at each line, who walks, the way out. The picture is src/corrscenedraw.js, which drives the OPENING's own painter and talk box with this data; the opening itself is not changed.
// THE SETTINGS ORCH MAY FLIP (each is one word here):
//   CORRIDOR.when     'after-room' (Troy, 12 Dec: after the ready room, on the way to the briefing) | 'before-room' (on the way back in after the win, before the ready room) | 'both'
//   CORRIDOR.repeat   'rotate' (all seen: they come round again) | 'unseen' (all seen: the change is quiet from then on)
//   CORRIDOR.advance  'key' (12 Dec evening: a line stays up until Enter, Space or Right; a one-word line was up about 1.4 s) | 'auto' (the lines come by themselves, as the opening's do). The address ?corrauto=1 is 'auto', ?corrauto=0 is 'key'.
//   CAMP.flags.corridor (src/campaign.js)  the switch: true on, false off. The address wins: ?corridor=0 off, ?corridor=1 on.
// THE PREVIEW: ?corridorscene=1.1-a plays that version first thing when the Campaign door is taken, then the briefing: no mission flown, nothing remembered. It works with the switch off.
//   corridorOn()                 the address, then the table's switch
//   corrScene(id)                a scene of the scripts by its id, or null
//   corrFor(after, before)       the scenes of one mission change whose switches are on, in the file's order
//   corrSeen() / corrMark(after, id) / corrForget()   what has been seen: { '1.1': ['a', 'c'] }, the oldest first
//   corrHanded(what)             a scene's hand-over (its `gives`) has been said in person: a later mission may not say it again (src/m2story.js)
//   corrPick(scenes, seen)       PURE: the version to play: the first not seen; all seen: the one seen longest ago ('rotate') or null ('unseen')
//   corrDue(ctx)                 the scene a won walk should play now, or null (ctx: the walk's; ctx.camp is the battle that was won, ctx.level and ctx.mission the mission that is next)
//   corridorSteps(ev, steps, ctx)   the walk's scenes with the corridor's step put in where CORRIDOR.when says (walkNew's one line); the same array back when nothing is due
//   corrCheck(scene)             PURE: what is wrong with a script, as a list of plain sentences ([] = well formed)
//   corrNew(scene) / corrTick(st, dtMs, T) / corrKey(st, code, T)   the scene's clock and keys (T: the talk box, OPENTALK); corrWhere(st, who) -> { x, y } on the frame
//   corrHead(st, who) / corrHeads(st) / corrKeep(st) / corrSpeaker(st)   for the speech bubble (src/talkbubble.js): a speaker's real head, everyone's heads, what a bubble stays off, who in the picture speaks now
const CORRIDOR = {
  addr: 'corridor',                       // the switch's name in the address and in CAMP.flags
  previewAddr: 'corridorscene',           // ?corridorscene=<scene id>
  when: 'after-room',                     // WHEN IT PLAYS (see above). Troy's answer of 12 Dec
  advance: 'key',                         // HOW A LINE GOES ON: 'key' (it waits for Enter, Space or Right; the tail follows one who walks) | 'auto' (by itself after its time to be read, as the opening). ?corrauto=1 is 'auto'
  autoAddr: 'corrauto',
  repeat: 'rotate',                       // what happens once every version of a change has been seen
  handed: 'seen',                         // when a later mission may take a scene's hand-over as said (a scene's `gives`): 'seen' (only once that scene has been shown in this browser) | 'on' (whenever the switch is on)
  step: 'corridor',                       // the walk scene's id
  roomExit: 'fade', roomFadeMs: 320,      // HOW THE READY ROOM IS LEFT WHEN A SCENE FOLLOWS IT (the polish walk, 12 Dec night): 'fade' (the room goes to the dark the scene comes out of, over roomFadeMs) | 'push' (the camera walks through the briefing door first, as it does with no scene: seen in the browser, it went into the briefing room, was cut back out to the corridor for the scene, and cut to the briefing again)
  store: 'longhaul.campaign.corridor',    // the browser's memory of what has been seen (beside the save, not in it: starting the campaign over keeps it, so a new run shows a new version)
  words: 14, beats: [5, 8],               // a line's longest, in words; how many lines a version has
  frame: { x0: 40, x1: 1240, gap: 110 },  // where a person may stand across the 1280 frame, and how far apart two must be
  places: { airlock: -260, window: 320, stores: 845, doorway: 1100, lockers: 1760 }, // where the camera stops: the strip's x of the frame's left edge (src/openart.js OPENART.INT: the airlock, the corridor's window, the stores door, the ready room's frame, the ready room)
  commAt: 'lockers',                      // the one place with the comm screen
  cast: ['hale', 'noor', 'pim', 'arjun', 'vance', 'sato', 'blake', 'president'], // who can be drawn (src/crewlook.js) and named (src/avatarbox.js)
  regulars: ['hale', 'noor', 'pim'],      // the three of the opening: everyone else gets a small name plate over the head
  poses: ['stand', 'hip', 'point', 'pad'],
  cam: { lead: 380, inMs: 2600, hurryMs: 300, fade: 450, outMs: 600, skipMs: 200, drift: 200, lift: 46 }, // the camera comes in from `lead` px short of its place over inMs (Enter: hurryMs), out of the dark over `fade`; the way out: outMs into the dark (Esc: skipMs) while it drifts on toward the briefing door; lift: the picture is raised so the feet clear the talk box (the opening's own)
  walk: { speed: 230, bob: 3, rate: 9 },  // a walk: px a second across the frame, and the small rise and fall of a step
  back: { k: 0.9, dy: -18 },              // one who stands back against the wall: this much smaller, the feet this much higher
  light: ['#48cfc6', '#ffb050', '#e6e6dc'], // the light on someone the opening has no light for (a rim each side, the place's colour)
  memo: { s: null, v: null, p: null, a: null }
};
// ---- the switch and the preview ----
function corrAddr() { // what the address says, read once per address: { v: true | false | null, p: the preview's id or '' }
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CORRIDOR.memo;
    if (M.s === s) return M;
    let v = null, p = '', a = null;
    s.replace(/^[?#]/, '').split('&').forEach(q => { const eq = q.indexOf('='), k = (eq < 0 ? q : q.slice(0, eq)).trim().toLowerCase(), val = eq < 0 ? '' : q.slice(eq + 1); if (k === CORRIDOR.addr) v = typeof addrSwitch === 'function' ? addrSwitch(val) : null; if (k === CORRIDOR.autoAddr) a = typeof addrSwitch === 'function' ? addrSwitch(val) : null; if (k === CORRIDOR.previewAddr) { try { p = decodeURIComponent(val).trim().toLowerCase(); } catch (e) { p = ''; } } });
    M.s = s; M.v = v; M.p = p; M.a = a; return M;
  } catch (e) { return { v: null, p: '', a: null }; }
}
function corrAdvance() { const a = corrAddr().a; if (a === true) return 'auto'; if (a === false) return 'key'; return CORRIDOR.advance === 'auto' ? 'auto' : 'key'; } // the address, then the setting
const corrHint = () => (typeof uiText === 'function' ? String(uiText(corrAdvance() === 'key' ? 'open.hint.keys' : (typeof rvtalkHint === 'function' ? rvtalkHint('open.hint') : 'open.hint'))) : ''); // the one hint line: in 'key' it says the line waits and names the three keys
function corridorOn() { const a = corrAddr().v; if (a !== null && a !== undefined) return a; return typeof campFlag === 'function' && !!campFlag(CORRIDOR.addr); }
function corrPreview() { const id = corrAddr().p; return id ? corrScene(id) : null; } // the scene the address asks for, or null
// ---- the scripts ----
const corrScenes = () => { const L = typeof CORRIDOR_SCRIPTS === 'object' && CORRIDOR_SCRIPTS && Array.isArray(CORRIDOR_SCRIPTS.scenes) ? CORRIDOR_SCRIPTS.scenes : []; return typeof m2refuseCorr === 'function' ? m2refuseCorr(L) : L; };   // (HALE SAYS NO TO VANCE'S SHIP, src/m2refuse.js: the hand-over scene's two lines; off, the file's own)
const corrScene = id => corrScenes().find(s => s && String(s.id).toLowerCase() === String(id).toLowerCase()) || null;
const corrVersion = s => String(s.id).slice(String(s.after).length + 1); // '1.1-a' -> 'a'
const corrNeedsOk = s => (s.needs || []).every(f => typeof campFlag === 'function' && !!campFlag(f)) && !(typeof m12leanCorr === 'function' && m12leanCorr(s));
function corrFor(after, before) { return corrScenes().filter(s => s && s.after === after && (before == null || s.before === before) && corrNeedsOk(s) && !corrCheck(s).length && (typeof storyfixCorrOk !== 'function' || storyfixCorrOk(s))); } // (a script that is not well formed is not played: never a broken scene; THE STORY FIXES, src/storyfix.js: a version that no longer fits the story is not played)
// ---- what has been seen ----
function corrSeen() {
  const out = {};
  try { const raw = JSON.parse(localStorage.getItem(CORRIDOR.store) || 'null'); if (raw && typeof raw === 'object') Object.keys(raw).slice(0, 99).forEach(k => { if (/^[1-9]\.[1-9]$/.test(k) && Array.isArray(raw[k])) out[k] = raw[k].filter((v, i, a) => typeof v === 'string' && /^[a-z0-9]{1,8}$/.test(v) && a.indexOf(v) === i).slice(0, 40); }); } catch (e) { /* storage is optional: with none, nothing is remembered */ }
  return out;
}
function corrMark(after, id) { // this version has been shown: it goes to the end of the change's list
  const S = corrSeen(), v = String(id), list = (S[after] || []).filter(x => x !== v); list.push(v); S[after] = list;
  try { localStorage.setItem(CORRIDOR.store, JSON.stringify(S)); } catch (e) { /* storage is optional */ }
  return S;
}
function corrForget() { try { localStorage.removeItem(CORRIDOR.store); } catch (e) { /* storage is optional */ } }
// a thing a scene hands over in person (a scene's `gives`, e.g. 'm2ship': Vance's ship, src/m2story.js m2storyTable) has been handed: the switch is on and, unless CORRIDOR.handed is 'on', that scene has been shown
function corrHanded(what) {
  if (!corridorOn()) return false;
  const seen = CORRIDOR.handed === 'on' ? null : corrSeen();
  return corrScenes().some(s => s && s.gives === what && corrNeedsOk(s) && !corrCheck(s).length && (!seen || (seen[s.after] || []).indexOf(corrVersion(s)) >= 0));
}
// ---- the picker: from what is saved, never from a dice ----
function corrPick(scenes, seen, opts) { // seen: the change's list, oldest first; opts.not: versions already shown in this walk ('both')
  const not = (opts && opts.not) || [], list = (scenes || []).filter(s => not.indexOf(corrVersion(s)) < 0), was = Array.isArray(seen) ? seen : [];
  const fresh = list.find(s => was.indexOf(corrVersion(s)) < 0); if (fresh) return fresh;
  if (CORRIDOR.repeat !== 'rotate' || !list.length) return null;
  return list.slice().sort((a, b) => was.lastIndexOf(corrVersion(a)) - was.lastIndexOf(corrVersion(b)))[0]; // the one seen longest ago
}
// ---- the hook ----
// the mission change a won walk stands at: after = the mission that was won (ctx.camp, the battle), before = the mission that is next; null unless the next one is the one right behind the win AND the front of the player's progress
// (a mission flown again from the Missions page when the player is further on is no change: the story has moved past it)
function corrChange(ctx) {
  const C = ctx && ctx.camp; if (!C || !Number.isInteger(C.level) || !Number.isInteger(C.mission) || ctx.replay === true || typeof campResultKey !== 'function') return null;
  const after = campResultKey(C.level, C.mission), before = campResultKey(ctx.level | 0, ctx.mission | 0);
  const P = ctx.P || (typeof campProgressLoad === 'function' ? campProgressLoad() : null), nx = P && typeof campHubNext === 'function' ? campHubNext(P) : null;
  if (!nx || campResultKey(nx.level, nx.i) !== before) return null;                                         // the mission to brief is not the next one of the save (a replay picked in the room)
  const ms = typeof campMissions === 'function' ? campMissions(C.level).length : 0;
  const follows = (ctx.level | 0) === C.level ? (ctx.mission | 0) === C.mission + 1 : (ctx.level | 0) === C.level + 1 && (ctx.mission | 0) === 0 && C.mission === ms - 1;
  return follows ? { after, before } : null;
}
function corrDue(ctx, opts) {
  if (!corridorOn()) return null;
  const ch = corrChange(ctx); if (!ch) return null;
  return corrPick(corrFor(ch.after, ch.before), corrSeen()[ch.after], opts);
}
// walkNew's one line: the corridor's step goes in where CORRIDOR.when says, only when a scene is due. The opening (the 'start' walk) is never touched, but for the preview's address.
function corrRoomExit(next) { return next === CORRIDOR.step && CORRIDOR.roomExit === 'fade'; } // the ready room asks (src/readyroomlook.js rrlTick): `next` is the walk's scene after it
function corridorSteps(ev, steps, ctx) {
  try {
    if (typeof storyjoinWalk === 'function') { const sj = storyjoinWalk(ev, steps, ctx); if (sj) return sj; } // the story joined past Mission 3: from one mission to the next, and its end (src/storyjoin.js)
    if (typeof m5storyWalk === 'function') { const m5 = m5storyWalk(ev, steps, ctx); if (m5) return m5; } // Mission 5's (src/m5story.js)
    if (typeof m4storyWalk === 'function') { const m4 = m4storyWalk(ev, steps, ctx); if (m4) return m4; } // Mission 4's (src/m4story.js)
    if (typeof m3storyWalk === 'function') { const m3 = m3storyWalk(ev, steps, ctx); if (m3) return m3; } // Mission 3's own talks (src/m3story.js)
    const id = CORRIDOR.step, put = (arr, before) => { const i = arr.indexOf(before); if (i >= 0) arr.splice(i, 0, id); return arr; };
    if (ev === 'start') { const pv = corrPreview(); if (!pv) return steps; ctx.corrPreview = pv.id; return [id, 'briefing', 'launch']; } // the preview: the scene at once, then the briefing as after any scene
    if (ev !== 'won' || !corrDue(ctx)) return steps;
    const out = steps.slice(), W = CORRIDOR.when;
    if (W === 'before-room' || W === 'both') put(out, 'readyroom');
    if (W === 'after-room' || W === 'both') put(out, 'briefing');
    return out;
  } catch (e) { return steps; } // (the walk never stops on a broken piece)
}
// the scene a walk's corridor step plays as it begins (asked again here: the ready room may have picked another mission since walkNew), and it is remembered; null: the step passes at once
function corrBegin(w) {
  const ctx = (w && w.ctx) || {};
  if (typeof storyjoinTalk === 'function') { const sj = storyjoinTalk(w); if (sj !== undefined) return sj; }
  if (typeof m5storyTalk === 'function') { const m5 = m5storyTalk(w); if (m5 !== undefined) return m5; }
  if (typeof m4storyTalk === 'function') { const m4 = m4storyTalk(w); if (m4 !== undefined) return m4; }
  if (typeof m3storyTalk === 'function') { const m3 = m3storyTalk(w); if (m3 !== undefined) return m3; }
  if (ctx.corrPreview) { const s = corrScene(ctx.corrPreview); ctx.corrPreview = null; return s && !corrCheck(s).length ? s : null; } // (once: the preview is not remembered)
  if (!w || w.event !== 'won') return null;
  const shown = w.corrShown || (w.corrShown = []), s = corrDue(ctx, { not: shown }); if (!s) return null;
  shown.push(corrVersion(s)); corrMark(s.after, corrVersion(s)); return s;
}
// ---- a script, checked ----
const corrWords = t => String(t).trim().split(/\s+/).filter(Boolean).length;
function corrCheck(s) {
  const bad = [], K = CORRIDOR, F = K.frame;
  if (!s || typeof s !== 'object') return ['not a scene'];
  if (!/^[1-9]\.[1-9]$/.test(String(s.after)) || !/^[1-9]\.[1-9]$/.test(String(s.before))) bad.push('after and before are missions like 1.1');
  if (!new RegExp('^' + String(s.after).replace('.', '\\.') + '-[a-z0-9]{1,8}$').test(String(s.id))) bad.push('the id is the mission won, a dash and a short version name');
  if (!Object.prototype.hasOwnProperty.call(K.places, s.place)) bad.push('the place is not one of the corridor\'s');
  if (s.comm && s.place !== K.commAt) bad.push('the comm screen is only at ' + K.commAt);
  const cast = Array.isArray(s.cast) ? s.cast : [], ids = cast.map(c => c && c.who), on = cast.filter(c => c && !c.off);
  if (cast.length < 2) bad.push('at least two people');
  cast.forEach(c => {
    if (!c || K.cast.indexOf(c.who) < 0) { bad.push('someone in the cast is not a known person'); return; }
    if (ids.indexOf(c.who) !== ids.lastIndexOf(c.who)) bad.push(c.who + ' is in the cast twice');
    if (!Number.isFinite(c.x)) bad.push(c.who + ' has no place');
    else if (c.off ? c.x >= 0 && c.x <= 1280 : c.x < F.x0 || c.x > F.x1) bad.push(c.who + (c.off ? ' waits inside the picture' : ' stands outside the corridor\'s frame'));
    if (['left', 'right'].indexOf(c.face) < 0) bad.push(c.who + ' faces neither left nor right');
    if (c.pose != null && K.poses.indexOf(c.pose) < 0) bad.push(c.who + ' has a pose nobody drew');
  });
  on.forEach((a, i) => on.slice(i + 1).forEach(b => { if (Math.abs(a.x - b.x) < F.gap) bad.push(a.who + ' and ' + b.who + ' stand on one spot'); }));
  const beats = Array.isArray(s.beats) ? s.beats : [], at = {}; cast.forEach(c => { if (c) at[c.who] = { x: c.x, on: !c.off }; });
  if (beats.length < K.beats[0] || beats.length > K.beats[1]) bad.push('a version has ' + K.beats[0] + ' to ' + K.beats[1] + ' lines');
  beats.forEach((b, i) => {
    const n = 'line ' + (i + 1);
    if (!b || typeof b.text !== 'string' || !b.text.trim()) { bad.push(n + ' has no words'); return; }
    if (corrWords(b.text) > K.words) bad.push(n + ' is over ' + K.words + ' words');
    if (/[{}\n]/.test(b.text)) bad.push(n + ' has a brace or a line break');
    const a = b.act, wasOn = !!(at[b.who] && at[b.who].on); // (one who walks in or out as they speak is heard: in the picture before the line's action or after it)
    if (a) {
      if (!at[a.who]) bad.push(n + ' moves someone who is not in the cast');
      else if (a.do === 'walk') { if (!Number.isFinite(a.to)) bad.push(n + ' walks nowhere'); else { const off = a.to < 0 || a.to > 1280; if (!off && (a.to < F.x0 || a.to > F.x1)) bad.push(n + ' walks to the frame\'s edge'); at[a.who] = { x: a.to, on: !off }; if (!off) Object.keys(at).forEach(o => { if (o !== a.who && at[o].on && Math.abs(at[o].x - a.to) < F.gap) bad.push(n + ' walks ' + a.who + ' onto ' + o + '\'s spot'); }); } }
      else if (a.do === 'turn') { if (['left', 'right'].indexOf(a.to) < 0 && !at[a.to]) bad.push(n + ' turns to nobody'); }
      else bad.push(n + ' has an action nobody built');
    }
    const comm = b.who === 'arjun' && s.comm && !at.arjun; // the one voice with no body: Arjun on the comm screen
    if (!comm && !at[b.who]) bad.push(n + ' is said by someone who is not in the cast');
    else if (!comm && !at[b.who].on && !wasOn) bad.push(n + ' is said by someone out of the picture');
    if (b.to != null && !at[b.to]) bad.push(n + ' is said to someone who is not in the cast');
  });
  return bad;
}
// ---- the scene's clock ----
const corrEase = p => { p = Math.max(0, Math.min(1, +p || 0)); return p * p * p * (p * (p * 6 - 15) + 10); };
function corrNew(scene) { // the state at the scene's first frame: the camera short of its place, in the dark; everyone where the script starts them
  const K = CORRIDOR, R = scene.room && typeof scene.room === 'object' ? scene.room : null, at = R ? R.at : K.places[scene.place]; // (a scene in a ROOM of its own, not on the strip: src/briefroom.js. Its camera does not come along the corridor out of the dark: it PULLS BACK, its push `d` going from 1 to R.d)
  return { scene, at, room: R, phase: 'in', t: 0, ot: 0, line: -1, over: false, hurry: false, skipped: false, commOn: false, dirty: true, dark: R ? 0 : 1, cam: R ? { x: at, z: 1, cx: R.cx, cy: R.cy, oy: 0, d: 1 } : { x: at - K.cam.lead, z: 1, cx: 640, cy: 360, oy: K.cam.lift, d: 0 },
    cast: scene.cast.map(c => ({ who: c.who, x: c.x, tx: c.x, face: c.face, pose: c.pose || 'stand', back: !!c.back, moving: false, step: 0 })),
    lines: scene.beats.map((b, i) => ({ who: b.who, key: b.key || scene.id + '.' + (i + 1), text: b.text })) }; // (a line may bring its own key: one that is said elsewhere under that key)
}
const corrMember = (st, who) => st.cast.find(c => c.who === who) || null;
function corrFace(st, who, toward) { // who turns to face a side or a person
  const m = corrMember(st, who); if (!m) return;
  const o = toward === 'left' || toward === 'right' ? null : corrMember(st, toward), f = o ? (o.x === m.x ? m.face : o.x > m.x ? 'right' : 'left') : toward;
  if ((f === 'left' || f === 'right') && f !== m.face) { m.face = f; st.dirty = true; }
}
function corrBeat(st, i) { // line i begins: its action, and the speaker and the one spoken to turn to each other
  const b = st.scene.beats[i]; if (!b) return; st.line = i;
  const a = b.act, m = a ? corrMember(st, a.who) : null;
  if (b.eyes) st.cast.forEach(c => { if (c.who !== b.eyes) corrFace(st, c.who, b.eyes); }); // everyone turns to one of them
  if (m && a.do === 'walk') { m.tx = a.to; if (m.tx !== m.x) { m.face = m.tx > m.x ? 'right' : 'left'; m.moving = true; st.dirty = true; } }
  if (m && a.do === 'turn') corrFace(st, a.who, a.to);
  if (b.to != null) { if (!(m && a.do === 'walk' && a.who === b.who)) corrFace(st, b.who, b.to); corrFace(st, b.to, b.who); } // (one who walks as they speak looks where they go)
  if (b.who === 'arjun' && st.scene.comm && !corrMember(st, 'arjun')) st.commOn = true; // the comm screen lights for him, as in the opening
}
function corrWalks(st, dt) { // everyone on the move goes on toward where they are going
  const K = CORRIDOR.walk;
  st.cast.forEach(m => { if (!m.moving) return; const d = m.tx - m.x, s = K.speed * dt / 1000; if (Math.abs(d) <= s) { m.x = m.tx; m.moving = false; m.step = 0; } else { m.x += Math.sign(d) * s; m.step += dt / 1000; } st.dirty = true; });
}
function corrOut(st, fast) { if (st.phase === 'out' || st.over) return; st.phase = 'out'; st.ot = 0; st.outMs = fast ? CORRIDOR.cam.skipMs : CORRIDOR.cam.outMs; st.outX = st.cam.x; st.dark0 = st.dark; }
// every frame, dt in ms. T: the talk box (OPENTALK: enter(h, { id, lines, at }), update(dt), done(), now(), key(code)); h: the walk's host (the box draws on it; a test's may be empty); vdt: optional, the dt the talk's clock may have (the voice's wait)
function corrTick(st, dt, T, h, vdt) {
  if (!st || st.over) return st;
  const K = CORRIDOR.cam; dt = Math.max(0, Math.min(100, +dt || 0)); st.t += dt;
  corrWalks(st, dt);
  if (st.phase === 'in') {
    const R = st.room, from = st.hurry ? st.hurryX : R ? 1 : st.at - K.lead, p = st.hurry ? (st.t - st.hurryAt) / (R ? R.hurryMs : K.hurryMs) : st.t / (R ? R.inMs : K.inMs); // (Enter: on from where the camera is, quicker, with no jump)
    if (R) { st.cam.d = from + (R.d - from) * corrEase(p); st.cam.oy = R.lift * Math.max(0, Math.min(1, (1 - st.cam.d) / (1 - R.d))); st.dark = 0; } // a room: the pull-back, and the picture is lifted as it comes (the feet clear the talk box at the end; nothing is lifted while the glass is the frame)
    else { st.cam.x = from + (st.at - from) * corrEase(p); st.dark = Math.max(0, 1 - st.t / K.fade); }
    if (p >= 1) { st.cam.x = st.at; if (R) { st.cam.d = R.d; st.cam.oy = R.lift; } st.dark = 0; st.phase = 'talk'; if (st.scene.play) { st.talkOk = true; return st; } let ok = false; if (T && typeof T.enter === 'function') { try { const key = corrAdvance() === 'key'; st.advance = key ? 'key' : 'auto'; T.enter(h || {}, Object.assign(key ? { id: st.scene.id, lines: st.lines, at: who => corrWhere(st, who), hold: true, follow: true, hint: corrHint() } : { id: st.scene.id, lines: st.lines, at: who => corrWhere(st, who) }, { head: who => corrHead(st, who), heads: () => corrHeads(st), keep: () => corrKeep(st) })); /* (head, heads, keep: for the speech bubble, src/talkbubble.js; the band does not read them) */ ok = true; } catch (e) { ok = false; } } st.talkOk = ok; if (!ok) corrOut(st); else corrBeat(st, 0); }
    return st;
  }
  if (st.phase === 'talk') {
    let done = true;
    if (st.scene.play) { try { done = !!st.scene.play(st, dt); } catch (e) { done = true; } if (done) corrOut(st); return st; } // a moment with no words
    try { T.update(typeof vdt === 'function' ? vdt(dt) : dt); done = !!T.done(); const n = !done && typeof T.now === 'function' ? T.now() : null; if (n && n.i !== st.line) corrBeat(st, n.i); } catch (e) { done = true; }
    if (done) corrOut(st);
    return st;
  }
  st.ot += dt; const k = Math.min(1, st.ot / st.outMs); st.dark = st.dark0 + (1 - st.dark0) * k; st.cam.x = st.outX + K.drift * corrEase(k) * (st.skipped || st.room ? 0 : 1); // the way out: into the dark, drifting on toward the briefing door
  if (k >= 1) st.over = true;
  return st;
}
// the keys: Esc skips the scene (the briefing is next); Enter, the keypad's Enter, Space or Right hurry the camera in, then are the talk's (the words all up, then the next line: with CORRIDOR.advance 'key' the only way on); Left is the talk's (a line back). Answers 'skip', 'hurry', 'talk' or ''
function corrKey(st, code, T) {
  if (!st || st.over) return '';
  if (typeof walkAllKey === 'function' ? walkAllKey(code) : code === 'Escape') { st.skipped = true; corrOut(st, true); if (st.phase === 'out') st.outMs = Math.min(st.outMs, CORRIDOR.cam.skipMs); return 'skip'; }
  if (st.phase === 'in') { if ((typeof walkSkipKey === 'function' && walkSkipKey(code)) || code === 'ArrowRight') { if (!st.hurry) { st.hurry = true; st.hurryAt = st.t; st.hurryX = st.room ? st.cam.d : st.cam.x; } return 'hurry'; } return ''; }
  if (st.phase === 'talk' && !st.scene.play && T && typeof T.key === 'function') { let used = false; try { used = !!T.key(code); } catch (e) { used = false; } if (used) { try { const n = !T.done() && typeof T.now === 'function' ? T.now() : null; if (n && n.i !== st.line) corrBeat(st, n.i); } catch (e) { /* the clock's next tick sorts it */ } return 'talk'; } }
  return '';
}
// where someone's head is on the frame now, for the talk box's tail (Arjun on the comm screen: the screen's middle); null when they are not in the picture
function corrWhere(st, who) {
  const A = typeof OPENART === 'object' ? OPENART : null, c = st.cam, m = corrMember(st, who);
  if (st.room) return m && typeof st.room.where === 'function' ? st.room.where(st, m) : null; // (a room says where its own people are on the frame)
  if (!m) { if (who === 'arjun' && st.scene.comm && A) { const I = A.INT; return { x: I.comm.x + I.comm.w / 2 - A.FW * c.x, y: I.comm.y + I.comm.h / 2 - c.oy }; } return null; }
  const x = st.at + m.x - c.x; if (x < -40 || x > 1320) return null;
  const tall = A ? A.TALL : 312, feet = A ? A.FEET : 600, k = m.back ? CORRIDOR.back.k : 1;
  return { x, y: Math.max(feet + (m.back ? CORRIDOR.back.dy : 0) - tall * k * 0.9 - c.oy, 532) }; // (never far above the talk's box, as the opening's)
}
// ---- for the speech bubble (src/talkbubble.js): where the HEADS really are, and what the bubble must not cover ----
// a speaker's head on the frame now: { x, y, hw, top, sh } for one who stands in the picture (tbHead: the face, half the head's width, the crown, the shoulders); { panel: the comm screen's rectangle } for Arjun on the comm; null out of the picture
function corrHead(st, who) {
  const A = typeof OPENART === 'object' ? OPENART : null, c = st.cam, m = corrMember(st, who);
  if (st.room) return m && typeof st.room.head === 'function' ? st.room.head(st, m) : null;
  if (!m) { if (who === 'arjun' && st.scene.comm && A) { const I = A.INT; return { panel: { x: I.comm.x - A.FW * c.x, y: I.comm.y - c.oy, w: I.comm.w, h: I.comm.h } }; } return null; }
  const x = st.at + m.x - c.x; if (x < -40 || x > 1320 || typeof tbHead !== 'function') return null;
  const tall = A ? A.TALL : 312, feet = A ? A.FEET : 600, k = m.back ? CORRIDOR.back.k : 1;
  return tbHead(x, feet + (m.back ? CORRIDOR.back.dy : 0) - c.oy, tbTall(who, tall * k));
}
const corrHeads = st => st.cast.map(m => corrHead(st, m.who)).filter(h => h && !h.panel); // everyone standing in the picture
function corrKeep(st) { // what a bubble stays off: a room's own list; in the corridor the comm screen once it is lit (where it is: the lockers) and Pim's poster (src/openhook.js) when they are in the picture
  if (st.room) return typeof st.room.keep === 'function' ? st.room.keep(st) : [];
  const A = typeof OPENART === 'object' ? OPENART : null, c = st.cam, out = []; if (!A) return out;
  const wall = r => ({ x: r.x - A.FW * c.x, y: r.y - c.oy, w: r.w, h: r.h }), seen = r => r.x < 1280 && r.x + r.w > 0;
  if (st.scene.comm && st.commOn) { const r = wall(A.INT.comm); if (seen(r)) out.push(r); } // (the comm screen once it is lit: dark, it is a blank wall)
  try { if (typeof openHookPosterRect === 'function' && typeof openHookOn === 'function' && openHookOn()) { const r = wall(openHookPosterRect()); if (seen(r)) out.push({ x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 }); } } catch (e) { /* no poster */ }
  if (typeof A.signRects === 'function') { const r = wall(A.signRects().ring); if (seen(r)) out.push({ x: r.x - 4, y: r.y - 4, w: r.w + 8, h: r.h + 8 }); } // the READY ROOM plate on the wall (src/openart.js OPENART.signs; night 13 Dec, a watch-through: at the stores Hale's bubble lay over it)
  return out;
}
const corrSpeaker = st => { const l = st && st.phase === 'talk' ? st.lines[st.line] : null; return l && corrMember(st, l.who) ? l.who : null; }; // the one in the picture who speaks now (null: nobody, or a voice on the comm)
// ---- the recordings: Troy's, when he has approved the words (CORRIDOR_SCRIPTS.record) ----
function corrVoiceLines() { // the lines for the voice pack's list, each named by its words and its speaker's voice, as the opening's are; [] while the scripts are drafts
  const out = []; if (typeof CORRIDOR_SCRIPTS !== 'object' || CORRIDOR_SCRIPTS.record !== true) return out;
  corrScenes().forEach(s => (s.beats || []).forEach((b, i) => { const c = typeof OPENTALK_ELEVEN === 'object' ? OPENTALK_ELEVEN[b.who] : null, v = typeof OPENTALK_VOICE === 'object' ? OPENTALK_VOICE[b.who] : null; if (c && v && typeof b.text === 'string' && b.text) out.push({ key: s.id + '.' + (i + 1), text: b.text, voice: v, eleven: { id: c.id, model: c.model, say: '' } }); }));
  return out;
}
if (typeof voicePackSource === 'function') voicePackSource({ id: 'corridor.talk', voice: 'cast', lines: corrVoiceLines });
