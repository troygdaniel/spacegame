// ---------- ACE FLIGHT, THE LOOK (card orch-ace-flight; Troy, 16 Dec 2026: "make the flying AMAZING"): the manoeuvres of src/aceflight.js as a camera straight above sees them ----------
// Seen from straight above a ship has three things that say what it is doing, and all three follow the manoeuvre the sim says it is in:
//   ROLL     the wings' width goes with the cosine of the roll (edge-on it is a sliver), right round: past a quarter turn the belly shows, darker and with no canopy. A turn banks him, a break turn puts him nearly on edge, a barrel roll goes right round.
//   LENGTH   standing on its tail or diving on its nose in a loop the hull is drawn short: it shortens, shows its belly and comes out long again the other way.
//   HEIGHT   up a loop or a yo-yo he comes toward you (larger, his shadow farther off); in a split-S he goes down (smaller, darker).
// And what he leaves behind: a long thin stream in his side's colour, so a chase reads as one line after another; in a hard move a ribbon off EACH WING TIP, so a roll leaves two strands wound round each other; and in the flip and burn one long flame.
// PICTURE ONLY: the sim is read (u.ace, places, headings) and never written; no random number, no sound, no word. The stream is under the ships, and under the cruiser. Nothing here is drawn for the ship whose stick he holds: the frame he takes it, the roll, the
// height and the length are gone (its own look, src/look3d.js, goes on). With no motion wanted the ships only bank in a turn: no roll right round, no height, no ribbons.
// The switch is the flight's own (campAceOn, src/aceflight.js). Off: nothing is made and nothing is drawn.
//   campAceWant(C, u)              PURE: what the manoeuvre looks like now: { roll (rad, right wing down is +), len (1: level, toward 0: on its tail), h (-1 to 1), hard (0 to 1), burn (0 to 1), snap (the belly turned over at the steepest: no roll between), axis (where his right wing points over a loop: it does not turn, the nose does) }, or null
//   campAceEase(s, want, dt)       PURE: one ship's picture state s { roll, len, h, hard, burn } eased toward it over dt ms
//   campAceLookStep(scene, u)      the state of one ship this frame, or null; asked by the painter and by campAceLookShip, stepped once a frame
//   campAceLookRoll(scene, u, st, o)   from look3dSync (src/look3dpaint.js): the roll, the flaps, the flame and the shadow of Troy's own fighters
//   campAceLookShip(scene, u, sp)  from the scene's sync, after the other looks: the sprite's width, length, size and shade
//   campAceLookFrame(scene)        once a frame, after the ships: the streams, the ribbons and the flames
const CAMPACELOOK = {
  bank: 1.2, hardBank: 1.42,            // rad: how far a ship lies over in a full turn, and in a hard one (it was 0.7 at the most)
  up: 0.55, down: 0.28,                 // how much larger at the top of a loop, how much smaller at the bottom of a split-S
  thin: 0.14,                           // the sliver's least width
  quick: 17, slow: 6,                   // a second: how quickly the roll and the height follow
  belly: 0x8090a8, deep: 0x9aa4b8,      // the shade of a belly, and of a ship low down
  step: 34, life: 1700, tipLife: 1150,  // ms between two points of a stream, and how long the stream and the ribbons last
  w: 2.3, a: 0.5, tipW: 1.7, tipA: 0.85, tip: 0.3, tail: 0.42, // widths (screen px) and strengths at the ship; where the wing tip and the tail are (of the hull's length)
  min: 60, jump: 260, cap: 44, depth: 3.55,
  flame: { len: 1.7, wid: 0.3, a: 0.8, color: 0x8fdcff, foe: 0xff9ad0, hot: 0xffffff },
  tips: { wedge: 0xd8f4ff, kara: 0x6ff0d8, apollo: 0xffb347 }, // each pilot's own ribbons: Hale's pale blue, Noor's teal, Pim's orange
  foeTip: 0xffc4e2
};
const campAceSmooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function campAceWant(C, u) {
  const A = u && u.ace, K = CAMP.ace, L = CAMPACELOOK; if (!A || C.t - A.at > 120) return null;
  const s = (C.t - A.t0) / 1000, p = A.dur > 0 ? Math.max(0, Math.min(1, s * 1000 / A.dur)) : 0, full = Math.max(0.1, (A.nums ? A.nums.turn : u.turn) * K.turn), w = Math.max(-1.6, Math.min(1.6, (A.w || 0) / full)), o = { roll: Math.max(-1, Math.min(1, w / 1.15)) * L.bank, len: 1, h: 0, hard: Math.max(0, Math.min(1, (Math.abs(w) - 0.75) * 1.6)), burn: 0, snap: false, axis: null };
  const mv = A.mv, sd = A.side || 1;
  if (mv === 'break' || mv === 'hook') { o.roll = Math.max(-1, Math.min(1, w / 1.1)) * L.hardBank; o.hard = Math.max(o.hard, Math.min(1, Math.abs(w))); }
  else if (mv === 'roll') { const e = 0.55 * campAceSmooth(p) + 0.45 * p; o.roll = sd * 2 * Math.PI * e; o.h = 0.45 * Math.sin(Math.PI * p); o.hard = 1; }
  else if (mv === 'weave') { o.roll = Math.max(-1, Math.min(1, w)) * L.hardBank; o.hard = 0.6; }
  else if (mv === 'yoyo') { const q = Math.min(1, p / 0.75); o.roll = sd * 2.3 * Math.sin(Math.PI * q); o.h = 0.8 * Math.sin(Math.PI * Math.min(1, p / 0.85)); o.len = 1 - 0.3 * Math.sin(Math.PI * Math.min(1, p / 0.45)) * (p < 0.45 ? 1 : 0); o.hard = 0.8; }
  else if (mv === 'scissors') { o.roll = Math.max(-1, Math.min(1, w / 0.9)) * L.hardBank; o.h = 0.35 * sd * Math.sin(Math.PI * s / K.scissorT); o.hard = 0.9; }
  else if (mv === 'merge') { const M = A.mate ? C.by[A.mate] : null, d = M ? Math.hypot(M.x - u.x, M.y - u.y) : 1e9; if (d < 230) { o.roll = L.hardBank * campAceSmooth((230 - d) / 120); o.hard = 0.7; } }
  else if (mv === 'flip') { o.burn = s > 0.25 ? 1 : 0; o.roll = sd * 0.5 * Math.sin(Math.PI * Math.min(1, s / 0.5)); o.hard = 0; } // (the tail goes round: a ribbon would be a knot)
  else if (mv === 'dive') { o.burn = 0.45; o.hard = Math.max(o.hard, 0.5); }
  else if (mv === 'extend') o.burn = 0.35;
  else if (mv === 'immel' || mv === 'split' || mv === 'loop') { // the circle of campAceFly: a is how far round it he is
    const q0 = mv === 'split' ? K.half : 0, q = Math.max(0, Math.min(1, (s - q0) / (A.loop || 1))), a = q * (mv === 'loop' ? 2 : 1) * Math.PI, c = Math.cos(a), n = Math.sin(a) * Math.sin(K.lean), up = (1 - c) / 2;
    o.len = Math.hypot(c, n); o.hard = 1;
    if (mv === 'loop') { o.roll = c < 0 ? Math.PI : 0; o.h = up; o.snap = true; }
    else if (mv === 'immel') { const r = Math.max(0, s - A.loop) / K.half; if (r > 0) { o.roll = Math.PI + sd * Math.PI * campAceSmooth(r); o.h = 1 - 0.25 * r; } else { o.roll = c < 0 ? Math.PI : 0; o.h = up; o.snap = true; } } // upright again at the top
    else if (s < K.half) { o.roll = sd * Math.PI * campAceSmooth(s / K.half); o.h = 0.15 * Math.sin(Math.PI * s / K.half); }                        // on its back, then down
    else { o.roll = c > 0 ? Math.PI : 0; o.h = -up; o.snap = true; }
    if (o.snap) o.axis = A.h0 + (mv === 'split' ? -1 : 1) * Math.PI / 2;
  }
  return o;
}
function campAceEase(s, want, dt) {
  const L = CAMPACELOOK, h = Math.max(0, Math.min(250, dt)) / 1000, kq = 1 - Math.exp(-L.quick * h), ks = 1 - Math.exp(-L.slow * h), wr = a => Math.atan2(Math.sin(a), Math.cos(a));
  const jump = want.snap && Math.abs(wr(want.roll - s.roll)) > 2.2; s.roll = jump ? want.roll : wr(s.roll + wr(want.roll - s.roll) * kq); s.len += (want.len - s.len) * (want.snap ? 1 : kq); s.h += (want.h - s.h) * (want.snap ? Math.max(ks, 0.4) : ks); s.hard += (want.hard - s.hard) * kq; s.burn += (want.burn - s.burn) * kq;
  return s;
}
const campAceBanks = (scene, u) => { const s = scene && scene._ace && scene._ace.ok === true && u && scene._ace.by[u.id]; return !!(s && s.on && s.flies); }; // is he drawn banking by this file now? (src/campturnjets.js asks)
function campAceLookKeep(scene) { // the picture's own state, made new for a new battle; the Graphics is kept while its scene lives (ok: made here; a test's stand-in scene that answers every name with itself has no true)
  let Q = scene._ace; if (Q && Q.ok === true && Q.C === scene.camp) return Q;
  const g = Q && Q.ok === true && Q.g && Q.g.scene ? Q.g : null; if (g) g.clear();
  Q = scene._ace = { ok: true, C: scene.camp, by: {}, g, drawn: false }; return Q;
}
function campAceLookStep(scene, u) {
  if (!scene || !scene.camp || typeof campAceOn !== 'function' || !campAceOn() || !u || CAMP.ace.kinds.indexOf(u.kind) < 0) return null;
  const C = scene.camp, Q = campAceLookKeep(scene); let s = Q.by[u.id];
  if (campDogByHand(u)) { if (s) s.on = false; return null; }                        // his hand: at once
  if (!s) s = Q.by[u.id] = { roll: 0, len: 1, h: 0, hard: 0, burn: 0, t: C.t, on: false, rot: u.rot, rate: 0, pts: [] };
  const dt = C.t - s.t; if (dt <= 0 && s.t === C.t && s.seen) return s.on ? s : null; s.seen = true;
  const still = typeof campJuiceStill === 'function' && campJuiceStill(), d = Math.atan2(Math.sin(u.rot - s.rot), Math.cos(u.rot - s.rot)); if (dt > 0) s.rate += (d / (dt / 1000) - s.rate) * Math.min(1, dt / 90); s.rot = u.rot; s.t = C.t;
  let want = campAceWant(C, u); const flies = !!want;
  if (!want) want = { roll: Math.max(-1, Math.min(1, s.rate / Math.max(0.5, u.turn * 1.3))) * 0.8, len: 1, h: 0, hard: 0, burn: 0, snap: false };  // flying something else (a formation, an attack on his own ship): it banks with its turn
  if (still) want = { roll: Math.max(-0.7, Math.min(0.7, flies ? (u.ace.w || 0) / 4 : want.roll)), len: 1, h: 0, hard: 0, burn: 0, snap: false };
  if (!s.on) { s.on = true; s.roll = 0; s.len = 1; s.h = 0; }
  campAceEase(s, want, dt > 0 ? dt : 16); s.flies = flies; const ax = typeof want.axis === 'number', k = s.wx === undefined ? 1 : 1 - Math.exp(-28 * Math.min(250, dt) / 1000), tx = ax ? Math.cos(want.axis) : -Math.sin(u.rot) * Math.cos(s.roll), ty = ax ? Math.sin(want.axis) : Math.cos(u.rot) * Math.cos(s.roll);
  s.wx = (s.wx || 0) + (tx - (s.wx || 0)) * k; s.wy = (s.wy || 0) + (ty - (s.wy || 0)) * k; return s; // (wx, wy: the way his right wing points, as seen from above: the ribbons come off its two ends)
}
function campAceLookRoll(scene, u, st, o) {
  const s = u.kind === 'fighter' ? campAceLookStep(scene, u) : null; if (!s || !(u.order || u.ace)) return;
  if (!s.flies && Math.abs(s.h) < 0.05 && Math.abs(s.roll) < 0.9) return;           // in formation, level: his own look as it was
  st.roll = s.roll; if (s.burn > 0.1) st.thrust = Math.max(st.thrust || 0, s.burn);
  if (s.h > 0.02 && o && o.sh) o.sh = look3dShadow(u.rot, (o.alt === undefined ? 1 : o.alt) + s.h, look3dSize('fighter').L, false); // higher: the shadow falls farther off
}
const campAceShade = s => { const c = Math.cos(s.roll), mix = (a, b, k) => { const m = sh => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * k); return (m(16) << 16) | (m(8) << 8) | m(0); }; return mix(mix(0xffffff, CAMPACELOOK.belly, Math.max(0, Math.min(1, -c * 1.6))), CAMPACELOOK.deep, Math.max(0, Math.min(1, -s.h))); }; // PURE
function campAceLookShip(scene, u, sp) {
  const s = campAceLookStep(scene, u), L = CAMPACELOOK, flat = sp && sp._l3 !== true; if (!sp) return;
  if (sp._fz) { if (sp._ace) campAceLookBack(u, sp, flat); return; }                 // far out a ship is its sign: no roll
  const lift = s ? 1 + (s.h > 0 ? L.up : L.down) * s.h : 1, wide = s && flat ? Math.cos(s.roll) : 1;
  if (!s || (Math.abs(lift - 1) < 0.004 && s.len > 0.996 && Math.abs(wide) > 0.996 && (flat || Math.cos(s.roll) > 0.2))) { if (sp._ace) campAceLookBack(u, sp, flat); return; }
  sp._ace = true;
  if (flat) { const b = campAceBase(u, sp); sp.setScale(b * s.len * lift, b * lift * (wide < 0 ? -1 : 1) * Math.max(L.thin, Math.abs(wide))); } else sp.setScale(sp.scaleX * s.len * lift, sp.scaleY * lift); // (his own fighters are painted rolled: src/look3dpaint.js)
  if (sp.setTint && (!flat || sp._sl)) { const t = campAceShade(s); if (t !== 0xffffff) { sp.setTint(t); sp._aceT = true; } else if (sp._aceT) { sp.clearTint(); sp._aceT = false; } }
}
const campAceBase = (u, sp) => { const look = (typeof campLookOf === 'function' && campLookOf(u.kind)) || { scale: 1 }; return (sp._ls || look.scale) * (sp._k > 1 ? sp._k : 1); }; // the scale the other looks gave it
function campAceLookBack(u, sp, flat) { sp._ace = false; if (flat) sp.setScale(campAceBase(u, sp)); if (sp._aceT) { sp.clearTint(); sp._aceT = false; } }
function campAceLen(scene, u, sp) { const t = CAMP.size[u.kind], l = t && t.len > 0 ? t.len : typeof slookLen === 'function' ? slookLen(u.kind) : 26; return l * (sp && sp._k > 1 ? sp._k : 1); }
function campAceLookFrame(scene) {
  if (!scene || !scene.camp || !scene.sp || !scene.add || typeof campAceOn !== 'function') return;
  const C = scene.camp, L = CAMPACELOOK, Q = campAceLookKeep(scene), off = !campAceOn() || scene.mode !== 'play' || scene.mp || (typeof campJuiceStill === 'function' && campJuiceStill());
  if (off) { if (Q.g && Q.drawn) { Q.g.clear(); Q.drawn = false; } if (!campAceOn()) { Q.by = {}; } else Object.keys(Q.by).forEach(id => { Q.by[id].pts.length = 0; }); return; }
  if (!Q.g || (Q.g.active === false && !Q.g.scene)) { const g = scene.add.graphics(); if (!g || typeof g.lineBetween !== 'function') return; g.setDepth(L.depth); if (g.setBlendMode) g.setBlendMode('ADD'); Q.g = g; }
  const g = Q.g, cam = scene.cameras && scene.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, px = z < 1 ? 1 / z : 1; g.clear(); Q.drawn = true; let n = 0;
  Object.keys(Q.by).forEach(id => {
    const s = Q.by[id], u = C.by[id], sp = scene.sp[id], P = s.pts; let tail = null;
    if (u && u.hp > 0 && !u.docked && sp && sp.visible !== false && s.on && s.flies && (u.team === 'earth' || typeof campSeen !== 'function' || campSeen(C, u))) {
      const len = campAceLen(scene, u, sp), lift = 1 + (s.h > 0 ? L.up : L.down) * s.h, c = Math.cos(u.rot), q = Math.sin(u.rot), v = Math.hypot(u.vx, u.vy), bx = u.x - c * len * L.tail * lift * s.len, by = u.y - q * len * L.tail * lift * s.len, ty = len * L.tip * lift, tx = -len * 0.16 * lift * s.len, wc = s.wx, ws = s.wy, back = v > 20 ? len * L.tail * lift * s.len * Math.max(0, (u.vx * c + u.vy * q) / v) / v : 0; // (back: the stream leaves him along his path, so it has no kink when he spins round)
      tail = { x: u.x - u.vx * back, y: u.y - u.vy * back, lx: u.x + tx * c + ty * wc, ly: u.y + tx * q + ty * ws, rx: u.x + tx * c - ty * wc, ry: u.y + tx * q - ty * ws, t: C.t, k: Math.max(0, Math.min(1, (v - L.min) / 120)), hard: s.hard };
      const e = P[P.length - 1]; if (e && Math.hypot(e.x - bx, e.y - by) > L.jump) P.length = 0;
      if (!P.length || C.t - P[P.length - 1].t >= L.step) P.push(tail);
      s.color = typeof campJuiceTrailColor === 'function' ? campJuiceTrailColor(u) : 0x6fd6ff; s.tipC = u.team === 'earth' ? L.tips[u.pilot] || 0xd8f4ff : L.foeTip;
      if (s.burn > 0.08) { const F = L.flame, fl = 0.88 + 0.12 * Math.sin(C.t / 29), ln = len * F.len * s.burn * fl, wd = Math.max(len * F.wid, 4 * px) * (0.5 + 0.5 * s.burn), tri = (l, w, a, col) => { g.fillStyle(col, a); g.fillTriangle(bx - c * l, by - q * l, bx - q * w / 2, by + c * w / 2, bx + q * w / 2, by - c * w / 2); }; tri(ln, wd, F.a * 0.55, u.team === 'earth' ? F.color : F.foe); tri(ln * 0.6, wd * 0.5, F.a * s.burn, F.hot); }
    }
    while (P.length && C.t - P[0].t > L.life) P.shift();
    if (!P.length) { if (!u || u.hp <= 0) delete Q.by[id]; return; }
    if (++n > L.cap) return; let a = tail || P[P.length - 1];
    for (let i = P.length - 1; i >= 0; i--) {
      const b = P[i]; if (b === a) continue; const age = (C.t - b.t) / L.life, f = 1 - age, ta = 1 - (C.t - b.t) / L.tipLife;
      if (b.k > 0 && f > 0) { g.lineStyle(L.w * px * (0.3 + 0.7 * f), s.color, L.a * b.k * f * (0.7 + 0.3 * b.hard)); g.lineBetween(a.x, a.y, b.x, b.y); }
      const hd = Math.min(a.hard, b.hard); if (hd > 0.12 && ta > 0) { g.lineStyle(L.tipW * px * (0.35 + 0.65 * ta), s.tipC, L.tipA * hd * ta * Math.sqrt(ta)); g.lineBetween(a.lx, a.ly, b.lx, b.ly); g.lineBetween(a.rx, a.ry, b.rx, b.ry); }
      a = b;
    }
  });
}
