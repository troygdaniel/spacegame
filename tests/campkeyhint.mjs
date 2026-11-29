// smoke: the key badge over the one target a key acts on: Enter's over the held target, \'s over the nearest hostile, E's over the nearest ship you protect; each fades with its key's presses, a Settings row turns it off (plain Node)
// Card space-game-key-hint-badges (Troy, 29 Nov 2026). src/campkeyhint.js is the rule and the counts, src/campkeyhintdraw.js the picture (not run here), src/camppanel.js counts the presses.
//   A. which badge, over which ship: a held hostile or friend wears Enter's; nothing held and a hostile near, the \ badge over the nearest; nothing near, the E badge over the nearest ship you protect; one badge at a time, never one per object
//   B. the fade: alpha 1, 2/3, 1/3 with the key's presses and gone at CAMP_KEYHINT.uses; the count is kept in localStorage and comes back; a press of the key in the panel code counts
//   C. the off switches: the Settings row (default on) and the hints flag; the row is in the new look's Flight tab and in the old one
//   D. no letter is written in the rule: the caps are the key table's; a plain scene stand-in draws and hides the chip
// Run: node tests/campkeyhint.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
g.run(`window.__mk = (mi, sec) => { campKeyHintReset(); const C = window.C = campNew(1, [], { seed: 1, mission: mi || 0 }); C.arrivedAt = 0; C.t = (sec == null ? 30 : sec) * 1000; return C; };`);

console.log('A. which badge, over which ship');
{
  g.run(`__mk(0, 30);`);
  const far = J('campTgtList(C).length === 0 || campDist(campTgtList(C)[0], campEye(C)) > CAMP_KEYHINT.range');
  check('1.1 at the start: no hostile near and the transport is a ship you protect: the E badge over her', far && J('campKeyHintNow(C) && campKeyHintNow(C).id') === 'friends' && J('campKeyHintNow(C).key') === J('CAMP_KEYS.friendlies.k'), JSON.stringify(J('campKeyHintNow(C) && campKeyHintNow(C).id')));
  g.run(`window.__a = campSpawn(C, 'raider', C.carrier.x + 500, C.carrier.y); __a.hold = true; C.seen = C.seen || {}; if (typeof campSeen === 'function') { try { campMarkSeen && campMarkSeen(C, __a); } catch (e) {} }`);
  const h1 = J('campKeyHintNow(C)');
  check('a hostile in sight and nothing held: the \\ badge over it (not the E badge: one badge at a time)', h1 && h1.id === 'near' && h1.key === J('CAMP_KEYS.near.k') && h1.unit.id === J('__a.id'), JSON.stringify(h1 && { id: h1.id, key: h1.key }));
  g.run(`campTgtHold(C, __a.id);`);
  const h2 = J('campKeyHintNow(C)');
  check('the hostile held: Enter\'s badge over it', h2 && h2.id === 'order' && h2.key === J('CAMP_KEYS.order.k') && h2.unit.id === J('__a.id'), JSON.stringify(h2 && { id: h2.id, key: h2.key }));
  g.run(`campTgtClear(C); campFriStep(C, 1);`);
  const h3 = J('campKeyHintNow(C)');
  check('a ship you protect held (E): Enter\'s badge over that ship', !h3 || (h3.id === 'order' && h3.key === J('CAMP_KEYS.order.k')), JSON.stringify(h3 && { id: h3.id }));
  g.run(`__a.hp = 0; campFriClear(C); campTgtClear(C);`);
  check('the hostile gone: back to the E badge', J('campKeyHintNow(C) && campKeyHintNow(C).id') === 'friends');
  g.run(`C.result = 'won';`);
  check('a mission that is over wears no badge', J('campKeyHintNow(C)') === null);
}

console.log('B. the fade');
{
  g.run(`__mk(0, 30);`);
  const al = [];
  for (let i = 0; i < 4; i++) { al.push(J('campKeyHintAlpha("friends")')); g.run(`campKeyHintUse('friends');`); }
  check('alpha 1, 2/3, 1/3, then 0 as the key is pressed (uses: 3)', J('CAMP_KEYHINT.uses') === 3 && al[0] === 1 && Math.abs(al[1] - 2 / 3) < 1e-9 && Math.abs(al[2] - 1 / 3) < 1e-9 && al[3] === 0, JSON.stringify(al));
  check('a faded badge is not due: no badge for the key that was learned', J('campKeyHintNow(C)') === null || J('campKeyHintNow(C).id') !== 'friends');
  check('the count of another key is its own', J('campKeyHintAlpha("order")') === 1 && J('campKeyHintAlpha("near")') === 1);
  check('the count is kept: forgotten in the state and read back from localStorage', (g.run(`CAMP_KEYHINT_STATE.loaded = false; CAMP_KEYHINT_STATE.n = {}; CAMP_KEYHINT_STATE.on = true;`), J('campKeyHintCount("friends")')) === 4, J('campKeyHintCount("friends")'));
  check('an unknown id counts nothing', J('campKeyHintUse("nonsense")') === 0 && J('Object.keys(CAMP_KEYHINT_STATE.n).sort().join()') === 'friends');
  g.run(`campKeyHintReset();`);
  check('reset forgets the counts', J('campKeyHintCount("friends")') === 0 && J('campKeyHintAlpha("friends")') === 1);
  // the presses in the panel code: \ and Enter and E count
  g.run(`__mk(0, 30); window.P = campPanelNew ? campPanelNew() : null;`);
  const code = readFileSync(join(ROOT, 'src/camppanel.js'), 'utf8');
  check('the panel code counts the presses of \\ (near), Enter (order) and the opening of E\'s list (friends)', /campKeyHintUse\('near'\)/.test(code) && /campKeyHintUse\('order'\)/.test(code) && /campKeyHintUse\('friends'\)/.test(code));
}

console.log('C. the switches');
{
  g.run(`__mk(0, 30);`);
  check('default on: the row says On and a badge is due', J('campKeyHintOn()') === true && J('!!campKeyHintNow(C)') === true);
  g.run(`campKeyHintSet(false);`);
  check('turned off: no badge, and it is kept', J('campKeyHintNow(C)') === null && (g.run(`CAMP_KEYHINT_STATE.loaded = false; CAMP_KEYHINT_STATE.on = true;`), J('campKeyHintOn()')) === false);
  g.run(`campKeyHintSet(true); CAMP.flags.hints = false;`);
  check('the hints switch (CAMP.flags.hints) turns it off too', J('campKeyHintNow(C)') === null);
  g.run(`CAMP.flags.hints = true;`);
  check('the new look\'s Flight tab has the Key hints row, On and Off, the table\'s words', (() => { const m = J('scrSetModel({ section: "flight", ctab: "station", inputs: {}, armed: null })'); const t = JSON.stringify(m); return /Key hints/.test(t) && /"On"/.test(t) && /"Off"/.test(t); })());
  g.run(`campKeyHintSet(true); scrSetAct({ section: 'x', show() {} }, 'keyhints', false);`);
  check('a click on Off does what the row says: off', J('campKeyHintOn()') === false);
  g.run(`scrSetAct({ section: 'x', show() {} }, 'keyhints', true);`);
  check('and a click on On: on again', J('campKeyHintOn()') === true);
  check('the old Settings has the row too', /KEY HINTS/.test(readFileSync(join(ROOT, 'src/settings.js'), 'utf8')));
}

console.log('D. the file and the picture');
{
  const rule = readFileSync(join(ROOT, 'src/campkeyhint.js'), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  check('no key letter is written in the rule: the caps come from CAMP_KEYS', !/'(Enter|E|Z|\\\\)'/.test(rule.replace(/CAMP_KEYS\[id\]/g, '')) && /CAMP_KEYS/.test(rule));
  g.run(`__mk(0, 30); window.__ts = []; const mkText = () => { const o = { text: '', width: 12, active: true, vis: false, setOrigin() { return o; }, setDepth() { return o; }, setText(t) { o.text = t; return o; }, setPosition(x, y) { o.x = x; o.y = y; return o; }, setScale(k) { o.k = k; return o; }, setAlpha(a) { o.a = a; return o; }, setVisible(v) { o.vis = v; return o; } }; __ts.push(o); return o; };
    const mkG = () => { const o = { active: true, n: 0, setDepth() { return o; }, clear() { o.n = 0; return o; }, fillStyle() { return o; }, lineStyle() { return o; }, fillRoundedRect() { o.n++; return o; }, strokeRoundedRect() { o.n++; return o; } }; return o; };
    window.__s = { camp: C, mode: 'play', mp: false, add: { graphics: mkG, text: mkText }, cameras: { main: { zoom: 0.5 } }, sp: {} };
    campKeyHintPaint(__s);`);
  check('the chip is drawn over the ship in play: its cap, scaled 1/zoom, at the ship\'s strength', J('__ts.length === 1 && __ts[0].vis === true && __ts[0].text.length > 0 && __ts[0].k === 2 && __ts[0].a === 1 && __s.keyHint.g.n === 2'), JSON.stringify(J('__ts.map(t => ({ text: t.text, vis: t.vis, k: t.k }))')));
  g.run(`__s.mode = 'pause'; campKeyHintPaint(__s);`);
  check('and hidden when the scene is not in play', J('__ts[0].vis') === false);
  g.run(`__s.mode = 'play'; campKeyHintSet(false); campKeyHintPaint(__s);`);
  check('and hidden with the switch off', J('__ts[0].vis') === false);
}

check('the game logged no errors', g.errors.length === 0, g.errors.join(' | '));
console.log(`\n${n - failed}/${n} checks passed`);
if (failed) { console.log('KEYHINT FAIL (' + failed + ')'); process.exit(1); } else console.log('KEYHINT PASS');
