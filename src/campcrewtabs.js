// ---------- THE CREW TABS AT THE LEFT EDGE: Hale, Pim, Noor and the cruiser, big things to click (Troy, 17 Dec 2026) ----------
// Troy: "should selecting pim, noor, or hale be easier? like the left side.. or right side.. using fitts law to make it easy to move the mouse over.. maybe even include the cruiser.. and their
// shield/hull/ore info". Of the four ways shown him he took "d...with a expanded": slim tabs flush to the left edge of the screen at rest, which grow into full tiles when the mouse comes near that edge.
//   AT REST    four tabs CAMPCREWTABS.rest px wide (the pilot's colour down the edge, a small face, thin shield and hull bars; the cruiser's has a third, her ore), top to bottom Hale, Pim, Noor, Cruiser,
//              under the Q orders strip. An edge is the easiest target there is: the pointer stops on it.
//              EVERY TILE SAYS WHAT ITS PILOT IS DOING (Troy, 23 Dec 2026, mock B: "the left column becomes the one place to read the fight"): at rest too a tile has the name and ONE plain line (`line`:
//              guarding the cruiser, attacking Raider 2, docked · repair 12 s; the cruiser's: her job, and under it how many fighters she is mending), so a tab at rest is wide enough for that line
//              (CAMPCREWTABS.rest was 52, a face and two bars).
//   GROWN      the mouse within CAMPCREWTABS.near px of the left edge (and until it is CAMPCREWTABS.far px away again: no flicker at the line), or while one pilot is picked: tiles CAMPCREWTABS.open px
//              wide with the face, the name, what he is doing, shield and hull with their numbers; the cruiser's with her ore and a line at the reserve. They grow SIDEWAYS only: nothing moves under the mouse.
//   A CLICK    on Pim's or Noor's tab: the NEXT W or E goes to that pilot alone. It is the very pick a left click on his fighter makes (src/campclick.js campClickPick, src/camptarget.js campSelHold: nothing
//              is forked), so the order's own code lets it go after the order (src/campwemouse.js campWeDone), as do Esc and a click on empty space. On Hale's tab, or on the picked tab again: the whole
//              wing. On the cruiser's tab: she is selected as a left click on her selects her (src/camprclick.js: the ring, the right click then orders her), and on her tab again let go.
//   THE LINE   "Orders go to: whole wing" or the pilot's name, a small plate over the first tab (the mock had it in the Q strip: at 1280 wide the strip then ran under the goal panel, seen in a browser).
//   A FLASH    a tab whose ship was hit in the last CAMPCREWTABS.fireMs flashes red; one whose hull is under CAMPCREWTABS.hurt of whole (or the cruiser's ore under the reserve) pulses amber.
//   THE CAMERA a click on Pim's, Noor's or the cruiser's tab also swings the view to that ship, and Hale's tab brings it back (Troy, 18 Dec 2026): src/camptabcam.js, its own switch (?tabcam=0); nothing in this file knows of it.
// No digit keys: a bare 1 to 4 already gives the Q orders. A click on a tab is the tab's: it starts no drag and reaches no ship under it (src/campdrag.js campDragCanStart asks campCrewTabsOver), and E with
// the mouse on the tabs gives no order (there is nothing under the mouse to order at; W, which needs no mouse, works there).
// Only where W and E order the wing (campWeOn). Switch: CAMP.flags.crewtabs, ?crewtabs=0 in the address (off: nothing is drawn and no click is taken, exactly as before).
// Pure (no Phaser, no page): tests/crewtabs.mjs. The view is src/campcrewtabsdraw.js and src/campcrewtabs.css. Sizes are game px (the 1280 by 720 view's), measured from the canvas's own top left corner.
//   campCrewTabsOn(C)                    is it on for this battle
//   campCrewTabsReserve()                the ore the cruiser keeps back: CAMP.ore.reserve where the table has it, else CAMPCREWTABS.reserve
//   campCrewTabsModel(C)                 what the tabs show now: { picked ('' | 'pim' | 'noor'), hold (a pilot is picked: the tiles stay grown), goto: { label, name, one }, tiles: [{ id, kind, name, squad, self,
//                                        out, color, color2, shield: { frac, n } | null, hull: { frac, n } | null, ore: { frac, n, reserve, at, low } (the cruiser's), fire, hurt, tone, state, sel, wing, chip }] }
//   campCrewTabsCount(C, self, sq, out)  the countdown a tile shows (Troy, 23 Dec 2026, mock B: "countdown lives on your tile"): null, or { id, n (whole seconds; 0: nothing is timed), ms, frac (the share left, 0 to 1; null: the
//                                        view keeps the most it saw, campCrewTabsDrain), hold, word }. Hale's is the bay's own count (src/campbaycount.js campBayCountRow: landing, the turn-round, the repair that holds him, the
//                                        lift out) or the wait for a new fighter (src/camphurthud.js); a wing pilot's is his mend in the bay (C.repairs, src/camprepair.js). A VIEW: every number is read, none is written.
//   campCrewTabsDrain(mem, tile, c)      the share of a tile's ring that is left: c.frac where the sim knows the whole, else c.ms of the most this count has shown (mem: the view's own memory, { tile: { id, max } })
//   campCrewTabsHaleLine(C, f)           what the fighter he flies is doing, in the click orders' own words (src/camprclick.js campRClickDoing: you have the stick, attacking ..., docking), or where a Q order flies him
//   campCrewTabsCruiserLine(C)           what the cruiser is doing: her click order, her job in Mission 1 (src/m1deploy.js), the trip she is on (C.nav), else holding position
//   campCrewTabsGrown(was, x, hold)      are they grown: x is the pointer's px from the left edge (null: no pointer), was: were they grown before
//   campCrewTabsGeo(grown, top, canvasH) where they stand: { x, y, w, h, tile, tiles: [{ id, x, y, w, h }] }
//   campCrewTabsHit(geo, x, y)           the tab under a point: its id, or ''
//   campCrewTabsClick(C, id)             a click on a tab: { used, pick ('wing' | 'pim' | 'noor' | 'cruiser' | ''), say }
const CAMPCREWTABS = {
  rest: 224, open: 256, h: 104,           // px: a tab at rest (wide enough for the name and the line of what the pilot is doing: Troy, 23 Dec 2026; it was 52), a grown tile (it was 184), and the height of both (they grow sideways only)
  top: 176, gap: 10, foot: 96,            // px: where the first one starts (under the Q strip, with room for the toast and the picked ship's line), the least room under the strip, and the room kept free at the foot of the screen (the selection panel and the key row)
  minH: 64,                               // px: on a low window they are shorter, never under this
  near: 260, far: 320,                    // px from the left edge: the mouse this near grows them; they stay grown until it is this far (they were 180 and 240, beside tabs 52 wide)
  compact: { rest: 132, open: 164, h: 56, top: 84, minH: 44, near: 170, far: 230, pill: 30 }, // THE COMPACT TABS AT THE TOP LEFT (Troy, 25 Dec 2026, from a screenshot: the panel sat at the centre left, each card mostly empty): with CAMP.flags.crewcompact (on; ?crewcompact=0, the N panel's row) they start right under the orders row with the "Orders go to" plate between (pill: its room), about half as wide and half as high; the numbers above are the old place's
  fireMs: 1500, hurt: 0.4,                // a hit in the last 1.5 s is "under fire"; a hull under 40 percent is "hull low"
  orders: 8,                              // the most rows of the fleet orders under the tiles (Q expands the tabs)
  reserve: 100,                           // the ore the cruiser keeps back, where CAMP.ore.reserve is not in the table (the ore branch, orch-ore-lifeblood, sets it)
  oreBar: 3,                              // the ore bar is this many reserves long, so the line stands a third of the way along (the bay itself holds far more: the number beside it is the true count)
  order: ['hale', 'pim', 'noor', 'cruiser'],
  squads: { hale: 'red', noor: 'green', pim: 'yellow' }, // whose fighter (src/campxchat.js CHATX.cast, read first)
  colors: { hale: ['#4f86bf', '#ffd166'], pim: ['#e79a4d', '#ffe08a'], noor: ['#7e48c8', '#7e48c8'], cruiser: ['#9fb4c8', '#9fb4c8'] } // the edge of a tab: the pilot's colour and, on its lower third, his stripe (Hale blue and gold, Pim orange and yellow, Noor deep purple)
};
function campCrewTabsCompact() { let off = false; try { off = typeof location !== 'undefined' && !!location && /[?&]crewcompact=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { /* no address */ } return !off && typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.crewcompact === true; }
const campCrewTabsSize = () => (campCrewTabsCompact() ? CAMPCREWTABS.compact : CAMPCREWTABS); // the sizes in force: { rest, open, h, top, minH, near, far }
function campCrewTabsAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]crewtabs=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campCrewTabsOn = C => !!C && typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.crewtabs && !campCrewTabsAddrOff() && typeof campWeOn === 'function' && campWeOn(C);
const campCrewTabsReserve = () => (typeof CAMP === 'object' && CAMP && CAMP.ore && +CAMP.ore.reserve > 0 ? +CAMP.ore.reserve : CAMPCREWTABS.reserve);
const campCrewTabsSquad = id => { const c = typeof CHATX === 'object' && CHATX && CHATX.cast ? CHATX.cast[id] : null; return (c && c.squad) || CAMPCREWTABS.squads[id] || ''; };
const campCrewTabsText = (key, vars, plain) => (typeof uiText === 'function' ? uiText(key, vars) : plain);
const campCrewTabsAgo = (C, at) => (typeof at === 'number' ? C.t - at : Infinity);
const campCrewTabsFrac = (n, max) => (max > 0 ? Math.max(0, Math.min(1, n / max)) : 0);

function campCrewTabsCount(C, self, sq, out) {
  const T = campCrewTabsText, cl = x => Math.max(0, Math.min(1, x));
  if (self) {
    const row = typeof campBayCountRow === 'function' ? campBayCountRow(C) : null; // aboard the cruiser: the bay's own count
    if (row) { const id = row.id || 'deck', M = row.n > 0 && typeof campBayCount === 'function' ? campBayCount(C) : null; return { id, n: row.n | 0, ms: M ? M.ms : (row.n | 0) * 1000, frac: null, hold: id === 'fix', word: T('camp.crewtabs.cd.' + id, { n: row.n | 0 }, id) }; }
    const hm = typeof campHurtHudModel === 'function' ? campHurtHudModel(C) : null; // shot down: the wait for a new fighter
    return hm && hm.wait > 0 ? { id: 'pod', n: hm.wait | 0, ms: (hm.wait | 0) * 1000, frac: null, hold: true, word: String(hm.waitText || '') } : null;
  }
  if (out) return null;
  const r = (C.repairs || []).filter(x => x.squad === sq).sort((a, b) => a.until - b.until)[0]; if (!r) return null; // a wing pilot being mended in the bay
  const left = Math.max(0, r.until - C.t), n = Math.max(1, Math.ceil(left / 1000));
  return { id: 'repair', n, ms: left, frac: cl(left / Math.max(1, r.total || left)), hold: true, word: T('camp.crewtabs.cd.repair', { n }, 'repair ' + n + ' s') };
}
function campCrewTabsDrain(mem, tile, c) {
  if (!c || !(c.n > 0)) { if (mem) delete mem[tile]; return 0; }
  if (c.frac != null) return Math.max(0, Math.min(1, c.frac));
  if (!mem) return 1;
  const m = mem[tile] && mem[tile].id === c.id && mem[tile].max >= c.ms ? mem[tile] : (mem[tile] = { id: c.id, max: c.ms });
  return m.max > 0 ? Math.max(0, Math.min(1, c.ms / m.max)) : 0;
}
function campCrewTabsHaleLine(C, f) {
  const d = typeof campRClickDoing === 'function' ? String(campRClickDoing(C, { who: 'hale', unit: f }) || '') : ''; if (d) return d;
  const home = C.fq && C.fq.home; // a Q order flies him: no hand on the stick
  if (home) return campCrewTabsText(home === 'go' ? 'camp.tdisp.do.road.none' : 'camp.tdisp.do.home', null, home === 'go' ? 'on its way' : 'heading home');
  return campCrewTabsText('camp.sel.do.stick', null, 'you have the stick');
}
function campCrewTabsCruiserLine(C) {
  const d = typeof campRClickDoing === 'function' ? String(campRClickDoing(C, { who: 'cruiser' }) || '') : ''; if (d) return d;
  const w = typeof m1deployCruiserWord === 'function' ? m1deployCruiserWord(C) : ''; if (w) return w;
  if (C.nav && C.nav.on) return C.nav.name ? campCrewTabsText('camp.tdisp.do.road', { where: C.nav.name }, 'on its way to ' + C.nav.name) : campCrewTabsText('camp.tdisp.do.road.none', null, 'on its way');
  return campCrewTabsText('camp.dep.job.hold', null, 'holding position');
}
function campCrewTabsModel(C) {
  if (!C || !C.carrier) return null;
  const K = CAMPCREWTABS, f = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null, selfSq = f ? f.squad : campCrewTabsSquad('hale');
  const e = typeof campRClickPilot === 'function' ? campRClickPilot(C) : null, S = C.clickord || null, cruiserSel = !!(S && S.sel === 'cruiser' && typeof campRClickOn === 'function' && campRClickOn(C));
  const haleSel = !!(S && S.sel === 'hale' && typeof campRClickOn === 'function' && campRClickOn(C)); // Troy 20 Dec: 7 (or his tab) selects Hale alone (src/campnumkeys.js): his tab, and the line over the tabs, say so; any selection opens the tabs (hold), none leaves them flush
  const wingName = campCrewTabsText('camp.crewtabs.wing', null, 'whole wing');
  let picked = '';
  let tiles = K.order.map(id => {
    const col = K.colors[id];
    if (id === 'cruiser') {
      const c = C.carrier, st = campCruiserStatus(C), res = campCrewTabsReserve(), bar = res * K.oreBar, low = st.ore.n < res;
      const fire = Math.min(campCrewTabsAgo(C, C.shieldHitAt), campCrewTabsAgo(C, c.hurtAt)) < K.fireMs, hurt = st.hull.frac < K.hurt;
      const state = fire ? campCrewTabsText('camp.crewtabs.fire', null, 'under fire') : hurt ? campCrewTabsText('camp.crewtabs.hurt', null, 'hull low') : low ? campCrewTabsText('camp.crewtabs.orelow', null, 'ore low') : (typeof m1deployCruiserWord === 'function' && m1deployCruiserWord(C)) || campCrewTabsText('camp.xc.name.arjun', null, 'Arjun');   // (Mission 1's deploying, src/m1deploy.js: her job, or that the transport is exposed)
      const mending = typeof campRepairState === 'function' ? campRepairState(C).n : 0; // the fighters she is mending in her bay (src/camprepair.js)
      return { id, kind: 'ship', name: typeof campOrderLineCruiser === 'function' ? campOrderLineCruiser() : 'Cruiser', squad: '', self: false, out: c.hp > 0, color: col[0], color2: col[1], you: '',
        line: c.hp > 0 ? campCrewTabsCruiserLine(C) : campCrewTabsText('camp.corner.lost', null, 'lost'), sub: mending > 0 ? campCrewTabsText('camp.crewtabs.mending', { n: mending }, 'repairing ' + mending) : '',
        shield: { frac: st.shield.frac, n: st.shield.n }, hull: { frac: st.hull.frac, n: st.hull.n },
        ore: { frac: campCrewTabsFrac(st.ore.n, bar), n: st.ore.n, reserve: res, at: 1 / K.oreBar, low, line: campCrewTabsText(low ? 'camp.crewtabs.under' : 'camp.crewtabs.reserve', { n: res }, (low ? 'under reserve ' : 'reserve ') + res) },
        fire, hurt: !fire && (hurt || low), tone: fire ? 'fire' : hurt || low ? 'hurt' : '', state, sel: cruiserSel, wing: false, chip: cruiserSel ? campCrewTabsText('camp.crewtabs.chip.orders', null, 'ORDERS') : '', count: null };
    }
    const sq = campCrewTabsSquad(id), self = sq === selfSq, u = self && f ? f : C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.squad === sq && x.hp > 0) || null;
    const name = (typeof campSelLabel === 'function' && typeof CAMP_SELPILOT === 'string' ? campSelLabel(CAMP_SELPILOT + sq) : '') || id.charAt(0).toUpperCase() + id.slice(1);
    const one = !self && !!e && e.squad === sq; if (one) picked = id;
    const sh = u && typeof campFShieldOn === 'function' && campFShieldOn(C, u) ? { frac: campFShieldFrac(u, C), n: Math.max(0, Math.round(u.fsh === undefined ? campFShieldMax(C, u) : u.fsh)) } : null;
    const hull = u ? { frac: campCrewTabsFrac(u.hp, u.maxHp || u.hp), n: Math.max(0, Math.round(u.hp)) } : null;
    const fire = !!u && Math.min(campCrewTabsAgo(C, u.hurtAt), campCrewTabsAgo(C, u.fshHitAt)) < K.fireMs, hurt = !!hull && hull.frac < K.hurt;
    const home = !u && (self || (typeof campWingDocked === 'function' && campWingDocked(C, sq).length > 0));
    let state = '';
    if (!u) state = campCrewTabsText(home ? 'camp.corner.bay' : 'camp.corner.lost', null, home ? 'in the bay' : 'lost');
    else if (fire) state = campCrewTabsText('camp.crewtabs.fire', null, 'under fire');
    else if (hurt) state = campCrewTabsText('camp.crewtabs.hurt', null, 'hull low');
    else if (self) state = wingName;
    else state = (typeof campTdispDoing === 'function' && campTdispDoing(C, u)) || '';
    const count = campCrewTabsCount(C, self, sq, !!u);
    const line = count && count.word ? count.word : !u ? state : self ? campCrewTabsHaleLine(C, u) : (typeof campTdispDoing === 'function' && String(campTdispDoing(C, u) || '')) || state; // what he is doing NOW: the count, else his order (the red flash and the amber pulse say he is hit or hurt: `state` keeps those words)
    return { id, kind: 'pilot', name, squad: sq, self, out: !!u, color: col[0], color2: col[1], shield: sh, hull, ore: null, fire, hurt: !fire && hurt, tone: fire ? 'fire' : hurt ? 'hurt' : '', state, line, sub: '', you: self ? campCrewTabsText('camp.crewtabs.you', null, 'you') : '', sel: one, wing: false, chip: '', count };
  });
  if (C.onefight && (C.onefight.game ? typeof campOneFightGameOn === 'function' && campOneFightGameOn() : !C.onefight.wing)) tiles = tiles.filter(t => t.kind !== 'pilot' || t.self || t.out);   // (in a campaign mission with CAMP.flags.fightfeel on, Troy, 26 Dec 2026: a pilot who is not flying has no card)   // (the one-fight test with the wingmen off, src/camponefight.js: Noor and Pim are not in the fight, so they have no card, not a card that says lost)
  const pt = tiles.find(t => t.id === picked) || null;
  tiles.forEach(t => {
    if (t.kind !== 'pilot') return;
    if (t.self && !pt) { t.sel = !cruiserSel; t.chip = haleSel ? campCrewTabsText('camp.crewtabs.chip.orders', null, 'ORDERS') : campCrewTabsText('camp.crewtabs.chip.wing', null, 'WING'); if (cruiserSel) t.chip = ''; }
    else if (!t.self && !pt) t.wing = t.out && !haleSel && !cruiserSel;
    else if (t.sel) t.chip = campCrewTabsText('camp.crewtabs.chip.orders', null, 'ORDERS');
  });
  if (typeof campFriKeysOwn === 'function') { const at = campFriKeysOwn(C); tiles.forEach(t => { t.tgt = !!at && t.id === at; }); } // the one of the four the friendly keys ([ ], and the backslash) holds as the ship to guard (src/campfrikeys.js): a dashed frame
  return { picked, hold: !!pt || cruiserSel || haleSel, goto: { label: campCrewTabsText('camp.crewtabs.goto', null, 'Orders go to:'), name: pt ? pt.name : cruiserSel || haleSel ? (tiles.find(t => (cruiserSel ? t.id === 'cruiser' : t.self)) || {}).name || wingName : wingName, one: !!pt || cruiserSel || haleSel }, tiles };
}

// ---- Q EXPANDS THE TABS (Troy, 18 Dec 2026: "i want q to not hide the left side.. but expand/collapse") ----
// The tabs hid while a list was open, so Q (the fleet orders) took the left side away. Now Q EXPANDS them in place: the tiles grow as they do for the mouse (name, what he is doing, shield and hull with their
// numbers) and the fleet orders stand under them with their digits (0 Dock: src/data_controls.js campKeyZero). The digits work as with any open Q list (nothing of src/camppanel.js is changed), Q again or Esc
// folds them, a click on a tile still picks that pilot. Another list (the W and E picks, a target sub-list) hides them as before. The sim is not touched: the picture only.
// THE SWITCH: CAMP.flags.qexpand (ON), ?qexpand=0 in the address: Q hides the tabs as before.
//   campCrewTabsQOn()            the switch
//   campCrewTabsStay(open, pick) PURE: are the tabs drawn while this list is open ('' none: yes; 'cruiser' with no sub-list: yes with the switch; any other: no)
//   campCrewTabsQOpen(open, pick) PURE: are they expanded by Q now
//   campCrewTabsOrders(LM)       PURE: the rows under the tiles from the page's list model (src/camppagehud.js campPageHudListModel): [{ id, num, label, ok, lit, zero }], [] when it is not the Q list
function campCrewTabsQAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]qexpand=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campCrewTabsQOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.qexpand && !campCrewTabsQAddrOff();
const campCrewTabsQOpen = (open, pick) => campCrewTabsQOn() && open === 'cruiser' && !pick;
const campCrewTabsStay = (open, pick) => !open || campCrewTabsQOpen(open, pick);
const campCrewTabsOrders = LM => (LM && LM.id === 'cruiser' && !LM.pick && Array.isArray(LM.rows) ? LM.rows.map(r => ({ id: r.id, num: String(r.num == null ? '' : r.num), label: String(r.label || ''), ok: !!r.ok, lit: !!r.lit, zero: !!r.zero })) : []);
function campCrewTabsGrown(was, x, hold) {
  if (hold) return true;
  if (x == null || !isFinite(x) || x < 0) return false;
  const Z = campCrewTabsSize(); return x < Z.near || (!!was && x <= Z.far);
}
function campCrewTabsGeo(grown, top, canvasH) {
  const K = CAMPCREWTABS, Z = campCrewTabsSize(), n = K.order.length, y = Math.max(0, isFinite(top) && top > 0 ? top : Z.top), room = (canvasH > 0 ? canvasH : 720) - K.foot - y;
  const th = Math.max(Z.minH, Math.min(Z.h, Math.floor(room / n))), w = grown ? Z.open : Z.rest;
  return { x: 0, y, w, h: th * n, tile: th, grown: !!grown, tiles: K.order.map((id, i) => ({ id, x: 0, y: y + i * th, w, h: th })) };
}
function campCrewTabsHit(geo, x, y) {
  if (!geo || !isFinite(x) || !isFinite(y) || x > geo.x + geo.w || y < geo.y || y >= geo.y + geo.h) return ''; // (x under 0 is still the tab: the pointer has stopped at the edge)
  const t = geo.tiles[Math.min(geo.tiles.length - 1, Math.floor((y - geo.y) / geo.tile))]; return t ? t.id : '';
}
function campCrewTabsClick(C, id) {
  const none = { used: false, pick: '', say: '' };
  if (!campCrewTabsOn(C) || C.result || CAMPCREWTABS.order.indexOf(id) < 0) return none;
  const M = campCrewTabsModel(C), t = M && M.tiles.find(q => q.id === id); if (!t) return none;
  const S = typeof campClickOrdState === 'function' ? campClickOrdState(C) : null, rc = typeof campRClickOn === 'function' && campRClickOn(C);
  if (id === 'cruiser') { // SHE IS SELECTED, as a left click on her selects her (src/camprclick.js campRClickClick, the same state): the ring, and the right click orders her; on her tab again: let go
    if (!rc || !S || !(C.carrier.hp > 0)) return { used: true, pick: '', say: '' };
    if (S.sel === 'cruiser') { S.sel = ''; return { used: true, pick: 'wing', say: '' }; }
    S.sel = 'cruiser'; S.selAt = C.t; S.n++; if (typeof campSelClear === 'function') campSelClear(C);
    const first = !S.told; S.told = true;
    return { used: true, pick: 'cruiser', say: first ? campCrewTabsText('camp.sel.hint', null, '') : typeof campRClickSaid === 'function' ? campRClickSaid(t.name) : '' };
  }
  if (t.self && !(S && S.sel === 'hale') && typeof campNumPick === 'function' && typeof campNumKeysOn === 'function' && campNumKeysOn(C)) { // Troy 20 Dec: Hale's tab selects him, as 7 does (src/campnumkeys.js); his tab again: the whole wing
    const r = campNumPick(C, 'hale'); return { used: true, pick: r.ok ? 'hale' : '', say: r.say || '' };
  }
  if (t.self || t.sel) { // Hale's tab, or the picked one again: the whole wing
    if (rc && typeof campRClickClear === 'function') campRClickClear(C); else if (typeof campWeUnpick === 'function') campWeUnpick(C);
    return { used: true, pick: 'wing', say: '' };
  }
  if (typeof campClickPick !== 'function' || !campClickPick(C, { kind: 'pilot', squad: t.squad })) return { used: true, pick: '', say: '' }; // (a pilot who is lost is no stop: nothing is picked)
  if (S) S.sel = ''; // he is the one selection now, as a click on his fighter makes him (src/camprclick.js)
  return { used: true, pick: id, say: '' };
}
