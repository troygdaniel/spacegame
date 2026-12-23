// ---------- FLIGHT SCHOOL: the title's door and its screen of three entries (Troy, 22 Dec 2026: Flight School is the home, on the title screen; "training becomes lab or virtual training") ----------
// While the switch is on (schoolOn, src/campschool.js: CAMP.flags.school, ?school=0) the opening title's TRAINING door reads FLIGHT SCHOOL, and it (or T) opens this screen over the title's picture:
//   FIRST FLIGHT   the quick tutorial: six steps, hands on (src/campschool.js)
//   SIM DECK       the Flight Lab under this name: the same battle, started the same way (src/camplab.js; ?lab=1 and its own keys are as they were)
//   KEY CHART      the Keys page, the one H opens (src/scrkeys.js)
// The three names and Flight School's own are WORKING NAMES, each ONE string of content/text/school.md (school.name, school.first.name, school.sim.name, school.keys.name).
// Keys: Left and Right (or Up and Down) move, Enter goes in, 1 2 3 go straight in, Esc is back to the doors; a click on an entry goes in. Finishing First Flight unlocks nothing: all three are always open.
// With the switch off nothing here is reached: the door is TRAINING and opens the lab, as before. The door is the opening title's (src/walkopening.js, CAMP.flags.opening), where the play page's title is.
//   schoolDoors()                the title's Training door follows the switch (openingTitleMount asks before the stage is reset); true when it is Flight School's
//   schoolMenuModel()            PURE: { title, sub, hint, items: [{ id, tag, name, sub, go }] }
//   schoolMenuOpen(s) schoolMenuClose(s) schoolMenuIsOpen(s)
//   schoolMenuKey(s, e)          a key while the screen is up: true (every key is the screen's)
//   schoolMenuPick(s, id)        an entry: 'first', 'sim' or 'keys'
//   schoolMenuFrame(s)           once a frame of the title: the screen follows the canvas and steps aside for the Keys page
//   schoolMenuReturn() schoolMenuResume(s)   Esc in First Flight comes back to this screen, not to the doors
const SCHOOLMENU = {
  door: 'training', doorWas: null, back: false,
  items: ['first', 'sim', 'keys'],
  keys: { prev: ['ArrowLeft', 'ArrowUp'], next: ['ArrowRight', 'ArrowDown'], go: ['Enter', 'NumpadEnter', 'Space'], back: ['Escape'], pick: ['Digit1', 'Digit2', 'Digit3'] }
};
function schoolDoors() {
  if (typeof OPENSTAGE !== 'object' || !OPENSTAGE || !Array.isArray(OPENSTAGE.DOORS)) return false;
  const D = OPENSTAGE.DOORS, i = D.findIndex(d => d.id === SCHOOLMENU.door), on = typeof schoolOn === 'function' && schoolOn(); if (i < 0) return false;
  if (on && !D[i].school) { SCHOOLMENU.doorWas = D[i]; D[i] = { id: SCHOOLMENU.door, name: 'school.name', sub: 'school.door.sub', upper: true, school: true }; }
  else if (!on && D[i].school && SCHOOLMENU.doorWas) { D[i] = SCHOOLMENU.doorWas; SCHOOLMENU.doorWas = null; }
  return on;
}
function schoolMenuModel() {
  const V = typeof campSchoolVars === 'function' ? campSchoolVars() : {}, T = (k, plain) => campSchoolText(k, V, plain);
  return { title: T('school.name', 'Flight School'), sub: T('school.sub', ''), hint: T('school.hint', ''), items: SCHOOLMENU.items.map(id => ({ id, tag: T('school.' + id + '.tag', ''), name: T('school.' + id + '.name', id), sub: T('school.' + id + '.sub', ''), go: T('school.' + id + '.go', '') })) };
}
const schoolMenuIsOpen = s => !!(s && s.schoolMenu && s.schoolMenu.open === true);
function schoolMenuPaint(s) {
  const U = s.schoolMenu; if (!U || !U.tiles) return;
  U.tiles.forEach((e, i) => { if (e.classList) e.classList.toggle('on', i === U.sel); });
}
function schoolMenuOpen(s) {
  if (!s || typeof schoolOn !== 'function' || !schoolOn()) return false;
  if (schoolMenuIsOpen(s)) return true;
  const U = s.schoolMenu = { open: true, sel: 0, box: null, tiles: null }, M = schoolMenuModel();
  const R = typeof scrHostMount === 'function' ? scrHostMount(s) : null; if (!R) return true; // no page (a test): the screen is its state
  const el = scrHostEl, box = U.box = el(R, 'div', 'fsm act'), panel = el(R, 'div', 'fsm-in', box);
  box.addEventListener('mousedown', ev => { if (ev.preventDefault) ev.preventDefault(); }); // the title's doors under the screen take no click
  el(R, 'div', 'sc-t1', panel).textContent = M.title; el(R, 'div', 'fsm-sub', panel).textContent = M.sub;
  const row = el(R, 'div', 'fsm-cards', panel); U.tiles = M.items.map((it, i) => {
    const t = scrHostTile(R, row, { id: it.id, onClick: id => schoolMenuPick(s, id) }); t.className += ' fsm-card';
    t.addEventListener('mouseenter', () => { U.sel = i; schoolMenuPaint(s); });
    el(R, 'div', 'sc-lab', t).textContent = it.tag; el(R, 'div', 'sc-t2', t).textContent = it.name; el(R, 'div', 'fsm-p', t).textContent = it.sub;
    const go = el(R, 'div', 'fsm-go', t); el(R, 'span', 'sc-k', go).textContent = String(i + 1); el(R, 'span', '', go).textContent = it.go;
    return t;
  });
  el(R, 'div', 'fsm-hint sc-lab', panel).textContent = M.hint;
  schoolMenuPaint(s); return true;
}
function schoolMenuClose(s) {
  const U = s && s.schoolMenu; if (!U) return false;
  if (U.box && U.box.parentNode) U.box.parentNode.removeChild(U.box);
  s.schoolMenu = null; const R = s.scrHost; if (R && R.root && !R.root.firstChild && typeof scrHostDrop === 'function') scrHostDrop(s);
  return true;
}
function schoolMenuPick(s, id) {
  if (!schoolMenuIsOpen(s) || s.leaving) return false;
  if (typeof beep === 'function') { try { beep(520, 0.12, 'triangle', 0.05, 300); } catch (e) { /* no sound */ } }
  if (id === 'first') { schoolMenuClose(s); return campSchoolStart(s); }
  if (id === 'sim') { schoolMenuClose(s); if (typeof campLabEnsure === 'function') campLabEnsure(); go(s, 'Campaign', { level: 'lab', techs: [], via: 'retry' }); return true; } // the Flight Lab, as the Training door started it
  if (id === 'keys') { if (typeof campKeysToggle === 'function') campKeysToggle(s); return true; } // the Keys page over the title; this screen is back when it closes
  return false;
}
function schoolMenuKey(s, e) {
  if (!schoolMenuIsOpen(s) || !e) return false;
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return true;
  const U = s.schoolMenu, K = SCHOOLMENU.keys, c = e.code, n = SCHOOLMENU.items.length, is = k => K[k].indexOf(c) >= 0;
  if (is('prev')) { U.sel = (U.sel + n - 1) % n; schoolMenuPaint(s); } else if (is('next')) { U.sel = (U.sel + 1) % n; schoolMenuPaint(s); }
  else if (is('go')) schoolMenuPick(s, SCHOOLMENU.items[U.sel]);
  else if (is('pick')) { U.sel = K.pick.indexOf(c); schoolMenuPaint(s); schoolMenuPick(s, SCHOOLMENU.items[U.sel]); }
  else if (is('back')) schoolMenuClose(s);
  else if (typeof campKeyIs === 'function' && campKeyIs('help', c)) schoolMenuPick(s, 'keys');
  return true;
}
function schoolMenuFrame(s) {
  const U = s && s.schoolMenu; if (!U || !U.box) return;
  const hide = typeof campKeysIsOpen === 'function' && campKeysIsOpen(s); if (hide !== U.hid) { U.hid = hide; U.box.style.display = hide ? 'none' : ''; }
  if (s.scrHost && s.game && s.game.canvas && typeof scrHostFit === 'function') scrHostFit(s.scrHost, s.game.canvas);
}
function schoolMenuReturn() { SCHOOLMENU.back = true; }
function schoolMenuResume(s) { if (!SCHOOLMENU.back) return false; SCHOOLMENU.back = false; return schoolMenuOpen(s); }
