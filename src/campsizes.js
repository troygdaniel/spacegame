// ---------- Campaign: the ships' sizes as three LIVE numbers (card space-game-ship-sizes-live-tuning; Troy, 3 Dec 2026) ----------
// Troy plays at true scale and wants his ships bigger: "fighters as big as the enemy ships, the ships we escort bigger, my cruiser the biggest... gameplay will help me tell whats right".
// So the sizes are three numbers he steps in the N panel while a mission runs (src/camptune.js rows sizefighter, sizeescort, sizecruiser):
//   fighter   the player's fighters and the wing (a hull length in px, as CAMP.size.fighter.len)      first cut 27 (it was 22; an enemy ship is 23 to 27)
//   escort    the ships he escorts: the transport, the haulers, the freighter class, the friendly miners   first cut 40 (it was 27.5)
//   cruiser   his cruiser, and the rival's with it (the pirate leader is its equal)                       first cut 54 (it was 32)
// Enemies, the mothership and the towers are not on a row: they keep the size they have.
//
// HOW IT WORKS. The source tables hold the sizes of 2 Dec 2026 (CAMPSIZE.was, 22, 27.5 and 32) and are never edited: campSizeApply() works out every number that goes with a size from a snapshot of
// them, times the share live over was, and writes it into the live tables, so a change is one call and the same at the start of the page as it is on the N panel:
//   CAMP.size (the drawn length and the hit circle of the kinds, and a row for the freighter), the cruiser's turret mounts, the bay's mouth and its dock distance, the tucked miners' slots,
//   the pictures' scales (CAMP_LOOK), the flat look's play sizes (SLOOK.K px, SLOOKDRAW.len for the freighter) and the 3D look's landing numbers (L3D.alt.land, L3D.land.astern).
// The baked pictures are NOT remade: a bake is sized from the 2 Dec length (campSizeBaseLen, used by slookBakeL and look3dBakeL), so a bigger ship is the same texture drawn larger.
// A change bumps CAMPSIZE.ver; the Campaign scene (campSizeRefresh) sees it, puts every ship's hit circle right and lets the pictures be made again at their new scale.
// The Long Haul is not touched: it reads src/enemies.js PIRATES and its own ship, none of which is in this file's reach (tests/campsizes.mjs pins that).
//   campSizeApply()         the tables for the sizes in CAMPSIZE.live      campSizeSet(which, v)    one size (fighter, escort or cruiser): clamped to its range, applied
//   campSizeBaseLen(kind)   the length the baked picture of a kind was sized from (the 2 Dec one)       campSizeRefresh(scene)    the scene's half: the ships' circles, the pictures

const CAMPSIZE = {
  was: { fighter: 22, escort: 27.5, cruiser: 32 },       // the sizes of 2 Dec 2026: the tables' own numbers, what every share is taken from
  live: { fighter: 27, escort: 40, cruiser: 54 },        // the sizes now, and (the N panel's default of each row) the first cut of Troy, 3 Dec 2026: the reset row puts these back; tools/apply-tuning.mjs rewrites this line when he settles his numbers
  min: { fighter: 18, escort: 22, cruiser: 30 },
  max: { fighter: 60, escort: 88, cruiser: 120 },
  step: 3,                                               // the N panel's step for each, px
  kinds: { fighter: ['fighter'], escort: ['freighter', 'miner'], cruiser: ['carrier', 'pirateleader'] }, // the CAMP.size rows each size moves
  ver: 0,                                                // goes up at every apply: a scene that remembers the last one it saw knows to look again
  snap: null                                             // the 2 Dec tables, taken once
};

function campSizeSnap() {
  if (CAMPSIZE.snap) return CAMPSIZE.snap;
  const S = CAMPSIZE.snap = { size: {}, mounts: CAMP.carrier.mounts.map(m => m.slice()), mouth: CAMP.bay.mouth.slice(), dockAt: CAMP.bay.dockAt, slots: CAMP.convoyOrders.slots.map(m => m.slice()), px: {}, look: {}, freighterR: 8.4, land: null };
  ['carrier', 'fighter', 'pirateleader', 'miner'].forEach(k => { S.size[k] = { len: CAMP.size[k].len, hit: CAMP.size[k].hit }; });
  S.size.freighter = { len: CAMPSIZE.was.escort, hit: S.freighterR };
  if (typeof SLOOK === 'object' && SLOOK.K) ['carrier', 'fighter', 'pirateleader', 'miner', 'freighter'].forEach(k => { if (SLOOK.K[k]) S.px[k] = SLOOK.K[k].px; });
  if (typeof SLOOKDRAW === 'object') S.freighterLen = SLOOKDRAW.len.freighter;
  if (typeof CAMP_LOOK === 'object' && CAMP_LOOK.freighter) S.freighterScale = CAMP_LOOK.freighter.scale;
  if (typeof L3D === 'object') S.land = { alt: L3D.alt.land, astern: L3D.land.astern };
  return S;
}
// the length a kind's baked picture was sized from: the 2 Dec one (a bake does not follow a live change)
function campSizeBaseLen(kind, drawn) { const S = CAMPSIZE.snap, r = S && S.size[kind]; return r ? r.len : drawn; }

function campSizeApply() {
  const S = campSizeSnap(), W = CAMPSIZE.was, L = CAMPSIZE.live, kf = L.fighter / W.fighter, ke = L.escort / W.escort, kc = L.cruiser / W.cruiser, r1 = v => Math.round(v * 100) / 100;
  const put = (kind, k) => { const b = S.size[kind]; if (!b) return; if (!CAMP.size[kind]) CAMP.size[kind] = { len: 0, hit: 0 }; CAMP.size[kind].len = r1(b.len * k); CAMP.size[kind].hit = r1(b.hit * k); };
  put('fighter', kf); put('freighter', ke); put('miner', ke); put('carrier', kc); put('pirateleader', kc);
  CAMP.carrier.mounts = S.mounts.map(m => [r1(m[0] * kc), r1(m[1] * kc)]);                                  // the turrets stay on the hull
  CAMP.bay.mouth = [r1(S.mouth[0] * kc), r1(S.mouth[1] * kc)];
  CAMP.bay.dockAt = Math.round(S.dockAt + (CAMP.size.carrier.len - CAMPSIZE.was.cruiser) / 2);               // the dock distance is half the hull plus a fixed run (hull / 2 + 24 as it was at 32)
  CAMP.convoyOrders.slots = S.slots.map(m => [r1(m[0] * kc), r1(m[1] * kc)]);                                      // the tucked miners lie where they did, against the hull
  if (typeof SLOOK === 'object' && SLOOK.K) { const kk = { carrier: kc, pirateleader: kc, fighter: kf, miner: ke, freighter: ke }; Object.keys(S.px).forEach(k => { SLOOK.K[k].px = r1(S.px[k] * kk[k]); }); }
  if (typeof SLOOKDRAW === 'object' && S.freighterLen !== undefined) SLOOKDRAW.len.freighter = r1(S.freighterLen * ke);
  if (typeof CAMP_LOOK === 'object' && typeof campArtLook === 'function') {                                // the pictures' scales: the length over the picture's width, as at the start
    ['carrier', 'fighter', 'pirateleader', 'miner'].forEach(k => { if (CAMP_LOOK[k] && CAMP_LOOK[k].art) Object.assign(CAMP_LOOK[k], campArtLook(k, CAMP_LOOK[k].art)); });
    if (CAMP_LOOK.freighter && S.freighterScale) CAMP_LOOK.freighter.scale = S.freighterScale * ke;
  }
  if (typeof L3D === 'object' && S.land) { L3D.alt.land = r1(S.land.alt * kc); L3D.land.astern = r1(S.land.astern * kc); }
  CAMPSIZE.ver++;
  return CAMPSIZE.ver;
}
function campSizeSet(which, v) {
  if (!(which in CAMPSIZE.live)) return null;
  const n = Number(v); if (!isFinite(n)) return CAMPSIZE.live[which];
  CAMPSIZE.live[which] = Math.max(CAMPSIZE.min[which], Math.min(CAMPSIZE.max[which], Math.round(n * 100) / 100));
  campSizeApply();
  return CAMPSIZE.live[which];
}
function campSizeAll(f, e, c) { campSizeSet('fighter', f); campSizeSet('escort', e); campSizeSet('cruiser', c); } // (a test or the reset)

// the scene's half: every ship's hit circle follows the table, and the pictures are made again (a sprite is made at its scale once); called by the Campaign scene's sync when CAMPSIZE.ver moved
function campSizeRefresh(scene) {
  const C = scene && scene.camp; if (!C) return false;
  (C.ships || []).forEach(u => { const t = CAMP.size[u.kind]; if (t && t.hit > 0 && (u.team === 'earth' || u.kind === 'miner' || u.kind === 'pirateleader')) u.r = t.hit; });
  if (scene.sp) Object.keys(scene.sp).forEach(id => { try { scene.sp[id].destroy(); } catch (e) { /* a sprite already gone */ } delete scene.sp[id]; });
  scene._sizeVer = CAMPSIZE.ver;
  return true;
}
campSizeApply();
