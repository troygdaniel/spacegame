// ---------- LEFT CLICK SELECTS, RIGHT CLICK ORDERS (card space-game-left-select-right-act; Troy, 12 Dec 2026) ----------
// Troy: "left click right click.. not clear what does what. the left click should be select right click.. act." The click orders of src/campclickord.js were two LEFT clicks (pick, then the order); here the
// two buttons each have one meaning, as in every commander's game:
//   LEFT   on Hale's fighter or the cruiser     it is SELECTED (the ring), and stays selected: no clock lets it go, so several orders can be given in a row. On the selected ship again: let go.
//          on a wing pilot's fighter            that pilot is WHO, the very pick the W key makes (src/camptarget.js campSelHold): keys and mouse agree; Hale or the cruiser is let go
//          on a hostile, a ship you protect,    what it always was (src/campclick.js): it is the target held (the bracket, the target box). No order.
//          a rock field
//          on empty space                       with a ship selected: NOTHING (no order, and the selection stands: a stray click loses nothing). With none: what it was (the waypoint flag)
//   RIGHT  with Hale or the cruiser selected    THE ORDER, by what is under the pointer, through the click orders' own door (campClickOrdGive: nothing is forked): a hostile is attacked, a rock mined,
//          (or Control + left: a Mac's pad)     a ship of yours guarded, empty space flown to; Hale on the cruiser docks (in a fight he guards her), the cruiser on Hale guards him. The selection STAYS.
//          with a pilot selected, empty space   GO THERE (Troy, 12 Dec 2026 evening): that pilot flies to the point and holds there until another order or a form-up, by the pilots' own Hold (campWingOrder: the same
//                                               order Hale's "go" is), with the same dashed line and cross. Switch: CAMP.flags.winggo, ?winggo=0 (off: the old order key, as before)
//          with a pilot selected, on a ship     GUARD IT (Troy, 14 Dec 2026: "select a fighter (pim, noor, hale or cruiser). and then right clicking another friendly should let me ask the first to guard the second"):
//          of yours (another pilot's fighter,   that pilot guards it by the pilots' own Guard (campWingOrder: the order the E key gives on a friendly, and the one Hale's click is), in the words of Hale's
//          Hale, the cruiser, a ship you        guard ("Noor  guard  Pim") and with its dashed line and ring. On the cruiser he forms up on her (her guard is where a pilot rests). On HIMSELF: nothing new.
//          protect)                             He stays the selection. Switch: CAMP.flags.rguard, ?rguard=0 (off: the old click, as before)
//          with a pilot selected, on a thing    what it always was (src/campclick.js campClickAct): the thing is held and the order key is pressed for who is picked
//          with nobody selected                 what it always was (the order key for all of them)
// THE RIGHT CLICK ORDERS ONLY WHO IS PICKED (Troy, 18 Dec 2026: a right click must never order the whole wing, "worried that will screw up tactics in place"; in EVERY mission where this file is on, behind
// CAMP.flags.m1deploy, ?m1deploy=0: off, the rows above exactly). With a wing pilot picked the right click is his order by what is under the pointer, all four by the pilots' own orders (campWingOrder): a hostile ATTACK,
// a ship of yours GUARD, a rock MINE, a place GUARD, empty space FLY THERE AND HOLD; a pilot the story is flying is not taken off it (camp.no.webusy). He stays picked. With NOBODY picked a right click gives no
// order (except in the story's Mission 3, whose choice is made with the old click: campRClickStoryClick): what is under it is held as the target, as a left click holds it, and the first time in a battle a line says how (camp.dep.rpick). E is still the whole wing's key (src/campwemouse.js). The small hint by
// the mouse that says what a right click will do is src/camprhint.js.
// Selecting Hale or the cruiser puts WHO back on All pilots, and the W key picking a pilot lets Hale or the cruiser go: there is ONE selection, whichever hand made it.
// Hale's stick is as it was: any flight key ends his order at once (src/campclickord.js campClickOrdFlies). No mouse button flies or fires in the Campaign.
// Switch: CAMP.flags.rclick (the N panel, Systems), ?rclick=0 in the address. Off: the two left clicks of src/campclickord.js, exactly. Only where the click orders are on (campClickOrdOn: lab and lane pages).
// Pure (no Phaser): tests/camprclick.mjs. The panel that names the selection is src/campselpanel.js; the attack line is src/campatkline.js.
//   campRClickOn(C)                         is it on for this battle
//   campRClickClick(C, wx, wy, zoom, button)   one click ('left' | 'right'): { used, ok, say, verb } (used false: the click is the old click's); campClickOrdClick hands every click here while the switch is on
//   campRClickSel(C)                        the ONE selection now: { who: 'hale' | 'cruiser' | 'pilot', unit, name, squad } or null
//   campRClickDoing(C, sel)                 one line of what the selected ship is doing ('' when there is nothing to say)
//   campRClickClear(C)                      nothing is selected (Hale or the cruiser let go, WHO back on All pilots); true when something was
//   campRClickOneOn()                       the switch of "only who is picked"       campRClickOne(C, S, hit)   the right click with neither Hale nor the cruiser selected, under that switch
function campRClickAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]rclick=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campRClickOn = C => typeof campClickOrdOn === 'function' && campClickOrdOn(C) && typeof campFlag === 'function' && campFlag('rclick') && !campRClickAddrOff();
function campRClickWingGoOn() { let on = typeof campFlag === 'function' && campFlag('winggo'); try { if (on && typeof location !== 'undefined' && location && /[?&]winggo=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ } return on; }
function campRClickGuardOn() { let on = typeof campFlag === 'function' && campFlag('rguard'); try { if (on && typeof location !== 'undefined' && location && /[?&]rguard=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ } return on; }
const campRClickPilot = C => { const e = C && C.sel && typeof campSelList === 'function' ? campSelList(C).find(x => x.kind === 'pilot' && x.id === C.sel) : null; return e || null; }; // the pilot who is WHO (null: All pilots)
function campRClickSync(C) { const S = C && C.clickord; if (S && S.sel && campRClickPilot(C)) S.sel = ''; return S; } // the W key picked a pilot since: he is the selection now
const campRClickSaid = name => (typeof uiText === 'function' ? uiText('camp.sel.picked', { name }) : name + ' selected');
function campRClickClick(C, wx, wy, zoom, button) {
  const none = { used: false };
  if ((button !== 'left' && button !== 'right') || !C || C.result) return none;
  const S = campClickOrdState(C); campRClickSync(C); if (typeof campHalePickSync === 'function') campHalePickSync(C);
  const hit = campClickOrdHit(C, wx, wy, zoom); if (!hit) return none;
  if (button === 'left') {
    if (hit.kind === 'hale' || hit.kind === 'cruiser') {
      if (hit.kind === 'hale' && C.fq && C.fq.docked) return none;
      if (S.sel === hit.kind) { S.sel = ''; return { used: true, ok: true, say: '' }; } // the selected ship again: let go
      S.sel = hit.kind; S.selAt = C.t; S.n++; if (typeof campSelClear === 'function') campSelClear(C);
      const first = !S.told; S.told = true; // the first selection of a battle says how the order is given (a trackpad has no right button to see)
      return { used: true, ok: true, say: first && typeof uiText === 'function' ? uiText('camp.sel.hint') : campRClickSaid(hit.name), select: hit.kind };
    }
    if (hit.kind === 'friend' && hit.pilot) { S.sel = ''; return none; } // a wing pilot: the old click makes him WHO (campClickPick), and he is the one selection
    if (hit.kind === 'point' && S.sel) return { used: true, ok: true, say: '' }; // empty space with a ship selected: nothing (the order is the RIGHT click's), and the selection stands
    return none; // a hostile, a ship you protect, a rock, a place: the old click's (it is held as the target)
  }
  if (!S.sel && campRClickOneOn() && !campRClickStoryClick(C)) return campRClickOne(C, S, hit); // only who is picked (18 Dec 2026): a wing pilot's order, or none (not where the story reads the old click itself: Mission 3)
  if (!S.sel) { // nobody of the two selected
    const e = hit.kind === 'point' && campRClickWingGoOn() ? campRClickPilot(C) : null;
    if (e && e.unit && e.unit.hp > 0 && typeof campWingOrder === 'function') { // A WING PILOT SELECTED, EMPTY SPACE: GO THERE (he flies to the point and holds there, by the pilots' own Hold: the order Hale's "go" is)
      const r = campWingOrder(C, e.squad, 'hold', { x: hit.x, y: hit.y }, 'key');
      if (!r || !r.ok) return { used: true, ok: false, say: '' };
      (S.wing || (S.wing = {}))[e.unit.id] = { x: hit.x, y: hit.y, at: C.t }; S.n++; // (for the picture: the dashed line and the cross of a go, src/campclickorddraw.js)
      C.events.push({ type: 'clickord', who: 'pilot', id: e.unit.id, stage: 'give', verb: 'go', target: '' });
      return { used: true, ok: true, say: [e.name, hit.name].filter(Boolean).join('  '), verb: 'go' }; // (the words of Hale's go: "Noor  Waypoint")
    }
    const p = (hit.kind === 'friend' || hit.kind === 'hale' || hit.kind === 'cruiser') && campRClickGuardOn() ? campRClickPilot(C) : null;
    if (p && p.unit && p.unit.hp > 0 && hit.unit && hit.unit.hp > 0 && hit.unit !== p.unit && !(hit.kind === 'hale' && C.fq && C.fq.docked) && typeof campWingOrder === 'function') { // A WING PILOT SELECTED, A SHIP OF YOURS: GUARD IT (the pilots' own Guard: nothing is forked)
      const r = campWingOrder(C, p.squad, 'guard', hit.unit.id, 'key');
      if (!r || !r.ok) return { used: true, ok: false, say: '' };
      (S.wing || (S.wing = {}))[p.unit.id] = { guard: hit.unit.id, order: p.unit.order, at: C.t }; S.n++; // (for the picture: the dashed line and the ring of a guard, src/campclickorddraw.js; it stands while this very order is his)
      if (hit.kind === 'friend' && hit.ward && typeof campFriShip === 'function') campFriShip(C, hit.ward); // a ship you protect is the target held, as a click on it always made it
      C.events.push({ type: 'clickord', who: 'pilot', id: p.unit.id, stage: 'give', verb: 'guard', target: hit.unit.id });
      return { used: true, ok: true, say: [p.name, campClickOrdWord('guard'), hit.name].filter(Boolean).join('  '), verb: 'guard' }; // (the words of Hale's guard: "Noor  guard  Transport")
    }
    return none; // the right click is the old one (the order key for who is picked)
  }
  if (hit.kind === S.sel) return { used: true, ok: false, say: '' }; // on itself: no order fits
  if (S.sel === 'hale' && typeof campHalePickOn === 'function' && campHalePickOn(C) && campHalePickAboard(C)) return { used: true, ok: false, say: campHalePickNo(C).say }; // he is aboard: said, not silent (src/camphalepick.js)
  const r = campClickOrdGive(C, S.sel, hit);
  if (!r.ok) return { used: true, ok: false, say: '' }; // a pair that is left out: nothing happens
  return { used: true, ok: true, say: r.say, verb: r.verb }; // and the selection stands for the next order
}
const campRClickStoryClick = C => !!C && !!C.m1 && !!C.m1.m3; // MISSION 3'S CHOICE IS MADE WITH THE OLD CLICK (src/m3story.js: "go and attack" the far raider, a click the old order key's click reads as an attack on her though she is out of everyone's reach): there the right click is as it was, with nobody picked too (tests/m3fights.mjs)
const campRClickOneOn = () => typeof m1deployFlag === 'function' && m1deployFlag();
function campRClickOne(C, S, hit) {
  const e = campRClickPilot(C), say = k => (typeof uiText === 'function' ? uiText(k) : '');
  if (!e || !e.unit || !(e.unit.hp > 0)) { // NOBODY PICKED: no order. The thing is held as the target, as a left click holds it
    if (hit.kind === 'hostile' && typeof campTgtHold === 'function') campTgtHold(C, hit.id);
    else if (hit.kind === 'friend' && hit.ward && typeof campFriShip === 'function') campFriShip(C, hit.ward);
    else if (hit.kind === 'rock' && hit.field && typeof campFriHoldField === 'function') campFriHoldField(C, hit.field);
    if (typeof hintChipOn === 'function' && hintChipOn()) { S.pickAsk = (S.pickAsk | 0) + 1; return { used: true, ok: false, say: '', none: true, chip: 'pick' }; } // THE HINT CHIPS (src/hintchip.js, CAMP.flags.hintchip; Troy, 18 Dec 2026: "a long line that gets in the way of the gameplay"): no sentence; a small chip in the corner says pick a pilot (the count is the picture's, no rule reads it)
    const first = !S.toldPick; S.toldPick = true; return { used: true, ok: false, say: first ? say(typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS.on ? 'camp.dep.rpick.me' : 'camp.dep.rpick') : '' /* (where E flies him, src/campmekeys.js, the line names 1 2 3 for the whole wing) */, none: true };
  }
  if (typeof campWingOrder !== 'function' || hit.unit === e.unit || (hit.kind === 'hale' && C.fq && C.fq.docked)) return { used: true, ok: false, say: '' }; // on himself, or on a ship that is aboard: no order fits
  if (typeof campWeStory === 'function' && campWeStory(C, e.unit)) return { used: true, ok: false, say: say('camp.no.webusy') }; // the story wins: he is not taken off its job
  const verb = hit.kind === 'hostile' ? 'attack' : hit.kind === 'rock' ? 'mine' : hit.kind === 'point' ? 'hold' : 'guard';
  const target = hit.kind === 'point' ? { x: hit.x, y: hit.y } : hit.kind === 'rock' || hit.kind === 'place' ? hit.id : hit.unit ? hit.unit.id : null;
  const r = campWingOrder(C, e.squad, verb, target, 'key'); if (!r || !r.ok) return { used: true, ok: false, say: '' };
  const W = S.wing || (S.wing = {});
  if (verb === 'hold') W[e.unit.id] = { x: hit.x, y: hit.y, at: C.t }; else if (verb === 'guard' && hit.unit) W[e.unit.id] = { guard: hit.unit.id, order: e.unit.order, at: C.t }; else delete W[e.unit.id]; // (the dashed line of a go and of a guard: src/campclickorddraw.js)
  if (hit.kind === 'hostile' && typeof campTgtHold === 'function') campTgtHold(C, hit.id); else if (hit.kind === 'friend' && hit.ward && typeof campFriShip === 'function') campFriShip(C, hit.ward); else if (hit.kind === 'rock' && hit.field && typeof campFriHoldField === 'function') campFriHoldField(C, hit.field);
  if (typeof campSelHold === 'function' && !campRClickPilot(C)) campSelHold(C, e.squad); // he stays picked (holding the target may let the pick go: it is made again)
  const kind = verb === 'hold' ? 'go' : verb; S.n++; C.events.push({ type: 'clickord', who: 'pilot', id: e.unit.id, stage: 'give', verb: kind, target: hit.unit ? hit.unit.id : '' });
  return { used: true, ok: true, say: [e.name, campClickOrdWord(verb), hit.name].filter(Boolean).join('  '), verb: kind };
}
function campRClickSel(C) {
  if (!campRClickOn(C)) return null;
  const S = (typeof campHalePickSync === 'function' && campHalePickSync(C)) || campRClickSync(C), f = campClickOrdHale(C), c = C.carrier;
  if (S && S.sel === 'hale' && f && f.hp > 0) return { who: 'hale', unit: f, name: campClickOrdName(C, 'hale'), squad: f.squad || '' };
  if (S && S.sel === 'cruiser' && c && c.hp > 0) return { who: 'cruiser', unit: c, name: campClickOrdName(C, 'cruiser'), squad: '' };
  const e = campRClickPilot(C);
  return e ? { who: 'pilot', unit: e.unit && e.unit.hp > 0 ? e.unit : null, name: e.name, squad: e.squad || '' } : null;
}
function campRClickDoing(C, sel) {
  if (!C || !sel || typeof uiText !== 'function') return '';
  const S = C.clickord || {}, T = id => { const u = id && C.by ? C.by[id] : null; return u && u.hp > 0 ? (typeof campTdispWho === 'function' ? campTdispWho(C, u) : String(u.id)) : ''; };
  if (sel.who === 'pilot') return sel.unit && typeof campTdispDoing === 'function' ? campTdispDoing(C, sel.unit) : '';
  const O = sel.who === 'hale' ? S.hale : S.cruiser;
  if (!O) return sel.who === 'hale' && !(C.fq && (C.fq.home || C.fq.docked)) && !(typeof campDock0OnPad === 'function' && campDock0OnPad(C)) ? uiText('camp.sel.do.stick') : ''; // (a Q order that flies him, the bay or the flight deck: not his hand, and no words of ours)
  if (O.kind === 'attack') { const w = T(O.target); return w ? uiText('camp.tdisp.do.attack', { who: w }) : ''; }
  if (O.kind === 'guard') { const w = T(O.target || (O.auto ? C.carrier.id : '')); return w ? uiText('camp.sel.do.guard', { who: w }) : ''; }
  if (O.kind === 'mine') return uiText('camp.tdisp.do.mine');
  if (O.kind === 'fetch') return uiText('camp.tdisp.do.fetch'); // (on auto, at the ore of a wreck)
  if (O.kind === 'dock') return uiText('camp.sel.do.dock');
  if (O.kind === 'go') return uiText('camp.sel.do.go');
  return '';
}
function campRClickClear(C) {
  const S = C && C.clickord, had = !!(S && S.sel) || !!campRClickPilot(C);
  if (S) S.sel = ''; if (C && typeof campSelClear === 'function') campSelClear(C);
  return had;
}
