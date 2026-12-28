// ---------- SPARKS, THE SIX (Troy, by text, 26 Dec 2026, of the six ideas: "These changes look good. Implement them.") ----------
// Six more rules on top of the sparks (src/campsparks.js), each behind its own switch and N-panel row, ALL UNDER THE SPARKS MASTER (CAMP.flags.sparks, ?sparks=0): with the master off nothing here acts and no state is made.
// THE RULES HALF (pure, no Phaser). The picture and the sound are src/campsixdraw.js. The numbers are CAMPSX.
//   spbank   1 SPARKS YOU CAN SPEND: a spark he takes while his shield and hull are WHOLE charges the big shot (the Z volley) by CAMPSX.bank.pulse of a pulse, where the volley exists (the test page with Vance's fighter;
//            a mission from the ambush of 1.2 on: campZvOn). Hurt, a spark mends as before. The volley full, it goes to the overcharge as before. No key: clean flying charges the big shot.
//   sproles  2 ENEMIES WITH JOBS: a LEADER (u.sxLead: CAMPSX.lead.tough times the hits, a bigger hit circle, CAMPSX.lead.sparks sparks; when it dies the fighters of its wave break off for CAMPSX.lead.scatter ms, no shot)
//            while it lives the fighters of its wing shoot quicker (CAMPSX.lead.drive)
//            and a BOMBER (u.sxBomb: it flies for the cruiser or the ship the mission guards and never for him, slower, CAMPSX.bomb.tough times the hits from the side but CAMPSX.bomb.rearK times weaker from behind,
//            its shot CAMPSX.bomb.dmgK times a raider's). Test page: a leader from wave CAMPSX.lead.fromWave on, a bomber in the waves CAMPSX.bomb.waves while the cruiser is in the fight (no cruiser: no bomber).
//            Mission: only fighters the story is not flying are promoted: one leader in a wave of CAMPSX.lead.min or more; one bomber at a time where there is a cruiser or a guarded ship to go for.
//   spbuild  3 THE BUILD, INSIDE MISSIONS: the cap of enemy fighters at once steps up by one for each beat of the mission after the first (its wave rows; with fewer than two, each CAMPSX.build.ms of the fight), CAMPSX.build.most at most;
//            the mission's last wave row that brings fighters gets one ACE among those the story is not flying (the test page's: CAMPSP.arc.aceTough times the hits, 8 sparks)
//   spgraze  4 REWARD THE NEAR MISS: an enemy shot that passes within CAMPSX.graze.ring px of his hit circle and flies on is a graze: the multiplier goes up CAMPSX.graze.mult, and its 5 s clock is put back CAMPSX.graze.clock ms
//            (never past full); at most one every CAMPSX.graze.gap ms. It mends nothing.
//   sppunch  5 MORE PUNCH (the scene half): his kill stops the fight a moment, shakes the view by the size of what died, kicks his gun harder, and thumps deeper. The rules half only says how big the dead ship was (event sxkill).
//   spshake  the switch of the shake alone (the page's reduced motion also stops it)
//   spwing   6 SPARKS FOR THE WING: a spark he takes within CAMPSX.wing.range px of a wingman in trouble mends the WINGMAN (hull first, then its shield). A wingman with a raider on it (the mayday) comes before his own hurt;
//            a wingman only under CAMPSX.wing.below of its hull comes after his own hurt.
//   campSixTick(C, S, me, up, dt)   once a tick, from campSparksTick      campSixKill(C, u, his)   from campSparksKill      campSixGet(C, S, me, first)   from campSparksGet: who else takes the spark
//   campSixRole(C, u, wi, k, ace)   from campSparksRaider (the test page)  campSixBombAI(C, u, dt)   the bomber's flying    campSixCapStep(C)   more enemy fighters at once in a mission
//   campSixCarK(C, sh), campSixRearK(u), campSixDrop(u), campSixRecoilK(C), campSixStatus(C)
const CAMPSX = {
  bank: { pulse: 0.5 },                                  // 1: pulses of the volley a spark charges (a gun kill gives 2 and leaves 3 sparks: a clean kill is 3.5 pulses of the 10)
  lead: { tough: 3, r: 1.3, sparks: 6, scatter: 2500, drive: 0.7, gameDrive: 1, driveMin: 400, fromWave: 3, at: 3, min: 4 }, // 2, the leader: times the hits, times the hit circle, sparks it leaves, ms its wing breaks off for; WHILE IT LIVES ITS WING SHOOTS QUICKER: the wait between two shots of a fighter of its wing is times `drive` (a wait under driveMin ms, the tell's and the hit's hold, is left alone); test page: from this wave, the `at`-th raider in (0 the first); mission: a wave of at least this many unflown fighters
  bomb: { tough: 4, rearK: 2, speed: 0.6, turn: 0.7, dmgK: 3, gameTough: 2, gameDmgK: 2, sparks: 6, waves: [4, 6], min: 3, gap: 45000, range: 1 }, // (gameTough, gameDmgK: the same two in a MISSION, lower: the bot of Mission 1.2 could not win with 4 and 3) // 2, the bomber: times the hits; from behind this many times weaker again (24 hits from the side, 4 up the tail); its speed and turn against a raider's; its shot against a raider's (on the test page: this many of the cruiser's own hit counts); sparks; test page: in these waves; mission: from a wave of at least this many, at most one alive, ms between two; its gun's range times its own
  build: { most: 2, ms: 60000 },                        // 3: the most the cap steps up in a mission; with no beats of its own, ms of fight a step
  graze: { ring: 34, mult: 0.25, clock: 1000, gap: 250 }, // 4: px beyond his hit circle; the multiplier's step; ms its clock is put back; ms between two grazes that count
  punch: { stop: [45, 55, 60, 60], shake: [1, 1.6, 2.2, 3], recoil: 2.5 }, // 5, by size (0 a fighter, 1 a leader or an ace, 2 a bomber or a big ship, 3 the mothership): ms the fight stands still (the scene's own 75 ms for a fighter is replaced), times the kill's own kick; times the gun's own recoil
  wing: { range: 220, below: 0.5, hull: 15, shield: 6 } // 6: px from the wingman; the hull share under which it is in trouble with no raider on it; what one spark gives it (1 part in `hull` of its hull, then in `shield` of its shield)
};
const campSixFlag = (id, C) => typeof campSparksFlag === 'function' && campSparksFlag(id, C);
function campSixState(C) { const O = C.onefight; return O.sx || (O.sx = { grazeAt: -1e9, grazes: 0, banked: 0, wing: 0, lead: {}, leads: 0, bombs: 0, aces: 0, ace: false, bombAt: -1e9, t0: -1, aceWave: undefined, scat: 0 }); }
const campSixCarK = (C, sh) => (sh && sh.sxBomb ? CAMPSX.bomb.dmgK : 1); // the test page counts a raider's hit on the cruiser by her own numbers: a bomber's is this many
const campSixRearK = u => (u && u.sxBomb ? CAMPSX.bomb.rearK : 1);      // his shot up a bomber's tail: this many times more again
const campSixDrop = u => (u && u.sxLead ? CAMPSX.lead.sparks : u && u.sxBomb ? CAMPSX.bomb.sparks : 0); // the sparks his kill of a leader or a bomber leaves (0: not one)
const campSixRecoilK = C => (C && C.onefight && campSixFlag('sppunch', C) ? CAMPSX.punch.recoil : 1);
function campSixLead(C, u) { const L = CAMPSX.lead; u.sxLead = true; u.spTough = (u.spTough > 0 ? u.spTough : 1) * L.tough; u.r = (u.r || 8) * L.r; campSixState(C).leads++; return u; }
function campSixBomb(C, u) { // a fighter becomes the bomber: slow, tough from the side, a heavy shot
  const B = CAMPSX.bomb, G = !!(C.onefight && C.onefight.game), dK = G ? B.gameDmgK : B.dmgK; u.sxBomb = true; u.spTough = (u.spTough > 0 ? u.spTough : 1) * (G ? B.gameTough : B.tough); u.vmax *= B.speed; u.accel *= B.speed; u.turn *= B.turn; u.ofRaid = false;
  const gun = d => Object.assign({}, d, { dmg: d.dmg * dK, range: d.range * B.range, max: (d.max || u.vmax / B.speed) * B.speed });
  if (u.def) u.def = gun(u.def); if (u.ofGun) u.ofGun = gun(u.ofGun); /* (ofGun: the gun the fight keeps aside while its nose is on him, src/camponefight.js, and puts back: without this the heavy shot was lost in a mission) */
  const X = campSixState(C); X.bombs++; X.bombAt = C.t + B.gap; C.events.push({ type: 'ofsay', key: 'camp.of.sxbomber', id: u.id }); return u;
}
function campSixAce(C, u) { u.ofAce = { until: 0, next: 0, side: 1 }; u.spTough = (u.spTough > 0 ? u.spTough : 1) * CAMPSP.arc.aceTough; const X = campSixState(C); X.ace = true; X.aces++; C.events.push({ type: 'ofsay', key: 'camp.of.space', id: u.id }); return u; }
function campSixBombTgt(C, u) { // what a bomber goes for: the ship its wave was sent at (a convoy's), else the cruiser while she can be hurt; null: nothing to bomb
  const O = C.onefight, c = C.carrier;
  if (u && u.goal && u.goal.indexOf('convoy:') === 0) { const f = C.by['freighter-' + u.goal.slice(7)]; if (f && f.hp > 0) return f; }
  if (!c || !(c.hp > 0)) return null;
  if (O.game) return c.deathless || C.docked ? null : c;
  return O.cruiser ? c : null;
}
function campSixRole(C, u, wi, k, ace) { // the test page: wave wi (0 first), its k-th raider: the leader of the wave, or its bomber
  if (!campSixFlag('sproles', C) || !u) return u;
  const L = CAMPSX.lead, B = CAMPSX.bomb, w = wi + 1;
  if (!ace && w >= L.fromWave && k === L.at + (CAMPSP.arc.waves[wi] && CAMPSP.arc.waves[wi].ace ? 1 : 0)) { /* (the CAMPSX.lead.at-th raider of the wave, so its wing is in the fight before it; in the last wave the ace comes first) */ campSixLead(C, u); campSixState(C).lead['w' + w] = u.id; return u; }
  if (!ace && B.waves.indexOf(w) >= 0 && k === 2 && campSixBombTgt(C, u) && !campOneFightAway(C)) campSixBomb(C, u);
  return u;
}
function campSixBombAI(C, u, dt) { // the bomber's own flying: straight for its target, never for him; it shoots what it came for. false: nothing to bomb any more (it fights as any fighter)
  const t = campSixBombTgt(C, u); if (!t) return false;
  const dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), def = u.def, stand = (t.r || 20) + (def ? def.range * 0.5 : 150);
  campSeek(u, t.x - dx / d * stand, t.y - dy / d * stand, dt, a);
  if (def && !campOneFightAway(C) && d < def.range + (t.r || 0) && C.t > u.nextShot && Math.abs(campWrap(a - u.rot)) < Math.max(def.aim || 0.14, 0.2)) {
    u.nextShot = C.t + campBetween(C, def.shot[0], def.shot[1]);
    campBullet(C, u, u.rot, def.bullet * C.shot, def.dmg * C.dmgS, 1800, 'alien', 14, u.faction === 'pirate' ? { fac: 'pirate' } : undefined);
  }
  return true;
}
function campSixAceWave(C) { // the mission's last wave row that brings fighters (-1: none)
  const W = (C.L && C.L.waves) || [], small = k => !!(PIRATES[k] || CAMP.pirate.kinds[k]) && CAMP.missile.bigKinds.indexOf(k) < 0;
  for (let i = W.length - 1; i >= 0; i--) { const s = W[i] && W[i].ships; if (s && Object.keys(s).some(k => s[k] > 0 && small(k))) return i; }
  return -1;
}
function campSixCapStep(C) { // THE BUILD in a mission: how many more enemy fighters at once, by the beat the fight is in
  const O = C && C.onefight; if (!O || !O.game || !O.sx || !campSixFlag('spbuild', C)) return 0;
  const B = CAMPSX.build, X = O.sx, W = C.waves || [];
  if (W.length >= 2) return Math.max(0, Math.min(B.most, W.filter(w => w && w.started).length - 1));
  return X.t0 < 0 ? 0 : Math.max(0, Math.min(B.most, Math.floor((C.t - X.t0) / B.ms)));
}
function campSixSeen(C, X) { // a mission: the enemy fighters met for the first time this tick, that the story is not flying: a leader, a bomber, the ace
  const fresh = []; C.ships.forEach(u => { if (u.sxSeen || u.team !== 'alien' || !(u.hp > 0)) return; u.sxSeen = true; if (campOneFightFighter(u) && !campOneFightStory(u) && !u.fromMother) fresh.push(u); });
  if (!fresh.length) return; if (X.t0 < 0) X.t0 = C.t;
  if (!(C.waves && C.waves.length)) return; // a mission with no wave rows of its own (the story's Missions 4 and 5: every ship there is the script's): nobody is promoted
  const first = typeof m11easyIs === 'function' && m11easyIs(C); // (Mission 1.1 with its easy kills, src/m11easy.js: the first mission has no leader and no ace)
  const roles = campFlag('sproles'), build = campFlag('spbuild'), L = CAMPSX.lead, B = CAMPSX.bomb, by = {};
  fresh.forEach(u => { const k = typeof u.wave === 'number' ? 'w' + u.wave : 'x'; (by[k] || (by[k] = [])).push(u); });
  if (X.aceWave === undefined) X.aceWave = campSixAceWave(C);
  Object.keys(by).forEach(k => {
    const G = by[k], all = k === 'x' ? G.length : C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === G[0].wave && campOneFightFighter(u) && !campOneFightStory(u)).length, free = G.slice();
    if (roles && !first && k !== 'x' && all >= L.min && !X.lead[k]) { const u = free.shift(); campSixLead(C, u); X.lead[k] = u.id; }
    if (build && !first && !X.ace && k !== 'x' && G[0].wave === X.aceWave && free.length) campSixAce(C, free.shift());
    if (roles && all >= B.min && C.t >= X.bombAt && free.length && !C.ships.some(u => u.sxBomb && u.hp > 0)) { const u = free[free.length - 1]; if (campSixBombTgt(C, u)) { free.pop(); campSixBomb(C, u); } }
  });
}
function campSixTick(C, S, me, up, dt) {
  const O = C.onefight, X = campSixState(C);
  if (O.game && up && (campFlag('sproles') || campFlag('spbuild'))) campSixSeen(C, X);
  if (campFlag('sproles') && (O.game ? CAMPSX.lead.gameDrive : CAMPSX.lead.drive) !== 1) { /* (gameDrive 1: NOT in a mission, where with it the good bot of Mission 1.2 won 1 of 8) */ // THE LEADER DRIVES ITS WING: a new wait between two shots of a fighter whose leader lives is cut (once a wait: the number it was cut to is kept)
    const L = CAMPSX.lead, leads = C.ships.filter(u => u.sxLead && u.hp > 0);
    if (leads.length) C.ships.forEach(u => { if (u.team !== 'alien' || !(u.hp > 0) || u.sxLead || u.sxBomb || typeof u.nextShot !== 'number' || u.nextShot === u.sxShot || !(u.nextShot - C.t > L.driveMin)) return;
      if (!(O.game ? campOneFightTgt(C, u) && leads.some(l => l.wave === u.wave) : !!u.of)) return;
      u.nextShot = C.t + (u.nextShot - C.t) * (O.game ? L.gameDrive : L.drive); u.sxShot = u.nextShot; });
  }
  if (!up || !campFlag('spgraze') || !campFlag('spmult')) return;
  const G = CAMPSX.graze, K = CAMPSP, ring = (me.r || 6) + 2 + G.ring; // 4. THE NEAR MISS: a hostile shot that came inside the ring and is flying away again, alive: it did not hit
  for (let i = 0; i < C.bullets.length; i++) {
    const b = C.bullets[i]; if (b.team !== 'alien' || b.dead || b.sxG) continue;
    const dx = b.x - me.x, dy = b.y - me.y, d = Math.hypot(dx, dy);
    if (d < ring) { b.sxIn = true; continue; }
    if (!b.sxIn) continue;
    b.sxG = true; // it has left the ring: once a shot
    if (C.t - X.grazeAt < G.gap) continue;
    X.grazeAt = C.t; X.grazes++; S.mult = Math.min(K.mult.most, S.mult + G.mult); S.chainAt = Math.min(C.t, S.chainAt + G.clock);
    C.events.push({ type: 'sxgraze', x: me.x + dx / (d || 1) * ring, y: me.y + dy / (d || 1) * ring, a: Math.atan2(dy, dx), mult: S.mult, id: me.id });
  }
}
function campSixKill(C, u, his) { // a hostile died: a leader's wing scatters; the scene is told how big his kill was
  const O = C.onefight, X = campSixState(C), big = typeof campBig === 'function' && campBig(u);
  if (u.sxLead && campFlag('sproles')) {
    const until = C.t + CAMPSX.lead.scatter, wing = C.ships.filter(q => q !== u && q.team === 'alien' && q.hp > 0 && !q.sxBomb && !q.ofCtl && (O.game ? campOneFightTgt(C, q) && q.wave === u.wave : !!q.of));
    wing.forEach(q => { q.ofOff = { until }; q.ofOnHim = 0; }); X.scat++;
    C.events.push({ type: 'ofsay', key: wing.length ? 'camp.of.sxleader' : 'camp.of.sxleader1', id: u.id }); C.events.push({ type: 'sxscatter', x: u.x, y: u.y, n: wing.length, until });
  }
  if (u.sxBomb && campFlag('sproles')) C.events.push({ type: 'ofsay', key: 'camp.of.sxbomberdown', id: u.id });
  if (his && campFlag('sppunch')) C.events.push({ type: 'sxkill', x: u.x, y: u.y, id: u.id, size: u.kind === 'mother' ? 3 : u.sxBomb || big || u.ofCtl ? 2 : u.sxLead || u.ofAce ? 1 : 0 });
}
function campSixWing(C, me, mayday) { // the wingman his spark goes to: the one with a raider on it (mayday), or the nearest one under half its hull; inside the range; null: none
  const O = C.onefight, W = CAMPSX.wing;
  if (mayday) { const w = O.tail ? C.by[O.tail.mate] : null; return w && w.hp > 0 && campDist(w, me) <= W.range ? w : null; }
  return campNearest(campOneFightMates(C, me).filter(w => w.hp < (w.maxHp || w.hp) * W.below), me, W.range);
}
function campSixMend(C, S, w) { // one spark into a wingman: hull first, then its shield. The amount, or 0 when it is whole
  const W = CAMPSX.wing, X = campSixState(C), mx = w.maxHp || w.hp;
  if (w.hp < mx - 1e-6) { const a = Math.min(mx - w.hp, mx / W.hull); w.hp += a; X.wing++; return a; }
  const on = typeof campFShieldOn === 'function' && campFShieldOn(C, w), smx = on ? campFShieldMax(C, w) : 0;
  if (on && w.fsh !== undefined && w.fsh < smx - 1e-6) { const a = Math.min(smx - w.fsh, smx / W.shield); w.fsh += a; X.wing++; return a; }
  return 0;
}
function campSixGet(C, S, me, first) { // asked by campSparksGet. first: before his own shield and hull (a wingman with a raider on it). Not first: he is whole (a wingman under half, then the volley's charge). { kind, amt, to } or null: the spark is his own
  if (campFlag('spwing')) { const w = campSixWing(C, me, first); if (w) { const part = w.hp < (w.maxHp || w.hp) - 1e-6 ? 'hull' : 'shield', a = campSixMend(C, S, w); if (a > 0) return { kind: 'wing', amt: a, to: w.id, part }; } }
  if (first || !campFlag('spbank') || typeof campZvOn !== 'function' || !campZvOn(C) || typeof campLockState !== 'function') return null;
  const L = campLockState(C), cap = campLockNum('zvCap', 24); if (!(L.ch < cap - 1e-6)) return null;
  const a = Math.min(cap - L.ch, CAMPSX.bank.pulse); L.ch += a; L.noOre = false; campSixState(C).banked += a;
  return { kind: 'zv', amt: a, to: '' };
}
function campSixStatus(C) {
  const O = C && C.onefight, X = O && O.sx; if (!X || typeof campSparksOn !== 'function' || !campSparksOn(C)) return { on: false };
  const L = C.cockpit && C.cockpit.lock, zv = typeof campZvOn === 'function' && campZvOn(C), cap = campLockNum('zvCap', 24), b = C.ships.find(u => u.sxBomb && u.hp > 0);
  return { on: true, zv: zv && campFlag('spbank'), ch: zv && L ? L.ch / cap : 0, banked: X.banked, grazes: X.grazes, wing: X.wing, leads: X.leads, bombs: X.bombs, aces: X.aces, scat: X.scat, leader: C.ships.filter(u => u.sxLead && u.hp > 0).map(u => u.id), bomber: b ? b.id : '', step: campSixCapStep(C) };
}
