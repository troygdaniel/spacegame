// smoke: Hale is an admiral on the screen and nobody promotes him to Ensign (play lane only, src/halerank.js): the switch, the opening's name plate, the debrief's ring as the wing's standing, the Rank page's heading, the classic debrief line; with the switch off every word is the old one; no spoken line changed
// Card space-game-roll-in-12dec-evening (Troy, 12 Dec 2026). The story calls him an admiral; the opening's plate said COMMANDER HALE and the debrief said PROMOTED: Ensign.
// Run: node tests/halerank.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__texts = n => { const out = []; (function w(x) { if (!x) return; if (x.k === 'text') out.push(x.text); (x.kids || []).forEach(w); })(n); return out; };
  window.__P = (pts, extra) => Object.assign(campProgressNew(), { results: pts > 0 ? { '1.1': { score: pts, bonuses: [], t: 100, hull: 500, lost: 0, tries: 1 } } : {} }, extra || {});
  window.__won = PP => { const C = campNew(1, [], { seed: 5, mission: 0 }); C.t = 61000; return __texts(scrWonModel(C, PP, { sc: campScore(C), title: 'x' })); };
  window.__plate = () => { const said = [], ctx = new Proxy({}, { get: (t, k) => (k === 'fillText' ? (s) => { said.push(String(s)); } : k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } }); const S = OPENSTAGE, keep = S.st; S.st = { phase: 'in', beat: 'seen', tag: 1 }; try { S.drawTag(ctx, 0); } finally { S.st = keep; } return said; };
  window.__off = f => { const keep = location; location = { search: '?admiral=0' }; try { return f(); } finally { location = keep; } };
`);

console.log('A. the switch');
check('the switch is on in the play lane\'s table; the address wins both ways', /\n    admiral: true,/.test(src('src/campaign.js')) && J('haleAdmiralOn()') === true && P(`const keep = location, r = []; location = { search: '?x=1&admiral=0' }; r.push(haleAdmiralOn()); CAMP.flags.admiral = false; location = { search: '?admiral=1' }; r.push(haleAdmiralOn()); location = { search: '' }; r.push(haleAdmiralOn()); CAMP.flags.admiral = true; location = keep; return r;`).join() === 'false,true,false');
check('the page loads the file', /<script src="src\/halerank\.js"><\/script>/.test(src('index.html')));

console.log('B. the opening\'s name plate');
check('the hook is on in the table, so the plate as shipped is HALE - YOU with no rank (tests/openhook.mjs); the checks below are the admiral\'s plate, which is what shows with ?openhook=0', J('__plate()').join('|') === 'HALE  -  YOU');
g.run('CAMP.flags.openhook = false;');
check('the plate over the man the player flies says ADMIRAL HALE (drawn by the opening\'s own painter), and never Commander', J('__plate()').join('|') === 'ADMIRAL HALE  -  YOU', JSON.stringify(J('__plate()')));
check('with ?admiral=0 it is COMMANDER HALE, as it was', J('__off(__plate)').join('|') === 'COMMANDER HALE  -  YOU');

console.log('C. the debrief');
const up = J(`__won(__P(1200, { promo: { from: 0, to: 1 } }))`), flat = J(`__won(__P(1200))`);
check('a mission that takes the score ladder up a step says Wing standing up and the step as 2 of 6: no Promoted, and no rank\'s name beside his (the story\'s admiral is not made an Ensign)', up.indexOf('Wing standing up') >= 0 && up.indexOf('2 of 6') >= 0 && !up.some(t => /promoted|ensign|cadet/i.test(t)), JSON.stringify(up));
check('with nothing earned it says Wing standing and the step', flat.indexOf('Wing standing') >= 0 && flat.indexOf('2 of 6') >= 0 && !flat.some(t => /^Rank$|ensign/i.test(t)), JSON.stringify(flat));
check('the ring, the score and the step are the ladder\'s own: no number changed (the same ring as with the switch off)', P(`const ring = PP => { const C = campNew(1, [], { seed: 5, mission: 0 }); C.t = 61000; const out = []; (function w(x) { if (!x) return; if (x.k === 'ring') out.push([x.text, x.v, x.tone]); (x.kids || []).forEach(w); })(scrWonModel(C, PP, { sc: campScore(C), title: 'x' })); return JSON.stringify(out); }; return ring(__P(1200)) === __off(() => ring(__P(1200))) && campRank(__P(1200)).i === 1;`));
check('with ?admiral=0 the debrief says Promoted and Ensign, as it was', (() => { const o = J(`__off(() => __won(__P(1200, { promo: { from: 0, to: 1 } })))`), f = J(`__off(() => __won(__P(1200)))`); return o.indexOf('Promoted') >= 0 && o.indexOf('Ensign') >= 0 && f.indexOf('Rank') >= 0 && f.indexOf('Ensign') >= 0 && !o.concat(f).some(t => /standing/i.test(t)); })());
check('the classic card\'s line is the wing\'s too, with the ladder\'s own line under it; off, it is PROMOTED: Ensign', /^WING STANDING UP: 2 of 6\. Your pilots fly stronger ships\.\n/.test(J(`campRankLine(__P(1200, { promo: { from: 0, to: 1 } }), {})`)) && /^PROMOTED: Ensign\. Your pilots fly stronger ships\.\n/.test(J(`__off(() => campRankLine(__P(1200, { promo: { from: 0, to: 1 } }), {}))`)));

console.log('D. the Rank page');
const pg = J(`__texts(scrHubRankModel(__P(1200)))`), top = J(`__texts(scrHubRankModel(__P(99000)))`), pg0 = J(`__off(() => __texts(scrHubRankModel(__P(1200))))`);
check('its heading says Wing standing 2 of 6; the six steps, their numbers and the foot note (the number is wing strength) are as they were', pg.indexOf('Wing standing 2 of 6') >= 0 && !pg.some(t => /^Rank \d/.test(t)) && pg.filter(t => /^\+\d$/.test(t)).join() === '+0,+1,+3,+4,+6,+8' && pg.indexOf('The number is wing strength.') >= 0, JSON.stringify(pg));
check('at the top it says The highest standing; with ?admiral=0 the page says Rank 2 of 6', top.indexOf('The highest standing') >= 0 && pg0.indexOf('Rank 2 of 6') >= 0 && !pg0.some(t => /standing/i.test(t)));

console.log('E. words');
check('the new words are in the file and the table, the same, and shown only (the family of the screens\' words: never said, never recorded)', (() => { const rows = src('content/text/scradmiral.md').split('\n').map(l => /^\| (scr\.adm\.[a-z.]+) \| (.*) \|$/.exec(l)).filter(Boolean); return rows.length === 7 && rows.every(r => J(`UI_TEXT[${JSON.stringify(r[1])}]`) === r[2] && J(`uiText(${JSON.stringify(r[1])}, { n: 2, of: 6 })`).length > 0 && J(`(voicePackFamily(${JSON.stringify(r[1])}) || {}).spoken || null`) === null); })());
check('no spoken or recorded line was touched: the opening\'s and the old keys\' words are the ones that were recorded', J(`UI_TEXT['open.airlock.1']`) === 'Welcome aboard, Commander Hale.' && J(`UI_TEXT['open.comm.1']`) === 'Arjun actual. Commander, you fly them. I keep the ship.' && J(`UI_TEXT['scr.open.hale']`) === 'COMMANDER HALE  -  YOU' && J(`UI_TEXT['camp.ui.promoted']`) === 'PROMOTED: {name}. Your pilots fly stronger ships.' && J(`UI_TEXT['camp.rank.ensign']`) === 'Ensign');
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
