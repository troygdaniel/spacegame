// ---------- THE TERRITORIES ON THE TAB MAP (Troy, 17 Dec 2026: he saw the drawing of the territories of Sol, its "as the game's Tab map would show it" view, and said "love it") ----------
// The Tab map (src/campmap.js, src/campmapdraw.js) showed the places, the rings and the ships, and nothing of who holds what. With this on it has the political picture UNDER all of that: soft tinted regions round the Sun with
// clear borders and their names. THE INNER WORLDS (a blue disc out past Mars), the belt as shared ground (a grey hatch), THE RIM REPUBLIC in its two bands, the "OLD" RIM (Jupiter) and THE NEW RIM (Saturn) with the dashed line
// between them, a thin ring where the United Planets end, and past it the dotted edge of what the charts call empty. AFTER MISSION 4 IS WON (The Hidden Moon: the save has its result) the New Rim's red is hatched out to Uranus
// and Neptune and the far edge turns red: what the charts hid. Before that nothing is drawn past Saturn but the dotted edge and its words.
// A LOOK ONLY: nothing of the mission is read but where the places are and whether Mission 4 has a result. The names, the colours and the line between the Old Rim and the New are the BRIEFING'S (src/briefwide.js: BRIEFWIDE.names,
// .col, .text, .inner, .split), so the briefing and the Tab map agree; the four words this map adds are content keys of their own (tabterr.lbl.*). The regions are made from the level's own places (the Sun, Mars, Jupiter, Saturn
// of the Sol card, src/campsol.js): a level at another star has none, and its map is as it was. The Tab map has no pointer read-out, so the drawing's hover lines are not here; nor are its mission pips (the Tab map shows the
// goal of the mission being flown, not the nine).
// UNDER EVERYTHING: the regions and their names are drawn on a layer of their own BELOW the map's (the map's dark box moves down to it with the switch on), so the grid, the rings, the belts, the places, the ships, the routes
// and every mark and name are over them. The names fade as the map is zoomed in and are gone well before the closest zooms; each stands on its own band, on the side the drawing has it, moved round its ring when a place or
// another name is in the way or that side is out of the frame, and left out when there is no clear spot.
// The switch: CAMP.flags.tabterritories (ON in the table), ?tabterritories=0 / ?tabterritories=1. Off: the Tab map is today's, to the call.
//   tabterrOn()                          the switch
//   tabterrAfter4(P)                     PURE: has the story's Mission 4 been won in this save
//   tabterrPlan(level, after4)           PURE: the picture of a level, or null: { sun, r: { in, rimIn, split, rimOut, up, far }, regions: [{ id, r0, r1, col, a, hatch }] (outside in), borders: [{ id, r, col, w, a, dash }], labels: [{ id, key, r, alt, deg, size, ink }], after4 }
//   tabterrDisc(cx, cy, r, clip)         PURE: the disc cut to a convex frame, as a polygon [{ x, y }] (empty when it is outside)        tabterrFrame(F, corner)   the frame as that convex polygon (rounded corners)
//   tabterrHatch(cx, cy, r0, r1, F, step, dir)   PURE: the hatch lines of a band inside the frame: [[x0, y0, x1, y1]]                tabterrDashes(cx, cy, r, F, on, off)   PURE: a dashed circle's dashes inside the frame
//   tabterrFade(z)                       PURE: 0 to 1, how much of the names shows at a zoom                                         tabterrPlace(plan, sun, s, F, sizes, avoid)   PURE: where each name stands on the screen ({ id: { x, y } }, absent: left out)
//   tabterrOpen(s, mp, own)              the layer and the names, made once (campMapOpen)        tabterrBack(mp)   the layer the map's box is drawn on, or null        tabterrPaint(s, mp, g, F, f)   the regions and their names, a frame (campMapPaint)
const TABTERR = {
  rimIn: 0.2,                                          // the Republic begins this share of the way from the belt's outer edge to Jupiter's distance
  rimInBare: 0.45,                                     // (a system with no belt drawn: this share of the way from the inner worlds' edge to Jupiter's)
  rimOut: 0.5,                                         // the Republic ends this share of the way from Saturn's distance to Uranus's
  rimOutBare: 1.12,                                    // (no Uranus: this many times Saturn's distance)
  up: 1.02,                                            // the United Planets' ring: this many times the Republic's outer edge
  far: 1.04,                                           // the far edge: this many times Neptune's distance
  unclaimed: 0.5,                                      // (Mercury and Venus left unclaimed: the inner worlds begin this share of the way from Venus's distance to Earth's)
  ground: 0x03070f,                                    // the map's own dark box (src/campmapdraw.js)
  col: { belt: 0x8ea3b5, far: 0x6b7f91, line: 0xff8a75 },  // the belt's grey hatch, the dotted far edge, the dashed red of a border that is not settled (the others are BRIEFWIDE.col)
  fill: { inners: 0.2, oldrim: 0.1, newrim: 0.15, belt: 0.3, secret: 0.36 },   // how strong each tint is (belt and secret: their hatch lines)
  hatch: { belt: 7, secret: 8 },                       // px between hatch lines
  ink: { belt: '#8fa6ba', up: '#7fe9ff', far: '#8fa6ba', secret: '#ff9a86' },
  names: { belt: 'tabterr.lbl.belt', up: 'tabterr.lbl.upend', far: 'tabterr.lbl.far', secret: 'tabterr.lbl.secret' },   // the words this map adds; the five names of the regions are BRIEFWIDE.names
  size: { big: 15, name: 11, note: 9 },                // px of type: the Republic, a region, a note
  label: { a: 0.82, from: 1.15, to: 2.3 },             // the names: how strong; full up to this zoom of the map, gone by that one
  turn: [0, 14, -14, 28, -28, 42, -42, 60, -60, 80, -80, 105, -105, 130, -130, 155, -155, 180],   // degrees a name is moved round its ring, tried in this order, when its own side is taken or out of the frame
  keep: { x: 8, y: 4 },                                // px kept clear between a name and a place's mark or one of the map's own names
  lean: 0.72,                                          // a name's ends stay at least this share of its ring's radius from the Sun
  near: 0.55,                                          // the tints close in: this share of their strength (they soften over the same zooms as the names fade)
  depth: 151.5                                         // under the map's own layer (152) and over the glass panel (151); the names are a little over the regions
};
// Troy's choice pending (17 Dec): where the story is silent the drawing chose, and he has not yet said yes or no to each. Change a value here and the map follows; nothing else holds these.
const TABTERR_CHOICES = {
  belt: 'shared',            // the belt and Ceres. 'shared': shared ground the United Planets fleet guards (a grey hatch between the two borders); 'republic': the Rim Republic's (the Old Rim comes in to the inner worlds' edge); 'inners': the Inner Worlds' (their disc goes out past the belt)
  mercuryVenus: 'inners',    // Mercury and Venus. 'inners': inside the Inner Worlds' border; 'unclaimed': left out (the inner worlds begin between Venus and Earth)
  pastSaturn: 'after4',      // past Saturn. 'after4': blank ("nobody lives here") until Mission 4 is won, then the New Rim's red spreads to Uranus and Neptune; 'never': always blank; 'always': the red from the start
  upRing: true               // where the United Planets end: a thin ring just past Saturn, with its words. false: no ring (the title only, as the briefing has it)
};

function tabterrOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]tabterritories=([^&#]*)/i.exec(String(location.search || '')), v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('tabterritories');
}

// the campaign's own progress: Mission 4 of the story (src/m4story.js: its slot of its level) has a result in the save. A game with no Mission 4 (it is the play lane's) is always "before".
function tabterrAfter4(P) {
  try { return typeof M4STORY === 'object' && !!M4STORY && typeof campResultKey === 'function' && !!(P && P.results && P.results[campResultKey(M4STORY.level, M4STORY.at)]); } catch (e) { return false; }
}

function tabterrPlan(level, after4) {
  const wd = typeof campWorldOf === 'function' ? campWorldOf(level) : null, pl = typeof campPlaces === 'function' ? campPlaces(level) : null, B = typeof BRIEFWIDE === 'object' ? BRIEFWIDE : null, K = TABTERR, Q = TABTERR_CHOICES;
  if (!wd || !wd.star || wd.system !== 'sol' || !pl || !B || !pl.mars || !pl.jupiter || !pl.saturn) return null;
  const sun = { x: wd.star.x, y: wd.star.y }, far = id => (pl[id] && !pl[id].hidden ? Math.hypot(pl[id].x - sun.x, pl[id].y - sun.y) : 0);
  const rIn = far('mars') * B.inner, rJ = far('jupiter'), rS = far('saturn'), rU = far('uranus'), rN = far('neptune'); if (!(rIn > 0 && rJ > rIn && rS > rJ)) return null; // (not laid out like Sol: no picture, never a guess)
  const beltOut = Math.max.apply(null, (wd.bands || []).map(b => b.r1).filter(r => r > rIn && r < rJ).concat(0));
  const rimIn = beltOut ? beltOut + (rJ - beltOut) * K.rimIn : rIn + (rJ - rIn) * K.rimInBare, split = rJ + (rS - rJ) * B.split, rimOut = rU > rS ? rS + (rU - rS) * K.rimOut : rS * K.rimOutBare, up = rimOut * K.up, rFar = rN > rimOut ? rN * K.far : 0;
  const secret = !!rFar && (Q.pastSaturn === 'always' || (Q.pastSaturn === 'after4' && !!after4)), C = B.col, T = B.text;
  const edgeIn = Q.belt === 'inners' ? rimIn : rIn, repIn = Q.belt === 'republic' ? rIn : rimIn, r0 = Q.mercuryVenus === 'unclaimed' && far('venus') && far('earth') ? far('venus') + (far('earth') - far('venus')) * K.unclaimed : 0;
  const regions = [], borders = [], labels = [];
  if (secret) regions.push({ id: 'secret', r0: rimOut, r1: rFar, col: C.newrim, a: K.fill.secret, hatch: -K.hatch.secret });
  regions.push({ id: 'newrim', r0: split, r1: rimOut, col: C.newrim, a: K.fill.newrim });
  regions.push({ id: 'oldrim', r0: repIn, r1: split, col: C.oldrim, a: K.fill.oldrim });
  if (Q.belt === 'shared') regions.push({ id: 'belt', r0: rIn, r1: rimIn, col: K.col.belt, a: K.fill.belt, hatch: K.hatch.belt });
  regions.push({ id: 'inners', r0, r1: edgeIn, col: C.inners, a: K.fill.inners });
  if (rFar) borders.push(secret ? { id: 'far', r: rFar, col: K.col.line, w: 1.4, a: 0.9, dash: [3, 6] } : { id: 'far', r: rFar, col: K.col.far, w: 1, a: 0.9, dash: [1.5, 7] });
  if (Q.upRing) borders.push({ id: 'up', r: up, col: C.rule, w: 1, a: 0.6 });
  borders.push({ id: 'rimOut', r: rimOut, col: C.oldrim, w: 1.6, a: 0.8 });
  if (repIn > edgeIn) borders.push({ id: 'rimIn', r: repIn, col: C.oldrim, w: 1.6, a: 0.8 });
  borders.push({ id: 'split', r: split, col: K.col.line, w: 1.6, a: 0.95, dash: [10, 7] });   // the line between the Old Rim and the New: dashed, not settled
  borders.push({ id: 'inners', r: edgeIn, col: C.inners, w: 1.8, a: 1 });
  if (r0) borders.push({ id: 'innersIn', r: r0, col: C.inners, w: 1, a: 0.7 });
  // the names: each on its own band, on the side the drawing has it (-90: over the Sun, 90: under it)
  labels.push({ id: 'republic', key: B.names.republic, r: split - (split - rJ) * 0.35, alt: [rS + (rimOut - rS) * 0.5], deg: -90, size: K.size.big, ink: T.republic });   // (by the line between its two rims; when that is taken, over the Sun in the New Rim's band)
  labels.push({ id: 'inners', key: B.names.inners, r: (r0 + edgeIn) / 2 + (edgeIn - r0) * 0.3, deg: -90, size: K.size.name, ink: T.inners });
  labels.push({ id: 'oldrim', key: B.names.oldrim, r: (repIn + rJ) / 2, deg: 90, size: K.size.name, ink: T.oldrim });
  labels.push({ id: 'newrim', key: B.names.newrim, r: rS + (rimOut - rS) * 0.5, deg: 90, size: K.size.name, ink: T.newrim });
  if (rFar) labels.push(secret ? { id: 'far', key: K.names.secret, r: (rU + rN) / 2, deg: -90, size: K.size.name, ink: K.ink.secret } : { id: 'far', key: K.names.far, r: (rU + rN) / 2, deg: -90, size: K.size.name, ink: K.ink.far });
  if (Q.belt === 'shared') labels.push({ id: 'belt', key: K.names.belt, r: (rIn + rimIn) / 2, deg: 90, size: K.size.note, ink: K.ink.belt });
  if (Q.upRing) labels.push({ id: 'up', key: K.names.up, r: up + (rFar ? Math.min(rU - up, up * 0.08) * 0.5 : up * 0.04), deg: 90, size: K.size.note, ink: K.ink.up });
  return { sun, r: { in: edgeIn, rimIn: repIn, split, rimOut, up, far: rFar }, regions, borders, labels, after4: secret, united: { key: B.names.united, ink: T.united, rule: C.rule } };
}

// ---------- the cutting (the map has no mask: whatever is drawn is cut to the frame here) ----------
function tabterrFrame(F, corner) { // the frame as a convex polygon, its corners rounded as the card's box is
  const c = Math.max(0, Math.min(+corner || 0, F.w / 2, F.h / 2)), out = [], n = c > 0 ? 5 : 0;
  [[F.x + F.w - c, F.y + c, -90], [F.x + F.w - c, F.y + F.h - c, 0], [F.x + c, F.y + F.h - c, 90], [F.x + c, F.y + c, 180]].forEach(q => {
    for (let i = 0; i <= n; i++) { const a = (q[2] + (n ? 90 * i / n : 0)) * Math.PI / 180; out.push({ x: q[0] + Math.cos(a) * c, y: q[1] + Math.sin(a) * c }); }
  });
  return out;
}
function tabterrDisc(cx, cy, r, clip) {
  if (!(r > 0.5) || !clip || clip.length < 3) return [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, allIn = true; clip.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); if (Math.hypot(p.x - cx, p.y - cy) > r) allIn = false; });
  if (cx + r < x0 || cx - r > x1 || cy + r < y0 || cy - r > y1) return [];
  if (allIn) return clip.map(p => ({ x: p.x, y: p.y }));                                          // the frame is wholly inside the disc
  const n = Math.max(32, Math.min(1440, Math.ceil(Math.PI / Math.acos(1 - Math.min(0.9, 0.35 / r)))));   // as many sides as keep the polygon within a third of a pixel of the circle
  let poly = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; poly.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
  for (let i = 0; i < clip.length && poly.length; i++) {                                          // cut by each side of the frame in turn (the frame's points go clockwise on the screen: inside is to the right of a side)
    const a = clip[i], b = clip[(i + 1) % clip.length], ex = b.x - a.x, ey = b.y - a.y, side = p => ex * (p.y - a.y) - ey * (p.x - a.x), next = [];
    for (let k = 0; k < poly.length; k++) {
      const p = poly[k], q = poly[(k + 1) % poly.length], sp = side(p), sq = side(q);
      if (sp >= 0) next.push(p);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); next.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }); }
    }
    poly = next;
  }
  return poly.length >= 3 ? poly : [];
}
// the hatch of a band: lines a `step` apart, leaning one way (dir 1) or the other (-1), counted from the Sun so they do not swim when the map is dragged; each cut to the band and to the frame
function tabterrHatch(cx, cy, r0, r1, F, step, dir) {
  const out = [], q = Math.SQRT1_2, dx = q, dy = dir < 0 ? -q : q, nx = -dy, ny = dx; if (!(step > 0) || !(r1 > 0)) return out;
  const cs = [[F.x, F.y], [F.x + F.w, F.y], [F.x, F.y + F.h], [F.x + F.w, F.y + F.h]].map(p => (p[0] - cx) * nx + (p[1] - cy) * ny), k0 = Math.max(Math.ceil(Math.min.apply(null, cs) / step), Math.ceil(-r1 / step)), k1 = Math.min(Math.floor(Math.max.apply(null, cs) / step), Math.floor(r1 / step));
  for (let k = k0; k <= k1; k++) {
    const h = k * step, fx = cx + nx * h, fy = cy + ny * h, a2 = r1 * r1 - h * h; if (!(a2 > 0)) continue;
    let t0 = -Infinity, t1 = Infinity;                                                              // the part of the line inside the frame
    [[fx, dx, F.x, F.x + F.w], [fy, dy, F.y, F.y + F.h]].forEach(([o, d, lo, hi]) => { const u = (lo - o) / d, v = (hi - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); });
    if (!(t1 > t0)) continue;
    const a = Math.sqrt(a2), b = r0 > Math.abs(h) ? Math.sqrt(r0 * r0 - h * h) : 0, segs = b > 0 ? [[-a, -b], [b, a]] : [[-a, a]];
    segs.forEach(sg => { const u = Math.max(sg[0], t0), v = Math.min(sg[1], t1); if (v - u > 0.75) out.push([fx + dx * u, fy + dy * u, fx + dx * v, fy + dy * v]); });
  }
  return out;
}
// a dashed circle: the dashes that lie inside the frame, counted round from the circle's own east so they stand still when the map is dragged
function tabterrDashes(cx, cy, r, F, on, off) {
  const out = [], per = on + off; if (!(r > 1) || !(per > 0)) return out;
  if (cx + r < F.x || cx - r > F.x + F.w || cy + r < F.y || cy - r > F.y + F.h) return out;
  const n = Math.max(8, Math.round(Math.PI * 2 * r / per)), da = Math.PI * 2 / n, span = da * on / per, inF = (x, y) => x >= F.x && x <= F.x + F.w && y >= F.y && y <= F.y + F.h;
  for (let i = 0; i < n; i++) {
    const a = i * da, x0 = cx + Math.cos(a) * r, y0 = cy + Math.sin(a) * r, x1 = cx + Math.cos(a + span) * r, y1 = cy + Math.sin(a + span) * r;
    if (inF(x0, y0) && inF(x1, y1)) out.push([x0, y0, x1, y1]);
  }
  return out;
}

// ---------- the names ----------
const tabterrFade = z => { const L = TABTERR.label; return Math.max(0, Math.min(1, (L.to - z) / (L.to - L.from))); };
// where each name stands: on its band, on its own side when that is in the frame and clear of the places and of the names already put; else moved round the ring; else left out.
// sizes: { id: { w, h } } (px of the words); avoid: [{ x, y, hw, hh }] (the boxes of the places' marks and of the map's own names, on the screen). Deterministic: the same view gives the same places.
// A name with no clear spot is LEFT OUT, as the map leaves out a place's name far out (the inner worlds' disc is full of places when the whole system is up: its name is there from the next zoom in).
function tabterrPlace(plan, sun, s, F, sizes, avoid) {
  const out = {}, put = [], K = TABTERR, m = 5; if (!plan) return out;
  plan.labels.forEach(l => {
    const z = sizes[l.id] || { w: 80, h: 12 }, hw = z.w / 2, hh = z.h / 2;
    [l.r].concat(l.alt || []).some(r => {                                                           // its own ring first, then the others it may stand on
      const R = r * s; if (!(R > hh + 2) || Math.PI * R < z.w * 0.9) return false;                  // the ring is too small on the screen to carry the name
      for (let i = 0; i < K.turn.length; i++) {
        const a = (l.deg + K.turn[i]) * Math.PI / 180, x = sun.x + Math.cos(a) * R, y = sun.y + Math.sin(a) * R;
        if (x - hw < F.x + m || x + hw > F.x + F.w - m || y - hh < F.y + m || y + hh > F.y + F.h - m) continue;
        if (Math.min(Math.hypot(x - hw - sun.x, y - sun.y), Math.hypot(x + hw - sun.x, y - sun.y)) < R * K.lean) continue;   // the words run along their ring, not across it: at the ring's side a long name would reach in over the regions inside
        if ((avoid || []).some(b => Math.abs(b.x - x) < (b.hw || 0) + hw + K.keep.x && Math.abs(b.y - y) < (b.hh || 0) + hh + K.keep.y)) continue;
        if (put.some(b => Math.abs(b.x - x) < b.hw + hw + 8 && Math.abs(b.y - y) < b.hh + hh + 3)) continue;
        out[l.id] = { x, y }; put.push({ x, y, hw, hh }); return true;
      }
      return false;
    });
  });
  return out;
}

// ---------- THE DRAWING (graphics calls and the game's own text only) ----------
function tabterrOpen(s, mp, own) {
  if (!s || !mp || !s.camp || !tabterrOn()) return false; const plan = tabterrPlan(s.camp.level, tabterrAfter4(s.P)); if (!plan) return false;
  const K = TABTERR, face = mp.dom && typeof CAMPMAPPANEL === 'object' ? { fontFamily: CAMPMAPPANEL.face } : {}, mk = (key, size, ink, o) => own(s.add.text(0, 0, uiText(key), uiFont(size, ink, Object.assign({ fontStyle: 'bold', letterSpacing: 2 }, face, o || {})))).setOrigin(0.5).setDepth(K.depth + 0.2).setVisible(false);
  mp.tg = own(s.add.graphics()).setDepth(K.depth);
  mp.tt = { plan, t: {}, united: mk(plan.united.key, K.size.name, plan.united.ink).setOrigin(0, 0.5) };
  plan.labels.forEach(l => { mp.tt.t[l.id] = mk(l.key, l.size, l.ink, l.size === K.size.big ? { letterSpacing: 4 } : null); });
  return true;
}
const tabterrBack = mp => (mp && mp.tt && mp.tg) || null;
function tabterrPaint(s, mp, g, F, f) {
  const T = mp && mp.tt; if (!T || !g) return; const P = T.plan, K = TABTERR, S = f.s, c = { x: F.x + F.w / 2 + (P.sun.x - f.cx) * S, y: F.y + F.h / 2 + (P.sun.y - f.cy) * S };
  const clip = tabterrFrame(F, mp.dom && typeof CAMPMAPPANEL === 'object' ? CAMPMAPPANEL.box.r : 0), fade = tabterrFade(mp.z == null ? 1 : mp.z), soft = K.near + (1 - K.near) * fade, disc = (r, col, a) => { const pts = tabterrDisc(c.x, c.y, r * S, clip); if (pts.length) g.fillStyle(col, a).fillPoints(pts, true); };
  // the regions, from the outside in: each disc is first put back to the map's own dark, then tinted, so no tint lies over another; a hatched band has lines and no tint
  P.regions.forEach(R => { disc(R.r1, K.ground, 1); if (!R.hatch) disc(R.r1, R.col, R.a * soft); });
  const last = P.regions[P.regions.length - 1]; if (last && last.r0 > 0) disc(last.r0, K.ground, 1);   // (the middle of the innermost region, when it has one, is the map's dark again)
  P.regions.forEach(R => { if (!R.hatch) return; g.lineStyle(1, R.col, R.a * soft); tabterrHatch(c.x, c.y, R.r0 * S, R.r1 * S, F, Math.abs(R.hatch), R.hatch).forEach(q => g.lineBetween(q[0], q[1], q[2], q[3])); });
  // the borders
  P.borders.forEach(b => {
    g.lineStyle(b.w, b.col, b.a);
    if (b.dash) tabterrDashes(c.x, c.y, b.r * S, F, b.dash[0], b.dash[1]).forEach(q => g.lineBetween(q[0], q[1], q[2], q[3]));
    else if (typeof campMapArcs === 'function') campMapArcs(c.x, c.y, b.r * S, F).forEach(pts => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.strokePath(); });
  });
  // the names: under the map's own layer, fading as the map is zoomed in
  const a = K.label.a * fade, hide = t => { if (t) t.setVisible(false); };
  if (!(a > 0.02)) { Object.keys(T.t).forEach(k => hide(T.t[k])); hide(T.united); return; }
  const C = s.camp, pl = typeof campPlaces === 'function' ? campPlaces(C.level) : {}, avoid = Object.keys(pl).filter(id => pl[id] && !pl[id].hidden && (mp.whole || !pl[id].far)).map(id => ({ x: F.x + F.w / 2 + (pl[id].x - f.cx) * S, y: F.y + F.h / 2 + (pl[id].y - f.cy) * S, hw: 8, hh: 8 }));
  (mp.nameObjs || []).concat([mp.goalText, mp.routeText]).forEach(t => { if (!t || t.visible === false || t.gone || !(+t.width > 0)) return; const ox = typeof t.originX === 'number' ? t.originX : 0.5, oy = typeof t.originY === 'number' ? t.originY : 0.5, w = +t.width, h = +t.height || 12; avoid.push({ x: t.x + w * (0.5 - ox), y: t.y + h * (0.5 - oy), hw: w / 2, hh: h / 2 }); });   // the map's own names (the places', the belt's, the goal's, the route's): a region's name never stands under one
  const sizes = {}; P.labels.forEach(l => { const t = T.t[l.id]; sizes[l.id] = { w: +t.width || String(t.text || '').length * l.size * 0.8, h: +t.height || l.size + 4 }; });
  const at = tabterrPlace(P, c, S, F, sizes, avoid);
  P.labels.forEach(l => { const t = T.t[l.id], q = at[l.id]; if (!q) { hide(t); return; } t.setPosition(Math.round(q.x), Math.round(q.y)).setAlpha(a).setVisible(true); });
  const ux = F.x + 16, uy = F.y + 18, uw = +T.united.width || 150; T.united.setPosition(ux, uy).setAlpha(a).setVisible(true);   // the whole, as the briefing has it: the title in the corner, a rule under it
  g.lineStyle(1.5, P.united.rule, 0.55 * a).lineBetween(ux, uy + 10, ux + uw, uy + 10);
}
