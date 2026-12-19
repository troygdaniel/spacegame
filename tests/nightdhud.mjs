// smoke: the edge pills keep clear of the framed Q strip at the top left (the thin dim Q line is still no panel; night walk in a browser, 18 Dec 2026); and the Q strip is narrow enough to end before the goal panel in a 16 to 9 window (plain Node, no Chrome)
// Seen: "1 Transport . 363 km" lay on "3 With me (or W)  0 Dock"; a hostile's pill on "[Shift] catch him"; the Miner's pill on "DOWN ARROW  dock" at a mission's start; the cruiser's pill under "Orders go to: whole wing";
// and the strip's last 18 px lay on the goal panel's title at 1470 by 830 since "3 With me (or W)" came back to it.
// Run: node tests/nightdhud.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
const EL = `const el = (cls, l, t, w, h, disp) => ({ className: cls, style: { display: disp || '' }, getBoundingClientRect: () => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h }) }), r = { left: 0, top: 0, width: 1280, height: 720 };`;

console.log('A. which elements of the page are panels to the pills');
{ const P = J(`(() => { ${EL} const R = { root: { children: [el('ph-p ph-goal', 505, 18, 270, 76), el('ph-p ph-qamb', 16, 4, 420, 12), el('ph-p ph-qamb ph-qwe bright', 12, 16, 480, 29), el('ph-p ph-edge ph-fedge', 300, 6, 140, 30), el('ph-p ph-place', 400, 150, 50, 28), el('ph-p ph-stock', 1010, 18, 250, 68, 'none'), el('ph-p ph-qamb ph-qwe', 12, 16, 480, 29, 'none')] } }; return campPageHudPanelRects(R, r, 1); })()`);
  check('1 the goal panel is one, and so is the framed Q strip (ph-qamb ph-qwe); the thin dim Q line (ph-qamb alone), a pill, a place pill and a hidden panel or strip are not', P.length === 2 && P[0].w === 270 && P[1].w === 480 && P[1].x === 252 && P[1].y === 30.5, JSON.stringify(P));
  const F = J(`(() => { const strip = { x: 252, y: 30.5, w: 480, h: 29 }, pill = { x: 420, y: 24, w: 150, h: 30 }; const a = campPageHudEdgeFit([pill], [], 0)[0], b = campPageHudEdgeFit([pill], [strip], 0)[0]; const hit = p => Math.abs(p.x - strip.x) < (strip.w + pill.w) / 2 && Math.abs(p.y - strip.y) < (strip.h + pill.h) / 2; return { a, b, hitA: hit(a), hitB: hit(b) }; })()`);
  check('2 a pill at the top edge whose place is on the strip stays there when the strip is no panel, and slides along the border off it when it is', F.hitA === true && F.a.moved === false && F.hitB === false && F.b.moved === true, JSON.stringify(F)); }

console.log('C. the Q strip ends before the goal panel');
{ const css = readFileSync(ROOT + '/src/camppagehud.css', 'utf8'), m = /\.ph-qamb\.ph-qwe \{ left: ([\d.]+)em; top: 1\.3em; gap: ([\d.]+)em; padding: \.5em ([\d.]+)em; font-size: ([\d.]+)em;/.exec(css);
  check('8 the framed strip starts .9em from the left with .7em between its rows and .7em of padding (it was 1.3, 1.1 and .9: 18 px too wide at 1470 by 830 with four rows; measured in Chrome it now ends 15 px before the goal panel)', !!m && +m[1] <= 0.9 && +m[2] <= 0.7 && +m[3] <= 0.7 && +m[4] <= 0.82, m ? m.slice(1).join() : 'no rule'); }

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nNIGHT D HUD PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
