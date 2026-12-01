// smoke: content on the Title screen: problems chip, panel, MODDED tag (nothing shows when all is well)
// The Title screen's content chip, panel and MODDED tag (card space-game-m2b-content-ui, docs/MODDING.md 5.2; src/contentui.js).
// Each case runs the real game in headless Chrome from a throwaway copy of the folder with its own content.generated.js:
//   the real pack            nothing at all on the Title screen
//   a bad pack (modded)      the chip "CONTENT: 14 PROBLEMS", the MODDED tag, Settings at Content with the first 8 problems and "and N more"
//   modded, no problems      only the MODDED tag
// Screenshots go to tests/out/content-*.png. Run: node tests/contentui.mjs   (one Chrome at a time; about 30 seconds)
import { rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, shippedCore } from '../tools/build-content.mjs';
import { chromePool, sleep } from './cdp.mjs';
import { copyGame, ROOT } from './gamecopy.mjs';
import { newScreens, lines, screenPoint, pageText, has } from './settingsview.mjs'; // what a player reads on Settings and the Title, in the new look or the old

let failed = 0, n = 0;
const pool = chromePool(); // every case shares one Chrome (one turn at the test lock), each starting on a clean profile (tests/cdp.mjs goto)
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok  ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + detail + ')' : ''}`); } };
const REAL_CORE = shippedCore(); // the shipped pack's hash: the entries of the committed content.generated.js (its header says "sealed", docs/SMOKE.md 2)

// the Title scene's texts that start with a word, and what the content UI says about itself. The chip and the MODDED tag are canvas objects on the Title in both looks; the Settings panel (Content tab) is
// page text in the new look and canvas text in the old one (tests/settingsview.mjs reads whichever the player has)
const ui = async t => {
  const s = await t.ev(`(() => { const s = game.scene.getScene('Title'), u = s.contentUi, txt = s.children.list.filter(o => o.type === 'Text').map(o => o.text); return JSON.stringify({ chip: !!u.chip, tag: !!u.tag, open: u.isOpen(), texts: txt }); })()`).then(JSON.parse);
  s.panelTexts = s.open ? await lines(t) : [];
  return s;
};
// a GAP is something the old Settings screen said that the new one does not (card space-game-tests-old-screens): it is printed, never hidden, and it does not fail the run
const gap = (name, ok) => console.log(ok ? '  ok   ' + name + ' (the new screen has it now)' : '  GAP  ' + name);
// a real mouse click on a content-UI zone, found through the canvas (the page scales it to the window)
async function click(t, which) {
  const z = await t.ev(`(() => { const z = game.scene.getScene('Title').contentUi.${which}.zone; return { x: z.x, y: z.y }; })()`);
  const p = await screenPoint(t, 'Title', z.x, z.y); // the page scales and shifts the canvas (fill the window): the point is where the zone is on the screen
  await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await sleep(300);
}
async function clickAt(t, gx, gy) { // game coordinates
  const p = await screenPoint(t, 'Title', gx, gy);
  await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await sleep(300);
}
const keys = { P: [80, 'KeyP', 'p'], ESC: [27, 'Escape', 'Escape'], W: [87, 'KeyW', 'w'] };
async function press(t, k) {
  const [vk, code, key] = keys[k];
  await t.send('Input.dispatchKeyEvent', { type: 'keyDown', windowsVirtualKeyCode: vk, code, key });
  await sleep(80);
  await t.send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: vk, code, key });
  await sleep(250);
}
const isActive = (t, scene) => t.ev(`game.scene.isActive('${scene}')`);

async function open(name, dir) {
  console.log(name);
  const t = await pool.open('', dir);
  await t.waitFor(`!!(window.game && game.scene.isActive('Title') && game.scene.getScene('Title').contentUi)`, 25000, 'Title with the content UI');
  await sleep(2200); // the fade-in (700 ms) and the 500 ms before any key counts, so the screenshots are crisp
  return t;
}

const tmp = [];
try {
  // 1. the real pack: nothing at all
  {
    const t = await open('the real pack', ROOT);
    try {
      const s = await ui(t);
      check('no chip and no tag', !s.chip && !s.tag && !s.texts.some(x => /CONTENT|MODDED/.test(x)) && !has(await pageText(t), /content: \d|modded/i), JSON.stringify(s.texts));
      await press(t, 'P');
      // With nothing to show the content UI claims no key (src/contentui.js handleKey returns false for P), so P is any key: the Title says PRESS ANY KEY and start()
      // runs, as it has since this UI was made (60ad931). The old check asked whether the Title was still up 330 ms after the press, which is a race against the 280 ms
      // fade of go() (src/common.js), not a fact about P. What P owns is the panel: it must not open. The game starting is read from the flag go() sets at once.
      const afterP = await t.ev(`(() => { const s = game.scene.getScene('Title'); return { leaving: !!s.leaving, open: s.contentUi.isOpen(), claimed: s.contentUi.handleKey({ code: 'KeyP' }), settings: game.scene.isActive('Settings') }; })()`);
      // Since 9cb57d69 the Title starts a mode only on a deliberate choice (Enter or K, the arrows then Enter, a click on a panel), so P is no longer "any key": it neither opens the panel nor starts the game.
      check('P opens nothing when there is nothing to show (the content UI does not claim it), and it does not start the game either (a mode starts only on a deliberate choice)', afterP.open === false && afterP.claimed === false && afterP.settings === false && afterP.leaving === false, JSON.stringify(afterP));
      check('no console errors', t.errors.length === 0, t.errors.join(' | '));
    } finally { await t.close(); }
  }

  // 2. a bad pack that also differs from the shipped one: chip, tag, panel
  {
    const dir = copyGame('contentui'); tmp.push(dir);
    const made = build({ dir: join(ROOT, 'tests/fixtures/content-bad'), prefix: 'content/', out: join(dir, 'content.generated.js'), write: true, core: REAL_CORE });
    check('the bad pack is modded against the real core and has problems', made.modded && made.result.errors.length === 12);
    const t = await open('a bad, modded pack', dir);
    try {
      let s = await ui(t);
      check('the chip says how many problems', s.chip && s.texts.includes('CONTENT: 14 PROBLEMS'), JSON.stringify(s.texts.filter(x => /CONTENT/.test(x))));
      check('the MODDED tag is there', s.tag && s.texts.includes('MODDED'));
      check('the panel is closed at first', !s.open);
      await t.shot('content-chip');

      await click(t, 'chip');
      s = await ui(t);
      check('a click on the chip opens Settings at Content and does not start the game', s.open && (await isActive(t, 'Settings')) && !(await isActive(t, 'Station')));
      const NEW = await newScreens(t); // the new Content tab lists the first 4 problems (src/scrsettings.js), the old panel the first 8
      const rows = s.panelTexts.filter(x => /content\/|does not read/.test(x));
      check('the panel lists the first problems in plain words, one with a file, a line and what the game did', rows.length >= 4 && rows.length <= 8 && rows.some(x => x === 'content/missions/rescue.md, line 7: the description: "{rewrd}" is not a known placeholder here. Did you mean {reward}? Ignored.'), JSON.stringify(rows));
      if (NEW) check('it says how many problems there are', s.panelTexts.some(x => /^14 problems$/i.test(x)), JSON.stringify(s.panelTexts.slice(0, 6)));
      else check('it says how many more there are, and where to see them', s.panelTexts.some(x => /^and \d+ more, see the browser console\.$/.test(x)), JSON.stringify(s.panelTexts.slice(-3)));
      check('it says MODDED', s.panelTexts.some(x => /modded/i.test(x)));
      if (NEW) {
        // what the old panel said and the new tab does not (reported on card space-game-tests-old-screens): 14 problems, 4 listed, nothing about the other 10 or the console; nothing says the game started anyway
        gap('it says how many more there are, and where to see them ("and 10 more, see the browser console.")', s.panelTexts.some(x => /^and \d+ more, see the browser console\.$/.test(x)));
        gap('it says the game started anyway ("The game started anyway. What is listed here was ignored and the built-in value is used instead.")', s.panelTexts.some(x => x.includes('The game started anyway')));
      } else check('it says the game started anyway', s.panelTexts.some(x => x.includes('The game started anyway')));
      await t.shot('content-panel');

      await press(t, 'P');
      check('another key does not start the game while Settings is open', (await isActive(t, 'Settings')) && (await ui(t)).open && !(await isActive(t, 'Station')));
      await press(t, 'ESC');
      check('Esc closes it and the title runs again', (await isActive(t, 'Title')) && !(await ui(t)).open);
      await press(t, 'P');
      check('P opens it again', (await ui(t)).open);
      await press(t, 'ESC');
      await click(t, 'tag');
      check('the MODDED tag opens it too', (await ui(t)).open);
      await press(t, 'ESC');
      await clickAt(t, 640, 200);
      // Since 9cb57d69 a click on the empty title starts nothing (a click on a mode's panel does): the Title stays up.
      const started = await t.waitFor(`game.scene.isActive('Station')`, 1500, 'Station after a click').then(() => true).catch(() => false);
      check('a click on the empty title does not start the game (a mode starts only on a deliberate choice) and the Title stays up', !started && await t.ev(`game.scene.isActive('Title')`));
      check('no console errors', t.errors.length === 0, t.errors.join(' | '));
    } finally { await t.close(); }
  }

  // 3. modded with nothing wrong: only the tag
  {
    const dir = copyGame('contentui'); tmp.push(dir);
    const h = (await import('node:module')).createRequire(import.meta.url)('../src/content.js').hashOf('[]');
    writeFileSync(join(dir, 'content.generated.js'), `var CONTENT = { version: 1, hash: "${h}", core: "${REAL_CORE === h ? 'deadbeef' : REAL_CORE}", files: 0,\n  entries: [],\n  errors: []\n};\n`);
    const t = await open('modded, with no problems', dir);
    try {
      let s = await ui(t);
      check('only the MODDED tag shows, no chip', !s.chip && s.tag && s.texts.includes('MODDED') && !s.texts.some(x => /CONTENT:/.test(x)), JSON.stringify(s.texts.filter(x => /CONTENT|MODDED/.test(x))));
      await press(t, 'P');
      s = await ui(t);
      const NEW = await newScreens(t);
      check('P opens a panel that says the pack is modded and that nothing is wrong', s.open && !s.panelTexts.some(x => x.includes('The game started anyway')) && (NEW ? s.panelTexts.some(x => /^modded pack$/i.test(x)) && s.panelTexts.some(x => /no problems/i.test(x)) : s.panelTexts.some(x => x.includes('not running the shipped core pack'))), JSON.stringify(s.panelTexts));
      // the old panel said "this game is not running the shipped core pack" and both pack hashes ("Please say so in a bug report"); the new tab says "Modded pack" and has no hash anywhere (the mock says the hash is the hover text)
      if (NEW) { gap('it says the game is not running the shipped core pack', s.panelTexts.some(x => x.includes('not running the shipped core pack'))); gap('the pack hash is on the screen or in its hover text', has(await pageText(t), /[0-9a-f]{8}/) || (await t.ev(`!!document.querySelector('[title*="' + CONTENT_STATE.hash + '"]')`))); }
      await t.shot('content-modded');
      check('no console errors', t.errors.length === 0, t.errors.join(' | '));
    } finally { await t.close(); }
  }
} finally {
  tmp.forEach(d => rmSync(d, { recursive: true, force: true }));
}

await pool.close();
console.log(failed ? `\nCONTENT UI FAIL: ${failed} of ${n} checks failed` : `\nCONTENT UI PASS: ${n} checks`);
process.exitCode = failed ? 1 : 0;
