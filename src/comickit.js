// ---------- The comic page's pieces: a panel, a yellow caption box, a speech bubble, a star, the slam (look build, 28 Dec 2026) ----------
// The intro film is a comic (src/introfilm.js: old paper, black ink, yellow caption boxes, halftone dots). The screens that take its look (the mission won page: src/woncomic.js; the cut between two screens:
// src/cinecut.js) draw with these pieces, so a panel is the same panel everywhere. Plain 2D canvas calls on the context it is given; it reads no switch and keeps nothing.
//   comicSlam(q)                       PURE: the size of a thing q seconds after it lands: 0 before, 1.3 down to 1 over COMICKIT.slam s, then 1
//   comicEase(x)                       PURE: 0 to 1, fast then slow (a cubic)
//   comicFont(px, weight)              the comic's lettering, as a canvas font
//   comicWrapBy(text, max, measure)    PURE: the text as lines no wider than max, by the measure it is given (a word longer than a line keeps its own line)
//   comicWrap(ctx, text, max)          the same, measured in the context's font
//   comicDots(ctx, x, y, w, h, step, col, f)       halftone dots (the intro film's own, INTROART.dots, when it is there)
//   comicCapW(ctx, txt, size)          a caption box's width
//   comicCap(ctx, x, y, txt, size, rot, bg)        a caption box: its shadow, its fill (yellow unless bg says), its ink border, the words; answers its width
//   comicPanel(ctx, x, y, w, h, rot, k, fill)      a panel: shadow, paper edge, the picture fill(w, h) clipped to it, the ink border; k its size (comicSlam)
//   comicBubble(ctx, x, y, w, lines, k, px)        a speech bubble with its tail to the lower left; answers its height
//   comicStar(ctx, x, y, r, rot, full)             a five point star: gold, or an ink outline on paper when it was not earned
const COMICKIT = {
  ink: '#0d0d10', page: '#e8dfc6', paper: '#f4f1e4', capBg: '#ffe45c', capFg: '#111111',   // the intro film's own (INTROFILM.page, .ink, .cap.reel)
  face: '"Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive',
  slam: 0.18, over: 1.3                                                                    // s a thing takes to land, and how large it is when it arrives
};
function comicSlam(q) { const K = COMICKIT; if (!(q > 0)) return 0; if (q < K.slam) return K.over - (K.over - 1) * (q / K.slam); return 1; }
function comicEase(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - Math.pow(1 - x, 3); }
function comicFont(px, weight) { return 'italic ' + (weight || 800) + ' ' + px + 'px ' + COMICKIT.face; }
function comicWrapBy(text, max, measure) {
  const words = String(text == null ? '' : text).split(/\s+/).filter(Boolean), out = []; let line = '';
  words.forEach(w => { const t = line ? line + ' ' + w : w; if (line && measure(t) > max) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line); return out;
}
function comicWrap(ctx, text, max) { return comicWrapBy(text, max, s => ctx.measureText(s).width); }
function comicDots(ctx, x, y, w, h, step, col, f) {
  if (typeof INTROART === 'object' && INTROART && typeof INTROART.dots === 'function') { INTROART.dots(ctx, x, y, w, h, step, col, f); return; }
  ctx.fillStyle = col; ctx.beginPath(); let j = 0;
  for (let yy = y; yy < y + h; yy += step * 0.866, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w; xx += step) { const k = f ? f((xx - x) / w, (yy - y) / h) : 1; if (k > 0.05) { const r = step * 0.46 * Math.min(1, k); ctx.moveTo(xx + r, yy); ctx.arc(xx, yy, r, 0, 6.3); } }
  ctx.fill();
}
function comicCapW(ctx, txt, size) { ctx.font = comicFont(size, 800); return ctx.measureText(String(txt)).width + size * 1.2; }
function comicCap(ctx, x, y, txt, size, rot, bg) {
  const K = COMICKIT; if (!(size > 0.5)) return 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  const w = comicCapW(ctx, txt, size), h = size * 1.7;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(5, 5, w, h); ctx.fillStyle = bg || K.capBg; ctx.fillRect(0, 0, w, h); ctx.lineWidth = 3; ctx.strokeStyle = K.ink; ctx.strokeRect(0, 0, w, h);
  ctx.fillStyle = K.capFg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(String(txt), size * 0.6, h / 2 + 1);
  ctx.restore(); return w;
}
function comicPanel(ctx, x, y, w, h, rot, k, fill) {
  const K = COMICKIT; if (!(k > 0)) return false;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot || 0); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(8, 8, w, h); ctx.fillStyle = K.paper; ctx.fillRect(-6, -6, w + 12, h + 12);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); try { fill(w, h); } finally { ctx.restore(); }
  ctx.lineWidth = 5; ctx.strokeStyle = K.ink; ctx.strokeRect(0, 0, w, h);
  ctx.restore(); return true;
}
function comicBubble(ctx, x, y, w, lines, k, px) {
  const K = COMICKIT, lh = Math.round(px * 1.34), h = 26 + lines.length * lh; if (!(k > 0) || !lines.length) return 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = K.paper; ctx.strokeStyle = K.ink; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  const r = Math.min(22, h / 2); ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(w, 0, w, h, r); ctx.arcTo(w, h, 0, h, r); ctx.arcTo(0, h, 0, 0, r); ctx.arcTo(0, 0, w, 0, r); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, h - 8); ctx.lineTo(-30, h + 30); ctx.lineTo(44, h - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(20, h - 10, 22, 8);   // the tail, and the paper over the line where it joins
  ctx.fillStyle = '#16141a'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '600 ' + px + 'px ' + K.face;
  lines.forEach((l, i) => ctx.fillText(l, 18, 14 + px + i * lh));
  ctx.restore(); return h;
}
function comicStar(ctx, x, y, r, rot, full) {
  const K = COMICKIT; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath();
  for (let j = 0; j < 10; j++) { const q = j % 2 ? r * 0.44 : r, an = j / 10 * Math.PI * 2 - Math.PI / 2; ctx[j ? 'lineTo' : 'moveTo'](Math.cos(an) * q, Math.sin(an) * q); }
  ctx.closePath(); ctx.fillStyle = full ? K.capBg : 'rgba(244,241,228,0.12)'; ctx.fill(); ctx.strokeStyle = full ? K.ink : 'rgba(244,241,228,0.55)'; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
