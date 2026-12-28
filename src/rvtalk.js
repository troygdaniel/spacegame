// ---------- LESS TALK BEFORE FLYING (review A2; Troy said yes, 26 Dec 2026). PLAY LANE ONLY, like the opening it shortens ----------
//   SEEN ONCE     the opening's shot (the airlock, the corridor, the ready room's talk: src/walkopening.js) was played every time the Campaign door was taken, to a player who had won missions too.
//                 The door goes straight to the mission board (as Single Mission and Esc do) once any mission is won, or once the shot has been watched to its end in this browser (RVTALK.store);
//                 a campaign begun again (no mission won, the intro film not seen: src/introfilm.js forgets it) sees it all once more.
//   ESC SKIP      the talk screens' one-key hint ("Enter  next") names Esc and the held Enter too (rv.hint.talk); a cinematic over the flight says its keys from the key table, larger (rv.hint.cine).
//   HOLD ENTER    Enter held RVTALK.holdMs skips the whole talk on screen: it does what that screen's Esc does (the opening: the mission board; a corridor scene or the briefing room's talk: its end).
//                 Only where a talk has the keys (a walk scene that put its own onKey on the scene): the map briefing and the launch are not a talk, and there a held Enter is one press as before.
//   ESC, THEN ESC The mission board's Esc is "back to the title", and the board is up in the same frame as the Esc that skips the shot (or the frame after the Esc that skips the intro film): a second
//                 press, made because the first seemed to do nothing, went to the title. The board does not take Esc for RVTALK.graceMs after an Esc that skipped something.
// Switch: CAMP.flags.talkless (on), the address ?talkless=0, the N panel's row. Pure but for the storage: no Phaser.
//   rvtalkOn()                the switch                               rvtalkSeen() / rvtalkMark() / rvtalkForget()   the shot has been watched to its end
//   rvtalkOpenSkip(P)         the Campaign door goes straight to the board (P: the save)      rvtalkDoor(s)   the door itself: true when it did
//   rvtalkHint(key)           a hint's key, or the key of the fuller hint
//   rvtalkDown(H, code, repeat, now) / rvtalkUp(H, code) / rvtalkDue(H, now)   the held Enter: H is { at, fired }; rvtalkDue is true ONCE, when it has been down holdMs
//   rvtalkGrace(escAt, now)   an Esc so soon after one that skipped is not taken
const RVTALK = { store: 'longhaul.opening.seen', holdMs: 600, graceMs: 1200, keys: ['Enter', 'NumpadEnter'], hints: { 'open.hint': 'rv.hint.talk' } };
function rvtalkOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.talkless === true;
  try { if (on && typeof location === 'object' && location && /[?&]talkless=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvtalkSeen() { try { return typeof localStorage !== 'undefined' && localStorage.getItem(RVTALK.store) === '1'; } catch (e) { return false; } }
function rvtalkMark() { if (!rvtalkOn()) return false; try { localStorage.setItem(RVTALK.store, '1'); return true; } catch (e) { return false; } }
function rvtalkForget() { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(RVTALK.store); } catch (e) { /* storage is optional */ } }
function rvtalkOpenSkip(P) {
  if (!rvtalkOn()) return false;
  if (typeof introFilmAddr === 'function' && introFilmAddr() === true) return false;   // (the address asks for the intro film, ?intro=1: the door plays the opening, whatever the save holds; Troy, 28 Dec 2026, could not see the new opening from the Campaign door)
  const won = P && P.results && typeof P.results === 'object' ? Object.keys(P.results).length : 0;
  if (won > 0) return true;
  const film = typeof introFilmOn === 'function' && introFilmOn() && typeof introFilmSeen === 'function' ? introFilmSeen() : true;   // (a new campaign that has not seen the film sees the film and the shot)
  return rvtalkSeen() && film;
}
function rvtalkDoor(s) {   // the title's Campaign door (src/campaignscene.js campaignStart): true when it went straight to the mission board
  if (typeof walkinOn !== 'function' || !walkinOn() || typeof campProgressLoad !== 'function' || typeof walkCtxFor !== 'function' || typeof walkGo !== 'function') return false;
  const P = campProgressLoad(); if (!rvtalkOpenSkip(P)) return false;
  walkGo(s, 'start', Object.assign(walkCtxFor(P), { openSkip: true })); return true;   // (as Single Mission does: src/walkopening.js)
}
const rvtalkHint = key => (RVTALK.hints[key] && rvtalkOn() && typeof UI_TEXT === 'object' && UI_TEXT[RVTALK.hints[key]] != null ? RVTALK.hints[key] : key);
function rvtalkDown(H, code, repeat, now) { if (H && RVTALK.keys.indexOf(code) >= 0 && !repeat) { H.at = now; H.fired = false; } return H; }
function rvtalkUp(H, code) { if (H && RVTALK.keys.indexOf(code) >= 0) H.at = null; return H; }
function rvtalkDue(H, now) { if (!H || H.at == null || H.fired || !rvtalkOn() || now - H.at < RVTALK.holdMs) return false; H.fired = true; return true; }
const rvtalkGrace = (escAt, now) => rvtalkOn() && escAt != null && now - escAt < RVTALK.graceMs;
