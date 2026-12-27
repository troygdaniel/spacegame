// ---------- THE SPEECH BUBBLE: WHO IS SPEAKING (card space-game-play-tweaks-13dec; Troy, 13 Dec 2026, playing a corridor scene: "its not obvious who is speaking.. maybe the caption balanced on the right.. with the triangle for the speaker coming from his head not feet? do that for all"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// What was wrong: the scenes where painted people stand in a room (the corridor scenes, the room after the briefing, the ready room) showed a line in the opening's talk band (src/opentalk.js): a wide box at the foot of the picture, far from
// the faces, whose tail stopped at the box's own height (the scenes told the box a head "never far above the box": y at least 532), so it pointed at the speaker's FEET; the only name over a head was a guest's, who was often the LISTENER;
// and everyone was lit the same. With this file the line is in a comic's SPEECH BUBBLE that belongs to the speaker:
//   THE BUBBLE   beside and above the speaker's HEAD, on the speaker's own side of the group (the one on the right has it up and to the right, the one on the left up and to the left), with a tail whose tip is at the head. It carries the
//                speaker's NAME in their colour, their role, and the words in the same type as the band's (20 px), wrapped to two or three rows. It stays on the 1280 by 720 frame, off every head, off what a scene says to keep clear
//                (the poster, the comm screen, a wall screen, name plates) and off the key line; the same speaker's next line keeps the same corner.
//   A COMM LINE  someone who is not standing in the room (Arjun on the comm screen) has a square BOX with their portrait, beside the screen, its tail to the screen; with nowhere to point, a box at the foot with no tail.
//   THE KEYS     the hint line (Enter next line / Left back / Esc skip) is small at the foot of the frame, as it was in the band.
//   THE REST     the clock, the typing, the keys and the voice are the opening's talk's own (otNew, otStep, otKey, otShownN: src/opentalk.js, not changed): TALKBUBBLE has the same six calls as OPENTALK and is handed to the same places.
// The scenes also light the speaker (the listeners are drawn a little darker) and show no name plate over a listener alone: those two are theirs (src/corrscenedraw.js, src/briefroomdraw.js, src/readyroomlook.js), asked of this file.
// SWITCH  CAMP.flags.talkbubble (on), ?talkbubble=0: the band at the foot, exactly as before.
// THE PURE HALF (no Phaser, no canvas: tests/talkbubble.mjs)
//   talkBubbleOn()                     the address, then the table's switch
//   tbTall(who, tall)                  the height that person is painted at (their own size in the room)
//   tbHead(x, feetY, tall)             a standing figure's head on the frame, from its feet and its height (src/crewbody.js's proportions): { x, y (the face), hw (half its width), top, sh (the shoulders' y) }
//   tbLines(text, m)                   the words in rows: two or three for anything long, the rows near one length
//   tbSize(lines, person, m, face)     the bubble's size for those rows, the name and the role (face: with a portrait)
//   tbPlace(spec)                      WHERE IT GOES: spec { size, head | panel | neither, heads, keep, side, prev, frame } -> { x, y, w, h, side, variant, tail: { a, b, tip } | null, comm }
//   tbPlan(d, m)                       one line's bubble, whole: its rows, its box and tail, the name on it       tbAskLine(c, line)   what a scene says for a line (d), the same speaker keeping the corner they had
//   tbSpeakerLit(who, speaker)         1 for the speaker (and for everyone when nobody in the room speaks), TALKBUBBLE_CFG.dim for a listener
// THE PAINTER (Phaser)
//   tbMake(scene, { layer, depth, free, hint })   the bubble's objects, once     tbShow(B, d)   a line's bubble (d: { who, text, head, panel, heads, keep }), its words not yet typed     tbWords(B, n)   n characters of them     tbAll(B)   every object, for a fade
// THE TALK (the shape of OPENTALK)
//   TALKBUBBLE.enter(h, beat) / update(dtMs) / done() / now() / key(code) / leave()
//   beat is a talk given as DATA ({ id, lines, hold, follow, hint, head(who), heads(), keep(), make: tbMake's own options }: the corridor scenes') or one of the opening's beat names; for a beat name the scene is asked through OPENING.head(who), OPENING.heads(), OPENING.keep()
//   tbOpeningHead(who) / tbOpeningHeads() / tbOpeningKeep()   the opening's stage read for a beat-name talk, until OPENING has its own answers
//   talkBubbleTalk()                   the talk a standing scene uses now: TALKBUBBLE with the switch on, OPENTALK with it off
const TALKBUBBLE_CFG = {
  addr: 'talkbubble',
  frame: { x: 0, y: 0, w: 1280, h: 720 }, edge: 12,          // the frame it must stay on (the safe area every window shows whole: src/fillwindow.js), and the gap to its edge
  font: 20, cw: 12.04, lineH: 24,                             // the words: the band's own size; a letter's width and a row's height when nothing has measured them (monospace)
  nameFont: 15, roleFont: 13, cwName: 9.03, cwRole: 7.83,
  wrap: [216, 408, 564], rows: 3,                             // the words' width: never narrower, the widest for a line of up to `rows` rows, and the most it may widen to keep to `rows`
  tall: 6, far: 100, slim: 8,                                 // (h28, 13 Dec 2026) a bubble whose only clean place is FAR from the head (its tail longer than `far`) may have up to `tall` rows, of at least `slim` letters, when that puts it right by the head (Noor in the opening: the poster is beside her head and the frame's edge behind her, so a wide bubble went to the top of the frame)
  pad: { x: 16, top: 10, bottom: 12 }, nameH: 24, r: 13, minW: 150,
  head: { face: 0.87, hw: 0.12, top: 1.02, sh: 0.73 },         // a figure's head as shares of its height above its feet: the face's middle, half the head's width, the crown with its hair, the shoulders (measured on the painted figures, 13 Dec: the same shares for all eight once the person's own size is in the height)
  headPad: 7,                                                 // a head's box is kept clear by this much more
  gap: 10, rise: 48, pgap: 34,                                          // beside a head: the bubble's near edge this far from the head's side, its foot this far above the face; pgap: its gap to a comm screen
  lifts: [20, 62, 104, 146],                                  // over a head: the bubble's foot this far above the crown (the higher ones clear a name plate, or a poster and a screen on the wall behind)
  wide: 44, late: 50,                                         // the last places tried: beside the head this much farther out; what a last place costs (under one thing covered, over any clean place of the usual ones)
  high: 156,                                                  // the last place tried: the bubble's foot this far above the crown
  lean: 22,                                                   // over a head: how far the bubble's near end reaches back across the head's middle
  tail: { half: 10, tip: 0.92, max: 170, panel: 6, lean: 64, near: 80 },          // the tail: half its base, its tip at this share of the head's half width from the face's middle, its longest; panel: the gap to a comm screen's edge; lean: how far its base goes to one side to pass a name plate; near: a tail no longer than this is a bubble right by the head
  foot: 96,                                                   // a box with nowhere to point: its middle this far above the frame's foot (the band's own place)
  hint: { x: 1090, y: 708, w: 420, h: 20 },                   // the key line: its right end and its foot, and the room kept clear for it
  face: { w: 52, h: 64, gap: 12 },                            // a comm box's portrait
  plate: { w: 150, h: 36 },                                   // the opening's name plate over Hale (src/openstage.js drawTag): its room with the small mark under it, in the people's units
  prompt: { w: 124, up: 34, h: 26 },                          // the opening's prompt over the ship's panel or its screen (src/openhook.js openHookPrompt): its room, in the wall's units, measured from the panel's upper right corner
  dim: 0.82,                                                  // a listener's brightness while someone in the room speaks (1: as lit as the speaker)
  depth: 500, fill: 0x050f18, alpha: 0.95,
  memo: { s: null, v: null }
};
function talkBubbleOn() { // the address (?talkbubble=0 or =1), then the table's switch
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = TALKBUBBLE_CFG.memo;
    if (M.s !== s) { const m = /[?&]talkbubble=([^&#]*)/.exec(s); M.s = s; M.v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; }
    if (M.v !== null && M.v !== undefined) return M.v;
  } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(TALKBUBBLE_CFG.addr);
}
// ---- the pure half ----
const tbTall = (who, tall) => { const p = typeof CREWLOOK === 'object' && CREWLOOK && CREWLOOK.BYID ? CREWLOOK.BYID[who] : null; return tall * ((p && p.size) || 1); }; // a person's own height in the room (src/crewlook.js `size`: Vance 1.1, Pim 0.86), which the figure painter draws them at
function tbHead(x, feetY, tall) { const K = TALKBUBBLE_CFG.head; return { x, y: feetY - tall * K.face, hw: tall * K.hw, top: feetY - tall * K.top, sh: feetY - tall * K.sh }; }
const tbHeadBox = h => { const p = TALKBUBBLE_CFG.headPad; return { x: h.x - h.hw - p, y: h.top - p, w: 2 * (h.hw + p), h: h.sh - h.top + p }; }; // the head, from over the crown to the shoulders
const tbHit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const tbIn = (r, p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const tbHintBox = () => { const H = TALKBUBBLE_CFG.hint; return { x: H.x - H.w, y: H.y - H.h, w: H.w, h: H.h + 4 }; };
function tbWrapAt(text, n) { // the words in rows of at most n letters (a word longer than a row has a row to itself)
  const out = []; let row = '';
  String(text).trim().split(/\s+/).filter(Boolean).forEach(w => { if (!row) row = w; else if (row.length + 1 + w.length <= n) row += ' ' + w; else { out.push(row); row = w; } });
  if (row) out.push(row); return out.length ? out : [''];
}
function tbLines(text, m) {
  const K = TALKBUBBLE_CFG, cw = (m && m.cw) || K.cw, t = String(text == null ? '' : text).trim(), lo = Math.max(8, Math.floor(K.wrap[0] / cw)), hi = Math.max(lo, Math.floor(K.wrap[1] / cw)), most = Math.max(hi, Math.floor(K.wrap[2] / cw));
  let top = hi, rows = tbWrapAt(t, top); while (rows.length > K.rows && top < most) rows = tbWrapAt(t, ++top);   // a very long line: wider, so it stays three rows
  const n = rows.length; if (n < 2) return rows;
  for (let c = Math.max(lo, Math.ceil(t.length / n)); c <= top; c++) { const r = tbWrapAt(t, c); if (r.length <= n) return r; } // the narrowest that keeps the row count: the rows come out near one length
  return rows;
}
function tbSize(lines, P, m, face) {
  const K = TALKBUBBLE_CFG, cw = (m && m.cw) || K.cw, lh = (m && m.lineH) || K.lineH, name = String((P && P.name) || ''), role = String((P && P.role) || '');
  const textW = Math.max.apply(null, lines.map(l => l.length)) * cw + 6, headW = name.length * ((m && m.cwName) || K.cwName) + 6 + (role ? 12 + role.length * ((m && m.cwRole) || K.cwRole) : 0);
  const inner = Math.max(textW, headW, K.minW), fw = face ? K.face.w + K.face.gap : 0;
  return { w: Math.ceil(inner + 2 * K.pad.x + fw), h: Math.ceil(Math.max(K.pad.top + K.nameH + lines.length * lh + K.pad.bottom, face ? K.face.h + 2 * K.pad.top + 6 : 0)), fw };
}
function tbTail(box, T, tipR, panel, wantX) { // the tail from the bubble's edge toward the point T: its base on the edge that faces T, its tip short of T (at the head's side; at a screen's edge)
  const K = TALKBUBBLE_CFG, hf = K.tail.half, in0 = K.r + hf + 2, cl = (v, a, b) => (b < a ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  let px, py, hor;
  const bx = wantX == null ? T.x : wantX; // (wantX: the base is asked for to one side, so the tail leans round something over the head)
  if (T.y > box.y + box.h) { px = cl(bx, box.x + in0, box.x + box.w - in0); py = box.y + box.h; hor = true; }
  else if (T.y < box.y) { px = cl(bx, box.x + in0, box.x + box.w - in0); py = box.y; hor = true; }
  else { px = T.x < box.x ? box.x : box.x + box.w; py = cl(T.y, box.y + in0, box.y + box.h - in0); hor = false; }
  const dx = px - T.x, dy = py - T.y, len = Math.hypot(dx, dy); if (len < 1) return null;
  let r = tipR;
  if (panel) { const ex = Math.abs(dx) > 1e-6 ? (panel.w / 2) / Math.abs(dx) : Infinity, ey = Math.abs(dy) > 1e-6 ? (panel.h / 2) / Math.abs(dy) : Infinity; r = Math.min(ex, ey) * len + K.tail.panel; } // (out of the screen's middle to its edge)
  if (len - r < 6) return null;
  const tip = { x: T.x + dx / len * r, y: T.y + dy / len * r };
  return { a: hor ? { x: px - hf, y: py } : { x: px, y: py - hf }, b: hor ? { x: px + hf, y: py } : { x: px, y: py + hf }, tip, len: len - r };
}
function tbPlace(spec) {
  const K = TALKBUBBLE_CFG, F = spec.frame || K.frame, e = K.edge, S = spec.size, w = S.w, h = S.h, head = spec.head || null, panel = !head && spec.panel ? spec.panel : null, heads = spec.heads || [];
  const clampBox = (x, y) => ({ x: Math.round(Math.max(F.x + e, Math.min(F.x + F.w - e - w, x))), y: Math.round(Math.max(F.y + e, Math.min(F.y + F.h - e - h, y))), w, h });
  const hint = tbHintBox(), keep = (spec.keep || []).filter(Boolean), faces = heads.map(tbHeadBox);
  if (!head && !panel) { const b = clampBox(F.x + F.w / 2 - w / 2, F.y + F.h - K.foot - h / 2); return Object.assign(b, { side: 0, variant: 'foot', tail: null, comm: true, clear: true }); } // nowhere to point: the band's place, no tail
  const T = head ? { x: head.x, y: head.y } : { x: panel.x + panel.w / 2, y: panel.y + panel.h / 2 };
  const own = head ? tbHeadBox(head) : { x: panel.x - 4, y: panel.y - 4, w: panel.w + 8, h: panel.h + 8 };
  const solid = faces.concat([own, hint]), soft = keep;
  // which side: the side with more room to the next head or the frame's edge, which is the speaker's own side of the group (the right one of two has it on the right, and it is never laid over the neighbour); a comm screen: away from the people
  const others = heads.filter(q => Math.abs(q.x - T.x) > 1), mean = others.length ? others.reduce((s, q) => s + q.x, 0) / others.length : F.x + F.w / 2;
  const roomL = T.x - Math.max.apply(null, [F.x].concat(others.filter(q => q.x < T.x).map(q => q.x))), roomR = Math.min.apply(null, [F.x + F.w].concat(others.filter(q => q.x > T.x).map(q => q.x))) - T.x; // the room each way: to the next head, or to the frame's edge
  const side0 = spec.side === 1 || spec.side === -1 ? spec.side : head && roomL !== roomR ? (roomR > roomL ? 1 : -1) : (T.x >= mean ? 1 : -1);
  const cands = [];
  [side0, -side0].forEach(s => {
    if (head) {
      cands.push({ s, v: 'beside', x: s > 0 ? head.x + head.hw + K.gap : head.x - head.hw - K.gap - w, y: head.y - K.rise - h });
      K.lifts.forEach((up, i) => cands.push({ s, v: 'over' + i, x: s > 0 ? head.x - K.lean : head.x + K.lean - w, y: head.top - up - h }));
    } else {
      cands.push({ s, v: 'beside', x: s > 0 ? panel.x + panel.w + K.pgap : panel.x - K.pgap - w, y: T.y - h / 2 });
    }
  });
  if (head) K.lifts.forEach((up, i) => cands.push({ s: side0, v: 'mid' + i, x: head.x - w / 2, y: head.top - up - h }));
  else { cands.push({ s: side0, v: 'over0', x: T.x - w / 2, y: panel.y - K.pgap - h }); cands.push({ s: side0, v: 'under0', x: T.x - w / 2, y: panel.y + panel.h + K.pgap }); }
  if (head) K.lifts.slice(0, 2).forEach((up, i) => { const x = side0 > 0 ? F.x + F.w - e - w : F.x + e; if (head.x + head.hw > x && head.x - head.hw < x + w) cands.push({ s: side0, v: 'edge' + i, ord: 4.5 + i * 0.2, x, y: head.top - up - h }); }); // (h28) over the head, against the frame's edge on the speaker's own side: for one who stands near that edge with something kept clear on the other side of the head (ord: its turn is right after the same side's places over the head)
  if (head) { [side0, -side0].forEach(sd => cands.push({ s: sd, v: 'wide', pen: K.late, x: sd > 0 ? head.x + head.hw + K.gap + K.wide : head.x - head.hw - K.gap - K.wide - w, y: head.y - K.rise - h })); cands.push({ s: side0, v: 'high', pen: K.late, x: head.x - w / 2, y: head.top - K.high - h }); } // the LAST places, tried after every other and only better than an unclean one (pen): beside the head but farther out (Hale in the opening, whose own name plate is over his head), and well over the head, its tail down a gap between two things kept clear (Pim in the opening, between the lit comm screen and his poster); its tail is long, so it never wins over a clean place
  const P = spec.prev; if (P && P.variant) { const i = cands.findIndex(c => c.v === P.variant && c.s === P.side); if (i > 0) { cands.unshift(cands.splice(i, 1)[0]); delete cands[0].ord; } } // the same speaker's next line: the same corner first
  const tipR = head ? head.hw * K.tail.tip : 0;
  const tryOne = c => {
    const b = clampBox(c.x, c.y), hitS = solid.filter(r => tbHit(b, r)).length, hitK = soft.filter(r => tbHit(b, r)).length, blocks = faces.filter(r => !tbHit(r, own) || !head).concat(soft);
    const rate = tail => { // a tail: 0 is clean
      if (!tail) return 4; let bad = 0;
      if (tail.len > K.tail.max) bad += 1;
      if (head && tail.tip.y > head.sh) bad += 4;                                             // (the tip is at the head, never under the shoulders)
      for (let i = 1; i <= 8; i++) { const q = { x: tail.tip.x + ((tail.a.x + tail.b.x) / 2 - tail.tip.x) * i / 8, y: tail.tip.y + ((tail.a.y + tail.b.y) / 2 - tail.tip.y) * i / 8 }; if (blocks.some(r => tbIn(r, q))) { bad += 2; break; } } // (the tail crosses nobody else's face and nothing kept clear)
      return bad;
    };
    let tail = tbTail(b, T, tipR, panel), bad = rate(tail);
    if (bad && head) [c.s, -c.s].forEach(sd => { if (!bad) return; const t2 = tbTail(b, T, tipR, null, T.x + sd * K.tail.lean), b2 = rate(t2); if (b2 < bad) { tail = t2; bad = b2; } }); // (a name plate over the speaker's own head: the tail leans round it)
    return { b, tail, c, score: hitS * 100 + hitK * 10 + bad };
  };
  // every place is tried; the best is the cleanest, then the earliest in the order above, with a long tail counted against it (a bubble right by the head on the other side beats one far over the head on this side)
  let best = null;
  cands.forEach((c, i) => { const r = tryOne(c); r.cost = r.score * 100 + (c.pen || 0) + (c.ord != null ? c.ord : i) * 0.5 + (r.tail ? Math.max(0, r.tail.len - K.tail.near) * 0.1 : 0); if (!best || r.cost < best.cost) best = r; });
  return Object.assign(best.b, { side: best.c.s, variant: best.c.v, tail: best.tail ? { a: best.tail.a, b: best.tail.b, tip: best.tail.tip } : null, comm: !head, clear: best.score === 0, reach: best.tail ? Math.round(best.tail.len) : 0 });
}
const tbSpeakerLit = (who, speaker) => (!speaker || who === speaker ? 1 : TALKBUBBLE_CFG.dim);
function tbPerson(who) { // { name, role, color, id }: the opening's own reading of a speaker (the ship has a label and no face)
  if (typeof otPerson === 'function') return otPerson(who);
  const p = typeof avbPerson === 'function' ? avbPerson(who) : null; return p ? { name: p.name, role: p.role, color: p.color, id: who } : { name: String(who), role: '', color: '#8fb3cc', id: null };
}
// one line's bubble, whole (PURE: what the painter draws and what the tests check): d { who, text, head, panel, heads, keep, prev, face }, m: the type as measured (or nothing)
function tbPlan(d, m) {
  const K = TALKBUBBLE_CFG, P = d.person || tbPerson(d.who), comm = !d.head, face = !!(comm && d.face), name = String(P.name).toUpperCase();
  const put = lines => { const size = tbSize(lines, { name, role: P.role }, m, face); return { lines, size, box: tbPlace({ size, head: d.head || null, panel: d.panel || null, heads: d.heads || [], keep: d.keep || [], side: d.side, prev: d.prev, frame: d.frame }) }; };
  let r = put(tbLines(d.text, m));
  const near = b => b.clear && b.reach <= K.tail.near; // a clean place whose tail is short: the bubble is right by the head
  if (!near(r.box) && r.lines.length < K.rows) { const t = String(d.text).trim(), n = r.lines.length + 1; let alt = null; for (let c = Math.max(8, Math.ceil(t.length / n)); c < t.length && !alt; c++) { const l = tbWrapAt(t, c); if (l.length <= n) alt = l; } if (alt && alt.length === n) { const r2 = put(alt); if (near(r2.box) || (r2.box.clear && (!r.box.clear || r2.box.reach < r.box.reach - 24))) r = r2; } } // (no clean place by the head for it at its own shape: one row more makes it narrower, and that may fit beside the head)
  if (d.head && (!r.box.clear || r.box.reach > K.far)) { const t = String(d.text).trim(); for (let n = r.lines.length + 1; n <= K.tall; n++) { let alt = null; for (let c = Math.max(K.slim, Math.ceil(t.length / n)); c < t.length && !alt; c++) { const l = tbWrapAt(t, c); if (l.length <= n) alt = l; } if (!alt || alt.length !== n) continue; const r2 = put(alt); if (near(r2.box)) { r = r2; break; } } } // (h28: still far from the head: more rows, narrower, and the first shape that sits right by the head is taken; none: as it was)
  if (d.head && r.box.variant !== 'beside') { const t = String(d.text).trim(), most = Math.floor(K.wrap[2] / ((m && m.cw) || K.cw)), n0 = r.lines.length; for (const n of [n0 - 1, n0 + 1]) { if (n < 1 || n > K.rows) continue; let alt = null; for (let c = Math.max(K.slim, Math.ceil(t.length / n)); c <= most && !alt; c++) { const l = tbWrapAt(t, c); if (l.length <= n) alt = l; } if (!alt || alt.length !== n) continue; const r2 = put(alt); if (near(r2.box) && r2.box.variant === 'beside') { r = r2; break; } } } // (h35, night 13 Dec) it is not BESIDE the head (over it, farther out, or on the other side): one row fewer, then one more, of the same words; the first shape that sits beside the head, clean and with a short tail, is taken (Hale's "Do the kids need to hear the rest?" at the stores: two rows reached READY ROOM's plate on the wall and the bubble went over his head and to the other side; one row stays in the corner of his other lines)
  return { who: d.who, person: P, lines: r.lines, face, fw: r.size.fw, box: r.box, name, role: P.role || '' };
}

// ---------- the painter ----------
function tbMake(scene, opts) { // the bubble's objects, once for a scene. opts.layer: the walk's layer (it places them); none: pinned to the screen, unless opts.free (a scene with a camera of its own places them)
  const s = scene, K = TALKBUBBLE_CFG, O = opts || {}; if (!s || !s.add || typeof s.add.text !== 'function') return null;
  const D = O.depth != null ? O.depth : K.depth, lay = O.layer && typeof O.layer.add === 'function' ? O.layer : null, all = [];
  const put = (o, d) => { o.setDepth(D + d); if (lay) lay.add(o); else if (!O.free && o.setScrollFactor) o.setScrollFactor(0); all.push(o); return o; };
  const B = { scene: s, dead: false, put, all, g: null, img: null, name: null, role: null, words: null, hint: null, full: '', shown: -1, plan: null, m: null, step: O.step || 1 };
  B.g = s.add.graphics ? put(s.add.graphics(), 0) : null;
  B.name = put(s.add.text(0, 0, '', uiFont(K.nameFont, '#ffffff', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5), 2 * B.step);
  B.role = put(s.add.text(0, 0, '', uiFont(K.roleFont, '#8fb3cc', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5), 2 * B.step);
  B.words = put(s.add.text(0, 0, '', uiFont(K.font, '#e8f6ff', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0), 2 * B.step);
  if (O.hint !== false) B.hint = put(s.add.text(K.hint.x, K.hint.y, typeof O.hint === 'string' ? O.hint : '', uiFont(12, '#7f9db3', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(1, 1), 2 * B.step);
  try { // the type, measured once: a letter's width and a row's height
    const wOf = (o, t) => { o.setText(t); return o.width; }, hOf = (o, t) => { o.setText(t); return o.height; }, M = 'MMMMMMMMMMMMMMMMMMMM';
    const cw = (wOf(B.words, M + M) - wOf(B.words, M)) / 20, lh = hOf(B.words, 'M\nM') - hOf(B.words, 'M'), cn = (wOf(B.name, M + M) - wOf(B.name, M)) / 20, cr = (wOf(B.role, M + M) - wOf(B.role, M)) / 20;
    if (cw > 4 && cw < 40 && lh > 8 && lh < 80 && cn > 3 && cr > 3) B.m = { cw, lineH: lh, cwName: cn, cwRole: cr };
    B.words.setText(''); B.name.setText(''); B.role.setText('');
  } catch (e) { B.m = null; }
  return B;
}
const tbAll = B => (B ? B.all.filter(Boolean) : []);
function tbDraw(B) { // the bubble's shape from its plan: the rounded box (a comm box: square), its edge in the speaker's colour, the tail over the edge, a portrait's frame
  const K = TALKBUBBLE_CFG, p = B.plan, g = B.g; if (!p || !g) return;
  const b = p.box, col = parseInt(String(p.person.color).slice(1), 16), r = b.comm ? 3 : K.r, t = b.tail;
  g.clear(); g.setVisible(true);
  g.fillStyle(K.fill, K.alpha); g.fillRoundedRect(b.x, b.y, b.w, b.h, r); g.lineStyle(2, col, 0.95); g.strokeRoundedRect(b.x, b.y, b.w, b.h, r);
  if (t) { // the tail: filled a little into the box so the box's edge does not cross its root, then its two sides
    const mx = (t.a.x + t.b.x) / 2, my = (t.a.y + t.b.y) / 2, cx = b.x + b.w / 2, cy = b.y + b.h / 2, hor = t.a.y === t.b.y, ix = hor ? 0 : (cx > mx ? 3 : -3), iy = hor ? (cy > my ? 3 : -3) : 0;
    g.fillStyle(K.fill, 1); g.fillTriangle(t.a.x + ix, t.a.y + iy, t.b.x + ix, t.b.y + iy, t.tip.x, t.tip.y); if (hor) g.fillRect(t.a.x + 1, t.a.y - 2, t.b.x - t.a.x - 2, 4); else g.fillRect(t.a.x - 2, t.a.y + 1, 4, t.b.y - t.a.y - 2);
    g.lineStyle(2, col, 0.95); g.lineBetween(t.a.x, t.a.y, t.tip.x, t.tip.y); g.lineBetween(t.b.x, t.b.y, t.tip.x, t.tip.y);
  }
  if (p.face && B.img && B.img.visible) { const f = tbFaceAt(p); g.fillStyle(0x02060d, 1); g.fillRect(f.x - f.w / 2 - 2, f.y - f.h / 2 - 2, f.w + 4, f.h + 4); g.lineStyle(2, col, 1); g.strokeRect(f.x - f.w / 2 - 2, f.y - f.h / 2 - 2, f.w + 4, f.h + 4); }
}
const tbFaceAt = p => { const K = TALKBUBBLE_CFG; return { x: p.box.x + K.pad.x + K.face.w / 2, y: p.box.y + p.box.h / 2, w: K.face.w, h: K.face.h }; };
function tbPut(B) { // the words, the name, the role and the portrait where the plan's box is
  const K = TALKBUBBLE_CFG, p = B.plan, b = p.box, tx = b.x + K.pad.x + p.fw, ny = b.y + K.pad.top + K.nameH / 2 - 1;
  B.name.setPosition(tx, ny); B.role.setPosition(tx + (B.name.width || 40) + 10, ny + 1); B.words.setPosition(tx, b.y + K.pad.top + K.nameH);
  if (B.img && p.face) { const f = tbFaceAt(p); B.img.setPosition(f.x, f.y); }
}
function tbShow(B, d) { // a line's bubble: placed, drawn, named; its words wait to be typed (tbWords). Returns the plan, or null
  if (!B || B.dead) return null;
  const s = B.scene, P = d.person || tbPerson(d.who), key = !d.head && P.id && typeof avbFaceKey === 'function' ? avbFaceKey(s, P.id) : null;
  const p = B.plan = tbPlan(Object.assign({}, d, { person: P, face: !!key }), B.m);
  if (key && s.add.image) { if (!B.img) B.img = B.put(s.add.image(0, 0, key), B.step); B.img.setTexture(key).setDisplaySize(TALKBUBBLE_CFG.face.w, TALKBUBBLE_CFG.face.h).setVisible(true); } else if (B.img) B.img.setVisible(false);
  B.name.setText(p.name).setColor(P.color).setVisible(true); B.role.setText(p.role).setVisible(!!p.role);
  B.words.setText('').setVisible(true); B.full = p.lines.join('\n'); B.shown = -1;
  if (B.hint) B.hint.setVisible(true);
  tbPut(B); tbDraw(B); return p;
}
function tbMove(B, d) { // the same line, its speaker somewhere else now (one who walks as they speak): placed again, the words kept
  if (!B || B.dead || !B.plan) return; const p = B.plan;
  p.box = tbPlace({ size: { w: p.box.w, h: p.box.h }, head: d.head || null, panel: d.panel || null, heads: d.heads || [], keep: d.keep || [], prev: { variant: p.box.variant, side: p.box.side } });
  tbPut(B); tbDraw(B);
}
function tbWords(B, n) { if (!B || B.dead) return; const full = B.full || '', m = n == null ? full.length : Math.min(full.length, n); if (m !== B.shown) { B.shown = m; B.words.setText(typeof avbShown === 'function' ? avbShown(full, m) : full.slice(0, m)); } }
function tbHide(B) { if (B && !B.dead) tbAll(B).forEach(o => { if (o.setVisible) o.setVisible(false); }); }
function tbDestroy(B) { if (!B) return; tbAll(B).forEach(o => { try { if (o.destroy) o.destroy(); } catch (e) { /* (already gone with its scene) */ } }); B.all.length = 0; B.dead = true; }

// ---------- the opening's own stage, read only (src/openstage.js, src/openart.js: another card's files, not changed) ----------
// A talk by BEAT NAME is the opening's: its people stand where its stage has them and its camera can be near (z). Until the opening says its own (OPENING.head, OPENING.heads, OPENING.keep), these read the stage:
// the speaker's x is the stage's own answer (OPENSTAGE.at, whose y is the band's), the head's height is worked out here from the feet and the camera.
function tbStageCam() { const S = typeof OPENSTAGE === 'object' ? OPENSTAGE : null, s = S && S.st; return s && s.phase === 'in' && s.cam && typeof OPENART === 'object' ? s.cam : null; }
function tbStageHead(c, sx, tall, feet) { const z = c.z > 0 ? c.z : 1; return tbHead(sx, c.cy + z * (feet - c.cy) - (c.oy || 0), tall * z); } // sx: the feet's x on the frame; the camera's nearness scales the figure about (cx, cy)
function tbStageWall(c, r) { const A = OPENART, z = c.z > 0 ? c.z : 1; return { x: c.cx + z * (r.x - A.FW * c.x - c.cx), y: c.cy + z * (r.y - c.cy) - (c.oy || 0), w: r.w * z, h: r.h * z }; } // a thing on the far wall, on the frame
const tbStageAir = s => !!(s && s.close && typeof openPanelWho === 'function' && openPanelWho(s) === 'air'); // the first shot: Hale alone is drawn (src/openpanel.js; the opening of 13 Dec, src/open13.js: where he stands for the whole scene, the camera near)
const tbStageShip = s => !!(s && s.close && s.beat === 'airlock' && typeof openPanelRect === 'function'); // the SHIP panel on the bulkhead is in this shot
function tbOpeningHead(who) {
  const c = tbStageCam(); if (!c) return null; const A = OPENART, I = A.INT, s = OPENSTAGE.st;
  if (I.crew.some(q => q.id === who)) { if (who !== 'hale' && tbStageAir(s)) return null; const a = OPENSTAGE.at(who); return a && isFinite(a.x) && a.x > -40 && a.x < 1320 ? tbStageHead(c, a.x, tbTall(who, A.TALL), A.FEET) : null; } // (Pim and Noor are not drawn in the first shot)
  if (who === 'arjun') return { panel: tbStageWall(c, I.comm) };
  if (who === 'ship' && tbStageShip(s)) return { panel: openPanelRect(c) }; // the ship's spoken line: a box whose tail goes to the panel's edge
  return null; // (no panel in the picture: a box at the foot with no tail)
}
function tbOpeningHeads() { const c = tbStageCam(); return c ? OPENART.INT.crew.map(q => tbOpeningHead(q.id)).filter(Boolean) : []; }
function tbOpeningKeep() {
  const c = tbStageCam(), out = []; if (!c) return out; const s = OPENSTAGE.st, seen = r => r.x < 1280 && r.x + r.w > 0 && r.y < 720 && r.y + r.h > 0, add = (r, p) => { if (seen(r)) out.push({ x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p }); };
  if (s.commOn) add(tbStageWall(c, OPENART.INT.comm), 0); // (the comm screen once it is lit: dark, it is a blank wall)
  try { if (typeof openHookPosterRect === 'function' && typeof openHookOn === 'function' && openHookOn()) add(tbStageWall(c, openHookPosterRect()), 6); } catch (e) { /* no poster */ }
  if (['room', 'poster', 'seen', 'order'].indexOf(s.beat) >= 0) { const A = OPENART, P = TALKBUBBLE_CFG.plate, z = c.z > 0 ? c.z : 1, zx = v => c.cx + z * (v - c.cx), zy = v => c.cy + z * (v - c.cy) - (c.oy || 0), px = A.INT.crew[0].x - c.x, py = A.FEET - A.TALL - 30; add({ x: zx(px - P.w / 2), y: zy(py - 13), w: P.w * z, h: P.h * z }, 2); } // the plate over Hale in the room (OPENSTAGE.drawTag: HALE  -  YOU, the one place the player is told which of them he is): his own bubble goes over it, its tail round it
  try { if (tbStageShip(s) && typeof openPanelBox === 'function') { // the SHIP panel, the screen it throws up over itself (src/open13.js) and the prompt over that ("Enter  fix it")
    const B = openPanelBox(), holo = typeof open13On === 'function' && open13On() && typeof open13Holo === 'function' ? open13Holo() : null, top = holo || B, P = TALKBUBBLE_CFG.prompt;
    add(tbStageWall(c, B), 4); if (holo) add(tbStageWall(c, holo), 4); add(tbStageWall(c, { x: top.x + top.w + 7 - P.w, y: top.y - P.up, w: P.w, h: P.h }), 0);
    if (tbStageAir(s)) { const h = tbOpeningHead('hale'); if (h) add({ x: h.x - h.hw * 1.6, y: h.sh, w: h.hw * 3.2, h: 720 - h.sh }, 0); } // (the camera is near: the man fills a third of the frame, and the ship's box does not lie across his chest)
  } } catch (e) { /* no panel */ }
  return out;
}

// ---------- the talk: OPENTALK's shape, with the bubble for its box ----------
const TBTALK = { cur: null, B: null };
function tbAsk(f, a) { try { return typeof f === 'function' ? f(a) : null; } catch (e) { return null; } }
function tbScene(c, who) { // what the scene says now about the line's speaker and the room: { head, panel, heads, keep }
  const q = tbAsk(c.head, who), okH = q && isFinite(q.x) && isFinite(q.y) && isFinite(q.hw), okP = q && q.panel && isFinite(q.panel.x) && isFinite(q.panel.w);
  let pt = null; if (!okH && !okP && c.at) { const a = tbAsk(c.at, who); if (a && isFinite(a.x) && isFinite(a.y)) pt = { x: a.x - 8, y: a.y - 8, w: 16, h: 16 }; } // (a scene that only knows a point: the tail goes to it)
  return { head: okH ? q : null, panel: okP ? q.panel : pt, heads: (tbAsk(c.heads) || []).filter(h => h && isFinite(h.x) && isFinite(h.hw)), keep: tbAsk(c.keep) || [] };
}
const tbKeyOf = S => (S.head ? Math.round(S.head.x) + ',' + Math.round(S.head.y) : S.panel ? Math.round(S.panel.x) + ',' + Math.round(S.panel.y) : '');
function tbAskLine(c, l) { // PURE: what a line's bubble is made from (tbShow's and tbPlan's d). c: { head(who), heads(), keep(), at(who), last }; the same speaker standing where they stood keeps the corner they had (c.last)
  const S = tbScene(c, l.who), at = tbKeyOf(S), prev = c.last && c.last.who === l.who && c.last.at === at ? c.last : null;
  return { who: l.who, text: l.text, head: S.head, panel: S.panel, heads: S.heads, keep: S.keep, prev, at };
}
function tbmShow() { // the line on show: its bubble
  const c = TBTALK.cur, B = TBTALK.B, l = c && typeof otLine === 'function' ? otLine(c.st) : null; if (!c || !B || B.dead) return false;
  if (!l) { tbHide(B); return false; }
  if (l.mute) { tbHide(B); B.plan = null; B.full = ''; B.shown = -1; c.i = c.st.i; return true; } // (a line with NO bubble: something else on the screen has the clock, the ship's screen of src/open13.js)
  const d = tbAskLine(c, l), p = tbShow(B, d);
  c.last = { who: l.who, at: d.at, variant: p.box.variant, side: p.box.side }; c.i = c.st.i; return true;
}
function tbmPaint() {
  const c = TBTALK.cur, B = TBTALK.B; if (!c || !B || B.dead) return;
  const st = c.st; if (st.done) { tbHide(B); return; }
  if (c.i !== st.i) tbmShow();
  else if (c.follow) { const l = otLine(st), S = l ? tbScene(c, l.who) : null, k = S ? tbKeyOf(S) : ''; if (S && c.last && k !== c.last.at) { tbMove(B, S); c.last.at = k; c.last.variant = B.plan.box.variant; c.last.side = B.plan.box.side; } } // one who walks as they speak: the bubble goes with them
  tbWords(B, otShownN(st));
}
const TALKBUBBLE = {
  enter(h, beat) {
    const data = beat && typeof beat === 'object' ? beat : null, O = !data && typeof OPENING === 'object' && OPENING ? OPENING : null, src = data || O || {};
    const own = k => (typeof src[k] === 'function' ? src[k] : null), st = otNew(beat); // (a talk given as data says where its people are; the opening's beats: the opening's own answers, else the stage read above)
    TBTALK.cur = { st, h, i: -1, last: null, head: own('head') || (data ? null : tbOpeningHead), heads: own('heads') || (data ? null : tbOpeningHeads), keep: own('keep') || (data ? null : tbOpeningKeep), at: data || own('head') ? own('at') : null, follow: !!(data && data.follow === true) };
    if (TBTALK.B) { tbDestroy(TBTALK.B); TBTALK.B = null; }
    if (st.done) return false;
    try { const hint = data && typeof data.hint === 'string' && data.hint ? data.hint : (typeof uiText === 'function' ? String(uiText(typeof rvtalkHint === 'function' ? rvtalkHint('open.hint') : 'open.hint')) : ''); TBTALK.B = tbMake(h && h.scene, Object.assign({ layer: h && h.layer, hint }, data && data.make && typeof data.make === 'object' ? data.make : null)); if (!TBTALK.B) return false; tbmShow(); } catch (e) { if (TBTALK.B) TBTALK.B.dead = true; return false; } // (a scene that cannot draw it: the words are not shown and the beat is still its time; the walk does not hang)
    return true;
  },
  update(dt) {
    const c = TBTALK.cur; if (!c || c.st.done) return;
    otStep(c.st, (+dt || 0) / 1000);
    try { tbmPaint(); } catch (e) { if (TBTALK.B) TBTALK.B.dead = true; }
  },
  done() { const c = TBTALK.cur; return !c || c.st.done; },
  now() { const c = TBTALK.cur, l = c && otLine(c.st); return l ? { beat: c.st.beat, i: c.st.i, who: l.who, key: l.key, text: l.text, t: c.st.t, read: otRead0(l), full: otFull(l), gap: l.gap || 0 } : null; },
  key(code) { const c = TBTALK.cur; if (!c) return false; const r = otKey(c.st, code); if (r) { try { tbmPaint(); } catch (e) { if (TBTALK.B) TBTALK.B.dead = true; } } return r; },
  leave() { TBTALK.cur = null; if (TBTALK.B) { tbDestroy(TBTALK.B); TBTALK.B = null; } },
  plan() { return TBTALK.B && !TBTALK.B.dead ? TBTALK.B.plan : null; } // the bubble on show (a test's and a walk's look at it)
};
function talkBubbleTalk() { return talkBubbleOn() && typeof otNew === 'function' ? TALKBUBBLE : (typeof OPENTALK === 'object' ? OPENTALK : null); }
if (typeof window !== 'undefined') window.TALKBUBBLE = TALKBUBBLE;
