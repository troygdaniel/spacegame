// ---------- PAUSE BY ITSELF (review A4; Troy said yes, 26 Dec 2026) ----------
// The battle of the Campaign went on while the window was behind another one or the tab was hidden; in the pause the scene's own timers (the opening lines of a level, the won card's delay) ran on and the
// sound stayed up; T on the pause card left the mission at one press.
//   BY ITSELF     the window loses the keyboard (blur) or the tab is hidden: a battle that is being flown (mode 'play', nothing leaving, no tuning panel or keys page over it) shows its pause card, as Esc
//                 does. Never in a browser driven by automation (navigator.webdriver): a test's page has no window to lose.
//   THE TIMERS    while the pause card is up the scene's clock (Phaser's this.time: every delayedCall of the battle) stands still; it runs again when the card is gone.
//   THE SOUND     the master gain goes down to RVPAUSE.duck of the player's volume while the card is up (AUD.pauseK, read by syncMaster in src/audio.js); the volume and the mute are his own as ever.
//   T, TWICE      T on the pause card says "T again to leave the mission" and leaves at a second T within RVPAUSE.askMs; any other way out of the pause forgets the first.
// Switch: CAMP.flags.autopause (on), the address ?autopause=0, the N panel's row. The rule is pure; rvpauseInstall and rvpauseSync are the scene's two lines.
//   rvpauseOn()                         the switch
//   rvpauseShould(st)                   PURE: st { mode, leaving, over, hidden, focused, robot } -> the battle pauses itself now
//   rvpauseQuit(Q, now)                 PURE: Q { at } -> true: leave now; false: asked (Q.at is set)
//   rvpauseK(paused)                    PURE: the share of the volume that is left
//   rvpauseInstall(scene) / rvpauseSync(scene)   the Campaign scene: at create, and every frame
const RVPAUSE = { q: { at: null },   /* when T was last pressed on the pause card (one flight at a time: kept here, not on the scene) */ duck: 0.3, askMs: 4000 };
function rvpauseOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.autopause === true;
  try { if (on && typeof location === 'object' && location && /[?&]autopause=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
const rvpauseShould = st => rvpauseOn() && !!st && st.mode === 'play' && !st.leaving && !st.over && !st.robot && (!!st.hidden || !st.focused);
function rvpauseQuit(Q, now) { if (!rvpauseOn()) return true; if (Q.at != null && now - Q.at <= RVPAUSE.askMs) { Q.at = null; return true; } Q.at = now; return false; }
const rvpauseK = paused => (paused && rvpauseOn() ? RVPAUSE.duck : 1);
function rvpauseInstall(s) {
  if (!s || typeof window !== 'object' || !window || typeof window.addEventListener !== 'function' || typeof document !== 'object' || !document) return false;
  const robot = () => { try { return typeof navigator === 'object' && !!navigator && navigator.webdriver === true; } catch (e) { return false; } };
  const ask = () => {
    const over = (typeof campTuneIsOpen === 'function' && campTuneIsOpen(s)) || (typeof campKeysIsOpen === 'function' && campKeysIsOpen(s));
    const focused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
    if (rvpauseShould({ mode: s.mode, leaving: s.leaving, over, hidden: !!document.hidden, focused, robot: robot() }) && typeof s.showPause === 'function') { try { s.showPause(); s.rvAuto = true; } catch (e) { /* the battle goes on */ } }
  };
  const blur = () => setTimeout(ask, 0);   // (after the event: the document knows by then whether it still has the keyboard)
  window.addEventListener('blur', blur); document.addEventListener('visibilitychange', ask);
  if (s.events && typeof s.events.once === 'function') s.events.once('shutdown', () => { window.removeEventListener('blur', blur); document.removeEventListener('visibilitychange', ask); if (s.time) s.time.paused = false; if (typeof AUD === 'object' && AUD) AUD.pauseK = 1; });
  return true;
}
function rvpauseSync(s) {
  if (!s) return;
  const p = s.mode === 'pause' && rvpauseOn();
  if (s.rvPaused !== p) { s.rvPaused = p; if (s.time) s.time.paused = p; if (typeof AUD === 'object' && AUD) { AUD.pauseK = rvpauseK(p); if (typeof syncMaster === 'function') { try { syncMaster(); } catch (e) { /* sound is optional */ } } } }
  if (s.mode !== 'pause') { RVPAUSE.q.at = null; s.rvAsk = false; }
}
