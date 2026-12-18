// ---------- HALE SAYS NO TO VANCE'S SHIP (Troy, 17 Dec 2026: "maybe hale should refused vances ship at first. limit himself, his skill? too much a reminder of what he lost during the war?" and "yes, when the president is ambushed.. its in the hanger waiting for him"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// After Mission 1, in the corridor, Vance offers Hale his fighter (the new model of what Hale flew at Ceres, beside Kyle) and Hale turns it down. It waits in his hangar. In Mission 2 he flies his OLD ship: the plain fighter of Mission 1, with its own
// numbers and its guns only (no Z volley, no six-lock, the plain picture). When the President is ambushed the wing goes aboard for the slip, and in the hangar Arjun says one line; Hale stops at the old ship, then walks past it. He comes out of the
// cruiser in Vance's ship and flies it from the swoop on (the escort's picture, CAMP.hale's handling, the Z volley), and Pim's "Show us the six, old man." and "Okay. That was rude." are said there, at the six-lock's first use.
// *** EVERY NEW LINE HERE IS AN ORCH DRAFT FOR TROY TO EDIT. THIS IS THE ONE TABLE TO EDIT (M2REFUSE below): the words are in the code, as all of the story's are (the story is private): no content key, and a line with no recording is text only. ***
// No old line that has a recording was reworded or deleted: the old scenes are untouched in src/m2story.js and src/corrscripts.js and play exactly as before with the switch off. On, this file gives the story its table and the corridor its script.
// ONE SWITCH: CAMP.flags.m2refuse (on), the address ?m2refuse=0. It only matters while the Envoy stands where 1.2 stood (m2storyOn()).
//   m2refuseOn()                the address, then the table's switch, and the Envoy's own
//   m2refuseCorr(scenes)        the corridor's scripts with the hand-over scene's two lines replaced (src/corrscene.js corrScenes asks)
//   m2refuseTable(T)            Mission 2's scene table with the change (src/m2story.js m2storyTable asks, after the story fixes)
//   m2refuseApply(C)            at campNew: this battle has the change (C.m1.refuse)          m2refuseOld(C)   is Hale in his OLD ship now (src/m1story.js m1storyHaleShip and src/camplockon.js campZvOn ask)
//   m2refuseAct(C)              the burn's act has just begun: the hangar beat is put in front of the line that spools the engines (src/m2story.js m2storyBurnBegin)
//   m2refuseStep(C, dt)         each tick of Mission 2: the hangar beat's clock (C.m2hangar), the moment he takes the ship, the first volley of the six
//   m2refuseJump(C, id, F, sec) a quick-loop beat past the swoop: the scene the swoop adds is behind it too
//   m2refuseStage(C)            PURE: the hangar picture now: { a (how much of it is up), x (where Hale stands across the 1280 frame), walk (is he walking), face } or null. The picture is src/m2refusedraw.js
const M2REFUSE = {
  addr: 'm2refuse',
  // THE CORRIDOR after Mission 1 (the scene '1.1-a' of src/corrscripts.js): the two lines that go, found by their words (their recordings and the script's own rows stay), and the two said in their place
  corr: { scene: '1.1-a', kind: 'Troy\'s: Vance offers Hale the ship, and Hale says no',
    out: ['You\'ll want her back in one piece.', 'I\'ll want her back flown, sir.'],
    lines: [{ who: 'hale', to: 'vance', text: 'I flew one of those once. I\'m done.' }, { who: 'vance', to: 'hale', text: 'She\'ll be in your hangar, sir.' }] },
  // AT CERES, the first scene of Mission 2. The talk of the new ship is not said (Hale is not in her). `said`: the refusal by radio, after Vance's two recorded lines of offer, ONLY when the corridor's scene has not been shown (so it is told once, never twice);
  // `open`: the two new lines; `keep`: the old lines of the scene that stay, found by their words
  ceres: {
    said: [{ who: 'Hale', text: 'I flew one of those once. I\'m done.', gap: 0.9 }, { who: 'Vance', text: 'She\'ll be in your hangar, sir.', gap: 0.6 }],
    open: [{ who: 'Pim', text: 'You\'re really flying that?', gap: 0.8 }, { who: 'Hale', text: 'It still flies.', gap: 0.7 }],
    keep: ['So we\'re looking after the miners now.', 'We were always looking after the miners.', 'You\'re not flying with us?', 'I stay with her. She moves when her friends are ready.'] },
  // THE SIX moves from the raid to the swoop: Pim's line leaves the raid's scene and is said after Vance's "About time." (which now means the ship too); his answer to the first volley is a scene of its own after the swoop's first
  six: { line: 'Show us the six, old man.', from: 'raid', to: 'swoop1', after: 'About time.' },
  rude: { id: 'rude', line: 'Okay. That was rude.', from: 'volley', when: { after: 'swoop1', test: 'six', secs: 1 }, wait: 16 },   // wait: seconds after the arrival it is said whatever happens (as the raid's was)
  // NOOR TEACHES THE LOCK (Troy, 17 Dec 2026: yes to one short line): said once, at the swoop, after Pim asks for the six: the first time he flies the new ship. {key} is the volley's own key as the HUD chip shows it (src/data_controls.js: the missile key, Z). Not said when he has already locked once
  teach: { who: 'Noor', text: 'New toys, Hale. Hold {key}, let it lock, then let go.', gap: 0.5, teach: true },
  // THE HANGAR BEAT, in the burn's act, after the wing has gone aboard and before the engines spool: the picture comes up (`in` seconds of silence), Arjun's line, then `walk` seconds in which Hale stands at the old ship (`hold`) and walks past it
  hangar: { line: { who: 'Arjun', text: 'You won\'t get there in that.' }, in: 0.9, walk: 2.6, hold: 0.7, fade: 0.4,
    hale: { from: 150, stop: 455, to: 1085, speed: 340 } },   // where he comes in, where he stops (at the old ship's wing), where he ends (at Vance's ship), px across the 1280 frame; px a second
  memo: { src: null, out: null }
};
function m2refuseOn() {
  if (typeof m2storyOn !== 'function' || !m2storyOn()) return false;
  try { const m = typeof location !== 'undefined' && location && /[?&]m2refuse=([^&#]*)/i.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(M2REFUSE.addr);
}
// ---- the corridor ----
function m2refuseCorr(scenes) {
  if (!Array.isArray(scenes) || !m2refuseOn()) return scenes;
  const K = M2REFUSE.corr, M = M2REFUSE.memo; if (M.src === scenes && M.out) return M.out;   // (the same objects every time it is asked: the picker and the scene compare them)
  const out = scenes.map(s => {
    if (!s || s.id !== K.scene || !Array.isArray(s.beats)) return s;
    const at = s.beats.findIndex(b => K.out.indexOf(b.text) >= 0); if (at < 0) return s;
    const beats = s.beats.filter(b => K.out.indexOf(b.text) < 0); beats.splice(at, 0, ...K.lines.map(l => Object.assign({}, l)));
    return Object.assign({}, s, { kind: K.kind, beats });
  });
  M.src = scenes; M.out = out; return out;
}
// ---- Mission 2's table ----
function m2refuseTable(T) {
  if (!T || !Array.isArray(T.scenes) || !m2refuseOn()) return T;
  const K = M2REFUSE, handed = typeof corrHanded === 'function' && corrHanded('m2ship'), copy = l => Object.assign({}, l);
  const from = (id, text) => { const s = T.scenes.find(x => x.id === id), l = s && s.lines.find(x => x.text === text); return l ? copy(l) : null; };
  const six = from(K.six.from, K.six.line) || { who: 'Pim', text: K.six.line, gap: 0.4 }, rude = from(K.rude.from, K.rude.line) || { who: 'Pim', text: K.rude.line };
  const scenes = [];
  T.scenes.forEach(s => {
    if (s.id === K.rude.from) return;                                                                                             // the raid has no volley to answer: guns only
    let o = s.when && s.when.after === K.rude.from ? Object.assign({}, s, { when: Object.assign({}, s.when, { after: K.six.from }) }) : s;   // (what waited for that answer waits for the raid's own scene)
    if (s.id === 'ceres') { const offer = handed ? [] : s.lines.filter(l => l.offer).concat(K.ceres.said.map(copy)); o = Object.assign({}, o, { lines: offer.concat(K.ceres.open.map(copy), s.lines.filter(l => K.ceres.keep.indexOf(l.text) >= 0)) }); }
    else if (s.id === K.six.from) o = Object.assign({}, o, { lines: s.lines.filter(l => l.text !== K.six.line) });
    else if (s.id === K.six.to) { const at = s.lines.findIndex(l => l.text === K.six.after), lines = s.lines.slice(); lines.splice(at + 1, 0, six, m2refuseTeach()); o = Object.assign({}, o, { lines }); }   // (not found: it opens the scene)
    scenes.push(o);
    if (s.id === K.six.to) scenes.push({ id: K.rude.id, when: Object.assign({}, K.rude.when), lines: [rude] });
  });
  const tests = Object.assign({}, T.tests, { six: C => { const M = C.m1, t0 = M.m2t.arrived; return M.m2t.six != null || (t0 != null && typeof m2storyClock === 'function' && m2storyClock(C) - t0 >= K.rude.wait); } });   // a volley of the new ship's is in the air, or sixteen seconds of the swoop
  return Object.assign({}, T, { scenes, tests });
}
const m2refuseTeach = () => Object.assign({}, M2REFUSE.teach, { text: M2REFUSE.teach.text.replace('{key}', (typeof campCornerCap === 'function' && campCornerCap('missile')) || 'Z') });
// ---- the ship he flies ----
function m2refuseApply(C) { const M = C && C.m1; if (!M || !M.m2) return false; M.refuse = m2refuseOn(); M.newShip = false; return M.refuse; }
const m2refuseOld = C => !!(C && C.m1 && C.m1.m2 && C.m1.refuse && !C.m1.newShip);
function m2refuseTake(C) { const M = C.m1; if (!M || M.newShip) return false; M.newShip = true; M.newAt = C.t; if (C.events) C.events.push({ type: 'm2newship' }); return true; }
// ---- the hangar beat ----
function m2refuseAct(C) {
  const M = C && C.m1, d = C && C.m1scene; if (!M || !M.refuse || M.newShip || !d || !Array.isArray(d.lines)) return false;
  const at = d.lines.findIndex(l => l && l.do === 'spool'); if (at < 0) return false;
  const K = M2REFUSE.hangar, show = typeof slipdockOn === 'function' && slipdockOn();   // (the picture is the bay they have just gone down into: with the boarding off, the wing flies beside her and only the line is said)
  const add = show ? [{ pause: K.in, shot: 'board', hangar: 'in' }, Object.assign({ shot: 'board', hangar: 'say' }, K.line), { pause: K.walk, shot: 'board', hangar: 'walk' }] : [Object.assign({}, K.line)];
  d.lines.splice(at, 0, ...add);
  if (typeof m1scenePrep === 'function') m1scenePrep(add);
  return true;
}
function m2refuseStep(C, dt) {
  const M = C && C.m1; if (!M || !M.m2 || !M.refuse) return;
  const d = C.m1scene, now = d && !d.done && M.act === 'm2burn' ? d.now : null, H = C.m2hangar;
  if (now && now.hangar) { const G = H && H.out == null ? H : (C.m2hangar = { at: C.t, say: null, walk: null, out: null }); if (now.hangar === 'say' && G.say == null) G.say = C.t; if (now.hangar === 'walk' && G.walk == null) G.walk = C.t; }
  else if (H && H.out == null) H.out = C.t;                                                                                        // the engines spool (or the act was skipped): the picture goes
  if (C.m2hangar && C.m2hangar.out != null && (C.t - C.m2hangar.out) / 1000 >= M2REFUSE.hangar.fade) C.m2hangar = null;
  if (!M.newShip && (M.burn === 'done' || (M.act === 'm2burn' && ((now && (now.do === 'spool' || now.do === 'slip')) || (M.slip && M.slip.go != null))))) m2refuseTake(C);   // he is in the hull, out of sight: the ship that comes out is Vance's
  if (M.newShip && !M.locked && C.cockpit && C.cockpit.lock && ((C.cockpit.lock.list && C.cockpit.lock.list.length) || C.cockpit.lock.vol)) {   // he has locked once: Noor's line of how is not said (if its scene has not begun)
    M.locked = true; const F = M.flow, sw = M.table && M.table.scenes.find(s => s.id === M2REFUSE.six.to), on = d && !d.done && d.id === M2REFUSE.six.to;
    if (sw && !on && !(F && F.done && F.done[sw.id])) sw.lines = sw.lines.filter(l => !l.teach);
  }
  if (M.newShip && M.m2t.six == null && C.cockpit && C.cockpit.lock && C.cockpit.lock.vol && typeof m2storyClock === 'function') M.m2t.six = m2storyClock(C);
}
function m2refuseJump(C, id, F, sec) { const M = C && C.m1; if (!M || !M.refuse || !F) return; F.done[M2REFUSE.rude.id] = true; F.endAt[M2REFUSE.rude.id] = sec - 30; }
// PURE: the picture of the beat at this moment of the battle's clock
function m2refuseStage(C) {
  const H = C && C.m2hangar; if (!H) return null;
  const K = M2REFUSE.hangar, P = K.hale, s = (C.t - H.at) / 1000, w = H.walk == null ? -1 : (C.t - H.walk) / 1000;
  const a = Math.max(0, Math.min(1, s / K.fade)) * (H.out == null ? 1 : Math.max(0, 1 - (C.t - H.out) / 1000 / K.fade));
  const x1 = Math.min(P.stop, P.from + P.speed * s), go = Math.max(0, w - K.hold), x = w < 0 ? x1 : Math.min(P.to, x1 + P.speed * go);   // in to the old ship; the stop; then past it
  return { a, x, walk: (w < 0 && x1 < P.stop) || (go > 0 && x < P.to), face: 'right', s, stopped: x1 >= P.stop && go <= 0 };
}
