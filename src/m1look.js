// ---------- THE FIRST PART OF MISSION 1.1 HAS SOMETHING TO LOOK AT (card space-game-m11-first-part-visuals; Troy, 13 Dec 2026: "fix it", then "maybe just the first part of 1.1?") ----------
// A story review found the 1.1 flight "told with very small ships on a starfield", with "almost nothing to look at". This is the look of its FIRST PART only: from the launch at the Lunar Base, along the road with the
// transport, through the miner's call, to the end of the first ambush (the story's hail has not begun: C.m1.hail is 'wait'). Three pieces, all PICTURE ONLY:
//   A PLACE     the Moon's limb fills the sky behind the launch and falls behind as the convoy leaves (a very large flat disc in the world look's own recipe, src/campworlddisc.js campDiscPaint, darker than a world you can
//               fly to, with craters; it slides slower than the world: far away), and a small far Earth stays in the sky for the road. Both are under the ships, the shots and the HUD, on the sky's own camera
//               (src/camzoom.js: scroll factor 0, depth under 0), and both go as the view zooms out (a far view shows the true places: Luna's own small disc is hidden only while the limb stands in for it).
//   A COMM WINDOW   while a line of a radio scene is up over the flight, a small window at the left of the speaker's box shows a ship close up, live: the speaker's own ship, or the ship the line is ABOUT (the escorts
//               when Pim and Noor talk of them, the miner's rig when Arjun reports its call and when the miner cries out, a torpedo boat of the ambush at "Contacts in the rocks"). It is a canvas the size of the window:
//               the ships near that one are drawn from their own pictures, turned as they are, with their shots. No word is in it.
//   THE TRAP    when the ambush's wave starts, its ships light their drives one after another: a flash and a hot glow at each stern for a few seconds, in the world (and so in the comm window too).
// NOTHING OF THE SIM IS WRITTEN, and nothing is kept by frame: every picture comes from the battle as it is now (the places, the camera, the wave's own start on the mission clock, the line that is up). The only state is
// the fade of the pictures themselves (scene.hud.m1look, made again for every battle). tests/m1look.mjs runs the first part with the switch on and off and compares the traces.
// The switch: CAMP.flags.m1look (on); the address ?m1look=0 gives the old look back exactly (nothing here is made or touched).
//   m1lookOn()                       the switch                                     m1lookPart(C)          PURE: is this battle in the first part of the new story's 1.1
//   m1lookSky(P, mx, my, z)          PURE: where the Moon and the Earth are for a camera whose middle is (mx, my) at zoom z: { f, moon: { dx, dy, r, a }, earth: { dx, dy, r, a } } (px from the view's middle)
//   m1lookFar(P, mx, my, z, t)       PURE: the quiet far scenery of the road's bare middle (a dark far station and the small lamps of its traffic, on the sky): { dx, dy, r, a, lamp, lights: [{ dx, dy, a }] } or null
//   m1lookHides(scene, p)            is this place's own small disc not drawn now (Luna, while the limb stands in for it)? src/campreticle.js asks, and draws no box round the empty place
//   m1lookEmerge(q, u, hull, s, w, sec, rot)   PURE: the comm window's picture of a ship coming out from behind its rock q, `sec` s after the window opened on it: { cx, cy, x, y, s, rot, q } (the window's middle, the ship's place and heading
//                                    in it, px of the window a world px is), or null when it is over (the window is then on the ship as it is)
//   m1lookSubject(C, id, i, line)    PURE: the ship a line shows: { u, about (true: not the speaker) } or null
//   m1lookCommRect(band, left)       PURE: the window's rectangle { x, y, w, h } (top left, the HUD's numbers) for the speaker's band { x, y, w, h } (its middle); left: the page HUD's panels at the top left, [x0, y0, x1, y1] each: the window is
//                                    level with the band, or under the lowest of those that would lie on it; null when there is no room over the foot of the screen
//   m1lookCommScale(hull, w, h)      PURE: px of the window a world px is, for a hull that long in a window w by h
//   m1lookFlares(C)                  PURE: the drives that are lighting now: [{ id, x, y, rot, k (0..1), hot (0..1) }]
//   m1lookFrame(scene, dt)           once a frame (src/campaignscene.js update)       m1lookCommPageRect(s, sox, soy)   the window as a panel for the page HUD's pills to keep clear of, or null
const M1LOOK = {
  zoom: [0.4, 0.55],                          // the sky pieces are gone at this zoom and under, whole at that and over (a far view shows the true places)
  fade: { on: 900, off: 1200 },               // ms: the pieces come in when the battle starts and go when the first part ends
  moon: { key: 'm1look-moon', size: 2048, texR: 1000, r: 900, inside: 70, par: 0.36, depth: -7.9, shade: 0.4, limb: 0.982, craters: 90, seed: 1969 }, // r: the disc's radius on the screen (of a 720 px high view); inside: how far the view's middle is inside the limb at the launch; par: the share of the world's motion it moves by; shade: Luna's own tones times this
  far: { at: 3750, x: 380, y: 40, par: 0.3, r: 46, turn: 0.32, depth: -7.87, a: 0.6, hull: 0x2b3948, lit: 0x5d7088, lamp: 0xffe2b0, blink: 2.4, lane: { n: 5, len: 520, v: 7, off: 15, r: 1.3, a: 0.5 } }, // the bare middle of the road (50 s to the ambush): a far station, dark and small, that slides up the right of the sky as the convoy passes it (it is where `x`, `y` px from the view's middle when `at` px of road are flown, and moves by `par` of the world's motion: nearer than the Moon), and `n` small lamps of its traffic creeping along a lane `len` px long at `v` px/s. No name, no ring, no side's colour: scenery, not a contact
  emerge: { slide: 1.3, pull: 0.9, s: 0.5, rim: 0.2, back: 1.3 }, // the comm window at "Contacts in the rocks": for `slide` s the boat is shown coming out from behind its rock (the window stands at the rock's rim, at `s` of the close-up's scale, the rim `rim` of the window's width from its middle; the boat starts `back` hulls inside the rim), then over `pull` s the window closes in on the boat where it really is
  earth: { r: 36, out: 500, par: 0.035, depth: -7.85, alpha: 0.92, near: [1450, 1750] }, // out: px from the view's middle at the launch, toward where Earth is from Luna; near: its picture goes as the camera comes this near the true Earth (px, gone to whole)
  comm: { w: 164, gap: 8, foot: 90, res: 2, fill: 0.56, tall: 1.2, sMin: 0.3, sMax: 3, more: 1.25, depth: 60, ink: '#04101c', stars: 18, drift: 0.35, max: 14, shots: 60, flame: [0.25, 0.6], bucket: [32, 512] }, // fill: the share of the window's width the ship's hull has; more: it is shown only if it is this many times the flight view's own size, or the ship is off the screen
  about: { road: { 0: ['Pim', 'Vance'], 1: ['Noor', 'Vance'] }, miner: { 0: ['Arjun', 'Miner'] }, ambush: { 0: ['Arjun', '@ambush'] } }, // scene id > line > [who must be speaking, whose ship is shown]: the line is about that ship
  flare: { step: 0.22, rise: 0.14, life: 1.1, hot: 5.5, r: 30, depth: 2.8, color: 0xff9ec8, core: 0xffffff, rays: 4 } // the ships light one after another, `step` s apart: a flash (`rise`, then gone at `life` s) and a hot stern that cools over `hot` s
};
function m1lookOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m1look === true;
  try { if (on && typeof location === 'object' && location && /[?&]m1look=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const m1lookPart = C => !!C && !C.result && C.level === 1 && !!C.L && C.L.id === 'escort' && !!C.m1 && !C.m1.m2 && C.m1.hail === 'wait';
const m1lookStep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- the place: the Moon's limb and the far Earth ----
function m1lookSky(P, mx, my, z) {
  const K = M1LOOK, luna = P && P.luna, earth = P && P.earth, to = (P && P.to) || { x: 0, y: 0 }; if (!luna || !(z > 0)) return null;
  const f = m1lookStep(K.zoom[0], K.zoom[1], z), bd = Math.hypot(luna.x - to.x, luna.y - to.y) || 1, bx = (luna.x - to.x) / bd, by = (luna.y - to.y) / bd; // (bx, by): from the road's end back to Luna: the way the Moon falls behind
  const out = { f, moon: { dx: bx * (K.moon.r * K.moon.limb - K.moon.inside) + (luna.x - mx) * K.moon.par * z, dy: by * (K.moon.r * K.moon.limb - K.moon.inside) + (luna.y - my) * K.moon.par * z, r: K.moon.r, a: f }, earth: null };
  if (earth) { const ed = Math.hypot(earth.x - luna.x, earth.y - luna.y) || 1, ex = (earth.x - luna.x) / ed, ey = (earth.y - luna.y) / ed;
    out.earth = { dx: ex * K.earth.out + (luna.x - mx) * K.earth.par * z, dy: ey * K.earth.out + (luna.y - my) * K.earth.par * z, r: K.earth.r, a: f * K.earth.alpha * m1lookStep(K.earth.near[0], K.earth.near[1], Math.hypot(earth.x - mx, earth.y - my)) }; }
  return out;
}
function m1lookFar(P, mx, my, z, t) {
  const K = M1LOOK.far, luna = P && P.luna, to = (P && P.to) || { x: 0, y: 0 }; if (!luna || !(z > 0)) return null;
  const f = m1lookStep(M1LOOK.zoom[0], M1LOOK.zoom[1], z), d = Math.hypot(to.x - luna.x, to.y - luna.y) || 1, ux = (to.x - luna.x) / d, uy = (to.y - luna.y) / d, sec = +t || 0, L = K.lane, c = Math.cos(K.turn), sn = Math.sin(K.turn);
  const dx = K.x + (luna.x + ux * K.at - mx) * K.par * z, dy = K.y + (luna.y + uy * K.at - my) * K.par * z, lights = [];
  for (let i = 0; i < L.n; i++) { const k = (((sec * L.v + i * L.len / L.n) % L.len) + L.len) % L.len / L.len, along = (k - 0.5) * L.len; lights.push({ dx: dx + c * along - sn * L.off, dy: dy + sn * along + c * L.off, a: f * L.a * Math.sin(Math.PI * k) }); } // each lamp comes out of the dark at one end of the lane and goes into it at the other
  return { dx, dy, r: K.r, a: f * K.a, lamp: 0.5 + 0.5 * Math.sin(sec * K.blink), lights };
}
const m1lookHides = (scene, p) => { const V = scene && scene.hud ? scene.hud.m1look : null; return !!V && V.luna === true && !!p && !!V.places && V.places.luna === p && V.hide > 0.5; };
function m1lookFarDraw(scene, V, P, mid, z, k, cx, cy, hw, hh) { // the far station: a dark spine, a drum, four panels, a thin lit edge on each, one slow lamp; and the lamps of its traffic. One Graphics on the sky's camera, under the dust
  const K = M1LOOK.far, Fr = k > 0 ? m1lookFar(P, mid.x, mid.y, z, scene.camp.t / 1000) : null, on = !!Fr && Fr.a * k > 0.004 && Math.abs(Fr.dx) < hw + K.lane.len && Math.abs(Fr.dy) < hh + K.lane.len;
  if (!on) { if (V.far && V.farOn) { V.far.clear(); V.farOn = false; } return; }
  if (!V.far) V.far = scene.add.graphics().setScrollFactor(0).setDepth(K.depth);
  const g = V.far, a = Fr.a * k, r = Fr.r; g.clear(); V.farOn = true; g.setPosition(cx + Fr.dx, cy + Fr.dy).setRotation(K.turn);
  g.fillStyle(K.hull, a).fillRect(-r, -2.5, 2 * r, 5).fillRect(-11, -8, 22, 16).fillRect(-r, -17, 24, 11).fillRect(-r, 6, 24, 11).fillRect(r - 24, -17, 24, 11).fillRect(r - 24, 6, 24, 11);
  g.fillStyle(K.lit, a * 0.8).fillRect(-11, 6.5, 22, 1.5).fillRect(-r, 15.5, 24, 1.5).fillRect(r - 24, 15.5, 24, 1.5).fillRect(-r, -7.5, 24, 1.5).fillRect(r - 24, -7.5, 24, 1.5);
  g.fillStyle(K.lamp, a * (0.25 + 0.6 * Fr.lamp)).fillCircle(0, -9.5, 1.4);
  for (let i = 0; i < Fr.lights.length; i++) { const l = Fr.lights[i], x = l.dx - Fr.dx, y = l.dy - Fr.dy; if (l.a * k > 0.01) g.fillStyle(K.lamp, l.a * k).fillCircle(x * Math.cos(K.turn) + y * Math.sin(K.turn), y * Math.cos(K.turn) - x * Math.sin(K.turn), K.lane.r); } // (the lamps' places are the sky's: turned back into the picture's own frame)
}
function m1lookPlaces(C) { // the places the sky is made from: Luna, Earth and the road's end (the mission's dock), of this level
  const pl = typeof campPlaces === 'function' ? campPlaces(C.level) : null; if (!pl || !pl.luna) return null;
  return { luna: pl.luna, earth: pl.earth || null, to: pl[(C.L && C.L.dock) || 'ceres'] || { x: 0, y: 0 } };
}
function m1lookMoonTexture(scene) { // the Moon, painted once: the world look's own disc (its tones darker: it is behind the ships, and must not be taken for a world to fly to) and craters cut flat, a dark floor and a lit lip
  const K = M1LOOK.moon; if (scene.textures.exists(K.key)) return K.key;
  if (typeof campDiscPaint !== 'function' || typeof campDiscTone !== 'function') return null;
  const tex = scene.textures.createCanvas(K.key, K.size, K.size), ctx = tex && tex.getContext ? tex.getContext() : null; if (!ctx) return null;
  const tone = campDiscTone({ kind: 'rock', seed: 3 }, 'luna').map(h => campDiscShade(h, K.shade)), k = K.texR / CAMPDISC.R, rnd = campDiscRng(K.seed);
  ctx.save(); ctx.scale(k, k); campDiscPaint(ctx, K.size / k, tone, 'rock', campDiscShapes('rock', 3, 'luna')); ctx.restore();
  ctx.save(); ctx.translate(K.size / 2, K.size / 2);
  ctx.globalCompositeOperation = 'destination-in'; ctx.beginPath(); ctx.arc(0, 0, K.texR * K.limb, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; // (the disc's thin dark rim is for a small world on black: this limb is cut clean inside it)
  ctx.beginPath(); ctx.arc(0, 0, K.texR * K.limb, 0, 7); ctx.clip();
  for (let i = 0; i < K.craters; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * K.texR * 0.97, r = K.texR * (0.006 + 0.04 * rnd() * rnd()), x = Math.cos(a) * d, y = Math.sin(a) * d, sq = 0.62 + 0.3 * rnd(), rot = rnd() * 3;
    ctx.globalAlpha = 0.55; ctx.fillStyle = tone[1]; ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, rot, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.strokeStyle = tone[2]; ctx.lineWidth = Math.max(1.5, r * 0.14); ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, rot, 0.2 - rot, 1.9 - rot); ctx.stroke(); // the lip the light is on: the lower right, where the disc's own light side is
  }
  ctx.globalAlpha = 0.5; ctx.strokeStyle = tone[2]; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, K.texR * K.limb - 3, -0.9, 2.5); ctx.stroke(); // a thin lit edge on the light side
  ctx.restore(); ctx.globalAlpha = 1; tex.refresh();
  return K.key;
}
function m1lookSkyDraw(scene, V, k) {
  const C = scene.camp, K = M1LOOK, main = scene.cameras.main, P = V.places || (V.places = m1lookPlaces(C)); if (!P || !main) return;
  const cam = scene._cz && scene._cz.bg ? scene._cz.bg : main, R = typeof fillR === 'function' ? fillR() : 1, cx = (cam.width || 1280) / 2, cy = (cam.height || 720) / 2, hw = cx / R, hh = cy / R; // the sky's camera (src/camzoom.js): its middle, and half of what it shows
  const z = main.zoom > 0 ? main.zoom : 1, mid = main.midPoint || { x: 0, y: 0 }, S = m1lookSky(P, mid.x, mid.y, z);
  const put = (o, q, a) => { const on = !!q && a > 0.004 && Math.abs(q.dx) < hw + q.r && Math.abs(q.dy) < hh + q.r; if (o) { o.setVisible(on); if (on) o.setPosition(cx + q.dx, cy + q.dy).setAlpha(a); } return on; };
  if (!V.moon && S && S.moon.a * k > 0.004) { const key = m1lookMoonTexture(scene); if (key) V.moon = scene.add.image(0, 0, key).setScrollFactor(0).setDepth(K.moon.depth).setScale(K.moon.r / K.moon.texR); }
  if (!V.earth && S && S.earth && S.earth.a * k > 0.004 && typeof campDiscTexture === 'function') { const D = campDiscTexture(scene, P.earth, 'earth'); V.earth = scene.add.image(0, 0, D.key).setScrollFactor(0).setDepth(K.earth.depth).setScale(K.earth.r / D.R); }
  put(V.moon, S && S.moon, S ? S.moon.a * k : 0); put(V.earth, S && S.earth, S && S.earth ? S.earth.a * k : 0);
  m1lookFarDraw(scene, V, P, mid, z, k, cx, cy, hw, hh);
  const hide = V.hide = S ? S.f * k : 0; // Luna's own small disc is not drawn while the limb stands in for it (its label and the base stay)
  (scene.placeSets || []).forEach(e => { if (e && e.p === P.luna && e.im && e.im.active !== false && typeof e.im.setAlpha === 'function') { e.im.setAlpha(1 - hide); V.luna = true; } });
}

// ---- the trap: the ambush lights its drives ----
function m1lookFlares(C) {
  const K = M1LOOK.flare, M = C && C.m1, st = M && C.waves ? C.waves[M.amb] : null; if (!st || !st.started || typeof campMissionClock !== 'function') return [];
  const age = campMissionClock(C) - st.at; if (!(age >= 0) || age > K.hot + K.step * 12) return [];
  const out = []; let n = 0;
  for (let i = 0; i < C.ships.length; i++) { const u = C.ships[i]; if (!u || u.team !== 'alien' || u.wave !== M.amb || u.m1long) continue; const a = age - K.step * n++; if (!(u.hp > 0) || a < 0 || a > K.hot) continue;
    const k = a < K.rise ? a / K.rise : Math.max(0, 1 - (a - K.rise) / (K.life - K.rise)), hot = 1 - a / K.hot, back = (u.r || 14) * 0.9;
    out.push({ id: u.id, x: u.x - Math.cos(u.rot || 0) * back, y: u.y - Math.sin(u.rot || 0) * back, rot: u.rot || 0, k, hot }); }
  return out;
}
function m1lookFlareDraw(scene, V, k) {
  const K = M1LOOK.flare, lit = k > 0 && !scene.mp, own = lit ? m1lookFlares(scene.camp) : [], list = lit && typeof m1rocksFlares === 'function' ? m1rocksFlares(scene.camp, own) : own; // (src/m1rocks.js: a drive is lit where its ship is drawn coming out of the rocks, and the second three light theirs; with that switch off the list is this file's own)
  if (!list.length) { if (V.fg && V.fgOn) { V.fg.clear(); V.fgOn = false; } return; }
  if (!V.fg) { V.fg = scene.add.graphics().setDepth(K.depth); if (V.fg.setBlendMode && typeof Phaser === 'object' && Phaser.BlendModes) V.fg.setBlendMode(Phaser.BlendModes.ADD); }
  const g = V.fg; g.clear(); V.fgOn = true;
  for (let i = 0; i < list.length; i++) { const f = list[i], r = K.r * (0.5 + 0.9 * f.k), c = Math.cos(f.rot), s = Math.sin(f.rot);
    g.fillStyle(K.color, 0.16 * f.hot * k).fillCircle(f.x, f.y, K.r * 0.8); g.fillStyle(K.color, 0.3 * f.hot * k).fillCircle(f.x, f.y, K.r * 0.36); // the hot stern, cooling
    g.fillStyle(K.color, 0.55 * f.hot * k).fillTriangle(f.x + s * 5, f.y - c * 5, f.x - s * 5, f.y + c * 5, f.x - c * K.r * (0.9 + 1.2 * f.hot), f.y - s * K.r * (0.9 + 1.2 * f.hot)); // and its long flame
    if (f.k > 0) { g.fillStyle(K.color, 0.3 * f.k * k).fillCircle(f.x, f.y, r * 1.5); g.fillStyle(K.core, 0.85 * f.k * k).fillCircle(f.x, f.y, r * 0.42);
      for (let j = 0; j < K.rays; j++) { const a = f.rot + Math.PI / 4 + j * Math.PI / 2, L = r * 2.6, w = 2.2; g.fillStyle(K.core, 0.6 * f.k * k).fillTriangle(f.x + Math.sin(a) * w, f.y - Math.cos(a) * w, f.x - Math.sin(a) * w, f.y + Math.cos(a) * w, f.x + Math.cos(a) * L, f.y + Math.sin(a) * L); } }
  }
}

// ---- the comm window ----
function m1lookSubject(C, id, i, line) {
  const M = C && C.m1; if (!M || !line || !line.who) return null;
  const row = (M1LOOK.about[id] || {})[i], who = row && row[0] === line.who ? row[1] : line.who, alive = u => (u && u.hp > 0 && !u.docked ? u : null);
  let u = null;
  if (who === 'Miner') u = alive(C.ships.find(x => x.team === 'neutral' && x.kind === 'miner' && x.hp > 0));
  else if (who === '@ambush') { const list = C.ships.filter(x => x.team === 'alien' && x.hp > 0 && x.wave === M.amb); u = list.find(x => x.kind === 'tboat') || list[0] || null; }
  else u = alive(typeof m1storyUnit === 'function' ? m1storyUnit(C, who) : null);
  if (!u && who !== line.who) { u = alive(typeof m1storyUnit === 'function' ? m1storyUnit(C, line.who) : null); return u ? { u, about: false } : null; } // (what the line is about is gone: the speaker's own ship)
  return u ? { u, about: who !== line.who } : null;
}
// (15 Dec 2026, a screen walk: with a pilot picked the ship panel has his line and the sentence line ("Noor form up Hale") stands under it, and both lay over this window, Noor's ship half hidden. It goes down under them now.)
function m1lookCommRect(b, left, w, foot) { // (foot: the y its foot may reach where that is not the 1280 by 720 view's own: the window's foot while the box stands low, src/campspeechlow.js; 18 Dec 2026)
  // (w: another width for the window: beside the box at the foot of the screen it is smaller, src/m1scene.js M1SCENE_FOOT.cam; 17 Dec 2026)
  const K = M1LOOK.comm; if (!b || !(b.w > 0) || !(b.h > 0)) return null;
  const cw = w > 0 ? w : K.w, x = b.x - b.w / 2 - K.gap - cw; let y = b.y - b.h / 2;
  (left || []).slice().sort((p, q) => p[1] - q[1]).forEach(p => { if (p[0] < x + cw && p[2] > x && p[1] < y + b.h + K.gap && p[3] + K.gap > y) y = p[3] + K.gap; });
  return y + b.h <= (foot > 0 ? foot : H - K.foot) ? { x, y, w: cw, h: b.h } : null;
}
const m1lookCommScale = (hull, w, h) => { const K = M1LOOK.comm; return Math.max(K.sMin, Math.min(K.sMax, K.fill * Math.min(w, (h > 0 ? h : w) * K.tall) / Math.max(8, +hull || 0))); };
const m1lookHull = (sp, u) => (sp && sp._l3 === true && typeof look3dSpriteLen === 'function' ? look3dSpriteLen(sp, u) : sp ? Math.max(sp.displayWidth || 0, sp.displayHeight || 0) : 0) || 2 * ((u && u.r) || 14);
function m1lookEmerge(q, u, hull, s, w, sec, rot) {
  const K = M1LOOK.emerge, C0 = M1LOOK.comm; if (!q || !u || !(q.r > 0) || !(s > 0) || !(sec >= 0) || sec >= K.slide + K.pull) return null;
  const d = Math.hypot(u.x - q.x, u.y - q.y), ux = d > 1 ? (u.x - q.x) / d : 1, uy = d > 1 ? (u.y - q.y) / d : 0, way = Math.atan2(uy, ux), r0 = +rot || 0, sE = Math.max(C0.sMin, s * K.s), m = K.rim * (w > 0 ? w : C0.w) / sE;
  const k1 = Math.min(1, sec / K.slide), e1 = 1 - (1 - k1) * (1 - k1) * (1 - k1), e2 = m1lookStep(K.slide, K.slide + K.pull, sec), from = q.r - K.back * Math.max(8, +hull || 0), along = from + (q.r + m - from) * e1;
  const ex = q.x + ux * along, ey = q.y + uy * along, vx = q.x + ux * (q.r + m), vy = q.y + uy * (q.r + m); // the boat on its way out from behind the rim, and the window's middle a little outside the rim
  return { cx: vx + (u.x - vx) * e2, cy: vy + (u.y - vy) * e2, x: ex + (u.x - ex) * e2, y: ey + (u.y - ey) * e2, s: sE + (s - sE) * e2, rot: way + Math.atan2(Math.sin(r0 - way), Math.cos(r0 - way)) * e2, q, out: along - q.r };
}
function m1lookCommPageRect(s, sox, soy) { const V = s && s.hud && s.hud.m1look, c = V && V.comm; return c && c.on && c.rect ? { x: c.rect.x + c.rect.w / 2 + (sox || 0), y: c.rect.y + c.rect.h / 2 + (soy || 0), w: c.rect.w, h: c.rect.h } : null; }
function m1lookCommSource(scene, C, u, sp, px) { // the picture a ship is drawn from: its own sprite's, or for a flat-cut ship one baked near the size it is shown at (src/shiplookdraw.js slookTexture: made once for a size)
  const K = M1LOOK.comm; let key = sp.texture.key, whole = false;
  if (/^look-/.test(key) && typeof slookTexture === 'function' && typeof SLOOK === 'object' && SLOOK.K[u.kind] && typeof slookSideOf === 'function' && px > (sp.frame.cutWidth || 0) * 1.15) {
    const b = Math.min(K.bucket[1], Math.ceil(px / K.bucket[0]) * K.bucket[0]), k2 = slookTexture(scene, u.kind, slookSideOf(C, u), b); if (k2) { key = k2; whole = true; } }
  const tex = scene.textures.get(key), img = tex && typeof tex.getSourceImage === 'function' ? tex.getSourceImage() : null; if (!img || !(img.width > 0)) return null;
  return whole ? { img, x: 0, y: 0, w: img.width, h: img.height } : { img, x: sp.frame.cutX || 0, y: sp.frame.cutY || 0, w: sp.frame.cutWidth || img.width, h: sp.frame.cutHeight || img.height };
}
function m1lookCommRock(scene, ctx, r, X, Y, k, sec) { // a rock of the ambush's strand (src/m1rocks.js) in the window: its own picture, turned as it is in the world
  const T = M1ROCKS.tex, key = 'm1rocks-' + r.v; if (!scene.textures.exists(key)) return; const tex = scene.textures.get(key), img = tex && typeof tex.getSourceImage === 'function' ? tex.getSourceImage() : null; if (!img || !(img.width > 0)) return;
  const d = T.size * r.r / T.r * k; ctx.save(); ctx.translate(X(r.x), Y(r.y)); ctx.rotate(r.rot + r.spin * sec); try { ctx.drawImage(img, -d / 2, -d / 2, d, d); } catch (er) { /* a picture that cannot be read is left out */ } ctx.restore();
}
function m1lookCommPaint(scene, c, sub, s, col, E) { // E: the picture of the ship coming out of its rock (m1lookEmerge), or null: the window is on the ship as it is
  const K = M1LOOK.comm, C = scene.camp, ctx = c.ctx, q = K.res, w = c.rect.w * q, h = c.rect.h * q, u0 = sub.u, k = (E ? E.s : s) * q, mx = E ? E.cx : u0.x, my = E ? E.cy : u0.y, X = x => w / 2 + (x - mx) * k, Y = y => h / 2 + (y - my) * k;
  const PX = u => (E && u === u0 ? E.x : u.x), PY = u => (E && u === u0 ? E.y : u.y), RF = typeof m1rocksField === 'function' && typeof M1ROCKS === 'object' ? m1rocksField(C) : null, sec = C.t / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, c.W, c.H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  ctx.fillStyle = K.ink; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#cfe0f2'; // a few stars that slide as the ship flies
  for (let i = 0; i < K.stars; i++) { const hx = (i * 7919 + 131) % 1013 / 1013, hy = (i * 104729 + 17) % 997 / 997, d = 0.4 + 0.6 * ((i * 31) % 7) / 7, x = ((hx * w - mx * K.drift * d * q) % w + w) % w, y = ((hy * h - my * K.drift * d * q) % h + h) % h; ctx.globalAlpha = 0.25 + 0.5 * d; ctx.fillRect(x, y, q * (d > 0.8 ? 1.5 : 1), q * (d > 0.8 ? 1.5 : 1)); }
  const fl = m1lookFlares(C), near = [];
  for (let i = 0; i < C.ships.length && near.length < K.max; i++) { const u = C.ships[i], sp = u && u.hp > 0 && !u.docked && scene.sp ? scene.sp[u.id] : null; if (!sp || sp.visible === false || !sp.texture || !sp.frame) continue;
    const reach = Math.max(sp.displayWidth || 0, sp.displayHeight || 0) * k; if (Math.abs(X(PX(u)) - w / 2) > w / 2 + reach || Math.abs(Y(PY(u)) - h / 2) > h / 2 + reach) continue; near.push({ u, sp }); }
  if (RF) for (let i = 0; i < RF.rocks.length; i++) { const r = RF.rocks[i], reach = r.r * 1.3 * k; if ((E && r === E.q) || Math.abs(X(r.x) - w / 2) > w / 2 + reach || Math.abs(Y(r.y) - h / 2) > h / 2 + reach) continue; m1lookCommRock(scene, ctx, r, X, Y, k, sec); } // the rocks of the strand that are in the picture, under the ships (the one a ship is coming out of is drawn over it, below)
  near.sort((a, b) => (a.u === u0) - (b.u === u0) || (a.sp.depth || 0) - (b.sp.depth || 0)); // the ship the window is on is drawn last
  ctx.globalCompositeOperation = 'lighter';
  near.forEach(e => { const u = e.u, sp = e.sp, own = sp._l3 === true, f = fl.find(x => x.id === u.id), speed = Math.hypot(u.vx || 0, u.vy || 0); if (own && !f) return; // (a ship of the 3D look has its exhaust in its own picture)
    const hull = m1lookHull(sp, u) * k, side = typeof slookSideOf === 'function' ? slookSideOf(C, u) : 'neutral', tint = f ? '#ff9ec8' : side === 'foe' || side === 'alien' ? '#ff9ec8' : side === 'friend' ? '#9fd8ff' : '#ffd9a0';
    const len = hull * (K.flame[0] + K.flame[1] * Math.min(1, speed / Math.max(1, u.vmax || 60))) * (f ? 1 + f.hot : 1), sx = X(PX(u)), sy = Y(PY(u)), a = E && u === u0 ? E.rot : u.rot || 0; if (!(speed > 12) && !f) return;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); ctx.translate(-hull * 0.46, 0);
    ctx.globalAlpha = 0.85; ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(0, -hull * 0.1); ctx.lineTo(-len, 0); ctx.lineTo(0, hull * 0.1); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -hull * 0.045); ctx.lineTo(-len * 0.45, 0); ctx.lineTo(0, hull * 0.045); ctx.fill();
    if (f && f.k > 0) { const gr = hull * (0.7 + 0.8 * f.k), G = ctx.createRadialGradient(0, 0, 0, 0, 0, gr); G.addColorStop(0, 'rgba(255,158,200,.9)'); G.addColorStop(1, 'rgba(255,158,200,0)'); ctx.globalAlpha = f.k; ctx.fillStyle = G; ctx.beginPath(); ctx.arc(0, 0, gr, 0, 7); ctx.fill(); ctx.globalAlpha = 0.9 * f.k; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, hull * 0.2, 0, 7); ctx.fill(); }
    ctx.restore(); });
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  near.forEach(e => { const u = e.u, sp = e.sp, dw = (sp.displayWidth || 0) * k, dh = (sp.displayHeight || 0) * k; let src = null; try { src = m1lookCommSource(scene, C, u, sp, Math.max(dw, dh)); } catch (er) { src = null; } if (!src) return;
    ctx.save(); ctx.translate(X(PX(u)), Y(PY(u))); ctx.rotate(E && u === u0 ? E.rot : sp.rotation || 0);
    try { ctx.drawImage(src.img, src.x, src.y, src.w, src.h, -(sp.originX == null ? 0.5 : sp.originX) * dw, -(sp.originY == null ? 0.5 : sp.originY) * dh, dw, dh); } catch (er) { /* a picture that cannot be read is left out */ }
    ctx.restore(); });
  if (E && RF) m1lookCommRock(scene, ctx, E.q, X, Y, k, sec); // the rock the ship comes out from behind is over it: the ship and its drive's light show as they pass the rim
  const B = C.bullets || []; ctx.lineWidth = Math.max(1.5, 1.2 * q); ctx.lineCap = 'round';
  for (let i = 0, n = 0; i < B.length && n < K.shots; i++) { const b = B[i]; if (!b || b.dead) continue; const x = X(b.x), y = Y(b.y); if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue; n++;
    ctx.strokeStyle = typeof slookFireColor === 'function' ? slookFireColor(b.team === 'alien' ? 'foe' : b.team === 'neutral' ? 'neutral' : 'friend') : '#7df0c0'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (b.vx || 0) * 0.035 * k, y - (b.vy || 0) * 0.035 * k); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = 2 * q; ctx.strokeRect(q, q, w - 2 * q, h - 2 * q); // the frame, in the colour of the box's own (the speaker's), or the side's when the line is about another ship
  ctx.lineWidth = q; ctx.globalAlpha = 0.55; const t = 9 * q, m = 6 * q; [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(p => { ctx.beginPath(); ctx.moveTo(p[0] + t * p[2], p[1]); ctx.lineTo(p[0], p[1]); ctx.lineTo(p[0], p[1] + t * p[3]); ctx.stroke(); }); // the corner ticks of a camera's picture
  ctx.globalAlpha = 1; if (c.tex.refresh) c.tex.refresh();
}
function m1lookCommDraw(scene, V, k) {
  const K = M1LOOK.comm, C = scene.camp, S = scene.m1s, cur = S && !S.over && S.low === false ? S.cur : null, line = cur && cur.line, b = S && S.band, c = V.comm;
  const up = k > 0.5 && !!line && !!b && b.alpha > 0.01 && scene.mode === 'play' && !scene.mp, sub = up ? m1lookSubject(C, S.def && S.def.id, S.i, line) : null, sp = sub && scene.sp ? scene.sp[sub.u.id] : null;
  let show = false, s = 0, rect = null;
  if (sub && sp && sp.texture && sp.frame) {
    const atFoot = typeof m1sceneFootOn === 'function' && m1sceneFootOn(); // (the box is at the foot of the screen, 17 Dec 2026: the window is level with it, smaller, and the panels at the top left are nothing to it)
    rect = m1lookCommRect({ x: b.x, y: b.y, w: b.displayWidth, h: b.displayHeight }, atFoot ? null : scene.pageCols && scene.pageCols.left, atFoot ? M1SCENE_FOOT.cam : 0, atFoot && typeof campSpeechLow === 'function' && campSpeechLow(C) ? H + (typeof fillOy === 'function' ? fillOy() : 0) : 0);
    if (V.commCur !== cur) { V.commCur = cur; V.commTop = 0; } if (rect && !atFoot) rect.y = V.commTop = Math.max(V.commTop, rect.y); // (once down it stays there for the line: the sentence line fades in a few seconds)
    s = rect ? m1lookCommScale(m1lookHull(sp, sub.u), rect.w, rect.h) : 0;
    const main = scene.cameras.main, z = main.zoom > 0 ? main.zoom : 1, mid = main.midPoint || { x: sub.u.x, y: sub.u.y }, R = typeof fillR === 'function' ? fillR() : 1, off = Math.abs(sub.u.x - mid.x) * z > (main.width || 1280) / 2 / R || Math.abs(sub.u.y - mid.y) * z > (main.height || 720) / 2 / R;
    show = !!rect && (off || s >= z * K.more); // (a ship the flight view already shows as large is not shown again, smaller)
  }
  if (!show) { if (c && c.on) { c.on = false; c.img.setVisible(false); } return; }
  if (!c) { const W_ = K.w * K.res, H_ = 128 * K.res; if (scene.textures.exists('m1look-comm')) scene.textures.remove('m1look-comm'); const tex = scene.textures.createCanvas('m1look-comm', W_, H_), ctx = tex && tex.getContext ? tex.getContext() : null; if (!ctx) return;
    V.comm = { tex, ctx, W: W_, H: H_, on: false, rect: null, img: scene.add.image(0, 0, 'm1look-comm').setOrigin(0, 0).setScrollFactor(0).setDepth(K.depth).setScale(1 / K.res).setVisible(false) }; }
  const cc = V.comm; cc.rect = { x: rect.x, y: rect.y, w: rect.w, h: Math.min(rect.h, cc.H / K.res) }; cc.on = true;
  const col = sub.about ? (typeof slookColor === 'function' && typeof slookSideOf === 'function' ? slookColor(slookSideOf(C, sub.u)) : '#9fb3c8') : (typeof M1SCENE === 'object' && M1SCENE.color[line.who]) || '#ffffff';
  let E = null; const row = (M1LOOK.about[S.def && S.def.id] || {})[S.i]; // "Contacts in the rocks": the window first shows the boat coming out from behind its rock (the window's own picture, on the window's own time: the real one is over in a second, 2,000 px up the road), then closes in on it
  if (sub.about && row && row[1] === '@ambush' && typeof m1rocksField === 'function' && typeof m1rocksNear === 'function') { const F = m1rocksField(C), q = F ? F.from[sub.u.id] || m1rocksNear(F, sub.u.x, sub.u.y).q : null;
    if (q) { if (cc.emId !== sub.u.id || !(cc.emT <= C.t)) { cc.emId = sub.u.id; cc.emT = C.t; } E = m1lookEmerge(q, sub.u, m1lookHull(sp, sub.u), s, cc.rect.w, (C.t - cc.emT) / 1000, sp.rotation); } }
  m1lookCommPaint(scene, cc, sub, s, col, E);
  cc.img.setPosition(cc.rect.x, cc.rect.y).setAlpha(Math.min(1, b.alpha * 1.6)).setVisible(true); if (cc.img.setCrop) cc.img.setCrop(0, 0, cc.rect.w * K.res, cc.rect.h * K.res);
}

// ---- the frame ----
function m1lookIdle(scene, V) { // everything of the look is put away, and what it touched is as it was
  [V.moon, V.earth].forEach(o => { if (o && o.setVisible) o.setVisible(false); }); if (V.far && V.farOn) { V.far.clear(); V.farOn = false; } V.hide = 0; if (V.fg && V.fgOn) { V.fg.clear(); V.fgOn = false; } if (V.comm && V.comm.on) { V.comm.on = false; V.comm.img.setVisible(false); }
  if (V.luna) { V.luna = false; (scene.placeSets || []).forEach(e => { if (e && V.places && e.p === V.places.luna && e.im && e.im.active !== false && typeof e.im.setAlpha === 'function') e.im.setAlpha(1); }); }
  V.k = 0;
}
function m1lookFrame(scene, dt) {
  const C = scene && scene.camp; if (!C || !scene.hud || !scene.add || !scene.cameras || !scene.textures) return;
  let V = scene.hud.m1look; const on = m1lookOn(), part = on && m1lookPart(C);
  if (!V) { if (!part) return; V = scene.hud.m1look = { k: 0, moon: null, earth: null, fg: null, fgOn: false, comm: null, places: null, luna: false, far: null, farOn: false, hide: 0 }; } // (nothing is made in any other battle, or with the switch off)
  const K = M1LOOK.fade, ms = Math.max(0, Math.min(100, +dt || 0));
  V.k = part ? Math.min(1, V.k + ms / K.on) : Math.max(0, V.k - ms / K.off);
  if (!on || !(V.k > 0)) { m1lookIdle(scene, V); return; }
  m1lookSkyDraw(scene, V, V.k); m1lookFlareDraw(scene, V, part ? 1 : 0); m1lookCommDraw(scene, V, part ? 1 : 0);
}
