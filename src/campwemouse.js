// ---------- W AND E ORDER THE WING, AND THE MOUSE SAYS AT WHAT (Troy, 17 Dec 2026) ----------
// Troy: "im not using the w and e keys that often. may need to rethink them. i lean on the mouse more often.. which is more fun." W and E were two PICKS (W then a digit: who takes the order; E then a digit: a ship you
// protect), and the order itself was a third key. Now each is ONE ORDER, and the mouse is the pick:
//   E   ORDER THE WING AT WHAT THE MOUSE IS ON   an enemy: attack it.   a ship of yours (a miner, an escort, the transport, Hale, the cruiser): guard it.   a rock: mine it.   a planet or an outpost: guard the place.
//                                                empty space: fly to that point and hold there.   The mouse off the play area, or never moved: Hale's target, else the nearest enemy.
//   W   FORM ON ME                               the wing comes back to Hale and keeps station on him: the Q list's old "With me" (src/campfleetq.js mode 'with': the cruiser follows him too). The Q list no longer has that row.
//   WHO ANSWERS   the whole wing. A LEFT CLICK on one of your fighters first (the pick the mouse always made: src/campclick.js campSelHold) narrows the NEXT W or E to that pilot; the pick is over after the order,
//                 on Esc, and on a left click on empty space.
//   WHAT YOU SEE  a mark on the target or the point that fades in CAMPWE.markMs (a bracket: attack; a ring: guard and form up; a chevron: fly to; src/campwemousedraw.js), the order's own words as the toast, and the
//                 wing's "Copy that." on the radio (src/campchatter.js: an attack, a guard, a form up and a fly-to are answered; a mine order is quiet, as it always was).
//   THE STORY WINS  a pilot the story is flying (u.m1hold, u.m2hold, u.m3hold: his place in a scene), Pim on his errand of Mission 1 (away, escorting the miner, called back), and everybody while a cinematic or an act of
//                 the story runs, is not taken off it: the order goes to the pilots who are free, and with none free it is refused in words (camp.no.webusy). The story's plain postures that already stand aside for an
//                 order of the player's (Mission 2's wing line, Mission 3's "go and attack": src/m2story.js m2storyOwnOrder, src/m3story.js m3storyOwn) are not scripted jobs: an order replaces them, as before.
// Nothing is forked: every order here is the pilots' own (campWingOrder: attack, guard, hold, mine) or the fleet's own With me (campFleetQDo). Only where the fleet orders are on (the game's page, the lab, a lane:
// campFleetQOn), so the node suites that pin the old page keep W and E as the two picks. Switch: CAMP.flags.wemouse, ?wemouse=0 in the address (off: the two picks, the pill and the Q list's With me, exactly as before).
// Pure (no Phaser): tests/wemouse.mjs. The keys' rows are src/data_controls.js (CAMP_KEYS.formup, CAMP_KEYS.wingorder, CAMP_WEMOUSE).
//   campWeCruiser(C)                    is E the cruiser's order now (she is picked; 18 Dec 2026, CAMP.flags.m1deploy)
//   campWeOn(C)                         is it on for this battle          campWeStatic()   is it on for this page (the key table, the H page and the Q list are set once, at load: campWeInstall)
//   campWeKey(C, code, mouse, zoom)     a key: { used } (false: not W or E, or off); used: { used: true, ran, ok, say, verb, key }. mouse: the world point under the pointer { x, y }, or null (off the play area, never moved)
//   campWeOrder(C, mouse, zoom, how)    E: { ok, say, verb, target, n }    campWeForm(C, how)   W: { ok, say, verb: 'form', n }
//   campWeWho(C)                        who answers now: { one, squad, name, units }      campWeUnpick(C)   the one-pilot pick is let go: true when there was one (Esc, a click on empty space)
//   campWeStory(C, u)                   is the story flying this pilot (or everybody) now
//   campWeMark(C)                       the mark to draw now: { kind: 'attack' | 'guard' | 'go' | 'mine' | 'form', x, y, r, a (1 to 0) } or null
//   campWeMouse(scene)                  the scene's pointer as a world point, or null (never moved, off the canvas)
//   campWeInstall(force)                at load: the key table's W and E rows, the keys page's two rows and the caps the old words read are set for this page; true when it did
const CAMPWE = { markMs: 1500, on: false };
function campWeAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]wemouse=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campWeFlag = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.wemouse && !campWeAddrOff();
const campWeStatic = () => campWeFlag() && (CAMPWE.on || (typeof campFleetQAddr === 'function' && campFleetQAddr()));
const campWeOn = C => !!C && campWeFlag() && typeof campFleetQOn === 'function' && campFleetQOn(C);
const campWeHale = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);

function campWeStory(C, u) {
  if (!C) return false;
  if ((C.m1cine && C.m1cine.on) || (C.m1 && C.m1.act && C.m1.act !== 'done')) return true; // a cinematic or an act of the story: nobody is the player's
  if (!u) return false;
  if (u.m1hold || u.m2hold || u.m3hold) return true; // the story flies him to his place
  const P = C.m1 && C.m1.pim; return !!(P && P.id && P.id === u.id && (P.st === 'away' || P.st === 'escort' || P.st === 'back')); // Pim's errand of Mission 1
}
function campWeWho(C) {
  const e = typeof campRClickPilot === 'function' ? campRClickPilot(C) : null;
  if (e) return { one: true, squad: e.squad, name: e.name, units: e.unit && e.unit.hp > 0 ? [e.unit] : [] };
  return { one: false, squad: '', name: typeof campSelAllName === 'function' ? campSelAllName() : 'All pilots', units: typeof campFleetQPilots === 'function' ? campFleetQPilots(C) : [] };
}
function campWeUnpick(C) { return !!C && !!(typeof campRClickPilot === 'function' && campRClickPilot(C)) && typeof campSelClear === 'function' && campSelClear(C); }
const campWeBusy = () => ({ ok: false, code: 'webusy', say: uiText('camp.no.webusy') });
// the order, to the pilots who are free: the whole group in one call when nobody is held (the order's own words), else one call for each free pilot
function campWeGive(C, who, verb, target, how, skip) {
  if (campWeStory(C, null)) return campWeBusy();
  const out = who.units.filter(u => u !== skip), free = out.filter(u => !campWeStory(C, u));
  if (out.length && !free.length) return campWeBusy();
  if (who.units.length && !out.length) return { ok: false, code: 'self', say: '' }; // on himself: no order fits
  let r;
  if (free.length === out.length && out.length === who.units.length) r = campWingOrder(C, who.one ? who.squad : null, verb, target, how);
  else { r = null; free.forEach(u => { const q = campWingOrder(C, u.squad, verb, target, how); if (!r || (q.ok && !r.ok)) r = q; }); }
  if (r && r.ok) r.units = free.length ? free : who.units;
  return r || campWeBusy();
}
function campWeDone(C, r, key, kind, at) {
  if (!r || !r.ok) return r;
  const S = typeof campClickOrdState === 'function' ? campClickOrdState(C) : null, u0 = at.unit || null;
  C.wemark = { kind, id: u0 ? u0.id : '', x: at.x, y: at.y, r: at.r || (u0 ? u0.r || 0 : 0), at: C.t };
  if (S && (kind === 'go' || kind === 'guard')) (r.units || []).forEach(u => { (S.wing || (S.wing = {}))[u.id] = kind === 'go' ? { x: at.x, y: at.y, at: C.t } : u0 && u0 !== C.carrier ? { guard: u0.id, order: u.order, at: C.t } : S.wing[u.id]; if (!S.wing[u.id]) delete S.wing[u.id]; }); // the dashed line and the cross or the ring of a pilot's go and guard (src/campclickorddraw.js), while that order is his
  if (S) S.n++;
  C.events.push({ type: 'weorder', key, verb: kind, target: u0 ? u0.id : '', x: Math.round(at.x), y: Math.round(at.y), n: (r.units || []).length });
  if (typeof campSelClear === 'function') campSelClear(C); // the one-pilot pick was for this order
  r.verb = kind; return r;
}
const campWeCruiser = C => typeof m1deployFlag === 'function' && m1deployFlag() && !!C && !!C.clickord && C.clickord.sel === 'cruiser' && typeof campRClickOn === 'function' && campRClickOn(C) && !!C.carrier && C.carrier.hp > 0; // in every mission where the right click orders; switch CAMP.flags.m1deploy, ?m1deploy=0: E is the wing's whoever is picked, as before
function campWeOrder(C, mouse, zoom, how) {
  if (!C || C.result) return campNo('over');
  if (campWeCruiser(C)) { // THE CRUISER IS PICKED (her crew tab, or a click on her): E is HER order at the mouse, the right click's own (Troy, 18 Dec 2026: moving her works as Pim and Noor, "point and press E or right-click")
    if (!(mouse && isFinite(mouse.x) && isFinite(mouse.y))) return campNo('what');
    const r = campRClickClick(C, mouse.x, mouse.y, zoom, 'right'); return { ok: !!(r && r.ok), say: (r && r.say) || '', verb: (r && r.verb) || '', cruiser: true };
  }
  const who = campWeWho(C), f = campWeHale(C);
  let hit = mouse && isFinite(mouse.x) && isFinite(mouse.y) && typeof campClickOrdHit === 'function' ? campClickOrdHit(C, mouse.x, mouse.y, zoom) : null;
  if (!hit) { // no mouse: Hale's target, else the nearest enemy
    const t = C.tgt && C.by[C.tgt] && C.by[C.tgt].team === 'alien' && C.by[C.tgt].hp > 0 ? C.by[C.tgt] : campNearest(campFoes(C).filter(u => !u.untargetable && !u.docked), f || C.carrier);
    if (!t) return campNo('nofoe');
    hit = { kind: 'hostile', id: t.id, unit: t, x: t.x, y: t.y };
  }
  if (hit.kind === 'hostile') return campWeDone(C, campWeGive(C, who, 'attack', hit.unit.id, how), 'E', 'attack', hit);
  if (hit.kind === 'cruiser') return campWeDone(C, campWeGive(C, who, 'guard', null, how), 'E', 'guard', hit);
  if (hit.kind === 'friend' || hit.kind === 'hale') {
    if (hit.kind === 'friend' && hit.ward && typeof campFriShip === 'function') campFriShip(C, hit.ward); // a ship you protect is the target held, as a click on it makes it
    return campWeDone(C, campWeGive(C, who, 'guard', hit.unit.id, how, hit.unit), 'E', 'guard', hit);
  }
  if (hit.kind === 'rock') return campWeDone(C, campWeGive(C, who, 'mine', hit.id, how), 'E', 'mine', hit);
  if (hit.kind === 'place') return campWeDone(C, campWeGive(C, who, 'guard', hit.id, how), 'E', 'guard', hit);
  return campWeDone(C, campWeGive(C, who, 'hold', { x: hit.x, y: hit.y }, how), 'E', 'go', hit);
}
function campWeForm(C, how) {
  if (!C || C.result) return campNo('over');
  const who = campWeWho(C), f = campWeHale(C), at = f || C.carrier;
  if (campWeStory(C, null)) return campWeBusy();
  const free = who.units.filter(u => !campWeStory(C, u));
  if (who.units.length && !free.length) return campWeBusy();
  let r;
  if (!who.one && free.length === who.units.length) { r = campFleetQDo(C, 'with', how); if (r && r.ok) { C.orders.guard = (C.orders.guard | 0) + 1; r.units = free; } } // the whole wing: the fleet's own With me (the cruiser follows him too)
  else r = campWeGive(C, who, 'guard', f ? f.id : null, how); // one pilot, or the ones who are free: the pilots' own Guard, on Hale (aboard: on the cruiser)
  return campWeDone(C, r, 'W', 'form', { unit: at, x: at.x, y: at.y });
}
function campWeKey(C, code, mouse, zoom) {
  if (!campWeOn(C) || typeof campKeyIs !== 'function') return { used: false };
  const w = campKeyIs('formup', code), e = !w && campKeyIs('wingorder', code); if (!w && !e) return { used: false };
  const r = w ? campWeForm(C, 'key') : campWeOrder(C, mouse || null, zoom, 'key');
  return { used: true, ran: !!(r && r.say), ok: !!(r && r.ok), say: (r && r.say) || '', verb: (r && r.verb) || '', key: w ? 'W' : 'E', code: (r && r.code) || '' };
}
function campWeMark(C) {
  const M = C && C.wemark; if (!M || !campWeOn(C)) return null;
  const age = C.t - M.at; if (!(age >= 0) || age >= CAMPWE.markMs) return null;
  const u = M.id && C.by ? C.by[M.id] : null, live = u && u.hp > 0 && !u.docked;
  if (M.id && !live && M.kind !== 'go') return null; // the thing is gone: so is its mark
  return { kind: M.kind, x: live ? u.x : M.x, y: live ? u.y : M.y, r: M.r || 0, a: 1 - age / CAMPWE.markMs };
}
function campWeMouse(s) {
  const p = s && s.input && s.input.activePointer, cam = s && s.cameras && s.cameras.main; if (!p || !cam || typeof campClickWorld !== 'function') return null;
  if (!(p.moveTime > 0) && !(p.downTime > 0)) return null; // it has never moved
  if (s.input.manager && s.input.manager.isOver === false) return null; // off the play area
  const x = typeof campPX === 'function' ? campPX(p) : p.x, y = typeof campPY === 'function' ? campPY(p) : p.y; if (!isFinite(x) || !isFinite(y)) return null;
  return campClickWorld(cam, x, y);
}

// AT LOAD: the page's tables say W and E as they are here. The key table's two rows of the H page and of Settings (CAMP_WEMOUSE.rows), the keys page's two rows (SCRKEYS), and the caps the old picks' words read ({keywho},
// {keyfriendlies}: "pick one (Click), then Enter" is true now: a left click picks, Enter still gives the fitting order). The two picks lose their key (CAMP_PANELS), so nothing opens them. force: a test's way in.
function campWeInstall(force) {
  try {
    if (force === true) CAMPWE.on = true;
    if (!campWeStatic() || CAMPWE.done || typeof CAMP_KEYS !== 'object' || typeof CAMP_WEMOUSE !== 'object') return false;
    CAMPWE.done = true;
    const W = CAMP_KEYS.who.k, E = CAMP_KEYS.friendlies.k;
    const g = typeof CONTROLS === 'object' && Array.isArray(CONTROLS) ? CONTROLS.find(x => x.id === 'campaign') : null;
    if (g) g.rows = g.rows.map(r => (r.sub === CAMP_WEMOUSE.sub && r.k.length === 1 && r.k[0] === W ? Object.assign({}, CAMP_WEMOUSE.rows.formup) : r.sub === CAMP_WEMOUSE.sub && r.k.length === 1 && r.k[0] === E ? Object.assign({}, CAMP_WEMOUSE.rows.wingorder) : r));
    if (typeof SCRKEYS === 'object' && SCRKEYS) SCRKEYS.groups.forEach(q => { q.rows = q.rows.map(r => (r[0] === 'who' ? ['formup', ['formup']] : r[0] === 'friend' ? ['wingorder', ['wingorder']] : r)); });
    CAMP_KEYS.formup = { k: W, codes: CAMP_KEYS.who.codes.slice() }; CAMP_KEYS.wingorder = { k: E, codes: CAMP_KEYS.friendlies.codes.slice() }; // the keys the two picks had are the two orders' now
    CAMP_KEYS.who = { k: CAMP_WEMOUSE.click, codes: [] }; CAMP_KEYS.friendlies = { k: CAMP_WEMOUSE.click, codes: [] };
    if (typeof CAMP_PANELS === 'object' && CAMP_PANELS) CAMP_PANELS.panels.forEach(p => { if (p.id === 'fleet' || p.id === 'friends') { p.key = ''; p.code = ''; } });
    if (typeof campFleetQInstall === 'function') campFleetQInstall(force === true); // (the Q list's rows, read again: With me is W now)
    return true;
  } catch (e) { return false; /* the old keys stay */ }
}
campWeInstall(false);
