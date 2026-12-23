// ---------- Q W E: YOUR OWN three, under the wing's 1 2 3 (Troy, 22 Dec 2026: "q.. fly me to the goal..w.. fly to cruiser..e// fly to target"; "w holds beside. the down arrow when close docks") ----------
// The number row orders the wing (src/campnumkeys.js); the row under it flies Hale: the pilots' own flying has his ship until any flight key (src/campclickord.js campClickOrdGive, nothing forked).
//   Q  fly me to the goal        W  fly me to the cruiser and hold beside her (Down, close, docks: src/campkeylaunch.js)        E  fly me to my target (the Tab target, src/camptarget.js; none: refused)
// They take the place of Q's list, W "wing: form on me" (3 does it) and E "wing: order at the mouse" (the right click does it). A modifier or an open list leaves the key alone, so Shift+Q still opens
// the cruiser's list (the hints that name it say so: src/data_controls.js campKeyListCap).
// Q IS ALSO THE VIEW'S WAY HOME (src/campzoom.js: the drag's RECENTRE mark and F's WATCHING line both name it). When that press brought the view back (a pan, a peek or a look was on), it does only
// that: the fighter is not sent off by a key he pressed to see his own ship again. The next Q flies him.
// THE KEYS are the key table's (src/data_controls.js CAMP_MEKEYS.keys: this file writes no letter). Where they are on for the page (campMeKeysStatic: the switch, and where W and E order the wing)
// campMeKeysInstall hands them their names in CAMP_KEYS, takes the caps of the two wing orders they replace (a key is never under two names), and sets the rows of the H page, of Settings > Controls
// and of the keys page, and the key hints that named W, E or the list's Q.
// Only where the number keys are on (campNumKeysOn: the page he plays, the lab, a lane). Switch: CAMP.flags.mekeys (ON; set here), ?mekeys=0 in the address: Q W E as before. Pure (no Phaser, no
// page): tests/mekeys.mjs. The scene's onKey asks campMeKey before the number keys.
//   campMeKeysOn(C)                    is it on for this battle          campMeKeysStatic()   is it on for this page
//   campMeWhat(code)                   'goal' | 'cruiser' | 'target' | '' for a KeyboardEvent.code
//   campMeKey(C, code, busy, viewBack) the scene's question for a key (busy: a list is open, or a modifier is held; viewBack: this press brought the view home): { used: false } when the key is not
//                                      ours now, else { used, ok, what, say }
//   campMeKeysInstall(force)           at load: the tables of the page; true when it did
const CAMPMEKEYS = { done: false, order: ['megoal', 'mecruiser', 'metarget'] };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.mekeys === undefined) CAMP.flags.mekeys = true;
function campMeKeysOff() { try { return typeof location !== 'undefined' && !!location && /[?&]mekeys=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campMeKeysFlag = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.mekeys && !campMeKeysOff();
const campMeKeysOn = C => campMeKeysFlag() && typeof campNumKeysOn === 'function' && campNumKeysOn(C);
const campMeKeysStatic = () => campMeKeysFlag() && typeof campNumKeysStatic === 'function' && campNumKeysStatic();
const campMeText = (key, vars, plain) => { const t = typeof uiText === 'function' ? uiText(key, vars) : ''; return t && t !== key ? t : plain; };
function campMeWhat(code) {
  const K = typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS ? CAMP_MEKEYS.keys : null; if (!K) return '';
  const id = Object.keys(K).find(i => K[i].codes.indexOf(code) >= 0); return id ? K[id].what : '';
}
function campMeKey(C, code, busy, viewBack) {
  const what = campMeWhat(code); if (!what || busy || !campMeKeysOn(C) || C.result) return { used: false };
  if (viewBack && !C.school) return { used: true, ok: true, what: 'view', say: '' }; // the press brought the view home: that is all it does (not in First Flight, src/campschool.js: there the lesson's Q flies him at the first press)
  const f = campNumFlown(C), c = C.carrier, no = (key, plain, vars) => ({ used: true, ok: false, what, say: campMeText(key, vars, plain) });
  if (!f || campNumAboard(C)) return no('camp.mk.no.aboard', 'You are aboard.');
  let hit = null, say = '';
  if (what === 'goal') { const g = campNumGoal(C); if (!g) return no('camp.nav.no.nogoal', 'No goal now.'); const u = g.unit; hit = u && u !== f ? { kind: u.team === 'alien' ? 'hostile' : 'friend', id: u.id, unit: u, name: g.name } : !u ? { kind: 'point', x: g.x, y: g.y, name: g.name } : null; say = campMeText('camp.mk.goal', null, 'You: fly to the goal'); }
  else if (what === 'cruiser') { if (!c || !(c.hp > 0)) return no('camp.mk.no.cruiser', 'No cruiser.'); hit = { kind: 'friend', id: c.id, unit: c, name: campNumName(C, 'cruiser') }; say = campMeText('camp.mk.cruiser', null, 'You: fly to the cruiser'); }
  else { const t = typeof campTgtNow === 'function' ? campTgtNow(C) : null; if (!t) return no('camp.mk.no.target', 'No target. Point at one, or Tab.'); hit = { kind: 'hostile', id: t.id, unit: t, name: typeof campTgtName === 'function' ? campTgtName(C) : 'target' }; say = campMeText('camp.mk.target', { name: hit.name }, 'You: fly to ' + hit.name); }
  const r = hit && typeof campClickOrdGive === 'function' ? campClickOrdGive(C, 'hale', hit) : null; if (!r || !r.ok) return no('camp.mk.no.cant', 'Cannot do that now.');
  return { used: true, ok: true, what, say };
}
// AT LOAD: the page's tables say Q W E as they are here (force: a test's way in)
function campMeKeysInstall(force) {
  try {
    if (!(force === true || campMeKeysStatic()) || CAMPMEKEYS.done || typeof CAMP_KEYS !== 'object' || typeof CAMP_MEKEYS !== 'object') return false;
    CAMPMEKEYS.done = true; CAMP_MEKEYS.on = true;
    const K = CAMP_MEKEYS.keys, ids = CAMPMEKEYS.order, mine = code => ids.some(i => K[i].codes.indexOf(code) >= 0);
    ['formup', 'wingorder'].forEach(id => { const e = CAMP_KEYS[id]; if (e && e.codes.some(mine)) CAMP_KEYS[id] = { k: '', codes: [] }; }); // W and E were the wing's two orders (src/campwemouse.js): 3 forms the wing on him and the right click orders it now
    ids.forEach(i => { CAMP_KEYS[i] = { k: K[i].k, codes: K[i].codes.slice() }; });
    const g = typeof CONTROLS === 'object' && Array.isArray(CONTROLS) ? CONTROLS.find(x => x.id === 'campaign') : null;
    if (g && typeof CAMP_WEMOUSE === 'object') { // W's and E's rows in the place of the two wing rows; Q's last (the rows before keep their numbers)
      const at = (was, id) => { const i = g.rows.findIndex(r => r.tk === was.tk); if (i >= 0) g.rows[i] = Object.assign({}, CAMP_MEKEYS.rows[id]); else g.rows.push(Object.assign({}, CAMP_MEKEYS.rows[id])); };
      at(CAMP_WEMOUSE.rows.formup, 'mecruiser'); at(CAMP_WEMOUSE.rows.wingorder, 'metarget'); g.rows.push(Object.assign({}, CAMP_MEKEYS.rows.megoal));
    }
    if (typeof SCRKEYS === 'object' && SCRKEYS) { // the keys page: his three with what flies the ship; the two wing rows and the list's row go (their keys are his now)
      const gone = r => r[0] === 'formup' || r[0] === 'wingorder' || r[1].some(k => k.charAt(0) === '@' && typeof campKeyList === 'function' && campKeyList(k.slice(1)) && mine(campKeyList(k.slice(1)).code));
      SCRKEYS.groups.forEach(q => { q.rows = q.rows.filter(r => !gone(r)); });
      const fly = SCRKEYS.groups.find(x => x.id === 'fly'); if (fly && !fly.rows.some(r => r[0] === ids[0])) fly.rows = fly.rows.concat(ids.map(i => [i, [i]]));
    }
    const P = typeof CAMP_PANELS === 'object' && CAMP_PANELS ? CAMP_PANELS.panels.find(x => x.id === 'cruiser') : null, wm = P ? P.rows.find(r => r.we === 'form' && /\(or /.test(r.label)) : null;
    if (wm && typeof campFleetQRows === 'function') { const now = campFleetQRows().find(r => r.id === wm.id && r.we === 'form'); if (now) wm.label = now.label; } // the list's row "With me (or W)" (src/campfleetq.js): W is not the wing's key now
    campMeKeysHints();
    return true;
  } catch (e) { return false; /* the old keys stay */ }
}
// the key hints that named W (form the wing), E (the wing at the mouse) or the list's Q by a letter (src/m1deploy.js M1DEPLOY_HINTS and the pause card's M1DEPLOY_CARD, src/hintchip.js HINTCHIP.list): 3 forms the wing, the right click
// orders, Down beside her docks. A chip with no key now is left out. hintchip.js loads after this file, so its table is also set when it is first read (hintChipList asks campMeKeysHints).
function campMeKeysHints() {
  if (!(typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS.on)) return false;
  const three = typeof CAMPNUMKEYS === 'object' ? Object.keys(CAMPNUMKEYS.orders).find(d => CAMPNUMKEYS.orders[d] === 'me') || '' : '', down = (typeof campDockKeyCap === 'function' && campDockKeyCap()) || (CAMP_KEYS.down && CAMP_KEYS.down.k) || '';   // (D where D docks him, src/campdockkey.js)
  const K = CAMP_MEKEYS.keys, cap = id => K[id].k, fix = h => (h[1] === 'form' && h[0] === cap('mecruiser') ? (three ? [three, 'form'] : null) : h[1] === 'all' && h[0] === cap('metarget') ? null : h[1] === 'fleet' && h[0] === cap('megoal') ? null : h[1] === 'dock' && /0$/.test(h[0]) ? (down ? [down, 'dock'] : null) : h);
  let did = false;
  [typeof HINTCHIP === 'object' && HINTCHIP ? HINTCHIP.list : null, typeof M1DEPLOY_HINTS === 'object' ? M1DEPLOY_HINTS : null, typeof M1DEPLOY_CARD === 'object' ? M1DEPLOY_CARD : null].forEach(L => { if (!L || L.meDone) return; Object.keys(L).forEach(id => { if (Array.isArray(L[id])) L[id] = L[id].map(fix).filter(Boolean); }); Object.defineProperty(L, 'meDone', { value: true, enumerable: false }); did = true; });
  return did;
}
campMeKeysInstall(false);
