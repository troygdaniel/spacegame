// smoke: every address switch reads its spelling the same way: 1 on yes true (and a bare name) are on, 0 off no false are off, anything else leaves the default (plain Node)
// Bug day, card space-game-bugday-every-switch (1 Dec 2026, 7-GEN; ORCH: "an address option that says on must turn the thing ON"). chatter and look3d (both ON by default) still read "only =1 turns it on", so ?chatter=on,
// ?chatter=true, a bare ?chatter and ?look3d=yes turned them OFF, while the other seven (feel, worldlook, shiplook, fill, screens, cockpit, pagehud) took on/true/yes as on. One helper (addrSwitch, src/common.js) now
// reads the spelling for chatter and look3d; the other seven already did it the same way and are checked here against the same table so a change in one shows.
//   A. the table of spellings, for every switch: on, off, default
//   B. the last one counts, the name in upper case, the other parts of the address do not matter
//   C. the two that were different: what they did before is what the table says now
// Run: node tests/addrswitch.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
// what an address says for a switch: 'on', 'off' or 'default' (the switch's own helpers: chatter and look3d answer true, false or null; the others have an on-test and an off-test)
const SAY = {
  chatter: s => J(`(v => v === true ? 'on' : v === false ? 'off' : 'default')(chatxAddrVal(${JSON.stringify(s)}))`),
  look3d: s => J(`(v => v === true ? 'on' : v === false ? 'off' : 'default')(look3dAddrVal(${JSON.stringify(s)}))`),
  feel: s => J(`campFeelAddrOn(${JSON.stringify(s)}) ? 'on' : campFeelAddrOff(${JSON.stringify(s)}) ? 'off' : 'default'`),
  worldlook: s => J(`campWorldAddrOn(${JSON.stringify(s)}) ? 'on' : campWorldAddrOff(${JSON.stringify(s)}) ? 'off' : 'default'`),
  shiplook: s => J(`slookAddrOn(${JSON.stringify(s)}) ? 'on' : slookAddrOff(${JSON.stringify(s)}) ? 'off' : 'default'`),
  fill: s => J(`fillAddrOn(${JSON.stringify(s)}) ? 'on' : fillAddrOff(${JSON.stringify(s)}) ? 'off' : 'default'`),
  screens: s => J(`scrAddrOn(${JSON.stringify(s)}) ? 'on' : scrAddrOff(${JSON.stringify(s)}) ? 'off' : 'default'`),
  cockpit: s => J(`campCockpitAddrOn(${JSON.stringify(s)}) ? 'on' : campCockpitAddrOff(${JSON.stringify(s)}) ? 'off' : 'default'`),
  pagehud: s => J(`campPageHudAddrOff(${JSON.stringify(s)}) ? 'off' : (campPageHudAddrVal(${JSON.stringify(s)}) === null ? 'default' : ['', '1', 'on', 'true', 'yes'].indexOf(String(campPageHudAddrVal(${JSON.stringify(s)})).toLowerCase()) >= 0 ? 'on' : 'default')`)
};
const TABLE = [['', 'on'], ['=1', 'on'], ['=on', 'on'], ['=yes', 'on'], ['=true', 'on'], ['=ON', 'on'], ['=Yes', 'on'], ['=0', 'off'], ['=off', 'off'], ['=no', 'off'], ['=false', 'off'], ['=OFF', 'off'], ['=2', 'default'], ['=maybe', 'default'], ['=enable', 'default'], ['=-1', 'default']];
console.log('A. the spellings');
for (const [name, say] of Object.entries(SAY)) {
  const bad = TABLE.filter(([f, want]) => say('?' + name + f) !== want).map(([f, want]) => '?' + name + f + ' says ' + say('?' + name + f) + ' (want ' + want + ')');
  check(`?${name}: on for 1/on/yes/true and bare, off for 0/off/no/false, the default for anything else`, bad.length === 0, bad.join('; '));
  check(`?${name} is not there: the default`, say('') === 'default' && say('?campaign=1&debug=1') === 'default');
}
console.log('B. the last one counts, the name in upper case, the rest of the address');
for (const name of ['chatter', 'look3d']) {
  const say = SAY[name];
  check(`?${name}: the last one counts (=0 then =yes is on; =on then =no is off), also in the middle of other parts`, say(`?${name}=0&${name}=yes`) === 'on' && say(`?${name}=on&${name}=no`) === 'off' && say(`?campaign=2&${name}=off&debug=1`) === 'off' && say(`?campaign=2&${name}=on&debug=1`) === 'on');
  check(`?${name.toUpperCase()}=on (the name in upper case) is on`, say(`?${name.toUpperCase()}=on`) === 'on' && say(`?${name.toUpperCase()}=0`) === 'off');
}
console.log('C. the two that were different');
check('?chatter=on, =true, =yes and a bare ?chatter are no longer OFF: they say on (before: anything but =1 said off)', ['=on', '=true', '=yes', ''].every(f => SAY.chatter('?chatter' + f) === 'on'));
check('?look3d=yes is no longer OFF: it says on; ?look3d=2 leaves the default (before: both said off)', SAY.look3d('?look3d=yes') === 'on' && SAY.look3d('?look3d=2') === 'default');
g.run(`globalThis.location = { search: '?chatter=on&look3d=yes' };`);
check('the page with ?chatter=on&look3d=yes has both ON (chatxOn, look3dOn)', J('chatxOn() === true && look3dOn() === true'));
g.run(`globalThis.location = { search: '?chatter=maybe&look3d=2' };`);
check('with a spelling it does not know the default stands (the table, ON, even for the table of tests that has them off: the address says nothing)', J('chatxAddrVal() === null && look3dAddrVal() === null'));
check('no console errors', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nADDR SWITCH FAIL: ${failed} of ${n}` : `\nADDR SWITCH PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
