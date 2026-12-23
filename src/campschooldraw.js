// ---------- FLIGHT SCHOOL: FIRST FLIGHT, the picture and the scene's keys (Troy, 22 Dec 2026; the rules are src/campschool.js, the look src/school.css, the approved mock's) ----------
// Over the real flight, in the page HUD's own root (src/camppagehud.js: it follows the canvas, takes no click but a button's, and is hidden under the pause card and the Keys page):
//   THE STEP CARD  top centre: "First Flight · step n of 6" and the six dots, the step's name, Noor's one line in the speech colour, the checklist that ticks itself, and the three buttons
//                  (Esc: Flight School, Skip step, H: all keys).
//   THE KEY STRIP  bottom centre: ONLY this step's keys, each cap in its group's colour of the Keys page, with its word; a cap goes down while its key is held. It ends with a dim H "all keys".
//   "Good."        in the middle while a finished step waits for the next.
//   THE END CARD   "You're cleared to fly." with Fly it again (Enter) and Flight School (Esc).
//   IN SPACE       the ring of step one, the goal's marker, and "Practice drone" over each drone.
// WHAT IS HIDDEN while the lesson is on (the root has the class `school`; src/school.css): the goal panel (top centre, where the card is), the orders line and its row, the order sent pill, the first-minute key chips,
// the old small key strip, the Flight Lab's line of keys and its toolbar; the toasts move to just over the strip. The wing's radio chatter is not said (src/campaignscene.js asks C.school).
// THE KEYS PAGE (H) is the real one; while it is open over a lesson this step's keys are ringed on its drawn keyboard (campSchoolRingKeys: a class on the page's own keys, nothing of the page changes).
//   campSchoolSceneKey(s, e)    the scene's key first, in play: Esc is back to Flight School; on the end card Enter flies it again. True when it took the key
//   campSchoolStart(s)          First Flight begins (from the title's screen, or again)
//   campSchoolLeave(s)          back to the title with the Flight School screen open
//   campSchoolRingKeys(s)       the ring on the open Keys page; the number of keys ringed
const CAMPSCHOOLDRAW = { down: {}, ring: 0x7fe9ff, goal: 0x4fe0a6, drone: '#ff9fc4', every: 80, listen: false };
function campSchoolStart(s) { campSchoolEnsure(); go(s, 'Campaign', { level: CAMPSCHOOL.level, techs: [], via: 'retry' }); return true; }
function campSchoolLeave(s) { if (typeof schoolMenuReturn === 'function') schoolMenuReturn(); go(s, 'Title'); return true; }
function campSchoolSceneKey(s, e) {
  const C = s && s.camp, S = C && C.school; if (!S || s.mode !== 'play' || !e) return false;
  const c = e.code === 'NumpadEnter' ? 'Enter' : e.code;
  if (c === 'Escape') { campSchoolLeave(s); return true; }
  if (S.done && c === 'Enter') { campSchoolStart(s); return true; }
  return false;
}
function campSchoolRingKeys(s) {
  const V = s && s.ck && s.ck.open === true ? s.ck.map : null, C = s && s.camp, S = C && C.school; if (!V || !V.keyEls || !S || S.done || S.step < 0) return 0;
  if (V.schoolStep === S.step) return V.schoolN | 0;
  let n = 0; Object.keys(V.keyEls).forEach(c => { const e = V.keyEls[c]; if (e && e.classList) e.classList.remove('fs-ring'); });
  campSchoolKeys(S.step).forEach(k => k.codes.forEach(c => { const e = V.keyEls[c]; if (e && e.classList) { e.classList.add('fs-ring'); n++; } }));
  if (V.stage && typeof V.R === 'object' && typeof scrHostEl === 'function' && !V.schoolNote) { V.schoolNote = scrHostEl(V.R, 'div', 'fs-ringnote', V.stage); V.schoolNote.textContent = campSchoolText('school.keys.ring', null, ''); }
  V.schoolStep = S.step; V.schoolN = n; return n;
}
function campSchoolListen() { // which keys are down, for the strip's caps (the picture only; the flight reads its own keys)
  const D = CAMPSCHOOLDRAW; if (D.listen || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return; D.listen = true;
  window.addEventListener('keydown', e => { if (e && e.code) D.down[e.code] = true; }, true);
  window.addEventListener('keyup', e => { if (e && e.code) delete D.down[e.code]; }, true);
  window.addEventListener('blur', () => { D.down = {}; });
}
function campSchoolDom(s, V, R, doc) { // the pieces, made once for a root
  const mk = campPageHudEl, card = mk(doc, 'div', 'ph-p fs-card', R.root), hd = mk(doc, 'div', 'fs-hd', card);
  V.root = R.root; V.card = card; V.head = mk(doc, 'span', '', hd); V.dots = mk(doc, 'span', 'fs-dots', hd); V.name = mk(doc, 'div', 'fs-name', card);
  const say = mk(doc, 'div', 'fs-say', card); V.who = mk(doc, 'b', '', say); V.say = mk(doc, 'span', '', say); V.tasks = mk(doc, 'div', 'fs-tasks', card);
  const bar = mk(doc, 'div', 'fs-bar', card), btn = (fn) => { const b = mk(doc, 'span', 'fs-btn', bar); b.addEventListener('mousedown', ev => { if (ev.preventDefault) ev.preventDefault(); if (ev.stopPropagation) ev.stopPropagation(); }); b.addEventListener('click', ev => { if (ev.stopPropagation) ev.stopPropagation(); fn(); }); return b; };
  V.bBack = btn(() => campSchoolLeave(s)); V.bSkip = btn(() => { if (s.camp && s.mode === 'play') { campSchoolSkip(s.camp); V.at = -1e9; } }); V.bKeys = btn(() => { if (s.mode === 'play' && typeof s.openKeys === 'function') s.openKeys(); });
  V.strip = mk(doc, 'div', 'ph-p fs-strip', R.root); V.good = mk(doc, 'div', 'fs-good', R.root);
  V.end = mk(doc, 'div', 'ph-p fs-end', R.root); V.endT = mk(doc, 'div', 'fs-endt', V.end); V.endS = mk(doc, 'div', 'fs-ends', V.end); const eb = mk(doc, 'div', 'fs-bar', V.end);
  const ebtn = fn => { const b = mk(doc, 'span', 'fs-btn', eb); b.addEventListener('click', ev => { if (ev.stopPropagation) ev.stopPropagation(); fn(); }); return b; };
  V.eAgain = ebtn(() => campSchoolStart(s)); V.eAgain.className += ' go'; V.eBack = ebtn(() => campSchoolLeave(s));
  V.sig = ''; V.caps = [];
}
function campSchoolHide(s) {
  const V = s && s.juice && s.juice.school; if (!V) return;
  if (V.root && V.shown) { V.shown = false; ['card', 'strip', 'good', 'end'].forEach(k => { if (V[k]) campPageHudSet(V[k], 'display', 'none'); }); if (V.root.classList) { V.root.classList.remove('school'); V.root.classList.remove('school-solo'); } }
  (V.labels || []).forEach(t => t.setVisible(false));
}
const campSchoolEsc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'school', flag: 'school',
  reset(s) { s.juice.school = { root: null, shown: false, at: -1e9, sig: '', labels: [], caps: [] }; campSchoolListen(); },
  idle(s) { campSchoolHide(s); },
  frame(s, dt, me, g) {
    const C = s.camp, R = s.pageHud, V = s.juice.school; if (!V) return;
    if (!C || !C.school) { campSchoolHide(s); return; }
    if (s.ck && s.ck.open === true) campSchoolRingKeys(s);
    const M = campSchoolModel(C), z = campJuiceUnit(s), t = (s.time && s.time.now) || 0;
    // in space: the ring, the goal, the drones' names
    if (g && M && !M.done && s.mode === 'play') {
      const pulse = 0.55 + 0.25 * Math.sin(t / 260);
      if (M.ring) { g.lineStyle(3 * z, CAMPSCHOOLDRAW.ring, pulse); g.strokeCircle(M.ring.x, M.ring.y, M.ring.r); g.lineStyle(1 * z, CAMPSCHOOLDRAW.ring, 0.3); g.strokeCircle(M.ring.x, M.ring.y, M.ring.r * 0.8); }
      if (M.goal) { const r = 46; g.lineStyle(2.5 * z, CAMPSCHOOLDRAW.goal, pulse); g.strokeCircle(M.goal.x, M.goal.y, r); g.lineBetween(M.goal.x - r * 1.5, M.goal.y, M.goal.x - r * 0.5, M.goal.y); g.lineBetween(M.goal.x + r * 0.5, M.goal.y, M.goal.x + r * 1.5, M.goal.y); g.lineBetween(M.goal.x, M.goal.y - r * 1.5, M.goal.x, M.goal.y - r * 0.5); g.lineBetween(M.goal.x, M.goal.y + r * 0.5, M.goal.x, M.goal.y + r * 1.5); }
    }
    const marks = []; if (M && !M.done && s.mode === 'play') { if (M.ring) marks.push({ x: M.ring.x, y: M.ring.y - M.ring.r - 22 * z, t: M.ring.word, c: '#7fe9ff' }); if (M.goal) marks.push({ x: M.goal.x, y: M.goal.y - 92 * z, t: M.goal.word.toUpperCase(), c: '#4fe0a6' }); campSchoolDrones(C).forEach(u => marks.push({ x: u.x, y: u.y - (u.r + 26) * z, t: (u.cname || '').toUpperCase(), c: CAMPSCHOOLDRAW.drone })); }
    while (V.labels.length < marks.length && s.add && typeof s.add.text === 'function') V.labels.push(s.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '13px', color: '#ffffff' }).setOrigin(0.5).setDepth(CAMPJUICE.depth));
    V.labels.forEach((tx, i) => { const m = marks[i]; tx.setVisible(!!m); if (m) { tx.setText(m.t); tx.setColor(m.c); tx.setPosition(m.x, m.y); tx.setScale(z); } });
    // on the page
    const doc = typeof document !== 'undefined' ? document : null, ok = !!doc && !!M && !!R && !!R.root && s.mode === 'play' && !s.leaving && typeof campPageHudEl === 'function' && typeof campPageHudSet === 'function';
    if (!ok) { if (V.shown) { V.shown = false; ['card', 'strip', 'good', 'end'].forEach(k => { if (V[k]) campPageHudSet(V[k], 'display', 'none'); }); } return; }
    if (!V.card || V.root !== R.root) campSchoolDom(s, V, R, doc);
    if (R.root.classList && !R.root.classList.contains('school')) R.root.classList.add('school');
    if (R.root.classList) { const solo = !(C.school && C.school.wing); if (R.root.classList.contains('school-solo') !== solo) R.root.classList.toggle('school-solo', solo); } // until the wing's own step the pilots' tabs and "Orders go to" are not shown (src/school.css)
    // the caps that are down (every frame: it is a class on a few spans)
    V.caps.forEach(c => { const on = c.codes.some(x => CAMPSCHOOLDRAW.down[x]); if (on !== c.on) { c.on = on; if (c.el.classList) c.el.classList.toggle('down', on); } });
    if (V.shown && t - V.at < CAMPSCHOOLDRAW.every && t >= V.at) return; V.at = t; V.shown = true;
    const set = campPageHudSet, esc = campSchoolEsc, show = (el, on) => set(el, 'display', on ? '' : 'none');
    show(V.card, !M.done && !M.wait); show(V.strip, !M.done && !M.wait); show(V.good, !!M.good); show(V.end, !!M.done);
    if (M.done) { set(V.endT, 'text', M.end.title); set(V.endS, 'text', M.end.sub); const sg = 'end|' + M.end.again; if (V.sig !== sg) { V.sig = sg; V.eAgain.innerHTML = '<i class="ph-k">' + esc(M.end.againKey) + '</i>' + esc(M.end.again); V.eBack.innerHTML = '<i class="ph-k">' + esc(M.end.backKey) + '</i>' + esc(M.end.back); } return; }
    if (M.wait) return;
    set(V.good, 'text', M.goodWord);
    const sg = [M.step, M.tasks.map(x => (x.ok ? 1 : 0)).join(''), M.keys.map(k => k.k).join()].join('|'); if (sg === V.sig) return; V.sig = sg;
    V.head.textContent = M.head; V.dots.innerHTML = M.dots.map(d => '<i class="' + d + '"></i>').join(''); V.name.textContent = M.name; V.who.textContent = M.who; V.say.textContent = M.say;
    V.tasks.innerHTML = M.tasks.map(x => '<div class="fs-task' + (x.ok ? ' ok' : '') + '"><i>' + (x.ok ? '✓' : '') + '</i>' + esc(x.t) + '</div>').join('');
    V.bBack.innerHTML = '<i class="ph-k">' + esc(M.bar.esc) + '</i>' + esc(M.bar.back); V.bSkip.textContent = M.bar.skip; V.bKeys.innerHTML = '<i class="ph-k">' + esc(M.bar.help) + '</i>' + esc(M.bar.keys);
    V.strip.innerHTML = M.keys.map((k, i) => '<span class="fs-kp"><i class="fs-key t-' + esc(k.tone || 'blue') + '" data-i="' + i + '">' + esc(k.k) + '</i>' + esc(k.t) + '</span>').join('') + (M.bar.help ? '<span class="fs-sep"></span><span class="fs-kp more"><i class="fs-key dim">' + esc(M.bar.help) + '</i>' + esc(M.bar.keys) + '</span>' : '');
    V.caps = []; if (V.strip.querySelectorAll) V.strip.querySelectorAll('.fs-key[data-i]').forEach(el => { const k = M.keys[+el.getAttribute('data-i')]; if (k) V.caps.push({ el, codes: k.codes, on: false }); });
  }
});
