// ---------- THE AVATAR BOX and MEET THE CREW: the rules (card space-game-meet-the-crew, 7-GEN; Troy, 10 Dec 2026: "top-down is not enough", the crew should be seen). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// A person who speaks in a radio scene or a briefing gets a PORTRAIT beside the words, with a name and a role: the box. The eight people are 9-GEN's (src/crewlook.js, the style from crewLookStyle(): D, or F with ?crew=f, the two Troy likes until he picks one). Anyone with no portrait (the miner, the mercenaries,
// the foreman, Ceres) keeps the old band of name and words. Before Mission 1 there is one short MEET THE CREW moment for the four who are aboard: a card each (portrait, name, role, one line), Enter for the next, Esc for all of it. The President, Vance, Blake and Sato are not in it on purpose: the President on the freighter is Mission 1's
// turn, and the others are met when they first speak, in the box, with their role under the name. This file is the pure half (no Phaser, no page): who is who, the box's rectangles, the plain text reveal, the intro's cards and its keys. src/avatarboxdraw.js is the painter.
//   avbOn()                      the switch (CAMP.flags.avatarbox) and the portraits' module
//   avbWho(who)                  a speaker's name as the scenes spell it ('Hale', 'President') -> the person's id ('hale'), or null for a voice with no face
//   avbPerson(id)                { id, name, role, color, line, intro } or null
//   avbFoot(textW, headW, rows)  PURE: the box's size at the foot of the screen { w, h } (17 Dec 2026; avbLayout's fifth argument)
//   avbLayout(W, H, sy, room)    the box's rectangles for a band whose middle is at sy: band, portrait, name, role, words, icon (room: { l, r }, where the page HUD's left and right panels end; the box stands between them. None: its full width, in the middle)
//   avbRoom(cols, was)           PURE: the room between the page HUD's columns (campPageHudCols), never wider than it was while the same line is up (was), or null
//   avbRate(len, dur)            characters a second for a line of len characters that speaks for dur seconds (the words are all up a little before the voice stops)
//   avbShown(text, n)            the first n characters of the text, kept on whole characters (no reflow: the painter hands it the already wrapped lines)
//   avbIntroNew(ids) / avbIntroStep(st, dt) / avbIntroKey(st, code) / avbIntroDone(st)   the meet-the-crew moment: the cards, the clock of the card on show, the keys
const AVBOX = {
  rate: { min: 26, max: 90, share: 0.82 },                   // characters a second: never slower than min (a long line over a short recording is still read), never faster than max (the words are not a flash); share: of the voice's time
  band: { w: 920, h: 112, pad: 10, faceW: 78, faceH: 96, gap: 8, min: 600 },   // gap: the clear space to a panel at its side; min: it is never narrower (the longest line of the story is three rows there); the box over the flight: its width, its height, the gap round it and the portrait's frame (the crew look's own shape, 220 by 270, at a little over a third)
  foot: { min: 300, max: 600, h: 96, h3: 112, row: 25, pad: 10, faceW: 62, faceH: 76, slack: 6 }, // the box at the foot of the screen (Troy, 17 Dec 2026: the bottom, over Hale's bars, about half as wide): as wide as its line between min and max; h: its height with one or two rows of words, h3: with three, row: for each row more; a smaller portrait (the same shape)
  intro: ['hale', 'noor', 'pim', 'arjun'],                    // who is met before Mission 1 (the others are met when they first speak)
  who: { Hale: 'hale', Noor: 'noor', Pim: 'pim', Arjun: 'arjun', Vance: 'vance', Sato: 'sato', Blake: 'blake', President: 'president' },
  // the role under the name, the colour (the scenes' own), and the one line of the intro (text only: no recordings yet; short, in the manner each has in the scripts)
  people: {
    hale: { name: 'Hale', role: 'Flight lead', color: '#ffd166', line: 'Three out, three back. That is the whole job.' },
    noor: { name: 'Noor', role: 'Second seat', color: '#6ee7ff', line: 'Best stick on the ship. Ask anyone. Ask me.' },
    pim: { name: 'Pim', role: 'Youngest pilot', color: '#8ff0a4', line: 'Youngest here. Fastest too. Noor disagrees.' },
    arjun: { name: 'Arjun', role: 'Runs the ship', color: '#c9a3ff', line: 'I keep the ship. Hale keeps us alive. We split the paperwork.' },
    vance: { name: 'Vance', role: 'Escort lead', color: '#ff9f6e', line: '' },
    sato: { name: 'Sato', role: 'Escort pilot', color: '#f0c987', line: '' },
    blake: { name: 'Blake', role: 'Bodyguard', color: '#ffb4a2', line: '' },
    president: { name: 'The President', role: 'United Planets', color: '#ffffff', line: '' }
  }
};

const avbOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.avatarbox === true && typeof CREWLOOK === 'object';
const avbWho = who => (who != null && Object.prototype.hasOwnProperty.call(AVBOX.who, String(who)) ? AVBOX.who[String(who)] : null);
function avbPerson(id) {
  const p = AVBOX.people[id]; if (!p) return null;
  return { id, name: p.name, role: typeof m11leanRole === 'function' ? m11leanRole(id, p.role) : p.role, color: p.color, line: p.line, intro: AVBOX.intro.indexOf(id) >= 0 };
}
// the box over the flight: the band's middle is (W / 2, sy); the portrait sits at its left edge, the name and the role on one row at the right of it, the words under them
// PURE: the size of the box at the foot of the screen for words textW px wide in `rows` rows under a head row (the icon, the name, the role) headW px wide: { w, h }; and the most room its words have
const avbFootWide = cap => cap > AVBOX.foot.max && isFinite(cap) && typeof campCapWideOn === 'function' && campCapWideOn() ? Math.min(Math.floor(cap), CAMPSPEECHLOW.wide.max) : 0; // the caption may use the width (Troy, 23 Dec 2026, src/campspeechlow.js): a most over the table's own, where that switch is on
const avbFootMax = cap => avbFootWide(cap) || (cap > 0 && cap < AVBOX.foot.max ? Math.max(AVBOX.foot.min, Math.floor(cap)) : AVBOX.foot.max); // cap: a narrower most (the key strip at the bottom right is near: src/campspeechlow.js campSpeechLowCap); never under the least
const avbFootWords = cap => avbFootMax(cap) - AVBOX.foot.pad * 3 - AVBOX.foot.faceW;
function avbFoot(textW, headW, rows, cap) {
  const f = AVBOX.foot, n = Math.max(1, rows | 0), w = f.pad * 3 + f.faceW + Math.max(+textW || 0, +headW || 0) + f.slack;
  return { w: Math.round(Math.max(f.min, Math.min(avbFootMax(cap), w))), h: n <= 2 ? f.h : f.h3 + (n - 3) * f.row };
}
function avbLayout(W, H, sy, room, foot, dx) {
  if (foot && foot.w > 0) { // (at the foot of the screen: in the middle, the size avbFoot gave; the side panels at the top are nothing to it. dx: the box stands this far right of the middle, so that it and the ship camera's window beside it are centred as one: src/campspeechlow.js campSpeechLowDx)
    const f = AVBOX.foot, w = foot.w, h = foot.h > 0 ? foot.h : f.h, cx = W / 2 + (+dx || 0), x0 = cx - w / 2, y0 = sy - h / 2, tx = x0 + f.pad * 2 + f.faceW;
    return { band: { x: cx, y: sy, w, h }, portrait: { x: x0 + f.pad + f.faceW / 2, y: sy, w: f.faceW, h: f.faceH }, name: { x: tx + 18, y: y0 + 15 }, role: { x: tx + 18, y: y0 + 16 }, words: { x: tx, y: y0 + 29, w: x0 + w - f.pad - tx }, icon: { x: tx + 6, y: y0 + 15 } };
  }
  const b = AVBOX.band, a0 = W / 2 - b.w / 2, x0 = room ? Math.max(a0, room.l + b.gap) : a0, w = room ? Math.max(b.min, Math.min(a0 + b.w, room.r - b.gap) - x0) : b.w, y0 = sy - b.h / 2, fx = x0 + b.pad + b.faceW / 2, tx = x0 + b.pad * 2 + b.faceW;
  return {
    band: { x: x0 + w / 2, y: sy, w, h: b.h },
    portrait: { x: fx, y: sy, w: b.faceW, h: b.faceH },
    name: { x: tx + 18, y: y0 + 17 },                         // (the radio icon sits between the portrait and the name)
    role: { x: tx + 18, y: y0 + 18 },                         // (the painter puts it after the name's width)
    words: { x: tx, y: y0 + 33, w: x0 + w - b.pad - tx },
    icon: { x: tx + 6, y: y0 + 17 }
  };
}
const avbRoom = (cols, was) => (cols ? { l: was ? Math.max(was.l, cols.l) : cols.l, r: was ? Math.min(was.r, cols.r) : cols.r } : was || null);
const avbRate = (len, dur) => { const r = AVBOX.rate, d = Math.max(0.1, +dur || 0), n = Math.max(0, +len || 0); return Math.min(r.max, Math.max(r.min, n / (d * r.share))); };
const avbShown = (text, n) => String(text == null ? '' : text).slice(0, Math.max(0, Math.floor(+n || 0)));

// ---------- the meet-the-crew moment: a card each ----------
function avbIntroNew(ids) {
  const cards = (ids || AVBOX.intro).map(avbPerson).filter(c => c && c.line);
  return { cards, i: 0, t: 0, done: null };
}
function avbIntroStep(st, dt) { if (st && !st.done) st.t += Math.max(0, Math.min(0.1, +dt || 0)); return st; }
const avbIntroDone = st => !!(st && st.done);
const avbIntroCard = st => (st && st.cards[st.i]) || null;
const avbIntroN = (st, cps) => (st ? Math.floor(st.t * (cps || 40)) : 0);
// Enter, Space or Right: the words are all put up at once if they are still coming, then the next card (the last one ends it); Left: the card before, all its words up; Esc: the whole moment is skipped
function avbIntroKey(st, code) {
  const res = { used: false, moved: false };
  if (!st || st.done || !st.cards.length) return res;
  const c = avbIntroCard(st), full = c ? avbIntroN(st) >= c.line.length : true;
  if (code === 'Escape') { st.done = 'skip'; res.used = true; return res; }
  if (code === 'Enter' || code === 'Space' || code === 'ArrowRight') {
    res.used = true;
    if (!full) { st.t = 999; return res; }
    if (st.i >= st.cards.length - 1) { st.done = 'end'; return res; }
    st.i++; st.t = 0; res.moved = true; return res;
  }
  if (code === 'ArrowLeft') { res.used = true; if (st.i > 0) { st.i--; st.t = 999; res.moved = true; } return res; }
  return res;
}
