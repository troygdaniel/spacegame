// ---------- THE DUEL: a few hostile fighters that fight the fighter he flies, one at a time (card spacegame-m1-duel-test; the numbers are CAMP.duel) ----------
// Troy (20 Dec 2026, after playing): "still finding it not an engaging dog fight. not sure if we need to have fewer fighters that i chase.. so im engaged on one fighter more". A TEST: Mission 1's first fight (the
// ambush) is three fighters, not the wave, and they fight back. Pure rule, no Phaser; seeded (the battle's own numbers).
//   WHO        a ship marked u.duel (campDuelMake: its hull is `secs` seconds of HIS gun held on it, by the gun's numbers as they are (campDuelGunDps); it never runs away hurt). Mission 1 marks the three of its ambush (m1duelRow, m1duelRaid below).
//   ONE AT A TIME   one of them is the LEAD (C.duel.lead): it JOUSTS him. A run in nose-on at where he will be, firing its own gun (`shot`, `bullet`, each hit `hit` of his whole hull, inside `range` px and `aim` rad); `pass` px from
//              him it is past and flies on out (`outMs`, or `out` px), then turns and comes back in. It flies as the dogfighters do at the ship he flies (campDogMove: the path follows the nose, no slide,
//              no flying backwards). The others CIRCLE him `ring` px out and do not shoot. When the lead dies the nearest takes its place; one that he HITS becomes the lead at once (the one he fights
//              is the one that fights him).
//   THE BREAK  any of them with his fighter on its tail (within `breakDist` px, within `cone` rad of dead astern, his nose within `nose` rad of it) breaks hard LEFT or RIGHT: for `ms` it turns `turn`
//              rad off its heading at `turnK` times its own turn rate, no shot; `jink` of the breaks reverse half way. Then `cool` ms before the next. C.duelBreaks counts them.
//   IT COMES BACK   after a break the lead turns round and comes in nose-on, firing.
//   HIS FIGHT  with `his` true the cruiser's guns, the escorts and the pilots that fly themselves leave them alone (u.sfQuiet) while he flies; his own shots and orders do not.
//   NO STICK   he is shot down, docked or flies the cruiser: they are ordinary pirates (campDuelAI answers false and the pirates' own AI has them) until he flies a fighter again.
// Switch: CAMP.flags.duel (ON), the address ?duel=0, the N panel's row 'duel'. Off: nothing is marked and Mission 1's ambush is the wave it was.
//   campDuelOn()            the switch                         campDuelMake(C, u)      mark a hostile fighter          campDuelHp(C)   the hull one gets          campDuelGunDps(C, F)   his gun, hit points a second
//   campDuelAI(C, u, dt)    one tick of one of them: true when it flew it            campDuelTailed(u, F)   is F on u's tail (PURE)
//   m1duelOn(C)             Mission 1's ambush is the duel     m1duelRow(C)   the ambush's row is three skiffs (before it comes)     m1duelRaid(C, D, f)   the ambush has come: they are marked
//   m1duelSceneLines(C, sc) the ambush scene's lines without the ones about torpedo boats and a formation (there are none)
function campDuelAddrOff() { try { return typeof location === 'object' && !!location && /[?&]duel=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campDuelOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.duel === true && typeof CAMP.duel === 'object' && !!CAMP.duel && !campDuelAddrOff();
// what his gun takes off a hull in a second, held on it: the flown gun's own numbers (src/campcockpit.js: the pilot's shot times his strength, damageK, the weapon ladder, and aimK when the aim help sends the shot), a shot a gap
function campDuelGunDps(C, F) {
  const K = CAMP.cockpit, G = CAMP.fighter, helped = (+K.turretArc > 0 || +K.aimCone > 0) && +K.assist > 0;
  const per = G.damage * ((F && F.str) || 1) * (+K.damageK || 1) * (helped ? (+K.aimK || 1) : 1) * (typeof campLadderDmg === 'function' && typeof campLadderTier === 'function' && campLadderTier(C) > 1 ? campLadderDmg(C) : 1);
  return per / ((G.delay[0] + G.delay[1]) / 2 / Math.max(0.1, +K.rateK || 1) / 1000);
}
const campDuelHp = C => { const K = CAMP.duel, F = campDuelHale(C); return F && K.secs > 0 ? Math.max(1, Math.round(K.secs * campDuelGunDps(C, F) * 10) / 10) : K.hp; };
function campDuelMake(C, u) {
  const K = CAMP.duel; if (!u || !(u.hp > 0)) return null;
  if (u.m1hold && u.m1hold.v0) u.vmax = u.m1hold.v0;   // (a ship the story had slowed for a formation has its own speed again)
  u.duel = true; u.hp = u.maxHp = campDuelHp(C); u.breakAt = 0; u.m1hold = null; u.hold = false; u.farContact = false; u.untargetable = false;
  return u;
}
const campDuelHale = C => { const F = C && C.cockpit && C.by ? C.by[C.cockpit.id] : null; return F && F.hp > 0 && !F.docked && F.kind === 'fighter' ? F : null; };
const campDuelList = C => C.ships.filter(u => u.duel && u.hp > 0);
function campDuelTailed(u, F) {
  const K = CAMP.duel, dx = F.x - u.x, dy = F.y - u.y, d = Math.hypot(dx, dy);
  if (d > K.breakDist || d < 1) return false;
  return Math.abs(campWrap(Math.atan2(dy, dx) - (u.rot + Math.PI))) <= K.cone && Math.abs(campWrap(Math.atan2(-dy, -dx) - F.rot)) <= K.nose;
}
function campDuelLead(C, F) {
  const S = C.duel || (C.duel = { lead: '', since: 0 }), L = campDuelList(C);
  const hit = L.find(u => u.id !== S.lead && u.hitBy === F.id && u.hurtAt !== undefined && u.hurtAt >= S.since && C.t - u.hurtAt < 500);   // he is shooting another one: that is his duel now
  let lead = hit || C.by[S.lead]; if (!lead || !(lead.hp > 0) || !lead.duel) lead = null;
  if (!lead) L.forEach(u => { if (!lead || campDist(u, F) < campDist(lead, F)) lead = u; });
  if (lead && lead.id !== S.lead) { S.lead = lead.id; S.since = C.t; }
  return lead;
}
function campDuelAI(C, u, dt) {
  if (!u.duel || !campDuelOn()) return false;
  const K = CAMP.duel, F = campDuelHale(C);
  if (!F) { u.sfQuiet = false; return false; }
  u.sfQuiet = !!K.his; u.m1hold = null; u.running = null;
  const lead0 = campDuelLead(C, F), lead = lead0 === u || (typeof campPressDuel === 'function' && campPressDuel(C, u, F, lead0)), dx = F.x - u.x, dy = F.y - u.y, dist = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx), t = C.t;
  const b = u.duelBreak || (u.duelBreak = { until: 0, cool: 0, h: 0, side: 1, jinkAt: 0 });
  let m;
  if (t >= b.until && t >= b.cool && campDuelTailed(u, F)) {   // he is on its tail: it breaks hard, left or right
    b.side = C.rng() < 0.5 ? -1 : 1; b.h = campWrap(u.rot + b.side * K.turn); b.until = t + K.ms; b.cool = b.until + K.cool;
    b.jinkAt = C.rng() < K.jink ? t + K.ms / 2 : 0;
    C.duelBreaks = (C.duelBreaks | 0) + 1; C.events.push({ type: 'duelbreak', id: u.id, side: b.side, x: u.x, y: u.y });
    if (u.duelRun) u.duelRun.mode = 'run';   // (after the break it turns and comes back at him)
  }
  if (t < b.until) {
    if (b.jinkAt && t >= b.jinkAt) { b.jinkAt = 0; b.side = -b.side; b.h = campWrap(u.rot + b.side * K.jinkTurn); }   // the jink: it reverses the turn
    u.rot = campRot(u.rot, b.h, u.turn * dt * Math.max(0, K.turnK - 1));
    m = { mode: 'duelbreak', ang: b.h, face: b.h, fire: false, aim: th, thrust: 1, snap: true };
  } else if (lead) {   // the joust: a run in at him nose-on, firing; past him it flies on out, then turns and comes back
    const D = u.duelRun || (u.duelRun = { mode: 'run', until: 0, h: 0 }), aim = campDogLead(u, F, K.bullet * C.shot, K.lead);
    if (D.mode === 'run' && dist < K.pass) { D.mode = 'out'; D.until = t + K.outMs; D.h = campWrap(u.rot + (C.rng() < 0.5 ? -1 : 1) * K.veer); }
    else if (D.mode === 'out' && (t > D.until || dist > K.out)) D.mode = 'run';
    m = D.mode === 'run' ? { mode: 'run', ang: aim, face: aim, fire: true, aim, thrust: 1, snap: true } : { mode: 'out', ang: D.h, face: D.h, fire: false, aim, thrust: 1, snap: false };
  } else {   // it circles him, out of the fight, nose along its way
    const a = Math.atan2(-dy, -dx) + (u.side || 1) * K.ringStep, px = F.x + Math.cos(a) * K.ring, py = F.y + Math.sin(a) * K.ring, h = Math.atan2(py - u.y, px - u.x);
    m = { mode: 'circle', ang: h, face: h, fire: false, aim: th, thrust: dist < K.ring * 0.6 || Math.hypot(px - u.x, py - u.y) > 60 ? 1 : 0.4, snap: false };
  }
  m.flown = true; u.duelMode = lead ? m.mode : m.mode === 'duelbreak' ? m.mode : 'circle';
  campDogMove(C, u, m, dt);
  if (m.fire && dist < K.range && t > u.nextShot && Math.abs(campWrap(m.aim - u.rot)) < K.aim) {
    u.nextShot = t + campBetween(C, K.shot[0], K.shot[1]) * (typeof campToughGap === 'function' ? campToughGap(C, u, F) : 1);   // (a burst by the clock: the fight's pace slows how it flies, not its gun)
    campBullet(C, u, m.aim, K.bullet * C.shot, K.hit * (F.maxHp || F.hp), 1800, 'alien', 14, { fac: 'pirate' });
  }
  return true;
}

// ---- Mission 1: the ambush is the duel ----
const m1duelOn = C => campDuelOn() && !!C && !!C.m1 && typeof m1deployOn === 'function' && m1deployOn(C);
function m1duelRow(C) {   // before the ambush comes: its row is CAMP.duel.n skiffs (the row is this battle's own copy, src/m1story.js)
  const M = C.m1; if (!m1duelOn(C) || M.duelRow || !(M.amb >= 0) || !C.L.waves[M.amb] || !C.waves[M.amb] || C.waves[M.amb].started) return false;
  M.duelRow = true; M.ambForm = true; C.L.waves[M.amb] = Object.assign({}, C.L.waves[M.amb], { ships: { skiff: CAMP.duel.n }, duel: true }); return true;
}
function m1duelRaid(C, D, f) {   // the ambush has come: no nest of boats, no groups, no second group, no runner; the three are his
  const M = C.m1; if (!m1duelOn(C) || !M.duelRow) return false;
  D.lurk = []; D.rearAt = C.t; D.lurkOut = C.t; M.ambForm = true; M.duel = true;
  C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb && !u.boat).slice(0, CAMP.duel.n).forEach(u => campDuelMake(C, u));
  return true;
}
function m1duelSceneLines(C, sc) {
  if (!sc || sc.id !== 'ambush' || !C.m1 || !C.m1.duelRow || C.m1.m2 || C.m1.m3 || C.m1.m4 || C.m1.m5) return null;
  const out = (sc.lines || []).filter(l => !/boats|formation/i.test(l.text || '')); return out.length ? out : (typeof rvwordsAmbush === 'function' ? rvwordsAmbush() : null);   // (the lean 1.1: all three lines were about boats and a formation, so the scene fell back to them; it has its own three now, src/rvwords.js)
}
