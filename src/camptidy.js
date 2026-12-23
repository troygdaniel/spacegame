// ---------- THE NIGHT'S LAYOUT TIDY-UP: four things that lay on each other, each moved clear, and a rounder shield ring (Troy, 22 Dec 2026: "UI setup/layout improvement (not keyboard changes)"; the night's looks, item 6) ----------
// A walk of the flight screen and of First Flight in a browser at 1280 by 720 and 1440 by 810 found four places where one thing was drawn on another. Each is a matter of WHERE a thing stands: no word, no key,
// no size and no colour is changed, and nothing is removed. PURE: the switch and the sums; each owner asks in one line.
//   1. THE WING'S WORD UNDER HIS SHIP ("Guard", "Form up", "Attack": src/campwingtag.js) lay under his own shield and hull bars while he was under fire (src/campownbarsdraw.js): while the bars are up the word
//      stands just under them, and comes back when they have gone.
//   2. "SPARES" (src/camphurthud.js) lay on the speaker's words while the speaker's box stood over it: while the box covers it the line stands just over the box's top.
//   3. AN EDGE PILL lay on "Spares" while the speaker's box stood at the very foot and lifted the pills to sit over it: while a pill is on the line, the line stands just over the pill.
//   4. THE KEY STRIP at the foot (src/campkeystrip.js) lay on the bottom key row when the row grew wide (its teaching chips lit): the strip slides left until it is clear of the row; where there is no room
//      left of the row it is not drawn until the row is narrow again.
//   5. HIS SHIELD RING (src/campbubbledraw.js) was drawn in 48 straight pieces and read as a many-sided shape close up: its bright part is one smooth arc (the same place, width, colour and share).
// THE PICTURE ONLY: nothing of the battle is read but what those files already read, and nothing is written.
// Switch: CAMP.flags.tidy (ON; set here), ?tidy=0 in the address: each of the five as it was.
//   campTidyOn()                                   the switch, for this page
//   campTidyTagGap(base, barsUp, lenPx, shield)    1: screen px from his ship's middle to the top of the wing's word
//   campTidySparesTop(top, h, cx, w, TR, pills, n, sox, soy)   2 and 3 (n: how many of `pills` are pills; the panels' own rectangles come after them in that list and are not asked): the line's foot (the page's game px; it is drawn upward from there, h high, w wide about cx) clear of the speaker's box TR { x, y, w, h } (its middle)
//                                                  and of the pills [[x0, y0, x1, y1]] (the safe area's numbers, as s.pageHud.pillBoxes has them: sox, soy is where that area starts)
//   campTidyStrip(left, top, sw, sh, rowLeft, rowTop, edge)   4: the strip's centre (screen px), or -1: no room. rowLeft, rowTop: the key row's left and top, screen px (0: it is not up)
const CAMPTIDY = { addr: 'tidy', tag: 4, spares: 5, strip: 10 }; // screen px between his bars and the word; game px between the speaker's box and "Spares"; screen px between the key row and the strip
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.tidy === undefined) CAMP.flags.tidy = true;
function campTidyOn() {
  if (!(typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.tidy)) return false;
  try { return !(typeof location !== 'undefined' && location && new RegExp('[?&]' + CAMPTIDY.addr + '=(0|off|false|no)(?:&|#|$)', 'i').test(String(location.search || ''))); } catch (e) { return true; }
}
function campTidyTagGap(base, barsUp, lenPx, shield) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.ownbars : null; if (!campTidyOn() || !barsUp || !K || !(lenPx > 0)) return base;
  const foot = lenPx * K.down + K.gap + (shield ? K.shield.h + K.between : 0) + K.h + 1; // where the lower bar's dark track ends, screen px under his ship's middle (src/campownbarsdraw.js)
  return Math.max(base, Math.round(foot + CAMPTIDY.tag));
}
function campTidySparesTop(top, h, cx, w, TR, pills, n, sox, soy) {
  if (!campTidyOn() || !(h > 0)) return top;
  const m = CAMPTIDY.spares, ox = sox || 0, oy = soy || 0, count = pills && n > 0 ? Math.min(n, pills.length) : 0;
  let t = top;
  const lift = (x0, y0, x1, y1) => { if (cx + w / 2 > x0 && cx - w / 2 < x1 && t > y0 - m && t - h < y1 + m) { t = y0 - m; return true; } return false; };
  for (let pass = 0; pass < 3; pass++) { // (lifted off one, it may stand on the next: the speaker's box at the foot with a pill over it)
    let moved = false;
    if (TR && TR.w > 0 && TR.h > 0 && lift(TR.x - TR.w / 2, TR.y - TR.h / 2, TR.x + TR.w / 2, TR.y + TR.h / 2)) moved = true;
    for (let i = 0; i < count; i++) { const b = pills[i]; if (b && lift(b[0] + ox, b[1] + oy, b[2] + ox, b[3] + oy)) moved = true; }
    if (!moved) break;
  }
  return Math.max(h, t);
}
function campTidyStrip(left, top, sw, sh, rowLeft, rowTop, edge) {
  if (!campTidyOn() || !(rowLeft > 0) || !(sw > 0)) return left;
  if (rowTop > 0 && sh > 0 && top + sh <= rowTop) return left; // the strip is over the row, not on it
  const m = CAMPTIDY.strip; if (left + sw / 2 + m <= rowLeft) return left; // the row does not reach it
  const c = Math.floor(rowLeft - m - sw / 2);
  return c - sw / 2 >= (edge > 0 ? edge : 0) ? c : -1;
}
