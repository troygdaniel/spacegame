// smoke: "Group 2 down, 1 left" (src/m1groupsay.js, switch CAMP.flags.m1groupsay; Troy, 19 Dec 2026, night change 17): when the last ship of one of a fight's three groups is dead the sim sends one event with the group's number and how many groups are left, once a group; the words come from content/text/m1deploy.md; the picture is a piece of the feel hook that puts the line up for about a second; off with the switch, with ?m1groupsay=0, and wherever the three groups are off
// Run: node tests/m1groupsay.mjs   (exit code 1 on a failed check; about 20 s: two flights of Mission 1's ambush with nobody at the stick)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const fly = (addr = '', pre = '') => { const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() })); return JSON.parse(g.run(`{ (() => {
  location = { search: '?lab=1&preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; ${pre}
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], { seed: 2, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
  const out = { on: m1groupSayOn(C), ev: [], alive: [], toasts: [], part: CAMPJUICE.parts.some(p => p.id === 'm1groupsay' && p.flag === 'm1groupsay') };
  const s = { time: { now: 5000 }, radioToast: null, toastPanel(msg, color) { this.radioToast = { msg, color, until: this.time.now + 2800 }; out.toasts.push(msg); return true; } }, P = CAMPJUICE.parts.find(p => p.id === 'm1groupsay');
  for (let i = 0; i < 60 * 200 && !C.result && C.m1.hail === 'wait'; i++) { campStep(C, 1 / 60);
    C.events.forEach(e => { if (e.type !== 'm1group') return; out.ev.push({ fight: e.fight, n: e.n, left: e.left, text: m1groupSayText(e), t: Math.round(C.t / 1000) }); out.alive.push(m1groupsList(C).filter(g => g.fight === e.fight).map(g => g.alive));
      if (P) { P.event(s, e); out.until = s.radioToast ? s.radioToast.until - s.time.now : null; } });
    C.events.length = 0; }
  return JSON.stringify(out); })() }`)); };
const on = fly(), off = fly('&m1groupsay=0'), flag = fly('', 'CAMP.flags.m1groupsay = false;'), nogroups = fly('&m1groups=0');
console.log('   ' + JSON.stringify(on.ev));
check('the switch is on in the battle the page makes, and the picture is a piece of the feel hook with that switch', on.on === true && on.part === true);
check('the ambush: one line for each of its three groups, once', on.ev.length === 3 && on.ev.map(e => e.n).sort().join('') === '123' && on.ev.every(e => e.fight === 'amb'), JSON.stringify(on.ev));
check('each line comes when the whole group is dead, and counts the groups still alive', on.ev.every((e, i) => on.alive[i][e.n - 1] === 0 && on.alive[i].filter(a => a > 0).length === e.left), JSON.stringify(on.alive));
check('the words: "Group N down, 2 left", then 1 left, then all groups down', on.ev[0].text === `Group ${on.ev[0].n} down, 2 left` && on.ev[1].text === `Group ${on.ev[1].n} down, 1 left` && on.ev[2].text === `Group ${on.ev[2].n} down. All groups down`, on.ev.map(e => e.text).join(' | '));
check('the line goes to the game\'s toast and stays up about a second (1300 ms, not the toast\'s own 2800)', on.toasts.length === 3 && on.toasts[0] === on.ev[0].text && on.until === 1300, on.until);
check('?m1groupsay=0: nothing is sent', off.on === false && off.ev.length === 0);
check('the switch off in the table: nothing is sent', flag.on === false && flag.ev.length === 0);
check('with the three groups off there is nothing to count', nogroups.on === false && nogroups.ev.length === 0);
console.log(failed ? `m1groupsay: ${failed} of ${n} FAILED` : `m1groupsay: all ${n} ok`);
process.exit(failed ? 1 : 0);
