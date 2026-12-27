// ---------- THE TUNING PANEL OUT OF REACH (review A10; Troy said yes, 26 Dec 2026) ----------
// N opened the tuning panel in flight and in the ready room: one stray press of a plain letter, and a number changed there makes the run a tuned one that keeps no score, with nothing on the screen saying so.
//   THE KEY    on the plain page the panel opens with SHIFT+N. Bare N still opens it where tuning is the point: an address with ?lab=1 or ?preview=1, or the one-fight test page (?onefight). N (bare) and
//              Esc still close it. The H page, Settings and the keys page say Shift+N there (the tables are rewritten at load, as the friendly keys' are: src/campfrikeys.js).
//   THE MARK   while a run is tuned (the scene's own `tuned`, or an override on now: campTuneActive) a small "TUNED · no score" stands at the foot of the page, right. A page mark, not a part of the HUD.
// Switch: CAMP.flags.tuneshift (on), the address ?tuneshift=0, the N panel's row.
//   rvtunekeyOn()            the switch                      rvtunekeyBare(search)     PURE: does this address keep bare N
//   rvtunekeyOk(e)           may this press of N open it     rvtunekeyMark(scene)      the mark, each frame          rvtunekeyInstall(force)   the tables, at load
const RVTUNEKEY = { cap: 'Shift+N', word: 'rv.tuned', done: false, tag: null };
function rvtunekeyOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.tuneshift === true;
  try { if (on && typeof location === 'object' && location && /[?&]tuneshift=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const rvtunekeyBare = search => /[?&](?:lab|preview)=1(?:&|#|$)/.test(String(search || '')) || /[?&]onefight(?:=(?:1|on|true|yes))?(?:&|#|$)/i.test(String(search || ''));
function rvtunekeyAddr() { try { return typeof location === 'object' && location ? String(location.search || '') : ''; } catch (e) { return ''; } }
function rvtunekeyOk(e) { rvtunekeyInstall(false); return !rvtunekeyOn() || rvtunekeyBare(rvtunekeyAddr()) || !!(e && e.shiftKey); }
function rvtunekeyInstall(force) {
  try {
    if (RVTUNEKEY.done || !(force === true || (rvtunekeyOn() && typeof location === 'object' && !!location && !rvtunekeyBare(rvtunekeyAddr()))) || typeof CAMP_KEYS !== 'object' || !CAMP_KEYS.tune) return false;
    RVTUNEKEY.done = true; const was = CAMP_KEYS.tune.k;
    CAMP_KEYS.tune = Object.assign({}, CAMP_KEYS.tune, { k: RVTUNEKEY.cap });   // the cap every page shows; the codes are as they were (the press asks rvtunekeyOk for the Shift)
    if (typeof CONTROLS === 'object' && Array.isArray(CONTROLS)) CONTROLS.forEach(g => { if (Array.isArray(g.rows)) g.rows = g.rows.map(r => (Array.isArray(r.k) && r.k.length === 1 && r.k[0] === was && /^Tuning panel/.test(String(r.t)) ? Object.assign({}, r, { k: [RVTUNEKEY.cap] }) : r)); });
    return true;
  } catch (e) { return false; /* the old key stays */ }
}
function rvtunekeyMark(s) {
  rvtunekeyInstall(false); const R = RVTUNEKEY; if (typeof document !== 'object' || !document || !document.createElement || !document.body || !document.body.appendChild) return false;
  const on = rvtunekeyOn() && !!s && (s.tuned === true || (typeof campTuneActive === 'function' && campTuneActive()));
  if (!on) { if (R.tag) { R.tag.remove(); R.tag = null; } return false; }
  if (!R.tag) {
    const e = R.tag = document.createElement('div'); e.textContent = uiText(R.word);
    e.style.cssText = 'position:fixed;right:10px;bottom:8px;padding:2px 8px;border-radius:9px;background:rgba(8,16,26,.7);border:1px solid #6a5a2a;color:#ffc857;font:600 11px system-ui,sans-serif;letter-spacing:.04em;pointer-events:none;z-index:20';
    document.body.appendChild(e);
    if (s.events && typeof s.events.once === 'function') s.events.once('shutdown', () => { if (R.tag) { R.tag.remove(); R.tag = null; } });
  }
  return true;
}
// not at load: a node suite puts the switch off after the scripts have run, and its tables must stay as they were. Once the page has loaded, and before the first press and the first frame that ask.
try { if (typeof window !== 'undefined' && window && typeof window.addEventListener === 'function') window.addEventListener('load', () => rvtunekeyInstall(false)); } catch (e) { /* no page */ }
