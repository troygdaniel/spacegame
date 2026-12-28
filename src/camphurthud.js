// ---------- The words of getting hurt: the spare fighters, the hurt gun, the wait for a new fighter (Troy, 20 Dec 2026; the rules are src/camphurt.js) ----------
// One small line of the page HUD, centred just over his own bars at the foot of the screen (src/camphealth.js), so it is read where he reads his hull:
//   a small ship mark for each spare fighter left ("Spares 2" for a screen reader and the tests), always while he may be shot down;
//   "Guns slow: repair at the cruiser" under 60 percent of his hull, "Guns failing: repair at the cruiser" under 30;
//   "New fighter in 14 s" while his pod's pilot waits for one (the count runs down every second);
//   "No fighters left. You fly the cruiser." once the last one is gone, for the rest of the mission.
// A VIEW: it reads the sim and writes nothing to it. It is a child of the page HUD's root (src/camppagehud.js), so it has its type size, hides with it under a card and goes with it; with the page HUD off
// (?pagehud=0) the toasts of the pod say the same (src/campaignscene.js podShow). It is no panel (not ph-p): the edge pills do not step round it.
//   campHurtHudModel(C)      PURE: null (nothing to show), or { spares (-1: not counted), sparesText, gun: 0 | 1 | 2, gunText, wait (s, 0 none), waitText, none, noneText }
//   campHurtHudSync(s)       the scene calls it every frame after campPageHudSync: makes the line once, places it and writes only what changed
const CAMPHURTHUD = { gap: 10, marks: 6 }; // game px between the line and the top of his bars; the most ship marks drawn (more: the number alone)
function campHurtHudModel(C) {
  if (!C || !C.carrier || C.result || typeof campSparesLeft !== 'function') return null;
  const me = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null, gun = me ? campHurtStage(C, me) : 0, spares = campSparesLeft(C), none = campGrounded(C);
  const wait = !none && C.podBack && typeof campCockpitPodWait === 'function' ? campCockpitPodWait(C) : 0;
  if (spares < 0 && !gun && !wait && !none) return null;
  return { spares: none ? -1 : spares, sparesText: spares >= 0 && !none ? uiText('camp.hurt.spares', { n: spares }) : '', gun, gunText: gun ? uiText('camp.hurt.gun' + gun) : '', wait, waitText: wait ? uiText('camp.hurt.wait', { n: wait }) : '', none, noneText: none ? uiText('camp.hurt.none') : '' };
}
function campHurtHudSync(s) {
  const R = s && s.pageHud; if (!R || !R.root || typeof document === 'undefined' || typeof campPageHudEl !== 'function') return false;
  const C = s.camp, set = campPageHudSet, M = s.mode === 'play' && !s.mp ? campHurtHudModel(C) : null;
  if (!R.hurt) { const el = campPageHudEl(document, 'div', 'ph-hurt', R.root); R.hurt = { el, spares: campPageHudEl(document, 'span', 'ph-hurt-spares', el), gun: campPageHudEl(document, 'span', 'ph-hurt-gun', el), line: campPageHudEl(document, 'span', 'ph-hurt-line', el) }; }
  const H = R.hurt; set(H.el, 'display', M ? '' : 'none'); if (!M) return false;
  const canvas = s.game && s.game.canvas, r = canvas && typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null, Wd = typeof campPageW === 'function' ? campPageW() : 1280;
  const G = typeof campHealthGeom === 'function' ? campHealthGeom(typeof campHealthSize === 'function' ? campHealthSize() : 1, 'left') : { y: 620 }, soy = typeof fillOy === 'function' ? fillOy() : 0;
  let top = G.y + soy - CAMPHURTHUD.gap;
  if (r && r.width > 0 && typeof campTidySparesTop === 'function' && typeof campPageHudTalkRect === 'function') { const k = r.width / Wd; top = campTidySparesTop(top, (H.el.offsetHeight || 0) / k, Wd / 2, (H.el.offsetWidth || 0) / k, campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, soy), R.pillBoxes, R.last ? (R.last.edge ? 1 : 0) + (R.last.fedges ? R.last.fedges.length : 0) : 0, typeof fillOx === 'function' ? fillOx() : 0, soy); } // (clear of the speaker's box and of an edge pill while one stands on the line: src/camptidy.js)
  if (!(typeof rvbFixHurt === 'function' && rvbFixHurt(s, H, r, Wd)) && r && r.width > 0) set(H.el, 'top', Math.round(top * (r.width / Wd) * 10) / 10 + 'px'); // (review B8, src/rvbfix.js: with its switch on the line stands under the crew cards, with the CRUISER AUTO word, not in open space over the foot)
  set(H.spares, 'display', M.spares >= 0 ? '' : 'none');
  if (M.spares >= 0) { set(H.spares, 'text', M.spares <= CAMPHURTHUD.marks && M.spares > 0 ? uiText('camp.hurt.sparesword') + ' ' + '▲'.repeat(M.spares) : M.sparesText); set(H.spares, 'cls', 'ph-hurt-spares' + (M.spares === 0 ? ' last' : '')); }
  set(H.gun, 'display', M.gun ? '' : 'none'); if (M.gun) { set(H.gun, 'text', M.gunText); set(H.gun, 'cls', 'ph-hurt-gun' + (M.gun >= 2 ? ' bad' : '')); }
  const line = M.none ? M.noneText : M.waitText; set(H.line, 'display', line ? '' : 'none'); if (line) { set(H.line, 'text', line); set(H.line, 'cls', 'ph-hurt-line' + (M.none ? ' none' : '')); }
  return true;
}
