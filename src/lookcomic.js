// ---------- THE COMIC LOOK'S KIT: the intro film's style for things drawn over the flight (look mocks 4, 20 and 26; Troy kept them, 28 Dec 2026) ----------
// The intro film (src/introfilm.js) is a comic: ink lines, cream paper, yellow caption boxes, halftone dots, a hand-lettered face. The radio panel (src/lookradio.js), the alerts and pointers
// (src/lookalerts.js) and the pause page (src/lookpause.js) are drawn in that style; this file is what the three share, so each of them keeps to its own job. It draws nothing by itself and has no switch.
// Everything painted here is painted ONCE on a small canvas and kept (a face, a burst, a sheet of dots): nothing is painted per frame, no filter, no blend mode but source-over.
//   LOOKCOMIC                                   the colours, the typeface and the slam's numbers (the film's own: INTROART.ink, INTROFILM.cap)
//   lookComicFont(px, weight, italic)           the CSS font of the comic's lettering
//   lookComicSlam(q)                            PURE: the scale of a thing that slams in, q seconds after it began: 1.3 down to 1 in LOOKCOMIC.slam s, 0 before it began
//   lookComicWrap(text, w, measure)             PURE: the text in rows no wider than w, by the caller's measure(str) -> px
//   lookComicCanvas(w, h)                       a canvas of the page, or null where there is no page (Node)
//   lookComicRR(ctx, x, y, w, h, r)             a round rectangle's path
//   lookComicDots(ctx, x, y, w, h, step, col, f)   the film's halftone: dots on a hex grid, each as big as f(u, v) says (0 to 1)
//   lookComicCap(ctx, x, y, txt, size, rot, bg) a caption box (a shadow, the box, an ink line, italic letters); gives its width
//   lookComicFace(id)                           a crew member's portrait (src/crewlook.js) on its own canvas, painted once; null for a voice with no face
//   lookComicBurst(w, h, col)                   a comic burst (a spiky oval, an ink line) on its own canvas, painted once
//   lookComicClass(cls, on)                     the class on <html> while a look is on (its stylesheet reads nothing else); written only when it changes
const LOOKCOMIC = {
  ink: '#0d0d10', paper: '#f4f1e4', page: '#e8dfc6', cap: '#ffe45c', pink: '#ff6fa8', text: '#16141a', red: '#b0402a',
  fam: '"Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive',
  slam: 0.18, slamK: 1.3,
  faces: {}, bursts: {}, cls: {}
};
const lookComicFont = (px, weight, italic) => (italic ? 'italic ' : '') + (weight || 700) + ' ' + px + 'px ' + LOOKCOMIC.fam;
const lookComicSlam = q => !(q > 0) ? 0 : q < LOOKCOMIC.slam ? LOOKCOMIC.slamK - (LOOKCOMIC.slamK - 1) * (q / LOOKCOMIC.slam) : 1;
function lookComicWrap(text, w, measure) {
  const out = []; let line = '';
  String(text == null ? '' : text).split(' ').forEach(wd => { const t = line ? line + ' ' + wd : wd; if (line && measure(t) > w) { out.push(line); line = wd; } else line = t; });
  if (line) out.push(line);
  return out;
}
function lookComicCanvas(w, h) {
  if (typeof document !== 'object' || !document || typeof document.createElement !== 'function') return null;
  try { const c = document.createElement('canvas'); if (!c || typeof c.getContext !== 'function') return null; c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h || w)); return c.getContext('2d') ? c : null; } catch (e) { return null; }
}
function lookComicRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function lookComicDots(ctx, x, y, w, h, step, col, f) {
  ctx.fillStyle = col; ctx.beginPath(); let j = 0;
  for (let yy = y; yy < y + h; yy += step * 0.866, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w; xx += step) { const k = f ? f((xx - x) / w, (yy - y) / h) : 1; if (k > 0.05) { const r = step * 0.46 * Math.min(1, k); ctx.moveTo(xx + r, yy); ctx.arc(xx, yy, r, 0, 6.3); } }
  ctx.fill();
}
function lookComicCap(ctx, x, y, txt, size, rot, bg) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.font = lookComicFont(size, 800, true);
  const w = ctx.measureText(txt).width + size * 1.2, h = size * 1.7;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(5, 5, w, h); ctx.fillStyle = bg || LOOKCOMIC.cap; ctx.fillRect(0, 0, w, h); ctx.lineWidth = 3; ctx.strokeStyle = LOOKCOMIC.ink; ctx.strokeRect(0, 0, w, h);
  ctx.fillStyle = '#111'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, size * 0.6, h / 2 + 1); ctx.restore();
  return w;
}
function lookComicFace(id) {
  const F = LOOKCOMIC.faces; if (F[id] !== undefined) return F[id];
  let c = null;
  try {
    const st = typeof crewLookStyle === 'function' ? crewLookStyle() : null, p = typeof CREWLOOK === 'object' && CREWLOOK && CREWLOOK.BYID ? CREWLOOK.BYID[id] : null;
    if (st && p) { c = lookComicCanvas(CREWLOOK.W, CREWLOOK.H); if (c) { const x = c.getContext('2d'); x.fillStyle = st.toon ? (st.id === 'toon2' ? '#f2b632' : '#2f8fe0') : '#1c2a40'; x.fillRect(0, 0, c.width, c.height); CREWLOOK.portrait(x, st, p, 0, 0, 1); } }
  } catch (e) { c = null; }
  return (F[id] = c);
}
function lookComicBurst(w, h, col) {
  const key = w + 'x' + h + col, B = LOOKCOMIC.bursts; if (B[key] !== undefined) return B[key];
  const c = lookComicCanvas(w, h); if (!c) return (B[key] = null);
  const x = c.getContext('2d'), rx = (w / 2 - 3) / 78, ry = (h / 2 - 3) / 78; x.translate(w / 2, h / 2); x.beginPath();
  for (let j = 0; j < 22; j++) { const r = j % 2 ? 46 : 70 + 8 * Math.sin(j * 1.7), an = j / 22 * Math.PI * 2; x[j ? 'lineTo' : 'moveTo'](Math.cos(an) * r * rx, Math.sin(an) * r * ry); }
  x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 3; x.lineJoin = 'round'; x.strokeStyle = LOOKCOMIC.ink; x.stroke();
  return (B[key] = c);
}
function lookComicClass(cls, on) {
  const M = LOOKCOMIC.cls; on = !!on; if (M[cls] === on) return on;
  if (typeof document !== 'object' || !document || typeof document.documentElement !== 'object' || !document.documentElement || !document.documentElement.classList) return on;
  try { if (on) document.documentElement.classList.add(cls); else document.documentElement.classList.remove(cls); M[cls] = on; } catch (e) { /* no page */ }
  return on;
}
