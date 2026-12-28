// ---------- The order as a sentence (card space-game-orders-f1-sentence; Troy, 27 Nov 2026: mock F, step 1 of 5, display only) ----------
// W picks WHO (a pilot, or All pilots), E and ] pick the one TARGET, Enter does what fits (campSelOrder 'engage'): an enemy picked, the pilots attack it; a friendly picked, they guard it; nothing picked, they form up on the cruiser
// (or on the fighter he flies). This reads that back, left to right, as the keys land: WHO in white, the verb in mint, the target in white ("Wedge  attack  Raider 3"), a check after Enter. A word that is the game's default and not a pick
// (All pilots, the cruiser) is grey. The words are TODAY'S real Enter result (the dry run of campSelOrder), so they are true; no key and no rule changes. On the picked target in the world a small tip says the same: "Wedge will attack".
//   campOrderLine(C)        the sentence now: { who: { t, ghost }, verb: { t, kind: 'attack' | 'guard' | 'formup' }, target: { t, ghost, kind: 'hostile' | 'friendly' | 'cruiser' | 'fighter' }, ok (the Enter would be taken), why (its refusal in words),
//                           pick: true when WHO or the target is a pick of the player's, tip: { id (the target ship, or ''), text } }, or null with no cruiser
//   campOrderLineNow(C)     what the screen shows: null (nothing to say), or the sentence with a (0 to 1: the squares' own clock, src/camptarget.js campMarkNow: 1 for CAMP.mark.show ms after a pick or an order, then a fade) and check (true for
//                           CAMP.orderLine.check ms after an order was carried out). It shows only while WHO or the target is a pick, or just after an order (Enter with nothing picked forms up: "All pilots  form up  Cruiser  ✓").
//                           Called once a frame by the page HUD (src/camppagehud.js) and by the scene's tip (campOrderLineTipSync); it keeps its own last-look note per game, so the check is found once.
//   F2 (card space-game-orders-f2-q-row): a Q order read back the same way: after a digit of the Q row the line says "I  fly to the goal  ✓" (campOrderLineNow(C, P) reads the rows the list lit, P.lit); campOrderRowShort(id, flown) is a row's short word for the row beside Q (src/camppagehud.js).
// The words are the corner's own (camp.corner.enter.attack, .guard, camp.corner.formup, camp.sel.all, a pilot's name, the target's name, camp.corner.cruiser); the one new line is the tip, camp.corner.orderline.tip. Pure: tests/camporderline.mjs.
const CAMP_ORDERLINE_STATE = new WeakMap();
const campOrderLineLower = t => String(t || '').toLowerCase();
const campOrderLineCruiser = () => { const t = typeof uiText === 'function' ? uiText('camp.corner.cruiser') : 'Cruiser'; return t.charAt(0) + t.slice(1).toLowerCase(); }; // (the corner's title is CRUISER: written as a word)

function campOrderLine(C) {
  if (!C || !C.carrier || typeof campSelOrder !== 'function' || typeof campSelNow !== 'function') return null;
  const w = campSelNow(C), h = typeof campHeldNow === 'function' ? campHeldNow(C) : null, e = campSelOrder(C, 'engage', 'key', true) || {}; // (the dry run: today's real Enter; nothing is carried out)
  const kind = e.formup ? 'formup' : e.verb === 'attack' ? 'attack' : e.verb === 'mine' ? 'mine' : 'guard';
  const verb = uiText(kind === 'attack' ? 'camp.corner.enter.attack' : kind === 'guard' ? 'camp.corner.enter.guard' : kind === 'mine' ? 'camp.corner.enter.mine' : 'camp.corner.formup');
  const f = kind === 'formup' && !(w && w.hale) && typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null; // (Hale himself picked, W 3: he forms up on the cruiser) // flying a fighter, nothing picked: the others form up on HIM
  const target = kind === 'formup' ? (f ? { t: typeof campSelLabel === 'function' && f.squad ? campSelLabel(CAMP_SELPILOT + f.squad) : f.kind, ghost: true, kind: 'fighter' } : { t: campOrderLineCruiser(), ghost: true, kind: 'cruiser' }) : { t: h ? h.name : '', ghost: false, kind: h ? (h.post && h.post.field ? 'field' : h.kind) : 'friendly' };
  let who = { t: w ? String(w.label || w.name || '') : '', ghost: !w || w.kind !== 'pilot' }, vb = { t: campOrderLineLower(verb), kind };
  // ENTER TWICE (card space-game-orders-f4-enter-twice, mock F): the secondary action is the line's small dim "\u23ce\u23ce escort" before the second Enter; once it was given the line swaps (the secondary is the verb, the first is the dim one)
  let alt = null; const sk = e.second || null, swapped = !!sk && e.given === 2;
  if (sk) {
    const sv = campOrderLineLower(uiText(sk === 'escort' ? 'camp.corner.enter.escort' : sk === 'attack' ? 'camp.corner.enter.attack' : sk === 'guard' ? 'camp.corner.enter.guard' : 'camp.corner.formup')), sw = e.secondWho === 'wing' ? campOrderLineLower(uiText('camp.corner.orderline.wing')) : '', first = vb;
    const second = { t: (sw ? sw + ' ' : '') + sv, kind: sk, who: sw ? { t: uiText('camp.corner.orderline.wing'), ghost: false } : null };
    if (swapped) { alt = { t: (sw ? who.t + ' ' : '') + first.t, kind: first.kind }; vb = { t: sv, kind: sk }; if (second.who) who = second.who; }
    else alt = second;
  }
  // A CLICK ORDER TO HALE ALONE (src/campclickord.js; card space-game-tidy-12dec-afternoon): his order holds its target as THE target, so with no pilot picked the line read "All pilots  guard  Transport" and the tip "All pilots will guard"
  // when only he was sent. While his order stands on the target held, and WHO is still only the game's default, the line names him and what he was told, in the click's own words. A pilot picked with W is the Enter's sentence again.
  const co = who.ghost && !(typeof campHalePickAll === 'function' && campHalePickAll(C)) && h && C.clickord && C.clickord.hale && typeof campClickOrdOn === 'function' && campClickOrdOn(C) ? C.clickord.hale : null;
  if (co && (((co.kind === 'attack' || co.kind === 'guard') && h.unit && h.unit.id === co.target) || (co.kind === 'mine' && h.post && h.post.field))) { who = { t: campClickOrdName(C, 'hale'), ghost: false }; vb = { t: campClickOrdWord(co.kind), kind: co.kind }; alt = null; e.ok = true; }
  return { who, verb: vb, target, ok: e.ok !== false, why: e.ok === false && e.say ? String(e.say) : '', pick: !who.ghost || !!h, alt, swapped: co ? false : swapped, clickord: !!co && !who.ghost,
    tip: h && (h.unit || (h.post && h.post.field)) && e.ok !== false ? { id: h.unit ? h.unit.id : h.id, text: uiText('camp.corner.orderline.tip', { who: who.t, verb: vb.t }), at: h.unit ? null : { x: h.post.x, y: h.post.y, r: h.post.r } } : { id: '', text: '' } };
}

// taking the stick (src/campcockpit.js campCockpitTake; card space-game-b14-c14-15-e-pick, chunk 15): the sentence that was there is over, with its check: nothing is said until he picks again (the line would otherwise read "All pilots form up  ✓" for the rest of the second after an order, which no one gave)
function campOrderLineQuiet(C) { const st = C && CAMP_ORDERLINE_STATE.get(C); if (st) { st.gaveAt = -1e9; st.q = null; st.n = typeof campMarkOrders === 'function' ? campMarkOrders(C) : st.n; } } // (st.n too: an order given in the very frame of the take is not found by the next look and read back)

// the Q order just given: a list that runs a row and has it TAKEN notes it in P.did ({ id, at }; a refusal is not noted), so a new P.did is an order (the first look is not news); the row's words, read back
function campOrderLineQ(C, P, st, t) {
  if (!P || typeof campPanelList !== 'function') return;
  const sig = P.did ? P.did.id + '@' + P.did.at : '';
  if (st.sig === undefined) { st.sig = sig; return; } // the first look: an order given before it is not news
  if (sig === st.sig) return; st.sig = sig; if (!P.did) return;
  const row = campPanelList(C, 'cruiser').find(r => r.id === P.did.id); if (row) st.q = { at: t, label: String(row.label || ''), id: row.id };
}
// a row of the Q list as a word or two for the row beside the Q badge (card space-game-orders-f2-q-row: Goal, Target, Mine, Dock, Repair, Shields, Form up; flown, the last is Come here); '' for a row with no short word (its full label is used)
function campOrderRowShort(id, flown) { const k = 'camp.corner.qrow.' + (id === 'formup' && flown ? 'come' : id), t = typeof uiText === 'function' ? uiText(k) : k; return t && t !== k ? t : ''; }
function campOrderLineNow(C, P) {
  const L = campOrderLine(C); if (!L) return null;
  const t = typeof campMarkClock === 'function' ? campMarkClock(C) : +(C && C.t) || 0, n = typeof campMarkOrders === 'function' ? campMarkOrders(C) : 0;
  const wk = typeof campSelKey === 'function' ? campSelKey(C) : String(C.sel || ''), hk = String(C.tgt || '') + '|' + String(C.fsel || '');
  let st = CAMP_ORDERLINE_STATE.get(C); if (!st) { st = { n, gaveAt: -1e9, wk, hk, pickAt: -1e9, sig: undefined, q: null }; CAMP_ORDERLINE_STATE.set(C, st); }
  if (n > st.n) st.gaveAt = t; st.n = n; // an order was carried out since the last look
  if (wk !== st.wk || hk !== st.hk) { st.wk = wk; st.hk = hk; st.pickAt = t; } // a pick since the last look
  campOrderLineQ(C, P, st, t);
  const age = t - st.gaveAt, K = CAMP.orderLine, M = CAMP.mark, m = typeof campMarkNow === 'function' ? campMarkNow(C) : { who: 1, held: 1 };
  const qa = st.q ? t - st.q.at : -1; // a Q order just given, newer than any pick or Enter: the line says "I  fly to the goal  ✓"
  if (st.q && qa >= 0 && qa < M.show + M.fade && st.q.at >= st.pickAt && st.q.at >= st.gaveAt) return { who: { t: uiText('camp.corner.orderline.i'), ghost: false }, verb: { t: campOrderLineLower(st.q.label), kind: 'q' }, target: { t: '', ghost: false, kind: '' }, ok: true, why: '', pick: true, tip: { id: '', text: '' }, a: qa < M.show ? 1 : 1 - (qa - M.show) / M.fade, check: qa < K.check, q: true };
  const ag = typeof campMinerPilotsLine === 'function' ? campMinerPilotsLine(C, t) : null; // the pilots sent to guard the miners when the stick was taken (1.2, card space-game-b12-c10-12-pilots-guard-miners): each order in turn, newer than a pick or an Enter of his
  if (ag && C.minerPilotsNote.at >= st.pickAt && C.minerPilotsNote.at >= st.gaveAt) return ag;
  const recent = age >= 0 && age < M.show + M.fade, a = Math.max(m.who, m.held);
  if (!(a > 0) || !(L.pick || recent)) return null;
  // A FLAG HELD IS NO ORDER TO THE PILOTS (night walk, 18 Dec 2026): a click on empty space, or a right click that sends the cruiser or a pilot to a spot, holds the waypoint (src/campwaypoint.js) as THE target; Enter has nothing for the
  // pilots there, so the line stood at the top left reading "All pilots  I cannot find that target." though nobody had asked them anything. With the flag held and the Enter refused there is no sentence (an Enter he does press still answers).
  if (!L.ok && !recent && typeof CAMPWP === 'object' && CAMPWP && typeof campHeldNow === 'function') { const hw = campHeldNow(C); if (hw && hw.id === CAMPWP.id) return null; }
  return Object.assign(L, { a, check: age >= 0 && age < K.check });
}

// the scene's half: the tip on the picked target, one small text over it, the same words as the line ("Wedge will attack"), in the strength of the squares; kept in scene.hud (a scene that starts again makes its own)
function campOrderLineTipSync(scene) {
  const C = scene.camp, cam = scene.cameras && scene.cameras.main, V = scene.hud; if (!C || !cam || !V) return;
  const L = scene.mode === 'play' && !scene.mp && CAMP.orderLine.tip ? campOrderLineNow(C) : null, u = L && L.tip.id ? (L.tip.at ? L.tip.at : C.by ? C.by[L.tip.id] : null) : null; // (a ship, or a rock field: its middle and size)
  let t = V.orderTip; if (!L || !u || (u.hp != null && u.hp <= 0)) { if (t && t.visible) t.setVisible(false); return; }
  if (!t || (t.active === false && !t.scene)) t = V.orderTip = scene.add.text(0, 0, '', uiFont(11, '#e6edf7', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0.5, 1).setDepth(9);
  const z = cam.zoom > 0 ? cam.zoom : 1, word = L.tip.text + (L.check ? ' ✓' : '');
  if (typeof campLabel === 'function') campLabel(t, word, '#e6edf7'); else if (t.text !== word) t.setText(word);
  const aside = typeof campFightCalm === 'function' && campFightFlown(C, u) ? 1 - campFightCalm(scene, u) : 1; // far out in a dogfight, and that attack is being flown already: no words over the ship (src/campfightmarks.js)
  t.setScale(1 / z).setAlpha(L.a * aside * (typeof campQuietMarks === 'function' ? campQuietMarks(scene) : 1) /* (the quiet screen, src/campquiet.js: in a fight the tip fades; 1 with it off) */).setPosition(u.x, u.y - ((L.tip.at ? 0 : (u.r || 14)) + 18) / z).setVisible(true); // the same size on the screen at any zoom, above the ship
}
