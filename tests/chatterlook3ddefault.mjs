// smoke: the characters' chatter (with its radio sound) and the 3D look are ON by default with no address, each can be turned off (address ?chatter=0 / ?look3d=0, Settings), and no sim number moved (plain Node)
// Card space-game-chatter-look3d-default-on (Troy, 29 Nov 2026: "merge the chatter and look3d changes into the actual game"). src/campaign.js CAMP.flags.chatter and look3d (true), src/campxchat.js chatxOn, src/look3d.js look3dOn, src/radiofx.js radiofxOn,
// src/scrsettings.js and src/settings.js (the 3D look row), tests/nodegame.mjs (the node twins: a test that has no word of them gets both OFF, as before).
//   A. the table: both flags are true; a plain nodeGame turns both off (today's tests are as they were); nodeGame({ chatter: 'table', look3d: 'table' }) has them on with no address
//   B. the order of weight: a test's chatxSet / look3dSet, then the address (=0 or =1), then the player's choice (the 3D look row), then the table
//   C. the radio sound follows the chatter: on with it, off without it; the Chatter row's Off shows no exchange
//   D. the Settings: the Flight tab has the 3D look row (On, Off) and a click keeps the choice in this browser
//   E. no sim number: the turret places and the launch mouth are the table's while the look is off; the look changes nothing else the sim reads (the sim steps the same with the look on and off, but for the Sloop's turret places and the mouth)
// Run: node tests/chatterlook3ddefault.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { SCR_DOM } from './scrdomstand.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const mkJ = g => e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const plain = nodeGame(), table = nodeGame({ chatter: 'table', look3d: 'table' });
const P = mkJ(plain), T = mkJ(table);

console.log('A. the table and the node twins');
check('the table has both switches ON', T('CAMP.flags.chatter === true && CAMP.flags.look3d === true && CAMP.flags.radiofx === true'));
check('a node test with no word of them has both OFF (today\'s tests are as they were)', P('chatxOn() === false && look3dOn() === false && CAMP.flags.chatter === false && CAMP.flags.look3d === false'));
check('asking for the table gives both ON with no address and no test switch', T('chatxOn() === true && look3dOn() === true'));
check('the address helpers say nothing with no address: null, so the table decides', T('look3dAddrVal("") === null && chatxAddrVal("") === null && look3dAddr("") === false && chatxAddr("") === false'));
check('the address says it: ?look3d=0 and ?chatter=0 are off, =1 on, a bare ?look3d and a bare ?chatter on (bug day, 1 Dec 2026: a bare ?chatter used to say off; tests/addrswitch.mjs has the whole table), the last one counts', T(`[look3dAddrVal('?look3d=0'), look3dAddrVal('?look3d=1'), look3dAddrVal('?look3d'), look3dAddrVal('?look3d=1&look3d=0'), chatxAddrVal('?chatter=0'), chatxAddrVal('?chatter=1'), chatxAddrVal('?chatter')].join()`) === 'false,true,true,false,false,true,true');

console.log('B. the order of weight');
{
  const g = nodeGame({ chatter: 'table', look3d: 'table' }), J = mkJ(g);
  g.run(`globalThis.location = { search: '?look3d=0&chatter=0' };`);
  check('the address ?look3d=0 and ?chatter=0 turn them off though the table says on', J('look3dOn() === false && chatxOn() === false'), J('[look3dOn(), chatxOn()]'));
  g.run(`globalThis.location = { search: '?chatter=1' }; look3dSetPref(false);`);
  check('the player\'s choice (3D look Off) turns the look off with no address; the address ?chatter=1 keeps the chatter on', J('look3dOn() === false && chatxOn() === true'));
  g.run(`globalThis.location = { search: '?look3d=1' };`);
  check('and an address that asks for the look beats the choice', J('look3dOn() === true'));
  g.run(`globalThis.location = { search: '' }; look3dSet(true);`);
  check('a test\'s look3dSet beats the choice, and null gives it back', J('look3dOn() === true') && (g.run('look3dSet(false)'), J('look3dOn() === false')) && (g.run('look3dSet(null)'), J('look3dOn() === false')));
  g.run(`look3dSetPref(null); chatxSet(false);`);
  check('no choice: the table again (on); chatxSet(false) turns the chatter off, null gives it back', J('look3dOn() === true && chatxOn() === false') && (g.run('chatxSet(null)'), J('chatxOn() === true')));
  g.run(`look3dSetPref(false);`);
  check('the choice is kept in this browser (localStorage longhaul.look3d = 0) and read back', J('localStorage.getItem(L3D.store)') === '0' && (g.run('L3D.prefLoaded = false; L3D.pref = null;'), J('look3dPref() === false && look3dOn() === false')));
  g.run(`look3dSetPref(null);`);
  check('clearing it removes the key', J('localStorage.getItem(L3D.store)') === null);
}

console.log('C. the radio sound and the Chatter row');
{
  const g = nodeGame({ chatter: 'table', look3d: 'table' }), J = mkJ(g);
  check('the radio sound is on with the chatter (the table: radiofx on, strength above 0)', J('radiofxOn() === true'));
  g.run(`chatxSet(false);`);
  check('and off without it', J('radiofxOn() === false'));
  g.run(`chatxSet(null); chatterSetMode('off');`);
  check('the Chatter row\'s Off shows no exchange: a screen\'s pick is null', J('chatxPick(chatxNew(), "won", { mission: "1.1" })') === null);
  g.run(`chatterSetMode('quiet');`);
  check('a line with no recording is shown text and silent: the cast speaks only through voiceSay, which answers false with no recording and no key', J(`(() => { VOICE.key = ''; return chatxSpeak('hale', 'Red one, on your wing.') === false; })()`));
}

console.log('D. the Settings row');
{
  const g = nodeGame({ chatter: 'table', look3d: 'table', screens: 'table' }), J = mkJ(g);
  g.run(SCR_DOM);
  const M = J(`scrSetModel({ section: 'flight', ctab: 'station', inputs: {}, armed: null })`), row = M.body.find(r => r.label === '3D look');
  check('the new look\'s Flight tab has a 3D look row: On (picked) and Off', !!row && row.items[0].text === 'On' && row.items[0].on === true && row.items[1].text === 'Off' && row.items[1].on === false, JSON.stringify(row));
  g.run(`scrSetAct({ section: 'x', show() {} }, 'look3d', false);`);
  check('a click on Off turns the look off and keeps the choice', J('look3dOn() === false && localStorage.getItem(L3D.store) === "0"'));
  g.run(`scrSetAct({ section: 'x', show() {} }, 'look3d', true);`);
  check('a click on On turns it on again', J('look3dOn() === true && localStorage.getItem(L3D.store) === "1"'));
  check('the old Settings has the row', /3D LOOK/.test(g.run('Settings.prototype.draw_flight.toString()')));
}

console.log('E. no sim number');
{
  const sim = j => { const g = nodeGame({ look3d: j }), J = mkJ(g); g.run(`window.C = campNew(1, [], { seed: 7, mission: 0 }); for (let i = 0; i < 600; i++) { C.input.thrust = i % 90 < 60 ? 1 : 0; C.input.turn = i % 200 < 40 ? 1 : 0; campStep(C, 50); }`); return J('({ x: Math.round(C.carrier.x * 1000), y: Math.round(C.carrier.y * 1000), hp: C.carrier.hp, n: C.ships.length, t: C.t })'); };
  const a = sim(false), b = sim('table');
  check('600 steps of flight (no shots, no launch): the cruiser and the ships are the same with the look on and off', JSON.stringify(a) === JSON.stringify(b), JSON.stringify([a, b]));
  check('the table\'s turret places are untouched (the look reads its own while on)', T('CAMP.carrier.mounts.length') === P('CAMP.carrier.mounts.length') && T('JSON.stringify(CAMP.carrier.mounts)') === P('JSON.stringify(CAMP.carrier.mounts)'));
}

check('the game logged no errors', plain.errors.length === 0 && table.errors.length === 0, plain.errors.concat(table.errors).join(' | '));
console.log(`\n${n - failed}/${n} checks passed`);
if (failed) { console.log('DEFAULT-ON FAIL (' + failed + ')'); process.exit(1); } else console.log('DEFAULT-ON PASS');
