// ---------- REVIEW B3: BIGGER TEXT (Troy said yes, 26 Dec 2026) ----------
// The crew's status lines and the key strips were 7 to 9 px on a 1280 px window (the page HUD's font is 1.1 percent of the canvas's width, the crew tabs' 10 game px, and their small lines a share of that).
//   THE FLOOR    no text of the flight HUD is drawn under CAMP.rvb.textFloor px (11): src/rvbtext.css has one rule for every em font-size of the HUD's stylesheets, "the same, never under the floor", which
//                apply while the body has the class rvb-text (this file puts it on while the switch is on, and takes it off).
//   TEXT SIZE    a choice of Options (the Flight tab): Normal, Large, Larger (1, 1.15, 1.3), kept in this browser (localStorage RVBTEXT.store, as the key hints' choice is: not in the save). It multiplies
//                the font size of each root of the HUD (the page HUD, the crew tabs, the key strip, the start line, the batch's own bar and prompts), so every size inside is an em of it and A CARD GROWS
//                WITH ITS WORDS: nothing is cut. The N panel's row "Review: text size" is the same number for a tester (CAMP.rvb.textSize; over 1 it wins over the Options choice).
// What is NOT covered: words drawn on the canvas (the wing's tag under his ship, the CRUISER AUTO tag: 11 px already) and the menus' screens, which have their own sizes.
// PICTURE ONLY. Switch: CAMP.flags.rvbtext under the master (src/rvb.js): off, the factor is 1 and the class is taken off.
//   rvbTextChoice() / rvbTextSet(id)     the Options choice ('normal' | 'large' | 'larger')
//   rvbTextK()                           the factor now (1 with the switch off)
//   rvbTextRow()                         the Options row, or null with the switch off
//   rvbTextSync()                        the body's class and the floor's number (each frame of the flight; the Options screen calls it too)
const RVBTEXT = { store: 'longhaul.text.size', sizes: { normal: 1, large: 1.15, larger: 1.3 }, ids: ['normal', 'large', 'larger'], words: { normal: 'Normal', large: 'Large', larger: 'Larger' }, mem: null, cls: 'rvb-text', put: null };
function rvbTextChoice() {
  if (RVBTEXT.mem) return RVBTEXT.mem; let v = 'normal';
  try { const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(RVBTEXT.store) : null; if (raw && RVBTEXT.ids.indexOf(raw) >= 0) v = raw; } catch (e) { /* storage is optional */ }
  return (RVBTEXT.mem = v);
}
function rvbTextSet(id) { if (RVBTEXT.ids.indexOf(id) < 0) return rvbTextChoice(); RVBTEXT.mem = id; try { localStorage.setItem(RVBTEXT.store, id); } catch (e) { /* storage is optional */ } return id; }
function rvbTextK() {
  if (!(typeof rvbOn === 'function' && rvbOn('rvbtext'))) return 1;
  const n = typeof CAMP === 'object' && CAMP && CAMP.rvb ? +CAMP.rvb.textSize : 1; if (n > 1 && n <= 2) return n;
  return RVBTEXT.sizes[rvbTextChoice()] || 1;
}
function rvbTextRow() {
  if (!(typeof rvbOn === 'function' && rvbOn('rvbtext')) || typeof scrSP !== 'function') return null;
  const now = rvbTextChoice();
  return { label: rvbText('rvb.text.label', null, 'Text size'), items: RVBTEXT.ids.map(id => scrSP(rvbText('rvb.text.' + id, null, RVBTEXT.words[id]), { on: id === now, act: 'rvbtext', arg: id })) };
}
function rvbTextSync() {
  try {
    if (typeof document === 'undefined' || !document.body || !document.body.classList) return false;
    const on = typeof rvbOn === 'function' && rvbOn('rvbtext'), floor = on && typeof CAMP === 'object' && CAMP.rvb && +CAMP.rvb.textFloor > 0 ? +CAMP.rvb.textFloor : 0, key = on ? 'on' + floor : 'off';
    if (RVBTEXT.put === key) return on; RVBTEXT.put = key;
    if (on) document.body.classList.add(RVBTEXT.cls); else document.body.classList.remove(RVBTEXT.cls);
    if (document.body.style && typeof document.body.style.setProperty === 'function') { if (on && floor > 0) document.body.style.setProperty('--rvb-floor', floor + 'px'); else document.body.style.removeProperty('--rvb-floor'); }
    return on;
  } catch (e) { return false; }
}
if (typeof campJuicePart === 'function') campJuicePart({ id: 'rvbtext', flag: 'rvbtext', frame() { rvbTextSync(); }, idle() { rvbTextSync(); } });
