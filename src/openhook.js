// ---------- THE OPENING'S HOOK: THE SHIP KNOWS WHO HE IS (card space-game-opening-hook; Troy, 12 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy: "what about the first time we see hale in the corridor.. and then pim and noor. can we move the hook.. the grab earlier?", and of the beat sheet: "its good - make it great".
// The story's secret (Hale is a retired admiral; only Arjun knows; the crew learn it when the President says it on the radio at the end of 1.1; the two "escorts" are her bodyguards in warships painted grey) is now
// SHOWN in the first half minute, and nobody explains it:
//   THE AIRLOCK   the ship's panel reads him: "Service record found. Welcome aboard, Admiral-". A prompt by the panel says "Enter  correct it": the PLAYER cuts the ship off (or, after OPENHOOK.wait seconds, Hale does it
//                 himself): "Captain." A held beat: the panel's voice stops dead, its light drops, the ship's bed dips to near silence. Then "Record sealed." and the old welcome, word for word and in its own
//                 recording: "Welcome aboard, Captain Hale." The plate over him has no rank (HALE  -  YOU).
//   THE CORRIDOR  on its way to the ready room the camera slows and holds on the corridor's window: two ships come alongside, too big and too clean, flat grey paint rolled over a crest that still shows. No word.
//   ARJUN         his picture stays up a second longer after "Please arrive dressed correctly."
//   PIM'S POSTER  (Troy, 12 Dec: "yes.. pim idolizes stenton. build it. love the poster idea.") Hale is the war's famous fighter ace, Halon Stenton; the propaganda made him a hero; Pim idolizes Stenton and has no idea
//                 he is standing next to him. On the lockers over Pim's head hangs an old recruiting poster: a pilot with his visor down, a fighter climbing behind him, STENTON, STANDS FOR US (Troy, 13 Dec 2026: the poster reads "STENTON STANDS FOR US"). When the camera has
//                 settled in the ready room and Pim and Noor have had their four lines, it eases toward the poster for a moment (a beat of its own, no word), before Pim sees Hale. It is painted on the wall, so the
//                 ready room after a mission and a corridor scene at the lockers show it too.
//   THE LOOK      after "Go, Pim. Not like that. Turn it round." the room is held a second before the camera goes to the briefing door. No word.
//   THE BOOKEND   the first time he comes aboard after the President has named him (the ready room, once 1.1 is won), once only: SHIP "Welcome aboard, Admiral." PIM "The SHIP knew?"
// TEXT FIRST: the new lines have no recording; each is shown for its own time. While the switch is off none of them is in the voice pack's list (nothing is recorded by accident); with it on Hale's and Pim's join
// the cast's list (opening.talk). The ship's three stay shown-only (the open. family of src/voicepack.js) until Troy wants them said: then they get a spoken rule like open.airlock.'s. An agent never runs the recording tool.
// This file is the script, the timing, the two escorts' picture, the prompt and the bookend; the talk (src/opentalk.js), the scene (src/walkopening.js), the stage (src/openstage.js), the panel (src/openpanel.js),
// the plate (src/halerank.js) and the ready room (src/readyroomlook.js) each ask it in one line.
// SWITCH  CAMP.flags.openhook, OFF (Troy, 12 Dec: "i dont want to guide us wrong. the story needs to feel right"): the address ?openhook=1 turns it on for a try; off, the opening, the plate and the ready room are exactly as they were.
//   openHookOn()               the address, then the table's switch
//   openHookScript(beat)       the beat's rows with the hook on ([who, key, { wait, gap }]), or null: the talk's own table
//   openHookBeats(beats)       the scene's beats with the window's stop after the airlock
//   openHookState(now)         PURE: what the airlock shows for the line on show (OPENTALK.now()): { on, q, dim, prompt, bed }
//   openHookWindowAt(u)        PURE: where the two escorts are, u seconds after the camera set off for the window
//   openHookBackDue(P)         is the bookend due for this save; openHookBackMark() says it has played
const OPENHOOK = {
  addr: 'openhook',
  keys: { ship1: 'open.hook.ship1', hale1: 'open.hook.hale1', ship2: 'open.hook.ship2', prompt: 'open.hook.prompt', plate: 'open.hook.plate', back1: 'open.hook.back1', back2: 'open.hook.back2', posterTop: 'open.hook.poster.top', posterFoot: 'open.hook.poster.foot' },
  wait: 3.5,                                   // s the ship's cut-off line waits for Enter once its words are up; then Hale says it himself
  held: 1.2,                                   // s of the held beat after Hale's word
  ease: 0.25,                                  // s the panel's light takes to drop in the held beat
  dim: 0.38,                                   // the panel's light in the held beat (1: full)
  bed: 0.1,                                    // the ship's bed in the held beat and at the window (1: its own level)
  bedTau: { down: 0.12, up: 0.4 },             // s: how fast the bed dips and comes back
  arjun: { key: 'open.comm.2', gap: 1.0 },     // his picture stays this much longer after this line
  beat: { x: 'camA', dx: 900, z: 1.5, cx: 150, cy: 317, oy: 0, ms: 3000, then: { z: 1.56, ms: 2000, hold: true } }, // the camera at the window: the move there, then the hold (a slow creep in). It stops past the post near the camera and past OPENPANEL.swap: nobody is in this frame, and the airlock's Hale is out of it before he stops being drawn
  poster: { door: 1, w: 94, h: 70, dy: 2 },     // Pim's poster on the wall: which locker door its left edge is on, its size, how far under the lockers' top (it ends over Pim's and Noor's heads)
  posterBeat: { x: 'camR', dx: 40, z: 1.12, cx: 760, cy: 330, oy: 46, ms: 1200 }, // the camera's ease toward the poster, Hale still in the frame: the move is the hold
  look: { key: 'open.order.2', gap: 1.0 },     // the room is held this long after the last line
  roomMs: 4600,                                // the move on to the ready room is shorter by the way already come (the stage's own is 7000 from the airlock)
  ships: { glide: [0.75, 0.55], from: [300, 200], par: 0.26 }, // how fast each escort settles (1/s), how far out it starts (wall px), how much slower than the wall they slide
  back: { store: 'openhook.back', needs: '1.1', flag: 'm1story', pauseAt: 15, pause: 0.7, linger: 2.6, delay: 900 }, // the bookend: its key beside the save, the mission that must be won, the story it belongs to, the beat inside the ship's line, how long Pim's line stays, ms before it starts
  panel: { q: 1, dim: 1, prompt: 0 }, bedK: 1
};
function openHookOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]openhook=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(OPENHOOK.addr);
}
// ---- the script ----
function openHookScript(beat) {
  if (!openHookOn() || typeof OPENTALK_SCRIPT !== 'object') return null;
  const H = OPENHOOK, K = H.keys;
  if (beat === 'airlock') { const r13 = typeof open13Rows === 'function' ? open13Rows() : null; if (r13) return r13; } // THE OPENING OF 13 DEC (src/open13.js): the record is on the ship's screen, not said; Hale's line; the fix
  if (beat === 'airlock') return [['ship', K.ship1, { wait: H.wait }], ['hale', K.hale1, { gap: H.held }], ['ship', K.ship2]].concat(OPENTALK_SCRIPT.airlock); // ... and the old welcome last, its key and its recording untouched
  if (beat === 'comm') return OPENTALK_SCRIPT.comm.map(r => (r[1] === H.arjun.key ? [r[0], r[1], { gap: H.arjun.gap }] : r));
  if (beat === 'order') return OPENTALK_SCRIPT.order.map(r => (r[1] === H.look.key ? [r[0], r[1], { gap: H.look.gap }] : r));
  return null;
}
const openHookCast = () => (openHookOn() ? [['hale', typeof open13On === 'function' && open13On() ? OPEN13.keys.hale : OPENHOOK.keys.hale1]].concat(typeof open13On === 'function' && open13On() ? [['pim', OPEN13.back.pim1], ['pim', OPEN13.back.pim2]] : [['pim', OPENHOOK.keys.back2]]) : []); // the cast's new lines, for the voice pack's list (src/opentalk.js otVoiceLines): only with the switch on
function openHookBeats(beats) { if (!openHookOn() || !Array.isArray(beats)) return beats; const i = beats.indexOf('airlock'); if (i < 0 || beats.indexOf('window') >= 0) return beats; const out = beats.slice(); if (!(typeof open13On === 'function' && open13On())) out.splice(i + 1, 0, 'window'); // (the opening of 13 Dec, src/open13.js: no stop at the window, no warships)
  const j = out.indexOf('seen'); if (j >= 0 && out.indexOf('poster') < 0) out.splice(j, 0, 'poster'); return out; }
function openHookMove(st) { // after the scene has set a beat's move going
  if (st && st.beat === 'window' && st.hookT0 == null && openHookOn()) st.hookT0 = st.t; // the escorts' clock starts as the camera sets off for the window
  if (st && st.mv && st.beat === 'room' && st.hookT0 != null && openHookOn()) st.mv.ms = Math.min(st.mv.ms, OPENHOOK.roomMs); // (only after the window's stop: the way is shorter)
}
if (typeof OPENSTAGE === 'object' && OPENSTAGE && OPENSTAGE.BEATS) { OPENSTAGE.BEATS.window = OPENHOOK.beat; OPENSTAGE.BEATS.poster = OPENHOOK.posterBeat; } // (a beat of the stage like the others: nobody asks for it with the switch off)
// ---- the airlock: what the panel and the bed do for the line on show ----
function openHookState(now) {
  const H = OPENHOOK, K = H.keys, R = { on: false, q: 1, dim: 1, prompt: 0, bed: 1 };
  if (!now || !now.key) return R;
  if (now.key === K.ship1) { R.on = true; R.prompt = now.t >= (now.full || 0) - 1e-9 ? 1 : 0; }
  else if (now.key === K.hale1) { const k = Math.max(0, Math.min(1, (now.t - now.read) / H.ease)); R.on = true; R.q = 0; R.dim = 1 - (1 - H.dim) * k; if (now.t >= now.read) R.bed = H.bed; } // cut off: the voice stops dead as he speaks; when his word has been read, the held beat
  else if (now.key === K.ship2) R.on = true;
  return R;
}
const openHookHolding = st => !!(st && st.beat === 'window' && st.mv && st.mv.to && st.mv.to.hold === true); // the camera is in its hold at the window
function openHookPanel(st, talking, now) { // every frame of the opening (src/openpanel.js openPanelSay)
  const H = OPENHOOK, L = H.panel, on = openHookOn(), R = openHookState(on && talking ? now : null);
  L.q = R.q; L.dim = R.dim; L.prompt = R.prompt;
  if (st && R.on) st.shipOn = true;
  openHookBed(on && openHookHolding(st) ? H.bed : R.bed);
}
const openHookLook = () => OPENHOOK.panel;
function openHookBed(k) { // the ship's bed (src/audio.js: the pad 'ship') dips and comes back; nothing else of the sound is touched
  const H = OPENHOOK; if (H.bedK === k) return false; H.bedK = k;
  try { const a = typeof AUD === 'object' && AUD ? AUD.amb : null; if (a && a.kind === 'ship' && a.out && a.out.gain && typeof AC !== 'undefined' && AC) a.out.gain.setTargetAtTime((+a.want || 0) * k, AC.currentTime, k < 1 ? H.bedTau.down : H.bedTau.up); } catch (e) { /* sound is optional */ }
  return true;
}
// the prompt by the panel (ctx is under the stage's zoom; px, py, w, h: the panel's glass): a key cap and what it does, small, breathing
function openHookPrompt(ctx, px, py, w, h, t, a, pk) { // (pk: another prompt's words, src/open13.js)
  const A = OPENART, s = String(typeof uiText === 'function' ? uiText(pk || OPENHOOK.keys.prompt) : 'Enter  correct it'), cut = s.indexOf('  '), key = (cut > 0 ? s.slice(0, cut) : s).toUpperCase(), what = cut > 0 ? s.slice(cut).trim() : '';
  const f1 = '700 9px ui-monospace,Menlo,monospace', f2 = '600 10px system-ui,-apple-system,Segoe UI,sans-serif';
  ctx.save(); ctx.font = f1; const kw = ctx.measureText(key).width + key.length * 1 + 12; ctx.font = f2; const ww = what ? ctx.measureText(what).width + 8 : 0, tw = kw + ww + 10, x1 = px + w + 7, x0 = x1 - tw, y = py - 22, pulse = 0.78 + 0.22 * Math.sin(t * 4.2);
  ctx.globalAlpha = a; A.rr(ctx, x0, y - 10, tw, 20, 5); ctx.fillStyle = 'rgba(3,10,16,0.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,180,84,' + (0.55 + 0.35 * pulse) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
  A.rr(ctx, x0 + 4, y - 6.5, kw, 13, 3); ctx.fillStyle = '#ffb454'; ctx.globalAlpha = a * pulse; ctx.fill(); ctx.globalAlpha = a;
  A.text(ctx, key, x0 + 4 + kw / 2, y + 0.5, f1, '#1a0d02', 1);
  if (what) { ctx.font = f2; ctx.fillStyle = '#ffe2b0'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(what, x0 + kw + 10, y + 0.5); }
  ctx.fillStyle = 'rgba(255,180,84,' + (0.9 * pulse) + ')'; ctx.beginPath(); ctx.moveTo(x1 - 22, y + 10); ctx.lineTo(x1 - 12, y + 10); ctx.lineTo(x1 - 17, y + 15); ctx.fill(); // a small mark down to the panel
  ctx.restore();
}
// ---- the corridor's window: the two escorts come alongside ----
function openHookWindowAt(u) { // u: seconds since the camera set off for the window. Each ship's distance still to come (wall px, from the right), and whether her thrusters are braking
  const S = OPENHOOK.ships, d = S.from.map((f, i) => f * Math.exp(-Math.max(0, u) * S.glide[i]));
  return { near: d[0], far: d[1], brake: [d[0] > 2.5, d[1] > 2.5] };
}
function openHookWindow(ctx, s, x, t) { // (ctx is under the stage's zoom, in the wall's units; x: the camera's)
  if (!s || s.phase !== 'in' || (s.beat !== 'window' && s.beat !== 'room') || !openHookOn()) return false;
  if (s.beat === 'window' && s.hookT0 == null) s.hookT0 = s.t;
  if (s.hookT0 == null) return false; // (the room's beat without the window's stop: nothing came)
  const A = OPENART, I = A.INT, w = I.win1, wx = w.x - A.FW * x; if (wx > 1280 + 700 || wx + w.w < -700) return false;
  const H = OPENHOOK, u = (s.t - s.hookT0) / 1000, P = openHookWindowAt(u), hold = I[H.beat.x] + H.beat.dx, slip = H.ships.par * (x - hold); // (they are farther off than the wall: they slide more slowly past the frame)
  ctx.save(); A.rr(ctx, wx - 4, w.y - 4, w.w + 8, w.h + 8, w.r + 4); ctx.clip();
  openHookShip(ctx, wx + 104 + slip * 0.6 + P.far, w.y + 50, 0.3, t, { far: true, brake: P.brake[1], seed: 3 });   // the second, behind and above: the whole of her, so it is seen there are two and that they match
  openHookShip(ctx, wx + 16 + slip + P.near, w.y + 142, 0.62, t, { far: false, brake: P.brake[0], seed: 1 });         // the first, alongside: too big for the window
  ctx.restore();
  s.hookShips = { u, near: P.near, far: P.far, wx };
  return true;
}
// one escort, side-on, her bow to the left at (bx, by); k: her size. A warship's lines (a citadel, a tower, turrets), all in one flat new grey; on her flank a lighter patch rolled over a crest that shows under and through it
function openHookShip(ctx, bx, by, k, t, o) {
  const A = OPENART, far = !!o.far;
  ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
  const path = pts => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const hull = [[0, 8], [26, -6], [88, -24], [196, -40], [700, -44], [700, 54], [214, 52], [96, 40], [30, 24]];
  const g = ctx.createLinearGradient(0, -110, 0, 60); g.addColorStop(0, far ? '#7d8890' : '#b3bdc4'); g.addColorStop(0.55, far ? '#5d6870' : '#8a959d'); g.addColorStop(1, far ? '#343e46' : '#414b53');
  // the tower, the citadel and the turrets behind the hull's edge
  ctx.fillStyle = far ? '#59646c' : '#7b868e'; path([[318, -80], [330, -112], [392, -112], [404, -80]]); ctx.fill(); ctx.fillRect(352, -140, 3, 28); ctx.fillRect(366, -128, 2, 16); ctx.fillRect(340, -122, 30, 2.5);
  ctx.fillStyle = g; path([[222, -40], [258, -80], [452, -80], [486, -44]]); ctx.fill();
  [[112, -28], [168, -37]].forEach(([tx, ty]) => { ctx.fillStyle = far ? '#56616a' : '#77828a'; path([[tx - 20, ty + 2], [tx - 14, ty - 14], [tx + 16, ty - 14], [tx + 22, ty + 2]]); ctx.fill(); ctx.fillRect(tx - 50, ty - 11, 38, 3); ctx.fillRect(tx - 50, ty - 6, 38, 3); }); // two turrets forward, their guns trained ahead
  ctx.fillStyle = far ? '#3c464e' : '#515c64'; path([[272, 52], [280, 66], [318, 66], [326, 52]]); ctx.fill(); ctx.fillRect(244, 60, 32, 3); // and one under her
  ctx.fillStyle = g; path(hull); ctx.fill();
  ctx.save(); path(hull); ctx.clip();
  ctx.fillStyle = 'rgba(8,16,22,0.3)'; ctx.fillRect(0, 22, 700, 40);                                    // her belly, in her own shadow
  ctx.fillStyle = 'rgba(70,200,205,0.16)'; ctx.fillRect(0, 44, 700, 12);                                // the planet's light from under
  ctx.strokeStyle = 'rgba(20,30,38,0.22)'; ctx.lineWidth = 1.2; for (let X = 150; X < 700; X += 74) { ctx.beginPath(); ctx.moveTo(X, -46); ctx.lineTo(X - 6, 56); ctx.stroke(); } // armour plates
  ctx.beginPath(); ctx.moveTo(40, 12); ctx.lineTo(700, 6); ctx.stroke();
  if (!far) {
    // what the paint was meant to hide: the service's stripe along her belt (missed in two places), her number at the bow under one pass of the roller, and the crest
    ctx.fillStyle = '#c9a44a'; [[188, 26], [505, 64]].forEach(([X, wd]) => ctx.fillRect(X, 8.5, wd, 2.6)); ctx.fillStyle = '#1b2f55'; [[188, 26], [505, 64]].forEach(([X, wd]) => ctx.fillRect(X, 11.1, wd, 2.2));
    A.text(ctx, 'E-07', 142, 28, '700 17px ui-monospace,Menlo,monospace', 'rgba(238,244,248,0.5)', 2);
    ctx.fillStyle = 'rgba(160,171,180,0.78)'; ctx.fillRect(104, 19, 60, 18); ctx.fillRect(108, 37, 3, 5); ctx.fillRect(143, 37, 2.5, 8);
  }
  // the crest: a shield, a star, two wings. Then the patch: one flat rectangle of a lighter grey that stops short of the shield's foot, thin enough that the rest shows through, with runs where it dripped
  const cx = far ? 372 : 302, cy = 2, crest = a => { ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
    ctx.fillStyle = '#14284e'; ctx.beginPath(); ctx.moveTo(-26, -34); ctx.lineTo(26, -34); ctx.lineTo(26, 6); ctx.quadraticCurveTo(24, 30, 0, 42); ctx.quadraticCurveTo(-24, 30, -26, 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#c9a44a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5.5 : 13, q = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(q) * r, -10 + Math.sin(q) * r); } ctx.closePath(); ctx.fill();
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 28, -20); ctx.lineTo(sd * 62, -30); ctx.lineTo(sd * 54, -18); ctx.lineTo(sd * 58, -8); ctx.lineTo(sd * 28, 0); ctx.closePath(); ctx.fill(); });
    ctx.fillRect(-14, 12, 28, 3); ctx.fillRect(-9, 19, 18, 3); ctx.restore(); };
  crest(1);
  ctx.fillStyle = far ? '#8a959d' : '#a9b3ba'; ctx.fillRect(cx - 72, cy - 42, 140, 62);
  if (!far) { [[-58, 9], [-31, 15], [-6, 6], [22, 19], [47, 11]].forEach(([dx, len]) => ctx.fillRect(cx + dx, cy + 20, 3.2, len)); ctx.fillStyle = 'rgba(236,243,247,0.16)'; ctx.fillRect(cx - 72, cy - 42, 140, 3); } // the runs, and the wet edge of the roller's first pass
  crest(far ? 0.12 : 0.2);
  ctx.restore();
  // the light along her top edges (she is new paint: it is clean and even), her few lit ports, her lamps
  ctx.strokeStyle = far ? 'rgba(190,225,230,0.35)' : 'rgba(236,250,252,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(26, -6); ctx.lineTo(88, -24); ctx.lineTo(196, -40); ctx.lineTo(222, -40); ctx.lineTo(258, -80); ctx.lineTo(318, -80); ctx.lineTo(330, -112); ctx.lineTo(392, -112); ctx.lineTo(404, -80); ctx.lineTo(452, -80); ctx.lineTo(486, -44); ctx.lineTo(700, -44); ctx.stroke();
  ctx.fillStyle = 'rgba(255,226,170,0.85)'; for (let i = 0; i < 9; i++) if (i !== 3 && i !== 6) ctx.fillRect(276 + i * 19, -66, 9, 4); ctx.fillRect(340, -102, 42, 4);
  const bl = (ph, hz) => (Math.sin(t * hz + ph + (o.seed || 0)) > 0.55 ? 1 : 0.12);
  A.glow(ctx, 4, 8, 16, 16, '#ff5a4a', 0.9 * bl(0, 3.1)); A.glow(ctx, 353, -142, 14, 14, '#eaffff', 0.95 * bl(1.7, 5.3)); A.glow(ctx, 398, -112, 12, 12, '#59ff9a', 0.8 * bl(0.6, 3.1));
  if (o.brake && !(typeof campFlipBurnOn === 'function' && campFlipBurnOn(null))) { const f = 0.55 + 0.45 * Math.sin(t * 31 + (o.seed || 0)); [[20, 26], [300, 68]].forEach(([X, Y]) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * f; ctx.fillStyle = '#dff7ff'; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 34 - 10 * f, Y + 5); ctx.lineTo(X - 30, Y + 13); ctx.closePath(); ctx.fill(); ctx.restore(); A.glow(ctx, X - 6, Y + 5, 18, 12, '#bfefff', 0.5 * f); }); } // her thrusters brake her as she comes alongside
  ctx.restore();
}
// ---- Pim's poster ----
function openHookPosterRect() { const k = OPENART.INT.lockers, P = OPENHOOK.poster; return { x: k.x + k.w / k.n * P.door, y: k.y + P.dy, w: P.w, h: P.h }; } // on the far wall (wall x)
function openHookWall(ctx, s, x, t) { // (ctx is under the stage's zoom, in the wall's units; x: the camera's): after the wall and its light, before the people
  if (!s || s.phase !== 'in' || !openHookOn()) return false;
  const R = openHookPosterRect(), px = R.x - OPENART.FW * x; if (px > 1280 + 700 || px + R.w < -700) return false;
  ctx.save(); ctx.translate(px, R.y); openHookPosterPaint(ctx, R.w, R.h); ctx.restore();
  return true;
}
// the poster, in a box w by h at (0, 0): old paper gone warm and pale, folded in four once, taped at the top, one corner curling. A pilot with his visor down (no face), a fighter climbing out of a sunburst, the name, the line
function openHookPosterPaint(ctx, w, h) {
  const A = OPENART, word = k => String(typeof uiText === 'function' ? uiText(k) : k), top = word(OPENHOOK.keys.posterTop), foot = word(OPENHOOK.keys.posterFoot), red = '#c2553a', navy = '#27406a', cream = '#ecdcae';
  const sheet = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h - 11); ctx.lineTo(w - 11, h); ctx.lineTo(0, h); ctx.closePath(); }; // (the corner at the lower right has curled up)
  ctx.save(); ctx.fillStyle = 'rgba(0,6,10,0.45)'; ctx.fillRect(1.5, 2, w, h);
  sheet(); const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e4d2a2'); g.addColorStop(1, '#d2bd8a'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
  ctx.save(); ctx.translate(0, 3); // (the picture, under the name's band)
  // the sunburst
  const sx = 31, sy = 47; for (let i = 0; i < 14; i++) { const a0 = Math.PI + i * Math.PI / 14, a1 = a0 + Math.PI / 28; ctx.fillStyle = red; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a0) * 140, sy + Math.sin(a0) * 140); ctx.lineTo(sx + Math.cos(a1) * 140, sy + Math.sin(a1) * 140); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1;
  // the fighter, climbing to the right, and its trail
  ctx.strokeStyle = cream; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(44, 50); ctx.lineTo(66, 37); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(48, 54); ctx.lineTo(64, 44.5); ctx.stroke();
  ctx.fillStyle = navy; ctx.beginPath(); ctx.moveTo(89, 22.5); ctx.lineTo(72, 28); ctx.lineTo(63, 25); ctx.lineTo(66, 33); ctx.lineTo(60, 39.5); ctx.lineTo(70, 39); ctx.lineTo(78, 46); ctx.lineTo(78.5, 34.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a93a'; ctx.beginPath(); ctx.moveTo(84, 25.2); ctx.lineTo(77.5, 27.4); ctx.lineTo(79, 30); ctx.closePath(); ctx.fill();
  // the pilot: shoulders, a collar, the helmet with its stripe, the visor down, the mask
  ctx.fillStyle = navy; ctx.beginPath(); ctx.moveTo(6, h); ctx.lineTo(9, 52); ctx.quadraticCurveTo(14, 45, 24, 44); ctx.lineTo(38, 44); ctx.quadraticCurveTo(49, 45, 53, 53); ctx.lineTo(56, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a93a'; ctx.fillRect(13, 51, 9, 2.2); ctx.fillRect(41, 51, 9, 2.2); ctx.fillStyle = '#1a2c4a'; ctx.fillRect(24, 42, 14, 6);
  ctx.fillStyle = '#efe6cb'; ctx.beginPath(); ctx.arc(31, 31, 13, 0, 7); ctx.fill(); ctx.fillStyle = red; ctx.fillRect(29, 18, 4, 9);
  ctx.fillStyle = '#2a1c0c'; ctx.beginPath(); ctx.moveTo(19.5, 29); ctx.quadraticCurveTo(31, 24, 42.5, 29); ctx.lineTo(41.5, 36); ctx.quadraticCurveTo(31, 40, 20.5, 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a93a'; ctx.beginPath(); ctx.moveTo(21.5, 29.6); ctx.quadraticCurveTo(31, 26, 40.5, 29.6); ctx.lineTo(40, 31.6); ctx.quadraticCurveTo(31, 28.4, 22, 31.6); ctx.closePath(); ctx.fill(); // the light on the visor: nobody's eyes
  ctx.fillStyle = '#39404a'; ctx.beginPath(); ctx.moveTo(25, 37.5); ctx.lineTo(37, 37.5); ctx.lineTo(35, 44.5); ctx.lineTo(27, 44.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1c2026'; ctx.fillRect(29.5, 40, 3, 6);
  ctx.restore();
  // the name and the line
  ctx.fillStyle = red; ctx.fillRect(0, 2, w, 17.5); ctx.fillStyle = navy; ctx.fillRect(0, h - 11.5, w, 9);
  A.text(ctx, top, w / 2, 11.4, '900 16px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif', cream, 3.2);
  A.text(ctx, foot, w / 2 - 3, h - 6.8, '800 5.6px system-ui,-apple-system,"Segoe UI",sans-serif', cream, 0.9);
  // years on a wall: the sun has taken the colour out of it (most on the right), and it was folded in four once
  const f = ctx.createLinearGradient(0, 0, w, 0); f.addColorStop(0, 'rgba(226,222,196,0.14)'); f.addColorStop(1, 'rgba(232,228,204,0.36)'); ctx.fillStyle = f; ctx.fillRect(0, 0, w, h);
  [[w / 2, 0, w / 2, h], [0, h / 2 + 1, w, h / 2 + 1]].forEach(([a, b, c, d]) => { ctx.strokeStyle = 'rgba(255,250,228,0.4)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); ctx.strokeStyle = 'rgba(60,40,20,0.22)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a + 0.8, b + 0.8); ctx.lineTo(c + 0.8, d + 0.8); ctx.stroke(); });
  ctx.fillStyle = 'rgba(8,46,56,0.13)'; ctx.fillRect(0, 0, w, h); // the room's own light on it
  ctx.restore();
  ctx.fillStyle = 'rgba(0,6,10,0.4)'; ctx.beginPath(); ctx.moveTo(w - 11, h); ctx.lineTo(w, h - 11); ctx.lineTo(w - 12.5, h - 12.5); ctx.closePath(); ctx.fill(); // the curled corner: its shadow, then its pale back
  ctx.fillStyle = '#f3ead0'; ctx.beginPath(); ctx.moveTo(w - 11, h); ctx.lineTo(w, h - 11); ctx.lineTo(w - 9.5, h - 9.5); ctx.closePath(); ctx.fill();
  [[5, -9], [w - 5, 8]].forEach(([tx, deg]) => { ctx.save(); ctx.translate(tx, 1); ctx.rotate(deg * Math.PI / 180); ctx.fillStyle = 'rgba(240,234,204,0.72)'; ctx.fillRect(-7, -3, 14, 6); ctx.restore(); }); // two pieces of tape
  ctx.restore();
}
// ---- the bookend: the first time he comes aboard after the President has named him ----
// It is remembered in a key of its own beside the save (as the corridor scenes and the room's visit count are): the save's own fields are not touched. A campaign begun again (no 1.1 won) forgets it, so it plays once a campaign.
function openHookBackSeen() { try { return typeof localStorage !== 'undefined' && localStorage.getItem(OPENHOOK.back.store) === '1'; } catch (e) { return false; } }
function openHookBackMark() { try { localStorage.setItem(OPENHOOK.back.store, '1'); return true; } catch (e) { return false; } }
function openHookBackDue(P) {
  const B = OPENHOOK.back, won = !!(P && P.results && P.results[B.needs]);
  if (!won) { try { if (typeof localStorage !== 'undefined' && localStorage.getItem(B.store) !== null) localStorage.removeItem(B.store); } catch (e) { /* storage is optional */ } return false; } // never before the President has said it
  return openHookOn() && typeof campFlag === 'function' && !!campFlag(B.flag) && !openHookBackSeen();
}
function openHookBackLines() { // the two lines, as a talk given as data (src/opentalk.js)
  { const l13 = typeof open13BackLines === 'function' ? open13BackLines() : null; if (l13) return l13; } // THE OPENING OF 13 DEC (src/open13.js): Pim, sober, to Noor; the ship cuts in; Pim, giddy
  const B = OPENHOOK.back, K = OPENHOOK.keys, tx = k => (typeof uiText === 'function' ? String(uiText(k)) : k);
  return [{ who: 'ship', key: K.back1, text: tx(K.back1), pauseAt: B.pauseAt, pause: B.pause }, { who: 'pim', key: K.back2, text: tx(K.back2), gap: B.linger }];
}
// the ready room's own scene (src/readyroomlook.js): rrlEnter asks openHookBackDue and leaves the pilot's line out; rrlTick calls this each frame with how much of the room's foot is on show (a: 0 when a page is open or the door is taken)
function openHookBackTick(sc, R, time, a) {
  const X = R && R.hookBack, bub = typeof talkBubbleOn === 'function' && talkBubbleOn() && typeof talkBubbleTalk === 'function' && typeof TALKBUBBLE === 'object', T = bub ? talkBubbleTalk() : typeof window !== 'undefined' ? window.OPENTALK : null; if (!X || X.over || !T) return false; // (bub: THE SPEECH BUBBLE, src/talkbubble.js: each line by its speaker's head; ?talkbubble=0: the band, as before)
  const dt = X.at == null ? 0 : Math.max(0, Math.min(100, time - X.at)); X.at = time; X.t = (X.t || 0) + dt;
  const end = () => { X.over = true; if (X.on) { try { T.leave(); } catch (e) {} if (typeof openVoiceEnd === 'function') { try { openVoiceEnd(); } catch (e) {} } } X.on = false; };
  if (a < 0.999) { if (X.on || X.t > 0) end(); return false; } // he has gone on (a page, the door): it is not said over that; said in full another time unless Pim's line had come up
  if (!X.on) {
    if (X.t < OPENHOOK.back.delay) return false;
    const who = R.who || {}, lines = openHookBackLines(); X.n = lines.length; const talk = { id: 'hookback', lines, hint: ' ', at: w => (who[w] ? { x: Math.max(240, Math.min(1040, who[w].x)), y: 540 } : null) };
    if (bub && T === TALKBUBBLE && R.rrl && R.rrl.L && typeof rrlBubble === 'function') { const L = R.rrl.L, ask = w => rrlBubble(L, { who: w, name: '', text: '' }), D = typeof RRLOOK === 'object' ? RRLOOK.depth + 0.3 : 79.7; Object.assign(talk, { head: w => ask(w).head, heads: () => ask('').heads, keep: () => ask('').keep, at: null, make: { depth: D, step: 0.005, free: true, hint: false } }); } // (the room's own answers for a bubble, and its own layers: the ship has no place in this room, so its box is at the foot with no tail)
    const ok = T.enter({ scene: sc, layer: null }, talk); // (a short mark at the band's end toward one who stands past it, as the room's own line has)
    if (!ok) { X.over = true; return false; } X.on = true;
  }
  let d = dt; if (typeof openVoiceStep === 'function' && typeof T.now === 'function') { try { d = openVoiceStep(T.now(), dt, typeof performance !== 'undefined' ? performance.now() : time); } catch (e) { d = dt; } }
  T.update(d);
  const o = typeof OT === 'object' && OT ? OT.o : null, D = typeof RRLOOK === 'object' ? RRLOOK.depth + 0.3 : 79.7; if (o && !o.dead) [o.g, o.img, o.name, o.role, o.words, o.hint].forEach((q, i) => { if (q && q.depth >= 400 && q.setDepth) q.setDepth(D + (i ? 0.01 : 0)); }); // (in the room's own layers, under its pages, where its own line is)
  const now = typeof T.now === 'function' ? T.now() : null;
  if (!X.marked && (T.done() || (now && now.i >= (X.n || 2) - 1))) { X.marked = true; openHookBackMark(); } // once Pim's line (the last) is up it has been said
  if (T.done()) end();
  return true;
}
if (typeof window !== 'undefined') window.OPENHOOK = OPENHOOK;
