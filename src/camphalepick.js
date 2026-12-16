// ---------- HALE IN THE W PICK (Troy, 15 Dec 2026: "for w1,2... add in hale.. so i can control him just like anyone else"; and, asked what W on its own should do: "w on its own.. include hale") ----------
// W opens the fleet pick and a digit says who takes the next order. On a page with the fleet orders Hale, the one he flies, was taken out of it on purpose (7 Dec 2026, src/campfleetq.js campFleetQInstall: "W 1 is Noor, W 2 is Pim:
// Hale is the one you fly"), because nothing could fly him but his own hand. Since the click orders (12 Dec, src/campclickord.js) something can: the pilots' own flying. So he is back:
//   W 1 Noor, W 2 Pim (the digits he knows do not move), W 3 HALE. W tapped again and again: all three, Noor, Pim, Hale, round.
//   W 3 IS THE MOUSE'S SELECTION: C.clickord.sel = 'hale', the very state a left click on him makes (src/camprclick.js), so the ring, the "Hale selected" panel and every right click are the same whichever hand picked him.
//   ENTER (and Enter twice) gives him what it gives the others, through the click orders' own door (campClickOrdHaleGive): a hostile held, attack; a ship, guard (twice: escort); a rock field, mine (twice: guard it); a place or the
//       waypoint, guard it; nothing held, form up on the cruiser. No second pilot is written. A hostile and Enter twice: Noor and Pim attack it too, as with any one pilot picked.
//   THE STICK   picking takes nothing. Only an order does, and any flight key hands him back at once with the speed and the heading he has (campClickOrdFlies, as it was); what Noor and Pim were told stands.
//   W ON ITS OWN is all three, HALE TOO. But "all pilots" is also what is picked when W was never touched, and there an Enter in the middle of a fight must not take his stick. The two are told apart by ONE flag, C.halepick.all: set by
//       the W key picking all (campSelAll), cleared by any other pick. Not set: Noor and Pim only, as ever. What has no place for him is left out: "form up" with nothing held is the others forming up ON HIM, so he keeps his stick.
//   ABOARD the cruiser (the flight deck, the lift, the hangar) he can be picked; an order is refused in words (he is launched first: 0 or Up). An order to all then goes to the others alone, and does not launch him without his pilot.
//   NOT FLOWN (a cinematic has the stick, or he is mending after a pod) he is an ordinary pilot of the list, C.sel = 'pilot:red', and the pick goes over by itself, both ways (campHalePickSync). Lost: the pick is let go, as any pilot's is.
// Story code gives its orders by campWingOrder and campClickOrdHaleGive, never by the pick: nothing here can make a line of the story fly him.
// Switch: CAMP.flags.halepick (on), ?halepick=0 in the address. Only where left selects and right orders is on (campRClickOn: lab and lane pages). Off: the pick is Noor and Pim, exactly as before.
// Pure (no Phaser): tests/camphalepick.mjs.
//   campHalePickOn(C)            is it on for this battle (with no C: the switch alone)
//   campHalePicked(C)            is Hale WHO now;   campHalePickAll(C)   was all three picked, by W
//   campHalePickStop(C, id)      his entry of the pick ({ id, kind: 'pilot', squad, unit, units, name, label }) when id is his, else null
//   campHalePickTake(C, id)      W 3: true when id was his and he is picked now;   campHalePickSet(C, all)   another pick was made (all: by W, for everybody)
//   campHalePickStops(C)         the stops of W in order, for the taps
//   campHalePickLit(C, id, lit)  is this row of the pick lit (lit: what it was without Hale)
//   campHalePickGive(C, verb, dry)          the order itself, for him alone: { ok, say }
//   campHalePickBoth(C, verb, dry, r)       the order the wing has just been given (r) goes to him too when all three are picked; the answer for both
//   campHalePickKey(C)           the pick as one string (C.sel, and his), for whoever watches it change
function campHalePickAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]halepick=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campHalePickOn = C => typeof campFlag === 'function' && campFlag('halepick') && !campHalePickAddrOff() && (!C || (typeof campRClickOn === 'function' && campRClickOn(C)));
const campHalePickS = C => C.halepick || (C.halepick = { all: false, sq: '', n: 0 }); // all: W picked all three; sq: the squad of the ship picked as Hale; n: his orders given by the pick (the order line's check)
const campHalePickFlown = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campHalePickSquad = C => { const f = campHalePickFlown(C); return f ? f.squad || '' : C.fq && C.fq.docked ? C.fq.haleSquad || '' : ''; }; // whose ship is the player's own now: the one he flies, or the one in the hangar ('': nobody's)
const campHalePickAboard = C => !!(C.fq && C.fq.docked) || (typeof campDock0OnPad === 'function' && campDock0OnPad(C));

function campHalePickSync(C) { // one pick, whichever way it is written: his own (the click orders' selection) while the ship is the player's, an ordinary pilot's (C.sel) while it is not
  if (!C || !C.carrier || !campHalePickOn(C)) return null;
  const S = campRClickSync(C) || campClickOrdState(C), H = campHalePickS(C), sq = campHalePickSquad(C);
  if (S.sel === 'hale') {
    if (sq && (!H.sq || H.sq === sq)) H.sq = sq;
    else { const id = CAMP_SELPILOT + H.sq, e = H.sq && campSelList(C).some(x => x.id === id); S.sel = ''; H.sq = ''; C.sel = e ? id : CAMP_SELALL; }
  } else if (sq && C.sel === CAMP_SELPILOT + sq) { S.sel = 'hale'; S.selAt = C.t; H.sq = sq; C.sel = CAMP_SELALL; }
  else H.sq = '';
  if (S.sel || (C.sel && C.sel !== CAMP_SELALL)) H.all = false; // (the mouse has picked one since)
  return S;
}
const campHalePicked = C => { const S = campHalePickSync(C); return !!S && S.sel === 'hale'; };
const campHalePickAll = C => !!campHalePickSync(C) && C.halepick.all === true;
function campHalePickStop(C, id) {
  if (!C || !C.carrier || !campHalePickOn(C)) return null;
  const sq = campHalePickSquad(C), f = campHalePickFlown(C); if (!sq || id !== CAMP_SELPILOT + sq) return null;
  return { id, kind: 'pilot', squad: sq, unit: f, units: f ? [f] : [], name: campSelPilotName(f, sq), label: campSelLabel(id), hale: true };
}
function campHalePickTake(C, id) {
  const e = campHalePickStop(C, id); if (!e) return false;
  const S = campClickOrdState(C); C.sel = CAMP_SELALL; S.sel = 'hale'; S.selAt = C.t; S.n++; campHalePickS(C).sq = e.squad; C.halepick.all = false; return true;
}
function campHalePickSet(C, all) { // another pick was made through the keys' functions
  if (!C || !campHalePickOn(C)) return; const H = campHalePickS(C); H.all = !!all;
  if (all) { campClickOrdState(C).sel = ''; H.sq = ''; }
}
function campHalePickStops(C) { // all, then the rows of the pick in their order (1 Noor, 2 Pim, 3 Hale), each one that an order can reach
  const list = campSelList(C), d = typeof campPanelDef === 'function' ? campPanelDef('fleet') : null, ids = d ? d.rows.filter(r => r.who && r.who !== CAMP_SELALL).map(r => r.who) : [];
  const own = CAMP_SELPILOT + campHalePickSquad(C), all = list.filter(e => e.kind !== 'pilot'), ps = list.filter(e => e.kind === 'pilot' && e.id !== own).concat(campHalePickStop(C, own) || []);
  return all.concat(ps.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)));
}
function campHalePickLit(C, id, lit) {
  if (!campHalePickSync(C)) return lit; const own = CAMP_SELPILOT + campHalePickSquad(C);
  if (campHalePicked(C)) return id === own; if (campHalePickAll(C)) return true;
  return id === own ? false : lit; // (all pilots is only the default: an Enter would not reach him, so he is not lit)
}
function campHalePickKey(C) { const k = String((C && C.sel) || ''); if (!C || !campHalePickSync(C)) return k; return campHalePicked(C) ? k + '+hale' : campHalePickAll(C) ? k + '+all' : String(C.sel || ''); }

// ---- the order ----
function campHalePickHit(C, verb) { // what Enter's verb is for him now, as the thing a right click would have hit ({ ..., order: the verb, where the click's own is another }); null: no order of his
  if (verb === 'attack') { const h = campTgtNow(C); return h ? { kind: 'hostile', id: h.id, unit: h, x: h.x, y: h.y, name: campClickOrdUnitName(h) } : null; }
  const fr = campFriNow(C), c = C.carrier;
  if (verb === 'mine') return fr && fr.field ? { kind: 'rock', id: fr.rock, unit: null, x: fr.x, y: fr.y, name: fr.name, field: fr.id } : null;
  if (verb !== 'guard' && verb !== 'escort') return null;
  if (fr && fr.me && fr.unit !== c) return null; // "me" is he
  if (!fr || fr.unit === c) return verb === 'guard' ? { kind: 'friend', id: c.id, unit: c, x: c.x, y: c.y, name: campClickOrdName(C, 'cruiser') } : null; // form up on the cruiser
  if (fr.unit) return { kind: 'friend', id: fr.id, unit: fr.unit, x: fr.unit.x, y: fr.unit.y, name: fr.name, ward: fr.id, order: verb };
  return { kind: /^place:/.test(fr.id) ? 'place' : 'point', id: fr.id, unit: null, x: fr.x, y: fr.y, r: fr.r || 0, name: fr.name, order: 'guard' };
}
function campHalePickGive(C, verb, dry) {
  if (C.result) return campNo('over');
  if (campHalePickAboard(C)) return campHalePickNo(C);
  const hit = campHalePickHit(C, verb); if (!campHalePickFlown(C) || !hit) return campNo('what');
  if (dry) return { ok: true, say: '', verb };
  const r = campClickOrdGive(C, 'hale', hit); if (!r.ok) return r.say ? r : campNo('what');
  campHalePickS(C).n++; return { ok: true, say: r.say, verb, hale: true };
}
const campHalePickInBay = (C, sq) => !!sq && campHalePickOn(C) && !!C.fq && C.fq.docked === true && !campHalePickFlown(C) && C.fq.haleSquad === sq; // is he sitting in that squad's fighter in the hangar: no order to the pilots launches it under him
const campHalePickNo = C => ({ ok: false, code: 'aboard', say: uiText('camp.sel.aboard', { name: campSelLabel(CAMP_SELPILOT + campHalePickSquad(C)) }) });
function campHalePickBoth(C, verb, dry, r) {
  if (!campHalePickAll(C) || (verb === 'guard' && !campFriNow(C) && campHalePickFlown(C))) return r; // (nothing held: the others form up on HIM)
  const h = campHalePickGive(C, verb, dry); if (r && r.ok) return h.ok ? Object.assign({}, r, { hale: true }) : r;
  return h.ok ? h : r;
}

// W 3 is added to the pick where the fleet orders took him out of it (campFleetQInstall: the lab and lane pages), at its end, so 1 and 2 stay; the row shows only while campHalePickOn (src/camppanel.js campPanelWhen). force: a test, after campFleetQInstall(true)
function campHalePickInstall(force) {
  const p = typeof CAMP_PANELS === 'object' && CAMP_PANELS ? CAMP_PANELS.panels.find(x => x.id === 'fleet') : null;
  if (!p || campHalePickAddrOff() || !(force === true || (typeof campFleetQAddr === 'function' && campFleetQAddr())) || p.rows.some(r => r.id === 'whowedge')) return false;
  const at = p.rows.findIndex(r => r.who === CAMP_SELALL); p.rows.splice(at < 0 ? p.rows.length : at, 0, { id: 'whowedge', who: 'pilot:red', label: 'Wedge', help: 'Hale takes the orders', when: 'halepick' }); // (the label is never shown: a row of the pick says campSelLabel, his name as the game says it)
  return true;
}
campHalePickInstall(false);
