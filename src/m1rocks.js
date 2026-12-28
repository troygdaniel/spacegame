// ---------- THE AMBUSH OF MISSION 1.1 COMES OUT OF ROCKS (card space-game-play-tweaks-13dec; Troy, 13 Dec 2026, playing: "the pirates that were hiding.. im thinking.. have asteroids on the map.. that the come out from ... that way.. when you zoom out..we see it", then "yes build it that way as rocks as scenery, pirates emerging") ----------
// Arjun says "Contacts in the rocks" and there were no rocks: the ambush's skiffs and torpedo boats were made 2,000 px up the road, off the screen, and simply arrived. Now a strand of asteroids lies along the road where the ambush waits,
// from the start of the battle: a knot of them where the first six come out and a thinner tail up the road where the second three do (src/m1long.js). A far view and the Tab map show the cover the convoy is flying toward. When the
// wave starts each ship is DRAWN coming out from behind its nearest big rock as its drive lights (src/m1look.js's flare), one after another.
// SCENERY ONLY. Nothing of the sim is read by a rule or written: no collision, no line of sight, no change to any ship, shot or clock; the wave's ships are made where they always were (the row's `ahead`, src/campaign.js campSchedule) and
// only their PICTURES slide for under a second. tests/m1rocks.mjs runs the first part with the switch on and off and compares the traces.
// WHERE. The wave is not made at a fixed place: it comes 2,000 px ahead of the transport when the story's cue fires (src/m1flow.js: after the miner's scene, once Pim is away), so the place is FORETOLD when the battle is first seen:
// `cue` px of road flown at the cue in a battle begun at the launch (84 s on the clock in a run without the page, 79 s in the page: `cue` is between the two), or `late` s on from where a game put down the road is (the quick loop's beats). The rocks are a strand along the road so that a cue some
// seconds early or late still finds them, and the second three (2,300 px ahead of wherever the transport is when one of the six is left) come out of the tail. A ship made further than `hide` px from every hiding rock (every line
// skipped with Enter: the cue comes a minute early) gets a rock of its own there, which fades in: the ship is never moved.
// The rocks are beside the road on both sides and never on it: each is at least `clear` px from the convoy's line at its edge.
// The switch: CAMP.flags.m1rocks (on); the address ?m1rocks=0 is the game as it was (nothing here is made or touched). Only in the first part of the story's 1.1 (the hail has not begun), like src/m1look.js; after it the rocks fade.
//   m1rocksOn()                    the switch                                     m1rocksPart(C)           PURE: is this battle in the first part of the new story's 1.1
//   m1rocksRoad(C)                 PURE: the transport's road: { fx, fy, ux, uy, len, flown, v }, or null
//   m1rocksField(C)                the rocks of this battle, made on the first ask and kept beside the battle (not in it): { ox, oy, ux, uy, flown, rocks: [{ x, y, r, v, rot, spin, hide, a, l, born? }] }, or null
//   m1rocksNear(F, x, y)           PURE: the nearest hiding rock to a point: { q, d }
//   m1rocksOut(C)                  the ships of the ambush that are hidden or coming out now: [{ id, x, y, rot, a, k, r }] (the place, heading and strength their pictures are drawn with)
//   m1rocksHid(C, u)               PURE: is this ship still unseen in its rock or sliding out of it (its picture is not at its own place yet)? The marks drawn AT a ship's true place ask and draw none: the far view's chevron (src/campshipmark.js),
//                                  the reticle box (src/campreticle.js), the target's bracket and the key chip over it (src/camptargetdraw.js, src/campkeyhintdraw.js). Drawing only: the ship is in every list and can be picked and shot as before
//   m1rocksFlares(C, list)         for src/m1look.js: its list of lit drives with each one moved to where its ship is drawn, and the second three's drives added; the list itself when there is nothing to change
//   m1rocksMapMarks(C)             PURE: the rocks the Tab map shows ([] outside the first part)        m1rocksMapPaint(s, g, X, Y, F, k)   from campMapPaint, under the ships' marks; the number drawn
//   m1rocksFrame(scene, dt)        once a frame (src/campaignscene.js update), after the ships' pictures are in place
const M1ROCKS = {
  cue: 4190, late: 34, lateMin: 200, v: 54,   // px of road the transport has flown when the ambush's cue fires in a battle begun at the launch; a battle first seen further down the road than lateMin: `late` s on from there, at `v` px/s when she has no speed of her own yet
  jump: 300,                                  // a transport found this much further on than her speed allows (a quick beat applied after the first look) before the wave has come: the rocks are foretold again
  hide: 520, hideR: 50, clear: 140,           // a ship comes out of a rock of radius hideR or more within `hide` px; every rock's edge is at least `clear` px from the road
  // the strand, in the road's own frame, px from where the first six are foretold: [along the road, to its right (minus: its left), radius]. A knot about the first wave (its ships are made within 300 px of the place), a tail for the second
  rows: [[-800, 290, 58], [-450, -300, 105], [-150, 295, 62], [150, -285, 70], [450, 310, 118], [750, -290, 64], [-20, -430, 30], [300, 450, 26], [560, -440, 28],
         [1100, 280, 68], [1500, -300, 112], [1900, 285, 60], [2300, -275, 66], [2700, 290, 100]],
  jit: 22, seed: 2613,                        // each rock strays this many px from its row, by a generator of its own (never the battle's)
  tex: { n: 4, size: 256, r: 100, sides: 10, jitter: 0.2, shade: 0.8, span: 1.5, light: Math.PI / 4, fill: '#7b8591', facet: '#4a525d', rim: 'rgba(5,8,14,.9)' }, // the pictures: flat cut like the belt's rocks (src/shiplookrock.js: one polygon, one darker facet away from the light), a little darker (scenery, behind the ships), painted once
  spin: [0.012, 0.05], depth: 1.6, least: 2.4, // each tumbles at a rate between these (rad/s, either way); under the belt's rocks (2) and every ship (3 and up); out far no rock is drawn smaller than `least` px of the screen in radius
  fade: { on: 900, off: 1400 },               // ms: the rocks come in with the battle and go when the first part ends
  out: { step: 0.22, dur: 0.9, inside: 0.55, rim: 0.6, late: 0.7 }, // the ships come out one after another `step` s apart (the step of m1look's flares), each over `dur` s; a ship is unseen while within `inside` of its rock's radius and whole `rim` of a radius further out, and whole by the end whatever the rock
  extra: { r: 72, side: 290, fade: 600 },     // a rock made for a ship that is far from every other: its radius, how far off the road, and its fade in (ms on the battle's clock)
  map: { least: 2.2, a: 0.85, color: 0x7b8591 } // the Tab map's marks: grey, no ring, no name; the true size, and never under `least` px
};
const M1ROCKS_OF = new WeakMap(), M1ROCKS_NONE = Object.freeze([]);
function m1rocksOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m1rocks === true;
  try { if (on && typeof location === 'object' && location && /[?&]m1rocks=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const m1rocksPart = C => !!C && !C.result && C.level === 1 && !!C.L && C.L.id === 'escort' && !!C.m1 && !C.m1.m2 && C.m1.hail === 'wait';
function m1rocksRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function m1rocksRoad(C) {
  const f = C && C.by ? C.by['freighter-t1'] : null; let fx, fy, tx, ty;
  if (f && f.from && f.dest) { fx = f.from.x; fy = f.from.y; tx = f.dest.x; ty = f.dest.y; }
  else { // she has not left yet: where she will leave from and fly to (campSchedule's own sum)
    const cv = C && C.L && (C.L.convoys || []).find(c => c.id === 't1'), pl = cv && typeof campPlaces === 'function' ? campPlaces(C.level) : null, to = pl && pl[cv.to], from = pl && cv.from ? pl[cv.from] : null; if (!to || !from) return null;
    const a = Math.atan2(to.y - from.y, to.x - from.x); fx = from.x + Math.cos(a) * ((from.r || 60) + 50); fy = from.y + Math.sin(a) * ((from.r || 60) + 50); tx = to.x; ty = to.y;
  }
  const len = Math.hypot(tx - fx, ty - fy); if (!(len > 1)) return null;
  const ux = (tx - fx) / len, uy = (ty - fy) / len;
  return { fx, fy, ux, uy, len, flown: f && f.hp > 0 ? (f.x - fx) * ux + (f.y - fy) * uy : 0, v: f && f.vmax > 0 ? f.vmax : M1ROCKS.v };
}
function m1rocksBuild(C, R) {
  const K = M1ROCKS, w = (C.L.waves || [])[C.m1.amb] || {}, ahead = w.ahead > 0 ? w.ahead : 2000, rnd = m1rocksRng(K.seed);
  const at = Math.min(R.len - 400, (R.flown > K.lateMin ? R.flown + R.v * K.late : K.cue) + ahead), ox = R.fx + R.ux * at, oy = R.fy + R.uy * at; // (a wave is never made nearer than 400 px to the road's end: campAhead)
  const rocks = K.rows.map((row, i) => { const ja = (rnd() * 2 - 1) * K.jit, jl = (rnd() * 2 - 1) * K.jit, a = row[0] + ja, side = row[1] < 0 ? -1 : 1, l = side * Math.max(K.clear + row[2] + 4, Math.abs(row[1] + jl)), sp = K.spin[0] + rnd() * (K.spin[1] - K.spin[0]);
    return { x: ox + R.ux * a - R.uy * l, y: oy + R.uy * a + R.ux * l, r: row[2], v: i % K.tex.n, rot: rnd() * Math.PI * 2, spin: rnd() < 0.5 ? -sp : sp, hide: row[2] >= K.hideR, a, l }; });
  return { ox, oy, ux: R.ux, uy: R.uy, at, flown: R.flown, t: C.t, v: R.v, rocks, from: {}, fromN: 0, out: [] };
}
function m1rocksField(C) {
  if (!C || !C.m1 || !m1rocksOn()) return null;
  let F = M1ROCKS_OF.get(C) || null; const st = C.waves && C.m1.amb >= 0 ? C.waves[C.m1.amb] : null, come = !!(st && st.started);
  if (F && come) return F; if (!m1rocksPart(C) || !st) return F;
  if (!F && come) return null; // (a battle first seen with the ambush already out: nothing to hide in)
  const R = m1rocksRoad(C); if (!R) return F;
  if (F && typeof m11slipHolds === 'function' && m11slipHolds(C)) { F.flown = R.flown; F.t = C.t; return F; }   // (the opening jump of the lean 1.1, src/m11slip.js: she is carried down the road, not put there: the rocks stay where they were foretold)
  if (F && R.flown - F.flown <= M1ROCKS.jump + (C.t - F.t) / 1000 * F.v * 1.5) { F.flown = R.flown; F.t = C.t; return F; }
  F = m1rocksBuild(C, R); M1ROCKS_OF.set(C, F); return F;
}
function m1rocksNear(F, x, y) { let q = null, d = Infinity; for (let i = 0; i < F.rocks.length; i++) { const r = F.rocks[i]; if (!r.hide) continue; const e = Math.hypot(r.x - x, r.y - y); if (e < d) { d = e; q = r; } } return { q, d }; }
function m1rocksFrom(C, F, u) { // the rock a ship comes out of: the nearest hiding rock when it is first asked for; a ship far from all of them gets one of its own beside the road
  let q = F.from[u.id]; if (q) return q;
  const K = M1ROCKS, n = m1rocksNear(F, u.x, u.y); q = n.q;
  if (!q || n.d > K.hide) { const a = (u.x - F.ox) * F.ux + (u.y - F.oy) * F.uy, l0 = (u.y - F.oy) * F.ux - (u.x - F.ox) * F.uy, l = (l0 < 0 ? -1 : 1) * Math.max(K.extra.side, K.clear + K.extra.r + 4), rnd = m1rocksRng(K.seed + F.rocks.length * 31);
    q = { x: F.ox + F.ux * a - F.uy * l, y: F.oy + F.uy * a + F.ux * l, r: K.extra.r, v: F.rocks.length % K.tex.n, rot: rnd() * 6.283, spin: (rnd() < 0.5 ? -1 : 1) * (K.spin[0] + rnd() * (K.spin[1] - K.spin[0])), hide: true, a, l, born: C.t }; F.rocks.push(q); }
  F.from[u.id] = q; F.fromN++; return q;
}
function m1rocksOut(C) {
  const F = m1rocksField(C), M = C && C.m1; if (!F || !m1rocksPart(C)) return M1ROCKS_NONE;
  const st = C.waves[M.amb]; if (!st || !st.started || typeof campMissionClock !== 'function') { if (F.fromN) { F.from = {}; F.fromN = 0; } return M1ROCKS_NONE; } // (a game put back before the ambush: the ships choose their rocks again)
  const K = M1ROCKS.out, end = K.step * 12 + K.dur, age1 = campMissionClock(C) - st.at, L = M.long, age2 = L && L.amb != null ? (C.t - L.amb) / 1000 : -1;
  if (!(age1 >= 0 && age1 <= end) && !(age2 >= 0 && age2 <= end)) return M1ROCKS_NONE;
  const out = F.out; out.length = 0; let n1 = 0, n2 = 0;
  for (let i = 0; i < C.ships.length; i++) { const u = C.ships[i]; if (!u || u.team !== 'alien' || u.wave !== M.amb) continue;
    const t = u.m1long ? age2 - K.step * n2++ : age1 - K.step * n1++; if (!(u.hp > 0) || !(t < K.dur)) continue; // (the order and the step are m1lookFlares' own: a ship comes out as its drive lights)
    const q = m1rocksFrom(C, F, u), k = Math.max(0, t / K.dur), e = 1 - (1 - k) * (1 - k) * (1 - k), dx = (q.x - u.x) * (1 - e), dy = (q.y - u.y) * (1 - e), d = Math.hypot(u.x - q.x, u.y - q.y), far = d * e;
    const a = t < 0 ? 0 : Math.max(0, Math.min(1, Math.max((far - K.inside * q.r) / (K.rim * q.r), (k - K.late) / (1 - K.late))));
    let rot = u.rot || 0; if (d > 1) { const way = Math.atan2(u.y - q.y, u.x - q.x), turn = Math.atan2(Math.sin(rot - way), Math.cos(rot - way)); rot = way + turn * e; } // its nose is the way it slides at first, and its own heading by the end
    out.push({ id: u.id, x: u.x + dx, y: u.y + dy, rot, a, k, r: u.r || 14 }); }
  return out.length ? out : M1ROCKS_NONE;
}
function m1rocksHid(C, u) { if (!u || u.team !== 'alien' || !C || !C.m1 || u.wave !== C.m1.amb) return false; const o = m1rocksOut(C); for (let i = 0; i < o.length; i++) if (o[i].id === u.id) return true; return false; }
function m1rocksFlares(C, list) {
  const F = m1rocksField(C); if (!F || !m1rocksPart(C) || typeof M1LOOK !== 'object') return list;
  const K = M1LOOK.flare, M = C.m1, L = M.long, age = L && L.amb != null ? (C.t - L.amb) / 1000 : -1, o = m1rocksOut(C), more = age >= 0 && age <= K.hot + K.step * 12;
  if (!more && !o.length) return list;
  const res = list.slice();
  if (more) { let n = 0; for (let i = 0; i < C.ships.length; i++) { const u = C.ships[i]; if (!u || u.team !== 'alien' || u.wave !== M.amb || !u.m1long) continue; const a = age - K.step * n++; if (!(u.hp > 0) || a < 0 || a > K.hot) continue; // the second three light their drives too, by the same recipe
    const k = a < K.rise ? a / K.rise : Math.max(0, 1 - (a - K.rise) / (K.life - K.rise)), back = (u.r || 14) * 0.9; res.push({ id: u.id, x: u.x - Math.cos(u.rot || 0) * back, y: u.y - Math.sin(u.rot || 0) * back, rot: u.rot || 0, k, hot: 1 - a / K.hot }); } }
  for (let i = 0; i < res.length; i++) { const f = res[i]; let e = null; for (let j = 0; j < o.length; j++) if (o[j].id === f.id) { e = o[j]; break; } if (!e) continue; const back = e.r * 0.9; res[i] = { id: f.id, x: e.x - Math.cos(e.rot) * back, y: e.y - Math.sin(e.rot) * back, rot: e.rot, k: f.k, hot: f.hot }; } // a drive is lit where its ship is drawn
  return res;
}

// ---- the pictures ----
function m1rocksShape(v) { // PURE: the outline of variant v in the picture, [[x, y], ...], and the corners of its darker facet (those that face away from the light, in the outline's order)
  const T = M1ROCKS.tex, rnd = m1rocksRng(M1ROCKS.seed + 97 * (v + 1)), c = T.size / 2, n = T.sides + (v % 3), off = rnd() * Math.PI * 2, pts = [];
  for (let k = 0; k < n; k++) { const a = off + (k + (rnd() - 0.5) * 0.5) / n * Math.PI * 2, r = T.r * (1 + (rnd() * 2 - 1) * T.jitter); pts.push([c + Math.cos(a) * r, c + Math.sin(a) * r]); }
  const turn = p => { const a = Math.atan2(p[1] - c, p[0] - c) - T.light; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); }; let facet = pts.filter(p => turn(p) <= T.span);
  if (facet.length < 3) facet = pts.slice().sort((p, q) => turn(p) - turn(q)).slice(0, 3).sort((p, q) => pts.indexOf(p) - pts.indexOf(q));
  const pits = []; for (let k = 0; k < 2 + (v % 2); k++) { const a = rnd() * Math.PI * 2, d = T.r * (0.15 + 0.4 * rnd()), s = T.r * (0.09 + 0.08 * rnd()), t = rnd() * 3; pits.push([0, 1, 2, 3].map(j => [c + Math.cos(a) * d + Math.cos(t + j * 1.571) * s * (j % 2 ? 0.7 : 1), c + Math.sin(a) * d + Math.sin(t + j * 1.571) * s * (j % 2 ? 0.7 : 1)])); }
  return { pts, facet, pits };
}
function m1rocksShade(hex, k) { const n = parseInt(String(hex).replace('#', ''), 16), ch = s => ('0' + Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k))).toString(16)).slice(-2); return '#' + ch(16) + ch(8) + ch(0); }
function m1rocksTexture(scene, v) { // painted once for a variant: a flat grey polygon with a thin dark rim, one darker facet and a few small flat pits
  const T = M1ROCKS.tex, key = 'm1rocks-' + v; if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, T.size, T.size), ctx = tex && tex.getContext ? tex.getContext() : null; if (!ctx) return '';
  const S = m1rocksShape(v), path = pts => { ctx.beginPath(); pts.forEach((p, j) => { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); };
  const fill = m1rocksShade(T.fill, T.shade), dark = m1rocksShade(T.facet, T.shade);
  ctx.lineJoin = 'round'; path(S.pts); ctx.fillStyle = fill; ctx.fill();
  ctx.save(); path(S.pts); ctx.clip(); path(S.facet); ctx.fillStyle = dark; ctx.fill(); S.pits.forEach(p => { path(p); ctx.fillStyle = dark; ctx.fill(); }); ctx.restore();
  path(S.pts); ctx.strokeStyle = T.rim; ctx.lineWidth = Math.max(2, T.size * 0.016); ctx.stroke();
  if (tex.refresh) tex.refresh();
  return key;
}
function m1rocksMapMarks(C) { const F = m1rocksPart(C) ? m1rocksField(C) : null; return F ? F.rocks : M1ROCKS_NONE; }
function m1rocksMapPaint(s, g, X, Y, F, k) { // the Tab map: a small grey mark for each rock, under the ships' marks, inside the map's frame: not a ring (a goal), not a diamond (ore, a cache), not a dot in a side's colour
  const list = m1rocksMapMarks(s && s.camp); if (!list.length || !g || !F) return 0;
  const K = M1ROCKS.map; let n = 0; g.fillStyle(K.color, K.a);
  for (let i = 0; i < list.length; i++) { const q = list[i], x = X(q.x), y = Y(q.y), r = Math.max(K.least, q.r * k); if (x - r < F.x + 2 || x + r > F.x + F.w - 2 || y - r < F.y + 2 || y + r > F.y + F.h - 2) continue; n++;
    if (r < 3) { g.fillRect(x - r, y - r, 2 * r, 2 * r); continue; }
    g.beginPath(); for (let j = 0; j < 6; j++) { const a = q.rot + j * 1.0472, rr = r * (j % 2 ? 0.78 : 1); if (j) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillPath(); }
  return n;
}

// ---- the frame ----
function m1rocksBack(scene, V) { for (const id in V.dim) { const sp = scene.sp ? scene.sp[id] : null; if (sp && sp.active !== false && typeof sp.setAlpha === 'function') sp.setAlpha(1); delete V.dim[id]; } } // every ship's picture is whole again
function m1rocksIdle(scene, V) { for (let i = 0; i < V.ims.length; i++) V.ims[i].setVisible(false); m1rocksBack(scene, V); V.k = 0; }
function m1rocksFrame(scene, dt) {
  const C = scene && scene.camp; if (!C || !scene.hud || !scene.add || !scene.cameras || !scene.textures) return;
  let V = scene.hud.m1rocks; const on = m1rocksOn(), part = on && m1rocksPart(C);
  if (!V) { if (!part) return; V = scene.hud.m1rocks = { k: 0, ims: [], F: null, dim: {}, seen: {} }; } // (nothing is made in any other battle, or with the switch off)
  const F = part ? m1rocksField(C) : on ? V.F : null;
  if (F !== V.F) { for (let i = 0; i < V.ims.length; i++) V.ims[i].destroy(); V.ims.length = 0; V.F = F; } // (the rocks were foretold again: their pictures are made again)
  const K = M1ROCKS, ms = Math.max(0, Math.min(100, +dt || 0));
  V.k = part && F ? Math.min(1, V.k + ms / K.fade.on) : Math.max(0, V.k - ms / K.fade.off);
  if (!F || !(V.k > 0)) { m1rocksIdle(scene, V); return; }
  while (V.ims.length < F.rocks.length) { const q = F.rocks[V.ims.length], key = m1rocksTexture(scene, q.v); if (!key) return; const im = scene.add.image(q.x, q.y, key).setDepth(K.depth); im._s = 0; V.ims.push(im); }
  const main = scene.cameras.main, z = main && main.zoom > 0 ? main.zoom : 1, t = C.t / 1000;
  for (let i = 0; i < V.ims.length; i++) { const q = F.rocks[i], im = V.ims[i], s = Math.max(q.r, K.least / z) / K.tex.r; if (im._s !== s) { im._s = s; im.setScale(s); }
    im.setVisible(true).setRotation(q.rot + q.spin * t).setAlpha(V.k * (q.born != null ? Math.max(0, Math.min(1, (C.t - q.born) / K.extra.fade)) : 1)); }
  const o = part ? m1rocksOut(C) : M1ROCKS_NONE; // the ships that are hidden or coming out: their pictures are moved for this frame (the scene's sync puts each back at its ship's own place and heading first, every frame)
  if (!o.length) { m1rocksBack(scene, V); return; }
  for (const id in V.seen) delete V.seen[id];
  for (let i = 0; i < o.length; i++) { const e = o[i], sp = scene.sp ? scene.sp[e.id] : null; V.seen[e.id] = true; if (!sp || typeof sp.setPosition !== 'function') continue; sp.setPosition(e.x, e.y).setRotation(e.rot).setAlpha(e.a); V.dim[e.id] = true; }
  for (const id in V.dim) if (!V.seen[id]) { const sp = scene.sp ? scene.sp[id] : null; if (sp && sp.active !== false && typeof sp.setAlpha === 'function') sp.setAlpha(1); delete V.dim[id]; } // one that is out is whole
}
