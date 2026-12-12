// ---------- The win and the lost card arrive with a sting, and rise into place (card space-game-night-round4-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Before: when a mission ended the picture slowed for its beat (src/campmoments.js) and then the card was simply there, in silence: MISSION COMPLETE and the lost card came up the same way, with no sound of their own
// (the ship's voice says the score or the cause a moment later).
// Now the moment the card of a mission that just ended comes up, a sting plays: three rising bells for a win, a falling tone for a loss; and the card rises a few px into place as it fades in, in about a third of a second.
// THE SOUNDS ARE THE GAME'S OWN, AT THEIR OWN LEVELS: 'chime' (the win; the bells every good news of the game already uses) and 'shieldDown' (the loss), played through sfx() as anything else is. No level was set or
// changed here, and nobody has heard them in this place: Troy's ear decides (the row turns it off; the two names are CAMPJSTING.won and .lost).
// The picture and those two sounds only (src/campjuice.js): the sim's 'end' event is read (did it end, and how), and the scene's mode (is the card up); nothing is written to the sim. A card that is shown again without
// a mission ending (a level resumed at its won card, the pause card) has none. With reduced motion the card does not move (the sting stays).
// Switch: CAMP.flags.cardsting (the N panel, Systems), ?cardsting=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceStingFor(result, mode, was)   PURE: which sting plays now: 'won', 'lost' or '': the mission ended with `result`, the scene's mode is `mode` and was `was` the frame before
const CAMPJSTING = {
  won: 'chime', lost: 'shieldDown',          // the game's own sounds (src/audio.js), at their own levels
  modes: { won: ['debrief', 'won'], lost: ['lost'] }, // the scene's modes while the card of each result is up
  rise: { px: 14, ms: 320, ease: 'cubic-bezier(.2,.8,.2,1)' } // the card comes up this far as it fades in
};
function campJuiceStingFor(result, mode, was) {
  const M = CAMPJSTING.modes[result]; if (!M || M.indexOf(mode) < 0 || M.indexOf(was) >= 0) return '';
  return result;
}
function campJuiceStingAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]cardsting=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'cardsting', flag: 'cardsting',
  reset(s) { s.juice.sting = { result: '', mode: s.mode || '', done: false }; },
  event(s, e) { const Q = s.juice.sting; if (Q && e.type === 'end' && (e.result === 'won' || e.result === 'lost')) { Q.result = e.result; Q.done = false; } },
  frame(s) {
    const Q = s.juice.sting; if (!Q) return;
    const was = Q.mode, mode = s.mode || ''; Q.mode = mode;
    if (Q.done || !Q.result || mode === was) return;
    const k = campJuiceStingFor(Q.result, mode, was); if (!k || campJuiceStingAddrOff()) return;
    Q.done = true; // once a mission: the level's card after the debrief has none of its own
    if (typeof sfx === 'function') sfx(CAMPJSTING[k]);
    const el = s.scrCard && s.scrCard.el, R = CAMPJSTING.rise;
    if (el && typeof el.animate === 'function' && !campJuiceStill()) { try { el.animate([{ opacity: 0, translate: '0 ' + R.px + 'px' }, { opacity: 1, translate: '0 0' }], { duration: R.ms, easing: R.ease }); } catch (e) { /* an old browser: the card is simply there */ } }
  },
  idle(s) { const Q = s.juice && s.juice.sting; if (Q) Q.mode = s.mode || ''; }
});
