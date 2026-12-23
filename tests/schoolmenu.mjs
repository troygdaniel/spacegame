// smoke: Flight School on the title (src/schoolmenu.js): with the switch on the opening title's Training door is FLIGHT SCHOOL and opens a screen of three entries (First Flight, Sim Deck, Key Chart), each one working; ?school=0 is the title exactly as before (TRAINING opens the Flight Lab); the names are one string each
// Troy, 22 Dec 2026: Flight School is the home, on the title screen; "training becomes lab or virtual training". Run: node tests/schoolmenu.mjs   (exit code 1 on a failed check). The screen's picture is looked at in Chrome.
import { readFileSync } from 'node:fs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() }));
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
const P = e => J(`(() => { ${e} })()`);
const doors0 = J('OPENSTAGE.DOORS.map(d => [d.id, d.name, d.sub])');
g.run(`{ location = { search: '?preview=1', pathname: '/play/index.html' };
  campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false); campMeKeysInstall(false); campDockKeyInstall(false);
  window.__at = (q, f) => { const keep = location; location = { search: q, pathname: '/play/index.html' }; try { return f(); } finally { location = keep; } };
  window.__went = []; window.__keys = 0;
  go = (s, k, d) => { __went.push(k + ':' + (d && d.level || '')); s.leaving = true; };
  campKeysToggle = s => { __keys++; s.ck = s.ck ? null : { open: true }; };
  window.__scene = () => ({ born: -1e9, focusAt: -1e9, input: { setDefaultCursor() {} }, events: { once() {} } });
  window.__door = () => { schoolDoors(); const d = OPENSTAGE.DOORS.find(x => x.id === 'training'); return [d.upper ? uiText(d.name).toUpperCase() : uiText(d.name), uiText(d.sub), OPENSTAGE.DOORS.map(x => x.id).join()]; }; }`);

// ---- the door and its switch ----
check('switch on: the Training door of the opening\'s title reads FLIGHT SCHOOL (the one string school.name), in the same place, with the other doors as they were', P(`return __door();`).join('|') === 'FLIGHT SCHOOL|Learn to fly her|' + doors0.map(d => d[0]).join(), P(`return __door();`));
check('?school=0: the door is TRAINING, "The flight lab", the very row it was', P(`return __at('?preview=1&school=0', () => { const d = __door(); return [d, JSON.stringify(OPENSTAGE.DOORS.map(d => [d.id, d.name, d.sub]))]; });`).join('|') === 'TRAINING,The flight lab,' + doors0.map(d => d[0]).join() + '|' + JSON.stringify(doors0));
check('and on again: Flight School\'s door is back (the title asks every time it is made)', P(`return __door()[0];`) === 'FLIGHT SCHOOL' && /typeof schoolDoors === 'function'\) schoolDoors\(\);[\s\S]*S\.reset\(\)/.test(src('src/walkopening.js')));
check('the door\'s name is drawn in capitals by the door, so the name is one string', /d\.upper \? String\(S\.word\(d\.name\)\)\.toUpperCase\(\)/.test(src('src/openstage.js')));

// ---- the door opens the screen; ?school=0 opens the lab as before ----
check('switch on: the door (a click, Enter on it, or T) opens Flight School\'s screen and starts nothing', P(`__went.length = 0; const s = __scene(); openingPick(s, 'training'); return [schoolMenuIsOpen(s), __went.length, s.schoolMenu.sel];`).join() === 'true,0,0');
check('?school=0: the door starts the Flight Lab, as before, and no screen', P(`return __at('?preview=1&school=0', () => { __went.length = 0; const s = __scene(); openingPick(s, 'training'); return [schoolMenuIsOpen(s), __went.join(), !!CAMP.levels.lab, schoolMenuOpen(s)]; });`).join() === 'false,Campaign:lab,true,false');
check('the title asks the screen for a key before its own doors, and the doors\' own code asks Flight School before the lab', /schoolMenuKey\(this, e\)\) return;[\s\S]*openingTitleKey\(this, e\)/.test(src('src/title.js')) && /id === 'training' && typeof schoolMenuOpen === 'function' && schoolMenuOpen\(s\)\) return;[\s\S]*id === 'training'\) \{ if \(typeof campLabEnsure/.test(src('src/walkopening.js')));

// ---- three entries ----
const M = J('schoolMenuModel()');
check('three entries, in the mock\'s order: First Flight, Sim Deck, Key Chart; each with its tag, its line and its button', M.items.map(i => i.id + '=' + i.name).join() === 'first=First Flight,sim=Sim Deck,keys=Key Chart' && M.items.every(i => i.tag && i.sub && i.go && [i.tag, i.sub, i.go].every(t => t.indexOf('school.') < 0 && !/[{}]/.test(t))) && M.title === 'Flight School', M);
check('each working name is ONE string: change it and the door, the screen and its lines follow', P(`const T = UI_TEXT, k = ['school.name', 'school.first.name', 'school.sim.name', 'school.keys.name'], was = k.map(x => T[x]); ['Academy', 'Solo', 'Holo Deck', 'Key Map'].forEach((v, i) => { T[k[i]] = v; }); try { const m = schoolMenuModel(); return [__door()[0], m.title, m.items.map(i => i.name).join()]; } finally { k.forEach((x, i) => { T[x] = was[i]; }); }`).join('|') === 'ACADEMY|Academy|Solo,Holo Deck,Key Map' && ['school.name', 'school.first.name', 'school.sim.name', 'school.keys.name'].every(k => (src('content/text/school.md').match(new RegExp('^\\| ' + k.replace(/\./g, '\\.') + ' \\|', 'gm')) || []).length === 1));
check('Left and Right move the light round the three, and wrap', P(`const s = __scene(); schoolMenuOpen(s); const out = []; ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].forEach(c => { schoolMenuKey(s, { code: c }); out.push(s.schoolMenu.sel); }); return out;`).join() === '1,2,0,2,0,2');
check('First Flight: Enter on it starts the lesson\'s battle (the level is made first) and the screen is gone', P(`__went.length = 0; delete CAMP.levels.school; const s = __scene(); schoolMenuOpen(s); const took = schoolMenuKey(s, { code: 'Enter' }); return [took, __went.join(), !!CAMP.levels.school, schoolMenuIsOpen(s)];`).join() === 'true,Campaign:school,true,false');
check('Sim Deck: the Flight Lab, started exactly as the Training door started it', P(`__went.length = 0; const s = __scene(); schoolMenuOpen(s); schoolMenuKey(s, { code: 'ArrowRight' }); schoolMenuKey(s, { code: 'Enter' }); return [__went.join(), schoolMenuIsOpen(s)];`).join() === 'Campaign:lab,false' && /level: 'lab', techs: \[\], via: 'retry'/.test(src('src/schoolmenu.js')));
check('Key Chart: the Keys page (the one H opens) over the title; the screen stays under it for when it closes; H on the screen is the same', P(`__went.length = 0; __keys = 0; const s = __scene(); schoolMenuOpen(s); schoolMenuKey(s, { code: 'Digit3' }); const a = [__keys, campKeysIsOpen(s), schoolMenuIsOpen(s), __went.length]; s.ck = null; schoolMenuKey(s, { code: 'KeyH' }); return [a, __keys];`).join() === '1,true,true,0,2');
check('1, 2 and 3 go straight in', P(`const out = []; ['Digit1', 'Digit2'].forEach(c => { __went.length = 0; const s = __scene(); schoolMenuOpen(s); schoolMenuKey(s, { code: c }); out.push(__went.join()); }); return out;`).join() === 'Campaign:school,Campaign:lab');
check('Esc is back to the doors; every other key is the screen\'s (K does not start the Campaign under it); with the screen shut the key is the title\'s', P(`__went.length = 0; const s = __scene(); schoolMenuOpen(s); const a = schoolMenuKey(s, { code: 'KeyK' }), b = schoolMenuKey(s, { code: 'Escape' }); return [a, b, schoolMenuIsOpen(s), schoolMenuKey(s, { code: 'KeyK' }), __went.length];`).join() === 'true,true,false,false,0');
check('finishing First Flight unlocks nothing: the three entries are open on a new save, and no entry reads the save', M.items.length === 3 && !/campProgress|localStorage|results/.test(src('src/schoolmenu.js')));
check('Esc in First Flight comes back to this screen once (the title opens it when it is made), then the title is the doors again', P(`schoolMenuReturn(); const s = __scene(), a = schoolMenuResume(s), b = schoolMenuIsOpen(s), s2 = __scene(), c = schoolMenuResume(s2); return [a, b, c, schoolMenuIsOpen(s2)];`).join() === 'true,true,false,false' && /schoolMenuResume\(this\)/.test(src('src/title.js')));
check('the Flight Lab\'s own way in is as it was: ?lab=1 on the title, and its level and keys are not renamed', /campLabAddr\(\) && !CAMP_ADDR\.used\) \{ CAMP_ADDR\.used = true; campLabEnsure\(\); this\.leaving = true; this\.scene\.start\('Campaign', \{ level: 'lab'/.test(src('src/title.js')) && J("uiText('scr.open.door.train')") === 'TRAINING');
check('the two files and the style sheet are on the page, after the key tables they read', (() => { const h = src('index.html'), at = f => h.indexOf('src="src/' + f + '"'); return at('campdockkey.js') > 0 && at('campschool.js') > at('campdockkey.js') && at('campschooldraw.js') > at('campschool.js') && at('schoolmenu.js') > at('campschooldraw.js') && at('campschool.js') > at('campjuice.js') && h.includes('href="src/school.css"'); })());
check('no errors in the game scripts', g.errors.length === 0, g.errors);
console.log(failed ? `\nSCHOOL MENU FAIL (${failed} of ${n})` : `\nSCHOOL MENU PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
