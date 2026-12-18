// smoke: Dock is the 0 key where it is the last row of the Q list (Troy, 18 Dec 2026: "3 -dock.. too close to the others.. make it 0-dock"; src/data_controls.js campKeyZero, src/camppanel.js campPanelDigitAt): the fleet orders' list shows 1, 2, 3 and "0 Dock", 0 docks, the digit of Dock's old place does nothing; the old cruiser list (Dock third of six) is as it was (plain Node, no Chrome)
// Run: node tests/dockzero.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ JSON.stringify((() => { ${e} })()) ?? 'null' }`));
g.run(`{ window.__old = campPanelDef('cruiser').rows.slice();
  window.__fleet = rows => { campPanelDef('cruiser').rows = rows || campFleetQRows(); Object.keys(CAMP_MISSION_DIGITS).forEach(k => delete CAMP_MISSION_DIGITS[k]); };
  window.__back = () => { campPanelDef('cruiser').rows = __old.slice(); Object.keys(CAMP_MISSION_DIGITS).forEach(k => delete CAMP_MISSION_DIGITS[k]); };
  window.__C = () => campNew(1, [], { seed: 3, mission: 1 }); }`);
console.log('A. the keys');
check('1 0 is the zero key (the row and the pad); 1 to 9 are the digits and 0 is none of them', J(`return [campKeyZero('Digit0'), campKeyZero('Numpad0'), campKeyZero('Digit1'), campKeyZero('KeyO'), campKeyDigit('Digit0'), campKeyDigit('Digit3')];`).join() === 'true,true,false,false,0,3');
check('2 the row on 0 is Dock where Dock is the LAST of the list, and only there', J(`const f = campFleetQRows(); return [campKeyZeroAt(f), campKeyZeroAt(f.slice(0, 3)), campKeyZeroAt(__old), campKeyZeroAt([f[3]]), campKeyZeroAt([f[0], f[2], f[3]])];`).join() === '3,-1,-1,-1,2');
console.log('B. the fleet orders\' list (the play lane\'s Q)');
{ const r = J(`__fleet(); try { const C = __C(), P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const V = campPanelView(P, C); return { ids: V.rows.map(r => r.id + ':' + r.num + ':' + (r.zero ? 'z' : '')).join(), vars: [campKeyVar('digitgoal'), campKeyVar('digitdock')], md: campMissionDigits(1, 1) }; } finally { __back(); }`);
  check('3 the rows read 1 Fly to the goal, 2 With me, 3 Defend the cruiser, 0 Dock (Dock last, marked for its gap)', r.ids === 'fq1:1:,fq2:2:,fq3:3:,fq4:0:z', JSON.stringify(r));
  check('4 the words that name the key say 0: {digitdock} of the table and of a mission; {digitgoal} is still 1', r.vars.join() === '1,0' && r.md.digitdock === '0' && r.md.digitfq4 === '0' && r.md.digitfq1 === '1', JSON.stringify(r)); }
{ const r = J(`__fleet(); try { const out = {};
    const run = (code, open) => { const C = __C(), P = campPanelNew(); if (open) campPanelGo(P, C, 'cruiser'); const k = campPanelKey(P, C, code, 100000); return [k.used, k.row || '', k.digit || 0]; };
    out.zeroOpen = run('Digit0', true); out.padOpen = run('Numpad0', true); out.fourOpen = run('Digit4', true); out.threeOpen = run('Digit3', true);
    out.zeroBare = run('Digit0', false); out.fourBare = run('Digit4', false); out.oneBare = run('Digit1', false);
    const C = __C(), P = campPanelNew(); out.bare = [campPanelBareDigit(P, C, 'Digit0', 100000), campPanelBareDigit(P, C, 'Digit4', 100000), campPanelBareDigit(P, C, 'Digit3', 100000)]; return out; } finally { __back(); }`);
  check('5 with the list open 0 (and the pad\'s 0) is the Dock row; 3 is Defend the cruiser', r.zeroOpen[1] === 'fq4' && r.padOpen[1] === 'fq4' && r.threeOpen[1] === 'fq3', JSON.stringify(r));
  check('6 4, Dock\'s old digit, does nothing (taken by the list, no row done)', r.fourOpen[0] === true && r.fourOpen[1] === '' && r.fourBare[1] === '', JSON.stringify(r));
  check('7 with no list open a bare 0 docks as a bare 1 flies to the goal; a bare 4 is no order', r.zeroBare[1] === 'fq4' && r.oneBare[1] === 'fq1' && r.bare.join() === '4,0,3', JSON.stringify(r)); }
{ const r = J(`const f = campFleetQRows(); __fleet([f[0], f[2], f[3]]); try { const C = __C(), P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const V = campPanelView(P, C); const k = campPanelKey(P, C, 'Digit3', 100000); return [V.rows.map(r => r.num).join(), k.row || '', campKeyVar('digitdock')]; } finally { __back(); }`);
  check('8 where With me is the W key the list is 1, 2 and 0 Dock: 3 is nothing', r.join('|') === '1,2,0||0', JSON.stringify(r)); }
console.log('C. the old cruiser list is as it was');
{ const r = J(`const C = __C(), P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const V = campPanelView(P, C), i = V.rows.findIndex(r => r.id === 'dock'); const P2 = campPanelNew(); campPanelGo(P2, C, 'cruiser'); const k = campPanelKey(P2, C, 'Digit0', 100000); return [V.rows.map(r => r.num).join(), i, V.rows.some(r => r.zero), k.used, campKeyVar('digitdock'), campPanelBareDigit(campPanelNew(), C, 'Digit0', 100000)];`);
  check('9 Dock third of six: its digit is 3, no row is on 0, and 0 is no key of the list', r[0] === '1,2,3,4,5,6' && r[1] === 2 && r[2] === false && r[3] !== true && r[4] === '3' && r[5] === 0, JSON.stringify(r)); }
console.log('D. the page');
{ const r = J(`__fleet(); try { const C = __C(), P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const M = campPageHudListModel(P, C, 100000); return M.rows.map(r => r.num + ':' + r.zero).join(); } finally { __back(); }`);
  check('10 the page\'s list has the 0 on the Dock row and marks it (a small gap above it, a wider one in the strip: the stylesheet)', r === '1:false,2:false,3:false,0:true' && /\.ph-qc\.zero, \.ph-qac\.zero \{ margin-left:/.test(src('src/camppagehud.css')) && /\.ph-lr\.zero \{ margin-top:/.test(src('src/camppagehud.css')), r); }
check('11 the strip that is always there shows the 0 row too (it showed only 1 to the bare digits)', /on = !!st && \(st\.zero \|\| \(\+st\.num >= 1 && \+st\.num <= most\)\);/.test(src('src/camppagehud.js')));
console.log(failed ? `\nDOCKZERO FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
