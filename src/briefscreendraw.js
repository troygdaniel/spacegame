// ---------- The briefing room's CENTRE SCREEN, the painter (card space-game-title-briefing-one-shot; the rules are src/briefscreen.js) ----------
// ONE Phaser container holds the whole 1280 by 720 picture of the screen: the mission list (tiles, nothing lit until the first arrow or the pointer; a click opens the mission) and, once a mission is chosen, the walk's own briefing played INTO the same container
// (src/walkinbriefdraw.js, its `into` argument), so the list turns into the briefing on the same glass with no second scene. The room that holds the screen calls bscrPlaceAt every frame with the rectangle the screen has on that frame
// (the camera's push in: small on the wall at first, the whole window at the end); the picture grows with it, and at the last frame it IS the window. Graphics calls and text only: no texture, no shader, no loader.
//   bscrMount(s, o)         make it on the scene s, hidden: o { P (the pilot's progress; the save when none), depth (4), onDone(pick, how) (the briefing is over: pick is what the walk flies, how 'done' | 'skip' | 'none'), onBack() (Esc on the list) }; returns the screen bs
//   bscrPlaceAt(bs, rect, a)  the rectangle { x, y, w, h } of the frame the screen is in now, and its opacity (0 to 1; it is hidden at 0)
//   bscrUpdate(bs, time, dt)  once a frame (dt in ms): the list's glow, or the briefing's clock and drawing
//   bscrKeyDown(bs, code)     a key: true when the screen took it (every key while the briefing is up)
//   bscrPointer(bs, x, y)     a press at a point of the frame: true when it was on a mission tile
//   bscrPointerMove(bs, x, y)  the pointer is at a point of the frame: the mission it is on lights (a box only on hover or arrows, nothing is preselected); true when it is on one that can be picked
//   bscrMode(bs)              'list' | 'brief' | 'done'
//   bscrUnmount(bs)           take every object away (and the briefing's, if it is up)
const BSCRLOOK = {
  bg: 0x040a12, panel: 0x07131f, line: 0x2a5873, cyan: 0x7fe9ff, amber: 0xe9b872, steel: 0x4d7a96, dim: 0x1c3b52, next: 0xffd37a,
  done: 0x0b2236, tile: 0x081a2b, lit: 0x103a58
};

function bscrMount(s, o) {
  o = o || {};
  const P = o.P || (typeof campProgressLoad === 'function' ? campProgressLoad() : {});
  if (!o.P && typeof campReveal === 'function') campReveal(!!P.revealed); // (as the ready room does: after the ending has been seen, level 3 is on the board too)
  const st = bscrNew(P), L = bscrLayout(P), box = s.add.container(0, 0).setDepth(o.depth != null ? o.depth : 4).setVisible(false), g = s.add.graphics(), list = [g];
  box.add(g);
  const mk = (x, y, text, size, color, extra) => { const t = s.add.text(x, y, text, uiFont(size, color, extra)); box.add(t); list.push(t); return t; };
  const head = mk(BSCR.head.x, BSCR.head.y, uiText('scr.room.board').toUpperCase(), 15, '#7fe9ff', { fontStyle: 'bold' });
  L.heads.forEach(h => mk(h.x, h.y, (h.label || (h.level + '   ' + h.name)).toUpperCase(), 13, h.older ? '#8a93a0' : '#9fb3c8', { letterSpacing: 2 }));   // (h.label, h.older: the story fixes' section of older missions, src/storyfix.js)
  const tiles = L.tiles.map(t => {
    const live = t.state === 'done' || t.state === 'passed' || t.state === 'next', next = t.state === 'next' && !t.older;   // (t.older, t.end: the story fixes' older missions and the card at the story's end, src/storyfix.js: an older mission is never "next")
    const id = mk(t.x + 12, t.y + 10, t.no || t.id, 13, next ? '#ffd37a' : live ? '#7fe9ff' : '#4d6a86', { fontStyle: 'bold' });
    const title = mk(t.x + 12, t.y + 30, t.title, t.end ? 14 : 15, t.end ? '#ffd37a' : live ? '#e8f6ff' : '#6f8aa0', { wordWrap: { width: t.w - 24 } });
    const sub = t.end ? t.note : t.soon ? t.note : t.state === 'done' ? uiText('scr.room.flown') + '  ' + t.score : next ? uiText('scr.room.next') : t.older && t.state === 'next' ? uiText('sf.board.oldtag') : '';
    const note = mk(t.x + 12, t.y + t.h - 24, sub, 12, t.soon ? '#5b7a92' : t.end || t.older ? '#9fb3c8' : '#ffd37a');
    return { t, id, title, note };
  });
  const say = mk(BSCR.W / 2, 664, '', 17, '#ffd37a', { align: 'center' }).setOrigin(0.5, 0);
  const foot = mk(BSCR.W / 2, 694, uiText('scr.room.boardkeys'), 13, '#5b7a92', { align: 'center' }).setOrigin(0.5, 0); // the list's keys, small and dim at the foot under the line that says why a mission is locked (night card space-game-night-polish-12dec: the foot was an empty band); it goes with the list when the briefing begins
  const bs = { s, box, g, st, L, head, tiles, say, foot, list, o, rect: { x: 0, y: 0, w: BSCR.W, h: BSCR.H }, clock: 0, over: false, hover: '' };
  if (typeof boardComicMount === 'function') boardComicMount(bs);   // THE COMIC'S CONTENTS PAGE (src/boardcomic.js; Troy, 17 Dec 2026): the same layout as one drawn page; off, or with no canvas, the board as it was
  return bs;
}

// where the screen is on this frame: the container takes the rectangle (the picture centred in it, never stretched)
function bscrPlaceAt(bs, rect, a) {
  if (!bs || bs.over) return;
  const p = bscrPlace(rect), alpha = a == null ? 1 : Math.max(0, Math.min(1, +a));
  bs.rect = { x: +rect.x || 0, y: +rect.y || 0, w: +rect.w || 0, h: +rect.h || 0 };
  bs.box.setPosition(p.x, p.y).setScale(p.k > 0 ? p.k : 0.0001).setAlpha(alpha).setVisible(p.k > 0.0005 && alpha > 0);
}
const bscrMode = bs => (bs && bs.st ? bs.st.mode : 'done');

function bscrListPaint(bs) {
  if (bs.comic) { boardComicPaint(bs); return; }   // the comic page is one picture: only the halo and the cursor are drawn a frame
  const g = bs.g, L = BSCRLOOK, st = bs.st, pulse = 0.55 + 0.45 * Math.sin(bs.clock * 4);
  g.clear(); g.fillStyle(L.bg, 1).fillRect(0, 0, BSCR.W, BSCR.H); g.fillStyle(L.panel, 1).fillRect(0, 64, BSCR.W, 586);
  g.lineStyle(1, L.line, 0.9).lineBetween(0, 64, BSCR.W, 64).lineBetween(0, 650, BSCR.W, 650); g.lineStyle(2, L.cyan, 0.5).lineBetween(40, 54, 120, 54);
  bs.L.heads.forEach(h => { g.lineStyle(1, L.line, 0.7).lineBetween(h.x, h.y + 20, h.x + (h.rule || 200), h.y + 20); });   // (h.rule: the story fixes' one heading of the older missions is ruled the row's whole width, src/storyfix.js)
  bs.tiles.forEach(q => {
    const t = q.t, live = t.state === 'done' || t.state === 'passed' || t.state === 'next', look = bscrTileLook(st, t, bs.hover);
    g.fillStyle(look !== 'plain' ? L.lit : live ? (t.state === 'done' ? L.done : L.tile) : L.panel, 1).fillRect(t.x, t.y, t.w, t.h);
    if (look === 'lit') { g.lineStyle(2.5, L.cyan, 0.65 + 0.35 * pulse).strokeRect(t.x, t.y, t.w, t.h); g.lineStyle(1, L.next, 0.35 * pulse).strokeRect(t.x - 4, t.y - 4, t.w + 8, t.h + 8); }
    else if (look === 'hot') g.lineStyle(2, L.cyan, 0.6).strokeRect(t.x, t.y, t.w, t.h);
    else g.lineStyle(1, live ? L.steel : L.dim, 0.7).strokeRect(t.x, t.y, t.w, t.h); // (every tile alike, the next one too: it only carries the small word next)
  });
  bs.say.setText(st.say ? uiText(st.say.key, st.say.vars) : '');
}

// a mission was chosen: the list goes and the walk's briefing is played on the same glass (INTO the container); a mission with no moving briefing goes straight on
function bscrBegin(bs) {
  bs.list.forEach(o => o.setVisible(false));
  const T = bs.st.target, ok = walkinBriefOpen(bs.s, T.level, T.i, how => bscrEnd(bs, how), bs.box);
  if (!ok) bscrEnd(bs, 'none');
}
function bscrEnd(bs, how) {
  if (bs.over || bs.st.mode === 'done') return;
  bs.st.mode = 'done'; bs.how = how;
  if (typeof bs.o.onDone === 'function') bs.o.onDone(bscrPick(bs.st), how);
}
function bscrAfter(bs, r) {
  if (r.opened) bscrBegin(bs); else if (r.back && typeof bs.o.onBack === 'function') bs.o.onBack();
  return !!r.used;
}
function bscrKeyDown(bs, code) {
  if (!bs || bs.over) return false;
  if (bs.st.mode === 'brief') { walkinBriefKeyDown(bs.s, code); return true; }
  if (bs.st.mode !== 'list') return false;
  return bscrAfter(bs, bscrKey(bs.st, code));
}
function bscrPointer(bs, x, y) {
  if (!bs || bs.over || bs.st.mode !== 'list' || !bs.box.visible) return false;
  const p = bscrLocal(bs.rect, x, y); if (!p) return false;
  return bscrAfter(bs, bscrClick(bs.st, p.x, p.y));
}
function bscrPointerMove(bs, x, y) {
  if (!bs || bs.over || bs.st.mode !== 'list' || !bs.box.visible) { if (bs) bs.hover = ''; return false; }
  const p = bscrLocal(bs.rect, x, y), t = p ? bscrHit(bs.st.P, p.x, p.y) : null;
  bs.hover = t && t.cur >= 0 ? t.id : ''; return !!bs.hover;
}
function bscrUpdate(bs, time, dt) {
  if (!bs || bs.over) return;
  bs.clock += Math.max(0, Math.min(100, dt || 0)) / 1000;
  if (bs.st.mode === 'list') bscrListPaint(bs);
  else if (bs.st.mode === 'brief' && walkinBriefIsOpen(bs.s)) walkinBriefUpdate(bs.s, time || 0, Math.max(0, Math.min(100, dt || 0)) / 1000);
}
function bscrUnmount(bs) {
  if (!bs || bs.over) return;
  bs.over = true; if (walkinBriefIsOpen(bs.s)) walkinBriefClose(bs.s);
  try { bs.box.destroy(true); } catch (e) { /* already gone */ }
  if (bs.comic) boardComicUnmount(bs);
}
