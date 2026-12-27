// ---------- SMALL BUGS OUTSIDE THE FLIGHT HUD (review A11; Troy said yes, 26 Dec 2026) ----------
//   "/" AND "'"     in flight the browser's own default for these two keys was not stopped: Firefox opens its quick find bar on either, over the game, and the keys after it go to the bar. The game
//                   takes them (the default is prevented) unless he is typing in a field of the page. "/" still opens the order strip: its own handler is as it was.
//   "NEEDS A KEY"   Options > Sound showed three rows about the spoken voice (the status "Needs a key", the voice's name, the replies) to everyone; they are about a paid key only the owner has.
//                   They are shown only when a key is set in this browser. (The fixed recorded lines play without them, as before.)
// Switch: CAMP.flags.smallfix (on), the address ?smallfix=0, the N panel's row.
//   rvsmallOn()               the switch
//   rvsmallKey(e)             a key pressed in flight: true when the default was stopped
//   rvsmallSound(rows, has)   PURE: Options > Sound's rows without the voice's three when no key is set (rows: [{ voice: true, ... }])
const RVSMALL = { codes: ['Slash', 'Quote'] };
function rvsmallOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.smallfix === true;
  try { if (on && typeof location === 'object' && location && /[?&]smallfix=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvsmallKey(e) {
  if (!rvsmallOn() || !e || typeof e.preventDefault !== 'function' || RVSMALL.codes.indexOf(e.code) < 0 || e.ctrlKey || e.metaKey || e.altKey) return false;
  const tag = e.target && e.target.tagName ? String(e.target.tagName).toUpperCase() : ''; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return false;
  e.preventDefault(); return true;
}
// read on the window (the flight's own key handler is not touched: a suite pins its first lines), only while the Campaign's flight is the scene that runs
const rvsmallFlying = () => { try { return typeof window !== 'undefined' && !!window.game && !!window.game.scene && window.game.scene.isActive('Campaign'); } catch (e) { return false; } };
try { if (typeof window !== 'undefined' && window && typeof window.addEventListener === 'function') window.addEventListener('keydown', e => { if (rvsmallFlying()) rvsmallKey(e); }); } catch (e) { /* no page */ }
const rvsmallSound = (rows, has) => (rvsmallOn() && !has ? rows.filter(r => !(r && r.voice)) : rows);
