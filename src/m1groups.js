// ---------- MISSION 1: TWICE AS MANY ENEMIES, IN THREE GROUPS, ALL THERE FROM THE START OF THE FIGHT (Troy, 19 Dec 2026, night change 12; tuned by change 13). PRIVATE: PLAY LANE ONLY, like the story (src/m1story.js) ----------
// Troy: "the battle isnt long enough.. needs to have more enemies". His answers: twice as many, all present from the start, placed as three groups at different spots (not one blob, not waves). They reach him
// one after another, so he picks which group to hit and where to send Pim and Noor. Aim: Mission 1 about twice as long.
// Mission 1 has two fights the player fights (the miner's two pirates are Pim's errand, kept as they are: Troy, 12 Dec 2026, "the miner one.. keep"). Each now has twice its ships, standing in three groups that
// are all on the field the moment the fight begins; group 1 comes at once, and each next group comes when the one before is nearly down (or after a while), or at once when it is shot at or he flies up to it.
//   THE AMBUSH (12 ships before: the row's six, two boats in the nest, three from astern and the spotter; 24 now)
//     group 1  ahead on the road: the row's four skiffs and two torpedo boats, and two skiffs more, in their wedge. It charges at once.
//     group 2  the nest in the rocks: four torpedo boats (two before; each lobs less than half as often, so the rain on the transport is a little less) and four skiffs that stand behind them.
//     group 3  astern, off the other side: seven skiffs and the spotter. When it comes, Vance says so, and the spotter's clock starts (the runner of src/m1deploy.js, as before).
//     No ship comes out of the dark any more: the group "from astern" of src/m1deploy.js is group 3, there from the start.
//   THE MERCENARIES (nine before; 18 now)
//     group 1  the front of the wedge, the leader and five: it charges when the talking ends.
//     group 2  six on the flank, standing off the transport's side all through the hail.
//     group 3  the back of the wedge, six (three more stand in it during the hail): it holds where it stood.
//     When the runner got away they come WARNED (src/m1deploy.js): keen, with his four friends, as before (M1GROUPS.merc.warnedBoth would also send groups 1 and 2 together: off).
//     The story's clock waits for them: the cost (the torpedo only Blake can stop) comes when the last of them is down, M1GROUPS.merc.costAt s into the fight at the latest (it was 80).
// A group that waits holds its place, noses on the transport, and does not shoot; the cruiser's guns, the escorts and the pilots that fly themselves leave it alone (u.sfQuiet). It is on the lists and on
// the map, and the player can shoot it or send a pilot at it: hit one of it, or fly the fighter within `near` px of it, and the whole group comes. A stray shot does not bring it.
// THE NUMBERS (night change 13, the bots of tools/m1deploy-bot.mjs measured by tools/m1measure.mjs, seeds 1 to 12, the page's configuration, with the start ore at 600):
//   before (8c2f762e)   good player 12 of 12, the ambush 69 s, the mercenaries 59 s, the mission 424 s;  middling 5 of 12;  pressing nothing 2 of 12
//   now                 good player 12 of 12, the ambush 81 s, the mercenaries 97 s, the mission 473 s;  middling 4 of 12 (his wins: 91 s and 115 s);  pressing nothing 0 of 12
//   The fighting is about 1.4 times as long for the good player (178 s against 128), not twice: see docs/night/2026-12-19-b.md for what was tried.
// More hull than this made the fight longer by seconds and lost it for the good player (9 of 12 with the ambush's skiffs at 2.6 times, 5 of 12 at 3.2; the middling player 0 of 12 with the mercenaries at 1.8 times): the cruiser's guns do most of the killing, so the length comes from the
// groups coming one after another with a breath between them, not from hull.
// Only in the battle the game's page makes (the story's Mission 1 with the deploying on, flown at a pace mode: C.fightOn), as the teeth of src/m1deploy.js: the bots and the suites at pace 1 are as they were.
// Switch: CAMP.flags.m1groups (ON; set here, so the sim's table is not touched), ?m1groups=0 in the address. Off: both fights are as they were, to the number. Pure (no Phaser).
//   m1groupsOn(C)            is it on for this battle                       m1groupsApply(C)        at campNew: the numbers this file changes in the story's tables, or the tables' own
//   m1groupsRaid(C, D, f)    the ambush has begun: the three groups         m1groupsStep(C, D)      each tick (from m1deployStep): who comes next; the mercenaries' extra ships at the hail
//   m1groupsHold(C, u, dt)   the flying of a ship that waits (u.m1hold.kind 'grp'), from m1storyHold
//   m1groupsMercs(C, L)      the mercenaries' three groups in the fight (from m1longStep, in place of its two parts): true when this file has them
//   m1groupsList(C)          for the counter and the tests: [{ fight: 'amb' | 'merc', n: 1..3, ids, alive, came (ms, or null while it waits) }]
const M1GROUPS = {
  amb: {
    lurk: 4, reload: 16,                       // boats in the nest, and s between one boat's torpedoes (two boats every 6 s before: four every 16 s is a quarter less rain, for a fight that lasts longer)
    g1: { skiff: 2 }, g1at: [430, -140], g1k: 0.6,   // group 1: the ships that join the row's six; where the group stands when the fight begins (px up the road, px toward the nest's side) and how tight (a share of the spread they came with)
    guards: { skiff: 4 }, guardAt: [-550, -100], apart: 150,   // group 2's skiffs: px along the road and px off it FROM THE NEST (astern of it, 340 px from the nearest boat: a run at a boat does not wake them, a run past the nest's tail does); px between the four boats (so the line of them fits the screen)
    g3: { skiff: 7 }, g3at: [-330, -800],      // group 3 (and the spotter behind it): px up the road, px toward the nest's side (the far side)
    spread: 120, left: 0, breath: 20, after: [90, 90], near: 300, hp: 2   // px a group stands about its point; the next group comes when this few of the one before have been left for `breath` s, or `after` s after it came at the latest (group 3, then group 2's skiffs); px from the flown fighter at which a waiting group comes; the hull of every skiff of the ambush, against a skiff's (the boats keep theirs)
  },
  merc: {
    wedge: ['skiff', 'cutter', 'skiff'],       // three more in the back of the wedge
    flank: ['cutter', 'skiff', 'skiff', 'cutter', 'skiff', 'skiff'], flankAt: [260, 820],   // the six on the flank: px up the road from the transport, px toward the side the nest was on
    front: 6, left: 0, breath: 12, after: [100, 100], near: 420, spread: 110, warnedBoth: false,   // (warnedBoth: when the runner got away groups 1 and 2 charge together; off since the tuning of change 13: eighteen keen ships and his four friends were already the price)
    tough: 1.5,                                // the hull of every mercenary, against the story's own (M1STORY.night.tough)
    costAt: 170, capT: 330                     // s into the fight: the cost at the latest (80 before), and the story's own way out (150 before)
  },
  own: null
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1groups === undefined) CAMP.flags.m1groups = true;
function m1groupsAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1groups=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1groupsOn = C => !!C && !!C.fightOn && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1groups === true && !m1groupsAddrOff() && typeof m1deployOn === 'function' && m1deployOn(C);
function m1groupsApply(C) {
  if (typeof M1DEPLOY !== 'object' || typeof M1STORY !== 'object' || typeof M1LONG !== 'object') return false;
  const K = M1GROUPS, on = m1groupsOn(C);
  if (!K.own) K.own = { lurk: M1DEPLOY.raid.lurk, reload: M1DEPLOY.raid.reload, costAt: M1LONG.mercs.costAt, capT: M1STORY.night.capT, tough: M1STORY.night.tough };
  M1DEPLOY.raid.lurk = on ? K.amb.lurk : K.own.lurk; M1DEPLOY.raid.reload = on ? K.amb.reload : K.own.reload;
  M1LONG.mercs.costAt = on ? K.merc.costAt : K.own.costAt; M1STORY.night.capT = on ? K.merc.capT : K.own.capT; M1STORY.night.tough = on ? K.own.tough * K.merc.tough : K.own.tough;
  return on;
}
const m1groupsState = C => C.m1.grp || (C.m1.grp = { amb: null, merc: null, ax: null });
const m1groupsAlive = (C, ids) => ids.map(id => C.by[id]).filter(u => u && u.hp > 0);
function m1groupsAxes(C, D, f) {   // the road's direction and the nest's side: the nest's own when there was one, else from the transport's nose
  if (D && D.nest) return { ux: D.nest.ux, uy: D.nest.uy, nx: D.nest.nx, ny: D.nest.ny };
  const g = f.rot || 0, sd = ((C.seed | 0) % 2) ? 1 : -1; return { ux: Math.cos(g), uy: Math.sin(g), nx: -Math.sin(g) * sd, ny: Math.cos(g) * sd };
}
// the one before is nearly down: true once it has been so for `breath` s (B.low[i] keeps since when)
function m1groupsDue(C, B, i, low, breath) { if (!B.low) B.low = {}; if (!low) { B.low[i] = null; return false; } if (B.low[i] == null) B.low[i] = C.t; return (C.t - B.low[i]) / 1000 >= (breath || 0); }
const m1groupsAt = (f, A, a, s) => ({ x: f.x + A.ux * a + A.nx * s, y: f.y + A.uy * a + A.ny * s });
function m1groupsHoldSet(C, u, g, p, rel) { u.m1hold = { kind: 'grp', g, x: p.x, y: p.y, rel: rel || null, t0: C.t }; u.vx = 0; u.vy = 0; u.sfQuiet = true; }   // (sfQuiet: the cruiser's guns, the escorts and the pilots that fly themselves leave a waiting ship alone; the player's own shots and orders do not)
const m1groupsFree = u => { u.m1hold = null; u.sfQuiet = false; u.farContact = false; u.untargetable = false; };
function m1groupsHold(C, u, dt) {
  const h = u.m1hold, f = C.by['freighter-t1'], G = C.m1 && C.m1.grp; if (!G || !f) { u.m1hold = null; return false; }
  let x = h.x, y = h.y; if (h.rel && G.ax) { const p = m1groupsAt(f, G.ax, h.rel[0], h.rel[1]); x = p.x; y = p.y; }   // (the mercenaries' flank keeps its place beside the moving transport)
  if (typeof campPressPass === 'function' && campPressPass(C, u, x, y, dt)) return true;   // (THE PIRATES PRESS HIM, src/camppress.js, CAMP.flags.press: with the fighter he flies near and away from her guns a waiting ship flies a pass at him; the group still waits its turn)
  if (typeof campRestlessHold === 'function' && campRestlessHold(C, u, x, y, dt, h.t0)) return true;   // (THE PIRATES NEVER LOOK PARKED, src/camprestless.js, CAMP.flags.restless: it flies a slow loop about its place while it waits; off: the one point, as before)
  campSeek(u, x, y, dt, Math.atan2(f.y - u.y, f.x - u.x)); return true;
}
// is a waiting group woken: the fighter he flies has hit one of it or is close to one of it, or a pilot he sent at one of it has hit it (a stray shot of anyone else's does not bring it)
function m1groupsWoken(C, list, near) {
  const me = C.cockpit ? C.by[C.cockpit.id] : null, ids = list.map(u => u.id);
  return list.some(u => { const t0 = u.m1hold && u.m1hold.t0, by = t0 != null && u.hurtAt !== undefined && u.hurtAt > t0 && u.hitBy ? C.by[u.hitBy] : null;
    if (by && ((me && by.id === me.id) || (by.kind === 'fighter' && by.order && by.order.type === 'attack' && ids.indexOf(by.order.target) >= 0))) return true;
    return !!(me && me.hp > 0 && !me.docked && !(typeof campPressIs === 'function' && campPressIs(C, u)) && campDist(u, me) < near); });   // (a ship on a pass at him, src/camppress.js, came to him: that does not bring its group)
}

// ---- the ambush ----
function m1groupsRaid(C, D, f) {
  if (!m1groupsOn(C) || !D || !D.nest) return false;
  const M = C.m1, K = M1GROUPS.amb, G = m1groupsState(C), A = G.ax = m1groupsAxes(C, D, f), w = C.L.waves[M.amb] || {};
  const mine = u => { u.wave = M.amb; u.dep = true; u.grp = true; u.goal = w.goal || 'convoy:t1'; if (u.faction === 'pirate' || u.boat) u.prey = w.prey || 'any'; u.rot = Math.atan2(f.y - u.y, f.x - u.x); if (K.hp !== 1 && !u.boat) u.hp = u.maxHp = (u.maxHp || u.hp) * K.hp; };
  const add = (ships, p, each) => { const out = []; Object.keys(ships).forEach(kind => { for (let k = 0; k < ships[kind]; k++) { const u = campSpawn(C, kind, p.x + campBetween(C, -K.spread, K.spread), p.y + campBetween(C, -K.spread, K.spread)); if (!u) continue; mine(u); if (each) each(u); out.push(u); } }); return out; };
  // group 1: the row's six, moved to their place ahead on the road and drawn together, and the ships that join their wedge
  const row = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb && !(u.m1hold && u.m1hold.kind === 'lurk'));
  const p1 = m1groupsAt(f, A, K.g1at[0], K.g1at[1]), cx = row.reduce((s, u) => s + u.x, 0) / (row.length || 1), cy = row.reduce((s, u) => s + u.y, 0) / (row.length || 1);
  row.forEach(u => { u.x = p1.x + (u.x - cx) * K.g1k; u.y = p1.y + (u.y - cy) * K.g1k; u.rot = Math.atan2(f.y - u.y, f.x - u.x); u.grp = true; if (K.hp !== 1 && !u.boat) u.hp = u.maxHp = (u.maxHp || u.hp) * K.hp; });
  const form = row.map(u => u.m1hold).find(h => h && h.kind === 'form'); let slot = row.length;
  const g1 = row.concat(add(K.g1, p1, u => { if (form) { u.m1hold = Object.assign({}, form, { slot: slot++, v0: u.vmax }); } }));
  // group 2: the boats of the nest (src/m1deploy.js made them) and the skiffs that guard them
  const boats = (D.lurk || []).map(id => C.by[id]).filter(Boolean); boats.forEach((u, k) => { u.grp = true; const a = (k - (boats.length - 1) / 2) * K.apart, p = { x: D.nest.x + A.ux * a, y: D.nest.y + A.uy * a }; u.x = p.x; u.y = p.y; if (u.m1hold) { u.m1hold.x = p.x; u.m1hold.y = p.y; } if (D.nest.boats[k]) D.nest.boats[k] = p; });   // (the four in a shorter line)
  const pg = { x: D.nest.x + A.ux * K.guardAt[0] + A.nx * K.guardAt[1], y: D.nest.y + A.uy * K.guardAt[0] + A.ny * K.guardAt[1] }, guards = add(K.guards, pg);
  guards.forEach(u => m1groupsHoldSet(C, u, 2, { x: u.x, y: u.y }));
  // group 3: astern, off the far side, with the spotter behind it
  const p3 = m1groupsAt(f, A, K.g3at[0], K.g3at[1]), g3 = add(K.g3, p3); g3.forEach(u => m1groupsHoldSet(C, u, 3, { x: u.x, y: u.y }));
  const pr = m1groupsAt(f, A, K.g3at[0] - 150, K.g3at[1] - 60), s = campSpawn(C, 'skiff', pr.x, pr.y);
  if (s) { mine(s); s.runner = true; m1groupsHoldSet(C, s, 3, pr); D.run = { id: s.id, st: 'wait' }; g3.push(s); }
  G.amb = { ids: [g1.map(u => u.id), boats.concat(guards).map(u => u.id), g3.map(u => u.id)], came: [C.t, null, null], guards: guards.map(u => u.id), n0: g1.length + boats.length + guards.length + g3.length };
  return true;
}
function m1groupsAmbStep(C, D) {
  const G = C.m1.grp, B = G && G.amb, K = M1GROUPS.amb; if (!B || C.m1.hail !== 'wait') return;
  const f = C.by['freighter-t1'], waiting = ids => m1groupsAlive(C, ids).filter(u => u.m1hold && u.m1hold.kind === 'grp'), since = i => (C.t - B.came[i]) / 1000;
  if (B.came[2] == null) {   // group 3 comes: group 1 is nearly down, or it has been a while, or it was woken
    const w3 = waiting(B.ids[2]);
    if (!w3.length || m1groupsDue(C, B, 3, m1groupsAlive(C, B.ids[0]).length <= K.left, K.breath) || since(0) >= K.after[0] || m1groupsWoken(C, w3, K.near)) {
      B.came[2] = C.t; D.rearAt = C.t;
      w3.forEach(u => { m1groupsFree(u); if (u.runner) u.m1hold = { kind: 'deprun', st: 'wait' }; });
      if (w3.length && f) { C.events.push({ type: 'wave', i: C.m1.amb, x: w3[0].x, y: w3[0].y }); if (typeof m1deployCue === 'function') m1deployCue(C, 'deprear'); }
    }
  }
  if (B.came[1] == null) {   // group 2's skiffs come: group 3 has come and is nearly down, or it has been a while since it came, or they were woken
    const w2 = waiting(B.guards);
    if (!w2.length || m1groupsWoken(C, w2, K.near) || (B.came[2] != null && (m1groupsDue(C, B, 2, m1groupsAlive(C, B.ids[2]).filter(u => !u.runner).length <= K.left, K.breath) || since(2) >= K.after[1]))) {
      B.came[1] = C.t; w2.forEach(m1groupsFree);
      if (w2.length) C.events.push({ type: 'wave', i: C.m1.amb, x: w2[0].x, y: w2[0].y });
    }
  }
}

// ---- the mercenaries ----
function m1groupsMercSpawn(C, D) {   // the hail has begun (m1storyBegin made the nine): three more in the back of the wedge, and the six on the flank
  if (typeof m11wavesIs === 'function' && m11wavesIs(C)) return;   /* THE MERCENARIES COME IN WAVES (src/m11waves.js): nobody else stands there at the hail; the later waves come out of the dark */
  const M = C.m1, G = m1groupsState(C), K = M1GROUPS.merc, f = C.by['freighter-t1']; if (G.merc || !f || !(M.fleet && M.fleet.length)) return;
  const A = G.ax || (G.ax = m1groupsAxes(C, D, f)), tough = M1STORY.night.tough, n0 = M.fleet.length;
  const make = (kind, p, face) => { const u = campSpawn(C, kind, p.x, p.y); if (!u) return null; u.rot = face; u.hp = u.maxHp = (u.maxHp || u.hp) * tough; u.farContact = true; u.untargetable = true; u.goal = M1STORY.hail.goal; u.dep = true; u.grp = true; if (u.faction === 'pirate' || u.boat) u.prey = 'any'; return u; };
  K.wedge.forEach((kind, k) => { const p = m1storyMerc(C, n0 + k), u = p ? make(kind, p, p.face) : null; if (u) { u.m1hold = { kind: 'merc', slot: n0 + k }; M.fleet.push(u.id); } });
  const flank = [];
  K.flank.forEach((kind, k) => { const rel = [K.flankAt[0] + ((k % 3) - 1) * K.spread, K.flankAt[1] + (k < 3 ? 0 : K.spread)], p = m1groupsAt(f, A, rel[0], rel[1]), u = make(kind, p, Math.atan2(f.y - p.y, f.x - p.x)); if (u) { m1groupsHoldSet(C, u, 2, p, rel); flank.push(u.id); } });
  G.merc = { ids: null, flank, came: [null, null, null], n0: M.fleet.length + flank.length };
}
function m1groupsMercs(C, L) {
  if (!m1groupsOn(C)) return false;
  const M = C.m1, G = m1groupsState(C), K = M1GROUPS.merc, f = C.by['freighter-t1']; if (!G.merc) m1groupsMercSpawn(C, M.dep || null);   // (a battle put on the fight with no hail: they are made now)
  const B = G.merc; if (!B || !f) return false;
  if (!B.ids) {   // the tick after the scene let them go (m1storyRelease): the front charges, the back of the wedge is put back in its place, the flank is a ship like any other now
    const fl = (M.fleet || []).map(id => C.by[id]).filter(u => u && u.hp > 0), front = fl.slice(0, K.front), back = fl.slice(K.front), flank = m1groupsAlive(C, B.flank);
    back.forEach((u, k) => { if (u.m1hold && u.m1hold.v0) u.vmax = u.m1hold.v0; u.m1hold = { kind: 'merc', slot: K.front + k, t0: C.t }; u.vx = 0; u.vy = 0; u.sfQuiet = true; });
    flank.forEach(u => { u.farContact = false; u.untargetable = false; u.m1hold.t0 = C.t; M.fleet.push(u.id); });
    B.ids = [front.map(u => u.id), flank.map(u => u.id), back.map(u => u.id)]; B.came = [C.t, null, null];
    L.split = { front: B.ids[0].slice(), back: B.ids[1].concat(B.ids[2]) }; L.front0 = front.length;
  }
  const go = i => { const w = m1groupsAlive(C, B.ids[i]); B.came[i] = C.t; w.forEach(m1groupsFree); m1storyFormSet(C, w, M1STORY.night.mercBreak, 'freighter-t1'); if (w.length) C.events.push({ type: 'wave', i: -1, x: w[0].x, y: w[0].y }); };
  const warned = typeof m1deployFront === 'function' && m1deployFront(C, 0) >= 99, since = i => (C.t - B.came[i]) / 1000;
  [1, 2].forEach(i => {
    if (B.came[i] != null || B.came[i - 1] == null) return; const w = m1groupsAlive(C, B.ids[i]), prev = m1groupsAlive(C, B.ids[i - 1]).length;
    if (!w.length || m1groupsDue(C, B, i, prev <= K.left, K.breath) || since(i - 1) >= K.after[i - 1] || m1groupsWoken(C, w, K.near) || (warned && i === 1 && K.warnedBoth)) go(i);
  });
  if (L.merc == null && B.came[2] != null) L.merc = C.t;   // (the cost waits for the last group: src/m1long.js m1longCost)
  if (C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact)) L.clearAt = null; else if (L.clearAt == null) L.clearAt = C.t;
  return true;
}

function m1groupsStep(C, D) {
  if (!m1groupsOn(C)) return;
  m1groupsAmbStep(C, D);
  if (C.m1.hail === 'scene') m1groupsMercSpawn(C, D);
}
function m1groupsList(C) {
  const G = C && C.m1 && C.m1.grp, out = []; if (!G) return out;
  [['amb', G.amb], ['merc', G.merc]].forEach(([fight, B]) => { if (B && B.ids) B.ids.forEach((ids, i) => out.push({ fight, n: i + 1, ids, alive: m1groupsAlive(C, ids).length, came: B.came[i] })); });
  return out;
}
