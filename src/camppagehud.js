// ---------- The page HUD: the Campaign's flight HUD as page elements over the canvas (card space-game-page-hud; Troy, 24 Nov 2026: "rebuild the Campaign's flight HUD as page elements over the game canvas, in the look of the agent board"; the mock is docs/hud-mock.html) ----------
// The canvas draws bold text and hard outlines, which cannot do soft panels or a good typeface; ordinary page elements styled with CSS can. This file is a VIEW: it reads the same pure functions the canvas HUD reads (campCruiserStatus, campSelList and
// campTdispDoing, the key table) and gives no orders. Ships, fights, the map and every rule stay as they are, and the canvas HUD is KEPT: the page HUD is behind one switch, OFF by default (CAMP.flags.pagehud: a row of the N panel, or the address flag ?pagehud=1).
// While it is on, the canvas parts it replaces are not drawn (campPageHudHides: the shield and hull plate, the Q CRUISER and W rows) and the lists and details that open under those rows open under the page panel instead (CAMP_CORNER_SHIFT, src/campcorner.js).
//   THE LANDINGS  1 the cruiser and the pilots (this file's first panel); 2 the goal and the stock (ore, missiles); 3 the hostiles, the friendlies and the pills in space. Each is a piece of CAMP_PAGEHUD.hides and a panel below.
//   THE RULES     no image files, no libraries, no web font (the typeface is the system one, two weights, 400 and 600: src/camppagehud.css); every key chip reads the key table (src/data_controls.js), no letter is written here;
//                 the HUD is updated 10 times a second at most (CAMP_PAGEHUD.every) and an element is written only when its value changed (a repainted label every frame was a large cost); sizes are em of one font size set from the canvas width
//   campPageHudOn()                    is the page HUD on: always, for a player (the flag CAMP.flags.pagehud is true in the table; no row of the N panel, nothing is remembered: card space-game-page-hud-default-on); off only by ?pagehud=0 (also off, false, no) in the address, for the tests and a comparison, or by a test setting the flag false; ?pagehud=1 is on whatever the flag says
//   campPageHudHides(id)               true when the page HUD has what the canvas shows under this name ('status', or a corner's id): the canvas leaves it out
//   campPageModel(C)                   PURE: what each panel shows now: { ship: { key, label, shield: { frac, n, show }, hull: {...} }, pilots: { key, items: [{ id, name, initial, digit, frac, color, on, pick }], doing, who },
//                                      goal: { label, value, frac (null: no meter), tone } | null, stock: { ore: { frac }, missiles: { n, cap, building, key } },
//                                      foes: { key, label, what, dir, km } | null (the nearest group of hostiles seen), friend: { key, label, name, frac, km } | null (a friendly is picked),
//                                      edge: { n, km, angle, x, y } | null (hostiles off the screen: the nearest group's arrow), fedges: [{ id, n, name, km, text, hot, angle, x, y }] (the ships you protect that are off the screen: one pill each, in game px, slid along the edge off each other and off the hostiles' pill; needs `view`), places: [{ name, x, y }] (the places in view, in game px; needs `view`: { x, y, zoom }) } }
//   campPageHudBuild(doc)              the elements, made once: { root, ship: {...refs} }
//   campPageHudPaint(R, M)             writes the model into the elements: only what changed
//   campPageHudSync(s, now)            the scene calls it every frame (src/campaignscene.js): at most 10 times a second it builds, places and paints the HUD, and takes it away when the switch is off or the scene is over; while a full card is up (the pause card, the H page, the N panel, Settings, the ready room) the panels are hidden, not taken away (campPageHudCovered)
const CAMP_PAGEHUD = {
  em: 0.0112,              // the HUD's font size: this share of the canvas width (about 1.1 percent), so it scales with the window
  every: 100,              // ms between two updates: 10 a second
  low: 0.6, crit: 0.3,     // a pilot's ring: the good colour, the warning colour under 60 percent of the hull, the hostile colour under 30
  addr: 'pagehud',         // the address flag: index.html?campaign=1&pagehud=0 draws the canvas HUD (tests and comparison only); =1 is on whatever the flag says
  memo: { s: null, v: null }, // the address as last read and its value (campPageHudAddrVal)
  pills: 6,                // the most place pills at once
  placeGap: 8,             // px: the clear space between a place's pill and the disc under it (card space-game-world-batch-fixes: the Sun's pill rested on its rim)
  placeSlide: 160,         // px: the most a place's pill is slid to get off a page panel; farther and it is not drawn (the world under the panel is hidden too)
  fedges: 4,               // the most pills at the edge for the ships you protect (card space-game-page-hud-friend-edge-pill): the nearest first
  kinds: 2,                // the most kinds of hostile the HOSTILES panel names (card space-game-b3-d-panel-cap-pill-goal; Troy's decision 7): the two most dangerous, then +N for the ships of the others
  first: { ids: ['fly', 'fire', 'boost', 'missile'] }, // the bottom key row (card space-game-page-hud-first-minute-chips made it a row of the first minute of mission 1.1; card space-game-bottom-row-enter-chip, Troy, 25 Nov 2026: it stays up all the time, in every mission, with a fourth chip, Enter and its verb): the ids of its first three chips are the key table's, in the order they sit
  hides: ['status', 'cruiser', 'fleet', 'goal', 'stock', 'hostiles', 'friendlies', 'sight', 'contact', 'places', 'keys', 'box:friendlies', 'box:fleet', 'box:hostiles', 'mother', 'post', 'chat', 'list'] // what the canvas leaves out while the page HUD is on: landing 1 (the cruiser panel and the pilots), 2 (the goal line and the wave line; the ore and missiles block), 3 (the rows of the HOSTILES and FRIENDLIES corners (their details stay, under the panels, except the friendlies' box and the W box of the pilots' pick, which the grown rings replace, and the hostiles' box, whose details are in the hostiles panel: box:friendlies, box:fleet, box:hostiles), the edge arrows of the hostiles and of the ships you protect (pills at the edge of the page: the hostiles' and a pill for each ship off the screen), the labels of the places in the world, the bottom key line)
};

// ---- the switch ----
function campPageHudAddrVal(search) { // the value of ?pagehud in the address, lower case: null when it is not there, '' for a bare ?pagehud (the last one counts); the page's own address is read again only when it changed (this is asked many times a frame)
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CAMP_PAGEHUD.memo;
    if (own && M.s === s) return M.v;
    let v = null; s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === CAMP_PAGEHUD.addr) v = eq < 0 ? '' : p.slice(eq + 1).trim().toLowerCase(); });
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return null; }
}
function campPageHudAddr(search) { return ['', '1', 'on', 'true', 'yes'].indexOf(campPageHudAddrVal(search)) >= 0; } // ?pagehud, ?pagehud=1, =on, =true, =yes: on whatever the flag says
function campPageHudAddrOff(search) { return ['0', 'off', 'false', 'no'].indexOf(campPageHudAddrVal(search)) >= 0; } // ?pagehud=0, =off, =false, =no: off whatever the flag says (the tests' and the comparison's way to the canvas HUD; not shown to a player)
const campPageHudOn = () => !campPageHudAddrOff() && ((typeof campFlag === 'function' && campFlag('pagehud')) || campPageHudAddr());
const campPageHudHides = id => CAMP_PAGEHUD.hides.indexOf(id) >= 0 && campPageHudOn();

// ---- the model (pure) ----
function campPageHudBar(d, id) { // a meter: its share, its word, and a percentage that shows ONLY while it is below 100 (card space-game-page-hud-3, option D of docs/hud-mock-2.html)
  const frac = d.frac, pct = Math.max(0, Math.min(99, Math.floor(frac * 100)));
  return { frac, pct, show: frac < 1, word: uiText('camp.corner.m.' + id) };
}
const campPageHudColor = frac => frac < CAMP_PAGEHUD.crit ? 'foe' : frac < CAMP_PAGEHUD.low ? 'warn' : 'good';
// a ring of the fleet row (a pilot or a ship you protect): the ring is the hull in the usual colours; what is INSIDE it is ONE switch (the flag 'pagedigit' of the N panel; Troy, 25 Nov 2026: the DIGIT, so the key is always on the screen; false: the initial);
// what is under it, only while its pick is open, is the name alone when the digit is inside (the initial inside: the digit and the name, "1 Wedge")
function campPageHudRing(name, number, frac, on, pick, alive) { // on: out in space (dim is resting: in the bay); alive: false only for a ship you protect that is lost (it is dark, and keeps its number)
  const digit = String(number), initial = String(name).charAt(0).toUpperCase() || digit, inner = typeof campFlag === 'function' && campFlag('pagedigit');
  return { name, initial, digit, text: inner ? digit : initial, under: inner ? name : digit + ' ' + name, frac, color: campPageHudColor(frac), on, alive, pick };
}
// the ships you protect as numbered rings: 2-GEN's pure list (card space-game-keys8-e-digit, src/camptarget.js campFriNumbered: { id, name, number, alive, hull, picked }); a ship that is lost keeps its number and is dark
function campPageHudShips(C) {
  const L = typeof campFriNumbered === 'function' ? campFriNumbered(C) : [];
  return L.map(e => Object.assign(campPageHudRing(String(e.name || ''), e.number, e.alive ? e.hull : 0, !!e.alive, !!e.picked, !!e.alive), { id: e.id }, e.field ? { color: 'ore' } : {})); // (a rock field, card space-game-orders-f3-enter-fits, is a ring in the ore colour: what the pilots go to mine)
}
// the cruiser's boost store (card space-game-cruiser-boost-flames; Troy, 26 Nov 2026): a thin third meter under Shields and Hull, the same language as the other two (a ring would be taken for a ship: the rings of this panel are the pilots and the ships you protect). Pale blue, white and bright while it boosts, dim pale blue with the word REFILLING when the store ran dry and the boost is locked (never amber: amber is for the ships you protect; card space-game-boost-row-locked-colour)
function campPageHudBoost(C) {
  const b = typeof campBoostStatus === 'function' ? campBoostStatus(C) : { frac: 1, on: false, locked: false };
  return { frac: b.frac, pct: Math.max(0, Math.min(99, Math.floor(b.frac * 100))), show: b.frac < 1, word: uiText('camp.corner.m.boost'), on: !!b.on, locked: !!b.locked, full: b.frac >= 1, pctText: b.locked ? uiText('camp.corner.m.refilling') : undefined };
}
// the cruiser's speed, a small readout under the Boost row (card space-game-cruiser-all-long-haul-effects; the Long Haul's speed dial, hud.js: SPEED 472): a word and the number in px/s, shown while the cruiser moves, brighter above its plain top speed (boosting or on a burn)
function campPageHudSpeed(C) {
  const c = typeof campFeelShip === 'function' ? campFeelShip(C) : C && C.carrier, sp = c ? Math.hypot(c.vx || 0, c.vy || 0) : 0, top = c && c.cockpit ? CAMP.cockpit.speed : c && c.kind !== 'carrier' && c.vmax > 0 ? c.vmax : typeof CAMP === 'object' && CAMP.carrier ? CAMP.carrier.speed : 0; // (the ship the player flies; its plain top speed: the cruiser's without the boost)
  const lab = !!c && !!c.cockpit && typeof campEffortOn === 'function' && campEffortOn(C); // in the lab (and a lab page) a flown fighter's speed is a bar that is always there (card space-game-thrust-builds-speed-bar)
  return { word: uiText('camp.corner.m.speed'), n: Math.round(sp), show: lab || sp >= 1, over: top > 0 && sp > top * 1.02, bar: lab, frac: top > 0 ? Math.max(0, Math.min(1, sp / top)) : 0 };
}
function campPageModel(C, view) {
  if (!C || !C.carrier) return null;
  const S = campCruiserStatus(C);
  const eye = typeof campEye === 'function' ? campEye(C) : C.carrier, fly = !!C.cockpit && !!eye && eye !== C.carrier; // fly: he holds the stick of a pilot's fighter (card space-game-fly-fighter-l1): the bars are the fighter's (it has no shield), the boost and the speed are the ship he flies (campBoostStatus, campFeelShip), and the cruiser he left is one small line
  const ship = { key: campCornerCap('zoomreset'), shield: fly ? (campPageHudSpeed(C).bar ? (typeof campFShieldOn === 'function' && campFShieldOn(C, eye) ? campPageHudBar({ frac: campFShieldFrac(eye) }, 'shield') : { frac: 0, pct: 0, show: false, word: uiText('camp.corner.m.shield'), pctText: uiText('camp.corner.m.noshield') }) : null) : campPageHudBar(S.shield, 'shield'), hull: campPageHudBar(fly ? { frac: eye.maxHp > 0 ? Math.max(0, Math.min(1, eye.hp / eye.maxHp)) : 0 } : S.hull, 'hull'), boost: campPageHudBoost(C), speed: campPageHudSpeed(C), cruiser: fly ? { tag: uiText('camp.corner.cruiserauto'), shield: campPageHudBar(S.shield, 'shield'), hull: campPageHudBar(S.hull, 'hull'), warn: !!S.hull.warn } : null }; // the cruiser he left, flying itself: two thin meters under a small tag (card space-game-b7-hud-q-cockpit; it was a line of small grey text)
  if (typeof campFleetQOn === 'function' && campFleetQOn(C)) { const pk = campFleetQPick(C); ship.fq = true; ship.pick = pk; ship.shield = pk && pk.shield != null ? campPageHudBar({ frac: pk.shield }, 'shield') : null; ship.hull = pk ? campPageHudBar({ frac: pk.hull }, 'hull') : ship.hull; ship.boost = null; ship.cruiser = null; } // fleet orders (lab, src/campfleetq.js): his own bars are at the bottom: the top left shows the ship picked with W or E (name, shield, hull, what it is doing), and hides when none is
  const rows = typeof campPanelDef === 'function' && campPanelDef('fleet') ? campPanelList(C, 'fleet').filter(r => r.who && r.who !== 'all') : [], stops = typeof campSelList === 'function' ? campSelList(C) : [], now = typeof campSelNow === 'function' ? campSelNow(C) : null;
  const items = rows.map((r, i) => {
    const e = stops.find(x => x.id === r.who) || (typeof campHalePickStop === 'function' && campHalePickStop(C, r.who)), lit0 = !!now && (now.kind === 'all' || now.id === r.who), lit = typeof campHalePickLit === 'function' ? campHalePickLit(C, r.who, lit0) : lit0, u = e && e.unit, up = !!u && u.hp > 0 && !u.gone, name = e ? e.name : campSelPilotName(null, String(r.who).replace(CAMP_SELPILOT, '')), frac = up ? campTdispHull(u).share : (typeof campRepairProgress === 'function' ? Math.max(0, campRepairProgress(C, String(r.who).replace(CAMP_SELPILOT, ''))) : 0); // a pilot in the bay (hurt, or in a pod): his ring refills as he mends (card space-game-chunk5-pod-eject)
    return Object.assign(campPageHudRing(name, i + 1, frac, up, lit, true), !up && typeof campRepairProgress === 'function' && campRepairProgress(C, String(r.who).replace(CAMP_SELPILOT, '')) >= 0 ? { color: 'good' } : {}, { id: r.who, speak: !!(typeof chatxSpeaking === 'function' && chatxSpeaking() && r.who === CAMP_SELPILOT + chatxSpeaking()), pulse: !!(view && view.pulse && u && view.pulse[u.id] > (view.now || 0)) }); // pulse: this pilot's shot ended a ship a moment ago (the kill's picture, src/campmoments.js: the ring brightens, 0.45 s); pick: the ring has its outline and the digit is lit (All pilots outlines every one: card space-game-w4-all-lit); on: out in space (dim is resting, in the bay)
  });
  const open = typeof campCornerPanelId === 'function' ? campCornerPanelId() || '' : '', ships = campPageHudShips(C), edge = campPageHudEdge(C, view), fedges = campPageHudFriendEdges(C, view, edge); // open: the pick that is open now, '' none (the rings of that group grow in place)
  if (edge) C.edgeSeen = true; // a wave has been off the screen (the hostiles' pill is up): the key row teaches Tab, the map, once (src/campteach.js, card space-game-b10-c10-teach-tab)
  C.edgeNow = !!edge; // and the pill is up NOW: the Tab chip stays lit only while it is, and goes dark once the wave is on the screen (card space-game-b12-c1-tab-chip-dark)
  const was = {}; if (edge) was.hostiles = true; fedges.forEach(f => { was[f.id] = true; }); // the pills that show now: the next look at the ships (view.was) keeps them a little longer (campEdgeOffscreen: no flicker at the edge)
  return { first: campPageHudFirst(C), ship, goal: campPageHudGoal(C), stock: campPageHudStock(C), foes: campPageHudFoes(C), mother: campPageHudMother(C), hint: campPageHudHint(C), edge: edge, fedges, was, places: campPageHudPlaces(C, view),
    we: typeof campWeOn === 'function' && campWeOn(C) ? { row: C.fq && (C.fq.mode === 'go' || C.fq.mode === 'defend' || C.fq.mode === 'dock' || C.fq.mode === 'with') ? (campFleetQRows().find(r => r.fq === C.fq.mode) || {}).id || '' : '' } : null, // W and E order the wing (src/campwemouse.js): the W E pill is not drawn, and the Q orders are a strip at the top left; row: the Q order in force
    pilots: { key: campCornerCap('who'), items, open: open === 'fleet' },
    friends: { key: campCornerCap('friendlies'), items: ships, open: open === 'friends', enter: ships.some(x => x.pick) ? campPageHudEnter(C, 'guard') : null } }; // enter: the Enter chip and Guard, while a ship you protect is picked
}

// the order Enter gives now, for the bottom row's fourth chip (card space-game-bottom-row-enter-chip; Troy, 25 Nov 2026): the SAME dry run the left panel's Enter chip asks (campPageHudEnter), here for all three verbs: Attack (a hostile picked), Guard (a friendly picked) and Form up (nothing picked); null while no order can be given (no pilot out and none to launch, nothing in sight to attack ...). The word is the left panel's (camp.corner.enter.attack and .guard) and the form-up row's (camp.corner.formup); the chip is the key table's order key
function campPageHudEnterNow(C) {
  if (typeof campSelOrder !== 'function' || !C) return null;
  const r = campSelOrder(C, 'engage', 'key', true); if (!r || !r.ok) return null;
  const verb = r.formup ? 'formup' : r.verb, key = campCornerCap('order'); if (!key) return null;
  return { key, word: uiText(verb === 'formup' ? 'camp.corner.formup' : 'camp.corner.enter.' + verb), verb };
}
// the bottom key row (cards space-game-page-hud-first-minute-chips and space-game-bottom-row-enter-chip; Troy, 25 Nov 2026): one dim row of key chips, each with a word (the arrows: fly, Space: fire, M: missile, and Enter with the verb it gives now, campPageHudEnterNow), UP ALL THE TIME in every mission (it was the first minute of mission 1.1 only: Troy, playing, asked for it to stay, with the fourth chip). It hides as the other panels do: the page HUD is drawn only in play and pause with the map closed, so a card, the briefing or the map covers it; and not when the hints are switched off (the tuning panel: it is a hint) or once the battle has a result. The caps are the key table's (campCornerCap of its ids), the words are the text keys camp.corner.chip.<id>; a key with no cap is left out. a is its strength (1: it no longer fades out; the dim is the view's); null when it is not shown. (The model keeps its first-minute name: the card names, the tests and the view call it `first`.)
function campPageHudFirst(C) {
  const F = CAMP_PAGEHUD.first;
  if (!C || C.result || (typeof campFlag === 'function' && !campFlag('hints'))) return null;
  const items = (typeof campTeachChips === 'function' ? campTeachChips(C) : []).concat(F.ids.map(id => ({ id, key: campCornerCap(id), word: uiText('camp.corner.chip.' + (id === 'missile' && typeof campZvOn === 'function' && campZvOn(C) && typeof campCockpitFlown === 'function' && campCockpitFlown(C) ? 'volley' : id)) })).filter(x => x.key)), en = campPageHudEnterNow(C); // a teaching chip is lit at the left end while its moment lasts (src/campteach.js, card space-game-chunk12-teach-q)
  if (en) items.push({ id: 'enter', key: en.key, word: uiText('camp.corner.enter.doit'), verb: en.verb }); // (card space-game-orders-f3-enter-fits, mock F: the bottom row's Enter says DO IT; the verb it will do is in the sentence line and the tip, src/camporderline.js, and in the left panel's own Enter chip) // a fourth chip, Enter and its verb, only while an Enter action is available; it follows the pick (card space-game-bottom-row-enter-chip)
  if (typeof campCockpitOn === 'function' && campCockpitOn() && (C.cockpit || C.ships.some(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked))) items.push({ id: 'cockpit', key: campCornerCap('cockpit'), word: (() => { const nx = typeof campCockpitNext === 'function' ? campCockpitNext(C, 1) : null; return nx && nx.kind === 'fighter' ? uiText(C.cockpit ? 'camp.corner.chip.cockpitnext' : 'camp.corner.chip.cockpittake', { name: nx.name }) : uiText(C.cockpit ? 'camp.corner.chip.cockpitback' : 'camp.corner.chip.cockpit'); })() }); // (the chip names where the next C press goes: Take Wedge from the cruiser, Next Biggs while he flies, Hand back before the cruiser; card space-game-control-changes-clear) // C takes the stick of a pilot's fighter, and hands it back (card space-game-fly-fighter-l1), while the switch is on and a pilot is out
  const lights = typeof campTeachLights === 'function' ? campTeachLights(C) : {}; items.forEach(x => { if (lights[x.id]) { x.lit = true; x.note = lights[x.id]; } }); // a chip of the row lit where it stands, with its note (src/campteach.js)
  if (typeof campKeysShortOn === 'function' && campKeysShortOn()) { const short = campKeysShortRow(items); return short.length ? { items: short, a: 1 } : null; } // THE SHORT ROW (Troy, 18 Dec 2026: "the below keys.. too many. tab, and esc to get more options"; src/campkeysshort.js, ?keysshort=0): Tab and Esc, and a chip that is his to act on now
  return items.length ? { items, a: 1 } : null;
}

// the goal (landing 2): the objective sentence of the level (campObjective: the first objective not done yet, so a second one shows only when it is the next thing to do) split at its colon into a label and a value ("Mine ore: 120 of 450." is "Mine ore" and
// "120 / 450"), with a meter when the objective is counted (campObjectives: got of need, and a value to show); no wave count (the wave line is gone). null when the level has no goal line (nothing is drawn)
function campPageHudGoal(C) {
  const full = typeof campObjective === 'function' ? campObjective(C) : ''; if (!full) return null;
  const objs = C.L && C.L.objectives && typeof campObjectives === 'function' ? campObjectives(C) : null, o = objs ? objs.find(x => !x.done) : null, i = full.indexOf(': ');
  const label = i > 0 ? full.slice(0, i) : full.replace(/\.$/, ''), value = i > 0 ? full.slice(i + 2).split(/\.\s/)[0].replace(/\.$/, '').replace(/ of /, ' / ') : '', need = o && o.need >= 1 && value ? o.need : 0; // a meter when the objective is counted (it has a value to show)
  const clamp = x => Math.max(0, Math.min(1, x)); // ghost: the ore aboard toward a sale, as a faint fill after the ore sold (card space-game-12-goal-sold-aboard); null for every other goal
  const g = { label, value, frac: need ? clamp(o.got / need) : null, ghost: need && o.aboard > 0 ? clamp((o.got + o.aboard) / need) : null, tone: o && (o.type === 'ore' || o.type === 'cashin') ? 'ore' : 'good' };
  return typeof campQuietGoal === 'function' ? campQuietGoal(C, g) : g; // THE QUIET SCREEN (src/campquiet.js, CAMP.flags.quiet and qgoal): in the lean Missions 1.1 and 1.2 the box says what to do now; anywhere else, and with the switch off, g itself
}
// the stock (landing 2): the ore as a meter, the missiles as one pip each with the reload key's chip (the key table's). The credits are not shown in flight
// the build under way (card space-game-page-hud-reload-progress; Troy, 25 Nov 2026): how far the missile being built is, 0 to 1 (C.reloadAt is when it is done, the build time is campReload(C), CAMP.missile.reload: nothing typed here; src/campmissilebuild.js), 0 when none is building. The next empty pip fills with it and turns solid when it lands; queued (C.queued) is the builds waiting behind it, shown as +N to the right of the pips. What R does, its cost and its time are not touched
function campPageHudReloadFrac(C) {
  if (!(C.reloadAt > 0)) return 0;
  const total = typeof campReload === 'function' ? campReload(C) : CAMP.missile.reload;
  return total > 0 ? Math.max(0, Math.min(1, 1 - (C.reloadAt - C.t) / total)) : 1;
}
// the ore's meter, with THE SHIELD'S RESERVE marked on it (Troy, 17 Dec 2026): reserve is where the line stands (the share of the bay that CAMP.ore.reserve is; 0: no line), low: the store is down to it (the fill is the shield's colour: what is left is the shield's), so the player sees why the missiles stopped
const campPageHudOre = S => { const cap = S.ore.cap, f = x => cap > 0 ? Math.max(0, Math.min(1, x / cap)) : 0; return { frac: f(S.ore.n), full: !!S.ore.full, word: uiText('camp.corner.m.ore'), reserve: f(S.ore.reserve || 0), low: !!S.ore.low }; };
function campPageHudStock(C) {
  const S = campCruiserStatus(C), M = S.missiles, zv = typeof campZvStock === 'function' ? campZvStock(C) : null; // a flown fighter with the Z volley on: the pulse charge where the missiles were (src/camplockon.js)
  if (C && C.onefight && !C.onefight.game && typeof campOneFightVance === 'function' && !campOneFightVance(C) && typeof campCockpitFlown === 'function' && campCockpitFlown(C)) return { ore: campPageHudOre(S), missiles: { n: 0, cap: 0, building: false, loading: false, progress: 0, queued: 0, key: '', word: 'GUN ONLY' } }; // the one-fight test with the fighter before Vance's (src/camponefight.js): no volley, and not the cruiser's missiles: no pips, two words
  if (zv) return { ore: campPageHudOre(S), missiles: { n: zv.n, cap: zv.cap, building: zv.building, loading: false, progress: zv.progress, queued: 0, key: '', word: zv.noOre ? 'NO ORE' : 'PULSES' } };
  return { ore: campPageHudOre(S), missiles: { n: M.n, cap: M.cap, building: M.state === 'building', loading: M.state === 'building' || Math.floor(C.queued || 0) > 0, progress: campPageHudReloadFrac(C), queued: Math.max(0, Math.floor(C.queued || 0)), key: campCruiserMissileKey(), word: uiText('camp.corner.m.missiles'), hold: M.state === 'noore' } }; // hold: the builds have stopped for want of ore over the reserve (the word Missiles turns amber)
}

// the hostiles (landing 3): drawn ONLY when a hostile is seen: the nearest group, what it is ("3 Skiffs" or "6 hostiles", the sight's own words), where (a compass point, the sight's words) and how far
// the mothership's hull (card space-game-b3-c-radio-panel; the cloud brief 3, Troy: item 5): the canvas drew its bar and the word MOTHERSHIP at the top centre, under the column of lines, for as long as it lives; now a hull meter in the hostiles panel, in the aliens' violet, with the same word: { frac, pct, show, word } or null when there is none. The panel is up for it
// even when no hostile is seen yet or none is picked (the canvas bar was there at once), as its own group: campPageHudFoesAlone
const campPageHudMotherShip = C => (C && C.ships ? C.ships.find(u => u.kind === 'mother' && u.hp > 0) : null) || null;
function campPageHudMother(C) {
  const m = campPageHudMotherShip(C); if (!m) return null;
  return Object.assign(campPageHudBar({ frac: Math.max(0, Math.min(1, m.hp / (m.maxHp || m.hp || 1))) }, 'hull'), { word: uiText('camp.ui.mother') });
}
function campPageHudFoesAlone(C) {
  const m = campPageHudMotherShip(C); if (!m || !C.carrier) return null;
  const c = campEye(C), g = { kinds: { mother: 1 }, x: m.x, y: m.y, dist: Math.hypot(m.x - c.x, m.y - c.y) };
  return { key: campCornerCap('hostiles'), label: uiText('camp.corner.hostiles'), enter: campPageHudEnter(C, 'attack'), what: campPageHudWhat(g.kinds, typeof campSightKnown === 'function' ? campSightKnown(C, g.x, g.y) : false), dir: campSightDir(g.x - c.x, g.y - c.y), km: uiText('camp.tdisp.km', { km: campNavKm(g.dist) }), target: null };
}
// the second line of the goal panel (item 10 of the brief): what the canvas wrote under the goal at the top centre in amber, the hint to dock where an outpost is in reach and worth it (ore to sell, a hurt hull) and the retreat line when the hull is low with no ship left
// (src/campoutpost.js: the same functions the canvas asked: campRetreat, campDockHint): { text, tone: 'warn' (the dock hint) | 'foe' (the retreat) } or null
function campPageHudHint(C) {
  if (!C) return null;
  const rt = typeof campRetreat === 'function' ? campRetreat(C) : null; if (rt && rt.line) return { text: rt.line, tone: 'foe' };
  const rn = typeof m1deployGoalLine === 'function' ? m1deployGoalLine(C) : ''; if (rn) return { text: rn, tone: 'warn' };   // Mission 1's runner, while he runs: "Catch the runner before he warns the others" (src/m1deploy.js; Troy, 19 Dec 2026)
  // the sell-ore goal (card space-game-sell-goal-aboard-line; Troy, 26 Nov 2026: 0 / 160 beside a full faint bar reads like a bug): while the goal on the panel is the sale and ore is aboard, the one second line says how much and what to do, wherever the cruiser is (the old
  // "Q  dock at the Works" showed only within CAMP.outpost.range (280 px) of the outpost: far off, with the ore aboard, the panel said nothing); the dock's key is a chip (the key table's: campKeyVar('yardkey'))
  const sale = C.L && C.L.objectives && !C.result && !C.docked && typeof campObjectives === 'function' ? campObjectives(C).find(x => !x.done) : null;
  if (sale && sale.type === 'cashin' && sale.aboard >= 1) { const k = typeof campKeyVar === 'function' ? String(campKeyVar('yardkey') || '') : ''; return { text: uiText('camp.hud.aboard', { n: sale.aboard }), tone: 'warn', key: k.length <= 6 ? k : '' }; }
  const nr = typeof campDockHint === 'function' ? campDockHint(C) : ''; if (nr) return { text: nr, tone: 'warn' };
  const sp = typeof campSupplyHud === 'function' ? campSupplyHud(C) : null; if (sp && sp.line) return { text: sp.line, tone: 'warn' }; // the supply ship's countdown and, on station, its shield and the time it stays (src/campsupply.js; the dock hint above comes first when docking is worth it)
  const go =typeof campBeatGoHint === 'function' ? campBeatGoHint(C) : ''; return go ? { text: go, tone: 'warn' } : null; // mission 1.1's opening hint ("Stay with the transport: Q, Fly to the goal"): its own place, so the radio's story lines never push it out (card space-game-chunk2-opening-hint)
}
// 3.1's scout (card space-game-fighter-job-31, src/campscout.js): while nothing hostile is in sight and a fighter of yours has revealed the wave a scan ring will call, the hostiles panel says so: the group is named "Scouted", with how many and of what, the side
// it will come from and how far; dimmed (the class scout) until the wave is real. Real hostiles in sight, or a picked target, come first as always.
function campPageHudFoesScout(C) {
  const r = typeof campScoutReveals === 'function' && C && C.carrier ? campScoutReveals(C)[0] : null; if (!r) return null;
  const c = campEye(C);
  return { key: campCornerCap('hostiles'), label: uiText('camp.hud.scouted'), enter: null, what: campPageHudWhat(r.kinds, true), dir: campSightDir(r.x - c.x, r.y - c.y), km: uiText('camp.tdisp.km', { km: campNavKm(Math.hypot(r.x - c.x, r.y - c.y)) }), target: null, scout: true };
}
function campPageHudFoes(C) {
  const gs = typeof campSightGroups === 'function' ? campSightGroups(C, true) : [], t = campPageHudTarget(C); if (!gs.length && !t) return campPageHudFoesAlone(C) || campPageHudFoesScout(C);
  const c = campEye(C), g = gs[0] || { kinds: { [t.u.kind]: 1 }, x: t.u.x, y: t.u.y, dist: Math.hypot(t.u.x - c.x, t.u.y - c.y) }; // a picked ship nothing groups (a tower: always seen) is its own group
  return { key: campCornerCap('hostiles'), label: uiText('camp.corner.hostiles'), enter: campPageHudEnter(C, 'attack'), what: campPageHudWhat(g.kinds, typeof campSightKnown === 'function' ? campSightKnown(C, g.x, g.y) : false), dir: campSightDir(g.x - c.x, g.y - c.y), km: uiText('camp.tdisp.km', { km: campNavKm(g.dist) }), target: t };
}
// how dangerous a kind of hostile is, read from the game's own tables (card space-game-b3-d-panel-cap-pill-goal): its hull (a rival ship's: hull and shield) times what one volley takes off: a shot's damage times the shots of a spread, or a torpedo boat's torpedoes' damage times its tubes; 0 for a kind no table has
function campPageHudDanger(kind) {
  const B = CAMP.torpedo && CAMP.torpedo.boats[kind], R = CAMP.rival && CAMP.rival.kinds[kind], P = CAMP.pirate && CAMP.pirate.kinds[kind], A = typeof PIRATES === 'object' ? PIRATES[kind] : null, spread = row => (row && row.spread) || 1;
  if (B) return B.hp * CAMP.torpedo.torp.dmg * B.tube.n;
  if (R) return (R.hull + (R.shield || 0)) * R.dmg * spread(typeof PIRATES === 'object' ? PIRATES[R.base] : null);
  if (P) return P.hp * P.dmg * spread(typeof PIRATES === 'object' ? PIRATES[P.base] : null);
  return A ? A.hp * A.dmg * spread(A) : 0;
}
// what the hostiles panel says the group is: at most CAMP_PAGEHUD.kinds kinds, the most dangerous (campPageHudDanger; the more of them, then the name, when they are as dangerous), in the order the sight and the radio give them (the most of them first), then +N, the ships of the kinds left out ("4 Skiffs, 2 Cutters +3"). The radio's call (campSightWhat) keeps every kind; with the kinds not known ("6 hostiles") the sight's own words
function campPageHudWhat(kinds, named) {
  if (!named) return campSightWhat(kinds, named);
  const ks = Object.keys(kinds).sort((a, b) => campPageHudDanger(b) - campPageHudDanger(a) || kinds[b] - kinds[a] || (a < b ? -1 : 1)), keep = ks.slice(0, CAMP_PAGEHUD.kinds), rest = ks.slice(keep.length).reduce((n, k) => n + kinds[k], 0);
  const shown = keep.sort((a, b) => kinds[b] - kinds[a] || (a < b ? -1 : 1)).map(k => uiText('camp.sight.kind.' + (kinds[k] === 1 ? 'one' : 'many'), { n: kinds[k], kind: campSightKindName(k) })).join(', ');
  return rest > 0 ? shown + ' ' + uiText('camp.sight.more', { n: rest }) : shown;
}
// the picked target's details (card space-game-page-hud-target-details; Troy, 25 Nov 2026): what the canvas box of the HOSTILES showed (it is hidden while the page HUD is on), as meters in the look of the cruiser's: its hull, its shield (a word saying "no shield" when it has none) and what it is doing, in a few words (campTdispDoing: "Attacking the cruiser"). The ship the canvas box shows: the target held, or the ship an order's list is on (campTcornerInfo 'host'); null when there is none, and the panel is its short form
// the picked target's flat-cut picture (card space-game-page-hud-target-picture; Troy's decision 8 of the ship look): { kind, side } of the ship's look (src/shiplook.js: a pirate pink, an alien violet), drawn as an inline SVG by slookPicSvg (src/shiplookpic.js), while the new look's switch is on; null (no picture) with it off or for a kind the table has no row for
function campPageHudTargetPic(u) { return u && typeof slookOn === 'function' && slookOn() && typeof slookPicSvg === 'function' && SLOOK.K[u.kind] ? { kind: u.kind, side: slookSide(u, false) } : null; }
function campPageHudTarget(C) {
  const info = typeof campTcornerInfo === 'function' ? campTcornerInfo(C, 'host') : null, sub = info && info.subject, u = sub && sub.side === 'hostile' ? sub.u : null; if (!u || !(u.hp > 0)) return null;
  const sh = typeof campTdispShield === 'function' ? campTdispShield(C, u) : null, doing = typeof campTdispDoing === 'function' ? String(campTdispDoing(C, u) || '') : '';
  const hb = campPageHudBar({ frac: campTdispHull(u).share }, 'hull'); if (C.onefight && !C.onefight.game && hb && hb.pct === 0) hb.pct = 1; // (the one-fight test: a raider left with a sliver by the cruiser's weak guns is alive: 1 percent, not 0)
  return { id: u.id, u, pic: campPageHudTargetPic(u), hull: hb, shield: sh ? campPageHudBar({ frac: sh.share }, 'shield') : null, noshield: sh ? '' : uiText('camp.tdisp.noshield'), doing: doing.charAt(0).toUpperCase() + doing.slice(1) };
}
// the Enter chip and the word of the order Enter gives now: the SAME function the key runs (campSelOrder 'engage', asked as a dry run: it gives no order), so the word is the order model's, the chip is the key table's; shown with a picked hostile (attack) or a picked friendly (guard); with nothing picked Enter forms up and there is no hint
function campPageHudEnter(C, verb) {
  if (typeof campSelOrder !== 'function' || !C) return null;
  const r = campSelOrder(C, 'engage', 'key', true); if (!r || r.formup || r.verb !== verb) return null;
  return { key: campCornerCap('order'), word: uiText('camp.corner.enter.' + verb), verb };
}
// hostiles off the screen: ONE pill at the edge with an arrow, the count and how far (the nearest group's arrow, src/campsight.js); null when none is off the screen or the camera is not known
function campPageHudEdge(C, view) {
  if (!view || typeof campSightArrows !== 'function') return null;
  const a = campSightArrows(C, { x: view.x, y: view.y }, campPageW(), campPageH(), view.zoom > 0 ? view.zoom : 1, { was: view.was || {} })[0]; if (!a) return null; // the pill's own rule: off the screen only (card space-game-edge-pills-position), no HUD rectangles
  const km = uiText('camp.tdisp.km', { km: campNavKm(a.dist) }), z = campPageHudPillSize(a.n + ' \u00b7 ' + km), px = Math.max(z.w / 2 + 6, Math.min(campPageW() - z.w / 2 - 6, a.x)), py = Math.max(z.h / 2 + 6, Math.min(campPageH() - z.h / 2 - 6, a.y)); // where the pill's middle ends up (whole on the screen): the arrow points at the group from there
  return { n: a.n, km, angle: Math.atan2(a.ty - py, a.tx - px), x: a.x, y: a.y, tx: a.tx, ty: a.ty }; // tx, ty: where the group is on the screen (a pill slid along the edge turns to it)
}
// a pill's size in game px, from its words (no DOM at the model: the font is CAMP_PAGEHUD.em of the width, the pill's .86 em; about .6 em a letter, its padding and the arrow; the height is the line and the padding, 2.6 of its em, as measured in a browser)
// the size of the view the pills are placed in, game px: 1280 by 720, or the window's shape while the flight has taken it (src/fillwindow.js: the page HUD lies over the WHOLE canvas, so its pills use the whole view and the camera's own scroll)
const campPageW = () => typeof fillW === 'function' ? fillW() : W, campPageH = () => typeof fillH === 'function' ? fillH() : H;
const campPageHudSafeTop = () => (typeof fillOy === 'function' ? fillOy() : 0); // where the canvas HUD's 1280 by 720 safe area starts under the canvas's top, game px: 0 unless the flight has taken a taller window's shape (src/fillwindow.js); the page panels are measured from the canvas's top, the canvas's own lines from the safe area's
const campPageHudPillSize = text => { const em = W * CAMP_PAGEHUD.em * 0.86; return { w: (String(text).length * 0.6 + 3.4) * em, h: 2.6 * em }; };
// the pills at the edge keep clear of each other (card space-game-page-hud-friend-edge-pill): in order, the first keeps its place; each next one that would touch one put before it (the fixed ones first: the hostiles' pill) slides ALONG the border, the nearer way first, until it touches none (campEdgeT and campEdgeAt, src/campedgespread.js). items [{ x, y, w, h }], fixed [{ x, y, w, h }] (centres); returns [{ x, y, moved }]: the centre of each, kept whole on the screen (half its width and 6 px in from the sides, half its height and 6 from the top and bottom; a pill is as wide as its words)
// floor (h28, 13 Dec 2026: the pills lay ON the bottom key row at 1280 by 633, hiding its key words; the row is nearly as wide as the window there, so there is nowhere along the foot to slide to): the y no pill goes under, the key row's top. The pills' whole area ends there.
function campPageHudEdgeFit(items, fixed, floor) {
  const foot = floor > 0 && floor < campPageH() ? floor : campPageH();
  const m = CAMP.nav.arrow.margin, pad = 4, step = 6, clamp = (p, it) => ({ x: Math.max(it.w / 2 + 6, Math.min(campPageW() - it.w / 2 - 6, p.x)), y: Math.max(it.h / 2 + 6, Math.min(foot - it.h / 2 - 6, p.y)) }), can = typeof campEdgeT === 'function' && typeof campEdgeAt === 'function';
  const box = (p, it) => [p.x - it.w / 2, p.y - it.h / 2, p.x + it.w / 2, p.y + it.h / 2], meets = (a, b) => a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad;
  const taken = (fixed || []).map(it => box(it, it)), per = 2 * ((campPageW() - 2 * m) + (campPageH() - 2 * m));
  return items.map(it => {
    const p0 = clamp(it, it), t0 = can ? campEdgeT(p0.x, p0.y, campPageW(), campPageH(), m) : 0; let pick = null;
    for (let d = 0; d <= (can ? per / 2 : 0) && !pick; d += step) for (let s = 0; s < (d ? 2 : 1) && !pick; s++) {
      const p = d ? clamp(campEdgeAt(t0 + (s ? -d : d), campPageW(), campPageH(), m), it) : p0, b = box(p, it);
      if (!taken.some(r => meets(b, r))) pick = { x: p.x, y: p.y, moved: d > 0, b };
    }
    const r = pick || { x: p0.x, y: p0.y, moved: false, b: box(p0, it) }; taken.push(r.b); return { x: r.x, y: r.y, moved: r.moved };
  });
}
// the rectangles the page's edge pills and panels stand on, [x0, y0, x1, y1] in the canvas HUD's 1280 by 720 numbers (the page's own px less where the safe area starts: sox, soy), for the canvas's goal label: "Proxima d 707 km" in gold keeps out of them (card space-game-b12-c2-3-pills, BRIEF 12 chunk 3: in 2.2 it stood under the hostiles' pill at the right edge, and under the HOSTILES panel). M: the model, PC: where its pills ended up (campPageHudEdgesClear), PR: the panels' rectangles { x, y, w, h } (campPageHudPanelRects)
function campPageHudPillBoxes(M, PC, PR, sox, soy) {
  const out = [], box = (x, y, w, h) => out.push([x - w / 2 - (sox || 0), y - h / 2 - (soy || 0), x + w / 2 - (sox || 0), y + h / 2 - (soy || 0)]);
  if (M && M.edge && PC && PC.edge) { const z = campPageHudPillSize(M.edge.n + ' \u00b7 ' + M.edge.km); box(PC.edge.x, PC.edge.y, z.w, z.h); }
  ((PC && PC.fedges) || []).forEach((p, i) => { const f = M && M.fedges && M.fedges[i]; if (f) { const z = campPageHudPillSize(f.text); box(p.x, p.y, z.w, z.h); } });
  (PR || []).forEach(q => box(q.x, q.y, q.w, q.h));
  return out;
}
// does the page have the hostiles' pill now? (the last model: s.pageHud.last.edge): the canvas's amber goal arrow for the nearest hostile (src/campaignscene.js paintHud: "Pirate 201 km") is not drawn then, the pill carries it (card space-game-edge-pills-position)
function campPageHudHasFoePill(s) { const L = s && s.pageHud && s.pageHud.last; return !!L && !!L.edge; }
// does the page have a pill for this ship now? (the last model the scene's sync wrote, 10 a second: s.pageHud.last.fedges): the canvas's amber goal arrow (src/campaignscene.js paintHud) is not drawn for a ship that has one
function campPageHudHasPill(s, id) { const L = s && s.pageHud && s.pageHud.last; return !!id && !!L && Array.isArray(L.fedges) && L.fedges.some(f => f.id === id); }
// the pills at the edge keep clear of the page's PANELS too (card space-game-goal-panel-hides-text; Troy, playing 1.2: the hostiles' pill stood on the text of the HOSTILES panel at the right edge): the hostiles' pill and the ships' pills are fitted once more, in that order, against the rectangles of the panels that are
// up (panels: [{ x, y, w, h }], centres, game px: the page's own, read from the elements in campPageHudSync), each sliding along the border off them (campPageHudEdgeFit) and turning to its ship from where it ends. M: the model (edge, fedges); returns { edge: { x, y, angle } | null, fedges: [{ x, y, angle }] } in the same order.
function campPageHudEdgesClear(M, panels, floor) {
  const items = [], z = t => campPageHudPillSize(t);
  if (M && M.edge) items.push(Object.assign({ x: M.edge.x, y: M.edge.y, tx: M.edge.tx, ty: M.edge.ty, angle: M.edge.angle }, z(M.edge.n + ' \u00b7 ' + M.edge.km)));
  ((M && M.fedges) || []).forEach(f => items.push(Object.assign({ x: f.x, y: f.y, tx: f.tx, ty: f.ty, angle: f.angle }, z(f.text))));
  const put = campPageHudEdgeFit(items, panels || [], floor), out = items.map((it, i) => ({ x: put[i].x, y: put[i].y, angle: it.tx != null ? Math.atan2(it.ty - put[i].y, it.tx - put[i].x) : it.angle })); // every pill points at its ship from where it ends (card space-game-edge-pills-position)
  return { edge: M && M.edge ? out[0] : null, fedges: out.slice(M && M.edge ? 1 : 0) };
}
// the band of a radio scene's words while it stands over the flight (the portrait, the name and the line under the goal panel: src/m1scene.js, src/avatarboxdraw.js), as a panel's rectangle { x, y, w, h } (centre, the page's game px: the safe
// area's numbers plus where it starts, sox and soy); null when no line is up, or in a cinematic (the words sit low there and the HUD is off). A place's pill and the radio note keep clear of it as they do of a panel: "Luna" stood on the
// speaker's role and "Flying Hale" on his words at a mission's start (night card space-game-night-polish-12dec). Picture only.
function campPageHudTalkRect(s, sox, soy) {
  const S = s && s.m1s, b = S && S.band; if (!S || S.low !== false || !b || !(b.alpha > 0.01) || !(b.displayWidth > 0) || !(b.displayHeight > 0)) return null;
  if (typeof lookRadioRect === 'function') { const q = lookRadioRect(S); if (q) return { x: q.x + (sox || 0), y: q.y + (soy || 0), w: q.w, h: q.h }; } /* the radio as comic panels (src/lookradio.js): the panel stands taller than the band, so the card's own rectangle is the one to keep clear of */
  return { x: b.x + (sox || 0), y: b.y + (soy || 0), w: b.displayWidth, h: b.displayHeight };
}
// where the panels at the top left (the ship panel, the sentence line under it, the open Q list) and at the top right (the stock, the hostiles) stand, in the safe area's numbers: { l, r: where the room between them starts and ends, left: [[x0, y0, x1, y1]] the left ones }. The speaker's box
// stands in that room (src/avatarboxdraw.js avbFollow) and the window beside it goes under the left ones (src/m1look.js m1lookCommRect): those are canvas pictures and these panels lie over the canvas (15 Dec 2026, a screen walk). ?talkroom=0 leaves both where they were. Picture only.
function campPageHudCols(R, r, k, sox, soy) {
  try { if (typeof location === 'object' && location && /[?&]talkroom=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) return null; } catch (e) { /* no address */ }
  const box = P => { const el = P && P.el; if (!el || (el.style && el.style.display === 'none') || typeof el.getBoundingClientRect !== 'function') return null; const b = el.getBoundingClientRect(), x0 = (b.left - r.left) / k - sox, y0 = (b.top - r.top) / k - soy; return b.width > 0 && b.width < r.width * 0.6 ? [x0, y0, x0 + b.width / k, y0 + b.height / k].map(v => Math.round(v)) : null; };
  const left = [R.ship, R.sent, R.list].map(box).filter(Boolean), right = [R.stock, R.foes].map(box).filter(Boolean);
  return { l: Math.max(-sox, ...left.map(b => b[2])), r: Math.min(W + sox, ...right.map(b => b[0])), left };
}
// the bottom key row kept inside the window (night 13 Dec, a watch-through at 1440 by 800: with the teaching chips added, Tab, E and their notes, the row ran past the window's left edge and cut the Q chip): the spacing between the chips closes first
// (from gap to minGap, em), then the whole row is drawn smaller (scale, never under minScale), anchored at its bottom right corner where it stands. Nothing it says is changed. Pure: w is the row's width in px with the full gap and no scale, avail the px it may take, gaps the spaces between its chips, em the row's font size in px
const CAMP_PAGEHUD_ROWFIT = { gap: 1.2, minGap: 0.55, minScale: 0.6, edge: 1.1 }; // gap is .ph-first's own (src/camppagehud.css); edge: the row's margin from each side of the window, em (its right: 1.1em)
function campPageHudRowFit(w, avail, gaps, em) {
  const F = CAMP_PAGEHUD_ROWFIT; if (!(w > avail) || !(avail > 0)) return { gap: F.gap, scale: 1 };
  const per = gaps > 0 && em > 0 ? gaps * em : 0, need = w - avail;
  if (per && F.gap - need / per >= F.minGap) return { gap: Math.floor((F.gap - need / per) * 100) / 100, scale: 1 };
  const tight = w - (per ? per * (F.gap - F.minGap) : 0);
  return { gap: per ? F.minGap : F.gap, scale: Math.max(F.minScale, Math.floor(avail / tight * 1000) / 1000) };
}
function campPageHudRowFitPaint(R, width, fs) { // the view: the row's layout width (offsetWidth: the scale is a transform, it does not change it) brought back to the full gap, then fitted
  const el = R && R.first && R.first.el; if (!el || el.style.display === 'none' || !(el.offsetWidth > 0) || !(fs > 0)) return;
  const F = CAMP_PAGEHUD_ROWFIT, gaps = Math.max(0, R.first.items.filter(it => it.el.style.display !== 'none').length - 1), cur = el._ph && el._ph.gap ? parseFloat(el._ph.gap) : F.gap;
  const fit = campPageHudRowFit(el.offsetWidth + gaps * (F.gap - cur) * fs, width - 2 * F.edge * fs - 2, gaps, fs);
  campPageHudSet(el, 'gap', fit.gap + 'em'); campPageHudSet(el, 'transform', fit.scale < 1 ? 'scale(' + fit.scale + ')' : '');
}
// the bottom key row's top, game px from the canvas's top (the pills' floor: campPageHudEdgeFit); 0 when the row is not up
function campPageHudKeyRowLeft(R, r, k) { // where the key row at the bottom right starts, in the canvas's game px (0: it is not up): the speaker's box at the foot keeps clear of it (src/campspeechlow.js campSpeechLowCap)
  const el = R && R.first && R.first.el; if (!el || (el.style && el.style.display === 'none') || typeof el.getBoundingClientRect !== 'function' || !(k > 0)) return 0;
  const rc = el.getBoundingClientRect(); return rc.width > 0 ? (rc.left - r.left) / k : 0;
}
function campPageHudKeyRowTop(R, r, k) {
  const el = R && R.first && R.first.el; if (!el || (el.style && el.style.display === 'none') || typeof el.getBoundingClientRect !== 'function' || !(k > 0)) return 0;
  const rc = el.getBoundingClientRect(); return rc.height > 0 ? (rc.top - r.top) / k : 0;
}
// the player's own bars at the foot of the safe area (and the target's under them: src/camphealth.js, src/camptbars.js), as a panel's rectangle { x, y, w, h } (centre, the page's game px); canvas bars are not the page's elements, so the pills did not know them. null while they are not drawn
function campPageHudBarsRect(s, sox, soy) {
  if (!s || s.mode !== 'play' || s.mp || typeof campHealthBarsOn !== 'function' || !campHealthBarsOn() || typeof campHealthGeom !== 'function') return null;
  const sz = typeof campHealthSize === 'function' ? campHealthSize() : 1, G = campHealthGeom(sz, 'left'), T = typeof campTBarsOn === 'function' && typeof campTBarsGeom === 'function' && campTBarsOn(s.camp) ? campTBarsGeom(sz) : null;
  if (typeof campHealthMineShown === 'function' && !campHealthMineShown(s.camp)) return T ? { x: T.x + T.w / 2 + (sox || 0), y: T.y + T.h / 2 + (soy || 0), w: T.w, h: T.h } : null; // (his own are not drawn while the crew tabs have them: src/campspeechlow.js; the target's alone, where a battle has them)
  const x0 = Math.min(G.x, T ? T.x : G.x), x1 = Math.max(G.x + G.w, T ? T.x + T.w : 0), y0 = G.y, y1 = T ? T.y + T.h : G.y + G.h;
  return { x: (x0 + x1) / 2 + (sox || 0), y: (y0 + y1) / 2 + (soy || 0), w: x1 - x0, h: y1 - y0 };
}
// the rectangles of the panels that are up now, in game px as centres { x, y, w, h }: every element of the root that is a panel (ph-p), not a pill (the edge pills and the place pills), shown; a rectangle as wide as the screen is no panel (a stand-in page's)
// The Q order line: the thin dim line along the very top (ph-qamb) is no panel, but the framed strip at the top left it becomes where W and E order the wing (ph-qamb ph-qwe) IS one: an edge pill lay on "3 With me" and "0 Dock" (night walk, 18 Dec 2026).
function campPageHudPanelRects(R, r, k) {
  const out = [], els = R && R.root && R.root.children ? Array.prototype.slice.call(R.root.children) : [];
  els.forEach(el => {
    const cls = String(el.className || ''); if (!/(^|\s)ph-p(\s|$)/.test(cls) || (/(^|\s)ph-(edge|place|qamb)(\s|$)/.test(cls) && !/(^|\s)ph-qwe(\s|$)/.test(cls)) || (el.style && el.style.display === 'none') || typeof el.getBoundingClientRect !== 'function') return;
    const rc = el.getBoundingClientRect(), x0 = (rc.left - r.left) / k, y0 = (rc.top - r.top) / k, w = rc.width / k, h = rc.height / k;
    if (!(w > 0) || !(h > 0) || w > campPageW() * 0.98 || h > H * 0.6) return; // (0.98, not 0.6: the bottom key row is a panel too and is wide when its teaching chips are lit, 824 of 1280 px with three and about 1220 with the most that can be up at once, and the pills must keep clear of it; only a rectangle as wide as the screen is no panel: cards space-game-b10-c9-teach-r and -c10-teach-tab)
    out.push({ x: x0 + w / 2, y: y0 + h / 2, w, h });
  });
  return out;
}
// the cruiser while he flies a fighter and she is off the screen: ONE pill at the edge like the ships you protect, in his pale blue, "Cruiser \u00b7 3.2 km" (card space-game-b12-c2-3-pills, BRIEF 12 chunk 2). It stands where the canvas's CRUISER AUTO tag used to be pinned half off the screen or under a panel (src/campcockpitcam.js hides that tag while this pill is up). It rides in the friends' list (id 'carrier', no digit), so it is placed clear of the hostiles' pill, the panels and the others like any of them; null when he flies the cruiser, she is dead or she is on the screen
function campPageHudCruiserEdge(C, view) {
  if (!view || !C || !C.carrier || !(C.carrier.hp > 0) || typeof campCockpitFlown !== 'function' || typeof campEdgeOffscreen !== 'function' || typeof campNavEdge !== 'function') return null;
  const f = campCockpitFlown(C), c = C.carrier; if (!f || f === c) return null;
  const W_ = campPageW(), H_ = campPageH(), z = view.zoom > 0 ? view.zoom : 1, sx = (c.x - view.x - W_ / 2) * z + W_ / 2, sy = (c.y - view.y - H_ / 2) * z + H_ / 2;
  if (!campEdgeOffscreen(sx, sy, W_, H_, !!(view.was && view.was.carrier))) return null;
  if (typeof rvbFixOn === 'function' && rvbFixOn() && rvbFixCruiserSeen(typeof campShipMarkHull === 'function' ? campShipMarkHull(c) : 0, sx, sy, W_, H_, z)) return null; // (review B8, src/rvbfix.js: no pill while any of her hull is on the screen; the rule above asks only where her middle is) // the pill's own rule: off the screen only (the others': campSightFriends)
  const e = campNavEdge(sx - W_ / 2, sy - H_ / 2, W_, H_, CAMP.nav.arrow.margin, null); if (!e) return null;
  const km = uiText('camp.tdisp.km', { km: campNavKm(campDist(c, f)) }), name = uiText('camp.corner.chip.cruiser'), text = name + ' \u00b7 ' + km; // (the chip's word, "Cruiser": no new key)
  return Object.assign({ id: 'carrier', n: '', name, km, text, label: text, hot: false, cruiser: true, angle: e.angle, x: e.x, y: e.y, tx: sx, ty: sy }, campPageHudPillSize(text));
}
// the ships you protect that are off the screen: ONE pill each at the edge, in the amber of the ships you protect (the canvas drew an amber arrow for the ones in trouble only; the miner had none): the arrow, its E digit, its name and how far, "2 Miner \u00b7 12 km"; `hot` is the bar's: under attack or nearly lost. Nearest the cruiser first, at most CAMP_PAGEHUD.fedges; slid along the edge off each other and off the hostiles' pill; empty when the camera is not known
function campPageHudFriendEdges(C, view, edge) {
  if (!view || typeof campSightFriends !== 'function' || typeof campFriNumbered !== 'function') return [];
  const num = {}; campFriNumbered(C).forEach(e => { if (e.alive) num[e.id] = e; });
  const list = campSightFriends(C, { x: view.x, y: view.y }, campPageW(), campPageH(), view.zoom > 0 ? view.zoom : 1, true, { was: view.was || {} }).filter(a => num[a.id]).slice(0, CAMP_PAGEHUD.fedges).map(a => {
    const e = num[a.id], km = uiText('camp.tdisp.km', { km: campNavKm(a.dist) }), text = e.number + ' ' + e.name + ' \u00b7 ' + km, label = e.name + ' \u00b7 ' + km; // text: the whole line (its width is the pill's); label: what the pill writes after the digit's ring (card space-game-b3-d-panel-cap-pill-goal)
    return Object.assign({ id: a.id, n: e.number, name: e.name, km, text, label, hot: !!a.hot, angle: a.angle, x: a.x, y: a.y, tx: a.tx, ty: a.ty }, campPageHudPillSize(text));
  });
  const cr = campPageHudCruiserEdge(C, view); if (cr) list.unshift(cr); // the cruiser's, first: it keeps its place, the friends slide off it
  const ed = edge === undefined ? campPageHudEdge(C, view) : edge, fixed = ed ? [Object.assign({ x: Math.max(70, Math.min(campPageW() - 70, ed.x)), y: Math.max(30, Math.min(campPageH() - 30, ed.y)) }, campPageHudPillSize(ed.n + ' \u00b7 ' + ed.km))] : [];
  const put = campPageHudEdgeFit(list, fixed);
  return list.map((f, i) => ({ id: f.id, n: f.n, name: f.name, km: f.km, text: f.text, label: f.label, hot: f.hot, cruiser: !!f.cruiser, x: put[i].x, y: put[i].y, angle: f.tx != null ? Math.atan2(f.ty - put[i].y, f.tx - put[i].x) : f.angle, tx: f.tx, ty: f.ty })); // it points at its ship from where it ends (slid along the edge or kept whole on the screen: not the way the arrow's point on the border pointed)
}
// the places in view: one pill each, in place of the two labels the world draws (the place and its outpost): "Ceres · Occator Works"; game px of the pill (above the place); only near enough to read (not at the far marks' zoom)
function campPageHudPlaces(C, view) {
  if (!view || typeof campPlaces !== 'function' || !C.level) return [];
  const z = view.zoom > 0 ? view.zoom : 1; if (typeof CAMPZOOM === 'object' && z < CAMPZOOM.view.markZ) return [];
  const pl = campPlaces(C.level), out = [];
  Object.keys(pl).forEach(id => {
    const p = pl[id]; if (!p || p.hidden) return;
    const r = p.r || 60, half = campPageHudPillSize('x').h / 2, up = Math.max((r + 36) * z, Math.max(r * z, CAMPZOOM.view.worldLeast || 0) + half + CAMP_PAGEHUD.placeGap); // above the world: 36 world px clear of its edge, and never nearer than the pill's half height PLUS a small gap (CAMP_PAGEHUD.placeGap) clear of the disc as it is drawn on the screen (a moon drawn up to its least size, src/campzoom.js: the pill sat on it when the view was out; with no gap at all the Sun's pill rested on its rim: card space-game-world-batch-fixes)
    const sx = (p.x - view.x - campPageW() / 2) * z + campPageW() / 2, sy = (p.y - view.y - campPageH() / 2) * z + campPageH() / 2 - up;
    if (sx > 40 && sx < campPageW() - 40 && sy > 40 && sy < campPageH() - 40) out.push({ name: p.base ? p.name + ' \u00b7 ' + p.base : String(p.name), x: sx, y: sy });
  });
  const R = C.relic, rl = C.L && C.L.relic; // the relic's mark (card space-game-world-batch-fixes: its word was a canvas label in the old typewriter font): a pill like the places' names, in goal gold, where the label stood, 24 world px over the ring
  if (R && rl && typeof uiText === 'function') { const sx = (R.x - view.x - campPageW() / 2) * z + campPageW() / 2, sy = (R.y - rl.radius - 24 - view.y - campPageH() / 2) * z + campPageH() / 2; if (sx > 40 && sx < campPageW() - 40 && sy > 40 && sy < campPageH() - 40) out.unshift({ name: uiText('camp.nav.relicmark'), x: sx, y: sy, goal: true }); }
  return out.slice(0, CAMP_PAGEHUD.pills);
}
// the place pills keep clear of the page's panels (card space-game-world-batch-fixes: Kolga's pill stood on the ORE panel in 3.1), as the edge pills do: a pill that would touch a panel (panels: [{ x, y, w, h }] centres, game px) is slid the shortest way that clears every panel
// and the pills before it, at most CAMP_PAGEHUD.placeSlide px (up, down, left or right of the panel); where there is no such place it is dropped (null: the world under a panel is hidden too). Returns [{ x, y } | null] in the order of the places.
function campPageHudPlacesClear(places, panels) {
  const pad = 4, W0 = campPageW(), H0 = campPageH(), P = panels || [], taken = [], box = (x, y, z) => [x - z.w / 2, y - z.h / 2, x + z.w / 2, y + z.h / 2], meets = (a, b) => a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad;
  const rects = P.map(q => [q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2]);
  return (places || []).map(pl => {
    const z = campPageHudPillSize(pl.name), ok = (x, y) => x - z.w / 2 >= 4 && x + z.w / 2 <= W0 - 4 && y - z.h / 2 >= 4 && y + z.h / 2 <= H0 - 4 && !rects.some(r => meets(box(x, y, z), r)) && !taken.some(r => meets(box(x, y, z), r));
    let pick = null; if (ok(pl.x, pl.y)) pick = { x: pl.x, y: pl.y };
    else {
      const c = []; rects.forEach(r => { c.push({ x: pl.x, y: r[3] + pad + z.h / 2 + 2 }, { x: pl.x, y: r[1] - pad - z.h / 2 - 2 }, { x: r[0] - pad - z.w / 2 - 2, y: pl.y }, { x: r[2] + pad + z.w / 2 + 2, y: pl.y }); });
      c.map(p => Object.assign(p, { d: Math.hypot(p.x - pl.x, p.y - pl.y) })).filter(p => p.d <= CAMP_PAGEHUD.placeSlide).sort((a, b) => a.d - b.d).some(p => { if (ok(p.x, p.y)) { pick = { x: p.x, y: p.y }; return true; } return false; });
    }
    if (pick) taken.push(box(pick.x, pick.y, z)); return pick;
  });
}

// ---- the elements ----
const CAMP_PAGEHUD_ICON = { // inline SVG (no image files): the shield and the hull of the mock
  shield: '<svg class="ph-ic" viewBox="0 0 16 16" fill="none" stroke="#6fd6ff" stroke-width="1.6"><path d="M8 1.5l5 2v4.2c0 3-2.1 5.4-5 6.8-2.9-1.4-5-3.8-5-6.8V3.5z"/></svg>',
  hull: '<svg class="ph-ic" viewBox="0 0 16 16" fill="none" stroke="#4fe0a6" stroke-width="1.6"><rect x="2" y="5" width="12" height="6" rx="1.5"/><path d="M5 5V3h6v2"/></svg>',
  ore: '<svg class="ph-ic" viewBox="0 0 16 16" fill="#e9b872"><path d="M3 10l3-6 5 1 2 5-4 3z"/></svg>',
  arrow: '<svg class="ph-arrow" viewBox="0 0 10 10" fill="#ff6fa8"><path d="M1 1l8 4-8 4 2-4z"/></svg>',
  arrowF: '<svg class="ph-arrow" viewBox="0 0 10 10" fill="#ffb454"><path d="M1 1l8 4-8 4 2-4z"/></svg>',
  missile: '<svg class="ph-ic" viewBox="0 0 16 16" fill="#e6edf7"><path d="M8 1l2 4v7l-2 3-2-3V5z"/></svg>'
};
function campPageHudEl(doc, tag, cls, parent) { const e = doc.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
function campPageHudEnterRow(doc, parent, cls) { const row = campPageHudEl(doc, 'div', cls || 'ph-row ph-enter', parent); return { el: row, key: campPageHudEl(doc, 'span', 'ph-k', row), word: campPageHudEl(doc, 'span', 'ph-lab', row) }; } // the Enter chip and the word of what Enter does (Attack, Guard)
function campPageHudMeterEl(doc, parent, id) { // a meter with its word and its percentage (id: shield or hull: the fill's colour): the cruiser's two, and the target's two (card space-game-page-hud-target-details)
  const m = campPageHudEl(doc, 'div', 'ph-m', parent), head = campPageHudEl(doc, 'span', 'ph-lab ph-mh', m), word = campPageHudEl(doc, 'span', '', head), pct = campPageHudEl(doc, 'b', '', head), track = campPageHudEl(doc, 'div', 'ph-meter', m), fill = campPageHudEl(doc, 'i', 'ph-fill ph-' + id, track);
  return { el: m, word, pct, fill };
}
function campPageHudPaintMeter(Me, b) { const set = campPageHudSet; set(Me.fill, 'width', Math.round(b.frac * 1000) / 10 + '%'); set(Me.word, 'text', b.word); set(Me.pct, 'text', typeof b.pctText === 'string' ? b.pctText : b.show ? b.pct + '%' : ''); } // (pctText: the text the model gives in place of the percentage: the Boost row's word while it is locked)
function campPageHudBuild(doc) {
  // the left panel, option D of docs/hud-mock-2.html (card space-game-page-hud-3): two thin rows: the Q chip with Shields and Hull; then the W chip with a small ring for each pilot, a divider, the E chip with a small ring for each ship you protect
  const root = campPageHudEl(doc, 'div', 'ph-root'), ship = campPageHudEl(doc, 'div', 'ph-p ph-ship', root), R = { root, ship: { el: ship } };
  const top = campPageHudEl(doc, 'div', 'ph-row', ship); R.ship.top = top; R.ship.key = campPageHudEl(doc, 'span', 'ph-k', top);
  ['shield', 'hull'].forEach(id => { R.ship[id] = campPageHudMeterEl(doc, top, id); });
  const br = campPageHudEl(doc, 'div', 'ph-row ph-boostrow', ship), bw = campPageHudEl(doc, 'span', 'ph-lab', br), bt = campPageHudEl(doc, 'div', 'ph-meter', br); // Boost: a word, a thin track, a percentage under 100
  R.ship.boost = { el: br, word: bw, pct: campPageHudEl(doc, 'b', 'ph-lab', br), fill: campPageHudEl(doc, 'i', 'ph-fill ph-boost', bt) };
  const sr = campPageHudEl(doc, 'div', 'ph-row ph-speedrow', ship); R.ship.speed = { el: sr, word: campPageHudEl(doc, 'span', 'ph-lab', sr), n: campPageHudEl(doc, 'b', 'ph-lab ph-sp', sr) }; R.ship.speed.fill = campPageHudEl(doc, 'i', 'ph-fill ph-speedfill', campPageHudEl(doc, 'div', 'ph-meter ph-speedbar', sr)); // Speed: the word and the number (the Long Haul's dial)
  const cr = campPageHudEl(doc, 'div', 'ph-cruiser', ship), crt = campPageHudEl(doc, 'div', 'ph-lab ph-ctag', cr), crr = campPageHudEl(doc, 'div', 'ph-row', cr); // the cruiser he left, while he flies a fighter (cards space-game-fly-fighter-l1 and space-game-b7-hud-q-cockpit): a small tag (Cruiser (auto)) over its two meters, shield and hull
  R.ship.cruiser = { el: cr, tag: crt, shield: campPageHudMeterEl(doc, crr, 'shield'), hull: campPageHudMeterEl(doc, crr, 'hull') };
  R.ship.hr = campPageHudEl(doc, 'div', 'ph-hr', ship);
  const fl = campPageHudEl(doc, 'div', 'ph-row ph-fleet', ship); R.fleet = { el: fl, pilots: [], ships: [] };
  R.fleet.pkey = campPageHudEl(doc, 'span', 'ph-k', fl); R.fleet.pBox = campPageHudEl(doc, 'div', 'ph-grp', fl); campPageHudEl(doc, 'span', 'ph-sep', fl);
  R.fleet.ekey = campPageHudEl(doc, 'span', 'ph-k', fl); R.fleet.sBox = campPageHudEl(doc, 'div', 'ph-grp', fl); R.fleet.ent = campPageHudEnterRow(doc, fl, 'ph-g ph-ent');
  const goal = campPageHudEl(doc, 'div', 'ph-p ph-goal', root), g1 = campPageHudEl(doc, 'div', 'ph-row ph-between', goal); R.goal = { el: goal, label: campPageHudEl(doc, 'span', 'ph-lab', g1), value: campPageHudEl(doc, 'b', '', g1) };
  R.goal.meter = campPageHudEl(doc, 'div', 'ph-meter ph-fixed', goal); R.goal.ghost = campPageHudEl(doc, 'i', 'ph-fill ph-ghost', R.goal.meter); R.goal.fill = campPageHudEl(doc, 'i', 'ph-fill', R.goal.meter); R.goal.row = g1; R.goal.hint = campPageHudEl(doc, 'div', 'ph-hint', goal); R.goal.hintKey = campPageHudEl(doc, 'span', 'ph-k', R.goal.hint); R.goal.hintText = campPageHudEl(doc, 'span', '', R.goal.hint); // the hint: the second line (the dock hint, the retreat line)
  const stock = campPageHudEl(doc, 'div', 'ph-p ph-stock', root), o1 = campPageHudEl(doc, 'div', 'ph-row', stock), oic = campPageHudEl(doc, 'span', 'ph-icw', o1), olab = campPageHudEl(doc, 'span', 'ph-lab ph-mw', o1), ometer = campPageHudEl(doc, 'div', 'ph-meter', o1); oic.innerHTML = CAMP_PAGEHUD_ICON.ore;
  const m1 = campPageHudEl(doc, 'div', 'ph-row', stock), mic = campPageHudEl(doc, 'span', 'ph-icw', m1), mlab = campPageHudEl(doc, 'span', 'ph-lab ph-mw', m1); mic.innerHTML = CAMP_PAGEHUD_ICON.missile;
  const foes = campPageHudEl(doc, 'div', 'ph-p ph-foes', root), f1 = campPageHudEl(doc, 'div', 'ph-row', foes);
  R.foes = { el: foes, key: campPageHudEl(doc, 'span', 'ph-k', f1), label: campPageHudEl(doc, 'span', 'ph-lab', f1), what: campPageHudEl(doc, 'div', 'ph-big', foes), sub: campPageHudEl(doc, 'div', 'ph-sub', foes) }; R.foes.ent = campPageHudEnterRow(doc, foes); R.foes.mother = campPageHudMeterEl(doc, foes, 'hull'); R.foes.mother.el.className = 'ph-m ph-mothr'; R.foes.mother.fill.className = 'ph-fill ph-alien'; const tg = campPageHudEl(doc, 'div', 'ph-tg', foes), tgm = campPageHudEl(doc, 'div', 'ph-row ph-tgm', tg); R.foes.tg = { el: tg, hull: campPageHudMeterEl(doc, tgm, 'hull'), shield: campPageHudMeterEl(doc, tgm, 'shield'), none: campPageHudEl(doc, 'span', 'ph-lab ph-none', tgm), act: campPageHudEl(doc, 'div', 'ph-act', tg), pic: campPageHudEl(doc, 'span', 'ph-tpic', foes) }; // the picked target's meters and what it does (only while one is picked)
  const snt = campPageHudEl(doc, 'div', 'ph-p ph-sent', root); campPageHudSet(snt, 'display', 'none'); R.sent = { el: snt, who: campPageHudEl(doc, 'span', 'ph-sw', snt), verb: campPageHudEl(doc, 'span', 'ph-sv', snt), target: campPageHudEl(doc, 'span', 'ph-st', snt), check: campPageHudEl(doc, 'span', 'ph-sd', snt), alt: campPageHudEl(doc, 'span', 'ph-sa', snt) }; // the order as a sentence under the left panel (card space-game-orders-f1-sentence, src/camporderline.js): who, the verb Enter will do, the target, a check after Enter
  R.first = { el: campPageHudEl(doc, 'div', 'ph-p ph-first', root), items: [] }; // the first-minute chips: the pairs are made when they are first shown
  const edge = campPageHudEl(doc, 'div', 'ph-p ph-edge', root); R.edge = { el: edge, ic: campPageHudEl(doc, 'span', 'ph-icw ph-edgeic', edge), text: campPageHudEl(doc, 'span', '', edge) }; R.edge.ic.innerHTML = CAMP_PAGEHUD_ICON.arrow;
  R.pills = []; R.fedges = []; // the pills of the ships you protect: made when they are first needed
  const qr = campPageHudEl(doc, 'div', 'ph-p ph-qrow', root); campPageHudSet(qr, 'display', 'none'); R.qrow = { el: qr, head: campPageHudEl(doc, 'span', 'ph-lab ph-qh', qr), chips: [] }; // the cruiser's orders as ONE ROW to the right of the left panel (card space-game-orders-f2-q-row, mock F): a digit cap and a word each; the full label and the state are in hidden spans (the Chrome boots read them)
  for (let i = 0, n = Math.max(1, CAMP_PANELS.show | 0); i < n; i++) { const el = campPageHudEl(doc, 'div', 'ph-qc', qr); R.qrow.chips.push({ el, cap: campPageHudEl(doc, 'b', 'ph-k ph-qk', el), label: campPageHudEl(doc, 'span', 'ph-ql', el), full: campPageHudEl(doc, 'span', 'ph-qf', el), state: campPageHudEl(doc, 'span', 'ph-qs', el) }); }
  const qa = campPageHudEl(doc, 'div', 'ph-p ph-qamb', root); campPageHudSet(qa, 'display', 'none'); R.qamb = { el: qa, cap: campPageHudEl(doc, 'b', 'ph-k ph-qak', qa), chips: [] }; // the cruiser's numbered orders ALWAYS on show, a thin dim line along the very top (card space-game-q-row-always-visible; Troy, 28 Nov 2026: he wants to see 1 Goal, 2 Target ... BEFORE he presses a number); Q brightens it, and opens the full row below the left panel
  for (let i = 0, n = Math.max(1, CAMP_PANELS.show | 0); i < n; i++) { const el = campPageHudEl(doc, 'span', 'ph-qac', qa); R.qamb.chips.push({ el, cap: campPageHudEl(doc, 'b', 'ph-qan', el), label: campPageHudEl(doc, 'span', 'ph-qal', el) }); }
  const lst = campPageHudEl(doc, 'div', 'ph-p ph-list', root); R.list = { el: lst, head: campPageHudEl(doc, 'div', 'ph-lh', lst), rows: [], foot1: null, foot2: null }; // the open Q list as a panel under the left panel (card space-game-lists-panel-look): its rows are made here, shown as the list needs them
  for (let i = 0, n = Math.max(1, CAMP_PANELS.show | 0); i < n; i++) { const el = campPageHudEl(doc, 'div', 'ph-lr', lst), num = campPageHudEl(doc, 'b', 'ph-k ph-ln', el), label = campPageHudEl(doc, 'span', 'ph-ll', el), key2 = campPageHudEl(doc, 'b', 'ph-k ph-ln2', el), bar = campPageHudEl(doc, 'i', 'ph-lbar', el), fill = campPageHudEl(doc, 'i', 'ph-fill', bar), suffix = campPageHudEl(doc, 'span', 'ph-ls', el); R.list.rows.push({ el, num, label, key2, bar, fill, suffix }); }
  R.list.foot1 = campPageHudEl(doc, 'div', 'ph-lf1', lst); R.list.foot2 = campPageHudEl(doc, 'div', 'ph-lf2', lst);
  const radio = campPageHudEl(doc, 'div', 'ph-p ph-radio', root); R.radio = { el: radio, line: campPageHudEl(doc, 'div', 'ph-rad', radio), chat: campPageHudEl(doc, 'div', 'ph-chat', radio) }; // the radio panel: the toast box of the Campaign (the last radio line) and the wing's chatter, under the goal panel
  R.stock = { el: stock, oreLab: olab, missLab: mlab, oreFill: campPageHudEl(doc, 'i', 'ph-fill ph-ore', ometer), oreRes: campPageHudEl(doc, 'i', 'ph-res', ometer), pipsBox: campPageHudEl(doc, 'div', 'ph-pips', m1), queue: campPageHudEl(doc, 'span', 'ph-q', m1), key: campPageHudEl(doc, 'span', 'ph-k', m1), pips: [] };
  return R;
}
// the element's property is written only when its value is not the one it has (a repainted label every frame was a large cost): the last value is kept on the element
// the open Q list as a page panel (card space-game-lists-panel-look; the browser batch on main 922b7a92, item 1): the cruiser's order list was the last thing in the old canvas look (a cyan frame, the typewriter font) beside the page's panels, and a place pill stood on its foot.
// It is drawn here, in the page HUD's look, under the left panel and its chips: the same rows in the same order (src/camppanel.js campPanelView: what the list holds, what a row says now), each with its digit in a chip (or its key, in a list that is not numbered),
// its words and at the right what it does or why it cannot, a key of its own in a small chip after the words (Reload missiles: R), a mark for the order in force, the row just given bright, a small hull bar for a ship you protect in a target sub-list; the
// foot says the row's state (or how many rows are below) and, from the model, the list's keys ("1-7  does a row    Esc close"). The panel fades as the canvas list did (campPanelFade). With the page HUD off the canvas draws the list as it always did.
// The mouse still works: the page publishes where the panel and its rows are (s.pageListGeo, in the safe area's numbers) and the click on a row is found against that (src/campanelsdraw.js campPanelsGeo). A list a corner draws (the fleet pick W, the friends pick E: rings that grow in place) is not this panel's.
function campPageHudListModel(P, C, now) {
  if (!P || typeof P !== 'object' || !C || typeof campPanelOpen !== 'function') return null;
  const id = campPanelOpen(P), def = id ? campPanelDef(id) : null; if (!def || (typeof campCornerDrawsList === 'function' && campCornerDrawsList(id))) return null;
  const V = campPanelView(P, C); if (!V) return null;
  const cur = V.rows[V.at], flash = typeof CAMP_PANELS === 'object' ? CAMP_PANELS.anim.flash : 160;
  return { id, key: def.key, pick: !!V.pick, title: V.pick ? String(V.title || '') : id === 'cruiser' && C.cockpit && typeof campCockpitFlown === 'function' && campCockpitFlown(C) ? uiText('camp.corner.cruiserauto') : '', below: V.below | 0, // (the cruiser's list is headed Cruiser (auto) while he flies a fighter: card space-game-b7-hud-q-cockpit)
    rows: V.rows.map((st, i) => ({ id: st.id, num: V.numbers ? (st.num || st.zero ? String(st.num) : '') : String(st.key || ''), zero: !!st.zero, key2: V.numbers && st.key ? String(st.key) : '', label: String(st.label || '') + (st.more ? '  >' : ''), short: String(st.short || ''), ok: !!st.ok, marked: !!st.marked, at: V.at >= 0 && i === V.at, lit: !!(P.lit && P.lit[st.id] != null && now - P.lit[st.id] >= 0 && now - P.lit[st.id] < flash), hull: st.hull >= 0 ? st.hull : -1, band: st.band || '' })),
    foot: cur && cur.state ? cur.state.charAt(0).toUpperCase() + cur.state.slice(1) : (V.below ? uiText('camp.ui.listmore', { n: V.below }) : ''), why: !!cur && !cur.ok, keys: uiText(V.keys, { key: def.key, last: V.last }) };
}
// the sentence line (card space-game-orders-f1-sentence; src/camporderline.js campOrderLineNow): "Wedge  attack  Raider 3  ✓", the words of today's real Enter; a word that is only the game's default (All pilots, the cruiser) is grey; it fades with the pick squares. L: the sentence now, or null (hidden)
function campPageHudSentPaint(R, L) {
  const set = campPageHudSet, S = R.sent; if (!S) return; set(S.el, 'display', L ? '' : 'none'); if (!L) return;
  set(S.el, 'opacity', String(Math.round(Math.max(0, Math.min(1, L.a)) * 100) / 100)); set(S.el, 'cls', 'ph-p ph-sent' + (L.ok ? '' : ' no'));
  set(S.who, 'text', L.who.t); set(S.who, 'cls', 'ph-sw' + (L.who.ghost ? ' ghost' : ''));
  set(S.verb, 'text', L.ok ? L.verb.t : L.why || L.verb.t); set(S.verb, 'cls', 'ph-sv' + (L.ok ? '' : ' no'));
  set(S.target, 'text', L.ok ? L.target.t : ''); set(S.target, 'display', L.ok && L.target.t ? '' : 'none'); set(S.target, 'cls', 'ph-st' + (L.target.ghost ? ' ghost' : ''));
  set(S.check, 'text', '\u2713'); set(S.check, 'display', L.check ? '' : 'none');
  set(S.alt, 'text', L.alt ? '\u23ce\u23ce ' + L.alt.t : ''); set(S.alt, 'display', L.alt && L.ok ? '' : 'none'); // Enter twice: what the second Enter does (dim), or after it was given what the first did
}
// where the open Q row's top is, in page px down from the canvas's top (night card space-game-night-critic2-12dec): under the goal panel (`under`, as it was), and while a radio scene's words stand over the flight, under their band too
// (TR: campPageHudTalkRect, game px; k: page px a game px; gap: page px). Seen in mission 1.1: Q opened the row ("1 Fly to the goal  2 With me ...") right across the speaker's line, and the words could not be read while it was open. Picture only.
const campPageHudTalkAtFoot = TR => !!TR && TR.y - TR.h / 2 > (typeof H === 'number' ? H : 720) / 2; // the speaker's box stands at the foot of the screen (17 Dec 2026: src/m1scene.js m1sceneFootY): nothing at the top goes under it
const campPageHudQrowTop = (under, TR, k, gap) => Math.round(Math.max(+under || 0, TR && k > 0 && !campPageHudTalkAtFoot(TR) ? (TR.y + TR.h / 2) * k + (+gap || 0) : 0));
// the row of the cruiser's orders (card space-game-orders-f2-q-row; Troy chose mock F, 27 Nov 2026): Q opens "1 Goal  2 Target  3 Mine ..." in one row to the right of the left panel, so W, E, Q and a digit read left to right; a digit acts at once. The rows are the list's own (campPanelView), the words
// are their short words (campOrderRowShort); a row that cannot be done now is dim, the one just given bright. QR: the list model (campPageHudListModel) of the open cruiser list, or null; fa: its fade; flown: a fighter is flown (the last row is Come here).
function campPageHudQrowPaint(R, QR, fa, flown) {
  const set = campPageHudSet, Q = R.qrow; if (!Q) return; set(Q.el, 'display', QR ? '' : 'none'); if (!QR) return;
  set(Q.el, 'opacity', String(Math.round(Math.max(0, Math.min(1, fa)) * 100) / 100)); set(Q.head, 'text', QR.title); set(Q.head, 'display', QR.title ? '' : 'none');
  Q.chips.forEach((o, i) => {
    const st = QR.rows[i]; set(o.el, 'display', st ? '' : 'none'); if (!st) return;
    set(o.el, 'cls', 'ph-qc' + (st.zero ? ' zero' : '') + (st.ok ? '' : ' no') + (st.lit ? ' lit' : '')); set(o.cap, 'text', st.num);
    set(o.label, 'text', (typeof campOrderRowShort === 'function' ? campOrderRowShort(st.id, flown) : '') || st.label); set(o.full, 'text', st.label); set(o.state, 'text', st.short);
  });
}
// the always-on line (card space-game-q-row-always-visible): AM is the cruiser list's model as if it were open (campPageHudListModel on a copy of the panel state), or null when no panels are up; bright: Q has opened the list. A digit is shown only for a row the digits reach (1 to CAMP_PANELS.bare.most), a row that cannot be done now is dimmer still.
// NIGHT FIX 9 (19 Dec 2026): with the number keys (src/campnumkeys.js) a bare 0 picks the cruiser and never docks; docking by key is Q then 0. The line read "0 Dock" and misled: where those keys are on, the
// dock's cap says both keys ("Q 0"). Rows 1, 2 and 3 are the same order bare or after Q (the goal, defend the cruiser, with me), so they keep their digit. PURE: campPageHudQambCap(st, key, numkeys).
const campPageHudQambCap = (st, key, numkeys) => (st && st.zero && numkeys && key ? key + ' ' + st.num : st ? st.num : '');
function campPageHudQambPaint(R, AM, bright, flown, numkeys) {
  const set = campPageHudSet, Q = R.qamb; if (!Q) return; const most = CAMP_PANELS.bare ? CAMP_PANELS.bare.most : 9; set(Q.el, 'display', AM ? '' : 'none'); if (!AM) return;
  const we = R.we || null; // (W and E order the wing, src/campwemouse.js: the line is a strip at the top left, always bright, the rows in their full words, the order in force marked)
  set(Q.el, 'cls', 'ph-p ph-qamb' + (we ? ' ph-qwe' : '') + (bright || we ? ' bright' : '')); const me = !!numkeys && typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS.on && typeof campMeWhat === 'function' && !!campMeWhat(((typeof campKeyList === 'function' && campKeyList(AM.id || 'cruiser')) || {}).code || ''), lead = me ? '' : AM.key || ''; set(Q.cap, 'text', lead); set(Q.cap, 'display', lead ? '' : 'none'); // (where the list's own key flies him now, src/campmekeys.js: 1 2 3 are bare orders, so the line leads with no key, and Dock shows the key that docks him: Down beside her)
  Q.chips.forEach((o, i) => {
    const st = AM.rows[i], on = !!st && (st.zero || (+st.num >= 1 && +st.num <= most)); set(o.el, 'display', on ? '' : 'none'); if (!on) return;
    set(o.el, 'cls', 'ph-qac' + (st.zero ? ' zero' : '') + (st.ok ? '' : ' no') + (we && we.row === st.id ? ' on' : '')); set(o.cap, 'text', me && st.zero && typeof campDockKeyCap === 'function' && campDockKeyCap() ? campDockKeyCap() : me && st.zero && CAMP_KEYS.down && CAMP_KEYS.down.k ? CAMP_KEYS.down.k : campPageHudQambCap(st, AM.key, numkeys)); /* (D where D docks him, src/campdockkey.js) */ set(o.label, 'text', (we ? '' : typeof campOrderRowShort === 'function' ? campOrderRowShort(st.id, flown) : '') || st.label);
  });
}
function campPageHudListPaint(R, LM, fa) {
  const set = campPageHudSet, L = R.list; set(L.el, 'display', LM ? '' : 'none'); if (!LM) return;
  set(L.el, 'opacity', String(Math.round(Math.max(0, Math.min(1, fa)) * 100) / 100)); set(L.head, 'display', LM.title ? '' : 'none'); set(L.head, 'text', LM.title);
  L.rows.forEach((o, i) => {
    const st = LM.rows[i]; set(o.el, 'display', st ? '' : 'none'); if (!st) return;
    set(o.el, 'cls', 'ph-lr' + (st.zero ? ' zero' : '') + (st.at ? ' at' : '') + (st.lit ? ' lit' : '') + (st.ok ? '' : ' no') + (st.marked ? ' mark' : ''));
    set(o.num, 'text', st.num); set(o.num, 'display', st.num ? '' : 'none'); set(o.label, 'text', st.label); set(o.key2, 'text', st.key2); set(o.key2, 'display', st.key2 ? '' : 'none');
    set(o.bar, 'display', st.hull >= 0 ? '' : 'none'); if (st.hull >= 0) { set(o.fill, 'width', Math.round(st.hull * 100) + '%'); set(o.fill, 'cls', 'ph-fill ph-' + (st.band === 'red' ? 'foe' : st.band === 'amber' ? 'warn' : 'good')); }
    set(o.suffix, 'text', st.short);
  });
  set(L.foot1, 'text', LM.foot); set(L.foot1, 'display', LM.foot ? '' : 'none'); set(L.foot1, 'cls', 'ph-lf1' + (LM.why ? ' why' : '')); set(L.foot2, 'text', LM.keys);
}
// where the panel and its rows are, in the safe area's numbers, for the click (campPanelsGeo): null when it is not up
function campPageHudListGeo(s, G0) {
  const g = s && s.pageListGeo; if (!g || !campPageHudHides('list') || !g.rows || !g.rows.length) return G0;
  return { x: g.x, y: g.y, w: g.w, h: g.h, n: g.rows.length, rowH: g.rows[0].y1 - g.rows[0].y0, rowY: i => (g.rows[i] ? g.rows[i].y0 : -1e9) };
}
// the radio panel (card space-game-b3-c-radio-panel; the cloud brief 3, Troy: item 1): the Campaign's toast box (the bordered box under the top centre: the radio lines and the other notices of the game) as a panel in the page HUD's look, the same words, the same pairing of two lines that come together, the same time up and the same fade
// (TOAST.hold, a kept radio line's hold, TOAST.fade: src/common.js) on the scene's own clock; common.js toast() asks the scene first (s.toastPanel) and the Campaign gives the message to campPageHudToast, which keeps it in s.radioToast; campPageHudRadioPaint (10 a second) shows it. The wing's chatter (s.hud.chat: "ROOK: Ore aboard.", which stood at the
// bottom left) is the panel's second, dimmer row, on the scene's clock for it (s.chatUntil), fading over its last 500 ms as it did. A map over the view takes the page HUD away, so a message that comes while it is open is the old box, over the map.
function campPageHudToast(s, msg, color, hold) {
  if (!s || !s.camp || s.mp || typeof toastPlan !== 'function' || typeof TOAST !== 'object' || !campPageHudOn()) return false;
  const T0 = TOAST, now = s.time && typeof s.time.now === 'number' ? s.time.now : 0, old = s.radioToast, prev = old && now < old.until + T0.fade ? old : null;
  const plan = toastPlan(prev, msg, now); // (a message that comes soon after one that said something else shares the box with it: two lines at most)
  // a message that stands alone goes to the panel WHOLE: the box's own wrap (43 columns at the big type, 54 and 61 at the smaller ones) is for the canvas box; joined with newlines it was wrapped again by the narrower panel and left a word alone on a line ("(OpenAI" / "or" / "Anthropic) to answer: ...", bug day, 1 Dec 2026). A pair of short lines, the older on top, stays as the box made it
  const alone = plan.lines.join('\n') === toastFit(msg).lines.join('\n');
  s.radioToast = { msg: String(msg), last: String(msg), at: now, until: now + Math.max(T0.hold, hold | 0), lines: alone ? [String(msg)] : plan.lines, color: color || '#ffd37a' };
  return true;
}
function campPageHudRadioPaint(R, s, now, k) {
  if (typeof TOAST !== 'object') return;
  const set = campPageHudSet, RD = R.radio, T0 = TOAST, T = s.radioToast;
  const left = T ? T.until + T0.fade - now : 0, a = left > 0 ? Math.min(1, left / T0.fade) : 0; // 1 while it is up, then down to 0 over TOAST.fade
  const cl = (+s.chatUntil || 0) - (typeof performance !== 'undefined' ? performance.now() : 0), ct = s.hud && s.hud.chat && s.hud.chat.text ? String(s.hud.chat.text) : '', ca = s.mode === 'play' && cl > 0 && ct ? Math.min(1, cl / 500) : 0; // the line fades over its last half second; a card, the pause and the map hide it
  const show = a > 0 || ca > 0; set(RD.el, 'display', show ? '' : 'none'); if (!show) return;
  set(RD.line, 'display', a > 0 ? '' : 'none'); if (a > 0) { set(RD.line, 'text', T.lines.join('\n')); set(RD.line, '--rc', T.color); set(RD.line, 'opacity', String(Math.round(a * 100) / 100)); }
  set(RD.chat, 'display', ca > 0 ? '' : 'none'); if (ca > 0) { set(RD.chat, 'text', ct); set(RD.chat, 'opacity', String(Math.round(ca * 100) / 100)); }
  const top = typeof s.toastTop === 'function' ? s.toastTop() : (s.pageHudStack || 0) + (CAMP.hud.toastGap || 6); const TR = campPageHudTalkRect(s, 0, typeof fillOy === 'function' ? fillOy() : 0), under = TR ? (campPageHudTalkAtFoot(TR) ? 0 : Math.round((TR.y + TR.h / 2 + (CAMP.hud.toastGap || 6)) * k * 10) / 10) : 0; set(RD.el, 'top', Math.max(Math.round((top + (typeof fillOy === 'function' ? fillOy() : 0)) * k * 10) / 10, Math.round(R.qrowBot || 0), under) + 'px'); // (and under the band of a radio scene's words while one is up: campPageHudTalkRect) // (under the open Q row too, which stands under the goal panel: bug day 1 Dec 2026) // (toastTop is in the canvas HUD's 1280 by 720 safe area: its top is fillOy below the canvas's while the flight has taken the window's shape)
}
function campPageHudSet(el, prop, v) { if (!el) return false; const m = el._ph || (el._ph = {}); if (m[prop] === v) return false; m[prop] = v; if (prop === 'text') el.textContent = v; else if (prop === 'cls') el.className = v; else if (prop.charAt(0) === '-') el.style.setProperty(prop, v); else el.style[prop] = v; return true; }
function campPageHudRings(doc, box, list, n) { // the rings of a group: made when the number is not what is there (a ship you protect comes into sight: once)
  if (list.length === n) return;
  list.forEach(g => g.el.parentNode && g.el.parentNode.removeChild(g.el)); list.length = 0;
  for (let i = 0; i < n; i++) { const el = campPageHudEl(doc, 'div', 'ph-g', box), rw = campPageHudEl(doc, 'div', 'ph-rw', el), ring = campPageHudEl(doc, 'div', 'ph-ring', rw), text = campPageHudEl(doc, 'span', '', ring), under = campPageHudEl(doc, 'small', '', el); list.push({ el, ring, text, under }); }
}
function campPageHudPaintRings(doc, box, list, G) { // one group: the class says picked, dim (resting) or dark (lost); the ring is the hull share in its colour; under it, only while the group is open, the digit and the name
  const set = campPageHudSet; campPageHudRings(doc, box, list, G.items.length); set(box, 'cls', 'ph-grp' + (G.open ? ' open' : ''));
  G.items.forEach((p, i) => { const e = list[i]; set(e.el, 'cls', 'ph-g' + (G.open ? ' open' : '') + (p.pick ? ' pick' : '') + (!p.alive ? ' dead' : !p.on ? ' dim' : '') + (p.pulse ? ' kill' : '') + (p.speak ? ' speak' : '')); set(e.ring, '--v', String(Math.round(p.frac * 100))); set(e.ring, '--c', 'var(--ph-' + p.color + ')'); set(e.text, 'text', p.text); set(e.under, 'text', G.open ? p.under : ''); });
}
function campPageHudPips(doc, R, n) { // one pip for each missile the rack holds
  const S = R.stock; if (S.pips.length === n) return;
  S.pips.forEach(p => p.parentNode && p.parentNode.removeChild(p)); S.pips = [];
  for (let i = 0; i < n; i++) S.pips.push(campPageHudEl(doc, 'i', 'ph-pip', S.pipsBox));
}
function campPageHudPaintEnter(E, e) { const set = campPageHudSet; set(E.el, 'display', e ? '' : 'none'); if (e) { set(E.key, 'text', e.key); set(E.word, 'text', e.word); } }
function campPageHudPaint(R, M, doc) {
  if (!R || !M) return;
  const S = R.ship, set = campPageHudSet;
  const G = R.goal; set(G.el, 'display', M.goal || M.hint ? '' : 'none'); set(G.row, 'display', M.goal ? '' : 'none'); if (!M.goal) set(G.meter, 'display', 'none'); set(G.hint, 'display', M.hint ? '' : 'none'); if (M.hint) { set(G.hintText, 'text', M.hint.text); set(G.hintKey, 'text', M.hint.key || ''); set(G.hintKey, 'display', M.hint.key ? '' : 'none'); set(G.hint, 'cls', 'ph-hint ph-' + M.hint.tone + (M.hint.key ? ' ph-withkey' : '')); }
  if (M.goal) { set(G.label, 'text', M.goal.label); set(G.value, 'text', M.goal.value); set(G.meter, 'display', M.goal.frac === null ? 'none' : ''); set(G.fill, 'width', M.goal.frac === null ? '0%' : Math.round(M.goal.frac * 1000) / 10 + '%'); set(G.fill, 'cls', 'ph-fill ph-' + M.goal.tone); set(G.ghost, 'display', M.goal.ghost == null ? 'none' : ''); set(G.ghost, 'width', M.goal.ghost == null ? '0%' : Math.round(M.goal.ghost * 1000) / 10 + '%'); }
  const F = R.foes; set(F.el, 'display', M.foes ? '' : 'none');
  if (M.foes) { set(F.key, 'text', M.foes.key); set(F.label, 'text', M.foes.label); set(F.what, 'text', M.foes.what); set(F.sub, 'text', M.foes.dir + ' \u00b7 ' + M.foes.km); campPageHudPaintEnter(F.ent, M.foes.enter); const tm = M.foes.target, T = F.tg; set(T.el, 'display', tm ? '' : 'none'); if (tm) { campPageHudPaintMeter(T.hull, tm.hull); set(T.shield.el, 'display', tm.shield ? '' : 'none'); if (tm.shield) campPageHudPaintMeter(T.shield, tm.shield); set(T.none, 'display', tm.shield ? 'none' : ''); set(T.none, 'text', tm.noshield); set(T.act, 'text', tm.doing); }
    const pc = tm && tm.pic, pk = pc ? pc.kind + '|' + pc.side : ''; set(T.pic, 'display', pc ? '' : 'none'); set(F.el, 'cls', 'ph-p ph-foes' + (pc ? ' pic' : '') + (M.foes.scout ? ' scout' : '')); if (T.pic._pk !== pk) { T.pic._pk = pk; T.pic.innerHTML = pc ? slookPicSvg(pc.kind, pc.side) : ''; } } // the picture: written only when the ship's kind or side changes
  const E = R.edge; set(E.el, 'display', M.edge ? '' : 'none');
  if (M.edge && !R.edgeShown && R.waveAt && typeof performance !== 'undefined' && performance.now() - R.waveAt < (typeof CAMPMOM === 'object' ? CAMPMOM.wave.hold : 0)) campPageHudSlide(E.el, R.waveDir); // the hostiles' pill first shows within a moment of a wave: it slides in from the edge the wave came from
  R.edgeShown = !!M.edge;
  if (M.edge) { set(E.text, 'text', M.edge.n + ' \u00b7 ' + M.edge.km); set(E.ic, '--a', String(Math.round(M.edge.angle * 180 / Math.PI)) + 'deg'); }
  while (R.fedges.length < M.fedges.length) { const el = campPageHudEl(doc, 'div', 'ph-p ph-edge ph-fedge', R.root), ic = campPageHudEl(doc, 'span', 'ph-icw ph-edgeic', el); ic.innerHTML = CAMP_PAGEHUD_ICON.arrowF; const num = campPageHudEl(doc, 'span', 'ph-fnum', el); R.fedges.push({ el, ic, num, text: campPageHudEl(doc, 'span', '', el) }); }
  R.fedges.forEach((p, i) => { const f = M.fedges[i]; set(p.el, 'display', f ? '' : 'none'); if (f) { set(p.el, 'cls', 'ph-p ph-edge ph-fedge' + (f.hot ? ' hot' : '') + (f.cruiser ? ' ph-fcruiser' : '')); set(p.num, 'text', f.cruiser ? '' : String(f.n)); set(p.text, 'text', f.label); set(p.ic, '--a', String(Math.round(f.angle * 180 / Math.PI)) + 'deg'); } });
  set(F.mother.el, 'display', M.mother ? '' : 'none'); if (M.mother) campPageHudPaintMeter(F.mother, M.mother);
  const FI = R.first, fm = M.first; set(FI.el, 'display', fm ? '' : 'none');
  if (fm) { while (FI.items.length < fm.items.length) { const grp = campPageHudEl(doc, 'div', 'ph-fc', FI.el); FI.items.push({ el: grp, key: campPageHudEl(doc, 'span', 'ph-k', grp), word: campPageHudEl(doc, 'span', 'ph-lab', grp), note: campPageHudEl(doc, 'span', 'ph-note', grp) }); } set(FI.el, 'opacity', String(Math.round(0.72 * fm.a * 100) / 100)); FI.items.forEach((it, i) => { const x = fm.items[i]; set(it.el, 'display', x ? '' : 'none'); if (x) { set(it.key, 'text', x.key); set(it.word, 'text', x.word); set(it.el, 'cls', 'ph-fc' + (x.lit ? ' lit' : '')); set(it.note, 'text', x.note || ''); set(it.note, 'display', x.note ? '' : 'none'); } }); } // (a pair with no chip now, the Enter one when no order can be given, is hidden, not left with the old words)
  while (R.pills.length < M.places.length) R.pills.push(campPageHudEl(doc, 'div', 'ph-p ph-place', R.root));
  R.pills.forEach((p, i) => { const pl = M.places[i]; set(p, 'display', pl ? '' : 'none'); if (pl) { set(p, 'text', pl.name); set(p, 'cls', 'ph-p ph-place' + (pl.goal ? ' goal' : '')); } });
  const T = R.stock, k = M.stock; set(T.oreFill, 'width', Math.round(k.ore.frac * 1000) / 10 + '%'); campPageHudPips(doc, R, k.missiles.cap);
  set(T.oreFill, 'cls', 'ph-fill ph-ore' + (k.ore.low ? ' low' : '')); if (T.oreRes) { set(T.oreRes, 'width', Math.round((k.ore.reserve || 0) * 1000) / 10 + '%'); set(T.oreRes, 'display', k.ore.reserve > 0 ? '' : 'none'); } // the shield's reserve on the ore meter: a hatched part with a line at its end, and the fill in the shield's colour once the store is down to it (Troy, 17 Dec 2026)
  const ld = !!k.missiles.loading, q0 = k.missiles.n + (k.missiles.building ? 1 : 0); // ld: a build is running or queued (card space-game-missile-reload-mint; Troy, 26 Nov 2026): the Missiles panel is in the player's fire colour (mint) while it lasts, and white again when nothing is queued. q0: the first pip a queued build stands for (the one being built is before it)
  T.pips.forEach((p, i) => { const b = i === k.missiles.n && k.missiles.building, q = !b && i >= q0 && i < q0 + k.missiles.queued; set(p, 'cls', 'ph-pip' + (i < k.missiles.n ? ' on' : '') + (b ? ' build' : '') + (q ? ' queued' : '')); set(p, '--p', (b ? Math.round(k.missiles.progress * 100) : 0) + '%'); }); set(T.key, 'cls', 'ph-k' + (ld ? ' ph-mint' : '')); set(T.missLab, 'cls', 'ph-lab ph-mw' + (ld ? ' ph-mint' : k.missiles.hold ? ' ph-hold' : '')); set(T.queue, 'cls', 'ph-q' + (ld ? ' ph-mint' : '')); set(T.queue, 'text', k.missiles.queued > 0 ? '+' + k.missiles.queued : ''); set(T.queue, 'display', k.missiles.queued > 0 ? '' : 'none'); set(T.key, 'text', k.missiles.key); set(T.key, 'display', k.missiles.key ? '' : 'none'); set(T.oreLab, 'text', k.ore.word); set(T.missLab, 'text', k.missiles.word);
  set(S.key, 'text', M.ship.key); set(S.key, 'display', M.we ? 'none' : ''); // Troy 20 Dec: under the Q strip (W and E order the wing) the panel's own Q badge was a second Q: not shown
  set(S.shield.el, 'display', M.ship.shield ? '' : 'none'); // no shield bar on a fighter
  ['shield', 'hull'].forEach(id => { if (M.ship[id]) campPageHudPaintMeter(S[id], M.ship[id]); });
  if (S.cruiser) { const cr = M.ship.cruiser; set(S.cruiser.el, 'display', cr ? '' : 'none'); if (cr) { set(S.cruiser.tag, 'text', cr.tag); campPageHudPaintMeter(S.cruiser.shield, cr.shield); campPageHudPaintMeter(S.cruiser.hull, cr.hull); set(S.cruiser.el, 'cls', 'ph-cruiser' + (cr.warn ? ' warn' : '')); } }
  if (S.boost && M.ship.boost) { const b = M.ship.boost; campPageHudPaintMeter(S.boost, b); set(S.boost.fill, 'cls', 'ph-fill ph-boost' + (b.on ? ' on' : b.locked ? ' dry' : b.full ? ' full' : '')); set(S.boost.el, 'cls', 'ph-row ph-boostrow' + (b.locked ? ' dry' : '')); } // the boost store: its fill is bright white while it boosts and when it is full, and while it is locked the whole row is dim, the fill the player's pale blue at low strength and the word REFILLING where the percentage goes (never amber: amber is for the ships you protect; card space-game-boost-row-locked-colour)
  if (S.speed && M.ship.speed) { const sp = M.ship.speed; set(S.speed.word, 'text', sp.word); set(S.speed.n, 'text', String(sp.n)); set(S.speed.el, 'display', sp.show ? '' : 'none'); set(S.speed.fill.parentNode || S.speed.fill, 'display', sp.bar ? '' : 'none'); set(S.speed.fill, 'width', Math.round((sp.frac || 0) * 1000) / 10 + '%'); set(S.speed.el, 'cls', 'ph-row ph-speedrow' + (sp.over ? ' on' : '')); }
  if (M.ship.fq && !S.pickRow && doc) { const pr = campPageHudEl(doc, 'div', 'ph-row ph-pickrow', S.el); S.pickRow = { el: pr, name: campPageHudEl(doc, 'b', 'ph-lab', pr), doing: campPageHudEl(doc, 'span', 'ph-lab', pr) }; if (S.el.insertBefore && S.hr) S.el.insertBefore(pr, S.hr); } // the ship picked with W or E and what it is doing (fleet orders, lab): made the first time it is wanted
  if (M.ship.fq && S.pickRow) { const pk = M.ship.pick; set(S.top, 'display', pk ? '' : 'none'); set(S.pickRow.el, 'display', pk ? '' : 'none'); set(S.boost.el, 'display', 'none'); set(S.speed.el, 'display', 'none'); if (S.cruiser) set(S.cruiser.el, 'display', 'none'); set(S.hr, 'display', pk ? '' : 'none'); set(S.shield.el, 'display', pk && M.ship.shield ? '' : 'none'); if (pk) { set(S.pickRow.name, 'text', pk.name + '  '); set(S.pickRow.doing, 'text', pk.doing); } } else if (S.top) { set(S.top, 'display', ''); set(S.hr, 'display', ''); } // fleet orders (lab): the panel shows only the picked ship
  R.we = M.we || null; if (M.we) { R.weWas = true; set(R.fleet.el, 'display', 'none'); set(S.el, 'cls', 'ph-p ph-ship ph-we'); set(S.hr, 'display', 'none'); set(S.el, 'display', M.ship.pick ? '' : 'none'); return; } else if (R.weWas) { R.weWas = false; set(R.fleet.el, 'display', ''); set(S.el, 'cls', 'ph-p ph-ship'); set(S.el, 'display', ''); } // W and E order the wing (src/campwemouse.js): no pill; the panel is the picked ship's alone, under the Q strip, and is not there with nothing picked
  const F2 = R.fleet; set(F2.pkey, 'text', M.pilots.key); set(F2.ekey, 'text', M.friends.key);
  campPageHudPaintRings(doc, F2.pBox, F2.pilots, M.pilots); campPageHudPaintRings(doc, F2.sBox, F2.ships, M.friends); campPageHudPaintEnter(F2.ent, M.friends.enter);
}

// ---- the scene's call ----
// the wave that arrives (card space-game-b7-hit-kill-wave, src/campmoments.js): the edge it comes from glows pink for a third of a second, three chevrons run inward once, and the hostiles' pill slides in. Page elements with CSS keyframes (the
// stylesheet holds still under reduced motion): made when the first wave comes, restarted by each. at: { edge: 'l' | 'r' | 't' | 'b', p: how far along that edge, 0 to 1 }; true when it was started
function campPageHudWaveEdge(s, x, y) { // where a point of the world is seen from the middle of the page, as { edge, p } (src/campmoments.js campMomentsEdge); the page's own geometry as the pills use it: the camera's scroll and zoom over the whole page. null with no camera or at the middle
  const cam = s && s.cameras && s.cameras.main; if (!cam || typeof campMomentsEdge !== 'function') return null;
  const W_ = campPageW(), H_ = campPageH(), z = cam.zoom > 0 ? cam.zoom : 1;
  const hx = typeof fillHalfX === 'function' ? fillHalfX() : 0, hy = typeof fillHalfY === 'function' ? fillHalfY() : 0;
  return campMomentsEdge((x - cam.scrollX - hx - W_ / 2) * z + W_ / 2, (y - cam.scrollY - hy - H_ / 2) * z + H_ / 2, W_, H_);
}
function campPageHudWave(s, at, still) {
  const R = s && s.pageHud; if (!R || !R.root || !at || typeof R.root.ownerDocument !== 'object') return false;
  const doc = R.root.ownerDocument; if (!R.wave) { const el = campPageHudEl(doc, 'div', 'ph-wave', R.root); R.wave = { el, glow: campPageHudEl(doc, 'i', 'ph-wg', el), chev: [0, 1, 2].map(() => campPageHudEl(doc, 'i', 'ph-wc', el)) }; }
  const el = R.wave.el, dir = { r: 0, b: Math.PI / 2, l: Math.PI, t: -Math.PI / 2 }[at.edge] || 0;
  el.setAttribute('data-e', at.edge); if (el.style && el.style.setProperty) el.style.setProperty('--p', Math.round(at.p * 1000) / 10 + '%');
  if (el.classList) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); } // (a new run of the keyframes)
  R.waveAt = typeof performance !== 'undefined' ? performance.now() : 0; R.waveDir = dir;
  if (R.edgeShown && !still) campPageHudSlide(R.edge.el, dir); // the pill is up already (an earlier group): it slides again with the new count
  return true;
}
function campPageHudSlide(el, dir) { // the pill slides in from the edge (angle dir, radians) over 0.25 s: the stylesheet's keyframes on the `translate` property (the pill's own transform keeps its centring); a restart
  if (!el || !el.classList || (typeof campMomentsStill === 'function' && campMomentsStill())) return;
  const d = typeof dir === 'number' ? dir : 0; if (el.style && el.style.setProperty) { el.style.setProperty('--sx', (Math.cos(d) * 4).toFixed(2) + 'em'); el.style.setProperty('--sy', (Math.sin(d) * 4).toFixed(2) + 'em'); }
  el.classList.remove('ph-slide'); void el.offsetWidth; el.classList.add('ph-slide');
}
function campPageHudDrop(s) { // the HUD is taken away; the canvas rows and lists are where they were
  const R = s && s.pageHud; if (R && R.root && R.root.parentNode) R.root.parentNode.removeChild(R.root);
  if (s) { s.pageHud = null; s.pageHudHeld = false; s.pageHudOn = false; s.pageListGeo = null; s.pageQrowGeo = null; s.pageCols = null; }
  if (typeof CAMP_CORNER_SHIFT === 'object') { CAMP_CORNER_SHIFT.tl = 0; CAMP_CORNER_SHIFT.bl = 0; CAMP_CORNER_SHIFT.tr = 0; }
  if (typeof CAMP_CORNER_SHIFTX === 'object') { CAMP_CORNER_SHIFTX.tl = 0; CAMP_CORNER_SHIFTX.bl = 0; CAMP_CORNER_SHIFTX.tr = 0; }
  if (s) { s.pageHudStack = 0; campPageHudHideLines(s, false); if (R && R.backAlpha !== undefined && s.hudBack && s.hudBack.setAlpha) s.hudBack.setAlpha(R.backAlpha); }
}
function campPageHudHideLines(s, on) { // the canvas lines the page HUD replaces that the scene keeps as objects: the bottom key line and its strip, and the labels the world draws at the places (landing 3)
  const off = on && campPageHudHides('keys'), put = (o, v) => { if (o && typeof o.setVisible === 'function' && o.visible !== v) o.setVisible(v); };
  if (s.hud && s.hudOn !== false) put(s.hud.keys, !off); put(s.keysBack, !off);
  const offG = on && campPageHudHides('goal'); if (s.hud) { put(s.hud.obj, !offG); put(s.hud.wave, !offG); } // the goal line and the wave line of the canvas (their words are still set: the column's flow is as it was)
  const offM = on && campPageHudHides('mother'), offH = on && campPageHudHides('post'), offC = on && campPageHudHides('chat'); if (s.hud) { put(s.hud.mother, !offM); put(s.hud.post, !offH); put(s.hud.chat, !offC); } // the mothership's label, the dock and retreat line, the wing's chatter: in the hostiles panel, the goal panel and the radio panel now (card space-game-b3-c-radio-panel)
  const offP = on && campPageHudHides('places'); (s.placeLabels || []).forEach(o => { if (o && o.active !== false) put(o, !offP); }); if (s.relicLabel && s.relicLabel.active !== false) put(s.relicLabel, !offP); // the relic's word is a pill now (campPageHudPlaces), not a canvas label
}
// a full card is up over the battle: the pause card (the H page and the N panel are the pause card's own mode), the H page, and a scene that holds the battle still (Settings, the ready room: Phaser pauses the Campaign, so its frame, and this sync, do not run). The panels are hidden while it is, and come back as they were; the result cards (won, lost, debrief, refit, pick, the ending) take the HUD away already (the mode is not play or pause). With the switch off nothing here runs (card space-game-page-hud-hide-on-cards)
const campPageHudCovered = s => !!s && (s.mode === 'pause' || s.pageHudHeld === true || (typeof campKeysIsOpen === 'function' && campKeysIsOpen(s)));
function campPageHudCover(s, on) { // the scene's own pause and resume events: while the scene is paused no frame runs, so the panels are hidden at once here and shown again by the first frame after the resume
  if (!s) return; s.pageHudHeld = !!on;
  if (on && s.pageHud && s.pageHud.root) campPageHudSet(s.pageHud.root, 'display', 'none');
}
function campPageHudSync(s, now) {
  if (!s || typeof document === 'undefined') return false;
  const C = s.camp, on = !!C && !!C.carrier && campPageHudOn() && (s.mode === 'play' || s.mode === 'pause') && !s.mp;
  if (!on) { if (s.pageHud) campPageHudDrop(s); return false; }
  s.pageHudOn = true; // the scene asks it (the mothership's canvas bar and its place in the stack are not drawn while the HUD is up)
  const K = CAMP_PAGEHUD, t = +now || 0, canvas = s.game && s.game.canvas;
  if (!canvas || typeof canvas.getBoundingClientRect !== 'function') return false;
  if (campPageHudCovered(s)) { if (s.pageHud) campPageHudSet(s.pageHud.root, 'display', 'none'); return false; } // a card is up: nothing is built, placed or painted, the panels wait hidden
  if (!s.pageHud) { s.pageHud = campPageHudBuild(document); s.pageHud.at = -1e9; document.body.appendChild(s.pageHud.root); sceneGone(s, () => campPageHudDrop(s)); if (s.events && s.events.on && !s.pageHudEv) { s.pageHudEv = true; s.events.on('pause', () => campPageHudCover(s, true)); s.events.on('resume', () => campPageHudCover(s, false)); } }
  const R = s.pageHud; if (t - R.at < K.every && t >= R.at) return true; // 10 a second at most
  R.at = t;
  const r = canvas.getBoundingClientRect(), set = campPageHudSet, cam = s.cameras && s.cameras.main, gk = r.width / campPageW(), fs = gk * W * K.em, soy = typeof fillOy === 'function' ? fillOy() : 0; // the HUD sits over the canvas, the same size; the font size is a share of 1280 game px (the canvas's width, unless the flight has taken a wider window's shape: the text does not grow with the extra view); soy: where the canvas HUD's 1280 by 720 safe area starts, game px down
  set(R.root, 'display', ''); // shown again when a card closes (set 'none' while one is up)
  set(R.root, 'left', Math.round(r.left) + 'px'); set(R.root, 'top', Math.round(r.top) + 'px'); set(R.root, 'width', Math.round(r.width) + 'px'); set(R.root, 'height', Math.round(r.height) + 'px'); set(R.root, 'fontSize', Math.round(fs * (typeof rvbTextK === 'function' ? rvbTextK() : 1) * 100) / 100 + 'px'); /* (review B3, src/rvbtext.js: the Text size choice; 1 unless it is Large or Larger) */
  const view = cam ? { x: cam.scrollX + (typeof fillHalfX === 'function' ? fillHalfX() : 0), y: cam.scrollY + (typeof fillHalfY === 'function' ? fillHalfY() : 0), zoom: cam.zoom, was: R.was || {}, pulse: s.momPulse || null, now: typeof performance !== 'undefined' ? performance.now() : 0 } : null; // was: which edge pills showed at the last look (a pill stays until its ship is well inside the screen)
  campPageHudPaint(R, campPageModel(C, view), document);
  campPageHudRowFitPaint(R, r.width, fs);
  const Pn = s.pn, fa = Pn && typeof campPanelFade === 'function' && typeof campPanelsOn === 'function' && campPanelsOn(s) ? campPanelFade(Pn, t) : 1, LM = Pn && fa >= 0 && typeof campPanelsOn === 'function' && campPanelsOn(s) ? campPageHudListModel(Pn, C, t) : null; // the open Q list (the fade first: a list that nothing touches closes)
  const QR = LM && LM.id === 'cruiser' && !LM.pick && CAMP.orderLine && CAMP.orderLine.row ? LM : null, LMV = QR ? null : LM, flown = !!(C.cockpit && typeof campCockpitFlown === 'function' && campCockpitFlown(C)); // the top level of the cruiser's list is a ROW beside the left panel (card space-game-orders-f2-q-row); a target sub-list is still the panel under it
  campPageHudListPaint(R, LMV, fa); campPageHudQrowPaint(R, R.we ? null : QR, fa, flown); // (where W and E order the wing the Q orders are the strip at the top left, always there: no second row opens)
  campPageHudQambPaint(R, Pn && typeof campPanelsOn === 'function' && campPanelsOn(s) ? campPageHudListModel(Object.assign({}, Pn, { open: 'cruiser', pick: null }), C, t) : null, !!QR, flown, typeof campNumKeysOn === 'function' && campNumKeysOn(C)); // (a copy: reading the list's rows must not scroll or open the real one)
  campPageHudHideLines(s, true);
  const OL = !LMV && typeof campOrderLineNow === 'function' ? campOrderLineNow(C, Pn) : null; // the sentence line stands right under the left panel; the open Q list stands there too, so while it is open the line is not shown
  campPageHudSentPaint(R, OL);
  if (R.ship.el.getBoundingClientRect && r.width > 0 && typeof CAMP_CORNER_SHIFT === 'object') {
    const k = gk, A = CAMP.corner.at, th = CAMP.corner.title.h, gap = CAMP.corner.stack, bot = el => (el.getBoundingClientRect().bottom - r.top) / k, shown = el => el.style.display !== 'none';
    const shipB = Math.max(shown(R.ship.el) ? bot(R.ship.el) : 0, R.we && R.qamb && shown(R.qamb.el) ? bot(R.qamb.el) : 0), dyF = (s.cornerDy && s.cornerDy.friendlies) || 0; // (the Q strip is the top of the left column where W and E order the wing)
    if (LMV) { // the open Q list stands under the left panel (its chips), and the page says where its rows are, in the safe area's numbers, for a click
      set(R.list.el, 'top', Math.round((shipB + gap) * k * 10) / 10 + 'px');
      const lc = R.list.el.getBoundingClientRect(), sox = typeof fillOx === 'function' ? fillOx() : 0;
      s.pageListGeo = { x: (lc.left - r.left) / k - sox, y: (lc.top - r.top) / k - soy, w: lc.width / k, h: lc.height / k, rows: LM.rows.map((_, i) => { const b = R.list.rows[i].el.getBoundingClientRect(); return { y0: (b.top - r.top) / k - soy, y1: (b.bottom - r.top) / k - soy }; }) };
    } else s.pageListGeo = null;
    if (QR) { // the row's place: right of the left panel, level with its top (the Q badge's row), not wider than the room before the stock panel; the page says where its chips are, in the safe area's numbers, for a click (src/campanelsdraw.js)
      const rr = b => b.right != null ? b.right : b.left + b.width, sb = R.ship.el.getBoundingClientRect(), tb = R.stock && R.stock.el.getBoundingClientRect ? R.stock.el.getBoundingClientRect() : null, left = Math.round(rr(sb) - r.left + 0.7 * fs), room = tb && tb.left > rr(sb) ? tb.left - r.left - left - 0.7 * fs : r.width - left - 0.7 * fs;
      const gEl = R.goal && R.goal.el, gr = gEl && gEl.style.display !== 'none' && gEl.getBoundingClientRect ? gEl.getBoundingClientRect() : null;
      if (gr && gr.width > 0) { // bug day 1 Dec 2026: beside the left panel the row covered the goal panel's title and number at every window from 1280 to 1920 wide; it stands UNDER the goal panel now, centred on it, still one row (ORCH: the smaller change; Troy can reverse it)
        const mg = 0.7 * fs; set(R.qrow.el, 'maxWidth', Math.max(200, Math.round(r.width - 2 * mg)) + 'px'); set(R.qrow.el, 'top', campPageHudQrowTop((gr.bottom - r.top) + 0.5 * fs, typeof campPageHudTalkRect === 'function' ? campPageHudTalkRect(s, 0, soy) : null, k, 0.5 * fs) + 'px');
        const w = R.qrow.el.getBoundingClientRect().width || 0, cx = (gr.left + rr(gr)) / 2 - r.left; set(R.qrow.el, 'left', Math.round(Math.max(mg, Math.min(r.width - mg - w, cx - w / 2))) + 'px');
      } else { set(R.qrow.el, 'left', left + 'px'); set(R.qrow.el, 'top', Math.round(sb.top - r.top) + 'px'); set(R.qrow.el, 'maxWidth', Math.max(200, Math.round(room)) + 'px'); }
      const rc = R.qrow.el.getBoundingClientRect(), sox = typeof fillOx === 'function' ? fillOx() : 0, chips = R.qrow.chips.slice(0, QR.rows.length).map(o => { const b = o.el.getBoundingClientRect(); return { x0: (b.left - r.left) / k - sox, x1: (rr(b) - r.left) / k - sox, y0: (b.top - r.top) / k - soy, y1: ((b.bottom != null ? b.bottom : b.top + b.height) - r.top) / k - soy }; });
      s.pageQrowGeo = { x: (rc.left - r.left) / k - sox, y: (rc.top - r.top) / k - soy, w: rc.width / k, h: rc.height / k, chips };
      R.qrowBot = gr && gr.width > 0 ? ((rc.bottom != null ? rc.bottom : rc.top + rc.height) - r.top) + 0.5 * fs : 0; // (the radio panel stands under the open row: campPageHudRadioPaint)
    } else { s.pageQrowGeo = null; R.qrowBot = 0; }
    if (OL) { const sb = R.ship.el.getBoundingClientRect(); set(R.sent.el, 'left', Math.round(sb.left - r.left) + 'px'); set(R.sent.el, 'top', Math.round((shipB + gap) * k * 10) / 10 + 'px'); }
    s.pageCols = campPageHudCols(R, r, k, typeof fillOx === 'function' ? fillOx() : 0, soy); // (for the speaker's box and the window beside it)
    // the rows of the canvas that the panels replace keep their PLACE (the lists and the details open under it): the Q CRUISER row's under the ship panel; the FRIENDLIES row's under the friend panel (which slides down with the Q list); the HOSTILES row's under the lowest of the stock and hostiles panels
    CAMP_CORNER_SHIFT.tl = Math.round(shipB - soy - th - A.tl.y); // (the canvas rows are in the safe area: its top is soy below the canvas's)
    if (typeof CAMP_CORNER_SHIFTX === 'object') { const sox = typeof fillOx === 'function' ? fillOx() : 0; CAMP_CORNER_SHIFTX.tl = -sox; CAMP_CORNER_SHIFTX.bl = -sox; CAMP_CORNER_SHIFTX.tr = sox; } // and its left edge sox right of the canvas's: the rows go out to the panels at the window's corners
    const friendB = shipB + dyF + gap + th; // a friendly's details are inside the ship panel now: shipB already has them
    CAMP_CORNER_SHIFT.bl = Math.round(friendB - soy - th - A.bl.y - dyF);
    const stockB = bot(R.stock.el); set(R.foes.el, 'top', Math.round((stockB + gap) * k * 10) / 10 + 'px');
    const rightB = shown(R.foes.el) ? bot(R.foes.el) : stockB;
    CAMP_CORNER_SHIFT.tr = Math.round(rightB - soy - th - A.tr.y);
    // toasts start under the goal panel; the dim plate of the canvas column is not wanted under it
    const gb = shown(R.goal.el) ? bot(R.goal.el) : 0;
    s.pageHudStack = gb > 0 ? Math.ceil(gb) : 0; // (from the canvas's top; the scene takes the safe area's start off it: campPageHudSafeTop)
    campPageHudRadioPaint(R, s, t, k); // the radio panel, under whatever is stacked at the top centre (the goal panel, then the canvas lines under it: the scene's toastTop)
    if (s.hudBack && s.hudBack.setAlpha) { if (R.backAlpha === undefined) R.backAlpha = s.hudBack.alpha; s.hudBack.setAlpha(0); }
    // in space: the pill at the edge for the hostiles off the screen, and a pill for each place in view (world px to the canvas's px)
    const M = R.last = campPageModel(C, view); R.was = M.was; // (the same view as the paint above: both looks gave the same pills)
    const PR = campPageHudPanelRects(R, r, k), TR = campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, soy); if (TR) PR.push(TR); // (the band of a radio scene's words is a panel to the pills while it is up)
    s.tidyCover = typeof tidyCoverRects === 'function' ? tidyCoverRects(TR, R.radio && R.radio.el, r, k) : null; // (the speaker's box and the radio note: the canvas's CRUISER AUTO tag and key badge are not drawn under them; src/tidy12.js)
    const SR = typeof campSelPanelPageRect === 'function' ? campSelPanelPageRect(s, soy) : null; if (SR) PR.push(SR); { const LR = typeof m1lookCommPageRect === 'function' ? m1lookCommPageRect(s, typeof fillOx === 'function' ? fillOx() : 0, soy) : null; if (LR) PR.push(LR); } /* (and the comm window beside the speaker's box, src/m1look.js) */ // (and so is the "Hale selected" panel at the bottom left, a canvas panel: src/campselpanel.js; the Miner's pill lay on it)
    { const BR = campPageHudBarsRect(s, typeof fillOx === 'function' ? fillOx() : 0, soy); if (BR) PR.push(BR); } // (and the player's own bars)
    { const HR = typeof hintChipPageRect === 'function' ? hintChipPageRect(s, r, k) : null; if (HR) PR.push(HR); } // (and the hint chips in the bottom right corner while they are up: src/hintchip.js)
    { const DR = typeof campKeyLaunchPageRect === 'function' ? campKeyLaunchPageRect(s, typeof fillOx === 'function' ? fillOx() : 0, soy) : null; if (DR) PR.push(DR); } { const FR = typeof campFocusPageRect === 'function' ? campFocusPageRect(s, typeof fillOx === 'function' ? fillOx() : 0, soy) : null; if (FR) PR.push(FR); } /* (and the WATCHING label, a canvas label: src/campfocus.js) */ // (and the "DOWN ARROW  dock" prompt, a canvas chip: src/campkeylaunch.js)
    { const GR = typeof campCrewTabsGotoRect === 'function' ? campCrewTabsGotoRect(s, r, k) : null; if (GR) PR.push(GR); } // (and "Orders go to" over the crew tabs, which stands outside the tabs' own rectangle: src/campcrewtabsdraw.js)
    const keyTop = campPageHudKeyRowTop(R, r, k), keyLeft = campPageHudKeyRowLeft(R, r, k); s.pageKeyTop = keyTop > 0 ? keyTop - soy : 0; s.pageKeyLeft = keyLeft > 0 ? keyLeft - (typeof fillOx === 'function' ? fillOx() : 0) : 0; // (the key row's top in the safe area's numbers: the speaker's box stands over the pills' row over it, src/campspeechlow.js)
    if (typeof campCapWideVeil === 'function') campCapWideVeil(s, R.first && R.first.el, r, k); // the speaker's box may lie over the key row while a line is up: the row is not shown under it (Troy, 23 Dec 2026; src/campspeechlow.js)
    const pillFloor = typeof campSpeechLowPillFloor === 'function' && typeof campSpeechLow === 'function' && campSpeechLow(C) ? campSpeechLowPillFloor(TR, keyTop, campPageH()) : keyTop; // (while the speaker's box stands at the very foot the pills there sit just over it, and come back down when the line ends: src/campspeechlow.js)
    const PC = campPageHudEdgesClear(M, PR, pillFloor), PP = campPageHudPlacesClear(M.places, PR); // the pills are put clear of the panels (and of each other) now that the panels are in place
    R.pillBoxes = campPageHudPillBoxes(M, PC, PR, typeof fillOx === 'function' ? fillOx() : 0, soy); // where they stand, for the canvas's goal label to keep out of (src/campaignscene.js)
    if (PC.edge) { set(R.edge.el, 'left', Math.round(PC.edge.x * k) + 'px'); set(R.edge.el, 'top', Math.round(PC.edge.y * k) + 'px'); set(R.edge.ic, '--a', String(Math.round(PC.edge.angle * 180 / Math.PI)) + 'deg'); }
    R.fedges.forEach((p, i) => { const f = PC.fedges[i]; if (f) { set(p.el, 'left', Math.round(f.x * k) + 'px'); set(p.el, 'top', Math.round(f.y * k) + 'px'); set(p.ic, '--a', String(Math.round(f.angle * 180 / Math.PI)) + 'deg'); } });
    R.pills.forEach((p, i) => { const pl = M.places[i], q = PP[i]; if (pl && q) { set(p, 'display', ''); set(p, 'left', Math.round(q.x * k) + 'px'); set(p, 'top', Math.round(q.y * k) + 'px'); } else if (pl) set(p, 'display', 'none'); });
  }
  return true;
}
