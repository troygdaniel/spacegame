// ---------- Campaign: the supply ship, a mobile outpost in other systems (card space-game-campaign-supply-ship; Troy, settled with ORCH, 20 Nov 2026) ----------
// In another solar system there are no friendly outposts, so the outposts rule (build and repair only docked) would strand the player. A CALL-IN SUPPLY SHIP, the tender, is a mobile outpost: the pilot calls it
// (the order `supply`: the SHIP panel, the strip, the voice), it warps in about 600 px from the carrier with two small guards, and it is a dock like any outpost (src/campoutpost.js campDockables) while it stays.
// It has a heavy shield and hull and two point-defence turrets, and it NEVER dies: with its shield under 35 percent it withdraws (it warps out, its guards with it), it stays 240 s then leaves, and a call has
// to wait out the cooldown (90 s after a withdrawal, 180 s after it left). A docked pilot is launched at once when it goes. The design lines are docs/CAMPAIGN.md ("The supply ship"); the numbers are CAMP.supply
// in src/campaign.js, and a level's row may override any of them: CAMP.levels[n].supply = { stay: 300 }. Only a level with a `supply` row can call one (Sol has none: "Outposts are near."). Pure (no Phaser, no
// page; tests/campsupply.mjs runs it in Node); src/campaignscene.js draws the tender, the warp and the HUD line from what is here.
//   campSupplyRow(C)         the level's numbers (CAMP.supply with the level's own on top), or null when the level has no supply row or the switch CAMP.flags.supply is off (the default)
//   campSupplyNew(C)         at campNew: C.supply = { state: 'idle' | 'inbound' | 'on' | 'away', until, leaveAt, cool, why }
//   campSupplyCall(C, dry)   the order "supply" ({ ok, code, say } like every order)
//   campSupplyStep(C, dt)    every tick: the arrival, the stay, the cooldown, the guns of the tender and its guards
//   campTenderHurt(C, u, dmg) a hit on the tender (campHurt hands it over): the shield first, never below 1 hull, a withdrawal under the threshold
//   campSupplyHud(C)         null, or { state, line, shield, stay, s } for the HUD line
//   campNotTender(u)         false for the tender and its guards: they are not the wing (no mining, no caches, no recon, not a lost ship)
const campSupplyRow = C => (C && C.L && C.L.supply && campFlag('supply') ? Object.assign({}, CAMP.supply, C.L.supply) : null); // null with the switch off (CAMP.flags.supply): no call, no step, no dock, no HUD line
function campSupplyNew(C) { C.supply = { state: 'idle', until: 0, leaveAt: 0, cool: 0, why: '' }; }
const campSupplySecs = ms => Math.max(0, Math.ceil(ms / 1000 - 1e-6));
const campNotTender = u => u.kind !== 'tender' && u.kind !== 'guard';

function campSupplyCall(C, dry) {
  const K = campSupplyRow(C), S = C && C.supply; if (!K || !S) return campNo('supplysol');
  if (C.docked) return campNo('supplydocked');
  if (S.state === 'inbound') return campNo('supplyinbound');
  if (S.state === 'on') return campNo('supplyon');
  if (S.state === 'away' && C.t < S.cool) return campNo(S.why, { s: campSupplySecs(S.cool - C.t) });
  if (dry) return campYes('supply', { s: K.eta });
  S.state = 'inbound'; S.until = C.t + K.eta * 1000; C.orders.supply = (C.orders.supply | 0) + 1;
  return campYes('supply', { s: K.eta });
}

function campSupplyHud(C) {
  const K = campSupplyRow(C), S = C && C.supply; if (!K || !S) return null;
  if (S.state === 'inbound') { const s = campSupplySecs(S.until - C.t); return { state: 'inbound', s, line: uiText('camp.hud.supplyinbound', { s }) }; }
  const T = C.by && C.by.tender;
  if (S.state === 'on' && T) { const s = campSupplySecs(S.leaveAt - C.t), sh = Math.round(T.shield); return { state: 'on', shield: sh, stay: s, line: uiText('camp.hud.supplyon', { sh, s }) }; }
  return null;
}

// the tender arrives about K.arrive px ahead of the carrier's nose, still, with its guards on a ring round it; the scene is told (tenderwarp) and the radio says it
function campTenderArrive(C, K) {
  const c = C.carrier, x = c.x + Math.cos(c.rot) * K.arrive, y = c.y + Math.sin(c.rot) * K.arrive, T = campSpawn(C, 'tender', x, y);
  delete C.by[T.id]; T.id = 'tender'; C.by.tender = T;
  Object.assign(T, { hp: K.hull, maxHp: K.hull, shield: K.shield, r: K.r, nextGun: C.t + K.gunRate, rot: c.rot });
  for (let i = 0; i < K.guards; i++) { const a = i / K.guards * 2 * Math.PI, g = campSpawn(C, 'guard', x + Math.cos(a) * 150, y + Math.sin(a) * 150); g.hp = g.maxHp = K.guardHull; g.slot = i; g.nextGun = C.t + K.gunRate * (1 + i / K.guards); }
  C.supply.state = 'on'; C.supply.leaveAt = C.t + K.stay * 1000;
  C.events.push({ type: 'tenderwarp', x, y, out: false });
  campSay(C, 'camp.say.tenderon');
}
// the tender and its guards go (withdrawn or left): the units are removed at once, the pilot is launched when docked, the cooldown starts
function campTenderGo(C, K, why) {
  const T = C.by.tender; if (!T) return;
  C.events.push({ type: 'tenderwarp', x: T.x, y: T.y, out: true });
  C.ships.forEach(u => { if (u.kind === 'tender' || u.kind === 'guard') { u.hp = 0; delete C.by[u.id]; } });
  C.ships = C.ships.filter(u => u.kind !== 'tender' && u.kind !== 'guard');
  const S = C.supply; S.state = 'away'; S.cool = C.t + (why === 'withdraw' ? K.repairCool : K.cool) * 1000; S.why = why === 'withdraw' ? 'supplyrepair' : 'supplycool';
  if (C.docked === 'tender') { C.docked = ''; C.events.push({ type: 'undocked', id: 'tender', forced: true }); campSay(C, 'camp.say.tenderlaunch'); } // a docked pilot is launched at once, with the one line
  else campSay(C, why === 'withdraw' ? 'camp.say.tenderwithdraw' : 'camp.say.tenderleave');
}

function campTenderHurt(C, u, dmg) {
  const K = campSupplyRow(C) || CAMP.supply;
  if (u.shield > 0 && dmg > 0) { const take = Math.min(u.shield, dmg); u.shield -= take; dmg -= take; }
  u.hp = Math.max(1, u.hp - dmg); u.hurtAt = C.t;
  C.events.push({ type: 'hit', x: u.x, y: u.y, id: u.id, hull: dmg > 0, tender: true });
  if (u.shield < K.shield * K.withdraw || u.hp <= 1) campTenderGo(C, K, 'withdraw');
}

// where to point so a shot from a still turret and a moving alien meet: the smaller positive root of |p + v t| = s t (the carrier's own lead, src/campaign.js campLead, for a shooter that does not move)
function campSupplyAim(from, u, s) {
  const px = u.x - from.x, py = u.y - from.y, vx = u.vx || 0, vy = u.vy || 0, a = vx * vx + vy * vy - s * s, b = 2 * (px * vx + py * vy), c = px * px + py * py;
  let t = -1;
  if (Math.abs(a) < 1e-6) t = b < 0 ? -c / b : -1;
  else { const d = b * b - 4 * a * c; if (d >= 0) { const q = Math.sqrt(d), t1 = (-b - q) / (2 * a), t2 = (-b + q) / (2 * a), lo = Math.min(t1, t2), hi = Math.max(t1, t2); t = lo > 0 ? lo : hi; } }
  return t > 0 ? Math.atan2(py + vy * t, px + vx * t) : Math.atan2(py, px);
}
// a turret shot at the nearest alien in reach from (x, y), by the ship with this id
function campSupplyShot(C, K, from, id, rng, dmg) {
  const al = campNearest(campAliens(C), from, rng); if (!al) return false;
  const sp = CAMP.carrier.pdSpeed, a = campSupplyAim(from, al, sp);
  campBullet(C, { x: from.x, y: from.y, vx: 0, vy: 0, id }, a, sp, dmg, (rng + 300) / sp * 1000, 'earth', 0, { pd: true });
  return true;
}
// the switch (CAMP.flags.supply) turned OFF in the N panel while a tender is inbound, on station or cooling: it is gone at once, its guards with it, and the call state is the idle one ("with the switch off nothing of it is in the game"; bug day, 1 Dec 2026: they stayed for good, a still ship nobody could dock at)
function campSupplyOff(C) {
  const S = C.supply; if (!S || S.state === 'idle') return;
  C.ships.forEach(u => { if (u.kind === 'tender' || u.kind === 'guard') { u.hp = 0; delete C.by[u.id]; } });
  C.ships = C.ships.filter(u => u.kind !== 'tender' && u.kind !== 'guard'); delete C.by.tender;
  if (C.docked === 'tender') { C.docked = ''; C.events.push({ type: 'undocked', id: 'tender', forced: true }); }
  S.state = 'idle'; S.until = 0; S.leaveAt = 0; S.cool = 0; S.why = '';
}
function campSupplyStep(C, dt) {
  const K = campSupplyRow(C), S = C.supply; if (S && !K && S.state !== 'idle') { campSupplyOff(C); return; }
  if (!K || !S || S.state === 'idle') return;
  if (S.state === 'inbound') { if (C.t >= S.until) campTenderArrive(C, K); return; }
  if (S.state === 'away') { if (C.t >= S.cool) S.state = 'idle'; return; }
  const T = C.by.tender; if (!T || T.hp <= 0) { S.state = 'idle'; return; }
  if (C.t >= S.leaveAt) { campTenderGo(C, K, 'leave'); return; }
  if (C.t >= T.nextGun) { // two point-defence turrets, one each side of it
    let fired = false;
    [-1, 1].forEach(side => { fired = campSupplyShot(C, K, { x: T.x + Math.cos(T.rot + Math.PI / 2) * 40 * side, y: T.y + Math.sin(T.rot + Math.PI / 2) * 40 * side }, T.id, K.gunRange, K.gunDmg) || fired; });
    T.nextGun = C.t + K.gunRate;
  }
}
// the guards keep station on a slow ring round the tender and shoot what comes within reach
function campGuardAI(C, u, dt) {
  const K = campSupplyRow(C), T = C.by.tender; if (!K || !T) return;
  const a = u.slot / K.guards * 2 * Math.PI + C.t * 0.0004;
  campSeek(u, T.x + Math.cos(a) * 150, T.y + Math.sin(a) * 150, dt); // (campMove inside it moves the guard)
  if (C.t >= u.nextGun) { campSupplyShot(C, K, u, u.id, K.gunRange * 0.8, K.gunDmg * 0.6); u.nextGun = C.t + K.gunRate * 1.5; }
}
