// ---------- MISSION 2: THE AMBUSH ON THE PRESIDENT IN THREE GROUPS, TWICE THE SHIPS, ALL THERE WHEN HE ARRIVES (Troy, 19 Dec 2026, night change 22a). PRIVATE: PLAY LANE ONLY, like the story (src/m2story.js) ----------
// Troy asked for a Mission 2 he can try in the morning in which the night's new keys and orders matter (1 2 3 orders, 7 8 9 0 picks, [ ] friendlies, \ enemies, Enter to order a guard). Mission 2, the Envoy, was
// already in the game (src/m2story.js); its one real fight was six ships in one blob that the cruiser's guns and the escorts ended by themselves. This file gives that fight what he asked of Mission 1's
// (night change 12): more than twice as many (14 for 6; every one but the runner with twice its kind's hull), all on the field when the fight begins, as three groups at different spots, so he picks which to hit and where to send Pim and Noor.
//   group 1   the six of the story's own wave, on the President's ship (the runner, the ship with no cockpit, is one of them and is not counted: it lives to run). They fight from the mayday on, as before.
//   group 2   four off her one side (M2GROUPS.g2.at: px up her road, px to the side). They wait.
//   group 3   four off her other side and a little astern (M2GROUPS.g3.at). They wait.
// A group that waits holds its place, nose on her ship, and does not shoot; the cruiser's guns, the escorts and the pilots that fly themselves leave it alone (u.sfQuiet, as Mission 1's). It is on the lists
// and the map, and \ walks to it. It comes when the group before it has been down for `breath` s, or `after` s after that one came at the latest, or at once when the fighter he flies comes within `near` px
// of it or hits one of it, or a pilot he sent at one of it hits it. No group comes before Hale's "Shoot the ones shooting." (the fight is the player's from that line: src/m2story.js m2storyStand).
// When a whole group is down the counter of night change 17 says so ("Group 2 down, 1 left": the same event and words, src/m1groupsay.js).
// Only in the battle the game's page makes (a pace mode: C.fightOn), as Mission 1's groups: the bots and the suites at pace 1 fly the mission as it was, to the number.
// Switch: CAMP.flags.m2groups (ON; set here, so the sim's table is not touched), ?m2groups=0 in the address. Off: the ambush is the six, as it was. Pure (no Phaser).
//   m2groupsOn(C)          is it on for this battle          m2groupsStep(C)        each tick (from m2storyStep): the eight more are made, who comes next, the counter
//   m2groupsHold(C, u, dt) the flying of a ship that waits (u.m2hold.kind 'grp'), from m2storyHold          m2groupsList(C)   [{ fight: 'm2', n: 1..3, ids, alive, came (ms, or null while it waits) }]
const M2GROUPS = {
  g2: { ships: ['skiff', 'cutter', 'skiff', 'skiff'], at: [-330, -270] },   // (night fix 6, 19 Dec 2026: it stood at 240, -470, ahead of her and off the top of the screen. Hale is 840 px astern of her at his line and her road runs a little uphill on the screen, so everything ahead of her and more than about 300 px off this side of her is off it: the group stands astern of her on this side, still more than 300 px from her so that flying at her ship does not wake it)
  g3: { ships: ['skiff', 'skiff', 'cutter', 'cutter'], at: [-140, 480] },
  hp: 2,                                               // the hull of every ship of the ambush but the runner, against its kind's own
  spread: 80, breath: 8, after: [70, 70], near: 300   // px a group stands about its point; s the group before must have been down; s after the one before came, at the latest; px from the flown fighter at which a waiting group comes
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m2groups === undefined) CAMP.flags.m2groups = true;
function m2groupsAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m2groups=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m2groupsOn = C => !!C && !!C.fightOn && !!C.m1 && !!C.m1.m2 && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m2groups === true && !m2groupsAddrOff();
const m2groupsAlive = (C, ids) => ids.map(id => C.by[id]).filter(u => u && u.hp > 0);
function m2groupsMake(C, P) {   // the ambush has come (its six are marked): the eight more, in their two places, waiting
  const M = C.m1, ai = C.L.waves.findIndex(w => w.on && w.on.cue === 'm2ambush'), w = C.L.waves[ai] || {};
  const d = P.dest ? Math.atan2(P.dest.y - P.y, P.dest.x - P.x) : (P.rot || 0), ux = Math.cos(d), uy = Math.sin(d), nx = -uy, ny = ux;
  const tough = u => { if (M2GROUPS.hp !== 1) { const k = u.hp / (u.maxHp || u.hp); u.maxHp = (u.maxHp || u.hp) * M2GROUPS.hp; u.hp = u.maxHp * k; } };
  const make = (K, g) => K.ships.map((kind, k) => {
    const px = P.x + ux * K.at[0] + nx * K.at[1] + (k - (K.ships.length - 1) / 2) * M2GROUPS.spread * ux, py = P.y + uy * K.at[0] + ny * K.at[1] + (k - (K.ships.length - 1) / 2) * M2GROUPS.spread * uy, u = campSpawn(C, kind, px, py); if (!u) return null;
    u.goal = w.goal || 'convoy:p1'; u.wave = ai; u.grp = true; if (u.faction === 'pirate' || u.boat) u.prey = w.prey || 'any'; u.rot = Math.atan2(P.y - py, P.x - px);
    u.m2hold = { kind: 'grp', g, x: px, y: py, t0: C.t }; u.sfQuiet = true; tough(u); return u.id;
  }).filter(Boolean);
  const g1 = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2 && u.m2.ambusher && !u.m2.runner && !u.grp).map(u => { tough(u); return u.id; });
  M.grp2 = { ids: [g1, make(M2GROUPS.g2, 2), make(M2GROUPS.g3, 3)], came: [null, null, null], low: {}, said: {} };
}
function m2groupsHold(C, u, dt) {
  const h = u.m2hold, P = C.by['freighter-p1']; if (!C.m1 || !C.m1.grp2) { u.m2hold = null; u.sfQuiet = false; return false; }
  if (C.m1.stood && typeof campPressPass === 'function' && campPressPass(C, u, h.x, h.y, dt)) return true;   // (THE PIRATES PRESS HIM, src/camppress.js, CAMP.flags.press: from Hale's line on, with the fighter he flies near and away from her guns, a waiting ship flies a pass at him; the group still waits its turn)
  if (typeof campRestlessHold === 'function' && campRestlessHold(C, u, h.x, h.y, dt, h.t0)) return true;   // (THE PIRATES NEVER LOOK PARKED, src/camprestless.js, CAMP.flags.restless: it flies a slow loop about its place while it waits; off: the one point, as before)
  campSeek(u, h.x, h.y, dt, P ? Math.atan2(P.y - u.y, P.x - u.x) : undefined); return true;
}
function m2groupsWoken(C, list) {   // the fighter he flies has hit one of it or is close to one of it, or a pilot he sent at one of it has hit it (a stray shot of anyone else's does not bring it)
  const me = C.cockpit ? C.by[C.cockpit.id] : null, ids = list.map(u => u.id);
  return list.some(u => { const t0 = u.m2hold && u.m2hold.t0, by = t0 != null && u.hurtAt !== undefined && u.hurtAt > t0 && u.hitBy ? C.by[u.hitBy] : null;
    if (by && ((me && by.id === me.id) || (by.kind === 'fighter' && by.order && by.order.type === 'attack' && ids.indexOf(by.order.target) >= 0))) return true;
    return !!(me && me.hp > 0 && !me.docked && !(typeof campPressIs === 'function' && campPressIs(C, u)) && campDist(u, me) < M2GROUPS.near); });   // (a ship on a pass at him, src/camppress.js, came to him: that does not bring its group)
}
function m2groupsStep(C) {
  const M = C.m1; if (!m2groupsOn(C) || C.result || M.amb === undefined) return;
  const P = C.by['freighter-p1']; if (!M.grp2) { if (!P || !(P.hp > 0)) return; m2groupsMake(C, P); }
  const B = M.grp2, K = M2GROUPS;
  if (M.stood && B.came[0] == null) B.came[0] = C.t;   // (Hale's line: the fight is the player's, and the clock of the groups starts)
  if (B.came[0] != null) [1, 2].forEach(i => {
    if (B.came[i] != null || B.came[i - 1] == null) return;
    const w = m2groupsAlive(C, B.ids[i]).filter(u => u.m2hold && u.m2hold.kind === 'grp'), prev = m2groupsAlive(C, B.ids[i - 1]).length;
    if (prev) B.low[i] = null; else if (B.low[i] == null) B.low[i] = C.t;
    const due = B.low[i] != null && (C.t - B.low[i]) / 1000 >= K.breath, late = (C.t - B.came[i - 1]) / 1000 >= K.after[i - 1];
    if (!w.length || due || late || m2groupsWoken(C, w)) { B.came[i] = C.t; w.forEach(u => { u.m2hold = null; u.sfQuiet = false; }); if (w.length) C.events.push({ type: 'wave', i: -1, x: w[0].x, y: w[0].y }); }
  });
  // the counter (night change 17's own event and words): a group is down
  if (CAMP.flags.m1groupsay === true && !(typeof m1groupSayAddrOff === 'function' && m1groupSayAddrOff())) { const L = m2groupsList(C); L.forEach(g => {
    if (B.said[g.n] != null || g.alive > 0 || !g.ids.length) return; const left = L.filter(x => x.alive > 0).length; B.said[g.n] = C.t;
    C.events.push({ type: 'm1group', fight: 'm2', n: g.n, left, key: left ? 'camp.dep.grp.down' : 'camp.dep.grp.clear', vars: { n: g.n, left } });
  }); }
}
function m2groupsList(C) { const B = C && C.m1 && C.m1.grp2; return B ? B.ids.map((ids, i) => ({ fight: 'm2', n: i + 1, ids, alive: m2groupsAlive(C, ids).length, came: B.came[i] })) : []; }
