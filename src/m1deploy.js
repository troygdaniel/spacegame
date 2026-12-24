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
//      M1DEPLOY.heal.shield points a second from M1DEPLOY.heal.wait s after a hit, where by itself it waits four (m1deployHeal). The fighter he flies keeps the cruiser's own slow mend of its hull (src/campcockpitmend.js, 2.5 percent a second) where that
//      runs: it is not given twice. Docking (0, the Q list's Dock: src/campdock0.js, src/campfleetq.js) is still the fast way, whole in a few seconds, and still takes him out of the fight. Not in a cinematic.
//   3  SEND PIM YOURSELF.  At the miner's call Hale's line no longer sends Pim by itself: the player does, with any order to Pim on the miner or its pirates (his tab, then a right click or E). The story wins:
//      M1DEPLOY.pim.wait s after the line Pim goes anyway (m1deployPimAsk, m1deployPim), so no recorded line waits for the player.
//   4  THE AMBUSH COMES FROM TWO SIDES (m1deployRaid).  With the row's own six: M1DEPLOY.raid.lurk torpedo boats sit in a NEST in the rocks off the road and lob torpedoes at the transport from out of everyone's
//      reach until someone goes and kills them (Hale's line: "Boats first"); they are heavy torpedoes (eight times a torpedo's hull, a fifth of its hit): the cruiser's guns seldom stop one, each takes a thirteenth of the transport, and the answer is to kill the boats. M1DEPLOY.raid.rearAt s in, a second group
//      comes from ASTERN (it replaces the three from ahead of src/m1long.js). The transport slows to M1DEPLOY.raid.pace of her speed while the ambush lives, so the fight has a place. They are ships of the ambush's
//      wave: the hail waits for them. No ship is added to the mercenaries (nine, as the hail says).
//   5  THE RUNNER (m1deployRun).  One of the rear group is a spotter that hangs back; when the ambush is nearly down (or M1DEPLOY.run.at s in) he breaks off and runs through the rocks. Only the fighter the player
//      flies can hurt him (u.runner: the wing and the cruiser's guns do not see him). Caught: the mercenaries come in two parts, as before. Away (M1DEPLOY.run.far px or M1DEPLOY.run.secs s): the mercenaries
//      know the escort's shape and ALL NINE charge at once (m1deployFront, asked by src/m1long.js).
//   6  THE ROCKS HURT (m1deployRocks).  The nest's rock field (D.rocks, made with the nest) is solid to the fighter he flies: a hit costs M1DEPLOY.rocks.dmg of a whole hull (it never kills by itself), throws him back and takes his speed; a clean line
//      through is faster. Everyone else flies through (their autopilots do not see rocks).
//   7  THE KEYS ARE ON SCREEN AT THE MOMENT EACH MATTERS (m1deployHint; the strip is src/m1deploydraw.js), each once a battle, gone when the key has been used or after M1DEPLOY.hint.secs s:
//        form     on the quiet road: W forms the wing on him                         pim      at the miner's call: Pim's tab, then a right click on the miner (until Pim has gone)
//        nest     the ambush: pick a tab, right click or E orders that one; E alone is the whole wing        heal     the first time his hull is under M1DEPLOY.hint.hurt: fly beside the cruiser, or 0 to dock
//        cruiser  the group from astern: the cruiser's tab, a right click moves her, and what it costs       run      the runner: the boost and the gun
//        fleet    the mercenaries: Q, the fleet's orders
//      and the full list is on the pause card (Esc: m1deployKeys, read by src/scrcards.js scrPauseModel) all through this mission.
// HOW HARD (tools/m1deploy-bot.mjs, seeds 1 to 12, 18 Dec 2026): a player who presses NOTHING wins 2 of 12 (the transport is lost to the mercenaries, all nine at once, after the nest's torpedoes); one who sends Pim, kills the
// boats himself, keeps Noor on the transport, flies the runner down and mends by the cruiser wins 12 of 12. With the switch off the player who presses nothing wins every time (the mission as it was).
// THAT WAS PACE 1. At the page's own configuration (the bot's `page` mode, 19 Dec 2026) the same two won 12 and 12 of 12: see 6b, the teeth (switch CAMP.flags.m1teeth). With it: pressing nothing 2 of 12, the middling
// player (flies and shoots, orders nobody) 4, the good player 12. (Those were with a hidden x3 on the transport's hits; 19 Dec, later: the warned wave of 6b in its place, numbers in tools/m1deploy-bot.mjs.)
// Everything here is behind ONE switch, CAMP.flags.m1deploy (on); ?m1deploy=0 in the address is Mission 1 exactly as it was. Only in the story's Mission 1 where the fleet orders are on (the game's page, the lab, a
// lane: campFleetQOn), as src/m1long.js: the story run bare by a node suite is as it was. Pure (no Phaser); the pictures are src/m1deploydraw.js. Story captions (text only, no recording) are in this file, as the
// story's own lines are in its files; the words of the interface are content/text/m1deploy.md (camp.dep.*).
//   m1deployFlag()            the switch (the table and the address)               m1deployOn(C)           is it on for this battle
//   m1deployState(C)          the battle's own state, C.m1.dep (made on the first ask)
//   m1deployStep(C, dt)       each tick, from m1storyStep (after the long fights' step)
//   m1deployTable(C, T)       the story's scene table with this file's captions added (from m1storyDo, once a battle); T itself with the switch off
//   m1deployHolds(C)          is the cruiser off her job at a spot the player sent her to (m1storyKeep asks and stands aside)
//   m1deployCruiserWord(C)    what the cruiser's crew tab says of her job ('' with the switch off)
//   m1deployPimAsk(C)         Hale's line would send Pim: true when the player is asked to (src/m1flow.js then does not send him)
//   m1deployHold(C, u, dt)    the flying of a ship this file holds (u.m1hold.kind 'lurk', 'deprun'), from m1storyHold
//   m1deployFront(C, n)       how many of the nine mercenaries charge first (all of them when the runner got away), asked by src/m1long.js
//   m1deployHint(C)           the key hint of the moment: { id, chips: [{ k (the cap), t (the words) }] } or null          m1deployKeys(C)   the pause card's list: [{ k, t }] ([] where this file is off)
//   m1deployTeeth(C, D)       the teeth at the player's pace (6b): the runner got away, so the mercenaries come warned     m1deployTeethOn(C)   is that rule on for this battle
//   m1deployGoalLine(C)       the goal panel's line while the runner runs ('' else; src/camppagehud.js)                    m1deployLoseTip(C, why)   the lost card's tip when the transport was lost after he got away ('' else; src/camplose.js)
//   m1deployHeal(C, D, dt)    the mending near her, each tick; D.healing is how many fighters it mended in this tick, D.healedMe the seconds it has mended the one he flies
const M1DEPLOY = {
  guard: { expose: 700, awaySpeed: 150, said: 2, callHull: 0.6 },   // px between the cruiser and the transport past which the transport is exposed; px/s the cruiser flies at most on an order that takes her away; s she has been away with a hostile about before Arjun says so; the share of the transport's hull under which, exposed, Vance calls her back (once)
  heal: { range: 700, hull: 3, shield: 10, wait: 1.5 },   // px from the cruiser (the reach of her own slow mend of the fighter he flies, CAMP.mend.range: one distance for both); percent of a whole hull a second (a whole hull in 33 s: the dock does it in about 4); points of the fighter's small shield a second, on top of its own, from this many s after a hit (by itself it waits four)
  pim: { wait: 12 },   // s after Hale's line that Pim goes by himself when the player has not sent him
  raid: { lurk: 2, lurkHp: 1, torpHp: 8, torpDmg: 0.22, reload: 6, first: 5, ahead: 1500, side: 1500, apart: 260, rear: { skiff: 3 }, rearAt: 14, alone: 14, stay: 75, astern: 2300, spread: 240, pace: 0.4 },   // the nest: boats, their hull against a boat's, their torpedo's hull and its hit against a torpedo's (a heavy one: the cruiser's guns seldom stop it; each takes about a thirteenth of the transport, so the boats must be killed), s between a boat's torpedoes, s before its first, px up the road and off it, px between the boats; the group from astern, s after the ambush starts; the boats come out of the nest when the rest of the ambush has been down this many s, or this many s after the group from astern came; px behind the transport the group comes from; the share of her speed the transport keeps while the ambush lives
  run: { at: 45, left: 1, speed: 330, far: 9000, secs: 24, loiter: 1500 },   // the spotter breaks off this many s after the rear group came, or when this few of the ambush are left; px/s he runs at (the fighter flies 480, 800 on the boost); he is away this far from where he broke off, or after this long; px astern of the transport he hangs back at
  rocks: { solid: false, n: 18, r: [42, 92], band: [450, 2500], along: 800, clear: 230, dmg: 0.08, again: 0.9, bounce: 0.35 },   // solid: do the rocks stop and hurt the fighter he flies (false since 20 Dec 2026, Troy: he flies over them; they are still drawn). The field: rocks, their radius, how far off the road and along it they lie, the room kept round each boat of the nest; the share of a whole hull a hit costs the fighter he flies (straight off the hull, never the last of it), s before the next hit counts, the share of his speed he keeps
  teeth: { keen: true, more: { cutter: 4 }, from: 2400, spread: 220 },   // MISSION 1 KEEPS ITS TEETH AT THE PLAYER'S PACE (switch CAMP.flags.m1teeth, see m1deployTeeth), in a battle flown at a pace MODE (the game's page). THE RUNNER GOT AWAY, SO THEY COME WARNED: the nine skip the fight pace (keen), and the runner's friends come with them, these ships (four cutters: with them, seeds 1 to 12 of the bot's page mode, pressing nothing wins 2, the middling player 5, the good player 12; with none 11, 12, 12), from the side he ran to, this many px off the transport, about a point this wide. (It was a hidden x3 on every hit she took: Troy, 19 Dec 2026, "it doesn't seem to really make sense". Now the cost is ships he can see and shoot.)
  hint: { secs: 16, hurt: 0.7, form: [8, 40], gap: 1.5 },   // s a hint stays at most; the share of his hull under which the mending is taught; s of the battle between which the W hint may come; s between two hints
  lines: {   // THE CAPTIONS (text only, in the story's speech box, no recording): each is a scene of one or two lines, said when its cue has been fired
    depexposed: [{ who: 'Arjun', text: 'We are off the freighter. Nothing covers her until we are back.' }],
    depcall: [{ who: 'Vance', text: 'Cruiser, where are you? She is taking hits.' }],
    depnest: [{ who: 'Arjun', text: 'Torpedo boats in the rocks, off the road. They will not come out.' }],
    deprear: [{ who: 'Vance', text: 'More of them, astern! They are on me!' }],
    deprun: [{ who: 'Hale', text: "He's running to warn them. Stop him." }],   // THE RUNNER, SAID PLAINLY (Troy, 19 Dec 2026: "Why is that? ... Make the appropriate change to make them more clear"): the stake when he bolts, the payoff when he is caught, the cost when he is away, and the tell when the warned wave comes
    depcaught: [{ who: 'Noor', text: "Runner's down. They won't know we're coming." }],
    depgone: [{ who: 'Noor', text: "He got through. They'll know exactly where we are." }],
    depwarned: [{ who: 'Hale', text: 'They knew where to find us.' }]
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
  const end = () => { if (!O && !D.hold && !D.last) return; if (O && typeof campClickOrdEnd === 'function') campClickOrdEnd(C, 'cruiser', 'replaced'); if (O && C.nav && C.nav.click) C.nav = null; D.hold = null; D.last = null; D.job = 'freighter'; };   // (only an order of HERS is ended: a trip of another kind is not this file's)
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
    if (typeof campDock0OnPad === 'function' && campDock0OnPad(C, u)) return;   // on the flight deck the dock's own rules have him (src/campdock0.js): nothing is given twice there
    const mx = u.maxHp || u.hp; let did = false;
    if (u.hp < mx - 0.01) { did = true; if (!(own && u.id === me)) u.hp = Math.min(mx, u.hp + mx * K.hull / 100 * dt); }   // (the one he flies: the cruiser's own slow mend has his hull)
    const slowMe = u.id === me && typeof campSlowMendOn === 'function' && campSlowMendOn(), shK = slowMe ? Math.max(0, +CAMP.mend.flownShield || 0) : K.shield, shW = slowMe ? Math.max(K.wait, (typeof campFShieldDelay === 'function' ? campFShieldDelay() : +CAMP.fshield.delay) || 0) : K.wait;   // THE SLOW MEND (Troy, 21 Dec 2026, src/campcockpitmend.js): beside her the shield of the fighter HE flies gets CAMP.mend.flownShield points a second from her (0: none) and waits its own delay after a hit, so standing beside the cruiser is no quick way to be safe again; the pilots' is as it was, and so is his with ?slowmend=0
    const smU = sm > 0 && typeof campFShieldMax === 'function' ? campFShieldMax(C, u) : sm;   // the size of THIS fighter's shield (bigger for the one he flies: src/campfshield.js)
    if (sm > 0 && shK > 0 && u.fsh !== undefined && u.fsh < smU && typeof campFShieldOn === 'function' && campFShieldOn(C, u) && C.t - (u.fshHitAt === undefined ? -1e9 : u.fshHitAt) >= shW * 1000) { did = true; u.fsh = Math.min(smU, u.fsh + shK * dt); }
    if (did) { D.healing++; if (u.id === me) D.healedMe = (D.healedMe || 0) + dt; }
  });
}

// ---- 3: the player sends Pim ----
function m1deployPimAsk(C) { if (!m1deployOn(C)) return false; const D = m1deployState(C); if (D.pimAsk == null) D.pimAsk = C.t; return true; }
function m1deployPim(C, D) {
  if (D.pimAsk == null || D.pimSent != null) return; const P = C.m1.pim; if (!P || P.st !== 'idle') { D.pimSent = C.t; return; }
  const w = typeof m1storyWing === 'function' ? m1storyWing(C) : [], me = C.cockpit ? C.by[C.cockpit.id] : null, rest = w.filter(u => u !== me), pim = rest[1] || rest[0], mn = m1storyMinerOf(C), o = pim ? pim.order : null;
  const fl = mn && typeof m1storyMinerFoes === 'function' ? m1storyMinerFoes(C) : [], foes = fl.map(u => u.id), by = (p, q, d) => Math.hypot(p.x - q.x, p.y - q.y) < d;
  const his = !!o && !!mn && ((o.type === 'attack' && foes.indexOf(o.target) >= 0) || (o.type === 'guard' && o.at && o.at.id === mn.id) || (o.type === 'hold' && o.at && (by(o.at, mn, 700) || fl.some(u => by(o.at, u, 400)))));   // (its pirates stand off out of everyone's reach until Pim is there: a click on one is a place beside it)
  if (his || (C.t - D.pimAsk) / 1000 >= M1DEPLOY.pim.wait) { D.pimSent = C.t; D.pimBy = his ? 'player' : 'story'; m1storyPimGo(C); }
}

// ---- 4: the ambush from two sides ----
function m1deployNest(C, D, f) {   // where the boats lie and the rocks round them: off the road ahead of the transport, on the side the battle's seed picks
  const K = M1DEPLOY.raid, R = M1DEPLOY.rocks, dx = f.dest ? f.dest.x - f.x : 1, dy = f.dest ? f.dest.y - f.y : 0, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, sd = ((C.seed | 0) % 2) ? 1 : -1, nx = -uy * sd, ny = ux * sd;
  const o = { x: f.x + ux * K.ahead, y: f.y + uy * K.ahead }, nest = { x: o.x + nx * K.side, y: o.y + ny * K.side }, boats = [];
  for (let k = 0; k < K.lurk; k++) { const a = (k - (K.lurk - 1) / 2) * K.apart; boats.push({ x: nest.x + ux * a, y: nest.y + uy * a }); }
  const rocks = []; for (let i = 0, tries = 0; i < R.n && tries < 400; tries++) {
    const al = campBetween(C, -R.along, R.along), off = campBetween(C, R.band[0], R.band[1]), r = campBetween(C, R.r[0], R.r[1]), p = { x: o.x + ux * al + nx * off, y: o.y + uy * al + ny * off, r: Math.round(r), v: i };
    if (boats.some(b => Math.hypot(b.x - p.x, b.y - p.y) < R.clear + p.r) || rocks.some(q => Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r + 90)) continue;
    rocks.push(p); i++;
  }
  D.nest = { x: nest.x, y: nest.y, ux, uy, nx, ny, boats }; D.rocks = rocks;
}
function m1deployRaid(C, D) {
  const M = C.m1, f = m1deployFreighter(C), K = M1DEPLOY.raid; if (!f || !(M.amb >= 0) || !C.waves[M.amb] || !C.waves[M.amb].started) return;
  const w = C.L.waves[M.amb] || {}, mine = u => { u.wave = M.amb; u.dep = true; u.goal = w.goal || 'convoy:t1'; if (u.faction === 'pirate' || u.boat) u.prey = w.prey || 'any'; };
  if (D.raidAt == null) {   // the ambush has begun: the nest, its boats, and the transport slows
    D.raidAt = C.t; m1deployNest(C, D, f); D.lurk = [];
    if (typeof m1duelRaid === 'function' && m1duelRaid(C, D, f)) { D.fv0 = f.vmax; f.vmax = D.fv0 * K.pace; return; }   // (the duel, src/campduel.js: the rocks are there, the boats, the groups and the runner are not; she slows as she did)
    D.nest.boats.forEach((b, k) => { const u = campSpawn(C, 'tboat', b.x, b.y); if (!u) return; mine(u); u.hp = u.maxHp = Math.round((u.maxHp || u.hp) * K.lurkHp); u.rot = Math.atan2(f.y - u.y, f.x - u.x); u.m1hold = { kind: 'lurk', x: b.x, y: b.y, next: C.t + (K.first + k * K.reload / 2) * 1000 }; D.lurk.push(u.id); });
    D.fv0 = f.vmax; f.vmax = D.fv0 * K.pace; m1deployCue(C, 'depnest');
    if (typeof m1groupsRaid === 'function') m1groupsRaid(C, D, f);   // (src/m1groups.js: twice as many, in three groups, all there from the start; the group from astern below is its group 3)
  }
  const amb = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb && !u.runner);
  if (D.rearAt == null && (C.t - D.raidAt) / 1000 >= K.rearAt && M.hail === 'wait' && amb.length && !(typeof m1groupsOn === 'function' && m1groupsOn(C))) {   // the second group, from astern (with its spotter: rule 5)
    D.rearAt = C.t; const dx = f.x - D.nest.ux * K.astern, dy = f.y - D.nest.uy * K.astern;
    Object.keys(K.rear).forEach(kind => { for (let k = 0; k < K.rear[kind]; k++) { const u = campSpawn(C, kind, dx + campBetween(C, -K.spread, K.spread), dy + campBetween(C, -K.spread, K.spread)); if (u) { mine(u); u.rot = Math.atan2(f.y - u.y, f.x - u.x); } } });
    const s = campSpawn(C, 'skiff', dx - D.nest.ux * 300, dy - D.nest.uy * 300); if (s) { mine(s); s.runner = true; s.m1hold = { kind: 'deprun', st: 'wait' }; D.run = { id: s.id, st: 'wait' }; }
    C.events.push({ type: 'wave', i: M.amb, x: dx, y: dy }); m1deployCue(C, 'deprear');
  }
  if (D.lurkOut == null && D.rearAt != null) {   // the boats do not sit in the nest for ever: alone (the rest of the ambush down for `alone` s), or `stay` s after the group from astern came, they come out at the transport as any boat does
    const rest = amb.filter(u => !(u.m1hold && u.m1hold.kind === 'lurk')).length; if (rest) D.aloneAt = null; else if (D.aloneAt == null) D.aloneAt = C.t;
    if ((D.aloneAt != null && (C.t - D.aloneAt) / 1000 >= K.alone) || (C.t - D.rearAt) / 1000 >= K.stay) { D.lurkOut = C.t; amb.forEach(u => { if (u.m1hold && u.m1hold.kind === 'lurk') u.m1hold = null; }); }
  }
  if (D.fv0 != null && (M.hail !== 'wait' || (!amb.length && (D.rearAt != null || (C.t - D.raidAt) / 1000 >= K.rearAt)))) { if (f.vmax === D.fv0 * K.pace) f.vmax = D.fv0; D.fv0 = null; }   // the ambush is down: she flies on at her own speed (before the hail takes her pace)
}
// ---- 5: the runner ----
function m1deployRun(C, D) {
  const R = D.run, K = M1DEPLOY.run; if (!R || R.st === 'caught' || R.st === 'gone') return; const u = C.by[R.id];
  if (!u || !(u.hp > 0)) { const was = R.st; R.st = u && u.gone ? 'gone' : 'caught'; R.endAt = C.t; if (R.st === 'caught') m1deployCue(C, 'depcaught'); else if (was === 'run') m1deployCue(C, 'depgone'); return; }
  if (R.st === 'wait') { const left = C.ships.filter(x => x.team === 'alien' && x.hp > 0 && x.wave === C.m1.amb && !x.runner && !(x.m1hold && x.m1hold.kind === 'lurk')).length;   // (of the ones that came at the transport: the boats in the nest are not counted)
    if (left <= K.left || (C.t - D.rearAt) / 1000 >= K.at) { R.st = 'run'; R.at = C.t; R.x0 = u.x; R.y0 = u.y; u.m1hold = { kind: 'deprun', st: 'run' }; u.vmax = K.speed; u.accel = Math.max(u.accel || 0, 500); m1deployCue(C, 'deprun'); } }
  else if (Math.hypot(u.x - R.x0, u.y - R.y0) >= K.far || (C.t - R.at) / 1000 >= K.secs) { campPirateGone(C, u); R.st = 'gone'; R.endAt = C.t; m1deployCue(C, 'depgone'); }
}
const m1deployFront = (C, n) => (m1deployOn(C) && C.m1.dep && C.m1.dep.run && C.m1.dep.run.st === 'gone' ? 99 : n);
function m1deployHold(C, u, dt) {
  const h = u.m1hold, D = C.m1.dep, f = m1deployFreighter(C); if (!D || !D.nest || !f) { u.m1hold = null; return false; }
  if (h.kind === 'lurk') {   // a boat of the nest: it keeps its place, nose on the transport, and lobs a torpedo at her every `reload` s
    const face = Math.atan2(f.y - u.y, f.x - u.x); if (!(typeof m1boatsFly === 'function' && m1boatsFly(C, u, h, f, face, dt))) campSeek(u, h.x, h.y, dt, face);   // (src/m1boats.js: it moves when a fighter of his comes for it)
    if (C.t >= h.next && C.m1.hail === 'wait' && Math.abs(Math.atan2(Math.sin(face - u.rot), Math.cos(face - u.rot))) < 0.3 && typeof campTorpedoLaunch === 'function') {
      const n0 = C.torpedoes.length; u.tubes = 1; campTorpedoLaunch(C, u, f); const t = C.torpedoes[n0]; if (t) { t.life = Math.max(t.life, campDist(u, f) / CAMP.torpedo.torp.speed * 1400 + 3000); t.dep = true; t.hp = t.maxHp = Math.round(t.hp * M1DEPLOY.raid.torpHp); t.dmg *= M1DEPLOY.raid.torpDmg; }
      h.next = C.t + M1DEPLOY.raid.reload * 1000; D.torps = (D.torps | 0) + 1;
    }
    return true;
  }
  if (h.kind === 'deprun') {
    if (h.st === 'wait') { const K = M1DEPLOY.run; campSeek(u, f.x - D.nest.ux * K.loiter, f.y - D.nest.uy * K.loiter, dt, Math.atan2(f.y - u.y, f.x - u.x)); return true; }
    const R = D.run, far = M1DEPLOY.run.far * 2, via = R && !R.through && Math.hypot(u.x - D.nest.x, u.y - D.nest.y) > 500 ? D.nest : null; if (R && !via) R.through = true;   // he runs through the nest's rocks and on out the far side
    const tx = via ? via.x : u.x + D.nest.nx * far, ty = via ? via.y : u.y + D.nest.ny * far; campSeek(u, tx, ty, dt, Math.atan2(ty - u.y, tx - u.x)); return true;
  }
  return false;
}
// ---- 6: the rocks hurt the fighter he flies ----
function m1deployRocks(C, D) {
  if (!D.rocks || !C.cockpit || M1DEPLOY.rocks.solid === false) return; // (Troy, 20 Dec 2026: "make it so i can fly over the asteroids": solid false, he flies over them; true: they stop and hurt him as on 18 Dec)
  const h = C.by[C.cockpit.id], K = M1DEPLOY.rocks; if (!h || !(h.hp > 0) || h.docked || h.kind !== 'fighter') return;
  for (const q of D.rocks) { const dx = h.x - q.x, dy = h.y - q.y, d = Math.hypot(dx, dy), need = q.r + (h.r || 12); if (d >= need) continue;
    const nx = d > 0 ? dx / d : 1, ny = d > 0 ? dy / d : 0, vn = (h.vx || 0) * nx + (h.vy || 0) * ny; h.x = q.x + nx * need; h.y = q.y + ny * need;
    if (vn < 0) { h.vx = (h.vx - 2 * vn * nx) * K.bounce; h.vy = (h.vy - 2 * vn * ny) * K.bounce; }
    const auto = !!(C.clickord && C.clickord.hale) || !!(C.fq && C.fq.wrote);   // an order of his own is flying the fighter (a right click with Hale picked, the Q list): its autopilot does not see rocks, so they stop him and cost him the time, not the hull
    if (!auto && (D.rockAt == null || (C.t - D.rockAt) / 1000 >= K.again)) { D.rockAt = C.t; D.rockHits = (D.rockHits | 0) + 1; h.hp = Math.max(1, h.hp - (h.maxHp || h.hp) * K.dmg); if (h.fsh !== undefined) h.fshHitAt = C.t; C.events.push({ type: 'deprock', x: q.x, y: q.y, id: h.id }); }
    break; }
}

// ---- 6b: the teeth at the player's pace (night helper H, 19 Dec 2026; switch CAMP.flags.m1teeth, on; ?m1teeth=0 off) ----
// The numbers above were tuned by the bot at pace 1 with no fight pace. The game's page flies every battle at the pace mode CAMP.pace.start ('normal', 0.72) WITH the fight pace (CAMP.pace.fight 0.5: a small ship
// within 900 px of a foe flies at half its pace and waits twice as long between shots), and its torpedoes fly at the root of the pace, while the cruiser's turrets are not paced at all. So at the player's pace the
// hostiles do about half the harm to the transport in the same time and the turrets do all of theirs: in the page a player who pressed nothing won 12 of 12 (the bot at pace 1: 2 of 12). The fights stay as slow as
// Troy asked for (nothing here touches the pace, a gun or a ship's numbers). What is put back is the RUNNER'S STAKE, and it is one he can SEE (Troy, 19 Dec 2026; it was a hidden x3 on each hit the transport took):
// when the runner got away the mercenaries come WARNED. All nine charge at once (m1deployFront, at any pace), they skip the fight pace (u.keen), and the runner's friends (M1DEPLOY.teeth.more) come in from the side
// he ran to, straight at the transport, as the fight begins. Hale says so (the caption depwarned). Only in a battle made with a pace mode (C.fightOn): the bots and the suites at pace 1 are as they were, to the number.
function m1deployTeethOff() { try { return typeof location === 'object' && !!location && /[?&]m1teeth=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1deployTeethOn = C => !!C && !!C.fightOn && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1teeth === true && !m1deployTeethOff();
function m1deployTeeth(C, D) {
  const M = C.m1, K = M1DEPLOY.teeth; if (!m1deployTeethOn(C) || !D.run || D.run.st !== 'gone' || (M.hail !== 'charge' && M.hail !== 'fight')) return;
  const f = m1deployFreighter(C);
  if (D.warned == null && M.hail === 'fight' && f && D.nest) {   // the fight begins: the runner's friends, from the side he ran to, at the transport
    D.warned = C.t; D.more = 0; const at = { x: f.x + D.nest.nx * K.from, y: f.y + D.nest.ny * K.from }, tough = typeof M1STORY === 'object' && M1STORY.night ? M1STORY.night.tough : 1;
    Object.keys(K.more || {}).forEach(kind => { for (let k = 0; k < K.more[kind]; k++) { const u = campSpawn(C, kind, at.x + campBetween(C, -K.spread, K.spread), at.y + campBetween(C, -K.spread, K.spread)); if (!u) continue;
      u.rot = Math.atan2(f.y - u.y, f.x - u.x); u.hp = u.maxHp = (u.maxHp || u.hp) * tough; u.goal = M1STORY.hail.goal; u.dep = true; u.warned = true; if (u.faction === 'pirate' || u.boat) u.prey = 'any'; (M.fleet || (M.fleet = [])).push(u.id); D.more++; } });
    if (D.more) C.events.push({ type: 'wave', i: -1, x: at.x, y: at.y });   // (the picture glows the edge they come from; no rule reads it)
    m1deployCue(C, 'depwarned');
  }
  if (K.keen) (M.fleet || []).forEach(id => { const u = C.by[id]; if (u && u.hp > 0 && !u.keen) { u.keen = true; u.fp = 1; if (typeof campPaceShip === 'function') campPaceShip(C, u); D.keen = (D.keen | 0) + 1; } });
}
// the runner in words: the goal panel's second line while he runs, and the lost card's tip when the loss followed his getting away ('' otherwise: the card keeps its own tip)
const m1deployGoalLine = C => (m1deployOn(C) && !C.result && C.m1.dep && C.m1.dep.run && C.m1.dep.run.st === 'run' && !m1deployStory(C) && typeof uiText === 'function' ? uiText('camp.dep.goal.run') : '');
const m1deployLoseTip = (C, why) => (m1deployOn(C) && /^convoy/.test(String(why || '')) && C.m1.dep && C.m1.dep.run && C.m1.dep.run.st === 'gone' && typeof uiText === 'function' ? uiText('camp.dep.lose.runner') : '');

// ---- 7: the keys, at the moment each matters ----
const M1DEPLOY_HINTS = {   // id: the chips, [cap (a word of content/text/m1deploy.md camp.dep.cap.*, or the key itself), words (camp.dep.hint.*)]
  form: [['W', 'form']], pim: [['tab', 'pimtab'], ['rclick', 'pimgo']], nest: [['tab', 'pick'], ['rclick', 'one'], ['E', 'all']], heal: [['', 'mend'], ['0', 'dock']],
  cruiser: [['tab', 'cruisertab'], ['rclick', 'cruisergo']], run: [['Shift', 'boost'], ['Space', 'fire']], fleet: [['Q', 'fleet'], ['W', 'form']]
};
const M1DEPLOY_CARD = { card: [['W', 'form'], ['tab', 'pick'], ['rclick', 'one'], ['E', 'all'], ['Q', 'fleet'], ['0', 'dock'], ['', 'mend'], ['rclick', 'cruisergo']] };   // the pause card's list (m1deployKeys); where Q W E fly him (src/campmekeys.js campMeKeysHints) the rows of W, E, Q and 0 are set to the keys that do it now
function m1deployHintWant(C, D) {   // which hint this moment asks for ('' none), and is it used up
  const sec = C.t / 1000, K = M1DEPLOY.hint, H = D.hinted || (D.hinted = {}), S = C.clickord || {}, me = C.cockpit ? C.by[C.cockpit.id] : null, mode = C.fq ? C.fq.mode : '';
  if (mode === 'with') H.form = true; if (D.pimSent != null) H.pim = true; if (D.orders > 0) H.cruiser = true; if ((D.healedMe || 0) >= 2 || (C.fq && C.fq.docked)) H.heal = true;
  if (D.raidAt != null) { if (D.n0 == null) D.n0 = S.n | 0; if ((S.n | 0) > D.n0 + 1) H.nest = true; }
  if (D.run && D.run.st === 'run') return 'run';
  if (D.pimAsk != null && D.pimSent == null) return 'pim';
  if (!H.heal && me && me.hp < (me.maxHp || me.hp) * K.hurt && C.carrier && C.carrier.hp > 0) return 'heal';
  if (!H.cruiser && D.rearAt != null && C.m1.hail === 'wait') return (C.t - D.rearAt) / 1000 < 6 && !H.nest ? 'nest' : 'cruiser';
  if (!H.nest && D.raidAt != null && C.m1.hail === 'wait') return 'nest';
  if (!H.fleet && C.m1.hail === 'fight') return 'fleet';
  if (!H.form && D.raidAt == null && D.pimAsk == null && sec >= K.form[0] && sec <= K.form[1] && (C.convoys || []).some(v => v.started)) return 'form';
  return '';
}
function m1deployHintStep(C, D) {
  const K = M1DEPLOY.hint, want = m1deployStory(C) ? '' : m1deployHintWant(C, D), N = D.hint || null;
  if (N && want === 'heal' && N.id !== 'heal' && N.id !== 'run' && N.id !== 'pim') { D.hint = { id: 'heal', at: C.t }; return; }   // (hurt: the mending is said at once, over a hint that can wait)
  if (N && (N.id !== want || (C.t - N.at) / 1000 >= K.secs)) { if (N.id !== 'pim' && N.id !== 'run') D.hinted[N.id] = true; D.hint = null; D.hintEnd = C.t; return; }   // (the two of a moment come back with their moment: they are not "used up" by time)
  if (!N && want && !D.hinted[want] && (D.hintEnd == null || (C.t - D.hintEnd) / 1000 >= K.gap || want === 'run' || want === 'pim' || want === 'heal')) D.hint = { id: want, at: C.t };
}
function m1deployHint(C) {
  if (C && C.m1 && C.m1.m2) return typeof m2hintsHint === 'function' ? m2hintsHint(C) : null;   // (MISSION 2'S OWN HINTS, with the night's keys: src/m2hints.js, CAMP.flags.m2hints; before it Mission 2 had none)
  if (!m1deployOn(C) || C.result || !C.m1.dep || !C.m1.dep.hint || typeof uiText !== 'function') return null;
  const id = C.m1.dep.hint.id, cap = k => (k === 'tab' || k === 'rclick' ? uiText('camp.dep.cap.' + k) : k);
  return { id, chips: (M1DEPLOY_HINTS[id] || []).map(c => ({ k: cap(c[0]), t: uiText('camp.dep.hint.' + c[1]) })) };
}
function m1deployKeys(C) {
  if (!m1deployOn(C) || typeof uiText !== 'function') return [];
  return M1DEPLOY_CARD.card.map(c => ({ k: c[0] === 'tab' || c[0] === 'rclick' ? uiText('camp.dep.cap.' + c[0]) : c[0], t: uiText('camp.dep.hint.' + c[1]) }));
}

function m1deployStep(C, dt) {
  if (!m1deployOn(C) || C.result) return;
  const D = m1deployState(C);
  if (typeof m1minerHitStep === 'function') m1minerHitStep(C);   // (src/m1minerhit.js: the miner calls out when it is hit)
  m1deployCruiser(C, D, dt);
  m1deployHeal(C, D, dt);
  m1deployPim(C, D);
  if (typeof m1warnStep === 'function') m1warnStep(C, D);   // (src/m1warn.js: a boat of the nest arms, with a flash, before its torpedo)
  if (typeof m1duelRow === 'function') m1duelRow(C);   // (src/campduel.js, CAMP.flags.duel: the ambush is three fighters that duel him, not the wave)
  if (C.m1.hail === 'wait' || D.fv0 != null) m1deployRaid(C, D);
  m1deployRun(C, D);
  if (typeof m1groupsStep === 'function') m1groupsStep(C, D);   // (src/m1groups.js: which group comes next)
  m1deployRocks(C, D);
  m1deployTeeth(C, D);
  m1deployHintStep(C, D);
  if (typeof m1groupSayStep === 'function') m1groupSayStep(C);   // (src/m1groupsay.js: "Group 2 down, 1 left")
}
