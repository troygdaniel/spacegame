// not in the smoke: one mission of the Campaign flown by hand as a player, in the real game (one Chrome, muted, through the test lock; card space-game-night-hunt-l2-l3)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// It boots the game with a save that stands at the mission, opens the ready room with K, reads the briefing (three screens), launches, and flies with the keys a player uses
// (the key rounds of 23 Nov 2026, cards space-game-keys-orders to space-game-keys3-select, then space-game-keys5-qwe: Q opens the cruiser list and a digit gives its row; W opens the fleet pick and a digit says who; the backslash and ] pick an enemy, E a friendly; Enter is the one order key;
// nothing clears (X is gone; form up is a row of a list); Z a missile (it was M until card space-game-missile-key-z), Enter the one order, the arrows to fly, the map on Tab, Space held; every code is read from the key table), then lets the autopilot carry the rest and writes down what the game says: the HUD line, the goal, the toasts.
//   node tests/camphunt-boot.mjs --level 2 --mission 1 [--secs 90] [--fight | --quickwin | --lose | --dock | --retreat | --panels | --replay]      the mission number is the one on the board (1 to 3)
// --replay: the mission before the next one is picked in the ready room as a REPLAY (Enter, Up, then R), briefed, flown (use --quickwin with it) and its debrief and the saved progress are read: the progress must not move
// --panels: every row of the lists the game has now given once in the flight (the key of the list the row is in, Down to the row, Enter), the target keys, who, the friendlies, E after each kind of pick, X, the power keys while the table has them, the missile, the map zoomed out to the whole system: what each one says (the toasts are written down at the end)
// --retreat: the wing is gone and the hull is at 30 percent: the HUD says where to retreat, the autopilot list's fast burn goes there, the dock list's dock row docks, the dock mends the hull (ore), Esc and the flight goes on
// --dock: after the burn, the dock list's dock row at the outpost of the mission (the ready room opens over the paused battle: its rows and words), then Esc and the flight goes on
// --lose: the cruiser is destroyed after the burn, with the wing out: the lost card, Enter (the mission again, from its brief), the pause card on Esc and its keys page on H, R from the pause
// --quickwin: the win is forced after the first seconds of flight (the score of the moment), to walk the cards that follow a mission quickly: the debrief, the level won card, the pick or the refit, the next level's room
// Without --fight the walk stops after the first 25 seconds of flight (keys, lists, map: well under five minutes); with it the mission is flown to its debrief and the ready room.
// Pictures go to HUNT_SHOTS (default ~/dev/spacegame-night/shots/hunt-*.png), never into the repository. Exit code 1 when a check fails or the game logged an error.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { launch, sleep } = await import('./cdp.mjs'); const { canvasListExpr } = await import('./canvashud.mjs');
const OUT = process.env.HUNT_SHOTS || join(homedir(), 'dev/spacegame-night/shots'); mkdirSync(OUT, { recursive: true });
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const LEVEL = Number(arg('level', 2)), MISSION = Number(arg('mission', 1)), SECS = Number(arg('secs', 90)), FIGHT = process.argv.includes('--fight'), QUICK = process.argv.includes('--quickwin'), LOSE = process.argv.includes('--lose'), DOCK = process.argv.includes('--dock'), RETREAT = process.argv.includes('--retreat'), PANELS = process.argv.includes('--panels'), REPLAY = process.argv.includes('--replay');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const note = s => console.log('  note ' + s);
const VK = { KeyQ: 81, KeyE: 69, KeyR: 82, KeyT: 84, KeyP: 80, KeyW: 87, KeyO: 79, KeyF: 70, KeyG: 71, KeyA: 65, KeyD: 68, KeyS: 83, KeyX: 88, KeyI: 73, KeyU: 85, KeyJ: 74, KeyK: 75, KeyL: 76, KeyM: 77, KeyZ: 90, Comma: 188, Period: 190, Backslash: 220, BracketLeft: 219, BracketRight: 221, Backspace: 8, Digit0: 48, Digit1: 49, Digit2: 50, Digit3: 51, Digit4: 52, Digit5: 53, Digit6: 54, Digit7: 55, Digit8: 56, Digit9: 57, Enter: 13, Escape: 27, Tab: 9, Space: 32, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, ShiftLeft: 16, Equal: 187, Minus: 189 };

const t = await launch('', ROOT);
try {
  const j = async e => JSON.parse(await t.ev(`JSON.stringify(${e}) ?? 'null'`)), HUB = `game.scene.getScene('CampHub')`, S = `game.scene.getScene('Campaign')`;
  const kd = (code, mods = 0) => ({ windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code], code, key: code === 'Space' ? ' ' : code === 'Semicolon' ? ';' : /^(Enter|Backspace|Arrow)/.test(code) ? code : code.replace(/^(Key|Digit)/, '').toLowerCase(), modifiers: mods });
  const key = async (code, wait = 50, mods = 0) => { await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(code, mods))); await t.run(wait); await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(code, mods))); await t.run(wait); };
  const hold = async (code, ms) => { await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, kd(code))); await t.run(ms); await t.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, kd(code))); await t.run(50); };
  const snap = async name => { for (let i = 0; i < 2; i++) { const r = await t.send('Page.captureScreenshot', { format: 'png' }, { retry: true }); if (i) writeFileSync(join(OUT, `hunt-${LEVEL}${MISSION}-${name}.png`), Buffer.from(r.data, 'base64')); await t.run(34); } console.log('  picture hunt-' + LEVEL + MISSION + '-' + name); };
  const settle = async (expr, tries = 60) => { for (let i = 0; i < tries; i++) { if (await j(`!!(${expr})`)) return true; await sleep(60); await t.run(100); } return false; };
  const shown = () => j(`(() => { const s = ${HUB}; return s.bf ? s.bf.text.filter(o => o.text).map(o => o.text).concat(s.bf.map.filter(o => o.text).map(o => o.text)) : Object.keys(s.slots).map(k => s.slots[k]).filter(o => o.visible && o.text).map(o => o.text); })()`);
  const hud = () => j(`(() => { const s = ${S}; const out = []; if (s.hud) Object.keys(s.hud).forEach(k => { const o = s.hud[k]; if (o && o.text && o.visible !== false) out.push(k + '=' + String(o.text).replace(/\\n/g, ' / ')); }); return out; })()`);
  const card = () => j(`(${S}.card || []).filter(o => o.text).map(o => o.text).join(' | ')`);
  const state = () => j(`({ mode: ${S}.mode, result: ${S}.camp.result, t: Math.round(${S}.camp.t / 1000), clock: Math.round(campMissionClock(${S}.camp)), obj: campObjective(${S}.camp), hull: Math.round(${S}.camp.carrier.hp), shield: Math.round(${S}.camp.shield), aliens: campAliens(${S}.camp).length, wing: campWing(${S}.camp).length, x: Math.round(${S}.camp.carrier.x), y: Math.round(${S}.camp.carrier.y) })`);

  // an order is given through the list its row is in (cards one-list-keys and list-shortcuts): that list's own key (Q W E R, P O I U), Down to the row, Enter; a list with no key of its own (the stances) is opened from its parent:
  // the parent's key, Down to the part's row, Enter. The list is read from the key table (campKeyVia) and the row's place from the list of THIS mission in the page, never a letter or a number written here
  // listWay(row): { list, keys: [[the key to press, how many Downs after it], ...] }, or null when the row is not in this mission's list;   listGo(row): the list open with the highlight on the row (not given);   listOrder(row): and Enter
  const listWay = row => j(`(() => { const C = ${S}.camp, id = ${JSON.stringify(row)}, p = campKeyVia(id); if (!p) return null; const at = campPanelList(C, p.id).findIndex(r => r.id === id); if (at < 0) return null;
    if (p.code) return { list: p.id, keys: [[p.code, at]] };
    const up = campKeyList(p.parent), pat = up ? campPanelList(C, up.id).findIndex(r => r.open === p.id) : -1; return up && up.code && pat >= 0 ? { list: p.id, keys: [[up.code, pat], ['Enter', at]] } : null; })()`);
  const listGo = async row => {
    if ((await j(`${S}.mode`)) !== 'play') return false; // a card has the keys: Enter would be the card's
    const way = await listWay(row); if (!way) return false; // the row is not in this mission's list
    for (let n = 0; n < 6 && (await j(`campPanelOpen(${S}.pn)`)); n++) await key('Escape'); // Esc goes back ONE step (a target sub-list to its list, a list a row opened to Q or P; a list its own key opened closes): pressed until every list is closed (it pauses only when none is open)
    NUM = 0; for (const [code, downs] of way.keys) { await key(code); if (await j(`campPanelNumbered(${S}.pn)`)) { NUM = downs + 1; continue; } const cur = await j(`${S}.pn.at`), n = await j(`(() => { const o = campPanelOpen(${S}.pn); return o ? campPanelList(${S}.camp, o).length : 0; })()`); for (let i = 0, d = n ? ((downs - cur) % n + n) % n : 0; i < d; i++) await key('ArrowDown'); } // a list can open with its highlight on its first usable row (start: 'usable', All squads): Down only the difference
    return true;
  };
  // The keys of the flight, read from the key table (CAMP_KEYS), never a letter written here: the nearest threat, the next and the last enemy, who, the friendlies, and the one order key (Enter)
  const ck = id => j(`campKeyCodes(${JSON.stringify(id)})[0] || ''`);
  const closeLists = async () => { for (let n = 0; n < 6 && (await j(`campPanelOpen(${S}.pn)`)); n++) await key('Escape'); }; // Esc is pressed only while a list is open: with none open it would pause
  // Orders that are no row of a list in the game now (the key rounds of 23 Nov 2026, cards space-game-keys-orders to space-game-keys3-select: the fleet, all-squads, ship, power, autopilot lists are switched off; the one order list is the cruiser's, on Q, and W opens the fleet pick: card space-game-keys5-qwe):
  //   launch: nothing to press (the pilots start the mission out);   attack: the backslash picks the nearest threat, the order key (Enter since card space-game-keys6-enter) sends all pilots at it;   burn, burntarget: the Fly rows of the cruiser list (Fly to the goal burns by itself on a long clear leg);
  //   dock: while no keyed list has its row, the order as the strip's word gives it (said in a note).   Anything else with no row: left out, false
  const noRow = async row => {
    if (row === 'launch') return true;
    if (row === 'attack') { const near = await ck('near'), eng = await ck('order'); if (!near || !eng) return false; await closeLists(); await key(near); await key(eng); return true; }
    if (row === 'burn' || row === 'burntarget') return (await listWay(row === 'burn' ? 'goal' : 'target')) ? listOrder(row === 'burn' ? 'goal' : 'target') : false;
    if (row === 'dock') { const r = await j(`campOrder(${S}.camp, 'dock', '', 'strip')`); note('(the dock has no key and no row now: the order was given as the strip gives it: ' + JSON.stringify(r).slice(0, 160) + ')'); return !!(r && r.ok); }
    return false;
  };
let NUM = 0; // the digit of the row the last list walk went to, when its list is a numbered one (0: a list with a highlight)
  const listOrder = async row => {
    if ((await j(`${S}.mode`)) === 'play' && !(await listWay(row))) return noRow(row);
    if (!(await listGo(row))) return false; await key(NUM ? 'Digit' + NUM : 'Enter'); // a NUMBERED list (the cruiser list, on Q: card space-game-s-list-numbers) has no highlight and takes neither the arrows nor Enter: it is opened, and the row's digit gives the order (NUM); Enter would give the one order (card space-game-keys6-enter)
    if (await j(`!!${S}.pn.pick`)) await key(NUM ? 'Digit1' : 'Enter'); // a row that needs a target (Attack, Escort, Mine ore) with several to choose from opens a target sub-list (src/camppick.js): Enter takes the highlighted one, the nearest; one candidate is taken at once, none: as it always was
    for (let n = 0; n < 6 && (await j(`campPanelOpen(${S}.pn)`)); n++) await key('Escape'); // an order that is refused leaves the list open, and so does a power row: Esc until it is closed, the keys go back to the ship
    return true;
  };
  const listDrawn = () => j(canvasListExpr(S)); // the open list as drawn: with the page HUD (the default) a panel of the page, else the canvas's (card space-game-boots-fill-screens, after space-game-lists-panel-look)
  const listRows = async () => (await listDrawn()).rows.map(r => r.name + (r.suffix ? ' [' + r.suffix + ']' : '')); // the rows of the open list as they are drawn (src/campanelsdraw.js)
  await t.waitFor(`!!(window.game && game.scene.isActive('Title'))`, 30000, 'the title'); await t.clock(); await t.run(900);
  await t.ev('CAMP.flags.starthale = false'); // (a battle starts with Troy flying Hale since card space-game-start-as-hale-launch-from-cruiser; this suite flies and watches the cruiser, so it keeps the old start: the N switch Start as Hale off, as tests/campaign.mjs pins its other N rows)
  const res = { score: 2000, bonuses: ['swift'], t: 100, hull: 800, lost: 0, tries: 1 }, results = {};
  for (let l = 1; l <= LEVEL; l++) for (let m = 1; m <= 3; m++) if (l < LEVEL || m < MISSION) results[l + '.' + m] = res;
  const techs = LEVEL === 1 ? [] : LEVEL === 2 ? ['shield'] : ['shield', 'plating'];
  await t.ev(`localStorage.setItem('longhaul.campaign', ${JSON.stringify(JSON.stringify({ level: LEVEL, mission: MISSION - 1, techs, ore: 60, bonus: { fighters: 0, escorts: 0 }, results }))})`);
  await key('KeyK');
  check('K on the title opens the ready room', await settle(`game.scene.isActive('CampHub') && ${HUB}.player`));
  await t.run(900); note('board: ' + (await shown()).join(' | ').slice(0, 600)); await snap('1-board');
  if (REPLAY) { await key('Enter'); await t.run(500); await key('ArrowUp'); await key('KeyR'); } else await key('Enter'); // the board's overlay (Enter), the mission before the next (Up), R picks it as a replay and opens its briefing (card space-game-ready-room-simple)
  await t.run(700);
  for (let s = 0; s < 3; s++) {
    const b = await shown(); note('briefing screen ' + (s + 1) + ': ' + b.join(' | ').slice(0, 900)); await snap('2-brief-' + (s + 1));
    if (s < 2) { await key('Enter'); await t.run(500); }
  }
  await key('KeyL'); // L launches from any screen of the briefing (Enter goes on to the next one: the ready room is four rows and an overlay now, card space-game-ready-room-simple)
  const warp = await settle(`game.scene.isActive('CampWarp')`, 30);
  note('warp cinematic for this start: ' + warp);
  if (warp) { await t.run(1500); await snap('3-warp'); await key('Enter'); }
  check('the Campaign scene starts on the mission', await settle(`game.scene.isActive('Campaign') && ${S}.camp`, 200)); // (the fade out of the room and in to the flight takes a few seconds of the stepped clock)
  for (let i = 0; i < 4 && (await j(`${S}.mode`)) !== 'play'; i++) { note('mode ' + await j(`${S}.mode`) + ': ' + await card()); await snap('4-card-' + i); await key('Enter'); await t.run(700); }
  check('the battle is in play', (await j(`${S}.mode`)) === 'play');
  await t.ev(`(() => { window.__toasts = []; const t0 = toast; toast = function (sc, text) { try { window.__toasts.push(Math.round((sc.camp ? sc.camp.t : 0) / 1000) + 's  ' + String(text).replace(/\\n/g, ' / ')); } catch (e) { /* the log only */ } return t0.apply(this, arguments); }; return 1; })()`); // what the game tells the player, in order
  await t.run(900); await snap('5-flight'); note('HUD: ' + (await hud()).join(' | ').slice(0, 700)); note('state: ' + JSON.stringify(await state()));

  // keys a player uses
  const x0 = await j(`${S}.camp.carrier.x`), y0 = await j(`${S}.camp.carrier.y`), r0 = await j(`${S}.camp.carrier.rot`);
  await hold('ArrowUp', 1500); const x1 = await j(`${S}.camp.carrier.x`), y1 = await j(`${S}.camp.carrier.y`); // the arrows fly (no letter does)
  check('Up thrusts the cruiser', Math.hypot(x1 - x0, y1 - y0) > 5, 'moved ' + Math.round(Math.hypot(x1 - x0, y1 - y0)) + ' px');
  await hold('ArrowRight', 600); check('Right turns it', Math.abs((await j(`${S}.camp.carrier.rot`)) - r0) > 0.05);
  await hold('ArrowLeft', 600);
  await key('KeyM'); await t.run(500); await snap('6-map'); note('map open: ' + await j(`!!(${S}.map && ${S}.map.open) || !!${S}.mapOpen`)); await key('KeyM'); await t.run(300);
  check('no list is on the screen until its key is pressed (nothing at all: no target is picked, so the corner is empty)', (await j(`campPanelOpen(${S}.pn)`)) === '' && (await listDrawn()).head === '' && (await listDrawn()).rows.length === 0); await snap('7-no-list');
  const keyed = await j(`CAMP_PANELS.panels.filter(p => p.code && !p.off && p.id !== 'friends').map(p => [p.code, p.id, p.key + '   ' + p.title, p.parent || '', !!p.numbers])`); // the lists that have a key of their own in the game now: the cruiser's (Q) and the fleet pick (W: card space-game-keys5-qwe); the friends pick (E: card space-game-keys8-e-digit) opens only with a ship you protect in the level, so this walk of the home level leaves it out; the old lists are deleted
  check('the key table has the cruiser list on a key of its own, and every list key is one this walk can press', keyed.some(x => x[1] === 'cruiser') && keyed.every(x => VK[x[0]]), keyed.map(x => x[0] + ':' + x[1]).join());
  for (const [k, id, title, parent, numbered] of keyed) { // each list: its key opens it directly at the first row (from no list), Up goes round to the last row (a long list scrolls), its key closes it; a numbered list has no heading and no highlight (its digits do its rows and the arrows fly: card space-game-s-list-numbers)
    await key(k); await t.run(500); await snap('7-list-' + id); const head = (await listDrawn()).head, n = await j(`campPanelList(${S}.camp, ${JSON.stringify(id)}).length`); note(id + ' list: ' + head + ' / ' + (await listRows()).join(' | '));
    // (a pilot's row is compared by the name SHOWN, campSelLabel's: the page's ship panel says the characters' names, Hale Noor Pim, now the chatter is on by default; the canvas list's own label is the table's Wedge Kara Apollo)
    const L = await listDrawn(), pickLabels = await j(`campPanelList(${S}.camp, ${JSON.stringify(id)}).slice(0, 3).map(r => (r.who && r.who !== 'all' && typeof campSelLabel === 'function' ? campSelLabel(r.who) : r.label))`), shipLines = await j(`(document.querySelector('.ph-ship') ? document.querySelector('.ph-ship').innerText : '').split('\\n').map(x => x.trim()).filter(Boolean)`); // a numbered list the page draws in its list panel (the Q list) has its foot; the fleet pick is drawn by its corner, in the ship panel: the number and the name, row by row, with no heading
    const inShip = pickLabels.length > 0 && pickLabels.every((lb, n) => { const at = shipLines.indexOf(String(n + 1)); return at >= 0 && shipLines[at + 1] === lb; });
    check(k.slice(3) + ' opens the ' + id + (numbered ? ' list under its corner\'s title (no heading, no counter; its foot says the digits do a row, or the row beside the page\'s left panel numbers its chips 1, 2, 3 ... (card space-game-orders-f2-q-row), or the page\'s ship panel numbers its rows)' : ' list at its first row, headed ' + title), (await j(`campPanelOpen(${S}.pn)`)) === id && (await j(`${S}.pn.at`)) === 0 && (numbered ? L.head === '' && (/1.\d\s+does a row/.test(L.keys) || (L.row === true && L.rows.length > 0 && L.rows.every((r, i) => r.digit === String(i + 1))) || (!L.page && inShip)) : L.head === title), L.head + ' / ' + L.keys + ' ' + JSON.stringify(shipLines).slice(0, 200));
    await key('ArrowUp'); await t.run(500); await snap('7-list-' + id + '-end'); note(id + ' list, the end: ' + (await listRows()).join(' | '));
    if (numbered) check('Up leaves the ' + id + ' list alone: the arrows fly, the list has no highlight to move', (await j(`campPanelOpen(${S}.pn)`)) === id && (await j(`${S}.pn.at`)) === 0);
    else check('Up from the first row goes round to the last (' + n + ' rows)', (await j(`${S}.pn.at`)) === n - 1 && (await j(`${S}.pn.top`)) === Math.max(0, n - (await j('CAMP_PANELS.show'))));
    const steps = await j(`!!campPanelDef(${JSON.stringify(id)}).step`), sel0 = await j(`${S}.camp.sel || 'all'`); // a list whose key STEPS (the fleet pick since card space-game-keys7-trim: each W is the next pilot and the pick stays open), read from the table
    await key(k); await t.run(300);
    if (steps) { check(k.slice(3) + ' again steps who and keeps the ' + id + ' list open', (await j(`campPanelOpen(${S}.pn)`)) === id && (await j(`${S}.camp.sel || 'all'`)) !== sel0, sel0 + ' -> ' + await j(`${S}.camp.sel || 'all'`)); const sel1 = await j(`${S}.camp.sel || 'all'`); await key('Digit4'); await t.run(200); check('4 does nothing: the digit left the pick (card space-game-keys8-e-digit item 5), who stays', (await j(`${S}.camp.sel || 'all'`)) === sel1); }
    else check(k.slice(3) + ' again closes it', (await j(`campPanelOpen(${S}.pn)`)) === '');
    await closeLists();
  }
  // the autopilot: the cruiser list's "Fly to the goal" (Q and its digit): it burns by itself on a long clear leg with the pilots aboard, and flies at regular speed with them out (the fast burn rows have no way in: card space-game-keys2-cruiser)
  await listOrder('burn'); await t.run(1500);
  note('after the fast burn row: nav ' + await j(`JSON.stringify(${S}.camp.nav || null)`).then(v => String(v).slice(0, 160)) + ' state ' + JSON.stringify(await state()));
  await t.run(9000); const st1 = await state(); note('9 s later: ' + JSON.stringify(st1)); await snap('9-arrived'); note('HUD: ' + (await hud()).join(' | ').slice(0, 700));

  if (PANELS) {
    let mark = 0; const say = async what => { await t.run(300); const all = await j('window.__toasts'); note(what + ' -> ' + (all.slice(mark).join(' || ') || '(no toast)')); mark = all.length; };
    // every key of the flight and every row of the lists the game has now, once: the cruiser list's rows (Q), the target keys (the backslash, ]), the fleet pick (W and a digit), the friendlies (E), the order key (Enter) after each kind of pick, form up (its row), the missile and the reload, the power keys while the table has them.
    // A list of [what to do, what it is]: a string is a direct key (its code read from the key table), [row] is an order given through the list it is in (or as noRow gives it)
    const via = async row => { const w = await listWay(row); return w ? w.keys.map(k => k[0].replace(/^Key/, '') + (k[1] ? ', Down x ' + k[1] : '')).join(', ') + ', Enter' : '(no row: see the notes)'; }; // the keys of an order as they were pressed
    const CK = {}; for (const id of ['near', 'hostiles', 'who', 'friendlies', 'order', 'missile', 'reload', 'shields', 'engines', 'weapons']) CK[id] = await ck(id); // one key each (cards space-game-keys5-qwe and space-game-keys6-enter): W the fleet pick (then a digit: 1 2 3 a pilot, 4 all pilots), Enter the order, E the friendlies, ] the hostiles, M a missile, R a missile to build; none steps back, none clears ([ and X do nothing), and O P X are free
    const FORM = await j(`(() => { const C = ${S}.camp; for (const p of CAMP_PANELS.panels) { const r = campPanelList(C, p.id).find(r => r.formup); if (r) return r.id; } return null; })()`); // the Form up on me row, from the lists of this mission: the fleet pick's fifth (W, 5) on main fe1d31eb, a row of the Q list after card space-game-keys7-trim; null: no list has it
    note('keys from the table: ' + JSON.stringify(CK));
    check('the key table has the nearest threat, the hostiles, who (the fleet pick), the friendlies, the one order key, the missile and the reload, no clear key, and this walk can press them', !(await ck('clear')) && ['near', 'hostiles', 'who', 'friendlies', 'order', 'missile', 'reload'].every(id => CK[id] && VK[CK[id]]), JSON.stringify(CK));
    const done = [], acts = [[['fmine'], 'mine ore'], [CK.near, 'the nearest threat'], [CK.order, 'the order key with an enemy picked: attack it'], [CK.hostiles, 'the hostiles key: the nearest enemy first'], [CK.hostiles, 'the hostiles key again: the next one out'], [CK.who, 'the fleet key: it opens the pick, numbered (each press steps who since card space-game-keys7-trim)'], ['Digit1', '1 in the fleet pick: the first pilot is who'], [CK.order, 'the order key with one pilot as who'], [CK.who, 'the fleet key again'], ['Digit2', '2 in the fleet pick: the second pilot'],
      [CK.friendlies, 'the friendlies key (it replaces the enemy: one target is held)'], [CK.order, 'the order key with a friendly picked: guard it'], [CK.friendlies, 'the friendlies key again'], [['target'], 'fly to the target'], [CK.who, 'the fleet key'], ['Digit3', '3 in the fleet pick: the third pilot']].concat(FORM ? [[[FORM], 'form up on me, at once (the held target stays held; there is no X and no empty stop)']] : []).concat([[CK.missile, 'the missile key: a missile at the target'], [CK.reload, 'the reload key: one missile queued to build, for ore'],
      [['emergency'], 'emergency shields'], [['blink'], 'the warp blink (no row while it is switched off: card space-game-keys7-trim)'], [['dock'], 'dock (away from it)']])
      .concat(CK.shields ? [[CK.shields, 'a pip to the shields'], [CK.engines, 'a pip to the engines'], [CK.weapons, 'a pip to the weapons']] : [])
      .concat([['Digit1', '1 with no list open (no key of the flight)'], ['KeyX', 'X (no key of the flight: clear is gone)'], ['KeyG', 'G (no key of the flight: there is no guard key)'], ['BracketLeft', '[ (no key of the flight: the friendlies are on E)']]);
    for (const [act, what] of acts) {
      mark = await j('window.__toasts.length');
      if (typeof act === 'string') { if (!act) { note(what + ': (no key in the table)'); continue; } await key(act); if (/^Digit/.test(act)) await closeLists(); // (a digit the fleet pick refuses leaves it open: closed, so the next key is the flight's)
        await say(act.replace(/^Key/, '') + ': ' + what + ' [who ' + (await j(`${S}.camp.sel || 'all'`)) + ', enemy ' + ((await j(`${S}.camp.tgt`)) || 'none') + ', friendly ' + ((await j(`${S}.camp.fsel`)) || 'none') + ']'); }
      else { done.push(act[0]); const keys = await via(act[0]), gave = await listOrder(act[0]); await say(keys + ': ' + what + (gave ? '' : ' (not given: the row is left out of this mission\'s list, or was refused)')); }
      await t.run(1200);
    }
    check('a digit with no list open and a key that is no key of the table (1 X G [) opened no list', (await j(`campPanelOpen(${S}.pn)`)) === '');
    for (const id of await j(`CAMP_PANELS.panels.filter(p => !p.off && (p.code || p.parent)).map(p => p.id)`)) for (const r of await j(`campPanelList(${S}.camp, ${JSON.stringify(id)}).map(r => ({ id: r.id, label: r.label, open: r.open || '', stay: !!r.stay }))`)) { // the rows of the lists that are on and were not given above, but for the one that flies to the goal: it was given before. A row that opens a part gives no order: its part's rows are given
      if (r.open || done.indexOf(r.id) >= 0 || r.id === 'goal' || r.id === 'burn') continue;
      if (!(await listWay(r.id))) continue; // no key reaches it
      mark = await j('window.__toasts.length'); const keys = await via(r.id); await listOrder(r.id); await say(keys + ': ' + r.label + ' (the ' + id + ' list)'); await t.run(600);
    }
    await closeLists();
    mark = await j('window.__toasts.length'); await key(CK.missile); await say('the missile key, with no list open (nothing big in reach)');
    await key('KeyM'); await t.run(400); for (let i = 0; i < 8; i++) await key('Minus', 30); await t.run(900); await snap('12-map-whole'); for (let i = 0; i < 8; i++) await key('Equal', 30); await t.run(400); await snap('13-map-zoom'); await key('KeyM'); await t.run(300); // - zooms the map out to the whole system, = back in; Tab closes it (the zoom reset is Q, which over the map closes the map and opens the cruiser list: not pressed here)
    note('mode after the map: ' + await j(`${S}.mode`));
  }
  if (RETREAT) {
    await t.ev(`(() => { const C = ${S}.camp; C.ships.filter(u => u.team === 'earth' && u.kind !== 'carrier').forEach(u => { u.hp = 0; }); C.bay.fighters = 0; C.bay.escorts = 0; C.carrier.hp = Math.round(C.carrier.maxHp * 0.3); return 1; })()`); await t.run(900);
    note('HUD at 30 percent, no wing: ' + (await hud()).filter(x => /^(post|obj|arrow|bay|hull)=/.test(x)).join(' | ')); await snap('11-low');
    await listOrder('burn'); await t.run(1500); note('nav now: ' + await j(`JSON.stringify(${S}.camp.nav || null)`).then(v => String(v).slice(0, 200)));
    for (let i = 0; i < 12 && (await j(`!!(${S}.camp.nav && ${S}.camp.nav.on)`)); i++) await t.run(2000);
    note('after the burn: ' + JSON.stringify(await state()) + ' | ' + (await hud()).filter(x => /^(post|obj|arrow)=/.test(x)).join(' | ')); await snap('12-there');
    await listOrder('dock'); await settle(`game.scene.isActive('CampHub')`, 30); await t.run(900);
    note('docked: ' + (await shown()).join(' | ').slice(0, 900)); await snap('13-docked-low');
    await key('Digit2'); await t.run(700); note('repair page: ' + (await shown()).join(' | ').slice(0, 600)); await snap('13b-repair-page');
    await key('KeyR'); await t.run(900); note('after R on the repair page: ' + (await shown()).join(' | ').slice(0, 500) + ' | hull ' + await j(`Math.round(${S}.camp.carrier.hp)`) + ' ore ' + await j(`Math.floor(${S}.camp.ore)`)); await snap('14-mended');
    await key('Escape'); await t.run(900); note('after Esc: mode ' + await j(`${S}.mode`) + ' docked ' + await j(`${S}.docked`) + ' hull ' + await j(`Math.round(${S}.camp.carrier.hp)`));
  }
  if (DOCK) {
    note('outposts: ' + await j(`campOutposts(${S}.camp.level).map(o => o.id + ' ' + o.name + ' ' + Math.round(campDist(${S}.camp.carrier, o))).join(' | ')`));
    await t.ev(`(() => { const C = ${S}.camp, o = campOutposts(C.level).slice().sort((a, b) => campDist(C.carrier, a) - campDist(C.carrier, b))[0]; C.carrier.x = o.x + (o.r || 60) + 120; C.carrier.y = o.y; C.carrier.vx = 0; C.carrier.vy = 0; return 1; })()`); await t.run(600); // the cruiser beside the nearest outpost (the arrival circle is 300 km wide: the relay is 250 km off)
    await t.run(500); if (await listGo('dock')) { await t.run(400); await snap('11-dock-list'); await closeLists(); } else note('(no keyed list has the dock row now: no picture of it)'); note('dock list dock row: ' + await j(`(typeof campPanelRows === 'function' ? campPanelRows(${S}.camp, (campKeyVia('dock') || {}).id) : []).filter(r => r.id === 'dock').map(r => JSON.stringify(r)).join(' ')`).then(v => String(v).slice(0, 300)));
    await listOrder('dock'); await settle(`game.scene.isActive('CampHub')`, 30); await t.run(900);
    note('docked: ' + (await shown()).join(' | ').slice(0, 800)); await snap('12-docked');
    await key('Escape'); await t.run(900);
    note('after Esc: Campaign ' + await j(`game.scene.isActive('Campaign')`) + ' hub ' + await j(`game.scene.isActive('CampHub')`) + ' mode ' + await j(`${S}.mode`) + ' docked ' + await j(`${S}.docked`));
    await t.run(1200); await snap('13-undocked'); note('HUD: ' + (await hud()).join(' | ').slice(0, 400));
  }
  if (LOSE) {
    await listOrder('launch'); await t.run(2500);
    await t.ev(`(() => { const C = ${S}.camp; campHurt(C, C.carrier, 99999, 'alien-0'); return 1; })()`);
    await settle(`${S}.mode === 'lost'`, 60); note('lost card: ' + await card()); await snap('11-lost');
    await key('Enter'); await t.run(1500);
    note('after Enter on the lost card: scene ' + await j(`['CampHub', 'Campaign', 'Title', 'CampWarp'].filter(k => game.scene.isActive(k)).join()`) + ' mode ' + await j(`${S}.mode`) + ' via ' + await j(`${S}.via`));
    for (let i = 0; i < 3 && (await j(`${S}.mode`)) !== 'play'; i++) { note('card: ' + await card()); await snap('12-retry-' + i); await key('Enter'); await t.run(900); }
    check('the mission is flown again, in play, with the hull whole', (await j(`${S}.mode`)) === 'play' && (await state()).hull === (await j(`${S}.camp.carrier.maxHp`)), JSON.stringify(await state()));
    await t.run(900); note('HUD after the retry: ' + (await hud()).join(' | ').slice(0, 500));
    await key('Escape'); await t.run(500); note('pause: ' + await j(`['Pause', 'Campaign'].filter(k => game.scene.isActive(k)).join()`) + ' | ' + await j(`(game.scene.getScene('Pause').children ? game.scene.getScene('Pause').children.list.filter(o => o.text).map(o => o.text) : [])`).then(v => String(v).slice(0, 600))); await snap('13-pause');
    await key('KeyH'); await t.run(500); await snap('14-keys-page'); await key('Escape'); await t.run(300); await key('Escape'); await t.run(300);
    note('after Esc Esc: ' + await j(`['Pause', 'Campaign', 'Title'].filter(k => game.scene.isActive(k)).join()`) + ' mode ' + await j(`${S}.mode`));
  }
  if (QUICK) {
    await t.ev(`(() => { const C = ${S}.camp; C.result = 'won'; C.why = 'quick'; C.score = campScore(C); ${S}.missionWon(); return 1; })()`);
    await settle(`${S}.mode === 'debrief'`, 60); note('debrief: ' + await card()); await snap('11-debrief');
    for (let i = 0; i < 8 && (await j(`game.scene.isActive('Campaign')`)); i++) {
      const m = await j(`${S}.mode`); note('Enter on mode ' + m + ' (' + (await card()).slice(0, 300) + ')'); await snap('12-card-' + i);
      if (m === 'pick') await key('Digit1'); else if (m === 'refit') { await key('Digit1'); await t.run(300); await key('Enter'); } else await key('Enter'); // the refit: the tech is marked with its digit, Enter takes it
      await t.run(1200);
    }
    const sv = await j(`JSON.parse(localStorage.getItem('longhaul.campaign'))`); note('save: ' + JSON.stringify({ level: sv.level, mission: sv.mission, techs: sv.techs, ore: sv.ore, bonus: sv.bonus, revealed: sv.revealed, results: Object.keys(sv.results || {}).join() }));
    const where = await j(`['CampHub', 'Campaign', 'Title', 'CampWarp'].filter(k => game.scene.isActive(k)).join()`); note('then the scene is ' + where);
    if (where === 'CampHub') { await t.run(900); note('hub board: ' + (await shown()).join(' | ').slice(0, 700)); await snap('13-hub-next'); await key('Enter'); await t.run(700); note('next briefing: ' + (await shown()).slice(0, 12).join(' | ').slice(0, 500)); await snap('14-next-brief'); }
  }
  if (FIGHT) {
    await listOrder('launch'); await t.run(800); // the wing out
    const drive = async secs => {
      for (let s = 0; s < secs; s += 5) {
        await t.ev(`(() => { const C = ${S}.camp; if (C.result) return 0; const g = campNavGoal(C); if (g) { const row = campNavRows(C).find(r => r.id === 'goal') || g; if (!C.nav || !C.nav.on) campNavGo(C, row); } ${S}.k.SPACE = { isDown: campAliens(C).some(u => Math.hypot(u.x - C.carrier.x, u.y - C.carrier.y) < 700) }; return 1; })()`);
        if (!drive.mapped && (await j(`campAliens(${S}.camp).length`)) > 0) { // the first raid is on: the Tab map in a fight (its list, its legend, its marks) and the ship computer's view of it
          drive.mapped = true; await key('KeyM'); await t.run(500); await snap('9-map-in-raid');
          note('map rows in the raid: ' + await j(`campNavRows(${S}.camp).map(r => r.group + ':' + r.name).join(' | ')`).then(v => String(v).slice(0, 700)));
          note('map legend: ' + await j(`(${S}.mp && ${S}.mp.legend ? [].concat(${S}.mp.legend).filter(o => o && o.text).map(o => o.text).join(' | ') : (${S}.mp ? Object.keys(${S}.mp).join() : 'no map'))`).then(v => String(v).slice(0, 500)));
          note('ship computer is told: ' + await j(`campSummary(${S}.camp)`).then(v => String(v).slice(0, 700)));
          await key('KeyM'); await t.run(300);
        }
        if (s % 10 === 5) await listOrder('attack'); // attack
        await t.run(5000);
        if ((s + 5) % 20 === 0) await snap('fight-' + (s + 5)); // a picture every 20 s of the fight: the pirates, the neutral miners, the wing
        if (s % 15 === 10) { const q = await state(); note('t+' + (s + 5) + ': ' + JSON.stringify(q) + ' | HUD ' + (await hud()).filter(x => /goal|obj|toast|say/i.test(x)).join(' | ').slice(0, 300)); }
        if (await j(`${S}.camp.result || ${S}.mode !== 'play'`)) break;
      }
    };
    await drive(SECS); await settle(`${S}.mode === 'debrief' || ${S}.mode === 'lost'`, 60); await snap('10-after');
    note('TOASTS: ' + (await j('window.__toasts')).join(' || '));
    const st = await state(); note('state: ' + JSON.stringify(st));
    check('the mission was won by play (the debrief is up)', st.mode === 'debrief', JSON.stringify(st));
    if (st.mode === 'debrief') {
      note('debrief: ' + await card()); await snap('11-debrief');
      await key('Enter'); await t.run(1500);
      const where = await j(`['CampHub', 'Campaign', 'Title'].filter(k => game.scene.isActive(k)).join()`);
      note('after the debrief Enter: scene ' + where + (where === 'Campaign' ? ' mode ' + await j(`${S}.mode`) : ''));
      if (where === 'Campaign') { for (let i = 0; i < 4 && (await j(`game.scene.isActive('Campaign')`)) && (await j(`${S}.mode`)) !== 'end'; i++) { note('mode ' + await j(`${S}.mode`) + ': ' + await card()); await snap('12-card-' + i); await key('Enter'); await t.run(1200); } }
      const sv = await j(`JSON.parse(localStorage.getItem('longhaul.campaign'))`); note('save: ' + JSON.stringify({ level: sv.level, mission: sv.mission, revealed: sv.revealed, results: Object.keys(sv.results || {}).join(), found: sv.found }));
      if (await j(`game.scene.isActive('CampHub')`)) { await t.run(800); note('hub board now: ' + (await shown()).join(' | ').slice(0, 500)); await snap('13-back'); }
    }
  }
  if (!FIGHT) note('TOASTS: ' + (await j('window.__toasts')).join(' || '));
  check('the game logged no error', t.errors.length === 0, t.errors.join(' | '));
} catch (e) { console.log('  FAIL the walk stopped: ' + (e && e.message)); bad++; }
finally { await t.close(); }
console.log(bad ? `\nHUNT WALK ${LEVEL}.${MISSION} FAIL (${bad})` : `\nHUNT WALK ${LEVEL}.${MISSION} DONE`);
process.exit(bad ? 1 : 0);
