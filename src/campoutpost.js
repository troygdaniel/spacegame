// ---------- Campaign: friendly outposts (card space-game-campaign-outposts; Troy, 20 Nov 2026) ----------
// Troy (20 Nov): fighters and escorts were built, and the hull mended, only DOCKED at a friendly outpost. Since card space-game-repair-with-ore (22 Nov) nothing builds ships and the hull is mended anywhere for ore
// (src/campmend.js); an outpost buys the ore on the spot (a market), sells the refit, and mends the hull at half price. The shield mends by itself, anywhere (the pips set how fast); mining works anywhere. Low on
// hull with no ships left, the HUD says where to retreat and how long it takes on Fast. This file is the PURE half (no Phaser, no page;
// tests/campoutpost.mjs runs it in Node); the scene (src/campaignscene.js) opens the ready room (src/camphubscene.js, with the dock's rows, src/campdock.js) when the carrier docks.
//   THE DATA: CAMP.levels[n].outposts = { <place id>: { name?, range? } }: the friendly outposts of a level, places of that level (a hidden place is not one). name is what the room is called (else the place's
//   base, else "<place> outpost"). CAMP.outpost has the numbers (range, clear, retreatHull). The map marks them with a station and the list flags them (outpost: true).
//   campOutposts(level)        [{ id, name, place, x, y, r, range }] the outposts of the level, nearest to nothing in particular (the table's order)
//   campOutpostHot(C, o)       an alien is within CAMP.outpost.clear of the outpost: its doors are shut (a retreat to it would fly into them)
//   campOutpostNear(C, safe)   { o, d } the outpost the carrier is within the range of (d: px from its edge), or null; safe: leaving out the hot ones
//   campOutpostNearest(C, safe) { o, d, secs } the nearest outpost to the carrier whatever the range (d: px from its edge; secs: the flight on Fast), or null; safe: leaving out the hot ones
//   campAboard(C)              true when the level lists no outposts (nowhere to dock)
//   campDock(C, arg, dry)      the order "dock": the outpost named (arg) or the near one; { ok, code, say } like every order; docked: C.docked = id, an event { type: 'docked' } for the scene
//   campUndock(C)              the carrier is free again
//   (the hull's mend, the order "repair", is src/campmend.js: anywhere in space for ore, half price docked)
//   campRetreat(C)             null, or { o, d, secs, line, near, hot } when the hull is low and no ship of the wing is left: the HUD line and what to say. It names only an outpost whose doors are open: when every one is covered by aliens (level 2's gate while the guards live) hot is true, o is the nearest of them and the line says there is no safe dock (card space-game-outpost-hot-gate)
//   campOutpostTick(C, dt)     every tick: the retreat line is said once when it begins (campSay), and again only after it has changed (to a safe outpost, or to none) or cleared
const campOutpostBase = (L, id, pl) => { const p = pl[id], cfg = L.outposts[id] || {}; return { id, name: String(cfg.name || p.base || (p.name + ' outpost')), place: String(p.name), x: p.x, y: p.y, r: p.r || 60, market: cfg.market && cfg.market.rate > 0 ? { rate: cfg.market.rate } : null, range: Math.max(0, cfg.range != null ? cfg.range : CAMP.outpost.range) }; };
function campOutposts(level) {
  const L = CAMP.levels[level], pl = campPlaces(level), out = [];
  if (!L || !L.outposts) return out;
  Object.keys(L.outposts).forEach(id => { const p = pl[id]; if (p && !p.hidden) out.push(campOutpostBase(L, id, pl)); });
  return out;
}
// what the carrier can dock at: the level's real outposts, and the supply ship (src/campsupply.js) while it is on station: a dock of its own kind, the same dock API
function campDockables(C) {
  const out = campOutposts(C.level), T = C.by && C.by.tender, K = typeof campSupplyRow === 'function' ? campSupplyRow(C) : null;
  if (T && T.hp > 0 && K && C.supply && C.supply.state === 'on') out.push({ id: 'tender', kind: 'tender', name: uiText('camp.nav.tender'), place: uiText('camp.nav.tender'), x: T.x, y: T.y, r: K.r, range: K.range });
  return out;
}
const campOutpostEdge = (C, o) => Math.max(0, Math.hypot(o.x - C.carrier.x, o.y - C.carrier.y) - o.r); // px from the carrier to the edge of the outpost's place
const campOutpostHot = (C, o) => C.ships.some(u => u.team === 'alien' && u.hp > 0 && Math.hypot(u.x - o.x, u.y - o.y) <= CAMP.outpost.clear); // the dock's own rule (no alien within clear of the carrier) asked of the outpost: the carrier would arrive among them
function campOutpostNear(C, safe) {
  let best = null;
  campDockables(C).forEach(o => { const d = campOutpostEdge(C, o); if (d <= o.range && (!best || d < best.d) && !(safe && campOutpostHot(C, o))) best = { o, d }; });
  return best;
}
// the HUD's line "U  dock at <outpost>": only when docking there is worth it now (the hull is hurt, there is ore for a ship, or the outpost buys ore and there is some), so a new player at the start of 1.1 is not sent to dock for nothing
function campDockHint(C) {
  if (!C || C.docked || C.result) return '';
  const n = campOutpostNear(C); if (!n) return '';
  const worth = C.carrier.hp < C.carrier.maxHp || (!!n.o.market && (typeof campOreSpare === 'function' ? campOreSpare(C) : C.ore) > 0 && !(C.L && (C.L.m2 || C.L.m3))); // (nothing is built at an outpost any more: a hurt hull at half price, or ore to sell. In the Envoy, src/m2story.js, the ore aboard is what the new guns reload with, not a load to sell: the hint is only for a hurt hull there; card space-game-12-briefing-in-walkin)
  return worth ? uiText('camp.hud.dockhint', { name: n.o.name }) : '';
}
function campOutpostNearest(C, safe) {
  let best = null;
  campDockables(C).forEach(o => { const d = campOutpostEdge(C, o); if ((!best || d < best.d) && !(safe && campOutpostHot(C, o))) best = { o, d }; });
  if (best) best.secs = typeof campNavEta === 'function' ? campNavEta(C, Math.hypot(best.o.x - C.carrier.x, best.o.y - C.carrier.y), true) : 0; // the flight on Fast, as the map says it
  return best;
}
// a level whose data lists NO outposts (the alien home world) has nowhere to dock: building and repairing work aboard the carrier there, at the same ore costs (card space-game-campaign-no-outpost-rule; the rule is the level's own list)
const campAboard = C => campOutposts(C.level).length === 0;

// ---- docking ----
function campDock(C, arg, dry) {
  if (C.docked) return campNo('docked');
  const all = campDockables(C); if (!all.length) return campNo('noposts');
  const q = String(arg == null ? '' : arg).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|a|an|at|to|in)\b/g, ' ').replace(/\s+/g, ' ').trim();
  let o = null, d = 0;
  if (q) { // a named outpost: by its name or its place's ("luna", "lunar base")
    o = all.find(x => q === x.id || q === x.place.toLowerCase() || q === x.name.toLowerCase() || x.name.toLowerCase().indexOf(q) >= 0 || q.indexOf(x.place.toLowerCase()) >= 0) || null;
    if (!o) return campNo('whichpost', { name: arg });
    d = campOutpostEdge(C, o); if (d > o.range) return campNo('farpost', { name: o.name, km: hudFmt(Math.round(d / 10)) });
  } else { const near = campOutpostNear(C); if (!near) { const far = campOutpostNearest(C); return campNo('farpost', { name: far.o.name, km: hudFmt(Math.round(far.d / 10)) }); } o = near.o; d = near.d; }
  if (C.ships.some(u => u.team === 'alien' && u.hp > 0 && Math.hypot(u.x - C.carrier.x, u.y - C.carrier.y) <= CAMP.outpost.clear)) return campNo('hotdock', { name: o.name });
  if (dry) return campYes('dock', { name: o.name });
  if (C.nav) { if (typeof campNavClear === 'function') campNavClear(C, 'arrived'); else C.nav = null; } // an autopilot trip ends: the carrier is in the outpost's bay
  C.docked = o.id; campSell(C, o); // a market buys the store on the spot
  C.input.thrust = 0; C.input.turn = 0; C.carrier.vx = 0; C.carrier.vy = 0;
  C.events.push({ type: 'docked', id: o.id, name: o.name }); // (the event 'dock' is a wing ship landing in the bay)
  return campYes('dock', { name: o.name });
}
// a market outpost (CAMP.levels[n].outposts[id].market = { rate }) buys the ore in the store when the carrier docks: rate CREDITS for each (C.cash: no cap, kept apart from ore in the save, spent first at a station: card space-game-credits-apart-from-ore), the store empty after. The cash pays for building, repair and the refit (campPay), and what is
// left of it and of the ore goes on to the ready room. { ore, cash } or null when nothing was sold
function campSell(C, o) {
  const keep = typeof campOreReserve === 'function' ? campOreReserve() : 0; // THE SHIELD'S RESERVE IS NOT SOLD (ORCH for Troy, 17 Dec 2026: the last CAMP.ore.reserve ore stay aboard, so the mission after a sale does not start near empty): a dock sells only the ore over it
  if (!o || !o.market || C.ore - keep < 1) return null;
  if (C.ore > (C.oreBest || 0)) C.oreBest = C.ore; // the best the store held counts for the mission's "ore" objective even if no tick has seen it
  const ore = Math.floor(C.ore - keep), cash = Math.round(ore * o.market.rate);
  C.ore -= ore; C.cash = (C.cash || 0) + cash; C.sold = (C.sold || 0) + ore;
  C.events.push({ type: 'sold', id: o.id, name: o.name, ore, cash });
  if (keep > 0) campSay(C, 'camp.say.soldkept', { ore, cash, keep }); else campSay(C, 'camp.say.sold', { ore, cash }); // (with a reserve the line says what stayed aboard: "100 kept for the shield.")
  return { ore, cash };
}
function campUndock(C) { if (!C.docked) return false; const id = C.docked; C.docked = ''; C.events.push({ type: 'undocked', id }); return true; }

// (mending the hull is src/campmend.js now: anywhere in space for ore, and at half price docked)

// ---- the retreat ----
  // no ship of the wing is left to fight for the carrier: none in the bay, out, launching or being mended
  const campNoShips = C => !C.bay.fighters && !campWing(C).length && !C.launchQ.length && !campRepairing(C);
function campRetreat(C) {
  if (!C || C.result || C.docked || !C.carrier || C.carrier.hp <= 0) return null;
  if (C.carrier.hp >= C.carrier.maxHp * CAMP.outpost.retreatHull || !campNoShips(C)) return null;
  const n = campOutpostNear(C, true), far = n ? null : campOutpostNearest(C, true), o = n ? n.o : far && far.o;
  if (!o) { // none is open: if the level has outposts, say they are covered (the pilot is not sent into the aliens at the gate); a level with none says nothing
    const any = campOutpostNearest(C, false); if (!any) return null;
    return { o: any.o, d: any.d, secs: 0, near: false, hot: true, line: uiText('camp.hud.retreathot', { name: any.o.name }) };
  }
  const secs = n ? 0 : far.secs;
  return { o, d: n ? n.d : far.d, secs, near: !!n, hot: false, line: n ? uiText('camp.hud.dockhint', { name: o.name }) : uiText('camp.hud.retreat', { name: o.name, s: secs }) };
}
function campOutpostTick(C, dt) {
  const r = campRetreat(C), kind = !r ? false : r.hot ? 'hot' : r.near ? 'near' : 'go'; // what the retreat is now: covered, in range, or a flight
  if (kind && kind !== C.flags.retreat) campSay(C, kind === 'hot' ? 'camp.say.retreathot' : kind === 'near' ? 'camp.say.retreatnear' : 'camp.say.retreat', { name: r.o.name, s: r.secs }); // said once when it begins, and again when it becomes another (the guards are dead: a safe gate)
  C.flags.retreat = kind; // cleared (false): a second time is a new one
}
