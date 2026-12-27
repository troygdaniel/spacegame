// ---------- READ BACK THE RADIO (review A5; Troy said yes, 26 Dec 2026) ----------
// A radio line is on the screen for a few seconds and then it is gone; a line said in the middle of a fight was lost. The pause card lists the last RVLOG.max lines of the battle, the speaker and the line:
// the story's scenes (src/m1scene.js: who, text) and the radio's own lines (the Campaign scene's radioShow: a line that begins "Name: " gives the name, any other is the ship's).
// It only reads: the battle is the same with it on and off. Kept on the battle (C.rvlog), so a retry starts with an empty log.
// Switch: CAMP.flags.radiolog (on), the address ?radiolog=0, the N panel's row. Pure: no Phaser.
//   rvlogOn()                   the switch                       rvlogAdd(C, who, text)   a line was said (the same line twice in a row is one)
//   rvlogRows(C)                the last ten, oldest first: [{ who, text }]
const RVLOG = { max: 10, keep: 40, name: /^([A-Z][A-Za-z' ]{1,18}): (.+)$/ };
function rvlogOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.radiolog === true;
  try { if (on && typeof location === 'object' && location && /[?&]radiolog=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvlogAdd(C, who, text) {
  if (!C || typeof text !== 'string' || !text.trim()) return false;
  let w = String(who || ''), t = text.trim();
  if (!w) { const m = RVLOG.name.exec(t); if (m) { w = m[1]; t = m[2]; } }
  const L = C.rvlog || (C.rvlog = []), last = L[L.length - 1];
  if (last && last.who === w && last.text === t) return false;
  L.push({ who: w, text: t }); if (L.length > RVLOG.keep) L.splice(0, L.length - RVLOG.keep);
  return true;
}
const rvlogRows = C => (rvlogOn() && C && Array.isArray(C.rvlog) ? C.rvlog.slice(-RVLOG.max).map(l => ({ who: l.who || (typeof uiText === 'function' ? uiText('rv.log.ship') : ''), text: l.text })) : []);
