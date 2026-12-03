// smoke: the carrier starts clear of Luna and the Lunar base ring: its drawn outline does not touch either (plain Node, no Chrome)
// [night] graphics, the blind critic's picture 02: the carrier started 90 px from Luna and lay across the moon and the base ring. The check is geometry on the numbers the scene draws with: the carrier's drawn size is
// the cruiser at CAMP_LOOK.carrier.scale (it was the bastion model, 140 x 100 px; since card space-game-campaign-look it is 98 x 52: CAMP.size), Luna is its table radius, the base ring is drawn at +70, -60 from Luna with a radius of about 32 px.
// Run: node tests/campgfx-start.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name + (detail ? '  ' + detail : '')); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + detail + ')' : ''}`); } };
const g = nodeGame();
g.run('campSizeAll(22, 27.5, 32);'); // the sizes of 2 Dec 2026: the ships' sizes are live numbers now (card space-game-ship-sizes-live-tuning, 3 Dec: first cut 27, 40, 54, under tuning); this suite's numbers are the 2 Dec ones
const J = e => JSON.parse(g.run(`JSON.stringify(${e})`));
const d = J(`(() => { const C = campNew('home', [], { seed: 1 }), L = CAMP.places.luna, c = C.carrier; return { cx: c.x, cy: c.y, rot: c.rot, lx: L.x, ly: L.y, lr: L.r, scale: CAMP_LOOK.carrier.scale, w: CAMP_LOOK.carrier.w, h: CAMP_LOOK.carrier.h }; })()`);
const W = d.w * d.scale, H = d.h * d.scale; // the drawn size of the hull, over its pods: the length of the hull and its width in the picture, through the scale
// the carrier's outline as a box turned to its heading; the distance from a point to that box (0 when inside it)
const gap = (px, py) => { const dx = px - d.cx, dy = py - d.cy, c = Math.cos(-d.rot), s = Math.sin(-d.rot), x = dx * c - dy * s, y = dx * s + dy * c; const ox = Math.max(Math.abs(x) - W / 2, 0), oy = Math.max(Math.abs(y) - H / 2, 0); return Math.hypot(ox, oy); };
check('the cruiser is drawn about 32 x 17 px (CAMP.size.carrier.len through the scale in CAMP_LOOK; the hull is 52 of 98 across its pods; card space-game-cruiser-shorter)', Math.abs(W - 32) < 1 && Math.abs(H - 17) < 1, W.toFixed(0) + ' x ' + H.toFixed(0));
check('the drawn carrier is clear of the moon (more than 4 px from its edge)', gap(d.lx, d.ly) - d.lr > 4, (gap(d.lx, d.ly) - d.lr).toFixed(1) + ' px');
check('the drawn carrier is clear of the base ring (more than 4 px from its edge)', gap(d.lx + 70, d.ly - 60) - 32 > 4, (gap(d.lx + 70, d.ly - 60) - 32).toFixed(1) + ' px');
check('it still starts at the Lunar base, within 200 px of Luna', Math.hypot(d.cx - d.lx, d.cy - d.ly) < 200, Math.hypot(d.cx - d.lx, d.cy - d.ly).toFixed(0) + ' px');
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nfailed: ${failed}` : '\nfailed: 0');
process.exit(failed ? 1 : 0);
