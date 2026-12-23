// ---------- THE NUMBER KEYS: 1 2 3 are the orders, 8 9 0 pick who takes them (Troy, 19 Dec 2026; the picks moved 22 Dec 2026) ----------
// Troy: "1-fly to goal, 2-fly to cruiser (defends) .. 3 fly to me .. 0 - selects cruiser (not dock).. 9 selects noor, 8 selects pim.. 7 selects hale." And, asked: 1, 2 and 3 order the picked ship; with nobody
// picked they order all the fighters (not the cruiser, and not Hale); 7 then 1, 2 or 3 puts Hale on autopilot doing that order until any flight key takes the stick back.
//   THE PICKS   8 Hale, 9 Pim, 0 Noor (Troy, 22 Dec 2026: "what about 890 for hale,pim,noor.. and i can control the cruiser by clicking on it"; they were 7 8 9 0 with the cruiser on 0). The cruiser has no key: a click on her picks her. They are the selections the mouse already makes (a left click on Hale or the cruiser, a click on a pilot or his crew tab: src/camprclick.js,
//               src/campcrewtabs.js), so the tabs at the left, the ring and the right click all follow. The same digit again lets go: the orders go to the wing again. Esc lets a pilot go, as before.
//               0 NEVER DOCKS now. Aboard (in the bay, on the flight deck) 0 is still key 0's own: it launches him (src/campdock0.js). To dock: Down beside the cruiser, a right click on her, or the list (Q, or Shift+Q where Q flies him: src/campmekeys.js) then 0.
//   THE ORDERS  1 fly to the goal, 2 fly to the cruiser and defend her, 3 fly to me (Hale).
//               nobody picked    Pim and Noor (every fighter but the one he flies), the cruiser not: 1 they guard the ship the goal is, attack it when it is hostile, or go to the place; 2 guard the cruiser; 3 guard Hale
//               Pim or Noor      that pilot alone, the same three
//               Hale             the pilots' own flying has his ship until any flight key (src/campclickord.js campClickOrdGive, nothing forked): 1 to the goal, 2 to the cruiser to guard her; 3 is himself: refused
//               the cruiser      1 her autopilot to the goal (src/campnav.js), 2 she stops and holds where she is, 3 she comes to Hale (src/campcockpit.js campCockpitCome)
//               A pick stays after the order, so 8 then 1 then 2 is Pim twice. An order of the keys ends the fleet orders' "with me" and "dock" upkeep (src/campfleetq.js), which would give the pilots theirs again.
// The Q list is as it was (Q then a digit: the whole fleet's order, 0 Dock); only the BARE digits changed, and bare 4, 5 and 6 do nothing now.
// Only where the right click orders are on (campRClickOn: the page he plays, the lab, a lane). Switch: CAMP.flags.numkeys (ON; set here), ?numkeys=0 in the address: the digits as before (1 to 6 the Q list's
// rows, 0 docks Hale). Pure (no Phaser, no page): tests/numkeys.mjs. The scene's onKey asks campNumKey before key 0 and the lists; the rows of the H page and of Settings are CAMP_NUMKEYS in src/data_controls.js.
//   campNumKeysOn(C)            is it on for this battle
//   campNumWho(C)               who is picked: 'hale' | 'pim' | 'noor' | 'cruiser' | '' (nobody: the wing)
//   campNumPick(C, who)         a pick key: { used, ok, pick, say }
//   campNumOrder(C, n)          an order key (1, 2 or 3): { used, ok, say, what ('goal' | 'cruiser' | 'me'), who, ids: the ships that took it }; it also leaves the event { type: 'numord', what, who, ids, verb, target, x, y }
//   campNumKey(C, code, busy)   the scene's question for a key (busy: a list is open, or a modifier is held): { used: false } when the key is not ours now
const CAMPNUMKEYS = { haleAuto: false, picks: { 8: 'hale', 9: 'pim', 0: 'noor' } /* Troy, 22 Dec 2026: 8 9 0 are Hale, Pim, Noor; the cruiser has no key, she is picked by a click (was 7 8 9 0 with the cruiser) */, orders: { 1: 'goal', 2: 'cruiser', 3: 'me' }, squads: { hale: 'red', noor: 'green', pim: 'yellow' }, done: false };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.numkeys === undefined) CAMP.flags.numkeys = true;
function campNumKeysAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]numkeys=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campNumKeysFlag = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.numkeys && !campNumKeysAddrOff();
const campNumKeysOn = C => !!C && !!C.carrier && campNumKeysFlag() && typeof campRClickOn === 'function' && campRClickOn(C);
const campNumText = (key, vars, plain) => { const t = typeof uiText === 'function' ? uiText(key, vars) : ''; return t && t !== key ? t : plain; };
const campNumSquad = who => { const c = typeof CHATX === 'object' && CHATX && CHATX.cast ? CHATX.cast[who] : null; return (c && c.squad) || CAMPNUMKEYS.squads[who] || ''; };
const campNumOfSquad = sq => Object.keys(CAMPNUMKEYS.squads).find(w => campNumSquad(w) === sq) || '';
const campNumName = (C, who) => (who === 'cruiser' ? (typeof campOrderLineCruiser === 'function' ? campOrderLineCruiser() : 'Cruiser') : (typeof campSelLabel === 'function' && typeof CAMP_SELPILOT === 'string' && campSelLabel(CAMP_SELPILOT + campNumSquad(who))) || who.charAt(0).toUpperCase() + who.slice(1));
const campNumFlown = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campNumAboard = C => !!(C.fq && C.fq.docked) || (typeof campDock0OnPad === 'function' && campDock0OnPad(C));
function campNumWho(C) {
  if (!campNumKeysOn(C)) return ''; const s = campRClickSel(C); if (!s) return '';
  return s.who === 'pilot' ? campNumOfSquad(s.squad) : s.who;
}
function campNumPick(C, who) {
  if (!campNumKeysOn(C) || C.result || !CAMPNUMKEYS.squads[who] && who !== 'cruiser') return { used: false };
  const S = campClickOrdState(C), name = campNumName(C, who);
  if (campNumWho(C) === who) { campRClickClear(C); S.n++; return { used: true, ok: true, pick: '', say: campNumText('camp.nk.wing', null, 'Orders go to the wing') }; } // the same key again: let go
  if (who === 'cruiser') { if (!(C.carrier.hp > 0)) return { used: true, ok: false, pick: '', say: '' }; if (typeof campSelClear === 'function') campSelClear(C); S.sel = 'cruiser'; S.selAt = C.t; }
  else if (who === 'hale' || campNumSquad(who) === (campNumFlown(C) || {}).squad) { // the ship he flies (Hale; another pilot's while the story has him in it)
    if (!campNumFlown(C) || campNumAboard(C)) return { used: true, ok: false, pick: '', say: campNumText('camp.nk.no.aboard', null, 'Hale is aboard.') };
    if (typeof campSelClear === 'function') campSelClear(C); S.sel = 'hale'; S.selAt = C.t; if (typeof campHalePickSync === 'function') campHalePickSync(C);
  } else { if (typeof campSelHold !== 'function' || !campSelHold(C, campNumSquad(who))) return { used: true, ok: false, pick: '', say: campNumText('camp.nk.no.out', { name }, name + ' is not out.') }; S.sel = ''; }
  S.n++; S.told = true; C.events.push({ type: 'numpick', who });
  return { used: true, ok: true, pick: who, say: typeof campRClickSaid === 'function' ? campRClickSaid(name) : name };
}
function campNumGoal(C) { // where order 1 goes: { unit (a ship, or null), x, y, name, row (the autopilot's own row) }, or null when the mission has no goal now
  const f = typeof campNavFind === 'function' ? campNavFind(C, 'the objective') : null, row = f && f.row; if (!row) return null;
  const t = (typeof campNavTarget === 'function' && campNavTarget(C, row)) || row, u = row.ref && C.by && C.by[row.ref] && C.by[row.ref].hp > 0 && C.by[row.ref].team ? C.by[row.ref] : null;
  return { unit: u, x: Math.round(t.x), y: Math.round(t.y), name: String(row.name || ''), row };
}
function campNumOrder(C, n) {
  const what = CAMPNUMKEYS.orders[n]; if (!campNumKeysOn(C) || C.result || !what) return { used: false };
  let who = campNumWho(C) || (typeof campFriKeysOwn === 'function' ? campFriKeysOwn(C) : ''); const c = C.carrier, f = campNumFlown(C), S = campClickOrdState(C), no = /* (nobody picked with a digit: the one of your own four the brackets hold, src/campfrikeys.js) */ (key, plain, vars) => ({ used: true, ok: false, what, who, ids: [], say: campNumText(key, vars, plain) });
  const g = what === 'goal' ? campNumGoal(C) : null; if (what === 'goal' && !g) return no('camp.nav.no.nogoal', 'No goal now.');
  const cname = campNumName(C, 'cruiser'), words = { goal: 'camp.nk.ord.goal', cruiser: 'camp.nk.ord.cruiser', me: 'camp.nk.ord.me' }[what], plain = { goal: ': fly to the goal', cruiser: ': defend the cruiser', me: ': fly to Hale' }[what];
  const said = w => campNumText(words, { who: w }, w + plain), ev = (ids, verb, target, x, y) => C.events.push({ type: 'numord', what, who, ids, verb, target: target || '', x, y });
  if (who === 'cruiser') {
    if (what === 'goal') { const r = campNavCheck(C, 'the objective'); if (!r.ok || !r.row) return { used: true, ok: false, what, who, ids: [], say: r.say || '' }; const go = campNavFly(C, r.row, !!r.fast, 'key'); if (!go.ok) return { used: true, ok: false, what, who, ids: [], say: go.say || '' }; S.n++; ev([c.id], 'go', g.unit ? g.unit.id : '', g.x, g.y); return { used: true, ok: true, what, who, ids: [c.id], say: said(cname) }; }
    if (what === 'cruiser') { C.nav = null; S.cruiser = null; S.n++; ev([c.id], 'hold', '', c.x, c.y); return { used: true, ok: true, what, who, ids: [c.id], say: campNumText('camp.nk.ord.hold', { who: cname }, cname + ': holding here') }; }
    const r = typeof campCockpitCome === 'function' ? campCockpitCome(C, 'key') : { ok: false, say: '' }; if (!r.ok) return { used: true, ok: false, what, who, ids: [], say: f ? r.say || '' : campNumText('camp.nk.no.aboard', null, 'Hale is aboard.') };
    S.n++; ev([c.id], 'guard', f.id, f.x, f.y); return { used: true, ok: true, what, who, ids: [c.id], say: said(cname) };
  }
  if (who === 'hale') {
    if (!CAMPNUMKEYS.haleAuto) return no('camp.nk.no.self', 'That is you.'); // Troy 20 Dec: 7 selects Hale alone; no autopilot, and the wing is not ordered
    if (what === 'me') return no('camp.nk.no.self', 'That is you.'); if (!f || campNumAboard(C)) return no('camp.nk.no.aboard', 'Hale is aboard.');
    const u = what === 'goal' ? g.unit : c, hit = u && u !== f ? { kind: u.team === 'alien' ? 'hostile' : 'friend', id: u.id, unit: u, name: u === c ? cname : g.name } : what === 'goal' && !u ? { kind: 'point', x: g.x, y: g.y, name: g.name } : null;
    const r = hit && typeof campClickOrdGive === 'function' ? campClickOrdGive(C, 'hale', hit) : null; if (!r || !r.ok) return no('camp.nk.no.none', 'Nobody can take that.');
    ev([f.id], r.verb, hit.unit ? hit.unit.id : '', hit.unit ? hit.unit.x : hit.x, hit.unit ? hit.unit.y : hit.y); return { used: true, ok: true, what, who, ids: [f.id], say: said(campNumName(C, 'hale')) };
  }
  if (what === 'me' && (!f || campNumAboard(C))) return no('camp.nk.no.aboard', 'Hale is aboard.');
  const own = f ? f.squad : (C.fq && C.fq.haleSquad) || '', squads = (who ? [campNumSquad(who)] : ['pim', 'noor', 'hale'].map(campNumSquad)).filter(sq => sq && sq !== own); // (Hale's own name is in the list for the missions where the story has him in another pilot's ship: every fighter but the one he flies)
  const tu = what === 'goal' ? g.unit : what === 'me' ? f : null, verb = what === 'goal' ? (tu ? (tu.team === 'alien' ? 'attack' : 'guard') : 'hold') : 'guard', target = what === 'goal' ? (tu ? (tu === c ? null : tu.id) : { x: g.x, y: g.y }) : what === 'me' ? f.id : null;
  const ids = [], W = S.wing || (S.wing = {}); let busy = 0;
  squads.forEach(sq => {
    const was = C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.squad === sq && x.hp > 0 && !x.docked);
    if (was && typeof campWeStory === 'function' && campWeStory(C, was)) { busy++; return; } // the story wins: he is not taken off its job
    const r = typeof campWingOrder === 'function' ? campWingOrder(C, sq, verb, target, 'key') : null; if (!r || !r.ok) return;
    const u = was || C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.squad === sq && x.hp > 0 && !x.docked); if (!u) { ids.push('bay:' + sq); return; } // (he is in the bay: the order launches him)
    ids.push(u.id); campNumWordSet(C, u, what);
    if (verb === 'hold') W[u.id] = { x: g.x, y: g.y, at: C.t }; else if (verb === 'guard' && tu && tu !== c) W[u.id] = { guard: tu.id, order: u.order, at: C.t }; else delete W[u.id]; // (the dashed line of a go and of a guard: src/campclickorddraw.js)
  });
  if (!ids.length) return busy ? no('camp.no.webusy', 'That pilot is on a job.') : no('camp.nk.no.none', 'Nobody can take that.');
  const Q = typeof campFleetQState === 'function' ? campFleetQState(C) : null; if (Q && (Q.mode === 'with' || Q.mode === 'dock')) { Q.mode = 'go'; Q.nextOrders = 0; Q.force = false; } // (the fleet orders' upkeep would give the pilots its own order again in half a second)
  S.n++; const at = tu || (what === 'cruiser' ? c : g); ev(ids, verb === 'hold' ? 'go' : verb, tu ? tu.id : what === 'cruiser' ? c.id : '', at.x, at.y);
  return { used: true, ok: true, what, who, ids, say: said(who ? campNumName(C, who) : campNumText('camp.nk.who.wing', null, 'Wing')) };
}
// A NUMBER ORDER IS THE PLAYER'S WORD (Troy, 22 Dec 2026: "3: form on me" must pull EVERY wingman to him, every time, even one that is in a fight). Two things let a wingman slip it:
//   1  THE GUARD ORDER ITSELF let him stay in his fight: a guarding pilot fights any hostile within CAMP.flight.self px of HIMSELF, wherever what he guards is, and is only called off CAMP.flight.leash (3,000 px)
//      from it. So a wingman in a dogfight 1,400 px from Hale took "guard Hale" and went on with the dogfight, never coming. An order given by 1, 2 or 3 is now marked (order.word) and campAI asks
//      campNumWordFoe: he fights only what is within CAMP.flight.reach of what he guards (what attacks Hale, or the cruiser), or within `self` of himself ONCE HE IS THERE (inside that reach of it); further
//      out he breaks off and flies to his place. He does not go off chasing.
//   2  SOMETHING ELSE WROTE HIS ORDER AGAIN after the key (a piece of the wing's own initiative that sets an order without the player: the lab's fight to watch, a fallback of the AI). The word is kept
//      (S.word) and campNumHold, once a tick, gives a marked wingman his order back when it was replaced by anything but a new order of the player's.
// THE WORD ENDS when the player gives another order: any wing order that goes through campWingOrder (Enter, a click, the Q list, the voice, a number key again: C.lastOrder is a new one), or an order of the
// fleet's Q list (campFleetQ's own, src/campfleetq.js: campNumWordDrop). A wingman the story owns (campWeStory), one being mended, in the bay or gone is left alone, as before.
//   campNumWordSet(C, u, what)   campNumOrder: u has the order of key `what` now        campNumWordDrop(C)   the word is over
//   campNumWordFoe(C, u, p, foe) campAI, for a marked guard: the foe he may fight now, or null (fly to your place)
//   campNumHold(C)               once a tick: the number of orders given back
function campNumWordSet(C, u, what) { if (!C || !u || !u.order) return; u.order.word = true; const S = campClickOrdState(C), Wd = S.word && S.word.what === what && S.word.at === C.t ? S.word : (S.word = { what, at: C.t, last: null, units: {} }); Wd.units[u.id] = u.order; Wd.last = C.lastOrder || null; }
function campNumWordDrop(C) { const S = C && C.clickord; if (S && S.word) { Object.keys(S.word.units).forEach(id => { const o = S.word.units[id]; if (o) delete o.word; }); S.word = null; } }
function campNumWordFoe(C, u, p, foe) {
  if (!foe || !p) return foe; const R = CAMP.flight.reach;
  return campDist(foe, p) <= R || (campDist(u, p) <= R && campDist(foe, u) <= CAMP.flight.self) ? foe : null;
}
function campNumHold(C) {
  const S = C && C.clickord, Wd = S && S.word; if (!Wd || C.result) return 0;
  if ((C.lastOrder || null) !== Wd.last) { campNumWordDrop(C); return 0; } // a wing order came after the key: the player's new word
  let n = 0;
  Object.keys(Wd.units).forEach(id => { const u = C.by[id], o = Wd.units[id];
    if (!u || !(u.hp > 0) || u.docked || u.cockpit) { delete Wd.units[id]; return; }
    if (u.order === o || u.repair || (typeof campWeStory === 'function' && campWeStory(C, u))) return; // his order stands; or he is hurt and going home, or the story has him: left alone
    if (u.order && (u.order.m3 || JSON.stringify(u.order) === u.fqWrote)) return; // an order the STORY wrote (the stories write over a pilot who is only resting by the cruiser, which key 2's order is; they leave a busy order of the player's alone themselves: src/m2story.js m2storyOwnOrder, src/m3story.js): the story wins, as before
    u.order = o; u.move = null; n++; });
  if (!Object.keys(Wd.units).length) S.word = null;
  return n;
}
// THE KEYS BEFORE THE FLIGHT IS HIS (Troy, 22 Dec 2026: "1,2,3 don't seem to be working ... at the start, waiting for a battle"): while a mission's opening has the screen the battle is not stepped at all
// (the scene's modes 'intro': the level's story card, until Enter; 'brief': the briefing card, until Enter; 'bay': the launch from the cruiser's deck, REARBAY.front.total s, or until Enter, Space or Esc), so no
// order can be carried out, and the keys were silently dead. Now a key of the orders (1 2 3, 8 9 0), of his own fighter (Q W E) or the dock key says why, once per press, in the plain toast box.
//   campNumEarly(mode, code)   PURE: the line to say for this key in this mode, or '' (not such a mode, not such a key, or the keys are not this page's)
const CAMPNUMEARLY = ['intro', 'brief', 'bay'];
function campNumEarly(mode, code) {
  if (CAMPNUMEARLY.indexOf(mode) < 0 || !campNumKeysFlag() || !(typeof campNumKeysStatic === 'function' && campNumKeysStatic())) return '';
  const m = /^(?:Digit|Numpad)([0-9])$/.exec(String(code || '')), d = m ? +m[1] : -1;
  const ours = (m && (!!CAMPNUMKEYS.orders[d] || !!CAMPNUMKEYS.picks[d])) || (typeof campMeWhat === 'function' && typeof campMeKeysStatic === 'function' && campMeKeysStatic() && !!campMeWhat(code)) || (typeof campDockKeyStatic === 'function' && campDockKeyStatic() && typeof CAMP_DOCKKEY === 'object' && !!CAMP_DOCKKEY.on && typeof campKeyIs === 'function' && campKeyIs(CAMP_DOCKKEY.id, code));
  return ours ? campNumText('camp.nk.no.early', null, 'Orders open once you are flying.') : '';
}
// the scene's part of it (asked first in its key handler): the line in the plain toast box (the page HUD's radio panel is not up before the flight). True when it was such a key.
function campNumEarlyKey(s, e) {
  const ne = s && e && !e.repeat && !s.leaving && typeof toast === 'function' ? campNumEarly(s.mode, e.code) : ''; if (!ne) return false;
  const own = Object.prototype.hasOwnProperty.call(s, 'toastPanel'), tp = s.toastPanel; s.toastPanel = null;
  try { toast(s, ne, '#ffb454'); } finally { if (own) s.toastPanel = tp; else delete s.toastPanel; }
  return true;
}
function campNumKey(C, code, busy) {
  if (busy || !campNumKeysOn(C) || C.result) return { used: false };
  const m = /^(?:Digit|Numpad)([0-9])$/.exec(String(code || '')); if (!m) return { used: false }; const d = +m[1];
  if (typeof campDebugOn === 'function' && campDebugOn() && typeof campDebugKey === 'function' && campDebugKey(code)) return { used: false }; // the tune kit (?debug=1) keeps its digits
  if (CAMPNUMKEYS.orders[d]) return campNumOrder(C, d);
  if (d === 0 && campNumAboard(C)) return { used: false }; // aboard, 0 is key 0's own: it launches him (src/campdock0.js)
  if (CAMPNUMKEYS.picks[d]) return campNumPick(C, CAMPNUMKEYS.picks[d]);
  return { used: true, ok: false, say: '' }; // 4, 5, 6, 7: nothing now (they were the Q list's rows with no list open)
}
// the rows of the H page and of Settings > Controls, the caps of the keys page, and the hints that name a bare digit ("1: Fly to the goal" is Q then 1 now): only on a page where the keys are on
function campNumKeysStatic() { return campNumKeysFlag() && typeof campWeStatic === 'function' && campWeStatic(); }
function campNumKeysInstall(force) {
  try {
    if (!(force === true || campNumKeysStatic()) || CAMPNUMKEYS.done || typeof CAMP_KEYS !== 'object' || typeof CAMP_NUMKEYS !== 'object') return false;
    CAMPNUMKEYS.done = true; CAMP_NUMKEYS.on = true;
    const codes = ds => ds.reduce((l, d) => l.concat(['Digit' + d, 'Numpad' + d]), []);
    CAMP_KEYS.numord = { k: '1 2 3', codes: codes([1, 2, 3]) }; CAMP_KEYS.numpick = { k: '8 9 0', codes: codes([8, 9]) }; // (0's codes stay key 0's, CAMP_KEYS.dock0: aboard it launches him; a key is never under two names)
    const g = typeof CONTROLS === 'object' && Array.isArray(CONTROLS) ? CONTROLS.find(x => x.id === 'campaign') : null;
    if (g) { const i = g.rows.findIndex(r => r.k.length === 1 && r.k[0] === CAMP_KEYS.dock0.k && r.sub === 'FLY AND FIRE'); if (i >= 0) g.rows[i] = Object.assign({}, CAMP_NUMKEYS.rows.picks); else g.rows.push(Object.assign({}, CAMP_NUMKEYS.rows.picks)); g.rows.push(Object.assign({}, CAMP_NUMKEYS.rows.orders)); } // (the row of key 0 becomes the picks' row in its place: the rows before it keep their numbers)
    if (typeof SCRKEYS === 'object' && SCRKEYS) { const q = SCRKEYS.groups.find(x => x.id === 'fleet'); if (q && !q.rows.some(r => r[0] === 'numord')) q.rows = [['numord', ['numord']], ['numpick', ['numpick']]].concat(q.rows); }
    [typeof HINTCHIP === 'object' && HINTCHIP ? HINTCHIP.list : null, typeof M1DEPLOY_HINTS === 'object' ? M1DEPLOY_HINTS : null].forEach(L => { if (L && Array.isArray(L.heal)) L.heal = L.heal.map(h => (h[0] === '0' && h[1] === 'dock' ? ['Q 0', 'dock'] : h)); }); // the hint chip that said "0 dock" (src/hintchip.js, src/m1deploy.js): Q then 0 docks now
    return true;
  } catch (e) { return false; /* the old rows stay */ }
}
campNumKeysInstall(false);
