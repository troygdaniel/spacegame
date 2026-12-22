// smoke: "Group 2 down, 1 left" (src/m1groupsay.js, switch CAMP.flags.m1groupsay; Troy, 19 Dec 2026, night change 17): when the last ship of one of a fight's three groups is dead the sim sends one event with the group's number and how many groups are left, once a group; the words come from content/text/m1deploy.md; the picture is a piece of the feel hook that puts the line up for about a second; off with the switch, with ?m1groupsay=0, and wherever the three groups are off
// Run: node tests/m1groupsay.mjs   (exit code 1 on a failed check; about 20 s: two flights of Mission 1's ambush with nobody at the stick)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
// (land1221, 21 Dec 2026: the page's flights here are flown with CAMP.flags.foedog OFF. The hostile dogfight went ON in the table on 20 Dec, night change 27, and moved these flights; this suite pins the old wave of Mission 1 (the page's own ambush is the duel now, which NODEGAME_PAGE leaves out), so it flies the old ring steer its numbers were measured with, as tests/nodegame.mjs does for every suite that does not ask (night change 37). The wave WITH the dogfight on, the address ?duel=0, is not measured by this suite.)
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const fly = (addr = '', pre = '') => { const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { foedog: false, store: new Map() })); return JSON.parse(g.run(`{ (() => {
  location = { search: '?lab=1&preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; ${pre}
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], { seed: 2, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
  const out = { on: m1groupSayOn(C), ev: [], alive: [], toasts: [], part: CAMPJUICE.parts.some(p => p.id === 'm1groupsay' && p.flag === 'm1groupsay') };
  const s = { time: { now: 5000 }, radioToast: null, toastPanel(msg, color) { this.radioToast = { msg, color, until: this.time.now + 2800 }; out.toasts.push(msg); return true; } }, P = CAMPJUICE.parts.find(p => p.id === 'm1groupsay');
  for (let i = 0; i < 60 * 330 && !C.result && C.m1.hail === 'wait'; i++) { campStep(C, 1 / 60);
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
{ // night fix 4: the line rode along for about 3 s on top of the next radio line (the real radio panel of the page HUD, two toasts 400 ms apart)
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { foedog: false, store: new Map() })), r = JSON.parse(g.run(`{ (() => {
    location = { search: '?lab=1&preview=1', pathname: '/play/index.html' };
    const s = { camp: {}, time: { now: 5000 }, juice: {}, toastPanel(msg, color, hold) { return campPageHudToast(this, msg, color, hold); } }, P = CAMPJUICE.parts.find(p => p.id === 'm1groupsay'), out = [];
    const up = now => { s.time.now = now; P.frame(s); const R = s.radioToast; return now < R.until + TOAST.fade ? R.lines.join(' / ') : ''; };
    P.event(s, { type: 'm1group', key: 'camp.dep.grp.down', vars: { n: 1, left: 2 } }); out.push(up(5010));
    s.time.now = 5400; toast(s, 'Torpedo away at Transport. Shoot it down.'); out.push(up(5410)); out.push(up(6290)); out.push(up(6310)); out.push(up(7600));
    const t = { camp: {}, time: { now: 9000 }, juice: {}, toastPanel: s.toastPanel }; P.event(t, { type: 'm1group', key: 'camp.dep.grp.down', vars: { n: 2, left: 1 } });
    const alone = [9100, 10290, 10310 + TOAST.fade].map(now => { t.time.now = now; P.frame(t); return now < t.radioToast.until + TOAST.fade ? t.radioToast.lines.join(' / ') : ''; });
    return JSON.stringify({ out, alone }); })() }`));
  check('with another radio line 400 ms after it, the group\'s line shares the box and is gone 1300 ms after it came (it stayed the other line\'s whole 2.8 s); the other line stays', r.out.join(' | ') === 'Group 1 down, 2 left | Group 1 down, 2 left / Torpedo away at Transport. Shoot it down. | Group 1 down, 2 left / Torpedo away at Transport. Shoot it down. | Torpedo away at Transport. Shoot it down. | Torpedo away at Transport. Shoot it down.', r.out.join(' | '));
  check('alone it is up 1300 ms and then fades, as before', r.alone.join(' | ') === 'Group 2 down, 1 left | Group 2 down, 1 left | ', r.alone.join(' | '));
}
check('?m1groupsay=0: nothing is sent', off.on === false && off.ev.length === 0);
check('the switch off in the table: nothing is sent', flag.on === false && flag.ev.length === 0);
check('with the three groups off there is nothing to count', nogroups.on === false && nogroups.ev.length === 0);
console.log(failed ? `m1groupsay: ${failed} of ${n} FAILED` : `m1groupsay: all ${n} ok`);
process.exit(failed ? 1 : 0);
