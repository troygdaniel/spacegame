// ---------- Campaign: the WEAPON LADDER (card space-game-weapon-ladder; Troy, 5 Dec 2026: a visible power ladder, you win, you unlock something clearly stronger, a bar shows how close the next one is; the Flight Lab first) ----------
// Five tiers for the gun of the fighter he flies. Tier 1 is today's gun, exactly; each tier after it hits `step` times harder than the one before, and looks and sounds different (src/campladderdraw.js: the bolt's colour and size, a trail,
// the muzzle flash, a hit spark, a sound of its own; src/audio.js ladderShot). The missiles stay as they are (they are tier 1's friend, not part of the ladder).
// WHAT UNLOCKS A TIER: the kills he makes himself in the fighter he flies (C.ownKills, the same count the won card shows): tier 2 at `kills`, tier 3 at 3 times that, tier 4 at 6 times, tier 5 at 10 times (5, 15, 30, 50 with the default 5).
// The lab keeps the count of the run it is in; a mission that is flown with the switch on keeps it per mission (a total over missions is Troy's call, later).
// THE SWITCHES: CAMP.flags.labtiers (ON: the Flight Lab has the ladder) and CAMP.flags.weapontiers (OFF: every battle has it, Troy's word). Both off: nothing here runs, the gun is today's gun and a bullet is today's bullet.
//   campLadderOn(C)      is the ladder in this battle?
//   campLadderTier(C)    1 to 5: CAMP.ladder.set when it is 1 to 5 (the N panel's row, to try a tier at once), else by his kills; 1 when the ladder is off
//   campLadderNeed(t)    the kills tier t (2 to 5) needs, 0 for tier 1
//   campLadderDmg(C)     the gun's damage times: step to the power of tier minus one (1 when off)
//   campLadderNext(C)    { tier, have, need, from, frac } for the bar: the next tier, his kills, what it needs, what the tier he has needed, the share of the way (1 and tier null at the top)
//   campLadderTick(C)    once a tick while he flies: a tier that came up pushes { type: 'ladderup', tier, dmg } (the scene's moment); one that went down (the row lowered it) says nothing
const CAMPLADDER = {
  top: 5,
  tiers: [ // the look of each tier: bolt colour, bolt size (times today's 14 by 4), the flash and spark colour
    { color: 0x6dff9c, size: 1 },    // 1: today's green bolt
    { color: 0x7fe9ff, size: 1.35 }, // 2: cyan pulse
    { color: 0xffe36d, size: 1.7 },  // 3: yellow lance
    { color: 0xff9f4a, size: 2.1 },  // 4: orange plasma
    { color: 0xff6df0, size: 2.6 }   // 5: magenta nova
  ],
  keys: ['camp.ladder.t1', 'camp.ladder.t2', 'camp.ladder.t3', 'camp.ladder.t4', 'camp.ladder.t5'] // the names are content (content/text/campcockpit.md)
};
const campLadderOn = C => !!C && (campFlag('weapontiers') || (!!C.lab && campFlag('labtiers')));
function campLadderNeed(t) { t = t | 0; return t <= 1 ? 0 : Math.round((+CAMP.ladder.kills || 0) * (t - 1) * t / 2); }
function campLadderTier(C) {
  if (!campLadderOn(C)) return 1;
  const set = CAMP.ladder.set | 0; if (set >= 1) return Math.min(CAMPLADDER.top, set);
  const k = C.ownKills | 0; let t = 1; while (t < CAMPLADDER.top && k >= campLadderNeed(t + 1)) t++; return t;
}
const campLadderDmg = C => Math.pow(Math.max(1, +CAMP.ladder.step || 1), campLadderTier(C) - 1);
function campLadderNext(C) {
  const t = campLadderTier(C), k = C.ownKills | 0, from = campLadderNeed(t);
  if (t >= CAMPLADDER.top) return { tier: null, have: k, need: from, from, frac: 1 };
  const need = campLadderNeed(t + 1); return { tier: t + 1, have: k, need, from, frac: need > from ? Math.max(0, Math.min(1, (k - from) / (need - from))) : 1 };
}
function campLadderTick(C) {
  if (!C) return 0; const L = C.ladder || (C.ladder = { tier: 1 }), t = campLadderTier(C);
  if (t > L.tier) C.events.push({ type: 'ladderup', tier: t, dmg: campLadderDmg(C), step: +CAMP.ladder.step || 1 });
  L.tier = t; return t;
}
