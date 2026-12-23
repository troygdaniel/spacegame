// ---------- THE KEYS PAGE AS A SHOW AND TELL, the page half: the keyboard, the lines, the card and the demo on a scene (Troy, 22 Dec 2026; the model is src/scrkeysmap.js) ----------
// One stage of 1560 by 950 px of its own, scaled to fit the screens' host (src/scrhost.js: the root over the canvas), so the page is the approved mock's layout A at every window size:
// the head (Keys, "Game paused", the three groups, H Close), the drawn keyboard (src/scrkeyboard.js SCRKB: the same table the page of three columns draws) with every key of an item lit in
// its group's colour, the words of each item around it and a line from the key to its words that runs out through the gaps between the keys, and under it the card and the demo's canvas.
// A click on a key or its words, or the key itself, takes that item in hand: it and its line stay bright and the rest dims, the card says its sentence and the keys it works with (a click on
// one of those goes there), and the demo (src/scrkeysdemo.js) plays it. A click on a group's name lights the group. Esc or a click on empty space lets go; Esc with nothing in hand, or H,
// closes the page (the scene's own keys). NOTHING HERE DOES ANYTHING IN THE GAME: no key is passed on and the battle under the veil waits (the scene's pause, src/campaignscene.js openKeys).
// The page takes no focus; its clock is the browser's frame, not the game's, so the demo moves while the game stands still.
//   scrKeysMapGeo()                  PURE: where the keys are: { keys: { code: { x, y, w, h, cx, cy, r, cap } }, w, h, U } in the keyboard's own px
//   scrKeysMapAnchor(G, it)          PURE: where an item's words are pinned, [x, y] in the keyboard's px
//   scrKeysMapWire(G, it)            PURE: an item's line: { d (an SVG path), dots: [[x, y]] }
//   scrKeysMapOpen(s)                the page on a scene: false when it is not this page's to draw (the switch, no host, an item with no place): the caller draws the page of three columns
//   scrKeysMapKey(s, code, e)        a key while it is open: true when the page took it (false: H, or Esc with nothing in hand: the scene closes the page)
//   scrKeysMapClose(s)               its clock and its listeners go (the element goes with the host: scrKeysClose)
const SCRKEYSMAPDRAW = { W: 1560, H: 950, U: 60, gap: 10, xs: 12, kb: [285, 200], card: [300, 640, 460, 298], demo: [780, 640, 480, 298], margin: 22, top: -68, bot: 46, side: 36, veil: 0.62 };
function scrKeysMapGeo() {
  const K = SCRKEYSMAPDRAW, U = K.U, keys = {}, B = typeof SCRKB === 'object' && SCRKB ? SCRKB : { rows: [], arrows: [] };
  B.rows.forEach((row, r) => { let x = 0; row.forEach(k => { const y = r * U + (r === 4 ? K.xs : 0); keys[k[0]] = { code: k[0], cap: k[1], x: x * U + 5, y: y + 5, w: k[2] * U - K.gap, h: U - K.gap, r }; x += k[2]; }); }); // (the space row stands a little lower: the street above it has room for two lines)
  const ax = 15 * U + 30; B.arrows.forEach((row, i) => row.forEach((k, j) => { if (k[0]) keys[k[0]] = { code: k[0], cap: k[1], x: ax + j * U + 5, y: (3 + i) * U + (i ? K.xs : 0) + 5, w: U - K.gap, h: U - K.gap, r: 3 + i, arrow: 1 }; }));
  Object.keys(keys).forEach(c => { const k = keys[c]; k.cx = k.x + k.w / 2; k.cy = k.y + k.h / 2; });
  return { keys, w: 15 * U + 30 + 3 * U, h: 5 * U + K.xs, U };
}
function scrKeysMapAnchor(G, it) {
  const K = SCRKEYSMAPDRAW, P = it.place || {}, k0 = G.keys[it.codes[0]], lx = P.over && k0 ? k0.cx : P.lx || 0;
  return P.side === 'top' ? [lx, K.top] : P.side === 'bot' ? [lx, G.h + K.bot] : P.side === 'left' ? [-K.side, P.ly || 0] : [15 * G.U + K.side, P.ly || 0];
}
// a line leaves its key through the gaps between the keys (the "streets"), never under a key, and the words keep the order of their keys along a side, so no two lines cross
function scrKeysMapWire(G, it) {
  const U = G.U, P = it.place || {}, ks = it.codes.map(c => G.keys[c]).filter(Boolean), p = [], dots = []; if (!ks.length) return { d: '', dots };
  const lx = scrKeysMapAnchor(G, it)[0];
  if (P.side === 'top') {
    const x0 = Math.min.apply(null, ks.map(k => k.cx)), x1 = Math.max.apply(null, ks.map(k => k.cx)), mx = (x0 + x1) / 2;
    ks.forEach(k => { p.push('M' + k.cx + ',' + k.y + 'V-10'); dots.push([k.cx, k.y]); });
    if (ks.length > 1) p.push('M' + x0 + ',-10H' + x1);
    p.push('M' + mx + ',-10V-16L' + lx + ',-58V-65');
  } else if (P.side === 'left' || P.side === 'right') {
    const k = ks[0], dir = P.side === 'left' ? -1 : 1, edge = P.side === 'left' ? 0 : 15 * U, st = P.street ? P.street * U : 0; let ey;
    if (st) { const from = st < k.cy ? k.y : k.y + k.h; p.push('M' + k.cx + ',' + from + 'V' + st + 'H' + (edge + dir * 12)); dots.push([k.cx, from]); ey = st; }
    else { const fx = dir < 0 ? k.x : k.x + k.w; p.push('M' + fx + ',' + k.cy + 'H' + (edge + dir * 12)); dots.push([fx, k.cy]); ey = k.cy; }
    p.push('M' + (edge + dir * 12) + ',' + ey + 'L' + (edge + dir * 24) + ',' + (P.ly || 0) + 'H' + (edge + dir * 31));
  } else {
    const by = G.h + 8, k = ks[0], up = G.keys.ArrowUp, dn = G.keys.ArrowDown, lf = G.keys.ArrowLeft, rt = G.keys.ArrowRight; let ex;
    if (P.lane) { ex = P.lane[1] * U; p.push('M' + k.cx + ',' + (k.y + k.h) + 'V' + (4 * U + P.lane[0]) + 'H' + ex + 'V' + by); dots.push([k.cx, k.y + k.h]); }
    else if (P.ex) { ex = P.ex * U; p.push('M' + ex + ',' + (k.y + k.h) + 'V' + by); dots.push([ex, k.y + k.h]); }
    else if (ks.length === 4 && up && dn && lf && rt && ks.every(q => q.arrow)) { ex = dn.cx; p.push('M' + up.cx + ',' + (up.y + up.h) + 'V' + dn.y, 'M' + (lf.x + lf.w) + ',' + lf.cy + 'H' + dn.x, 'M' + (dn.x + dn.w) + ',' + dn.cy + 'H' + rt.x, 'M' + ex + ',' + (dn.y + dn.h) + 'V' + by); dots.push([ex, dn.y + dn.h]); } // the four arrows: joined, one line down
    else { ex = k.cx; p.push('M' + ex + ',' + (k.y + k.h) + 'V' + by); dots.push([ex, k.y + k.h]); }
    p.push('M' + ex + ',' + by + 'L' + lx + ',' + (G.h + 36) + 'V' + (G.h + 43));
  }
  return { d: p.join(''), dots };
}
const scrKeysMapEsc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const scrKeysMapChip = (k, tone, cls) => '<span class="km-chip t-' + scrKeysMapEsc(tone) + (cls ? ' ' + cls : '') + '">' + scrKeysMapEsc(k) + '</span>';
function scrKeysMapOpen(s) {
  if (typeof scrKeysMapOn !== 'function' || !scrKeysMapOn() || !s || !s.add || typeof scrHostMount !== 'function' || typeof document === 'undefined') return false;
  const M = scrKeysMapModel(); if (!M.ok) return false;
  const R = scrHostMount(s); if (!R) return false;
  const K = SCRKEYSMAPDRAW, G = scrKeysMapGeo(), el = scrHostEl, esc = scrKeysMapEsc, by = {}; M.items.forEach(it => { by[it.id] = it; });
  const box = el(R, 'div', 'sc-abs km'), stage = el(R, 'div', 'km-stage', box); el(R, 'div', 'km-panel', stage);
  const head = el(R, 'div', 'km-head', stage); el(R, 'h1', '', head).textContent = M.title;
  const paused = s.mode === 'pause' || s.keysPaused === true; el(R, 'div', 'km-paused', head).textContent = paused ? M.paused : ''; // only where a game is waiting under the page (not on the title)
  const ck = el(R, 'div', 'km-ckey', head);
  ck.innerHTML = M.groups.map(g => '<span class="km-gp t-' + esc(g.tone) + '" data-g="' + esc(g.id) + '"><span class="km-dot"></span>' + esc(g.title) + '</span>' + (g.note ? '<span class="km-gnote">' + esc(g.note) + '</span>' : '')).join('') + (M.pair ? '<span class="km-gnote pair">' + esc(M.pair) + '</span>' : '');
  const cl = el(R, 'div', 'km-close', head); cl.innerHTML = (M.close ? scrKeysMapChip(M.close.k, 'key') : '') + esc(M.closeWord);
  // the keyboard
  const kb = el(R, 'div', 'km-kb', stage), keyEls = {};
  Object.keys(G.keys).forEach(code => { const k = G.keys[code], id = M.byCode[code] || '', it = id ? by[id] : null, e = el(R, 'div', 'km-key' + (k.cap.length > 1 ? ' sm' : '') + (it ? ' lit t-' + it.tone : ''), kb);
    e.textContent = k.cap; e.setAttribute('data-code', code); if (it) e.setAttribute('data-id', id); const st = e.style; st.left = K.kb[0] + k.x + 'px'; st.top = K.kb[1] + k.y + 'px'; st.width = k.w + 'px'; st.height = k.h + 'px'; keyEls[code] = e; });
  const wires = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wires.setAttribute('class', 'km-wires'); wires.setAttribute('width', K.W); wires.setAttribute('height', K.H); stage.appendChild(wires);
  const labs = el(R, 'div', 'km-labs', stage), labEls = {};
  M.items.forEach(it => { const P = it.place, a = scrKeysMapAnchor(G, it), e = el(R, 'div', 'km-lab ' + P.side + (P.over ? ' nar' : ''), labs), c = scrKeysMapChip(it.k, it.tone), t = '<span>' + esc(it.t) + '</span>';
    e.setAttribute('data-id', it.id); e.innerHTML = P.side === 'top' || P.side === 'left' ? t + c : c + t; e.style.left = K.kb[0] + a[0] + 'px'; e.style.top = K.kb[1] + a[1] + 'px'; labEls[it.id] = e; });
  const card = el(R, 'div', 'km-card', stage), demoBox = el(R, 'div', 'km-demo', stage), cv = el(R, 'canvas', '', demoBox), tag = el(R, 'div', 'km-tag', demoBox); tag.textContent = uiText('scr.keys.demo.tag');
  [[card, K.card], [demoBox, K.demo]].forEach(([e, b]) => { e.style.left = b[0] + 'px'; e.style.top = b[1] + 'px'; e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px'; });
  const names = { cru: typeof campNumName === 'function' ? campNumName(null, 'cruiser') : 'Cruiser' }; ['hale', 'pim', 'noor'].forEach(w => { const it = M.items.find(x => x.who === w); names[w] = it ? it.t : (typeof campNumName === 'function' ? campNumName(null, w) : w); });
  const demo = typeof scrKeysDemoNew === 'function' ? scrKeysDemoNew({ cap: code => (G.keys[code] ? G.keys[code].cap : ''), role: id => (typeof scrKeysCap === 'function' ? scrKeysCap(id) : ''), item: id => by[id] || null, word: (k, v) => uiText('scr.keys.d.' + k, v), names }) : null;
  const V = { M, R, G, box, stage, keyEls, labEls, wires, card, cv, ctx: cv.getContext ? cv.getContext('2d') : null, demo, by, sel: '', selG: '', hov: '', scale: 0, last: 0, raf: 0, off: [] };
  const on = (t, ev, fn) => { t.addEventListener(ev, fn); V.off.push(() => { try { t.removeEventListener(ev, fn); } catch (e) { /* gone */ } }); };
  on(stage, 'click', e => { const t = e.target, a = t.closest ? t.closest('[data-id]') : null; if (a) { scrKeysMapSelect(V, a.getAttribute('data-id')); return; } const g = t.closest ? t.closest('[data-g]') : null; if (g) { scrKeysMapGroup(V, g.getAttribute('data-g')); return; } if (t.closest && (t.closest('.km-card') || t.closest('.km-demo'))) return; scrKeysMapClear(V); });
  on(stage, 'mousedown', e => { if (e.preventDefault) e.preventDefault(); }); // a press never selects text or takes focus
  on(stage, 'mouseover', e => { const a = e.target.closest ? e.target.closest('.km-key[data-id],.km-lab') : null, id = a ? a.getAttribute('data-id') : ''; if (id !== V.hov) { V.hov = id; scrKeysMapPaint(V); } });
  if (typeof window !== 'undefined') on(window, 'keydown', e => { if (e && e.code === 'Tab' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) { if (e.preventDefault) e.preventDefault(); const id = scrKeysMapByCode(M, 'Tab'); if (id) scrKeysMapSelect(V, id); } }); // Tab never reaches the scene's keys (the page stops it before Phaser reads it: src/map.js; the flight reads it on the window too, src/camptabkey.js)
  if (typeof window !== 'undefined') on(window, 'resize', () => { if (typeof scrHostFit === 'function' && s.game && s.game.canvas) scrHostFit(R, s.game.canvas); scrKeysMapFit(V); });
  scrKeysMapFit(V); scrKeysMapPaint(V);
  const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null;
  const tick = now => { if (!V.raf) return; const dt = Math.min(0.05, (now - V.last) / 1000 || 0); V.last = now; scrKeysMapFit(V); if (V.demo && V.ctx) { V.demo.step(dt); const kp = V.cv.width / SCRKEYSDEMO.W; V.ctx.setTransform(kp, 0, 0, kp, 0, 0); V.demo.draw(V.ctx, SCRKEYSDEMO.W, V.cv.height / kp); } V.raf = raf(tick); };
  if (raf) V.raf = raf(tick);
  const veil = s.add.rectangle(W / 2, H / 2, W, H, 0x02050c, K.veil).setScrollFactor(0).setDepth(SCRKEYS.depth).setInteractive(); // takes the clicks: the game under the page is not clicked
  s.ck = { objs: [veil], open: true, scr: box, map: V };
  return true;
}
function scrKeysMapFit(V) { // the stage to the host's size now; the demo's canvas to the px it is shown at
  const K = SCRKEYSMAPDRAW, r = V.R.root, w = r.clientWidth || parseFloat(r.style.width) || 0, h = r.clientHeight || parseFloat(r.style.height) || 0; if (!(w > 0 && h > 0)) return;
  const sc = Math.min((w - K.margin * 2) / K.W, (h - K.margin) / K.H); if (Math.abs(sc - V.scale) < 1e-4) return; V.scale = sc;
  V.stage.style.transform = 'translate(' + (w - K.W * sc) / 2 + 'px,' + (h - K.H * sc) / 2 + 'px) scale(' + sc + ')';
  const d = sc * ((typeof window !== 'undefined' && window.devicePixelRatio) || 1), m = Math.max(1, d); V.cv.width = Math.round(K.demo[2] * m); V.cv.height = Math.round(K.demo[3] * m);
}
const scrKeysMapIsOn = (V, it) => V.sel === it.id || (!!V.selG && V.selG === it.g);
function scrKeysMapPaint(V) {
  const K = SCRKEYSMAPDRAW, esc = scrKeysMapEsc; let svg = '';
  V.stage.className = 'km-stage' + (V.sel || V.selG ? ' sel' : '');
  V.M.items.forEach(it => {
    const on = scrKeysMapIsOn(V, it), hv = V.hov === it.id && !on, cls = ' t-' + it.tone + (on ? ' on' : '') + (hv ? ' hov' : '');
    it.codes.forEach(c => { const e = V.keyEls[c]; if (e) { e.classList.toggle('on', on); e.classList.toggle('hov', hv); } });
    const lab = V.labEls[it.id]; if (lab) { lab.classList.toggle('on', on); lab.classList.toggle('hov', hv); }
    const wr = scrKeysMapWire(V.G, it);
    svg += '<g transform="translate(' + K.kb[0] + ',' + K.kb[1] + ')"><path class="km-wire' + cls + '" d="' + wr.d + '"/>' + wr.dots.map(d => '<circle class="km-wdot' + cls + '" cx="' + d[0] + '" cy="' + d[1] + '" r="3"/>').join('') + '</g>';
  });
  V.wires.innerHTML = svg;
  V.stage.querySelectorAll('[data-g]').forEach(e => e.classList.toggle('on', V.selG === e.getAttribute('data-g')));
  // the card
  const foot = '<div class="km-foot">' + esc(uiText('scr.keys.card.foot')) + '</div>', dot = tone => '<span class="km-dot t-' + esc(tone) + '"></span>';
  if (V.sel) { const it = V.by[V.sel], g = V.M.groups.find(x => x.id === it.g);
    V.card.innerHTML = '<div class="km-ck">' + scrKeysMapChip(it.k, it.tone, 'big') + '<span class="km-gt">' + dot(it.tone) + esc(g ? g.title : '') + '</span></div><div class="km-ct">' + esc(it.t) + '</div><p>' + esc(it.say) + '</p>' +
      (it.works.length ? '<div class="km-wh">' + esc(uiText('scr.keys.card.works')) + '</div>' + it.works.map(w => '<div class="km-wr" data-id="' + esc(w.id) + '">' + scrKeysMapChip(w.k, w.tone) + '<span>' + esc(w.t) + '</span></div>').join('') : '') + foot;
  } else if (V.selG) { const g = V.M.groups.find(x => x.id === V.selG);
    V.card.innerHTML = '<div class="km-ck"><span class="km-gt big">' + dot(g.tone) + esc(g.title) + '</span></div><div class="km-gl">' + V.M.items.filter(it => it.g === g.id).map(it => scrKeysMapChip(it.k, it.tone) + '<span class="km-wr" data-id="' + esc(it.id) + '">' + esc(it.t) + '</span>').join('') + '</div>' + (g.note ? '<p class="sm">' + esc(g.note) + '</p>' : '') + foot;
  } else V.card.innerHTML = '<div class="km-ct">' + esc(uiText('scr.keys.card.title')) + '</div><p>' + esc(uiText('scr.keys.card.1')) + '</p><p>' + esc(uiText('scr.keys.card.2')) + '</p><p>' + esc(uiText('scr.keys.card.3')) + '</p>' + foot;
}
function scrKeysMapSelect(V, id) { if (!V.by[id]) return false; V.sel = id; V.selG = ''; V.hov = ''; scrKeysMapPaint(V); if (V.demo) V.demo.start(id); return true; }
function scrKeysMapGroup(V, g) { V.selG = V.selG === g ? '' : g; V.sel = ''; scrKeysMapPaint(V); if (V.demo) V.demo.start(''); }
function scrKeysMapClear(V) { if (!V.sel && !V.selG) return false; V.sel = ''; V.selG = ''; scrKeysMapPaint(V); if (V.demo) V.demo.start(''); return true; }
function scrKeysMapKey(s, code, e) {
  const V = s && s.ck && s.ck.open === true ? s.ck.map : null; if (!V) return false;
  if (e && (e.metaKey || e.ctrlKey || e.altKey)) return true; // the browser's own shortcuts stay the browser's; the page stays
  const c = code === 'NumpadEnter' ? 'Enter' : code;
  if (e && typeof e.preventDefault === 'function' && (V.G.keys[c] || c === 'Tab')) e.preventDefault(); // Tab, Space, the arrows, / and ' do nothing to the browser's page
  if (c === 'Escape') return scrKeysMapClear(V); // Esc lets go of what is in hand; with nothing in hand it is the scene's: the page closes
  if (typeof campKeyIs === 'function' && campKeyIs('help', c)) return false; // H closes
  const id = scrKeysMapByCode(V.M, c); if (id) scrKeysMapSelect(V, id);
  return true; // every other key is the page's too: nothing under it moves
}
function scrKeysMapClose(s) {
  const V = s && s.ck ? s.ck.map : null; if (!V) return false;
  if (V.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(V.raf); V.raf = 0;
  V.off.forEach(f => f()); V.off = [];
  return true;
}
