// ---------- THE ROAD TO THE FIGHT IS QUICK: an escorted ship flies faster until the first hostile is near her (Troy, 22 Dec 2026; the numbers are CAMP.quickroad) ----------
// Troy, playing: "the escorts and freighter.. waaay too slow. speed them up so the start doesn't take so long". The transport of Mission 1 flies 54 px a second and the President's ship 105; her escorts
// (300), the cruiser that keeps station on her (210) and the wing only keep her pace, so the whole opening went at hers.
// THE RULE: until a hostile is NEAR a convoy ship (the transport, the President's ship, a hauler) flies `k` times its own speed. Near is the first tick a hostile that is on the field (not one the
// story still hides far off) is within `slow` px of a convoy ship, or one of them has been hit. From then on, for the rest of the battle, every convoy ship flies its own speed again, eased back over
// `ease` s, so the fights, the road that is left and everything after are as long as they were. (`slow`, 3600 px, is about where her escorts go for a hostile: they are beside her when it comes.)
// FIRST CONTACT is that hostile within `near` px (1500), or a hit: it ends the short waits below.
// THE WAITS BETWEEN THE OPENING'S SCENES: Mission 1's way to its first fight is a chain of spoken scenes on the clock (src/m1flow.js: launch, the road, the miner's call, then the ambush), 57 s of lines and
// 23 s of waits between them, whatever her speed. Until first contact a scene's wait (`secs`) is `gap` of itself. A scene still starts only when the one before it has ENDED: no line is cut or talked over.
// WHAT COMES WITH HER: the story's beats are places on her road (src/m1flow.js, src/m2story.js: `lane`), so they come sooner by themselves, and a scene still waits for the one before it to end (`after`),
// so no line is cut. Her escorts ride beside her at up to 300, the cruiser's station (src/m1story.js) follows up to 210, the wing follows the cruiser. Her speed number (u.vmax) is not written: the
// story's own slowings (the hail, the fight) take their shares of the same number as before.
// It draws no number of the battle's own. Switch: CAMP.flags.quickroad (ON), the address ?quickroad=0: every convoy ship flies its own speed all the way, exactly as before. Pure: no Phaser. tests/quickroad.mjs.
//   campQuickRoadOn()         the switch (the flag, and no ?quickroad=0)
//   campQuickRoadK(C, u)      asked by campConvoyAI and campConvoyStep: the times the convoy ship u flies its own speed this tick (1: as ever)
//   campQuickRoadGap(C)       asked by the scenes' clock (src/m1flow.js m1flowDue): the share of a scene's wait that is kept until first contact (1: as ever)
//   campQuickRoadDone(C)      has first contact come (ms of the battle's clock, or null)
function campQuickRoadAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]quickroad=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campQuickRoadOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.quickroad === true && typeof CAMP.quickroad === 'object' && !!CAMP.quickroad && +CAMP.quickroad.k > 0 && !campQuickRoadAddrOff();
const campQuickRoadDone = C => (C && C.quickroad && C.quickroad.doneAt != null ? C.quickroad.doneAt : null);
function campQuickRoadThink(C) {   // once a tick: has a hostile come near a convoy ship, or has one been hit
  const K = CAMP.quickroad, Q = C.quickroad || (C.quickroad = { doneAt: null, slowAt: null, at: -1 });
  if (Q.doneAt != null || Q.at === C.t) return Q;
  Q.at = C.t;
  const cv = C.ships.filter(s => s.kind === 'freighter' && s.hp > 0), near = +K.near || 0, slow = Math.max(near, +K.slow || 0), hs = C.ships.filter(s => s.team === 'alien' && s.hp > 0 && !s.farContact);
  if (cv.some(f => f.hurtAt !== undefined) || hs.some(s => cv.some(f => campDist(s, f) <= near))) Q.doneAt = C.t;
  if (Q.slowAt == null && (Q.doneAt != null || hs.some(s => cv.some(f => campDist(s, f) <= slow)))) Q.slowAt = C.t;   // a hostile her escorts would go for: she is at her own speed again, so they are beside her when it comes (at twice her speed they fell 700 px behind her while they fought)
  return Q;
}
function campQuickRoadK(C, u) {
  if (!campQuickRoadOn() || !C || !u) return 1;
  const K = CAMP.quickroad, Q = campQuickRoadThink(C), k = (+K.k > 0 ? +K.k : 1) * (typeof m11leanRoadK === 'function' ? m11leanRoadK(C) : 1);   // (the lean Mission 1.1 flies its road a little faster still: src/m11lean.js)
  if (Q.slowAt == null) return k;
  const ms = (+K.ease || 0) * 1000, age = C.t - Q.slowAt;
  return ms > 0 && age < ms ? 1 + (k - 1) * (1 - age / ms) : 1;
}
function campQuickRoadGap(C) {
  if (!campQuickRoadOn() || !C || !C.ships) return 1;
  const g = +CAMP.quickroad.gap; return campQuickRoadThink(C).doneAt == null && g >= 0 && g < 1 ? g : 1;
}
