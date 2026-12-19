// ---------- MISSION 1 IS ABOUT DEPLOYING HIS FOUR PIECES: Hale, Pim, Noor and the cruiser (Troy, 18 Dec 2026). PRIVATE: PLAY LANE ONLY, like the story it belongs to (src/m1story.js) ----------
// Troy: "not sure i want more choices.. more engagement with the user.. and sending / deploying pim and noor and the cruiser.. and me. leveraging the cruiser to heal us.. and to clear out with its guns.. but it needs
// to have a reason to not always be there", and "making mission 1 more interesting, more difficult, more flyable, having some keystrokes visible so that I know what I can use". His ten decisions of that day, by rule:
//   1  THE CRUISER'S JOB IS THE FREIGHTER.  She guards the transport (the story's own keeper, src/m1story.js m1storyKeep: station astern of her, a dash to the side the hostiles come from). She is slow. An order of the
//      player's takes her off that job (m1deployCruiser): then the transport is EXPOSED (more than M1DEPLOY.guard.expose px between them), which is the cost. The crew tab says which (m1deployCruiserWord).
//        on a spot     she flies there and HOLDS there (the keeper stands aside: m1deployHolds) until another order
//        on an enemy   she closes with it, and goes back to the transport by herself when it is dead or gone
//        on a ship     she guards it, at its speed, until another order; on the TRANSPORT that is her own job again (the keeper has her, the click order is over)
//      Away on an order she flies no faster than M1DEPLOY.guard.awaySpeed px/s. W (form on me) calls the wing, not her (in this mission only: elsewhere W brings her too). The story wins: a cinematic or an act of the
//      story ends her order and the keeper has her.
//   2  MENDING, BOTH WAYS.  Hale and the wing slowly mend while they fly within M1DEPLOY.heal.range px of the living cruiser: hull M1DEPLOY.heal.hull percent of a whole hull a second, the small shield
//      M1DEPLOY.heal.shield points a second with no wait after a hit (m1deployHeal). The fighter he flies keeps the cruiser's own slow mend of its hull (src/campcockpitmend.js, 2.5 percent a second) where that
//      runs: it is not given twice. Docking (0, the Q list's Dock: src/campdock0.js, src/campfleetq.js) is still the fast way, whole in a few seconds, and still takes him out of the fight. Not in a cinematic.
// Everything here is behind ONE switch, CAMP.flags.m1deploy (on); ?m1deploy=0 in the address is Mission 1 exactly as it was. Only in the story's Mission 1 where the fleet orders are on (the game's page, the lab, a
// lane: campFleetQOn), as src/m1long.js: the story run bare by a node suite is as it was. Pure (no Phaser); the pictures are src/m1deploydraw.js. Story captions (text only, no recording) are in this file, as the
// story's own lines are in its files; the words of the interface are content/text/m1deploy.md (camp.dep.*).
//   m1deployFlag()            the switch (the table and the address)               m1deployOn(C)           is it on for this battle
//   m1deployState(C)          the battle's own state, C.m1.dep (made on the first ask)
//   m1deployStep(C, dt)       each tick, from m1storyStep (after the long fights' step)
//   m1deployTable(C, T)       the story's scene table with this file's captions added (from m1storyDo, once a battle); T itself with the switch off
//   m1deployHolds(C)          is the cruiser off her job at a spot the player sent her to (m1storyKeep asks and stands aside)
//   m1deployCruiserWord(C)    what the cruiser's crew tab says of her job ('' with the switch off)
//   m1deployHeal(C, D, dt)    the mending near her, each tick; D.healing is how many fighters it mended in this tick, D.healedMe the seconds it has mended the one he flies
const M1DEPLOY = {
  guard: { expose: 700, awaySpeed: 150, said: 2, callHull: 0.6 },   // px between the cruiser and the transport past which the transport is exposed; px/s the cruiser flies at most on an order that takes her away; s she has been away with a hostile about before Arjun says so; the share of the transport's hull under which, exposed, Vance calls her back (once)
  heal: { range: 700, hull: 3, shield: 10 },   // px from the cruiser (the reach of her own slow mend of the fighter he flies, CAMP.mend.range: one distance for both); percent of a whole hull a second (a whole hull in 33 s: the dock does it in about 4); points of the fighter's small shield a second
  lines: {   // THE CAPTIONS (text only, in the story's speech box, no recording): each is a scene of one or two lines, said when its cue has been fired
    depexposed: [{ who: 'Arjun', text: 'We are off the freighter. Nothing covers her until we are back.' }],
    depcall: [{ who: 'Vance', text: 'Cruiser, where are you? She is taking hits.' }]
  }
};
function m1deployAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1deploy=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1deployFlag = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m1deploy === true && !m1deployAddrOff();
const m1deployOn = C => !!C && !!C.m1 && !C.m1.m2 && !C.m1.m3 && !C.m1.m4 && !C.m1.m5 && C.level === 1 && !!C.L && C.L.id === 'escort' && m1deployFlag() && typeof campFleetQOn === 'function' && campFleetQOn(C);
const m1deployState = C => C.m1.dep || (C.m1.dep = { job: 'freighter', hold: null, last: null, exposed: false, awayT: 0, orders: 0, orderAt: -1 });
const m1deployFreighter = C => { const f = C.by ? C.by['freighter-t1'] : null; return f && f.hp > 0 ? f : null; };
const m1deployHostile = C => C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact);
const m1deployStory = C => !!((C.m1cine && C.m1cine.on) || C.m1.hail === 'scene' || C.m1.hail === 'charge' || (C.m1.act && C.m1.act !== 'done'));   // a cinematic or an act of the story: nobody is the player's
function m1deployCue(C, name) { if (C.cues && C.cues[name] == null) C.cues[name] = C.t; }   // a caption's moment, once a battle
function m1deployTable(C, T) {
  if (!m1deployOn(C) || !T || !Array.isArray(T.scenes)) return T;
  const more = Object.keys(M1DEPLOY.lines).map(id => ({ id, when: { cue: id, secs: 0.4 }, noRec: true, dep: true, lines: M1DEPLOY.lines[id].map(l => Object.assign({}, l)) }));
  return Object.assign({}, T, { scenes: T.scenes.concat(more) });
}

// ---- 1: the cruiser's job, and what it costs to take her off it ----
function m1deployCruiser(C, D, dt) {
  const c = C.carrier, f = m1deployFreighter(C), S = C.clickord || null, O = S ? S.cruiser : null, K = M1DEPLOY.guard, Q = C.fq || null; if (!c || !(c.hp > 0)) return;
  const end = () => { if (O && typeof campClickOrdEnd === 'function') campClickOrdEnd(C, 'cruiser', 'replaced'); if (C.nav && C.nav.click) C.nav = null; D.hold = null; D.last = null; D.job = 'freighter'; };
  if (m1deployStory(C)) end();   // the story wins: the keeper has her for the scene
  else if (O) {
    if (O.kind === 'guard' && f && O.target === f.id) end();   // "guard the transport" IS her job: the keeper has her again (its station, its dash to the side the hostiles come from)
    else { if (D.orderAt !== O.at) { D.orderAt = O.at; D.orders++; } D.last = { kind: O.kind }; D.hold = null; D.job = O.kind;
      const v = Math.hypot(c.vx || 0, c.vy || 0); if (K.awaySpeed > 0 && v > K.awaySpeed) { c.vx *= K.awaySpeed / v; c.vy *= K.awaySpeed / v; } }   // she is slow: that is why sending her away costs
  } else if (D.last) {   // her order is over
    const other = !!(C.nav && C.nav.on);   // (another trip took its place: a Q order, the map)
    D.hold = !other && D.last.kind === 'go' ? { x: c.x, y: c.y } : null; D.job = D.hold ? 'hold' : 'freighter'; D.last = null;   // a spot: she holds there. An enemy that is dead or gone: back to the transport
  } else if (D.hold && C.nav && C.nav.on) { D.hold = null; D.job = 'freighter'; }
  if (!O && Q && Q.mode === 'with' && C.nav && C.nav.on && !C.nav.click && C.cockpit && C.nav.ref === C.cockpit.id) C.nav = null;   // W forms the WING on him: she keeps her job (moving her is a pick and an order)
  if (D.hold) { const k = Math.min(1, 2 * dt); c.vx -= (c.vx || 0) * k; c.vy -= (c.vy || 0) * k; }   // holding: she comes to rest where she was sent
  const started = (C.convoys || []).some(v => v.started), was = D.exposed;
  D.exposed = !!f && started && campDist(c, f) > K.expose && D.job !== 'freighter';
  if (D.exposed) { D.awayT += dt; if (!was) D.expAt = C.t;
    if (m1deployHostile(C) && (C.t - D.expAt) / 1000 >= K.said) m1deployCue(C, 'depexposed');
    if (f.hp < (f.maxHp || f.hp) * K.callHull && C.cues.depexposed != null) m1deployCue(C, 'depcall'); }
}
const m1deployHolds = C => m1deployOn(C) && !!C.m1.dep && !!C.m1.dep.hold;
function m1deployCruiserWord(C) {
  if (!m1deployOn(C) || !C.m1.dep || typeof uiText !== 'function') return '';
  const D = C.m1.dep; return uiText(D.exposed ? 'camp.dep.job.exposed' : D.job === 'freighter' ? 'camp.dep.job.freighter' : D.job === 'hold' ? 'camp.dep.job.hold' : D.job === 'attack' ? 'camp.dep.job.attack' : 'camp.dep.job.away');
}

// ---- 2: mending near the cruiser ----
function m1deployHeal(C, D, dt) {
  const c = C.carrier, K = M1DEPLOY.heal; D.healing = 0; if (!c || !(c.hp > 0) || m1deployStory(C)) return;
  const me = C.cockpit ? C.cockpit.id : '', own = typeof campCockpitMendRate === 'function' && campCockpitMendRate(C) > 0 && CAMP.mend.range >= K.range, sm = CAMP.fshield ? +CAMP.fshield.max || 0 : 0;
  C.ships.forEach(u => {
    if (u.team !== 'earth' || u.kind !== 'fighter' || !(u.hp > 0) || u.docked || u.squad == null || campDist(u, c) > K.range) return;
    const mx = u.maxHp || u.hp; let did = false;
    if (u.hp < mx - 0.01) { did = true; if (!(own && u.id === me)) u.hp = Math.min(mx, u.hp + mx * K.hull / 100 * dt); }   // (the one he flies: the cruiser's own slow mend has his hull)
    if (sm > 0 && u.fsh !== undefined && u.fsh < sm && typeof campFShieldOn === 'function' && campFShieldOn(C, u)) { did = true; u.fsh = Math.min(sm, u.fsh + K.shield * dt); }
    if (did) { D.healing++; if (u.id === me) D.healedMe = (D.healedMe || 0) + dt; }
  });
}

function m1deployStep(C, dt) {
  if (!m1deployOn(C) || C.result) return;
  const D = m1deployState(C);
  m1deployCruiser(C, D, dt);
  m1deployHeal(C, D, dt);
}
