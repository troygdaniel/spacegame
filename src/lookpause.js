// ---------- THE PAUSE PAGE IN THE COMIC LOOK (look mock 26; Troy kept it, 28 Dec 2026) ----------
// The pause was a glass card over the dimmed flight. Now pausing FREEZES THE FLIGHT INTO A COMIC PANEL: the picture of the flight as it stood shrinks, in a third of a second, into a tilted
// panel with an ink line on a cream page of halftone dots, and the pause card's own pieces come in round it in the intro film's style:
//   PAUSED            the card's title, a yellow caption box at the top left, slammed in
//   THE GOAL          the card's goal row (its label, its meter, its count) in a speech bubble at the right, its tail toward the panel
//   THE KEYS          each key and its word (Esc Resume, Backspace Restart, H Keys, S Settings, K Ready room, T Title; "T again" when it asks) a caption tab, the first one yellow
//   THE REST          what else the card holds (Mission 1's deploying keys, the radio read back, the debug line) on one cream sheet under the panel
// THE CARD IS THE SAME CARD: src/scrcards.js scrPauseModel makes it and src/scrcardsdraw.js draws it; this file only tags its pieces (lookPauseRoles) and the stylesheet (src/lookpause.css)
// places and dresses them. Every key and word is the card's own; the keys are the scene's as ever (nothing here takes one).
// The frozen picture is one copy of the game's canvas, taken once as the pause begins (the frame after the dark veil is taken off it); the dots and the page are painted once. While the card is
// hidden (the H page or the tuning panel over it, Settings open) the comic page is hidden too and the veil is back.
// PICTURE ONLY: the scene's mode and its card are read, nothing of the battle. Switch: campFeatureOn('lookpause') (src/feat_lookpause.js), ?lookpause=0; off in the node harness.
// Off, or no page: the glass card as it was.
//   lookPauseBox(w, h)          PURE: where the frozen picture goes, for a canvas w by h on the page: { tx, ty, k, rot } (px to move its middle, its scale, its tilt in rad)
//   lookPauseRoles(kids)        PURE: the card's pieces by what they are: kids [{ title, keys }] -> ['title' | 'goal' | 'keys' | 'more', ...]
//   lookPauseActive(st)         PURE: st { on, mode, card, shown, covered } -> is the comic page up now
//   lookPauseSync(s)            every frame, after the card's own sync (src/campaignscene.js)
const LOOKPAUSE = {
  cls: 'lookpause',
  box: { k: 0.5714, cx: 0.3304, cy: 0.3929, rot: -0.025 },   // the mock's panel: 640 by 320 at (50, 60) of 1120 by 560, tilted
  dots: { w: 1120, h: 630, step: 15.75, col: 'rgba(10,10,14,0.4)' },   // the halftone over the frozen picture (9 px on the shrunken panel), stronger toward its foot
  page: { w: 1120, h: 630, step: 13, col: 'rgba(120,96,56,0.16)' }     // the cream page's own dots
};
function lookPauseBox(w, h) { const B = LOOKPAUSE.box; return { tx: Math.round((B.cx - 0.5) * w), ty: Math.round((B.cy - 0.5) * h), k: B.k, rot: B.rot }; }
function lookPauseRoles(kids) {
  const out = []; let keys = -1; (kids || []).forEach((c, i) => { if (keys < 0 && c && c.keys) keys = i; });
  (kids || []).forEach((c, i) => { out.push(c && c.title && i === 0 ? 'title' : i === keys ? 'keys' : keys >= 0 && i < keys ? 'goal' : 'more'); });
  return out;
}
const lookPauseActive = st => !!st && st.on === true && st.mode === 'pause' && st.card === 'pause' && st.shown === true && st.covered !== true;
function lookPauseBuild(doc) { // the page over the window, made once: the cream page, and the frozen picture with its dots
  const mk = (tag, cls, p) => { const e = doc.createElement(tag); e.className = cls; if (p) p.appendChild(e); return e; };
  const el = mk('div', 'lkp', null); el.setAttribute('aria-hidden', 'true'); el.style.display = 'none';
  const P = LOOKPAUSE.page, D = LOOKPAUSE.dots, page = lookComicCanvas(P.w, P.h), dots = lookComicCanvas(D.w, D.h); if (!page || !dots) return null;
  let x = page.getContext('2d'); x.fillStyle = LOOKCOMIC.page; x.fillRect(0, 0, P.w, P.h); lookComicDots(x, 0, 0, P.w, P.h, P.step, P.col, (u, v) => 0.3 + 0.5 * v);
  page.className = 'lkp-page'; el.appendChild(page);
  const shot = mk('div', 'lkp-shot', el), pic = mk('canvas', 'lkp-pic', shot);
  x = dots.getContext('2d'); lookComicDots(x, 0, 0, D.w, D.h, D.step, D.col, (u, v) => 0.3 + 0.6 * v); dots.className = 'lkp-dots'; shot.appendChild(dots);
  doc.body.appendChild(el);
  return { el, shot, pic };
}
function lookPauseTag(V, card) { // the card's pieces get their names, and the rest go on one sheet (the card is taken away whole by the scene's own hideCard)
  if (card.classList.contains('lkp-card')) return; // (the same card shown again after the H page was over it: it has its names)
  const doc = card.ownerDocument, kids = Array.prototype.slice.call(card.children), has = (e, sel) => !!(e.querySelector && e.querySelector(sel));
  const roles = lookPauseRoles(kids.map(e => ({ title: /(^| )sc-t1( |$)/.test(e.className || ''), keys: has(e, '.sc-k') })));
  let more = null;
  kids.forEach((e, i) => { const r = roles[i]; if (r === 'more') { if (!more) { more = doc.createElement('div'); more.className = 'lkp-more'; card.appendChild(more); } more.appendChild(e); } else e.classList.add('lkp-' + r); });
  card.classList.add('lkp-card'); if (V.again) card.classList.add('lkp-still'); // (the card made again while the page is up, "T again to leave": nothing slams in twice)
}
function lookPauseTalk(s) { // what a radio scene has on the screen over the flight: its card (the comic one, src/lookradio.js, or the band, the name, the words, the portrait), its marks, and its strip of keys shown while the game is held
  const S = s && s.m1s, A = S && S.av, V = S && S.lk; return !S ? [] : [S.pband, S.pl1, S.pl2, S.hint, S.band, S.name, S.txt, S.mark, A && A.img, A && A.role, A && A.g, V && V.pimg, V && V.bimg, V && V.g].filter(o => !!o && o.active !== false && o._cz === 1);
}
function lookPauseBare(s, V, bare) { // THE FROZEN PICTURE IS THE FLIGHT ALONE: for the one frame that is copied, the radio scene's things are kept off the cameras (not changed: the trick of src/lookradio.js), and given back when it is taken.
  if (bare) { if (!V.off) V.off = lookPauseTalk(s).map(o => { const was = o.cameraFilter; o.cameraFilter = -1; return { o, was }; }); return V.off.length; }   // (one not yet sorted onto a camera by src/camzoom.js is left in the picture)
  (V.off || []).forEach(h => { if (h.o && h.o.active !== false && h.o.cameraFilter === -1) h.o.cameraFilter = h.was; }); V.off = null; return 0;
}
function lookPauseVeil(s, show) { const r = s.card && s.card[0]; if (r && typeof r.setVisible === 'function' && r.active !== false) r.setVisible(!!show); }
function lookPauseHide(s) {
  const V = s && s.lookPause; if (!V || !V.up) return;
  lookPauseBare(s, V, false); V.up = false; V.card = null; V.again = false; if (V.O) { V.O.el.style.display = 'none'; V.O.el.classList.remove('on'); }
  lookComicClass(LOOKPAUSE.cls, false); lookPauseVeil(s, true);
}
function lookPauseSync(s) {
  if (!s || typeof lookComicClass !== 'function' || typeof document !== 'object' || !document || !document.body || typeof document.body.appendChild !== 'function') return false;
  const V = s.lookPause || (s.lookPause = { up: false, card: null, again: false, off: null, O: null, on: false, dead: false, ev: false }); if (V.dead) return false;
  try {
    const C = s.scrCard, el = C && C.el, shown = !!el && !!el.style && el.style.display !== 'none' && !!el.parentNode;
    if (s.mode === 'pause' && C && !V.up) V.on = typeof campFeatureOn === 'function' && campFeatureOn('lookpause'); // (the switch is asked as a pause begins)
    const act = lookPauseActive({ on: V.on, mode: s.mode, card: C ? C.id : '', shown, covered: s.scrCovered === true }) && !!s.game && !!s.game.canvas && typeof s.game.canvas.getBoundingClientRect === 'function';
    if (!act) { lookPauseHide(s); return false; }
    if (!V.ev && s.events && typeof s.events.on === 'function') { V.ev = true; s.events.on('pause', () => lookPauseHide(s)); s.events.on('sleep', () => lookPauseHide(s)); s.events.on('shutdown', () => lookPauseHide(s)); } // Settings opens over the pause: the scene sleeps and no frame runs, so the page goes at once
    if (V.up && V.card === el) return true;
    if (!V.O) { V.O = lookPauseBuild(document); if (!V.O) { V.dead = true; return false; } }
    const O = V.O, canvas = s.game.canvas, r = canvas.getBoundingClientRect(), B = lookPauseBox(r.width, r.height), first = !V.up;
    V.again = !first; lookPauseTag(V, el); V.card = el; V.up = true;
    lookComicClass(LOOKPAUSE.cls, true); lookPauseVeil(s, false);
    if (first) {
      const st = O.shot.style; st.left = Math.round(r.left) + 'px'; st.top = Math.round(r.top) + 'px'; st.width = Math.round(r.width) + 'px'; st.height = Math.round(r.height) + 'px';
      O.el.style.setProperty('--tx', B.tx + 'px'); O.el.style.setProperty('--ty', B.ty + 'px');
      O.pic.width = canvas.width; O.pic.height = canvas.height;
      lookPauseBare(s, V, true);
      const take = () => { // the flight as it stands, copied once (right after a frame is drawn, while the canvas still holds it); then the page comes up and the picture shrinks into its panel
        if (!V.up) return;
        try { O.pic.getContext('2d').drawImage(canvas, 0, 0, O.pic.width, O.pic.height); } catch (e) { lookPauseHide(s); V.dead = true; return; }
        lookPauseBare(s, V, false);
        O.el.style.display = ''; void O.el.offsetWidth; O.el.classList.add('on');
      };
      if (s.game.events && typeof s.game.events.once === 'function') s.game.events.once('postrender', take); else take();
    }
    return true;
  } catch (e) { // a mistake here must never take the pause card away
    V.dead = true; try { lookPauseHide(s); V.up = false; lookComicClass(LOOKPAUSE.cls, false); if (V.O) V.O.el.style.display = 'none'; console.error('lookpause: switched off: ' + (e && e.message)); } catch (e2) { /* no console */ }
    return false;
  }
}
