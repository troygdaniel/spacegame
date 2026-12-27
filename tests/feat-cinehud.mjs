// smoke: Cinematic HUD (src/feat_cinehud.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-cinehud.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ cinehud: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.cinehud') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('cinehud') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.cinehud')") === 'Cinematic HUD' && J("campTuneDefault('cinehud')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?cinehud=0' }"); const a = J("campFeatureOn('cinehud')"); g.run("location = { search: '?cinehud=1' }"); const b = J("campFeatureOn('cinehud')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.cinehud') === false);
// ---- the look itself (src/cinehud.js, src/cinehuddraw.js, src/cinehud.css) ----
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/cinehud.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
check('in node (no page) the look is off and does nothing', J('cineHudOn()') === false && J('cineHudSync()') === false && J('CINEHUD.on') === false && J('cineHudPanel({ fillRoundedRect() {} }, 0, 0, 10, 10, 2, 1, 0)') === false);
check('every --cine-* the stylesheet reads is in the one table', (() => { const V = J('cineHudVars()'), used = [...new Set(css.match(/var\(--cine-[a-z0-9-]+/g).map(s => s.slice(4)))], miss = used.filter(k => !(k in V)); return used.length > 20 && miss.length === 0 ? true : (console.log('    missing: ' + miss.join(' ')), false); })());
check('every rule of the stylesheet is under html.cinehud (off: none applies)', (() => {
  const flat = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, ''), bad = [];
  flat.replace(/([^{}]+)\{[^{}]*\}/g, (m, sel) => { sel = sel.trim(); if (!sel || sel.startsWith('@media')) { sel = sel.replace(/^@media[^{]*$/, ''); } sel.split(',').map(x => x.trim()).filter(Boolean).forEach(x => { if (!x.startsWith('@media') && !x.startsWith('html.cinehud')) bad.push(x); }); return ''; });
  if (bad.length) console.log('    not under the class: ' + bad.slice(0, 5).join(' | ')); return bad.length === 0;
})());
check('the stylesheet sets no font size (the 11 px floor and the Text size choice stay the review\'s)', !/font-size\s*:/.test(css) && !/\bfont\s*:/.test(css));
check('a canvas word: monospace becomes the system typeface and an old colour the palette\'s, in a flight scene only; nothing else is touched and the caller\'s style is not written to', (() => {
  const a = J("(() => { const st = { fontFamily: 'monospace', fontSize: '14px', color: '#38e1ff' }, o = cineHudStyle(st, 'Campaign'); return { same: o === st, f: o.fontFamily === CINEHUD.font, c: o.color, size: o.fontSize, kept: st.fontFamily + st.color }; })()");
  const b = J("(() => { const st = { fontFamily: 'monospace', color: '#38e1ff' }; return cineHudStyle(st, 'CampHub') === st && cineHudStyle(st, 'Station') === st; })()");
  const c = J("(() => { const st = { fontFamily: 'Georgia', color: '#123456' }; return cineHudStyle(st, 'Campaign') === st; })()");
  return a.same === false && a.f === true && a.c === '#7fe0ea' && a.size === '14px' && a.kept === 'monospace#38e1ff' && b === true && c === true;
})());
check('no web font: the typeface is a system stack', J('CINEHUD.font') === J('CINEHUD.css.font') && /^system-ui/.test(J('CINEHUD.font')) && !/url\(|@font-face|@import/.test(css));
check('the hull bar is lifted clear of a pill it meets, and left alone when it meets none', J('cineHudLift({ left: 100, right: 400, top: 500, bottom: 560 }, { left: 380, right: 520, top: 530, bottom: 566 }, 8)') === 38 && J('cineHudLift({ left: 100, right: 400, top: 500, bottom: 560 }, { left: 420, right: 520, top: 530, bottom: 566 }, 8)') === 0 && J('cineHudLift({ left: 100, right: 400, top: 500, bottom: 560 }, { left: 200, right: 300, top: 600, bottom: 630 }, 8)') === 0);
check('the piece is on the feel hook after the review\'s own, so it draws over them', J("(() => { const ids = CAMPJUICE.parts.map(p => p.id); return ids.indexOf('cinehud') > ids.indexOf('rvbhull') && ids.indexOf('cinehud') > ids.indexOf('rvbmark') && ids.indexOf('rvbmark') >= 0; })()") === true);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
