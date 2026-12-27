// ---------- SPARKS: a kill leaves sparks, and they come to him only while his gun is quiet (Troy, 26 Dec 2026: "I like these game choices ... the sparks - mending (not shooting).. the shields getting a boost or mending the ship sounds like a great idea ... Implement them all !") ----------
// The five ranked changes of the research page (fight-research.html), each behind its own switch and N-panel row, all under ONE master row, CAMP.flags.sparks, which itself stands under the fight feel
// (src/camponefight.js: the test page, and CAMP.flags.fightfeel in a mission). THE RULES HALF (pure, no Phaser, never the sim's random numbers); the picture and the sound are src/campsparksdraw.js.
// WITH THE MASTER OFF NOTHING HERE ACTS: no state is made (C.onefight.sp stays unset), every hook returns what it was given, and the game is the one of before (tests/campsparks.mjs section A; the bots' outputs byte for byte).
//   sparks   THE MASTER (?sparks=0 in the address turns it off, ?sparks=1 on)
//   spcore   1 SPARKS: a killed enemy fighter leaves CAMPSP.drop.fighter sparks where it died (the ace, a big ship, the mothership more; a kill that is not his own fewer). They drift a little and are gone after CAMPSP.life ms.
//            Within CAMPSP.range px of the fighter he flies they fly to him ONLY while his gun has been quiet for CAMPSP.quiet ms (the gun and the volley both); while he fires they stand still where they are.
//            A spark he takes tops up his SHIELD first, then MENDS HIS HULL, and with both whole gives a small OVERCHARGE over the shield that runs down. Wingmen take none.
//   spmult   2 A SCORE THAT RUNS DOWN: each spark raises a multiplier by one (up to CAMPSP.mult.most); CAMPSP.mult.chain ms with no spark and it halves (and again each chain after). On the test page it multiplies the score.
//   spfeed   3 THE SHIP SHOWS IT: the scene half (the stream, the ring on his hull, the shield's flash, the bars' highlight, the chime, the hint when he fires with sparks near)
//   sparc    4 WAVES THAT BUILD (the test page only): CAMPSP.arc.waves, a rest between, the ace in the last, then the end (score and best) until Enter
//   spweak   5 WEAKER AND MORE: an enemy fighter takes half the hits (CAMPSP.weak.k), and there are more: the cap is two higher; on the test page a plain wave is two bigger, in a mission every enemy fighter
//            the story is not flying comes with a second one beside it (CAMPSP.game.more)
//   campSparksOn(C)                 the master, for this battle            campSparksFlag(id, C)   one of the five, under the master
//   campSparksTick(C, dt)           once a tick, after the fight feel's own tick: the sparks drift, hold, fly and are taken; the multiplier and the overcharge run down; a mission's extra fighters
//   campSparksKill(C, u)            called by campKill for a dead hostile: its sparks
//   campSparksHitMe(C, u, dmg)      called by campHurt for a shot on the fighter he flies: the overcharge takes it first; returns the damage left
//   campSparksMult(C)               the multiplier now (1 with the rule off)
//   campSparksHits(C, u, n)         his hits to kill u, from the n it was: half with spweak, times the ace's own toughness
//   campSparksCapMore(C)            how many more enemy fighters at once (0 or CAMPSP.weak.cap)
//   campSparksArcOn(C), campSparksArc(C, me, foes)   the test page's seven waves, in place of its own waves
//   campSparksAgain(C)              Enter on the end screen: one more go
//   campSparksStatus(C)             what the strip, the HUD and the bot read
const CAMPSP = {
  force: null,                                 // a test's word: true or false is the master whatever the switch and the address say; null asks them
  memo: { s: null, v: null },
  drop: { fighter: 3, ace: 8, big: 6, mother: 12, other: 1, otherBig: 2 }, // SPARKS A KILL LEAVES: an enemy fighter, the test's ace, a big ship (a gunship, a boat, a tower, a controller), the mothership; a kill that is not his own shot (a wingman's, the cruiser's): a fighter's, a big ship's
  life: 6000,                                  // ms a spark lasts
  speed: [50, 170], carry: 0.3, drag: 1.6,     // px/s it is thrown at (from, to), the share of the dead ship's speed it keeps, how fast it slows (per second)
  hold: 6,                                     // WHILE HE FIRES a spark inside the range stops: this much drag (per second)
  quiet: 250,                                  // ms his gun must have been silent before the sparks fly to him
  range: 340, take: 30,                        // px: the pull's reach (the mock's 300 on its 1,100 px field; the game's tight view is about 970 px across and his fighter is faster); how near a spark must come to be taken
  pull: { far: 260, near: 560, ease: 6 },      // a pulled spark closes on him at this many px/s at the edge of the range and this many beside him, ON TOP OF his own speed (so he never outruns one that is coming); its path bends to that at this rate a second
  cap: 80,                                     // the most sparks alive (the oldest goes)
  shield: 6, hull: 30,                         // WHAT ONE SPARK GIVES on the test page: a sixth of his shield; 1 part in 30 of his hull (the mock's 5 sparks a hull step of 6)
  over: { cap: 0.25, ms: 8000 },               // THE OVERCHARGE: with shield and hull whole a spark charges up to this share of his shield over the top; a full overcharge runs down to nothing in this many ms; a hit takes it first
  mult: { most: 25, chain: 5000, spark: 10 },  // THE MULTIPLIER: its top; ms with no spark before it halves; points a spark gives on the test page (times the multiplier)
  arc: { rest: 4000, gap: 400, aceTough: 3, bonus: 1500, // SEVEN WAVES: ms of rest between two waves, ms between two raiders coming in (400: at the mock's 900 the bot met them one at a time and was hit 2 to 4 times a minute, not the 7 of before), the ace takes this many times the hits, points for his hull at the end (times the share he has left)
    waves: [{ n: 5, cap: 3, spd: 0.85 }, { n: 7, cap: 4, spd: 0.9 }, { n: 9, cap: 4, spd: 0.95 }, { n: 11, cap: 5, spd: 1 }, { n: 13, cap: 5, spd: 1.04 }, { n: 16, cap: 6, spd: 1.08 }, { n: 10, cap: 6, spd: 1.12, ace: true }] }, // raiders in the wave, the most alive at once (never over the test's own cap), their speed against the game's raider; the last brings the ace first
  weak: { k: 0.5, cap: 2, n: 2 },              // WEAKER AND MORE: his hits to kill an enemy fighter are times k; this many more at once; on the test page a plain wave (seven waves off) is this many bigger
  game: { shield: 6, hull: 30, more: 3 }       // IN A MISSION: what one spark gives (parts of his shield, of his hull); with spweak every `more`th enemy fighter the story is not flying comes with a second one (0: none). Set with the Mission 1.2 bot, 8 seeds, fight feel on (middling, good): before sparks 5 and 8 wins; 0: 8 and 8 (easier); 3: 5 and 8 (as before, so 3 it is); 2: 5 and 5; 4: 6 and 2; 1: 0 and 2 (the extra raiders kill the ship he guards). The mission swings on one raider more or less: a number to set again by play
};
function campSparksAddr() { // ?sparks=0 (off, false, no) or ?sparks=1 (on, true, yes) in the page's address: false or true; null when it says nothing
  try {
    const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : '', M = CAMPSP.memo; if (M.s === s) return M.v;
    const m = /[?&]sparks=([^&#]*)/i.exec(s), v = m ? String(m[1]).toLowerCase() : null;
    M.s = s; M.v = v === null ? null : ['0', 'off', 'false', 'no'].indexOf(v) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(v) >= 0 ? true : null;
    return M.v;
  } catch (e) { return null; }
}
function campSparksOn(C) {
  const O = C && C.onefight; if (!O || (O.game && !(typeof campOneFightGameOn === 'function' && campOneFightGameOn()))) return false;
  if (CAMPSP.force !== null) return CAMPSP.force === true;
  const a = campSparksAddr(); return a === null ? typeof campFlag === 'function' && campFlag('sparks') : a;
}
const campSparksFlag = (id, C) => campSparksOn(C) && typeof campFlag === 'function' && campFlag(id);
function campSparksState(C) {
  const O = C.onefight;
  return O.sp || (O.sp = { list: [], n: 0, seed: 20261226, fireAt: -1e9, quiet: true, near: 0, pulled: 0, mult: 1, chainAt: -1e9, over: 0, got: 0, dropped: 0, faded: 0, hull: 0, shield: 0, overGot: 0, downs0: O.downs | 0, arc: null, end: null, runs: 0, run: { got: 0, kills: 0, t0: C.t }, seen: 0, twins: 0 });
}
const campSparksMult = C => (C && C.onefight && C.onefight.sp && campSparksFlag('spmult', C) ? C.onefight.sp.mult : 1);
const campSparksHits = (C, u, n) => { if (!campSparksOn(C)) return n; const k = (campFlag('spweak') && !(u && u.ofCtl) ? CAMPSP.weak.k : 1) * (u && u.spTough > 0 ? u.spTough : 1); return k === 1 ? n : Math.max(1, n * k); };
const campSparksCapMore = C => (campSparksFlag('spweak', C) ? CAMPSP.weak.cap : 0);
function campSparksKill(C, u) { // a hostile died: its sparks, thrown from where it was (the directions come from a counter of this file's own: the battle's random numbers are not read)
  if (!u || u.team !== 'alien' || !campSparksOn(C)) return 0;
  const O = C.onefight, S = campSparksState(C), me = campOneFightMe(C), his = !!(C.cockpit && u.killer && u.killer === C.cockpit.id);
  if (his) S.run.kills++;
  if (typeof campSixKill === 'function') campSixKill(C, u, his); // THE SIX (src/campsix.js): a leader's wing scatters; the scene is told how big his kill was
  if (!campFlag('spcore') || !me || !(me.hp > 0)) return 0;
  const K = CAMPSP, D = K.drop, small = O.game ? campOneFightFighter(u) : !u.ofCtl && !!u.def && !(typeof campBig === 'function' && campBig(u));
  const six = his && typeof campSixDrop === 'function' && campFlag('sproles') ? campSixDrop(u) : 0; // (a leader or a bomber he killed leaves more)
  const n = u.kind === 'mother' ? (his ? D.mother : D.otherBig) : !his ? (small ? D.other : D.otherBig) : u.ofAce ? D.ace : six ? six : small ? D.fighter : D.big;
  const rnd = () => { S.seed = (S.seed * 1103515245 + 12345) & 0x7fffffff; return S.seed / 0x7fffffff; };
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, sp = K.speed[0] + (K.speed[1] - K.speed[0]) * rnd();
    S.list.push({ id: ++S.n, x: u.x, y: u.y, vx: Math.cos(a) * sp + (u.vx || 0) * K.carry, vy: Math.sin(a) * sp + (u.vy || 0) * K.carry, born: C.t, ph: rnd() * 6.283, st: 'drift' });
  }
  while (S.list.length > K.cap) { S.list.shift(); S.faded++; }
  S.dropped += n; C.events.push({ type: 'spdrop', x: u.x, y: u.y, n, id: u.id, his });
  return n;
}
function campSparksGet(C, S, me, sp) { // he took one: the shield first, then the hull, then the overcharge; the multiplier steps up
  const K = CAMPSP, O = C.onefight, G = O.game ? K.game : K;
  const on = typeof campFShieldOn === 'function' && campFShieldOn(C, me), smx = on ? campFShieldMax(C, me) : 0, has = on ? (me.fsh === undefined ? smx : me.fsh) : 0, mx = me.maxHp || me.hp;
  let kind = 'none', amt = 0, to = '', part = '';
  const six = first => { const r = typeof campSixGet === 'function' ? campSixGet(C, S, me, first) : null; if (r) { kind = r.kind; amt = r.amt; to = r.to; part = r.part || ''; } return !!r; }; // THE SIX (src/campsix.js): a wingman in trouble beside him, the volley's charge
  if (six(true)) { /* a wingman with a raider on it: before his own hurt */ }
  else if (on && has < smx - 1e-6) { amt = Math.min(smx - has, smx / G.shield); me.fsh = has + amt; S.shield += amt; kind = 'shield'; }
  else if (me.hp < mx - 1e-6) { amt = Math.min(mx - me.hp, mx / G.hull); me.hp += amt; if (O.hpKeep != null) O.hpKeep = me.hp; /* (the test's "mend only at the cruiser" holds his hull at a number of its own: it is told) */ S.hull += amt / mx; kind = 'hull'; }
  else if (six(false)) { /* he is whole: a wingman under half its hull, then the big shot's charge */ }
  else if (on && K.over.cap > 0 && S.over < smx * K.over.cap - 1e-6) { amt = Math.min(smx * K.over.cap - S.over, smx / G.shield); S.over += amt; S.overGot += amt; kind = 'over'; }
  S.got++; S.run.got++;
  if (campFlag('spmult')) { S.mult = Math.min(K.mult.most, S.mult + 1); S.chainAt = C.t; if (!O.game && campOneFightFlag('ofscore')) O.run.score += K.mult.spark * S.mult; }
  C.events.push({ type: 'spget', kind, mult: S.mult, x: me.x, y: me.y, id: me.id, to, part, sid: sp ? sp.id : 0, held: !!(sp && sp.h) }); // (part, sid, held: for the lesson's words and its hint, src/campsparkteach.js: which bar of a wingman, which spark, and whether it had waited while he fired)
}
function campSparksHitMe(C, u, dmg) { // a shot on the fighter he flies: the overcharge takes it first
  const O = C && C.onefight, S = O && O.sp; if (!S || !(S.over > 0) || !(dmg > 0) || !C.cockpit || u.id !== C.cockpit.id || !campSparksOn(C)) return dmg;
  const take = Math.min(S.over, dmg); S.over -= take; C.events.push({ type: 'spover', x: u.x, y: u.y, id: u.id }); return dmg - take;
}
function campSparksTwins(C, S, me) { // WEAKER AND MORE, in a mission: an enemy fighter met for the first time while he flies comes with a second one beside it: the same kind, the same wave, goal, prey and hull, so the mission's own rules count it as one of that wave
  const M = CAMPSP.game.more; if (!(M >= 1)) return;
  C.ships.slice().forEach(u => {
    if (u.spSeen || u.team !== 'alien' || !(u.hp > 0)) return; u.spSeen = true;
    if (!campOneFightFighter(u) || campOneFightStory(u) || u.fromMother) return; // (a ship the story flies, and the raiders the mothership makes under a cap of her own, stay as they are)
    if (++S.seen % M !== 0) return;
    const a = (u.rot || 0) + Math.PI / 2, d = (u.r || 8) * 5, t = campSpawn(C, u.kind, u.x + Math.cos(a) * d, u.y + Math.sin(a) * d); if (!t) return;
    const skip = { id: 1, x: 1, y: 1, vx: 1, vy: 1, side: 1, nextShot: 1, move: 1, moveUntil: 1, order: 1, hitBy: 1, distractedUntil: 1, hurtAt: 1, killer: 1 };
    Object.keys(u).forEach(k => { if (skip[k] || /^(of|sp)[A-Z]/.test(k)) return; const v = u[k]; t[k] = v && typeof v === 'object' && k !== 'def' ? (Array.isArray(v) ? v.slice() : Object.assign({}, v)) : v; });
    t.spSeen = true; t.spTwin = u.id; S.twins++;
  });
}
function campSparksTick(C, dt) {
  const O = C && C.onefight; if (!O) return;
  if (!campSparksOn(C)) { if (O.sp) O.sp = null; return; } // the master went off in mid fight: nothing of it is left
  const S = campSparksState(C), K = CAMPSP, me = campOneFightMe(C), up = !!me && me.hp > 0 && !(O.outUntil > C.t), inp = C.cockpit && C.cockpit.input;
  if (inp && (inp.fire || inp.zv)) S.fireAt = C.t;
  S.quiet = up && C.t - S.fireAt >= K.quiet; S.near = 0; S.pulled = 0;
  if (O.game && up && campFlag('spweak')) campSparksTwins(C, S, me);
  if (!campFlag('spmult')) S.mult = 1; else if (S.mult > 1 && C.t - S.chainAt >= K.mult.chain) { S.mult = Math.max(1, Math.floor(S.mult / 2)); S.chainAt = C.t; C.events.push({ type: 'spfall', mult: S.mult }); }
  if (S.over > 0) { const smx = me && typeof campFShieldMax === 'function' ? campFShieldMax(C, me) : 0; S.over = smx > 0 && up ? Math.max(0, S.over - smx * K.over.cap * dt * 1000 / K.over.ms) : 0; }
  if (typeof campSixTick === 'function') campSixTick(C, S, me, up, dt); // THE SIX (src/campsix.js): a mission's leader, bomber and ace; the near miss
  if (!campFlag('spcore')) { S.list.length = 0; return; }
  for (let i = S.list.length - 1; i >= 0; i--) {
    const s = S.list[i]; if (C.t - s.born >= K.life) { S.list.splice(i, 1); S.faded++; continue; }
    const dx = up ? me.x - s.x : 0, dy = up ? me.y - s.y : 0, d = up ? Math.hypot(dx, dy) || 1 : Infinity, near = d < K.range;
    if (near) S.near++;
    s.st = !near ? 'drift' : S.quiet ? 'pull' : 'hold'; if (s.st === 'hold') s.h = 1; // (h: it has waited while he fired: the lesson's note, src/campsparkteach.js; no rule reads it)
    if (s.st === 'pull') { const sp = K.pull.far + (K.pull.near - K.pull.far) * (1 - d / K.range), k = Math.min(1, K.pull.ease * dt); s.vx += ((me.vx || 0) + dx / d * sp - s.vx) * k; s.vy += ((me.vy || 0) + dy / d * sp - s.vy) * k; S.pulled++; }
    else { const k = Math.exp(-(s.st === 'hold' ? K.hold : K.drag) * dt); s.vx *= k; s.vy *= k; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (S.quiet && Math.hypot(me.x - s.x, me.y - s.y) < K.take) { S.list.splice(i, 1); campSparksGet(C, S, me, s); }
  }
}
// ----- 4. the seven waves of the test page -----
const campSparksArcOn = C => !!(C && C.onefight && !C.onefight.game && campSparksFlag('sparc', C) && !campOneFightFlag('ofdrones', C));
function campSparksRaider(C, me, wi, ace, k) { // one raider of wave wi (0 first), as the test makes its own (src/camponefight.js campOneFightWave), at this wave's speed and gun
  const K = CAMPOF, A = CAMPSP.arc, w = A.waves[wi], P = campOneFightEntry(C, me), a = P.a + ((k % 5) - 2) * K.fan, u = campSpawn(C, K.kind, P.x + Math.cos(a) * P.d, P.y + Math.sin(a) * P.d); if (!u) return null;
  u.lab = true; u.of = true; u.rot = a + Math.PI; u.goal = 'carrier';
  if (P.near && campOneFightFlag('ofraid', C) && k % (campOneFightPullOn(C) ? K.pull.third : K.home.third) === 1) u.ofRaid = true;
  const hurt = campOneFightFlag('ofhurt'), sK = (hurt ? K.foe.shot : 1) * (campOneFightFlag('ofbuild') ? Math.max(0.3, 1 - K.build.shot * wi) : 1), bK = hurt ? K.foe.bullet : 1, B = K.build.ace;
  u.def = Object.assign({}, u.def, { shot: [u.def.shot[0] * sK, u.def.shot[1] * sK], bullet: u.def.bullet * bK });
  const v = w.spd * (ace ? B.speed : 1); u.vmax *= v; u.accel *= v; u.def.max = (u.def.max || u.vmax / v) * v;
  if (ace) { u.ofAce = { until: 0, next: 0, side: 1 }; u.turn *= B.turn; u.spTough = A.aceTough; }
  if (typeof campSixRole === 'function') campSixRole(C, u, wi, k, ace); // THE SIX (src/campsix.js): the wave's leader, or its bomber
  u.base = { vmax: u.vmax, accel: u.accel, turn: u.turn, def: u.def }; // (the lab's own note of a ship's numbers: what it puts back)
  return u;
}
function campSparksEnd(C, S, won) {
  const O = C.onefight, me = campOneFightMe(C);
  if (won) { if (me && me.maxHp > 0) O.run.score += Math.round(CAMPSP.arc.bonus * Math.max(0, Math.min(1, me.hp / me.maxHp))); O.lastRun = O.run.score; if (O.run.score > O.best) { O.best = O.run.score; campOneFightBest(O.best); } }
  S.end = { won, score: won ? O.run.score : Math.max(0, O.lastRun), best: O.best, wave: S.arc ? S.arc.i + 1 : 0, of: CAMPSP.arc.waves.length, kills: S.run.kills, got: S.run.got, s: Math.round((C.t - S.run.t0) / 1000) };
  S.arc = null; S.list.length = 0; S.mult = 1; C.events.push(Object.assign({ type: 'spend' }, S.end));
}
function campSparksArc(C, me, foes) { // called by campOneFightTick where its own waves were: wave after wave, a rest between, the end after the last or when he is shot down; then nothing until Enter
  const O = C.onefight, S = campSparksState(C), A = CAMPSP.arc, W = A.waves;
  if (S.end) return;
  if ((O.downs | 0) !== S.downs0) { S.downs0 = O.downs | 0; campSparksEnd(C, S, false); return; } // SHOT DOWN: the run is over (the test has already cleared the field and noted the score)
  const R = S.arc || (S.arc = { i: -1, left: 0, ace: false, rest: true, at: C.t + (S.runs || O.wave ? A.rest : CAMPOF.first), k: 0 });
  if (R.rest) { if (C.t < R.at) return; R.i++; const w = W[R.i]; R.left = w.n; R.ace = !!w.ace; R.rest = false; R.k = 0; O.wave = R.i + 1; if (R.i === 0) S.run = { got: 0, kills: 0, t0: C.t }; C.events.push({ type: 'spwave', n: R.i + 1, of: W.length, ace: !!w.ace }); }
  const w = W[R.i], small = foes.filter(u => !u.ofCtl).length;
  if ((R.left > 0 || R.ace) && small < Math.min(w.cap, campOneFightCap(C)) && C.t >= R.at) { const u = campSparksRaider(C, me, R.i, R.ace, R.k++); if (u) { if (R.ace) R.ace = false; else R.left--; R.at = C.t + A.gap; } }
  else if (R.left === 0 && !R.ace && !campOneFightFoes(C).length) {
    if (R.i >= W.length - 1) campSparksEnd(C, S, true);
    else { R.rest = true; R.at = C.t + A.rest; C.events.push({ type: 'spclear', n: R.i + 1, of: W.length }); }
  }
}
function campSparksAgain(C) { // Enter on the end screen: the field is empty, the score starts again, wave 1 comes after a rest
  const O = C && C.onefight, S = O && O.sp; if (!S || !S.end) return false;
  if (S.end.won) O.run = { score: 0, streak: 0, lastAt: -1e9, kills: 0 };
  campOneFightDrop(C, campOneFightFoes(C)); S.end = null; S.arc = null; S.runs++; O.wave = 0; S.downs0 = O.downs | 0; S.run = { got: 0, kills: 0, t0: C.t };
  return true;
}
function campSparksStatus(C) {
  const O = C && C.onefight, S = O && O.sp; if (!S || !campSparksOn(C)) return { on: false };
  const K = CAMPSP, A = S.arc, me = campOneFightMe(C), smx = me && typeof campFShieldMax === 'function' ? campFShieldMax(C, me) : 0;
  return { on: true, core: campFlag('spcore'), n: S.list.length, near: S.near, pulled: S.pulled, quiet: S.quiet, held: !S.quiet && S.near > 0, mult: campSparksMult(C), multOn: campFlag('spmult'), chain: S.mult > 1 ? Math.max(0, 1 - (C.t - S.chainAt) / K.mult.chain) : 0,
    got: S.got, dropped: S.dropped, faded: S.faded, hull: S.hull, shield: S.shield, over: smx > 0 ? S.over / (smx * K.over.cap) : 0, twins: S.twins,
    arc: campSparksArcOn(C) ? { wave: A ? A.i + 1 : 0, of: K.arc.waves.length, rest: !!(A && A.rest && A.i >= 0), left: A && A.rest ? Math.max(0, Math.ceil((A.at - C.t) / 1000)) : 0 } : null, end: S.end };
}
