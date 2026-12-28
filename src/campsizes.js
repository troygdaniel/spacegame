// ---------- Campaign: the ships' sizes as three LIVE numbers (card space-game-ship-sizes-live-tuning; Troy, 3 Dec 2026) ----------
// Troy plays at true scale and wants his ships bigger: "fighters as big as the enemy ships, the ships we escort bigger, my cruiser the biggest... gameplay will help me tell whats right".
// So the sizes are three numbers he steps in the N panel while a mission runs (src/camptune.js rows sizefighter, sizeescort, sizecruiser):
//   fighter   the player's fighters and the wing (a hull length in px, as CAMP.size.fighter.len)      third cut 50 (the 2 Dec one was 22, the first cut 27, the second 40)
//   escort    the ships he escorts: the transport, the haulers, the freighter class, the friendly miners   third cut 66 (it was 27.5)
//   cruiser   his cruiser, and the rival's with it (the pirate leader is its equal)                       third cut 90 (it was 32)
// The enemies go with the fighters by the same 1.5 (live.enemy, a share of their 2 Dec length: no row of its own), so his fighters still match them; the mothership, the towers and the stations keep the size they have.
//   all       ALL SHIPS: one number (1 = as above) that every size above, and the enemies', is multiplied by: the N panel's fourth row steps all the ships together by 0.1 (about 10 percent)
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
  was: { fighter: 22, escort: 27.5, cruiser: 32, enemy: 1, all: 1 },       // the sizes of 2 Dec 2026: the tables' own numbers, what every share is taken from
  live: { fighter: 50, escort: 76, cruiser: 92, enemy: 0.75, all: 1 }, // sizes under live tuning, 3 Dec: the fifth cut, what Troy plays ("whatever the settings are now, it feels pretty good": his saved rows 100, 151, 185 with ALL SHIPS 0.5, worked out with ALL SHIPS back at 1; the enemies 1.5 x 0.5; it was 50, 66, 90 and 1.5);  // the sizes now, and (the N panel's default of each row) the third cut of Troy, 4 Dec 2026 (the second cut was 40, 60, 80: "mine, fighters .. in regular view. needs to increase to be as big (if not bigger) than enemy ships"; the enemies stay at their 1.5, and a fighter is at least 1.25 times the longest fighter-class enemy: tests/campsizes.mjs); the reset row puts these back; tools/apply-tuning.mjs rewrites this line when he settles his numbers
  min: { fighter: 18, escort: 22, cruiser: 30, enemy: 0.5, all: 0.5 },
  max: { fighter: 100, escort: 150, cruiser: 200, enemy: 3, all: 2 },
  step: 5,                                               // the N panel's step for each length, px (the ALL SHIPS row's is 0.1: about 10 percent)
  kinds: { fighter: ['fighter'], escort: ['freighter', 'miner'], cruiser: ['carrier', 'pirateleader'], enemy: ['skiff', 'cutter', 'brute', 'patrol', 'tboat', 'lancer'] }, // the CAMP.size rows each size moves (enemy: a share of the 2 Dec length, 1.5, and the raider, drone and gunship go with it by CAMP.pirateHit, SLOOKDRAW.len and their pictures); the mothership and the towers are on no row
  foes: ['raider', 'drone', 'gunship'],                  // the enemy kinds with no CAMP.size row (their hit circles are CAMP.pirateHit, their drawn lengths SLOOKDRAW.len)
  hold: {},                                              // kind: a share. An enemy kind named here takes the enemies' size times this (src/camponefight.js: the fighters double in a mission, the gunship and the boats do not); empty: nothing
  ver: 0,                                                // goes up at every apply: a scene that remembers the last one it saw knows to look again
  snap: null                                             // the 2 Dec tables, taken once
};

function campSizeSnap() {
  if (CAMPSIZE.snap) return CAMPSIZE.snap;
  const S = CAMPSIZE.snap = { size: {}, mounts: CAMP.carrier.mounts.map(m => m.slice()), mouth: CAMP.bay.mouth.slice(), dockAt: CAMP.bay.dockAt, slots: CAMP.convoyOrders.slots.map(m => m.slice()), px: {}, look: {}, freighterR: 8.4, land: null };
  ['carrier', 'fighter', 'pirateleader', 'miner'].concat(CAMPSIZE.kinds.enemy).forEach(k => { if (CAMP.size[k]) S.size[k] = { len: CAMP.size[k].len, hit: CAMP.size[k].hit }; });
  S.hit = Object.assign({}, CAMP.pirateHit); S.base = {}; S.foeLen = {}; S.foeScale = {};
  CAMPSIZE.foes.forEach(k => { if (typeof SLOOKDRAW === 'object' && SLOOKDRAW.len[k] > 0) { S.foeLen[k] = SLOOKDRAW.len[k]; S.base[k] = { len: SLOOKDRAW.len[k] }; } if (typeof CAMP_LOOK === 'object' && CAMP_LOOK[k] && CAMP_LOOK[k].scale > 0) S.foeScale[k] = CAMP_LOOK[k].scale; });
  S.size.freighter = { len: CAMPSIZE.was.escort, hit: S.freighterR };
  if (typeof SLOOK === 'object' && SLOOK.K) ['carrier', 'fighter', 'pirateleader', 'miner', 'freighter'].concat(CAMPSIZE.kinds.enemy, CAMPSIZE.foes).forEach(k => { if (SLOOK.K[k]) S.px[k] = SLOOK.K[k].px; });
  if (typeof SLOOKDRAW === 'object') S.freighterLen = SLOOKDRAW.len.freighter;
  if (typeof CAMP_LOOK === 'object' && CAMP_LOOK.freighter) S.freighterScale = CAMP_LOOK.freighter.scale;
  if (typeof L3D === 'object') S.land = { alt: L3D.alt.land, astern: L3D.land.astern };
  return S;
}
// the length a kind's baked picture was sized from: the 2 Dec one (a bake does not follow a live change)
function campSizeBaseLen(kind, drawn) { const S = CAMPSIZE.snap, r = S && (S.size[kind] || S.base[kind]); return r ? r.len : drawn; }

function campSizeApply() {
  const S = campSizeSnap(), W = CAMPSIZE.was, L = CAMPSIZE.live, A = L.all > 0 ? L.all / W.all : 1, kf = L.fighter / W.fighter * A, ke = L.escort / W.escort * A, kc = L.cruiser / W.cruiser * A, kn = L.enemy / W.enemy * A, r1 = v => Math.round(v * 100) / 100;
  const put = (kind, k) => { const b = S.size[kind]; if (!b) return; if (!CAMP.size[kind]) CAMP.size[kind] = { len: 0, hit: 0 }; CAMP.size[kind].len = r1(b.len * k); CAMP.size[kind].hit = r1(b.hit * k); };
  put('fighter', kf); put('freighter', ke); put('miner', ke); put('carrier', kc); put('pirateleader', kc); const H = CAMPSIZE.hold || {}, hk = k => (H[k] > 0 ? H[k] : 1); CAMPSIZE.kinds.enemy.forEach(k => put(k, kn * hk(k)));
  const tk = typeof campToughSizeK === 'function' ? campToughSizeK(S, kf, kn) : null, tough = k => !!tk && tk.kinds.indexOf(k) >= 0;                 // THE PIRATES ARE HIS EQUALS (src/camptoughpirates.js, CAMP.flags.toughpirates): the pirate fighters are drawn as long as his fighter, and their hit circles take a share of that growth; null with the switch off: the sizes as they were
  if (tk) tk.kinds.forEach(k => { const b = S.size[k]; if (b && CAMP.size[k]) { CAMP.size[k].len = r1(b.len * kn * tk.len); CAMP.size[k].hit = r1(b.hit * kn * tk.hit); } });
  Object.keys(S.hit).forEach(k => { CAMP.pirateHit[k] = r1(S.hit[k] * kn * hk(k)); });                               // the raider, the drone and the gunship: hit circle, drawn length and picture with the enemies
  Object.keys(S.foeLen).forEach(k => { SLOOKDRAW.len[k] = r1(S.foeLen[k] * kn * hk(k)); });
  CAMP.carrier.mounts = S.mounts.map(m => [r1(m[0] * kc), r1(m[1] * kc)]);                                  // the turrets stay on the hull
  CAMP.bay.mouth = [r1(S.mouth[0] * kc), r1(S.mouth[1] * kc)];
  CAMP.bay.dockAt = Math.round(S.dockAt + (CAMP.size.carrier.len - CAMPSIZE.was.cruiser) / 2);               // the dock distance is half the hull plus a fixed run (hull / 2 + 24 as it was at 32)
  CAMP.convoyOrders.slots = S.slots.map(m => [r1(m[0] * kc), r1(m[1] * kc)]);                                      // the tucked miners lie where they did, against the hull
  if (typeof SLOOK === 'object' && SLOOK.K) { const kk = { carrier: kc, pirateleader: kc, fighter: kf, miner: ke, freighter: ke }; Object.keys(S.px).forEach(k => { SLOOK.K[k].px = r1(S.px[k] * (kk[k] || kn * hk(k)) * (tough(k) ? tk.len : 1)); }); }
  if (typeof SLOOKDRAW === 'object' && S.freighterLen !== undefined) SLOOKDRAW.len.freighter = r1(S.freighterLen * ke);
  if (typeof CAMP_LOOK === 'object' && typeof campArtLook === 'function') {                                // the pictures' scales: the length over the picture's width, as at the start
    ['carrier', 'fighter', 'pirateleader', 'miner'].concat(CAMPSIZE.kinds.enemy).forEach(k => { if (CAMP_LOOK[k] && CAMP_LOOK[k].art) Object.assign(CAMP_LOOK[k], campArtLook(k, CAMP_LOOK[k].art)); });
    if (CAMP_LOOK.freighter && S.freighterScale) CAMP_LOOK.freighter.scale = S.freighterScale * ke;
    Object.keys(S.foeScale).forEach(k => { CAMP_LOOK[k].scale = S.foeScale[k] * kn * hk(k); });
  }
  if (typeof L3D === 'object' && S.land) { L3D.alt.land = r1(S.land.alt * kc); L3D.land.astern = r1(S.land.astern * kc); }
  if (typeof sideSizeApply === 'function') sideSizeApply(); /* the drawn sizes by side (src/sidesize.js; switch: sidesize): his small craft a bit longer, the enemies' a bit shorter, the hit circles as they are */
  CAMPSIZE.ver++;
  return CAMPSIZE.ver;
}
function campSizeSet(which, v) {
  if (!(which in CAMPSIZE.live)) return null;
  const n = Number(v); if (!isFinite(n)) return CAMPSIZE.live[which];
  CAMPSIZE.live[which] = Math.max(CAMPSIZE.min[which], Math.min(CAMPSIZE.max[which], Math.round(n * 1000) / 1000));
  campSizeApply();
  return CAMPSIZE.live[which];
}
function campSizeAll(f, e, c, n, a) { campSizeSet('fighter', f); campSizeSet('escort', e); campSizeSet('cruiser', c); campSizeSet('enemy', n === undefined ? 1 : n); campSizeSet('all', a === undefined ? 1 : a); } // (a test: the three lengths, the enemies' share of their 2 Dec length and the ALL SHIPS number, 1 and 1 if not given: the 2 Dec ships the older suites pin)

// the scene's half: every ship's hit circle follows the table, and the pictures are made again (a sprite is made at its scale once); called by the Campaign scene's sync when CAMPSIZE.ver moved
function campSizeRefresh(scene) {
  const C = scene && scene.camp; if (!C) return false;
  (C.ships || []).forEach(u => { const t = CAMP.size[u.kind], h = t && t.hit > 0 ? t.hit : (u.team === 'alien' ? CAMP.pirateHit[u.kind] : 0); if (h > 0) u.r = h; });
  if (scene.sp) Object.keys(scene.sp).forEach(id => { try { scene.sp[id].destroy(); } catch (e) { /* a sprite already gone */ } delete scene.sp[id]; });
  scene._sizeVer = CAMPSIZE.ver;
  return true;
}
campSizeApply();
