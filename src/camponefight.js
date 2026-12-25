// ---------- Campaign: THE ONE-FIGHT FEEL TEST (card space-game-one-fight-feel-test; Troy, 24 Dec 2026: the dogfight itself is not fun enough: not enough feedback, too much noise from many ships, and he cannot tell what he did himself) ----------
// A bare fight in the Flight Lab to tune the ten-second loop on (aim, hit, see it land, get rewarded), before the wingmen and the cruiser are layered back in. Reached by ?lab=1&onefight=1 (a lane link adds &preview=1).
// It flies the game's own fighter (the one the lab takes: Hale's, src/campcockpit.js) against the game's own raiders, with the game's own keys. THE RULES HALF (pure, no Phaser); the picture and the keys are src/camponefightdraw.js.
// NOTHING HERE ACTS OUTSIDE THE TEST: every function asks for C.onefight first, and C.onefight is made only by campOneFightNew in a lab battle whose address says onefight (or a test that sets CAMPOF.force). So with the
// address without it, every battle, bot and suite is as it was, whatever the switches below say.
//   THREE SWITCHES (CAMP.flags, the N panel's group "One fight test", and the keys Y I O of the scene half):
//     bare (both off)   Hale alone against CAMPOF.n raiders; when they are dead, CAMPOF.n more after CAMPOF.beat ms; never more than CAMPOF.cap hostile fighters alive. The cruiser is parked CAMPOF.far px away and no raider goes for it.
//     ofwing            Noor and Pim fly with him (the wing's own AI, guarding his fighter). With ofyours on they do NOT deliver the killing blow to the ship he is aiming at or last hit: it is left at CAMPOF.wing.floor of its hull, and a line says so.
//     ofcruiser         his cruiser is beside the fight as home base: her turrets reach only CAMPOF.home.reachK of their range (campReach asks campOneFightReach), so near her is a safe zone.
//   THE FEEDBACK SWITCHES (each its own flag, so he can A/B them): ofgun (each of his hits takes at least 1 part in CAMPOF.gun.hits of a raider's hull: the loop is seconds, not half a minute), ofhit (a hit shoves the raider and holds its gun a moment; the flash and the pitch are the scene half's), ofdamage (smoke and fire: scene half),
//     ofkill (freeze, pop, kick: scene half), ofrun (a raider under CAMPOF.run.below of its hull breaks off and runs for CAMPOF.run.ms, once), oftell (a raider's gun waits CAMPOF.tell.ms after its nose comes onto him, so the
//     glint of src/campjuicetell.js is always seen before the shot), ofcam (the tighter view: scene half).
//   campOneFightAddr(search)        does the address ask for it (onefight, =1, on, true, yes; with the lab's own ?lab)
//   campOneFightNew(C)              called by campNew for a lab battle: makes C.onefight when the address asks
//   campOneFightTick(C, dt)         once a tick, before the ships fly: the switches are applied, the raiders come, the cap holds, the raiders pick a fighter, the tell's hold
//   campOneFightHurt(C, u, dmg, by) called by campHurt just before the hull takes the hit: the wingmen leave his kill, his own fighter is not lost, the hit's shove; returns the damage
//   campOneFightReach(C)            times the turrets' reach (1 outside the test or with the cruiser switch off)
//   campOneFightRun(C, u, dt)       called by campAlienAI first: true while this raider runs (it was flown here)
//   ROUND 2 (Troy flew it, 24 Dec 2026: bare is fun, help made it less so): ofcover (the wingmen fight only a raider that is on him, hit it lightly and it breaks away: they never kill), ofself (the cruiser's turrets answer only a raider that hit her, weakly),
//     the wave is CAMPOF.help.n and the cap CAMPOF.help.cap while the wingmen are on, ofzv (the Z volley's pulses refill from the first second: the store is kept in ore)
//   campOneFightStatus(C)           what the strip shows: { on, kills, mine, s, wave, alive, wing, cruiser, downs }
const CAMPOF = {
  force: null,                               // a test's way in: true makes every lab battle a one-fight test, false none, null asks the address
  memo: { s: null, v: false },
  kind: 'raider', n: 3, cap: 4,              // the raiders of a wave; the most hostile fighters alive at once
  help: { n: 5, cap: 6 },                    // MORE ENEMIES WHEN HE HAS HELP (round 2; Troy, 24 Dec 2026): with the wingmen on, the wave and the cap
  cover: { range: 650, cone: 0.5, stick: 1200, hitK: 0.5, keep: 0.1, off: 3500, sayGap: 6000 }, // THE WINGMEN COVER HIM (ofcover): a raider within this many px with its nose within this of him is ON HIM, and stays so this many ms; a wingman's hit takes this share of one of HIS hits (a sixteenth of the hull), never under this share of the hull; the raider it hit breaks away for this long; ms between two "tail's clear" lines
  self: { ms: 4000, dmgK: 0.25 },            // THE CRUISER ONLY DEFENDS ITSELF (ofself): her turrets pick only a raider that hit HER in the last this many ms, at this share of their damage
  zv: { ore: 50 },                           // THE Z VOLLEY FROM THE START (ofzv): the store is kept at this much ore at least, so the pulses' trickle (CAMP.cockpit.zvOre a pulse; the lab starts with 0 ore) never runs dry
  first: 1200, beat: 2500,                   // ms before the first wave (after he has the stick), and between the last kill of a wave and the next
  dist: 900, fan: 0.35,                      // px ahead of his nose a wave comes in at, and the angle between two of its ships
  far: 60000,                                // px: where the cruiser waits while her switch is off (nothing of the fight reaches her)
  home: { reachK: 0.5, behind: 700 },        // THE CRUISER SWITCH: times her turrets' reach (500 px: 250 here); px behind his tail she is put when the switch goes on
  wing: { floor: 0.2, keep: 0.35, sayGap: 6000, beside: 90 }, // THE WINGMEN: the share of its hull a raider he owns is left at; the share of his own hull a wingman never goes under while the cruiser is away (there is nowhere to be mended); ms between two "he's yours" lines; px beside him they appear
  gun: { hits: 8 },                          // HIS GUN BITES: each of his hits takes at least one part in this many of a raider's hull (the game's own gun with the aim help takes 0.71 of 37.5: 53 hits, 15 to 35 s a raider for a pilot who never misses)
  hit: { push: 45, stun: 140, every: 600 },  // HIS HIT: px/s the raider is shoved along the shot, ms its gun is held, and at most one hold in this many ms (so steady fire does not silence it)
  run: { below: 0.3, ms: 4000, sayGap: 8000 }, // THE RUN: under this share of its hull a raider breaks off, once, for this long, then comes back; ms between two "he's running" lines
  tell: { ms: 300 },                         // THE TELL: ms the gun waits after the nose comes onto him
  cam: { zoom: 1.2 }                         // THE TIGHT VIEW (the flight starts at 0.8): read by the scene half
};
function campOneFightAddr(search) {
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CAMPOF.memo;
    if (own && M.s === s) return M.v; // (the page's own address is read again only when it changed)
    const v = s.replace(/^[?#]/, '').split('&').some(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(), val = eq < 0 ? '' : decodeURIComponent(p.slice(eq + 1)).trim().toLowerCase(); return k === 'onefight' && ['', '1', 'on', 'true', 'yes'].indexOf(val) >= 0; });
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return false; }
}
const campOneFightFlag = id => typeof campFlag === 'function' && campFlag(id);
function campOneFightNew(C) {
  if (!C || !C.lab) return null;
  if (!(CAMPOF.force === null ? campOneFightAddr() : CAMPOF.force === true)) return null;
  C.onefight = { t0: -1, wave: 0, nextAt: -1, wing: null, cruiser: null, last: '', saidAt: -1e9, said: {}, downs: 0, kills0: C.kills | 0, mine0: C.ownKills | 0 };
  return C.onefight;
}
const campOneFightMe = C => (C && C.cockpit && C.by ? C.by[C.cockpit.id] : null);
const campOneFightFoes = C => C.ships.filter(u => u.team === 'alien' && u.hp > 0);
const campOneFightMates = (C, me) => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me && !u.cockpit);
function campOneFightDrop(C, list) { // ships taken out of the battle with no kill counted (the lab's own way: src/camplab.js campLabClear)
  if (!list.length) return 0; const gone = new Set(list.map(u => u.id));
  C.ships = C.ships.filter(u => !gone.has(u.id)); gone.forEach(id => { delete C.by[id]; if (C.tgt === id) C.tgt = ''; }); C.flights = null;
  return list.length;
}
function campOneFightWing(C, me, on) { // the wingmen switch: Noor and Pim beside him, guarding his fighter; or gone
  const O = C.onefight; O.wing = on;
  campOneFightDrop(C, campOneFightMates(C, me)); // (a fresh pair each time: whole, beside him)
  C.launchQ.length = 0; C.bay.fighters = 0; if (C.repairs) C.repairs = C.repairs.filter(r => r.kind !== 'fighter' || r.pod);
  if (!on) return 0;
  const W = CAMPOF.wing, cs = Math.cos(me.rot), sn = Math.sin(me.rot); let made = 0;
  [-1, 1].forEach(side => {
    const u = campSpawn(C, 'fighter', me.x - cs * W.beside - sn * side * W.beside, me.y - sn * W.beside + cs * side * W.beside); if (!u) return;
    u.rot = me.rot; u.vx = me.vx || 0; u.vy = me.vy || 0; u.order = { type: 'guard', at: { kind: 'ship', id: me.id } }; made++;
  });
  return made;
}
function campOneFightCruiser(C, me, on) { // the cruiser switch: beside the fight, still; or parked far off
  const O = C.onefight, c = C.carrier; O.cruiser = on; if (!c) return;
  const d = on ? CAMPOF.home.behind : CAMPOF.far, a = me.rot + Math.PI;
  c.x = me.x + Math.cos(a) * d; c.y = me.y + Math.sin(a) * d; c.vx = 0; c.vy = 0; C.nav = null;
  if (typeof campTurretPlace === 'function' && C.turrets) campTurretPlace(C);
}
const campOneFightCap = C => (C && C.onefight && C.onefight.wing ? CAMPOF.help.cap : CAMPOF.cap);
function campOneFightWave(C, me) { // the next raiders, ahead of his nose; never past the cap
  const K = CAMPOF, room = campOneFightCap(C) - campOneFightFoes(C).length, n = Math.min(C.onefight.wing ? K.help.n : K.n, room); let made = 0;
  for (let i = 0; i < n; i++) {
    const a = me.rot + (i - (n - 1) / 2) * K.fan, u = campSpawn(C, K.kind, me.x + Math.cos(a) * K.dist, me.y + Math.sin(a) * K.dist); if (!u) continue;
    u.lab = true; u.of = true; u.rot = a + Math.PI; u.goal = 'carrier'; made++;
  }
  if (made) C.onefight.wave++;
  return made;
}
function campOneFightTick(C, dt) {
  const O = C && C.onefight; if (!O) return;
  const me = campOneFightMe(C); if (!me || !(me.hp > 0)) return; // (the lab takes the stick a moment after it opens; until then nothing is set up)
  if (O.t0 < 0) { O.t0 = C.t; O.nextAt = C.t + CAMPOF.first; }
  const wing = campOneFightFlag('ofwing'), cru = campOneFightFlag('ofcruiser');
  if (O.cruiser !== cru) campOneFightCruiser(C, me, cru);
  if (O.wing !== wing) campOneFightWing(C, me, wing);
  if (!cru && C.carrier) { if (campDist(C.carrier, me) < CAMPOF.far / 2) campOneFightCruiser(C, me, false); C.carrier.vx = 0; C.carrier.vy = 0; C.nav = null; } // parked: she stays where she was put (and is put back if the lab's reset brought her to the field)
  let foes = campOneFightFoes(C);
  if (campOneFightFlag('ofzv') && (C.ore || 0) < CAMPOF.zv.ore) C.ore = CAMPOF.zv.ore; // the Z volley's pulses refill from the first second
  const cap = campOneFightCap(C); if (foes.length > cap) { campOneFightDrop(C, foes.slice(cap)); foes = campOneFightFoes(C); } // THE CAP: more were made by hand (the lab's V): the newest go, no kill counted
  if (!foes.length) { if (O.nextAt < 0) O.nextAt = C.t + CAMPOF.beat; else if (C.t >= O.nextAt) { campOneFightWave(C, me); O.nextAt = -1; foes = campOneFightFoes(C); } }
  const mine = [me].concat(wing ? campOneFightMates(C, me) : []), T = CAMPOF.tell, tell = campOneFightFlag('oftell');
  foes.forEach(u => {
    const h = u.hitBy && u.distractedUntil > C.t ? C.by[u.hitBy] : null;
    if (!(h && h.hp > 0)) { const near = campNearest(mine, u); if (near) { u.hitBy = near.id; u.distractedUntil = C.t + 400; } } // a raider of the test fights a fighter, the nearest one unless one just hit it: never the cruiser (she is the safe zone, not the goal)
    if (u.def && campDist(u, me) < CAMPOF.cover.range && Math.abs(campWrap(Math.atan2(me.y - u.y, me.x - u.x) - u.rot)) < CAMPOF.cover.cone) u.ofOnHim = C.t + CAMPOF.cover.stick; // it is ON HIM: near, its nose on him (the wingmen's cover reads it)
    if (!tell || !u.def || typeof u.nextShot !== 'number') { u.ofOn = null; return; }
    const dx = me.x - u.x, dy = me.y - u.y, on = Math.hypot(dx, dy) < u.def.range && Math.abs(campWrap(Math.atan2(dy, dx) - u.rot)) < (u.def.aim || 0.14);
    if (!on) u.ofOn = null; else if (u.ofOn == null) { u.ofOn = C.t; if (u.nextShot < C.t + T.ms) u.nextShot = C.t + T.ms; } // THE TELL: the nose has just come onto him: the gun waits, and the glint swells over that wait
  });
}
function campOneFightOwned(C, u) { // is this the raider he is on: the one his guns track or he has picked, or the last one he hit
  const O = C.onefight, S = C.cockpit; if (!S) return false;
  return u.id === O.last || (S.aim && S.aim.id === u.id) || C.tgt === u.id;
}
function campOneFightHurt(C, u, dmg, byId) {
  const O = C && C.onefight; if (!O) return dmg;
  const S = C.cockpit, sh = byId && C.by ? C.by[byId] : null, K = CAMPOF;
  if (u === C.carrier && sh && sh.team === 'alien') sh.ofCarAt = C.t; // a raider that hit the cruiser (her shield took it or not): she may answer it (campOneFightTurretFoes)
  if (!(dmg > 0)) return dmg;
  if (S && u.id === S.id) { // HIS OWN FIGHTER IS NOT LOST in the test: the hit that would kill him mends him whole, and is counted
    if (u.hp - dmg <= 0) { O.downs++; u.hp = u.maxHp || u.hp; C.events.push({ type: 'ofsay', key: 'camp.of.down' }); return 0; }
    return dmg;
  }
  if (u.team === 'earth' && u.kind === 'fighter' && !O.cruiser) { const keep = (u.maxHp || u.hp) * K.wing.keep; return u.hp <= keep ? 0 : Math.min(dmg, u.hp - keep); } // a wingman with no cruiser to be mended at stays in the fight
  if (u.team !== 'alien') return dmg;
  if (sh && sh === C.carrier && campOneFightFlag('ofself')) return dmg * K.self.dmgK; // her turrets, defending herself: weak
  if (sh && sh.team === 'earth' && sh.kind === 'fighter' && !(S && byId === S.id) && campOneFightFlag('ofcover')) { // A WINGMAN COVERING HIM: the hit is small, never kills, and the raider breaks away
    const V = K.cover, keep = Math.max(1, (u.maxHp || u.hp) * V.keep), cut = u.hp <= keep ? 0 : Math.min(dmg, (u.maxHp || u.hp) / K.gun.hits * V.hitK, u.hp - keep);
    if (campOneFightOnHim(C, u)) { u.ofOff = { until: C.t + V.off }; u.ofOnHim = 0; if (C.t - (O.clearAt == null ? -1e9 : O.clearAt) >= V.sayGap) { O.clearAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.clear', id: u.id, by: sh.id }); } }
    return cut;
  }
  if (S && byId === S.id) { // his own shot
    O.last = u.id;
    if (campOneFightFlag('ofhit') && sh && !(C.t - (u.ofStunAt == null ? -1e9 : u.ofStunAt) < K.hit.every)) {
      const dx = u.x - sh.x, dy = u.y - sh.y, d = Math.hypot(dx, dy) || 1; u.vx = (u.vx || 0) + dx / d * K.hit.push; u.vy = (u.vy || 0) + dy / d * K.hit.push; // the shove, along the shot
      u.ofStunAt = C.t; if (typeof u.nextShot === 'number' && u.nextShot < C.t + K.hit.stun) u.nextShot = C.t + K.hit.stun; // and its gun is held a moment
    }
    return campOneFightFlag('ofgun') && u.of ? Math.max(dmg, (u.maxHp || u.hp) / K.gun.hits) : dmg;
  }
  if (sh && sh.team === 'earth' && sh.kind === 'fighter' && campOneFightFlag('ofyours') && campOneFightOwned(C, u)) { // A WINGMAN'S SHOT ON HIS RAIDER: it harries, it does not finish
    const floor = Math.max(1, (u.maxHp || u.hp) * K.wing.floor), left = u.hp - floor, cut = left <= 0 ? 0 : Math.min(dmg, left);
    if (cut < dmg && !O.said[u.id] && C.t - O.saidAt >= K.wing.sayGap) { O.said[u.id] = true; O.saidAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.yours', id: u.id, by: sh.id }); }
    return cut;
  }
  return dmg;
}
const campOneFightOnHim = (C, u) => !!(u && u.hp > 0 && u.ofOnHim > C.t && !(u.ofOff && C.t < u.ofOff.until));
function campOneFightWingFoe(C, u, foe) { // called by campWingAI once it has picked a foe: with the cover on, a wingman fights only a raider that is on him (the nearest to this wingman), and none otherwise
  if (!C || !C.onefight || !campOneFightFlag('ofcover') || u.cockpit) return foe;
  return campNearest(campOneFightFoes(C).filter(a => campOneFightOnHim(C, a)), u) || null;
}
function campOneFightTurretFoes(C, list) { // called by campTurrets: with the switch on, only the raiders that hit the cruiser a moment ago
  if (!C || !C.onefight || !campOneFightFlag('ofself')) return list;
  return list.filter(u => u.ofCarAt != null && C.t - u.ofCarAt < CAMPOF.self.ms);
}
const campOneFightReach = C => (C && C.onefight && campOneFightFlag('ofcruiser') ? CAMPOF.home.reachK : 1);
function campOneFightRun(C, u, dt) {
  const O = C && C.onefight; if (!O) return false;
  const me = campOneFightMe(C); if (!me) return false;
  if (u.ofOff && C.t < u.ofOff.until) { const a = Math.atan2(u.y - me.y, u.x - me.x); campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); return true; } // chased off his tail by a wingman: it breaks away, no shot
  if (!u.of || !campOneFightFlag('ofrun')) return false;
  if (!u.ofRun) { if (!(u.hp < (u.maxHp || u.hp) * CAMPOF.run.below)) return false; u.ofRun = { until: C.t + CAMPOF.run.ms }; if (C.t - (O.runSaidAt == null ? -1e9 : O.runSaidAt) >= CAMPOF.run.sayGap) { O.runSaidAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.run', id: u.id }); } }
  if (C.t >= u.ofRun.until) return false; // it has run: it comes back and fights on as it was
  const a = Math.atan2(u.y - me.y, u.x - me.x); campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); // straight away from him, nose first, no shot
  return true;
}
const campOneFightRunning = (C, u) => !!(C && C.onefight && u && u.ofRun && C.t < u.ofRun.until);
function campOneFightStatus(C) {
  const O = C && C.onefight; if (!O) return { on: false };
  return { on: true, kills: (C.kills | 0) - O.kills0, mine: (C.ownKills | 0) - O.mine0, s: O.t0 < 0 ? 0 : Math.floor((C.t - O.t0) / 1000), wave: O.wave, alive: campOneFightFoes(C).length, wing: !!O.wing, cruiser: !!O.cruiser, downs: O.downs };
}
