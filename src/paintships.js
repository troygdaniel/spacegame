// ---------- PAINTED SHIPS: the framework (Troy, 27 Dec 2026: "make the ships look waaay better ... make them look amazing. including how they fly"; he picked take A of the sampler, "Painted model", without the gun rods) ----------
// THE PICTURE ONLY. Nothing of the sim is written, none of its random numbers is read; the clock is the battle's (C.t), so a pause holds it still.
// Switch: campFeatureOn('paintships') (src/feat_paintships.js; ?paintships=0 gives the ships of before). Off: nothing here runs, and a sprite that wore a painted picture gets its own back.
//
// A PAINTER draws one class of ship as a layered painting seen from above: PAINTSHIPS.add(kind, { len, draw(ctx, o) }) (the fighters: src/paintships_fighters.js; every other class: src/paintships_fleet.js).
// A ship whose kind HAS a painter wears the painted picture; a ship whose kind has none is left exactly as it was (so the game works with only some classes painted).
//   kind      the sim's own u.kind ('fighter', 'carrier', 'skiff' ...), or a variant the ship wears (u.m2look), or 'haleship' (the longer ship Hale flies from mission 1.2 on, src/m1story.js m1storyHaleShip)
//   painter   { len: the hull's length in the painter's own units (centred on 0, the nose at +len/2; the fleet's are the table's length over 25 px, the fighters' 2.06: any unit will do, o.unit says how many px one is),
//               draw(ctx, o): draws the hull once into ctx, which is already at the hull's centre, turned nose to +x and scaled so 1 unit = o.unit px,
//               (the BANK is the painter's: it squashes the hull across the roll axis and shifts the raised layers from o.roll; the framework never squashes a picture; one that ignores o.roll is simply drawn level)
//               optional: anim: seconds a step of o.t (0: no moving detail, o.t stays 0; none given: PAINTSHIPS.K.anim), eng: [[x, y], ...] the nozzles in its units (src/paintfly.js warms them with the thrust) }
//   o         { kind, unit, side: 'friend' | 'protect' | 'foe' | 'alien' | 'neutral', pilot: 'hale' | 'pim' | 'noor' | 'grey' | null, leader, ace, roll (rad), light: [lx, ly] the sun's direction in the SHIP's frame (unit),
//               dmg: 0..3, t: seconds, px: one screen pixel in units, tone(rgb, k), mix(a, b, t), css(rgb, a) }
//   A painter draws ONLY the hull (no flames, trails, shields or bars). Shading darkens or slightly brightens a plate's own colour by the light; never a wash toward white.
// THE CACHE: a hull is painted into a small canvas keyed by its class, pilot, side, the heading's step against the sun, the bank's step and the damage step; ships that share a key share the canvas; a canvas
// nobody has worn for PAINTSHIPS.K.keep ms is taken for the next new key. Nothing is painted in a frame in which no key changes, and at most K.cap pictures are painted in one frame.
// THE HOOKS (each one guarded line): src/campaignscene.js sync() calls paintShipsSync after the other looks; src/look3dpaint.js and src/campnicefoes.js stand back from a ship that paintShipsWears; src/aceflightlook.js
// treats a painted sprite as it treats the other painted ones; src/camppilotlooks.js lays no stripe over one; src/artpics.js leaves a painted cruiser its painted picture; src/camphalelook.js leaves the flown ship its own paint (paintShipsNoWhite). The far view's signal shapes stay as they are.
//   paintShipsOn()                    the switch (read again every K.memoMs)
//   paintShipsKind(C, u)              PURE: the painter's key for a ship, '' when its kind has no painter
//   paintShipsSide / Pilot / Leader / Ace / Damage (C, u)   PURE: the fields of o, from the sim's own
//   paintShipsLight(rot, out)         PURE: the sun (CINE_LIGHT when it is there) in the frame of a ship that heads `rot`
//   paintShipsKey(kind, f)            PURE: the cache key of a picture
//   paintShipsDraw(ctx, w, kind, f)   paints one picture into a square canvas w px wide (the game's cache, the tests and the contact sheets all go through it)
//   paintShipsWears(scene, u, sp)     does this ship wear a painted picture this frame?
//   paintShipsSync(scene, u, sp, F)   the scene's hook, once a ship a frame
//   paintShipsNoWhite(mode)           is the flown ship's white repaint off (painted ships on, and ?hale=white not asked for by name)?
const PAINTSHIPS = {
  kinds: {},
  add(kind, painter) { this.kinds[kind] = painter; },
  K: {
    memoMs: 200,                               // the switch is read again this often
    sun: [-0.75, -0.66],                       // the sampler's SUN (upper left), used when the backdrop's shared CINE_LIGHT is not there
    head: 24,                                  // the heading's steps round the circle (the light on a hull moves in steps of 15 degrees)
    bank: 0.14,                                // rad a step of the bank
    bankMax: 1.5,                              // the farthest bank a picture is painted at (a roll right round is folded back onto this side)
    dmg: [0.75, 0.5, 0.25],                    // the damage steps: under these shares of the hull
    anim: 0.5,                                 // s: a step of o.t for a painter that does not say (its lights blink in steps of this)
    bake: { k: 3.5, min: 112, max: 448, q: 16 }, // a hull is painted at k times its length in the world (a flown fighter is shown up to three times closer), never under min px or over max, in steps of q px
    pad: 3,                                    // the margin round the hull in the world, px: the flat look's own (so the picture is the same width)
    cap: 6,                                    // the most pictures painted in one frame (a ship that has one keeps it a frame more)
    keep: 2500,                                // ms a canvas nobody wears is left alone before a new key may take it (a kill's flash may still show it)
    pool: 320                                  // over this many canvases the one unworn longest is taken at once
  },
  memo: { at: -1e9, on: false },
  WHITE: [255, 255, 255]
};
// ---- colour and light: the sampler's own helpers (tone: the plate's own colour, darker or a touch brighter, never mixed toward white) ----
const paintShipsCss = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
const paintShipsMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const paintShipsMul = (a, k) => [Math.min(255, a[0] * k), Math.min(255, a[1] * k), Math.min(255, a[2] * k)];
const paintShipsTone = (col, k) => paintShipsCss(paintShipsMul(col, 0.5 + 0.64 * (k < 0 ? 0 : k > 1 ? 1 : k)));
const paintShipsHx = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
const paintShipsLamb = (L, th, ps) => { const v = Math.sin(ps) * L[0] + Math.sin(th) * Math.cos(ps) * L[1] + Math.cos(th) * Math.cos(ps) * L[2]; return v < 0 ? 0 : v > 1 ? 1 : v; }; // a plate tipped th to the side and ps forward, under the light L [x, y, z]
PAINTSHIPS.css = paintShipsCss; PAINTSHIPS.mix = paintShipsMix; PAINTSHIPS.mul = paintShipsMul; PAINTSHIPS.tone = paintShipsTone; PAINTSHIPS.hx = paintShipsHx; PAINTSHIPS.lamb = paintShipsLamb;

function paintShipsOn(fresh) {
  const M = PAINTSHIPS.memo, now = typeof performance !== 'undefined' && performance && typeof performance.now === 'function' ? performance.now() : Date.now();
  if (fresh || now - M.at > PAINTSHIPS.K.memoMs || now < M.at) { M.at = now; M.on = typeof campFeatureOn === 'function' && campFeatureOn('paintships'); }
  return M.on;
}
const paintShipsHas = k => typeof k === 'string' && k !== '' && Object.prototype.hasOwnProperty.call(PAINTSHIPS.kinds, k) && !!PAINTSHIPS.kinds[k] && typeof PAINTSHIPS.kinds[k].draw === 'function';
function paintShipsKind(C, u) {
  if (!u || typeof u.kind !== 'string') return '';
  if (u.kind === 'fighter' && paintShipsHas('haleship') && typeof m1storyHaleShip === 'function' && m1storyHaleShip(C, u)) return 'haleship'; // the longer ship Hale flies from mission 1.2 on
  if (u.m2look && paintShipsHas(u.m2look)) return u.m2look;                                                                                 // a variant of its kind's picture (the story's ship with no cockpit)
  return paintShipsHas(u.kind) ? u.kind : '';
}
// ---- the fields of o, from the sim's own tables ----
const paintShipsSide = (u, prot) => (typeof slookSide === 'function' ? slookSide(u, !!prot) : !u ? 'neutral' : u.team === 'earth' ? (prot || u.kind === 'freighter' ? 'protect' : 'friend') : u.team === 'alien' ? (u.faction === 'pirate' ? 'foe' : 'alien') : prot ? 'protect' : 'neutral');
const paintShipsNum = u => (typeof campFlightNum === 'function' ? campFlightNum(u) : parseInt(String(u.id).split('-')[1], 10) || 0);
function paintShipsPilot(C, u) { // whose paint a fighter of his wears: the rule of src/fighters4.js fighters4Who (the pilot's own ship is the first of his squad; any other is one of the grey wing), asked whatever that switch says
  if (!u || u.kind !== 'fighter' || u.team !== 'earth') return null;
  const cast = typeof FIGHTERS4 === 'object' && FIGHTERS4 && FIGHTERS4.cast ? FIGHTERS4.cast : { wedge: 'hale', kara: 'noor', apollo: 'pim' }, who = cast[u.pilot];
  if (!who) return 'grey';
  if (C && C.ships) { const n = paintShipsNum(u), S = C.ships; for (let i = 0; i < S.length; i++) { const s = S[i]; if (s !== u && s.kind === 'fighter' && s.team === 'earth' && s.hp > 0 && s.pilot === u.pilot && paintShipsNum(s) < n) return 'grey'; } }
  return who;
}
const paintShipsLeader = u => !!u && (u.kind === 'pirateleader' || !!u.rival);
const paintShipsAce = u => !!u && !!u.ofAce;
function paintShipsDamage(u) { if (!u || !(u.maxHp > 0) || !(u.hp >= 0)) return 0; const f = u.hp / u.maxHp, A = PAINTSHIPS.K.dmg; let d = 0; for (let i = 0; i < A.length; i++) if (f < A[i]) d = i + 1; return d; }
function paintShipsSun() { const G = typeof CINE_LIGHT === 'object' && CINE_LIGHT && CINE_LIGHT.sun ? CINE_LIGHT.sun : null; return G && isFinite(G[0]) && isFinite(G[1]) ? G : PAINTSHIPS.K.sun; }
function paintShipsLight(rot, out) { // where the light comes FROM, in the frame of a ship that heads rot (nose at +x): a unit vector
  const S = paintShipsSun(), c = Math.cos(rot || 0), s = Math.sin(rot || 0), x = S[0] * c + S[1] * s, y = -S[0] * s + S[1] * c, l = Math.hypot(x, y) || 1; out = out || [0, 0]; out[0] = x / l; out[1] = y / l; return out;
}
const paintShipsHeadStep = rot => { const n = PAINTSHIPS.K.head, k = Math.round((+rot || 0) / (2 * Math.PI) * n) % n; return k < 0 ? k + n : k; };
const paintShipsHeadRot = i => i / PAINTSHIPS.K.head * 2 * Math.PI;
const paintShipsBankStep = roll => { const K = PAINTSHIPS.K, r = +roll || 0, c = r > K.bankMax ? K.bankMax : r < -K.bankMax ? -K.bankMax : r, k = Math.round(c / K.bank); return k === 0 ? 0 : k; };
const paintShipsFold = roll => { let r = Math.atan2(Math.sin(roll || 0), Math.cos(roll || 0)); if (r > Math.PI / 2) r = Math.PI - r; else if (r < -Math.PI / 2) r = -Math.PI - r; return r; }; // a roll right round, seen from above: past her side she shows the same face again
const paintShipsAnim = P => (P && P.anim !== undefined ? +P.anim || 0 : PAINTSHIPS.K.anim);
// f: { pilot, side, leader, ace, head (step), bank (step), dmg, tstep, L (the hull's length in the picture, px) }
function paintShipsKey(kind, f) { return kind + '|' + (f.pilot || '-') + '|' + (f.side || '-') + '|' + (f.leader ? 'l' : '') + (f.ace ? 'a' : '') + '|' + (f.head | 0) + '|' + (f.bank | 0) + '|' + (f.dmg | 0) + '|' + (f.tstep | 0) + '|' + (f.L | 0); }
const PAINTSHIPS_O = { kind: '', unit: 1, side: 'neutral', pilot: null, leader: false, ace: false, roll: 0, light: [0, -1], dmg: 0, t: 0, px: 1, tone: paintShipsTone, mix: paintShipsMix, css: paintShipsCss };
function paintShipsDraw(ctx, w, kind, f) { // one picture: the hull f.L px long in the middle of a square canvas w px wide; false when the kind has no painter
  const P = PAINTSHIPS.kinds[kind]; if (!ctx || !P || typeof P.draw !== 'function' || !(P.len > 0)) return false;
  const o = PAINTSHIPS_O, unit = f.L / P.len, an = paintShipsAnim(P);
  o.kind = kind; o.unit = unit; o.px = 1 / unit; o.side = f.side || 'neutral'; o.pilot = f.pilot || null; o.leader = !!f.leader; o.ace = !!f.ace; o.dmg = f.dmg | 0;
  o.roll = (f.bank | 0) * PAINTSHIPS.K.bank; o.t = an > 0 ? (f.tstep | 0) * an : 0; paintShipsLight(paintShipsHeadRot(f.head | 0), o.light);
  ctx.save(); if (typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, w); ctx.translate(w / 2, w / 2); ctx.scale(unit, unit); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
  try { P.draw(ctx, o); } finally { ctx.restore(); }
  return true;
}
// ---- the size of a ship and of its picture ----
function paintShipsLen(C, u, kind) { // the hull's length in the world, px: the sim's table (CAMP.size), as the flat look's
  const T = typeof CAMP === 'object' && CAMP && CAMP.size ? CAMP.size : null, t = T ? T[u.kind] : null, len = t && t.len > 0 ? t.len : typeof slookLen === 'function' ? slookLen(u.kind) : 26;
  if (kind === 'haleship' && typeof M1STORY === 'object' && M1STORY && M1STORY.hale) return len * (M1STORY.hale.k > 0 ? M1STORY.hale.k : 1) * (typeof CAMP === 'object' && CAMP.hale && CAMP.hale.size > 0 ? CAMP.hale.size : 1); // (his ship is drawn longer than the fighter it flies as: src/m1story.js)
  return len;
}
function paintShipsBake(len) { const B = PAINTSHIPS.K.bake, L = Math.max(B.min, Math.min(B.max, len * B.k)); return Math.ceil(L / B.q) * B.q; }
const paintShipsWide = (L, len) => Math.ceil(L * (1 + 2 * PAINTSHIPS.K.pad / Math.max(1, len)) / 4) * 4;
// ---- the scene's side ----
const paintShipsNow = scene => (scene.time && scene.time.now !== undefined ? +scene.time.now : typeof performance !== 'undefined' ? performance.now() : 0);
function paintShipsKeep(scene) { // the look's own state on the scene: st by ship id, the canvases (slots) and which key each holds; made new for a new battle (the canvases stay)
  let S = scene._ps; if (!S) S = scene._ps = { C: null, st: {}, slots: [], map: new Map(), n: 0, pass: 0, painted: 0, now: -1 };
  if (S.C !== scene.camp) { for (const id in S.st) { if (typeof paintFlyDrop === 'function') paintFlyDrop(S.st[id]); } S.C = scene.camp; S.st = {}; }
  return S;
}
function paintShipsTick(scene, S, now) { // a new frame: what was painted is counted afresh, and a ship that was not seen last frame is gone (its lights go with it)
  if (S.now === now) return; S.now = now; S.painted = 0;
  for (const id in S.st) { const st = S.st[id]; if (st.seen < S.pass) { if (typeof paintFlyDrop === 'function') paintFlyDrop(st); delete S.st[id]; } }
  S.pass++;
}
function paintShipsSlot(scene, S, w, now) { // a canvas w px wide for a new key: one nobody has worn for a while, else a new one
  const K = PAINTSHIPS.K; let c = null, old = null;
  for (let i = 0; i < S.slots.length; i++) { const q = S.slots[i]; if (q.w !== w || !scene.textures.exists(q.key)) continue; if (now - q.at > K.keep) { c = q; break; } if (q.pass < S.pass - 1 && (!old || q.at < old.at)) old = q; }
  if (!c && old && S.slots.length >= K.pool) c = old;
  if (!c) {
    const key = 'ps-' + (S.n++); if (scene.textures.exists(key)) scene.textures.remove(key);
    const tex = scene.textures.createCanvas(key, w, w); if (!tex) return null;
    c = { key, tex, ctx: typeof tex.getContext === 'function' ? tex.getContext() : tex.context, w, sig: '', at: now, pass: S.pass }; S.slots.push(c);
  }
  if (c.sig) S.map.delete(c.sig); c.sig = ''; return c;
}
function paintShipsWears(scene, u, sp) {
  if (!scene || !u || !sp || !paintShipsOn() || !(u.hp > 0) || sp._fz === true || sp._sg === true) return false;        // off, gone, or far out (the signal shape stays as it is)
  if (scene.bayPlay || scene.dockSharpHold || scene.mode === 'bay') return false;                                         // the launch and the docking played close are the 3D look's own (src/rearbaydraw.js, src/docksharp.js)
  if (!scene.camp || !scene.textures || typeof scene.textures.createCanvas !== 'function' || typeof scene.textures.exists !== 'function') return false;
  return paintShipsKind(scene.camp, u) !== '';
}
function paintShipsBack(scene, u, sp, F) { // the picture it had: only when it still wears ours (another look may have given it its own already this frame)
  const mine = !!sp._psk && sp.texture && sp.texture.key === sp._psk; sp._ps = false; sp._psk = '';
  if (!mine) return;
  if (typeof sp.setOrigin === 'function') sp.setOrigin(0.5, 0.5); if (typeof sp.setRotation === 'function') sp.setRotation(u.rot || 0);
  if (typeof slookSync === 'function' && (F ? F.on : typeof slookOn === 'function' && slookOn())) { sp._sl = ''; slookSync(scene, u, sp, F); return; }
  if (typeof scene.texOf === 'function') { const look = (typeof campLookOf === 'function' ? campLookOf(u.kind) : null) || { scale: 1 }; sp._sl = ''; sp._ls = 0; sp.setTexture(scene.texOf(u.kind)); if (look.tint && sp.setTint) sp.setTint(look.tint); else if (sp.clearTint) sp.clearTint(); sp.setScale(look.scale * (sp._k > 1 ? sp._k : 1)); }
}
const PAINTSHIPS_F = { pilot: null, side: 'neutral', leader: false, ace: false, head: 0, bank: 0, dmg: 0, tstep: 0, L: 0 };
function paintShipsUp(scene, C, u) { // a fighter that has just left the deck grows from the berth's size to its own as it climbs, and shrinks back as it lands: the 3D look's own rule (src/look3d.js), read
  if (u.kind !== 'fighter' || u.team !== 'earth' || typeof look3dAlt !== 'function' || typeof look3dBerthK !== 'function') return 1;
  const L3 = scene._l3, born = L3 && L3.born ? L3.born[u.id] : undefined, c = C.carrier, recall = !!((u.order && u.order.type === 'recall') || u.repair);
  if (born === undefined && !recall) return 1;
  const alt = look3dAlt({ age: born === undefined || born === null ? null : C.t - born, dist: c ? Math.hypot(u.x - c.x, u.y - c.y) : null, dock: CAMP.bay ? CAMP.bay.dockAt : 63, recall }), bk = look3dBerthK(1, 1);
  return alt >= 1 ? 1 : bk + (1 - bk) * alt;
}
function paintShipsSync(scene, u, sp, F) {
  if (!scene || !u || !sp) return false;
  if (scene._ps) paintShipsTick(scene, scene._ps, paintShipsNow(scene));   // (asked for every ship, painted or not: the lights of a ship that is painted no longer go the next frame)
  if (!paintShipsWears(scene, u, sp)) { if (sp._ps) paintShipsBack(scene, u, sp, F); return false; }
  const S = paintShipsKeep(scene), C = scene.camp, K = PAINTSHIPS.K, now = paintShipsNow(scene); paintShipsTick(scene, S, now);
  const kind = paintShipsKind(C, u), P = PAINTSHIPS.kinds[kind], len = paintShipsLen(C, u, kind), L = paintShipsBake(len), w = paintShipsWide(L, len);
  let st = S.st[u.id]; if (!st) st = S.st[u.id] = { slot: null, seen: 0, fly: null };
  st.seen = S.pass;
  const pose = typeof paintFlyPose === 'function' ? paintFlyPose(scene, u, st, P, len) : null, roll = pose ? pose.roll : 0, off = pose ? pose.off : 0, rot = (u.rot || 0) + off; // how she flies (src/paintfly.js): the bank and the nose's lead, the picture only; null: level
  const f = PAINTSHIPS_F, an = paintShipsAnim(P);
  f.pilot = paintShipsPilot(C, u); f.side = paintShipsSide(u, F && F.prot ? F.prot.has(u.id) : false); f.leader = paintShipsLeader(u); f.ace = paintShipsAce(u);
  f.head = paintShipsHeadStep(rot); f.bank = paintShipsBankStep(roll); f.dmg = paintShipsDamage(u); f.tstep = an > 0 ? Math.floor((C.t || 0) / 1000 / an) : 0; f.L = L;
  const key = paintShipsKey(kind, f);
  let slot = S.map.get(key); if (slot && (slot.sig !== key || !scene.textures.exists(slot.key))) { S.map.delete(key); slot = null; }
  if (!slot && (S.painted < K.cap || !st.slot || st.slot.w !== w)) {
    slot = paintShipsSlot(scene, S, w, now);
    if (slot && slot.ctx && paintShipsDraw(slot.ctx, w, kind, f)) { slot.sig = key; S.map.set(key, slot); S.painted++; if (typeof slot.tex.refresh === 'function') slot.tex.refresh(); } else slot = null;
  }
  if (!slot) slot = st.slot && scene.textures.exists(st.slot.key) ? st.slot : null;   // (the frame's share is painted: she keeps the picture she has one frame more)
  if (!slot) { if (sp._ps) paintShipsBack(scene, u, sp, F); return false; }
  st.slot = slot; slot.at = now; slot.pass = S.pass;
  if (!sp._ps || !sp.texture || sp.texture.key !== slot.key) { sp._ps = true; sp._psk = slot.key; sp.setTexture(slot.key); if (sp.clearTint) sp.clearTint(); if (sp.setOrigin) sp.setOrigin(0.5, 0.5); }
  const up = paintShipsUp(scene, C, u), base = len / L, k = base * (sp._k > 1 ? sp._k : 1) * up;
  sp._ls = base; sp.setScale(k * (pose ? pose.kx : 1), k);   // (the hull is CAMP.size's length, as the flat picture's is; ace flight's own pass may draw it nearer or farther after this)
  if (off !== 0 && typeof sp.setRotation === 'function') sp.setRotation(rot);
  if (pose && typeof paintFlyFx === 'function') paintFlyFx(scene, u, sp, st, P, pose, len * (sp._k > 1 ? sp._k : 1) * up, rot);
  return true;
}
function paintShipsNoWhite(mode) { // the flown ship keeps Hale's own paint while painted ships are on: the white repaint of src/camphalelook.js only when the address asks for it by name (?hale=white)
  if (mode !== 'white' || !paintShipsOn()) return false;
  try { return !/[?&]hale=white(?:&|#|$)/i.test(String((typeof location === 'object' && location && location.search) || '')); } catch (e) { return true; }
}
