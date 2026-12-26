// ---------- Campaign: the FLIGHT LAB (card space-game-flight-lab; Troy, 4 Dec 2026: "great - fight lab it is.. make it super easy + quick to make these changes, and for me to play") ----------
// A place in the Campaign to experiment with how the game FEELS: an empty field, no goal, no score, nothing that ends the run. First landing (this file): the lab mission, enemies on demand, heal, clear, reset, flown in a fighter or the cruiser.
// The tuning rows are the N panel's (src/camptune.js), every one live. The live link (a local server and bin/lab, so ORCH can set numbers while he flies) and the feel marker come in their own landings.
// Reached by the address ?lab=1 (src/title.js); the title and the ready room get a Flight Lab entry in the next small step. The level is made LAZILY (campLabEnsure) so no table that walks CAMP.levels ever sees it.
//   Keys in the lab (the keys no other mode uses; a Mac has no Insert, so V spawns too, and Delete, Home, End, PageUp and PageDown are fn+Backspace, fn+Left, fn+Right, fn+Up, fn+Down there; the strip says so): PageUp / PageDown choose the enemy kind, Shift + PageUp / PageDown the count (1 to 30; with Alt a step of 5), End where (ahead, around, far), Insert spawns them, Delete removes every enemy, Home mends everything, Shift + Home puts the field back (everything removed and mended, the cruiser at the start), F2 flies the fighter or the cruiser.
//   campLabEnsure()                 the lab level is in CAMP.levels.lab (made once); returns it
//   campLabNew(C)                   a battle of the lab is the lab's: C.lab = { kind, n, where, fly, spawned }; called by campNew
//   campLabSpawn(C, kind, n, where) enemies on demand: n (1 to 30) of a kind; 60 hostile ships at most alive (the oldest are removed), ahead of the ship he flies, round it, or far off; returns how many were made
//   campLabClear(C)                 every enemy and every ship the lab made is taken out (no kill is counted, nothing respawns)
//   campLabHeal(C)                  the cruiser's hull and shield, the fighters' hulls, mended; a lost wing comes back
//   campLabReset(C)                 the field as it began: clear, heal, the cruiser at the start, still
//   campLabTick(C)                  once a tick: nothing ends the run, the cruiser is never lost (below a quarter of its hull it is whole again, saying so), a fighter he flew and lost is taken again after a moment when the lab flies the fighter
//   campLabKey(s, e)                a key of the lab (the scene's): true when it was one; campLabStrip(s) the line at the foot of the screen
const CAMPLAB = {
  level: 'lab',
  kinds: ['skiff', 'cutter', 'brute', 'patrol', 'tboat', 'raider', 'drone', 'gunship'], // the enemy kinds (patrol is a neutral ship of the traffic table: it is here to see how the others treat it)
  max: 30, alive: 60, bigStep: 5, arc: 1.8, // the most one Insert / V makes (Troy, 4 Dec 2026: "when i spawn tonnes of enemies it's super fun"), the most hostile ships the lab keeps at once (the oldest go first), the count step with Shift+Alt, the widest the ships ahead spread (rad)
  wheres: ['ahead', 'around', 'far'],
  dist: { ahead: 700, around: 600, far: 2400 }, fan: { ahead: 0.25, far: 0.3 }, // px from the ship he flies; the angle between two ships side by side
  wholeBelow: 0.25, retake: 2000, // the cruiser is made whole under this share of its hull (retake: no longer used: the lab does not take a fighter again by itself)
  fly: ['fighter', 'cruiser'],
  feel: { hp: 1, speed: 1, turn: 1, rate: 1, dmg: 1, shot: 1 }, // THE ENEMY FEEL, times (the N panel's rows, 'Lab' ones, and bin/lab later): hull, top speed and thrust, turn rate, shots per second, shot damage, shot speed. Applied live to every hostile ship in the lab, 1 is the game as it is
  limit: { hp: [0.1, 5], speed: [0.2, 3], turn: [0.2, 3], rate: [0.2, 5], dmg: [0, 5], shot: [0.3, 3] },
  keys: { next: 'PageDown', prev: 'PageUp', where: 'End', spawn: 'Insert', spawn2: 'KeyV', clear: 'Delete', heal: 'Home', fly: 'F2', mark: 'F3' }
};
function campLabEnsure() {
  if (CAMP.levels.lab) return CAMP.levels.lab;
  CAMP.levels.lab = {
    name: 'Flight Lab', start: 'field', startAt: [0, 0], earth: false, startOre: 0, moons: [], docks: {}, outposts: {},
    places: { field: { x: 0, y: 0, name: 'Lab field', kind: 'rock', seed: 7, r: 40 } },
    rocks: [], anomalies: [],
    missions: [{ id: 'lab', kind: 'lab', par: 0, waves: [], convoys: [] }]
  };
  return CAMP.levels.lab;
}
function campLabNew(C) {
  C.lab = { kind: CAMPLAB.kinds[0], n: 3, where: 'ahead', fly: 'fighter', spawned: 0, lostAt: -1, took: false };
  return C.lab;
}
const campLabEye = C => (typeof campEye === 'function' ? campEye(C) : null) || C.carrier;
function campLabSpawn(C, kind, n, where) {
  if (!C || !C.lab || !C.carrier || CAMPLAB.kinds.indexOf(kind) < 0) return 0;
  n = Math.max(1, Math.min(CAMPLAB.max, n | 0)); if (CAMPLAB.wheres.indexOf(where) < 0) where = 'ahead';
  const eye = campLabEye(C), rot = eye.rot || 0, d = CAMPLAB.dist[where]; let made = 0;
  for (let i = 0; i < n; i++) {
    const step = n > 1 ? Math.min(CAMPLAB.fan[where] || 0, CAMPLAB.arc / (n - 1)) : 0, dd = d + (n > 12 ? (i % 3) * 140 : 0); // many ships: the arc stays narrow and they stand in three ranks
    const a = where === 'around' ? rot + i / n * 2 * Math.PI : rot + (i - (n - 1) / 2) * step;
    const u = campSpawn(C, kind, eye.x + Math.cos(a) * dd, eye.y + Math.sin(a) * dd); if (!u) continue;
    u.lab = true; u.rot = a + Math.PI; if (u.team === 'alien') u.goal = 'carrier'; made++;
  }
  campLabCap(C); C.lab.spawned += made; return made;
}
function campLabCap(C) { // 60 hostile ships alive at most: the oldest the lab made are taken out (no kill counted)
  const hostile = C.ships.filter(u => u.lab && u.team === 'alien' && u.hp > 0), over = hostile.length - CAMPLAB.alive; if (over <= 0) return 0;
  const gone = new Set(hostile.slice(0, over).map(u => u.id)); C.ships = C.ships.filter(u => !gone.has(u.id)); gone.forEach(id => { delete C.by[id]; if (C.tgt === id) C.tgt = ''; }); return over;
}
function campLabClear(C) {
  if (!C || !C.lab) return 0; const out = C.ships.filter(u => u.team === 'alien' || u.lab); if (!out.length) return 0;
  C.ships = C.ships.filter(u => !(u.team === 'alien' || u.lab)); out.forEach(u => { delete C.by[u.id]; if (C.tgt === u.id) C.tgt = ''; });
  return out.length;
}
function campLabHeal(C) {
  if (!C || !C.lab || !C.carrier) return false;
  const c = C.carrier; c.hp = c.maxHp || c.hp; C.shield = typeof campShieldMax === 'function' ? campShieldMax(C) : C.shield;
  C.ships.forEach(u => { if (u.team === 'earth' && u.kind !== 'carrier' && u.hp > 0) u.hp = u.maxHp || u.hp; });
  if (!C.ships.some(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0) && typeof campStartOut === 'function') { C.bay.fighters = CAMP.bay.fighters; campStartOut(C); } // the wing is gone: it comes back, out beside the cruiser as at the start
  return true;
}
function campLabReset(C) {
  if (!C || !C.lab || !C.carrier) return false; campLabClear(C); campLabHeal(C);
  const p = campPlaces(C.level).field, c = C.carrier; c.x = p.x; c.y = p.y; c.vx = 0; c.vy = 0; c.rot = 0; C.nav = null; return true;
}
function campLabFly(C, which) {
  if (!C || !C.lab) return false; C.lab.fly = which === 'cruiser' ? 'cruiser' : 'fighter';
  if (C.lab.fly === 'cruiser') { if (C.cockpit && typeof campCockpitGive === 'function') campCockpitGive(C, 'hand'); } else if (!C.cockpit && typeof campCockpitTake === 'function') campCockpitTake(C);
  return true;
}
function campLabFeel(C) { // every hostile ship takes the feel numbers: its own base (kept the first time it is seen) times the number; shots are slowed or sped by moving the next one's time
  const F = CAMPLAB.feel, X = CAMPLAB.limit, g = k => Math.max(X[k][0], Math.min(X[k][1], +F[k] || 1));
  C.dmgS = (C.lab.dmg0 = C.lab.dmg0 || C.dmgS) * g('dmg'); C.shot = (C.lab.shot0 = C.lab.shot0 || C.shot) * g('shot');
  C.ships.forEach(u => {
    if (u.team !== 'alien' || !(u.hp > 0)) return;
    const b = u.lab0 = u.lab0 || { hp: u.hp, max: u.maxHp || u.hp, vmax: u.vmax, accel: u.accel, turn: u.turn, hs: 1 };
    const h = g('hp'); if (h !== b.hs) { const share = b.max ? u.hp / (b.max * b.hs) : 1; u.maxHp = b.max * h; u.hp = u.maxHp * share; b.hs = h; } // the hull keeps its share when the number moves
    u.vmax = b.vmax * g('speed'); u.accel = b.accel * g('speed'); u.turn = b.turn * g('turn');
    if (u.nextShot !== b.ns) { const gap = u.nextShot - C.t, r = g('rate'); if (gap > 0 && r !== 1) u.nextShot = C.t + gap / r; b.ns = u.nextShot; } // a new shot time: its wait is cut or stretched once
  });
}
function campLabTick(C) {
  if (!C || !C.lab) return; const c = C.carrier; if (!c) return; if (!C.lab.watch) campLabFeel(C); /* (a fight to watch, src/aceflightwatch.js, flies at the missions' own pace: the feel numbers hold a hostile's speed at what it was made with) */
  if (c.hp > 0 && c.hp < (c.maxHp || c.hp) * CAMPLAB.wholeBelow) { c.hp = c.maxHp || c.hp; C.shield = typeof campShieldMax === 'function' ? campShieldMax(C) : C.shield; C.events.push({ type: 'say', key: 'camp.lab.whole' }); }
  if (C.cockpit) C.lab.took = true; // THE LAB NO LONGER TAKES THE STICK BY ITSELF (card space-game-control-changes-clear; Troy, 4 Dec 2026): only the first fighter, a moment after the lab opens as a fighter; after one is lost he stays in the cruiser until he presses C or F2 (the banner says so)
  if (!C.lab.took && C.lab.fly === 'fighter' && !C.cockpit && typeof campCockpitTake === 'function') {
    if (C.lab.lostAt < 0) C.lab.lostAt = C.t; else if (C.t - C.lab.lostAt >= 800) { campCockpitTake(C); C.lab.took = true; C.lab.lostAt = -1; }
  } else C.lab.lostAt = -1;
}
function campLabKey(s, e) {
  const C = s && s.camp; if (!C || !C.lab || C.school || !e) return false; /* (the Flight School is made like the lab and has none of its keys: src/campschool.js) */ const K = CAMPLAB.keys, L = C.lab, c = e.code, say = t => { if (typeof toast === 'function') toast(s, t, '#ffd37a'); return true; };
  const step = (list, cur, d) => list[(list.indexOf(cur) + d + list.length) % list.length];
  if (c === K.next || c === K.prev) {
    const d = c === K.next ? 1 : -1;
    if (e.shiftKey) { L.n = Math.max(1, Math.min(CAMPLAB.max, L.n + d * (e.altKey ? CAMPLAB.bigStep : 1))); return say('Lab: ' + L.n + ' ' + L.kind + ' ' + L.where); }
    L.kind = step(CAMPLAB.kinds, L.kind, d); return say('Lab: ' + L.n + ' ' + L.kind + ' ' + L.where);
  }
  if (c === K.where) { L.where = step(CAMPLAB.wheres, L.where, 1); return say('Lab: ' + L.n + ' ' + L.kind + ' ' + L.where); }
  if (c === K.spawn || c === K.spawn2) { const m = campLabSpawn(C, L.kind, L.n, L.where); return say(m ? 'Lab: ' + m + ' ' + L.kind + ' ' + L.where : 'Lab: none made (' + L.kind + ' is not in this game)'); }
  if (c === K.clear) { const m = campLabClear(C); return say('Lab: ' + m + ' removed'); }
  if (c === K.heal) { if (e.shiftKey) { campLabReset(C); return say('Lab: the field is back as it began'); } campLabHeal(C); return say('Lab: mended'); }
  if (c === K.mark) { if (typeof campLabMarkOpen === 'function') campLabMarkOpen(s); return true; }
  if (c === 'KeyP' && !e.shiftKey && typeof CAMPQUICK === 'object') { CAMPQUICK.beat = typeof campQuickBeatNow === 'function' ? campQuickBeatNow() : 0; s.scene.start('Campaign', { level: 1, mission: ((CAMPQUICK.beats[CAMPQUICK.beat] || {}).mission | 0), techs: [], via: 'retry', quick: true }); return true; } // P: Mission 1 quick (src/campquick.js)
  if (c === K.fly) { campLabFly(C, L.fly === 'fighter' ? 'cruiser' : 'fighter'); return say('Lab: flying the ' + L.fly); }
  return false;
}
function campLabStrip(s) { // the line at the foot of the screen: what the next Insert makes, and the keys
  const C = s && s.camp; if (!s || !s.add || typeof s.add.text !== 'function') return;
  if (!C || !C.lab || C.school || s.mp || (C.onefight && !C.onefight.game)) { if (s.labStrip) s.labStrip.setVisible(false); return; } // (the one-fight test has its own strip, and these two lines ran under the key hints at the foot: Troy's screenshot, 25 Dec 2026; the lab's keys still work) // (First Flight is a lab battle with no lab keys: src/campschool.js)
  if (!s.labStrip) s.labStrip = s.add.text(12, H - 36, '', { fontFamily: 'monospace', fontSize: '12px', color: '#9fc4d8' }).setScrollFactor(0).setDepth(60);
  const L = C.lab, want = 'LAB  ' + L.n + ' ' + L.kind + ' ' + L.where + '   V or Ins spawn  P Mission 1 quick  Del clear  Home mend  PgUp PgDn kind  End where\nMac (fn): Del = fn+Backspace   Home = fn+Left   End = fn+Right   PgUp = fn+Up   PgDn = fn+Down   (no Insert key: use V)';
  if (s.labStrip.text !== want) s.labStrip.setText(want); s.labStrip.setVisible(true);
}
// the address: ?lab, ?lab=1, ?lab=on, ?lab=true or ?lab=yes opens the Flight Lab (the title screen asks once, as it asks for ?campaign=N); pure, a string in. search: for a test, in place of the page's.
function campLabAddr(search) {
  try {
    const s = typeof search === 'string' ? search : (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '');
    return s.replace(/^[?#]/, '').split('&').some(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(), v = eq < 0 ? '' : decodeURIComponent(p.slice(eq + 1)).trim().toLowerCase(); return k === 'lab' && ['', '1', 'on', 'true', 'yes'].indexOf(v) >= 0; });
  } catch (e) { return false; }
}
