// ---------- THE OPENING OF 13 DEC (card space-game-play-tweaks-13dec; Troy, 13 Dec 2026, playing the opening). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy: "the intro .. take out the battle ships. it doesnt feel connected. dont move hale.. have just zoom out to see pim and noor. the intro .. "welcome admiral.." dont say that out loud. have it on screen
// (ships computer) .. have hale say "how many times do i need to fix this.." or something like that. and the screen shows him updating/fixing"
// Three changes to the opening's first half minute, behind ONE switch:
//   A. NO WARSHIPS   the hook's stop at the corridor's window (src/openhook.js, the beat 'window') is not in the sequence: no ships, no hold.
//   B. HALE STAYS    the first close shot is on Hale WHERE HE STANDS for the rest of the scene (by the ready room's frame: the room's own picture of him, at the room's own camera x), so there is no
//                    travel down a corridor and no second Hale. After the first beat the camera only PULLS BACK: one eased zoom-out (OPEN13.pullMs) about a fixed point, the camera's x never changes,
//                    until the frame is the ready room's own and Pim and Noor are in it. In the close shot only Hale is drawn (so in no window, however wide, are Pim and Noor in the first shot).
//   C. ON THE SCREEN the ship does not SAY "Admiral". Its screen (a display thrown up over the small SHIP panel on the bulkhead beside him) types, with no voice and no talk box:
//                    SERVICE RECORD FOUND / WELCOME ABOARD, ADMIRAL HALE. Hale says, in his own talk box: "How many times do I have to fix this." A prompt by the screen says "Enter  fix it" (Enter: at once;
//                    left alone he does it after OPEN13.wait s). The screen then shows him doing it: ADMIRAL is selected, deleted letter by letter, CAPTAIN typed in its place with a cursor, then
//                    RECORD UPDATED. Then the ship's old welcome under its own key (open.airlock.1), so its recording plays: it now reads as the corrected greeting.
// The words are ORCH's drafts for Troy to change (content/text/opening.md, open.hook.fix.*); the screen's are shown only, Hale's line has no recording yet. The hook's three spoken lines of the airlock
// (open.hook.ship1, .hale1, .ship2) are not used with this on. The plate (HALE  -  YOU), the poster and its short hold, Arjun's held second, the look after the last line and the bookend after 1.1 are the hook's, unchanged.
// This file is the numbers, the script's rows, the screen's clock (PURE) and its picture; the hook (src/openhook.js), the panel (src/openpanel.js), the stage (src/openstage.js) and the talk (src/opentalk.js) each ask it in one line.
// SWITCH  CAMP.flags.open13 (ON); the address ?open13=0 is the opening exactly as it was. It builds on the hook and the close shot: with either of those off (?openhook=0, ?airlockclose=0) it is off too.
//   open13On()            the address, then the table's switch (and the two it builds on)
//   open13Rows()          the first beat's rows for the talk, or null
//   open13State(now)      PURE: what the screen shows for the line on show (OPENTALK.now()): { on, stage, n, rank, sel, cursor, done, prompt, voice }
//   open13Cam() open13Box() open13HaleX() open13Target(id, T)   the first shot's camera, the panel's place, where Hale stands, the pull-back
const OPEN13 = {
  addr: 'open13',
  keys: { found: 'open.hook.fix.found', welcome: 'open.hook.fix.welcome', old: 'open.hook.fix.old', neu: 'open.hook.fix.new', name: 'open.hook.fix.name', done: 'open.hook.fix.done', hale: 'open.hook.fix.hale', prompt: 'open.hook.fix.prompt' },
  cam: { z: 1.5, cx: -204, cy: 400, oy: 0 },   // the first shot: the ready room's own camera x, this near, about this point (left of the frame: as the camera pulls back the picture opens to the right, where Pim and Noor are)
  pullMs: 3000,                                // the pull-back, eased (the stage's own ease)
  box: { dx: -73, y: 318, w: 60, h: 98 },      // the SHIP panel on the bulkhead: its left edge this far from the ready room's frame (between the stores' door and the frame), wall units
  holo: { dx: -94, y: 188, w: 154, h: 116 },   // the screen it throws up over itself: text is read here
  cps: 32,                                     // letters a second the screen types
  after: 0.4,                                  // s the screen's text stands before Hale speaks
  wait: 2.0,                                   // s Hale's line stays once its words are up; then he fixes it himself (about 3 s from his first word)
  fix: { sel: 0.35, del: 0.05, beat: 0.15, type: 0.07, hold: 0.6 }, // the fix: s the word is selected, s a letter to delete, a beat, s a letter to type; then the last line stands this long
  wrap: 15,                                    // letters to a row of the screen
  back: { pim1: 'open.hook.back.pim1', pim2: 'open.hook.back.pim2', slow: 20, held: 0.8, fast: 60 }, // THE BOOKEND after 1.1 (Troy, 13 Dec 2026: "start with pim saying "i cant believe blake..." to noor. he interupts himself .. going from sober to giddy"): letters a second of his sober line, s it hangs, letters a second of his giddy one
  look: null
};
function open13On() {
  let on = null;
  try { const m = typeof location !== 'undefined' && location && /[?&]open13=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) on = v; } } catch (e) { /* no address: the table's */ }
  if (on === null) on = typeof campFlag === 'function' && !!campFlag(OPEN13.addr);
  return !!on && typeof openHookOn === 'function' && openHookOn() && typeof airlockCloseOn === 'function' && airlockCloseOn();
}
// ---- the words and the clock (pure) ----
function open13Words() { const K = OPEN13.keys, tx = k => String(typeof uiText === 'function' ? uiText(k) : k); return { found: tx(K.found), welcome: tx(K.welcome), old: tx(K.old), neu: tx(K.neu), name: tx(K.name), done: tx(K.done) }; }
function open13Wrap(s, max) { const out = []; let row = ''; String(s).split(/\s+/).forEach(w => { if (row && (row + ' ' + w).length > max) { out.push(row); row = w; } else row = row ? row + ' ' + w : w; }); if (row) out.push(row); return out; }
function open13Times() { // seconds: typed: letters the screen types first; type: how long that takes; the fix: del0 the first letter goes, type0 the first new letter comes, end the last one is up, fix the whole of it
  const O = OPEN13, F = O.fix, W = open13Words(), typed = open13Wrap(W.found, O.wrap).join('').length + W.welcome.length + W.old.length + 1 + W.name.length;
  const del0 = F.sel, type0 = del0 + W.old.length * F.del + F.beat, end = type0 + W.neu.length * F.type;
  return { typed, type: typed / O.cps, del0, type0, end, fix: end + F.beat };
}
function open13Rows() { // the first beat: the screen types (no box), Hale's line, the fix (no box), then the old welcome, its key and its recording untouched
  if (!open13On() || typeof OPENTALK_SCRIPT !== 'object') return null;
  const O = OPEN13, K = O.keys, T = open13Times();
  return [['screen', K.found, { mute: true, dur: T.type, wait: O.after }], ['hale', K.hale, { wait: O.wait, cut: true }], ['screen', K.done, { mute: true, dur: T.fix, wait: O.fix.hold }]].concat(OPENTALK_SCRIPT.airlock);
}
function open13State(now) {
  const R = { on: false, stage: '', n: 0, rank: '', sel: false, cursor: false, done: false, prompt: 0, voice: 0 };
  if (!now || !now.key) return R;
  const O = OPEN13, K = O.keys, F = O.fix, W = open13Words(), T = open13Times(), u = +now.t || 0;
  if (now.key === K.found) { R.on = true; R.voice = 1; R.stage = 'type'; R.rank = W.old; R.cursor = true; R.n = u >= (now.full != null ? now.full : T.type) - 1e-9 ? T.typed : Math.min(T.typed, Math.floor(u * O.cps + 1e-9)); }
  else if (now.key === K.hale) { R.on = true; R.stage = 'read'; R.rank = W.old; R.n = T.typed; R.prompt = 1; }
  else if (now.key === K.done) {
    R.on = true; R.n = T.typed; R.cursor = true;
    if (u >= T.fix - 1e-9) { R.stage = 'done'; R.rank = W.neu; R.done = true; R.cursor = false; }
    else if (u < T.del0) { R.stage = 'select'; R.rank = W.old; R.sel = true; R.cursor = false; }
    else if (u < T.type0) { R.stage = 'delete'; R.rank = W.old.slice(0, Math.max(0, W.old.length - 1 - Math.floor((u - T.del0) / F.del + 1e-9))); }
    else { R.stage = 'retype'; R.rank = W.neu.slice(0, Math.min(W.neu.length, 1 + Math.floor((u - T.type0) / F.type + 1e-9))); }
  } else if (typeof OPENPANEL === 'object' && now.key === OPENPANEL.line) { R.on = true; R.stage = 'said'; R.rank = W.neu; R.n = T.typed; R.voice = 1; }
  return R;
}
// the bookend, the first time aboard after 1.1 is won (the hook's own once-only rule, src/openhook.js): PIM, sober, to Noor, trails off; the SHIP's old line cuts in; PIM, giddy. In place of the hook's two lines; null with the switch off
function open13BackLines() {
  if (!open13On()) return null;
  const B = OPEN13.back, HB = OPENHOOK.back, K = OPENHOOK.keys, tx = k => (typeof uiText === 'function' ? String(uiText(k)) : k), a = tx(B.pim1), c = tx(B.pim2);
  const lean = typeof m11leanOn === 'function' && m11leanOn();   // (the lean 1.1, src/m11lean.js: Blake was not there, so Pim does not begin with him)
  return (lean ? [] : [{ who: 'pim', key: B.pim1, text: a, dur: a.length / B.slow, wait: B.held }]).concat([{ who: 'ship', key: K.back1, text: tx(K.back1), pauseAt: HB.pauseAt, pause: HB.pause }, { who: 'pim', key: B.pim2, text: c, dur: c.length / B.fast, gap: HB.linger }]);
}
// ---- the camera, the panel's place, where Hale stands ----
function open13Cam() { if (!open13On()) return null; const C = OPEN13.cam; return { x: OPENART.INT.camR, z: C.z, cx: C.cx, cy: C.cy, oy: C.oy }; }
function open13Box() { if (!open13On()) return null; const B = OPEN13.box; return { x: OPENART.INT.ring.x + B.dx, y: B.y, w: B.w, h: B.h }; }
function open13Holo() { const B = OPEN13.holo; return { x: OPENART.INT.ring.x + B.dx, y: B.y, w: B.w, h: B.h }; }
function open13HaleX() { return open13On() ? OPENART.INT.crew[0].x : null; } // (the room's own Hale: the close shot's man and the room's are one picture at one place)
function open13Target(id, T) { // the pull-back: the ready room's own frame, reached by a zoom-out about the first shot's point (at the frame's own size that point no longer matters: it is put back to the room's own as the move ends, which changes nothing on the screen)
  if (id !== 'room' || !T || !open13On()) return T;
  const C = OPEN13.cam; return Object.assign({}, T, { cx: C.cx, cy: C.cy, ms: OPEN13.pullMs, snap: { cx: T.cx, cy: T.cy } });
}
// ---- every frame of the opening (src/openpanel.js openPanelSay, after the hook's) ----
function open13Panel(st, talking, now) {
  const O = OPEN13; if (!open13On()) { O.look = null; return false; }
  const R = open13State(talking ? now : null);
  if (R.on) { O.look = R; if (st) st.shipOn = true; if (typeof OPENHOOK === 'object' && OPENHOOK && OPENHOOK.panel) OPENHOOK.panel.q = R.voice; } // (the panel is awake while its screen is up; its ring and its voice trace move only while the ship SPEAKS)
  else if (!st || !(st.ship > 0)) O.look = null;
  else if (O.look) { O.look.prompt = 0; O.look.cursor = false; O.look.sel = false; O.look.voice = 0; } // (the beat is over: what was on the screen goes out with the panel's light)
  return R.on;
}
// the screen over the panel (ctx is under the stage's zoom, in the wall's units; x: the camera's; a: the panel's light, 0 to 1)
function open13Screen(ctx, x, a, t) {
  const O = OPEN13, L = O.look; if (!L || !(a > 0.01) || !open13On()) return false;
  const A = OPENART, H = open13Holo(), B = open13Box(), px = H.x - A.FW * x, py = H.y, w = H.w, h = H.h, pad = 10, W = open13Words();
  if (px > 1280 + 400 || px + w < -400) return false;
  ctx.save(); ctx.globalAlpha = a;
  { const bx = B.x - A.FW * x; ctx.save(); ctx.globalAlpha = 0.22 * a; ctx.fillStyle = '#2ad6c8'; ctx.beginPath(); ctx.moveTo(bx + 6, B.y - 7); ctx.lineTo(bx + B.w - 6, B.y - 7); ctx.lineTo(px + w - 14, py + h); ctx.lineTo(px + 14, py + h); ctx.closePath(); ctx.fill(); ctx.restore(); } // the light from the panel up to its screen
  A.rr(ctx, px, py, w, h, 6); ctx.fillStyle = 'rgba(3,14,20,0.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(127,233,223,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); A.rr(ctx, px, py, w, h, 6); ctx.clip();
  ctx.fillStyle = 'rgba(42,214,200,0.16)'; ctx.fillRect(px, py, w, 18); ctx.fillStyle = 'rgba(127,233,223,0.05)'; for (let y = py + 20; y < py + h; y += 3) ctx.fillRect(px, y, w, 1); // its head, and thin lines across the glass
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 8px ui-monospace,Menlo,monospace'; ctx.fillStyle = '#9fefe6'; ctx.fillText(typeof openPanelLabel === 'function' ? openPanelLabel() : 'SHIP', px + pad, py + 9.5);
  ctx.fillStyle = L.voice ? '#7fe9df' : '#ffb454'; ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 5)); ctx.fillRect(px + w - pad - 6, py + 8, 6, 3); ctx.globalAlpha = a;
  const rows = open13Wrap(W.found, O.wrap).concat([W.welcome]), all = rows.concat([W.old + ' ' + W.name, W.neu + ' ' + W.name, W.done]);
  let fs = 13; ctx.font = '700 ' + fs + 'px ui-monospace,Menlo,monospace'; const mw = Math.max.apply(null, all.map(s => ctx.measureText(s).width)); if (mw > w - 2 * pad) { fs = fs * (w - 2 * pad) / mw; ctx.font = '700 ' + fs + 'px ui-monospace,Menlo,monospace'; }
  const lh = 16, ys = [py + 33, py + 33 + lh, py + 33 + 2 * lh + 6], yr = py + 33 + 3 * lh + 6, yd = py + 33 + 4 * lh + 10, tx = px + pad;
  let left = L.stage === 'type' ? L.n : 1e9;
  rows.forEach((s, i) => { const y = i < rows.length - 1 ? py + 33 + i * lh : ys[2], part = s.slice(0, Math.max(0, left)); left -= s.length; ctx.fillStyle = i < rows.length - 1 ? '#8fd8d0' : '#e6fffb'; if (part) ctx.fillText(part, tx, y); });
  const blink = (t * 2.4) % 1 < 0.6;
  if (L.stage === 'type') { const part = (W.old + ' ' + W.name).slice(0, Math.max(0, left)); ctx.fillStyle = '#e6fffb'; if (part) ctx.fillText(part, tx, yr); }
  else {
    const rw = L.rank ? ctx.measureText(L.rank).width : 0, gap = ctx.measureText(' ').width;
    if (L.sel) { ctx.fillStyle = '#ffb454'; ctx.fillRect(tx - 2, yr - fs * 0.62, rw + 4, fs * 1.24); } // the word selected: about to go
    ctx.fillStyle = L.sel ? '#1a0d02' : L.stage === 'read' ? '#ffd9a0' : '#e6fffb'; if (L.rank) ctx.fillText(L.rank, tx, yr);
    if (L.cursor && (blink || L.stage === 'delete' || L.stage === 'retype')) { ctx.fillStyle = '#ffb454'; ctx.fillRect(tx + rw + 1, yr - fs * 0.55, 2, fs * 1.1); }
    ctx.fillStyle = '#e6fffb'; ctx.fillText(W.name, tx + rw + gap + (L.cursor ? 3 : 0), yr);
    if (L.done) { ctx.fillStyle = '#7dffc0'; ctx.fillRect(tx, yd - 1.5, 5, 3); ctx.fillText(W.done, tx + 9, yd); }
  }
  ctx.restore();
  A.glow(ctx, px + w / 2, py + h / 2, 170, 110, '#2ad6c8', 0.2 * a);
  ctx.restore();
  if (L.prompt > 0 && typeof openHookPrompt === 'function') openHookPrompt(ctx, px, py, w, h, t, L.prompt * a, O.keys.prompt); // "Enter  fix it", by the screen, while Hale's line is up
  return true;
}
if (typeof window !== 'undefined') window.OPEN13 = OPEN13;
