// ---------- ACE FLIGHT, THE LOOK (card orch-ace-flight; Troy, 16 Dec 2026: "make the flying AMAZING"): the manoeuvres of src/aceflight.js as a camera straight above sees them ----------
// Seen from straight above a ship has three things that say what it is doing, and all three follow the manoeuvre the sim says it is in:
//   ROLL     right round: edge-on you see his side, past a quarter turn his belly. A turn banks him, a break turn puts him nearly on edge, a barrel roll goes right round.
//   LENGTH   standing on its tail or diving on its nose in a loop the hull is seen from an end: its nose or its engines, with the whole span of the wings.
//   HEIGHT   up a loop or a yo-yo he comes toward you (larger, his shadow farther off); in a split-S he goes down (smaller, darker).
// And what he leaves behind: a long thin stream in his side's colour, so a chase reads as one line after another; in a hard move a ribbon off EACH WING TIP, so a roll leaves two strands wound round each other; and in the flip and burn one long flame.
// PICTURE ONLY: the sim is read (u.ace, places, headings) and never written; no random number, no sound, no word. The stream is under the ships, and under the cruiser. Nothing here is drawn for the ship whose stick he holds: the frame he takes it, the roll, the
// height and the length are gone (its own look, src/look3d.js, goes on). With no motion wanted the ships only bank in a turn: no roll right round, no height, no ribbons.
// THE BODY (round 2, card run-ace-flight-2; Troy: "the fighter .. is really thin when it turns and flips"): the ship is a solid shape turned the true way round (src/aceflightbody.js), never a picture squashed flat. So what this file keeps of each ship is one
// ATTITUDE (s.m: where the nose, the right wing and the top point), and it is never eased behind the manoeuvre: when one move gives way to the next, the difference between the two is carried over and dies away like a weight on a spring (campAceFollow), so
// nothing snaps and nothing trembles. A bank follows the turn with the weight of the craft; before a hard turn or a roll he leans a little the other way first.
// The switch is the flight's own (campAceOn, src/aceflight.js). Off: nothing is made and nothing is drawn.
//   campAceWant(C, u)              PURE: what the manoeuvre looks like now: { roll (rad, right wing down is +), len (1: level, toward 0: on its tail), h (-1 to 1), hard (0 to 1), burn (0 to 1), soft (the bank follows the turn: it is given the craft's weight), pitch (rad, nose up), arc (over a loop: the attitude itself) }, or null
//   campAceFollow(s, W, key, dt)   PURE: the attitude s.m carried on to W over dt seconds; key: what he is doing (a new one may begin anywhere)
//   campAceEase(s, want, dt)       PURE: one ship's height, ribbons and burn eased toward it over dt ms
//   campAceLookStep(scene, u)      the state of one ship this frame, or null; asked by the painter and by campAceLookShip, stepped once a frame
//   campAceLookRoll(scene, u, st, o)   from look3dSync (src/look3dpaint.js): the roll, the flaps, the flame and the shadow of Troy's own fighters
//   campAceLookShip(scene, u, sp)  from the scene's sync, after the other looks: the sprite's width, length, size and shade
//   campAceLookFrame(scene)        once a frame, after the ships: the streams, the ribbons and the flames
const CAMPACELOOK = {
  bank: 1.2, hardBank: 1.42,            // rad: how far a ship lies over in a full turn, and in a hard one (it was 0.7 at the most)
  up: 0.55, down: 0.28,                 // how much larger at the top of a loop, how much smaller at the bottom of a split-S
  thin: 0.36,                           // a picture with no solid shape (the old pictures, the flat look off): a ship is this share of its width high, so its side is this wide
  bankW: 10, bankZ: 0.78, settle: 8.5,  // a bank follows the turn like a spring (rad/s, damping); how quickly the step from one move to the next dies away (rad/s)
  lead: 0.55, leadT: 0.13,              // before a hard turn: how far (rad) he leans the other way, and for how long (s)
  quick: 17, high: 7,                   // a second: how quickly the ribbons and the flame, and the height, follow
  show: { nose: 0.84, roll: 1.05 },     // in a loop, at the steepest: the share of the true steepness he is drawn at, and how far (rad) he is rolled so that he shows his wings
  belly: 0x8090a8, deep: 0x9aa4b8,      // the shade of a belly, and of a ship low down
  step: 34, life: 1700, tipLife: 1150,  // ms between two points of a stream, and how long the stream and the ribbons last
  w: 2.3, a: 0.5, tipW: 1.7, tipA: 0.85, tip: 0.3, tail: 0.42, // widths (screen px) and strengths at the ship; where the wing tip and the tail are (of the hull's length)
  min: 60, jump: 260, cap: 44, depth: 3.55,
  flame: { len: 1.7, wid: 0.3, a: 0.8, color: 0x8fdcff, foe: 0xff9ad0, hot: 0xffffff },
  tips: { wedge: 0xd8f4ff, kara: 0x6ff0d8, apollo: 0xffb347 }, // each pilot's own ribbons: Hale's pale blue, Noor's teal, Pim's orange
  foeTip: 0xffc4e2
};
const campAceSmooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function campAceRoll(p, wind) { const q = Math.max(0, Math.min(1, (p - 0.1) / 0.86)), e = q * q * q * (q * (6 * q - 15) + 10), w = p < 0.3 ? Math.sin(Math.PI * p / 0.3) : 0; return 2 * Math.PI * e - wind * w * w; } // PURE: a whole roll at p (0 to 1) of its time: a small lean the other way, round, and a soft stop
function campAceArc(A, a, down) { // the attitude at the angle a round the circle of campAceFly (src/aceflight.js): the nose along it, the wings across it, the top toward its middle
  const c = Math.cos(A.h0), n = Math.sin(A.h0), l = Math.sin(CAMP.ace.lean) * (A.side || 1), z = (down ? -1 : 1) * Math.cos(CAMP.ace.lean), D = [-n * l, c * l, z], k = Math.cos(a), s = Math.sin(a), f = [c * k + D[0] * s, n * k + D[1] * s, D[2] * s], u = [D[0] * k - c * s, D[1] * k - n * s, D[2] * k];
  const q = campBodyAngles([f[0], f[1], f[2], 0, 0, u[0] * f[1] - u[1] * f[0], 0, 0, u[2]]), v = CAMPACELOOK.show; return campBodyFrom(q.h, q.p * v.nose, q.r + Math.sign(l) * -v.roll * s * s); // at the steepest he is turned a little to the camera: his wings spread and his top or his belly seen, not the bare line of a ship nose on
}
function campAceWant(C, u) {
  const A = u && u.ace, K = CAMP.ace, L = CAMPACELOOK; if (!A || C.t - A.at > 120) return null;
  const s = (C.t - A.t0) / 1000, p = A.dur > 0 ? Math.max(0, Math.min(1, s * 1000 / A.dur)) : 0, full = Math.max(0.1, (A.nums ? A.nums.turn : u.turn) * K.turn), w = Math.max(-1.6, Math.min(1.6, (A.w || 0) / full)), o = { roll: Math.max(-1, Math.min(1, w / 1.15)) * L.bank, len: 1, h: 0, hard: Math.max(0, Math.min(1, (Math.abs(w) - 0.75) * 1.6)), burn: 0, soft: true, pitch: 0, arc: null };
  const mv = A.mv, sd = A.side || 1, lead = s < L.leadT;
  if (mv === 'break' || mv === 'hook') { o.roll = lead && mv === 'break' ? -sd * L.lead : Math.max(-1, Math.min(1, w / 1.1)) * L.hardBank; o.hard = Math.max(o.hard, Math.min(1, Math.abs(w))); }
  else if (mv === 'roll') { o.roll = sd * campAceRoll(p, 0.32); o.soft = false; o.h = 0.45 * Math.sin(Math.PI * p); o.hard = 1; }
  else if (mv === 'weave') { o.roll = Math.max(-1, Math.min(1, w)) * L.hardBank; o.hard = 0.6; }
  else if (mv === 'yoyo') { const q = Math.min(1, p / 0.8), up = Math.min(1, p / 0.5), dn = Math.max(0, (p - 0.5) / 0.5); o.roll = sd * 2.1 * Math.pow(Math.sin(Math.PI * q), 2); o.soft = false; o.pitch = 0.75 * Math.pow(Math.sin(Math.PI * up), 2) - 0.6 * Math.pow(Math.sin(Math.PI * dn), 2); o.len = Math.cos(o.pitch); o.h = 0.8 * Math.sin(Math.PI * Math.min(1, p / 0.85)); o.hard = 0.8; } // nose up and over the top, then down across the corner
  else if (mv === 'scissors') { o.roll = Math.max(-1, Math.min(1, w / 0.9)) * L.hardBank; o.h = 0.35 * sd * Math.sin(Math.PI * s / K.scissorT); o.hard = 0.9; }
  else if (mv === 'merge') { const M = A.mate ? C.by[A.mate] : null, d = M ? Math.hypot(M.x - u.x, M.y - u.y) : 1e9; if (d < 230) { o.roll = L.hardBank * campAceSmooth((230 - d) / 120); o.hard = 0.7; } }
  else if (mv === 'flip') { o.burn = s > 0.25 ? 1 : 0; o.roll = sd * 0.5 * Math.sin(Math.PI * Math.min(1, s / 0.5)); o.hard = 0; } // (the tail goes round: a ribbon would be a knot)
  else if (mv === 'dive') { o.burn = 0.45; o.hard = Math.max(o.hard, 0.5); }
  else if (mv === 'extend') o.burn = 0.35;
  else if (mv === 'immel' || mv === 'split' || mv === 'loop') { // the circle of campAceFly: a is how far round it he is
    const dn = mv === 'split', a = campAceAngle(A, s), c = Math.cos(a), n = Math.sin(a) * Math.sin(K.lean), up = (1 - c) / 2, lev = M => campBodyAngles(M).r, way = r => { const q = Math.atan2(Math.sin(r), Math.cos(r)); return sd > 0 ? (q < 0 ? q + 2 * Math.PI : q) : (q > 0 ? q - 2 * Math.PI : q); }; // (way: the same roll, told the way round he rolls)
    o.soft = false; o.len = Math.hypot(c, n); o.hard = 1; o.roll = c < 0 ? Math.PI : 0; o.h = dn ? -up : up; let r = -1;
    if (mv === 'immel' && (r = (s - A.loop) / K.half) > 0) { const r0 = way(lev(campAceArc(A, Math.PI, false))); o.roll = r0 + (sd * 2 * Math.PI - r0) * campAceSmooth(r); o.len = 1; o.h = 1 - 0.25 * Math.min(1, r); }  // at the top he rolls upright
    else if (dn && s < K.half) { o.roll = way(lev(campAceArc(A, 0, true))) * campAceSmooth(s / K.half) - sd * 0.22 * Math.pow(Math.sin(Math.PI * Math.min(1, s / (K.half * 0.45))), 2); o.len = 1; o.h = 0.15 * Math.sin(Math.PI * s / K.half); } // on his back, then down
    else { if (dn) o.roll = c > 0 ? Math.PI : 0; o.arc = campAceArc(A, a, dn); }
  }
  return o;
}
function campAceFollow(s, W, key, dt, hr) { // hr: how fast the ship itself is turning now (rad/s)
  // what he is doing gives an attitude W that is right at every moment; only where one thing gives way to another is there a step, and that step (s.e, with its speed s.ev) is what dies away, with the craft's weight
  const turn = (A, B) => campBodyLog(campBodyDiff(A, B)), far = v => Math.hypot(v[0], v[1], v[2]), w = CAMPACELOOK.settle;
  if (!s.m || !s.W) { s.m = s.W = W; s.e = [0, 0, 0]; s.ev = [0, 0, 0]; s.key = key; return s; }
  const step = far(turn(s.W, W)), was = s.m;
  if (step > 20 * dt + 0.2 || (key !== s.key && step > 0.01)) { s.e = turn(W, s.m); const q = s.m, v = (s.wv || [0, 0, 0]).map((x, i) => x - (hr || 0) * q[2 + i * 3]), n = Math.max(1, far(v) / 7); s.ev = [v[0] / n, v[1] / n, v[2] / n]; }
  const x = Math.exp(-w * dt); for (let i = 0; i < 3; i++) { const j = s.ev[i] + w * s.e[i]; s.e[i] = (s.e[i] + j * dt) * x; s.ev[i] = (s.ev[i] - w * j * dt) * x; }
  s.W = W; s.key = key; s.m = far(s.e) > 1e-4 ? campBodyMul(W, campBodyExp(s.e)) : W; const v = turn(was, s.m); if (dt > 0) s.wv = [v[0] / dt, v[1] / dt, v[2] / dt]; return s;
}
function campAceEase(s, want, dt) {
  const L = CAMPACELOOK, h = Math.max(0, Math.min(250, dt)) / 1000, kq = 1 - Math.exp(-L.quick * h), n = Math.max(1, Math.ceil(h / 0.02)), hh = h / n;
  for (let i = 0; i < n; i++) { s.hv += (L.high * L.high * (want.h - s.h) - 2 * L.high * s.hv) * hh; s.h += s.hv * hh; } // (the height has weight too)
  s.hard += (want.hard - s.hard) * kq; s.burn += (want.burn - s.burn) * kq; return s;
}
const campAceBanks = (scene, u) => { const s = scene && scene._ace && scene._ace.ok === true && u && scene._ace.by[u.id]; return !!(s && s.on && s.flies); }; // is he drawn banking by this file now? (src/campturnjets.js asks)
function campAceLookKeep(scene) { // the picture's own state, made new for a new battle; the Graphics is kept while its scene lives (ok: made here; a test's stand-in scene that answers every name with itself has no true)
  let Q = scene._ace; if (Q && Q.ok === true && Q.C === scene.camp) return Q;
  const g = Q && Q.ok === true && Q.g && Q.g.scene ? Q.g : null; if (g) g.clear();
  Q = scene._ace = { ok: true, C: scene.camp, by: {}, g, drawn: false }; return Q;
}
function campAceLookStep(scene, u, own) { // own: the bank his own picture has now (a painted fighter that flies in formation: src/look3d.js look3dStep)
  if (!scene || !scene.camp || typeof campAceOn !== 'function' || !campAceOn() || !u || CAMP.ace.kinds.indexOf(u.kind) < 0) return null;
  const C = scene.camp, Q = campAceLookKeep(scene), L = CAMPACELOOK; let s = Q.by[u.id];
  if (campDogByHand(u)) { if (s) { s.on = false; s.m = null; } return null; }       // his hand: at once
  if (!s) s = Q.by[u.id] = { m: null, roll: 0, len: 1, h: 0, hv: 0, hard: 0, burn: 0, b: 0, bv: 0, t: C.t, on: false, rot: u.rot, rate: 0, pts: [] };
  const dt = C.t - s.t, r0 = s.rot; if (dt <= 0 && s.t === C.t && s.seen) return s.on ? s : null; s.seen = true;
  const still = typeof campJuiceStill === 'function' && campJuiceStill(), d = Math.atan2(Math.sin(u.rot - s.rot), Math.cos(u.rot - s.rot)); if (dt > 0) s.rate += (d / (dt / 1000) - s.rate) * Math.min(1, dt / 90); s.rot = u.rot; s.t = C.t;
  let want = campAceWant(C, u); const flies = !!want, calm = typeof own === 'number';
  if (!want) want = { roll: calm ? own : Math.max(-1, Math.min(1, s.rate / Math.max(0.5, u.turn * 1.3))) * 0.8, len: 1, h: 0, hard: 0, burn: 0, soft: !calm, pitch: 0, arc: null };  // flying something else (a formation, an attack on his own ship): it banks with its turn
  if (still) want = { roll: Math.max(-0.7, Math.min(0.7, flies ? (u.ace.w || 0) / 4 : want.roll)), len: 1, h: 0, hard: 0, burn: 0, soft: true, pitch: 0, arc: null };
  if (!s.on) { s.on = true; s.m = null; s.h = 0; s.hv = 0; s.b = want.soft ? want.roll : 0; s.bv = 0; }
  const h = Math.max(0, Math.min(250, dt)) / 1000, key = still ? 'still' : flies ? (want.soft ? 'bank' : u.ace.mv + u.ace.t0) : 'calm', wr = a => Math.atan2(Math.sin(a), Math.cos(a));
  if (want.soft) { if (!s.soft && s.m) { s.b = Math.max(-L.hardBank, Math.min(L.hardBank, wr(campBodyAngles(s.m).r))); s.bv = 0; } const n = Math.max(1, Math.ceil(h / 0.01)), hh = h / n; for (let i = 0; i < n; i++) { s.bv += (L.bankW * L.bankW * (want.roll - s.b) - 2 * L.bankZ * L.bankW * s.bv) * hh; s.b += s.bv * hh; } want.roll = s.b; } // the bank has the craft's weight
  s.soft = !!want.soft; campAceFollow(s, want.arc || campBodyFrom(u.rot, want.pitch || 0, want.roll), key, h, h > 0 ? wr(u.rot - r0) / h : 0); campAceEase(s, want, dt > 0 ? dt : 16);
  const M = s.m; s.flies = flies; s.roll = campBodyAngles(M).r; s.len = Math.hypot(M[0], M[1]); if (s.len > 0.99999) s.len = 1; s.wx = M[3]; s.wy = M[4]; return s; // (wx, wy: the way his right wing points, as seen from above: the ribbons come off its two ends)
}
function campAceLookRoll(scene, u, st, o) {
  st.m = null; const s = u.kind === 'fighter' && (u.order || u.ace) ? campAceLookStep(scene, u, st.roll) : null; if (!s) return;
  st.m = s.m; if (s.flies && s.burn > 0.1) st.thrust = Math.max(st.thrust || 0, s.burn);
  if (s.h > 0.02 && o && o.sh) o.sh = look3dShadow(u.rot, (o.alt === undefined ? 1 : o.alt) + s.h, look3dSize('fighter').L, false); // higher: the shadow falls farther off
}
const campAceShade = (s, solid) => { const c = Math.cos(s.roll), mix = (a, b, k) => { const m = sh => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * k); return (m(16) << 16) | (m(8) << 8) | m(0); }; return mix(solid ? 0xffffff : mix(0xffffff, CAMPACELOOK.belly, Math.max(0, Math.min(1, -c * 1.6))), CAMPACELOOK.deep, Math.max(0, Math.min(1, -s.h))); }; // PURE (solid: her belly is painted)
const campAceWide = s => Math.abs(Math.cos(s.roll)) + CAMPACELOOK.thin * Math.abs(Math.sin(s.roll)); // PURE: a ship with no solid shape: its width, the wings' share and the hull's own height
function campAceLookShip(scene, u, sp) {
  const s = campAceLookStep(scene, u), L = CAMPACELOOK, flat = sp && sp._l3 !== true && sp._nf !== true && sp._ps !== true; if (!sp) return; /* (_ps: a painted ship, src/paintships.js: it is painted banked, as his own are) */ // (_nf: a pirate painted as a solid ship, src/campnicefoes.js: it is painted turned, as his own are)
  if (sp._fz) { if (sp._ace) campAceLookBack(u, sp, flat); return; }                 // far out a ship is its sign: no roll
  const lift = s ? 1 + (s.h > 0 ? L.up : L.down) * s.h : 1, level = !s || (s.m[8] > 0.992 && Math.abs(s.m[2]) < 0.06);
  if (!s || (Math.abs(lift - 1) < 0.004 && (level || !flat))) { if (sp._ace) campAceLookBack(u, sp, flat); return; }
  sp._ace = true; let solid = !flat; if (flat) campAceLeast(scene, u, sp);
  if (flat) { const b = campAceBase(u, sp); solid = !level && typeof campBodySprite === 'function' && campBodySprite(scene, u, sp, s.m, b * lift); if (!solid) { campBodyBack(sp); sp.setScale(b * lift * Math.max(0.45, s.len), b * lift * (Math.cos(s.roll) < 0 ? -1 : 1) * campAceWide(s)); } } else sp.setScale(sp.scaleX * lift, sp.scaleY * lift); // (his own fighters are painted turned: src/aceflightbody.js)
  if (sp.setTint && (!flat || sp._sl)) { const t = campAceShade(s, solid); if (t !== 0xffffff) { sp.setTint(t); sp._aceT = true; } else if (sp._aceT) { sp.clearTint(); sp._aceT = false; } }
}
function campAceLeast(scene, u, sp) { // zoomed far out a ship is drawn no smaller than its least size, by its LEVEL picture's length: while the sprite wears a picture from another side (wider or narrower) the scene's rule would read that one, so it is told again here
  if (!sp._aceV || !(sp._aceW > 0) || typeof campZoomShipScale !== 'function' || !scene.cameras || !scene.cameras.main) return; const look = campLookOf(u.kind), w = sp._aceW * (sp._ls || look.scale);
  sp._k = campZoomShipScale(scene.cameras.main.zoom, typeof campZoomHull === 'function' ? campZoomHull(u.kind, w) : w);
}
const campAceBase = (u, sp) => { const look = (typeof campLookOf === 'function' && campLookOf(u.kind)) || { scale: 1 }; return (sp._ls || look.scale) * (sp._k > 1 ? sp._k : 1); }; // the scale the other looks gave it
function campAceLookBack(u, sp, flat) { sp._ace = false; campBodyBack(sp); if (flat) sp.setScale(campAceBase(u, sp)); if (sp._aceT) { sp.clearTint(); sp._aceT = false; } }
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
      const len = campAceLen(scene, u, sp), lift = 1 + (s.h > 0 ? L.up : L.down) * s.h, sl = Math.max(0.05, s.len), c = s.m[0] / sl, q = s.m[1] / sl, v = Math.hypot(u.vx, u.vy), bx = u.x - c * len * L.tail * lift * s.len, by = u.y - q * len * L.tail * lift * s.len, ty = len * L.tip * lift, tx = -len * 0.16 * lift * s.len, wc = s.wx, ws = s.wy, back = v > 20 ? len * L.tail * lift * s.len * Math.max(0, (u.vx * c + u.vy * q) / v) / v : 0; // (back: the stream leaves him along his path, so it has no kink when he spins round)
      tail = { x: u.x - u.vx * back, y: u.y - u.vy * back, lx: u.x + tx * c + ty * wc, ly: u.y + tx * q + ty * ws, rx: u.x + tx * c - ty * wc, ry: u.y + tx * q - ty * ws, t: C.t, k: Math.max(0, Math.min(1, (v - L.min) / 120)), hard: s.hard };
      const e = P[P.length - 1]; if (e && Math.hypot(e.x - bx, e.y - by) > L.jump) P.length = 0;
      if (!P.length || C.t - P[P.length - 1].t >= L.step * (s.hard > 0.4 ? 0.45 : 1)) P.push(tail); // (in a hard move every frame: a roll's strands wind smoothly)
      s.color = typeof campJuiceTrailColor === 'function' ? campJuiceTrailColor(u) : 0x6fd6ff; s.tipC = u.team === 'earth' ? (typeof fighters4Trail === 'function' && fighters4Trail(C, u)) || L.tips[u.pilot] || 0xd8f4ff : L.foeTip;
      if (s.burn > 0.08) { const F = L.flame, fl = 0.88 + 0.12 * Math.sin(C.t / 29), ln = len * F.len * s.burn * fl * Math.max(0.25, s.len), wd = Math.max(len * F.wid, 4 * px) * (0.5 + 0.5 * s.burn), tri = (l, w, a, col) => { g.fillStyle(col, a); g.fillTriangle(bx - c * l, by - q * l, bx - q * w / 2, by + c * w / 2, bx + q * w / 2, by - c * w / 2); }; tri(ln, wd, F.a * 0.55, u.team === 'earth' ? F.color : F.foe); tri(ln * 0.6, wd * 0.5, F.a * s.burn, F.hot); }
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
