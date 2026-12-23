// ---------- D DOCKS THE FIGHTER YOU FLY (Troy, 22 Dec 2026: "im not able to dock sometimes .. the down arrow key doesnt work .. use "d" for dock to keep it simple") ----------
// WHY DOWN FAILED: the line at the top left said "Down  Dock" all the time, but Down docked him only inside a gate (src/campkeylaunch.js campKeyLaunchDockOk): within 700 px of the cruiser, no seen
// hostile within 900 px of him, 20 s after his launch and having been 700 px away once, no film of the story, no list open. Anywhere else Down was only his brake and said nothing, so in a fight
// beside her, or a little too far out, "the down arrow key doesnt work". The gate was there because Down is also the brake: a brake must never dock him by mistake.
// AND IN A FIGHT even the dock order was no dock: the way home is the click orders' "Hale on the cruiser" (src/campclickord.js campClickOrdHaleGive), which GUARDS her while pirates are near and
// docks only when they are not. D asks for the dock by name (campDock0Engage(C, true)), so it docks him in a fight too.
// D HAS NO SUCH GATE, because D does nothing else: it is key 0's own way home (src/campdock0.js campDock0Engage: the same autopilot, the same landing; any flight key hands the stick back), from
// anywhere, with pirates near, right after a launch, on the autopilot of W, with a list open. Where it cannot dock him the toast says why (aboard already, no cruiser, the story has his ship, just
// off the deck). Pressed again on the way in it changes nothing (it never aborts: a flight key does that).
// DOWN is only his brake again where D is on (a key that stops the ship should not also send it home), and the prompt beside her and the line at the top left name D.
// A AND D SLIDE NOTHING where D is on: D was the slide to the right (src/campstrafe.js), and a slide to the left alone is half a move. The scene asks campDockKeyOn before it reads the two keys.
// THE KEY is the key table's (src/data_controls.js CAMP_DOCKKEY: this file writes no letter). Where it is on for the page (campDockKeyStatic: the switch, and where Q W E fly him) campDockKeyInstall
// hands it its name in CAMP_KEYS (medock), its row on the H page, in Settings > Controls and on the keys page, the keys page's place and words for it, and D in the key hints that named Down for the dock.
// Switch: CAMP.flags.dockkey (ON; set here), ?dockkey=0 in the address: Down docks beside her as before, A and D slide, D is no key. Without Q W E (?mekeys=0, a page without the number keys) it is
// off too: the old mapping keeps its dock key and its words. Pure (no Phaser, no page): tests/dockkey.mjs. The scene's onKey asks campDockKey before Q W E.
//   campDockKeyOn(C)             is it on for this battle          campDockKeyStatic()   is it on for this page          campDockKeyCap()   the cap ('D'), '' where it is off
//   campDockKeyWhy(C)            '' when D can dock him now, else why not: 'aboard' | 'cruiser' | 'story' | 'out' | 'going' (on the way in already)
//   campDockKey(C, code, busy)   the scene's question for a key (busy: a modifier is held): { used: false } when the key is not ours now, else { used, ok, say }
//   campDockKeyInstall(force)    at load: the tables of the page; true when it did
const CAMPDOCKKEY = { done: false, say: { aboard: ['camp.mk.no.aboard', 'You are aboard.'], cruiser: ['camp.mk.no.cruiser', 'No cruiser.'], story: ['camp.mk.no.story', 'Not now: the story has your ship.'], out: ['camp.mk.no.out', 'Not yet: you are just off the deck.'], going: ['camp.mk.docking', 'Already docking.'] } };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.dockkey === undefined) CAMP.flags.dockkey = true;
function campDockKeyOff() { try { return typeof location !== 'undefined' && !!location && /[?&]dockkey=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campDockKeyFlag = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.dockkey && !campDockKeyOff();
const campDockKeyStatic = () => campDockKeyFlag() && typeof campMeKeysStatic === 'function' && campMeKeysStatic();
const campDockKeyOn = C => typeof CAMP_DOCKKEY === 'object' && CAMP_DOCKKEY.on && campDockKeyFlag() && typeof campMeKeysOn === 'function' && campMeKeysOn(C) && typeof campDock0One === 'function' && campDock0One(C);
const campDockKeyCap = () => (typeof CAMP_DOCKKEY === 'object' && CAMP_DOCKKEY.on && campDockKeyFlag() && typeof CAMP_KEYS === 'object' && CAMP_KEYS[CAMP_DOCKKEY.id] ? CAMP_KEYS[CAMP_DOCKKEY.id].k : '');
function campDockKeyWhy(C) {
  const c = C.carrier, Q = typeof campFleetQState === 'function' ? campFleetQState(C) : C.fq || {}, D = C.dock0, f = campDock0Hale(C), M = C.m1;
  if (Q.docked || campDock0OnPad(C) || !f || !(f.hp > 0)) return 'aboard';                  // aboard, landing, or waiting for his next fighter
  if (!c || !(c.hp > 0)) return 'cruiser';
  if ((C.m1cine && C.m1cine.on) || (M && M.act && M.act !== 'done')) return 'story';        // a film of the story has the stick
  if (D && D.st === 'out') return 'out';                                                    // the deck is still sending him off
  if (Q.home === 'dock') return 'going';
  return '';
}
function campDockKey(C, code, busy) {
  const K = typeof CAMP_DOCKKEY === 'object' ? CAMP_DOCKKEY : null; if (!K || K.key.codes.indexOf(code) < 0 || busy || !C || C.result || !campDockKeyOn(C)) return { used: false };
  const text = (pair, vars) => { const t = typeof uiText === 'function' ? uiText(pair[0], vars) : ''; return t && t !== pair[0] ? t : pair[1]; }, why = campDockKeyWhy(C);
  if (why === 'going') return { used: true, ok: true, why, say: text(CAMPDOCKKEY.say.going) };
  if (why) return { used: true, ok: false, why, say: text(CAMPDOCKKEY.say[why]) };
  const ok = campDock0Engage(C, true);                                                      // key 0's own way home (nothing of it is forked), and SURE: in a fight a click on her has him guard her, D docks him
  return ok ? { used: true, ok: true, why: '', say: text(['camp.mk.dock', 'You: dock']) } : { used: true, ok: false, why: 'cant', say: text(['camp.mk.no.cant', 'Cannot do that now.']) };
}
// AT LOAD: the page's tables say D docks (force: a test's way in). After campMeKeysInstall (it needs his three in place).
function campDockKeyInstall(force) {
  try {
    if (!(force === true || campDockKeyStatic()) || CAMPDOCKKEY.done || typeof CAMP_KEYS !== 'object' || typeof CAMP_DOCKKEY !== 'object' || !(typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS.on)) return false;
    CAMPDOCKKEY.done = true; CAMP_DOCKKEY.on = true;
    const K = CAMP_DOCKKEY, id = K.id, was = (CAMP_KEYS.down && CAMP_KEYS.down.k) || '';
    CAMP_KEYS[id] = { k: K.key.k, codes: K.key.codes.slice() };
    const g = typeof CONTROLS === 'object' && Array.isArray(CONTROLS) ? CONTROLS.find(x => x.id === 'campaign') : null;
    if (g) { // its row last (the rows before keep their numbers); the arrows' row no longer says A and D slide
      if (!g.rows.some(r => r.tk === K.row.tk)) g.rows.push(Object.assign({}, K.row));
      g.rows.forEach((r, i) => { if (typeof r.t === 'string' && K.slide.test(r.t)) { const t = typeof uiText === 'function' ? uiText(K.noslide) : ''; g.rows[i] = Object.assign({}, r, { t: t && t !== K.noslide ? t : r.t.replace(K.slide, '') }); } });
    }
    if (typeof SCRKEYS === 'object' && SCRKEYS) { const fly = SCRKEYS.groups.find(x => x.id === 'fly'); if (fly && !fly.rows.some(r => r[0] === id)) fly.rows = fly.rows.concat([[id, [id]]]); } // the keys page: after his three
    // the key hints that named Down for the dock (campMeKeysHints set them before this file loaded; a table it has not met yet asks campDockKeyCap itself)
    [typeof HINTCHIP === 'object' && HINTCHIP ? HINTCHIP.list : null, typeof M1DEPLOY_HINTS === 'object' ? M1DEPLOY_HINTS : null, typeof M1DEPLOY_CARD === 'object' ? M1DEPLOY_CARD : null].forEach(L => { if (!L || !L.meDone) return; Object.keys(L).forEach(h => { if (Array.isArray(L[h])) L[h] = L[h].map(x => (Array.isArray(x) && x[1] === 'dock' && was && x[0] === was ? [K.key.k, 'dock'] : x)); }); });
    return true;
  } catch (e) { return false; /* the old keys stay */ }
}
campDockKeyInstall(false);
