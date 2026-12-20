// ---------- [ AND ] STEP THE FRIENDLIES, ENTER SENDS THE PICKED PILOT TO GUARD THE ONE HELD, TAB IS THE ENEMY PICK (Troy, 19 and 20 Dec 2026) ----------
// Troy: "selecting the friendlies on the left. .. [ up.. ] down", then, asked: ] the next friendly, [ the one before, friendlies only, and the list on the left moves with it. His flow:
// 8 (Pim), ] until the miner, Enter: Pim guards the miner. The enemy pick, which ] was, is Tab now (20 Dec; on 19 Dec it was \): the nearest enemy first, then the next on each press, Shift+Tab the one before; \ is the nearest enemy. Space stays the guns.
//   THE LIST    top to bottom as the crew tabs stand at the left, Hale, Pim, Noor, Cruiser, and after them the ships you protect (the miner, the transport: src/camptarget.js campFriList). ] goes down,
//               [ goes up, round at the ends; from nothing ] takes the first and [ the last (so one [ is the miner where there is one). The ship that is WHO (picked with 7 8 9 0, or by the mouse) is
//               stepped over: nobody guards himself. One thing is held: an enemy picked with \ lets the friendly go, and the other way round.
//   WHAT SHOWS  a ship you protect is held as a click on it holds it (campFriShip: the bracket in the flight view, its name in the panel). One of your own four gets a dashed frame on its crew tab
//               (src/campcrewtabsdraw.js, the class tgt).
//   ENTER       with a friendly held this way: WHO guards it. Pim or Noor picked: that pilot. Hale picked: his ship flies there by itself until a flight key. The cruiser picked: her autopilot
//               goes to it. Nobody picked: every fighter but Hale's. With nothing held by the brackets Enter is what it was (attack the enemy held, guard the friendly a click holds, form up).
//   1 2 3       with nobody picked and the brackets on Hale, Pim, Noor or the cruiser, that ship takes the order of the number keys (src/campnumkeys.js: "1, 2, 3 order the picked ship (7, 8, 9, 0
//               or one picked with [ ])").
// Only where the right click orders are on (campRClickOn). Switch: CAMP.flags.frikeys (ON; set here), ?frikeys=0 in the address: ] is the next enemy and \ the nearest threat again, [ and Tab do nothing.
// Pure (no Phaser, no page): tests/frikeys.mjs. The scene's onKey asks campFriKey after W and E and before the lists.
//   campFriKeysOn(C)              is it on for this battle
//   campFriKeysList(C)            the stops now: [{ id ('hale' | 'pim' | 'noor' | 'cruiser' | a ship's id), own, unit, name }], WHO left out
//   campFriKeysAt(C)              the stop held by the brackets now, or null (an enemy picked since, a click on something else, or the ship lost: none)
//   campFriKeysOwn(C)             'hale' | 'pim' | 'noor' | 'cruiser' when the brackets hold one of your own four, else ''
//   campFriKeysStep(C, dir)       ] (1) or [ (-1): the stop taken, or null
//   campFriKeysEnter(C)           Enter: { used: false } with nothing held by the brackets, else { used, ok, say, who, ids, target }; it leaves the event { type: 'numord', what: 'guard', who, ids, verb: 'guard', target, x, y }
//   campFriKey(C, code, busy)     the scene's question for a key (busy: a list is open, a card has just closed, or a modifier is held)
const CAMPFRIKEYS = { ownInCycle: false, own: ['hale', 'pim', 'noor', 'cruiser'], squads: { hale: 'red', noor: 'green', pim: 'yellow' }, done: false };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.frikeys === undefined) CAMP.flags.frikeys = true;
function campFriKeysAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]frikeys=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campFriKeysFlag = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.frikeys && !campFriKeysAddrOff();
const campFriKeysOn = C => !!C && !!C.carrier && campFriKeysFlag() && typeof campRClickOn === 'function' && campRClickOn(C);
const campFriKeysText = (key, vars, plain) => { const t = typeof uiText === 'function' ? uiText(key, vars) : ''; return t && t !== key ? t : plain; };
const campFriKeysSquad = who => { const c = typeof CHATX === 'object' && CHATX && CHATX.cast ? CHATX.cast[who] : null; return (c && c.squad) || CAMPFRIKEYS.squads[who] || ''; };
const campFriKeysFlown = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
function campFriKeysWho(C) { // who takes the order: 'hale' | 'pim' | 'noor' | 'cruiser' | ''
  const s = typeof campRClickSel === 'function' ? campRClickSel(C) : null; if (!s) return '';
  return s.who === 'pilot' ? CAMPFRIKEYS.own.find(w => campFriKeysSquad(w) === s.squad) || '' : s.who;
}
function campFriKeysOwnUnit(C, id) {
  if (id === 'cruiser') return C.carrier.hp > 0 ? C.carrier : null;
  const f = campFriKeysFlown(C), sq = campFriKeysSquad(id), aboard = !!(C.fq && C.fq.docked) || (typeof campDock0OnPad === 'function' && campDock0OnPad(C));
  if (f && f.squad === sq) return aboard ? null : f;
  return C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq && u.hp > 0 && !u.docked) || null;
}
const campFriKeysName = (C, id) => (id === 'cruiser' ? (typeof campOrderLineCruiser === 'function' ? campOrderLineCruiser() : 'Cruiser') : (typeof campSelLabel === 'function' && typeof CAMP_SELPILOT === 'string' && campSelLabel(CAMP_SELPILOT + campFriKeysSquad(id))) || id.charAt(0).toUpperCase() + id.slice(1));
// Troy 20 Dec: the [ ] cycle holds only the ships you protect (the miner, the transport): Hale, Pim, Noor and the cruiser are left out (they have 7 8 9 0). CAMPFRIKEYS.ownInCycle true puts them back
function campFriKeysList(C) {
  if (!campFriKeysOn(C)) return []; const who = campFriKeysWho(C), out = [], seen = {};
  CAMPFRIKEYS.own.forEach(id => { const u = campFriKeysOwnUnit(C, id); if (!u || seen[u.id]) return; seen[u.id] = 1; if (id !== who && CAMPFRIKEYS.ownInCycle) out.push({ id, own: true, unit: u, name: campFriKeysName(C, id) }); });
  (typeof campFriList === 'function' ? campFriList(C) : []).forEach(e => { if (e.unit && !seen[e.unit.id]) { seen[e.unit.id] = 1; out.push({ id: e.id, own: false, unit: e.unit, name: e.name }); } });
  return out;
}
function campFriKeysAt(C) {
  const S = C && C.frikeys; if (!S || !S.id || !campFriKeysOn(C) || C.tgt) return null;
  const e = campFriKeysList(C).find(x => x.id === S.id) || null; if (!e) return null;
  return (e.own ? !C.fsel : C.fsel === e.id) ? e : null; // (a click that holds something else since: the brackets hold nothing)
}
const campFriKeysOwn = C => { const e = campFriKeysAt(C); return e && e.own ? e.id : ''; };
function campFriKeysStep(C, dir) {
  const list = campFriKeysList(C); if (!list.length) return null;
  const cur = campFriKeysAt(C), i = cur ? list.findIndex(x => x.id === cur.id) : -1, e = list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + (dir > 0 ? 1 : -1) + list.length) % list.length];
  const S = C.frikeys || (C.frikeys = { id: '' });
  if (e.own) { C.fsel = ''; C.tgt = ''; if (typeof campMarkTouch === 'function') campMarkTouch(C, false, true); } else if (typeof campFriShip !== 'function' || !campFriShip(C, e.id)) return null;
  const who = campFriKeysWho(C); if (who && who !== 'hale' && who !== 'cruiser' && typeof campSelHold === 'function' && !(typeof campRClickPilot === 'function' && campRClickPilot(C))) campSelHold(C, campFriKeysSquad(who)); // he stays picked (holding a target may let the pick go: it is made again, as src/camprclick.js does)
  S.id = e.id; if (C.clickord) C.clickord.n = (C.clickord.n | 0) + 1; C.events.push({ type: 'fripick', id: e.id, unit: e.unit.id });
  return e;
}
function campFriKeysEnter(C) {
  const e = campFriKeysAt(C); if (!e || C.result) return { used: false };
  const who = campFriKeysWho(C), c = C.carrier, f = campFriKeysFlown(C), S = campClickOrdState(C), t = e.unit, wname = who ? campFriKeysName(C, who) : campFriKeysText('camp.fk.wing', null, 'Wing');
  const no = (key, plain) => ({ used: true, ok: false, who, ids: [], target: t.id, say: campFriKeysText(key, null, plain) }), ids = [];
  if (who === 'cruiser' || who === 'hale') {
    const r = typeof campClickOrdGive === 'function' ? campClickOrdGive(C, who, { kind: who === 'cruiser' && t === f ? 'hale' : 'friend', id: t.id, unit: t, name: e.name, ward: e.own ? '' : e.id }) : null; if (!r || !r.ok) return no('camp.fk.no', 'Nobody can take that.');
    ids.push(who === 'cruiser' ? c.id : f.id);
  } else {
    const own = f ? f.squad : (C.fq && C.fq.haleSquad) || '', squads = (who ? [campFriKeysSquad(who)] : CAMPFRIKEYS.own.map(campFriKeysSquad)).filter(sq => sq && sq !== own && sq !== t.squad), W = S.wing || (S.wing = {}); let busy = 0;
    squads.forEach(sq => {
      const was = C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.squad === sq && x.hp > 0 && !x.docked);
      if (was && typeof campWeStory === 'function' && campWeStory(C, was)) { busy++; return; } // the story wins: he is not taken off its job
      const r = typeof campWingOrder === 'function' ? campWingOrder(C, sq, 'guard', t === c ? null : t.id, 'key') : null; if (!r || !r.ok) return;
      const u = was || C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.squad === sq && x.hp > 0 && !x.docked); if (!u) { ids.push('bay:' + sq); return; }
      ids.push(u.id); if (t !== c) W[u.id] = { guard: t.id, order: u.order, at: C.t }; else delete W[u.id]; // (the dashed line of a guard: src/campclickorddraw.js)
    });
    if (!ids.length) return busy ? no('camp.no.webusy', 'That pilot is on a job.') : no('camp.fk.no', 'Nobody can take that.');
    const Q = typeof campFleetQState === 'function' ? campFleetQState(C) : null; if (Q && (Q.mode === 'with' || Q.mode === 'dock')) { Q.mode = 'go'; Q.nextOrders = 0; Q.force = false; } // (the fleet orders' upkeep would give the pilots its own order again)
    if (!e.own && typeof campFriShip === 'function') campFriShip(C, e.id); if (who && typeof campSelHold === 'function' && !(typeof campRClickPilot === 'function' && campRClickPilot(C))) campSelHold(C, campFriKeysSquad(who));
  }
  S.n++; C.events.push({ type: 'numord', what: 'guard', who, ids, verb: 'guard', target: t.id, x: t.x, y: t.y });
  return { used: true, ok: true, who, ids, target: t.id, say: campFriKeysText('camp.fk.guard', { who: wname, name: e.name }, wname + ': guard ' + e.name) };
}
function campFriKey(C, code, busy) {
  if (busy || !campFriKeysOn(C) || C.result) return { used: false };
  if (code === 'BracketRight' || code === 'BracketLeft') { const e = campFriKeysStep(C, code === 'BracketRight' ? 1 : -1); return { used: true, ok: !!e, say: e ? '' : campFriKeysText('camp.fk.none', null, 'No friendly to pick.'), pick: e ? e.id : '' }; }
  if (code === 'Enter' || code === 'NumpadEnter') return campFriKeysEnter(C);
  return { used: false };
}
// the keys' table where they are on: ] is no longer the enemy pick's, Tab walks the enemies (nearest first, then the next: campTgtCycle, which ] was; Shift+Tab the one before: src/camptabkey.js), \ is the nearest enemy, and the rows of the H page, Settings and the keys page say so
function campFriKeysInstall(force) {
  try {
    if (!(force === true || (campFriKeysFlag() && typeof campWeStatic === 'function' && campWeStatic())) || CAMPFRIKEYS.done || typeof CAMP_KEYS !== 'object' || typeof CAMP_FRIKEYS !== 'object') return false;
    CAMPFRIKEYS.done = true;
    const was = CAMP_KEYS.hostiles.k, near = CAMP_KEYS.near.k;
    CAMP_KEYS.friprev = { k: '[', codes: ['BracketLeft'] }; CAMP_KEYS.frinext = { k: ']', codes: ['BracketRight'] };
    CAMP_KEYS.hostiles = { k: 'Tab', codes: ['Tab'] }; // (Troy, 20 Dec 2026: Tab is the next enemy and Shift+Tab the one before, read on the window by src/camptabkey.js; \ stays the nearest enemy, on every press. On 19 Dec the backslash walked them)
    const g = typeof CONTROLS === 'object' && Array.isArray(CONTROLS) ? CONTROLS.find(x => x.id === 'campaign') : null;
    if (g) g.rows = g.rows.map(r => (r.sub === CAMP_FRIKEYS.sub && r.k.length === 1 && r.k[0] === was ? Object.assign({}, CAMP_FRIKEYS.rows.fri) : r.sub === CAMP_FRIKEYS.sub && r.k.length === 1 && r.k[0] === near ? Object.assign({}, CAMP_FRIKEYS.rows.enemy) : r)).concat([Object.assign({}, CAMP_FRIKEYS.rows.near)]);
    if (typeof SCRKEYS === 'object' && SCRKEYS) SCRKEYS.groups.forEach(q => { q.rows = q.rows.map(r => (r[0] === 'enemy' ? ['frienemy', ['hostiles']] : r)); if (q.id === 'fleet' && !q.rows.some(r => r[0] === 'frikeys')) { const i = q.rows.findIndex(r => r[0] === 'frienemy'); q.rows.splice(i < 0 ? q.rows.length : i, 0, ['frikeys', ['friprev', 'frinext']]); } });
    return true;
  } catch (e) { return false; /* the old keys stay */ }
}
campFriKeysInstall(false);
