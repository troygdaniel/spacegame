// smoke: Mission 4 of the new story, The Hidden Moon (src/m4story.js, a try-out, off in the table), flown from start to end after both ends of Mission 3 and by both ways out: every scripted line once and in order, none over another, always a goal, no part that hangs, the guns hard and fair, and nothing changed when it is off
import { nodeGame } from './nodegame.mjs';
let bad = 0, n = 0; const check = (name, ok, note) => { n++; if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || note === undefined ? '' : '  (' + String(note).slice(0, 900) + ')')); };
const M_GUNS = 30, DEBUG = process.argv.includes('--log');
const g = nodeGame({ m1story: 'table', storyfix: 'table', slipdock: 'table', store: new Map() });
const P = e => JSON.parse(g.run(`JSON.stringify((() => { ${e} })()) ?? 'null'`));
// the pilot at the stick. 'power' and 'guns' fly to what the goal says (and to their own pick in the choice); 'guns' looks where the rings are and goes round them, 'straight' does not; 'none' touches nothing; 'lost' holds the key and flies in a circle
const fly = (how, open, seed) => P(`location = { search: '?preview=1&mission4=${open}', pathname: '/x' }; CAMP.cockpit.fleetq = 1; const how = '${how}', C = window.C = campNew(1, [], { seed: ${seed}, mission: 3 }); campCockpitStartPilot(C);
  const o = { id: C.L.id, said: [], blank: 0, nogoal: 0, count: [], held: {}, foe: 0, pile: 0, show: 0 }; let now0 = null; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  for (let i = 0; i < 60 * 1500 && !C.result; i++) {
    const S = C.cockpit, I = S && S.input, M = C.m1, h = m3storyHale(C);
    if (I && how !== 'none' && !M.act) {
      let t = campNavGoal(C); if (M.ph === 'choice') t = m4storyAt(C, 'place:m4' + (how === 'power' ? 'power' : 'run'));
      if (how === 'lost') { I.turn = 0.6; I.thrust = 0.7; }
      else if (t) {
        const d = Math.hypot(t.x - h.x, t.y - h.y), shoot = M.ph === 'power', hold = shoot ? 420 : 170 + (t.r || 0); let w = Math.atan2(t.y - h.y, t.x - h.x), near = null;
        if (how !== 'straight' && M.ph === 'guns') { const v = 470, risk = a => { let r = Math.abs(wrap(a - w)) * 0.5 + Math.abs(wrap(a - h.rot)) * 0.15; for (const s of M.shots) { if (s.done) continue; const dt = (s.at - C.t) / 1000, x = h.x + (h.vx * 0.45 + Math.cos(a) * v * 0.55) * dt, y = h.y + (h.vy * 0.45 + Math.sin(a) * v * 0.55) * dt, e = Math.hypot(x - s.x, y - s.y) - s.r - 30; if (e < 0) r += 4 - e / 60; } return r; }; let best = 1e9, b = w; for (let k = -8; k <= 8; k++) { const a = w + k * 0.19, r = risk(a); if (r < best) { best = r; b = a; } } w = b; }
        const a = wrap(w - h.rot); I.turn = Math.max(-1, Math.min(1, a * 3)); I.thrust = d > hold && Math.abs(a) < 0.9 && (M.ph !== 'drift' || how === 'straight') ? 1 : 0; I.brake = d <= hold && M.ph !== 'drift'; I.boost = false; I.fire = shoot && Math.abs(a) < 0.12 && d < 900;
      }
    }
    campStep(C, 1 / 60); const t = Math.round(C.t) / 1000, now = C.m1scene && C.m1scene.now;
    if (now && now !== now0) { now0 = now; if (now.text) o.said.push({ t, who: now.who, text: now.text, ph: C.m1.ph, act: C.m1.act || '', count: C.m1.count ? C.m1.count.v : 0 }); }
    if (C.m1.count && o.count[o.count.length - 1] !== C.m1.count.v) o.count.push(C.m1.count.v);
    if (!m4storyWords(C)) o.blank++; if (!C.result && !campNavGoal(C) && C.m1.ph !== 'over') o.nogoal++; o.pile = Math.max(o.pile, C.m1.shots.length);
    if (C.ceasefire && !C.m1.act && ['choice', 'power', 'guns', 'dark'].includes(C.m1.ph)) o.held[C.m1.ph] = 1; const hh = m3storyHale(C); C.ships.forEach(u => { if (u.team !== 'alien' || !(u.hp > 0) || (u.id === C.m1.station && !u.untargetable)) return; o.foe = Math.max(o.foe, 1); if ((u.untargetable || u.deathless || u.sfQuiet) && Math.hypot(u.x - hh.x, u.y - hh.y) < 1500) o.show++; });
    if (C.m1.ph === 'guns' && !C.m1.f.quiet) { o.low = Math.min(o.low == null ? 1 : o.low, hh.hp / hh.maxHp); o.hits = C.m1.hits - (o.h0 == null ? (o.h0 = C.m1.hits) : o.h0); o.secs = Math.round(m3storyAge(C)); } C.events.length = 0;
  }
  Object.assign(o, { t: Math.round(C.t / 1000), result: C.result, log: C.m1.log, choice: C.m1.choice, seen: C.m1.seen, auto: C.m1.auto || 0, ph: C.m1.ph, shots: C.m1.shotN, six: !!C.m1.f.six, dark: M4STORY.domes.map((d, i) => m4Dome(C, i)).filter(k => k === 0).length, off: Object.keys(C.m1.off).length, wing: new Set(C.ships.concat(C.m1.dock ? C.m1.dock.list.map(L => C.by[L.id]).filter(Boolean) : []).filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0)).size, stayed: slipdockStayed(C) }); location = { search: '', pathname: '/x' }; campMissions(1); return o;`);
const A = s => s.trim().split('\n').map(x => x.trim());
const COMMON = A(`Pim: It's lying on its side.
  Noor: So would you be, this far out.
  Arjun: Engines low. Let her carry us in.
  Arjun: Forty domes. That's forty thousand people.
  President: And nobody told me.
  Vance: Settlers didn't build that. Look at the plating.
  Hale: Same as the ships with no cockpits.
  Noor: There's a playground.
  Moon control: Unknown ships. Ten seconds. Say who your people are.
  Arjun: Guns on us. A lot of them.
  Hale: Ideas?
  Arjun: I have nothing, Hal.
  Vance: We run. Now.
  Noor: Nobody move.
  Noor: Moon control, this is the Commander's daughter. I'm coming home.
  Moon control: ...Noor? They told us you were dead.
  Moon control: Lane one. Come in.
  Pim: Commander of what?
  Vance: The Free Guard. She's one of them.
  Pim: Noor. Tell him he's wrong.
  Noor: I can't.
  Pim: He went after me, and you let him.
  Noor: I know.
  Hale: She just saved all of us. Fly your ships.
  Hale: Noor. Tell me later. Or never. Your choice.
  Arjun: They're not being raided. They're trading.
  President: Trading ore for what?
  Arjun: All of this. The domes. The heat. The air.
  Moon control: Make way, please. The visitors are leaving.
  Pim: Who builds something like that?
  Arjun: Nobody we know.
  Commander: You sound like your mother.
  Noor: Where does the ore go, Dad?
  Commander: To the ones who kept us alive when Earth forgot us.
  Noor: They tried to kill the President.
  Commander: No. They gave me their word. Nobody gets hurt.
  Hale: Then somebody lied to you.
  Commander: I know that voice.
  Hale: Yes. You do.
  Commander: Stenton. All guns. Now.
  Arjun: Hit the power and every gun goes dark.
  Noor: So does everything else.
  Arjun: Or we run it. I don't like the numbers.`);
const POWER = ["Arjun: Guns are down. You're clear.", "Moon control: Noor, the air's gone off. What did you do?"], GUNS = ["Pim: I'm hit. I'm fine. I'm hit again.", 'Moon control: Noor. Go. Before he sees.'], PAST = ["Arjun: The ore isn't staying here. It's going farther out.", "President: There's nothing past Neptune.", "Arjun: That's what we said about Uranus."];
const SAVED = ["Voice: There's a moon at Uranus that isn't on your charts.", 'pim: How did you get out of there?', 'Voice: One of you flies very well.'], ORE = ['arjun: The ore went to Uranus. To a moon with no name.', "president: Then that's where they took her.", "noor: She's alive.", 'pim: How do you know?', "noor: I don't."];
const BEFORE = ['arjun: The charts say nobody lives past Saturn.', 'hale: Charts only know what people tell them.', "vance: It's the New Rim. It's always the New Rim.", 'pim: You said that about me.', 'vance: I did. I was wrong about you.'];
const AFTER = ['noor: I left because I thought they were wrong.', "pim: You could've told me that.", 'noor: I was going to.', 'pim: When?', "vance: I wouldn't have let you aboard.", "noor: I know. That's why I never said.", 'hale: I had a brother.', 'noor: You never said.', 'hale: No.'];

console.log('A. off, nothing changes');
const OFF = `const t = UI_TEXT, C = campNew(1, [], { seed: 2, mission: 2 }), hub = campHubBoard(campProgressNew()).map(r => r.head ? 'h' : r.level + '.' + r.n + r.title).join(); return { ids: campMissions(1).map(m => m.id).join(), words: Object.keys(M4STORY.text).map(k => t[k] === undefined), m4: !!(C.m1 && C.m1.m4), place: !!CAMP.levels[1].places.m4start, rows: campNavRows(C).some(r => /^place:m4/.test(r.id)), goal: campNavGoal(C).id, hub, start: walkNew('start', { level: 1, mission: 2 }).steps.join(), began: m4storyStart({ scene: { start() {} } }), won: m4storyWon({ camp: C }) };`;
const off = P(OFF); check('the switch is off in the table: level 1 has its three missions, no word, place, mark or way in of this one', g.run('CAMP.flags.m4story') === false && off.ids === 'escort,envoy,haulers' && off.words.every(x => x) && !off.m4 && !off.place && !off.rows && !off.began && !off.won, JSON.stringify(off));
const slot = P(`const r = {}; for (const q of ['?preview=1', '?preview=1&mission4=0', '?preview=1&mission4=1', '?mission4', '?preview=1&mission4=ore']) { location = { search: q, pathname: '/x' }; r[q] = campMissions(1).map(m => m.id).join() + ' ' + m4storyAddr(); } location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('?mission4=1 puts it in a slot of its own after the others (=ore: after the other end of Mission 3); the play link has it joined on after Mission 3 (no try-out: tests/storyjoin.mjs), and with ?mission4=0 is as it was', slot['?preview=1'] === 'escort,envoy,poornoor,hiddenmoon,thedoor ' && slot['?preview=1&mission4=0'] === 'escort,envoy,poornoor ' && slot['?preview=1&mission4=1'] === 'escort,envoy,poornoor,hiddenmoon saved' && slot['?mission4'] === 'escort,envoy,haulers,hiddenmoon saved' && slot['?preview=1&mission4=ore'] === 'escort,envoy,poornoor,hiddenmoon ore', JSON.stringify(slot));
check('and after it has been on, everything is as it was', JSON.stringify(P(OFF)) === JSON.stringify(off), JSON.stringify(P(OFF)));
const board = P(`const r = []; for (const q of ['?preview=1&mission4=0', '?preview=1&mission4=1']) { location = { search: q, pathname: '/x' }; campMissions(1); r.push(bscrLayout(campProgressNew()).tiles.map(t => [t.no, t.title, t.state, t.cur]).join('|')); } location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('the mission board is the same with the try-out on as with no Mission 4 at all', board[0] === board[1] && /4,The Hidden Moon,soon/.test(board[1]), JSON.stringify(board));

console.log('B. the talks on foot, the way in and the end');
const W = P(`const run = w => { const c = corrBegin(w); if (!c) return null; const st = corrNew(c); let i = 0; const T = { enter() { this.i = 0; this.t = 0; }, update(d) { this.t += d; if (this.t > 1500) { this.t = 0; this.i++; } }, done() { return this.i >= c.beats.length; }, now() { return { i: this.i }; }, key() { return false; }, leave() {} }; for (; i < 4000 && !st.over; i++) corrTick(st, 50, T, {}); const x = k => (m => m ? Math.round(m.x) : null)(corrMember(st, k)); return { lines: c.beats.map(b => b.who + ': ' + b.text), over: st.over, at: { noor: x('noor'), pim: x('pim'), vance: x('vance'), hale: x('hale') }, bad: c.cast.filter(m => CORRIDOR.cast.indexOf(m.who) < 0 || CORRIDOR.poses.indexOf(m.pose) < 0).length, face: (corrMember(st, 'noor') || {}).face }; };
  const r = {}; for (const q of ['1', 'ore']) { location = { search: '?preview=1&mission4=' + q, pathname: '/x' }; CAMP_ADDR.used = false; const got = [], s = { scene: { start: (k, d) => got.push([k, d]) } }; const took = m4storyStart(s), again = m4storyStart(s), w = walkNew('start', got[0][1].ctx); r[q] = { took, again, key: got[0][0], mission: got[0][1].ctx.mission, steps: w.steps.join(), talk: run(w) }; }
  const C = campNew(1, [], { seed: 1, mission: 3 }), v = walkNew('won', { level: 1, mission: 3, camp: C, noLanding: true }); r.after = { steps: v.steps.join(), talk: run(v) }; const O = [], h = { title: (a, b) => O.push(a + ' / ' + b), handOff: k => O.push('go ' + k) }, e = WALKIN.scenes.m4end, ew = {}; e.enter(ew, h); e.skip(ew, h); r.end = O;
  let wrote = 0; const was = campProgressSave; campProgressSave = () => { wrote++; }; r.won = m4storyWon({ camp: C, P: null, scene: { start() {} }, cameras: { main: { fadeOut() {}, once() {} } }, time: { delayedCall() {} } }); campProgressSave = was; r.wrote = wrote; location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('the address goes straight to the talk and then the launch, once a page', ['1', 'ore'].every(q => W[q].took && !W[q].again && W[q].key === 'WalkIn' && W[q].mission === 3 && W[q].steps === 'corridor,launch'), JSON.stringify([W['1'], W.ore]));
check('the talk before, when he saved her: word for word, and Noor turns away', W['1'].talk.over && W['1'].talk.lines.join('|') === SAVED.concat(BEFORE).join('|') && !W['1'].talk.bad && W['1'].talk.face === 'right', JSON.stringify(W['1'].talk));
check('the talk before, when he followed the ore: word for word', W.ore.talk.over && W.ore.talk.lines.join('|') === ORE.concat(BEFORE).join('|') && !W.ore.talk.bad, JSON.stringify(W.ore.talk));
check('the talk after, word for word: Noor comes in, Pim walks out, then Vance, and Hale goes to her; then the end card and the title', W.after.steps === 'corridor,m4end' && W.after.talk.over && W.after.talk.lines.join('|') === AFTER.join('|') && !W.after.talk.bad && W.after.talk.at.noor === 400 && W.after.talk.at.pim < 0 && W.after.talk.at.vance > 1280 && W.after.talk.at.hale === 530 && /THE HIDDEN MOON/.test(W.end[0]) && W.end[1] === 'go Title', JSON.stringify(W.after));
check('the win writes nothing to the save', W.won === true && W.wrote === 0, W.wrote);

console.log('C. the flight');
const runs = {}, read = s => 1.2 + 0.055 * s.length;
for (const [k, open, s] of [['power', '1', 3], ['guns', '1', 4], ['power', 'ore', 5], ['guns', 'ore', 6], ['straight', '1', 4], ['none', '1', 7], ['none', 'ore', 8], ['lost', '1', 9]]) {
  const o = runs[k + open] = fly(k, open, s), want = COMMON.concat(k === 'power' ? POWER : GUNS, PAST), got = o.said.map(l => l.who + ': ' + l.text), part = o.log.map((x, i) => [x[0], (i + 1 < o.log.length ? o.log[i + 1][1] : o.t) - x[1]]);
  const what = { power: 'the pilot who hits the power', guns: 'the pilot who runs the guns', straight: 'one who flies straight at the guns', none: 'nobody at the stick', lost: 'a pilot who only flies in circles' }[k] + (open === 'ore' ? ' (after the ore)' : '');
  console.log(`  ${k} ${open}: ${o.result} in ${Math.floor(o.t / 60)} min ${o.t % 60} s, choice ${o.choice}, lit ${o.seen}, hits ${o.hits ?? '-'} of ${o.shots} shots, hull low ${o.low == null ? '-' : o.low.toFixed(2)}, under fire ${o.secs ?? '-'} s, autopilot ${o.auto}   ${o.log.map(x => x.join(' ')).join(', ')}`); if (DEBUG) o.said.forEach(l => console.log('     ', l.t, l.ph, l.act, l.count || '', l.who + ': ' + l.text));
  check(`${what}: the mission ends, won, by the way chosen`, o.result === 'won' && o.choice === (k === 'power' ? 'power' : 'guns') && o.id === 'hiddenmoon', o.result + ' ' + o.ph + ' ' + o.choice);
  check(`${what}: every line of the branch once and in order`, got.join('|') === want.join('|'), want.find((x, i) => x !== got[i]) + ' <> ' + got.find((x, i) => x !== want[i]));
  const over = o.said.filter((l, i) => i && l.t - o.said[i - 1].t < read(o.said[i - 1].text) - 0.1); check(`${what}: no line begins before the one before it has been said`, over.length === 0, JSON.stringify(over));
  check(`${what}: always something to do, in words, and a goal to fly to`, o.blank === 0 && o.nogoal === 0, JSON.stringify([o.blank, o.nogoal]));
  check(`${what}: no part hangs`, part.every(p => p[1] <= 112), JSON.stringify(part.filter(p => p[1] > 112)));
  const i = got.indexOf("Noor: Moon control, this is the Commander's daughter. I'm coming home."); check(`${what}: the count goes down from ten and stops at three as Noor speaks`, o.count.join() === '10,9,8,7,6,5,4,3' && o.said[i].count === 3, o.count.join() + ' ' + (o.said[i] || {}).count);
  check(`${what}: no fire is held once the guns are open, and no hostile near him is only for show`, Object.keys(o.held).length === 0 && o.show === 0, JSON.stringify([o.held, o.show]));
  check(`${what}: ${k === 'power' ? 'all forty domes go dark' : 'every dome stays lit, and every gun goes quiet'}${open === 'ore' ? '; she is let out at dock six' : ''}`, (k === 'power' ? o.dark === 40 : o.dark === 0 && o.off === M_GUNS) && o.six === (open === 'ore') && o.wing === 3 && o.stayed, JSON.stringify([o.dark, o.off, o.six, o.wing]));
}
check('a whole flight is 5 to 9 minutes for a pilot who knows the way', ['power1', 'guns1', 'powerore', 'gunsore'].every(k => runs[k].t > 300 && runs[k].t < 540), ['power1', 'guns1', 'powerore', 'gunsore'].map(k => runs[k].t).join());
check('nobody at the stick: he is carried in, then the autopilot takes him', runs.none1.auto >= 1, runs.none1.auto);

console.log('D. the guns');
const fair = P(`location = { search: '?mission4=1', pathname: '/x' }; const C = campNew(1, [], { seed: 5, mission: 3 }); campCockpitStartPilot(C); campStep(C, 1 / 60); m4ChoiceBegin(C); C.m1.choice = 'guns'; C.m1.ph = 'guns'; C.m1.phAt = 0; const h = m3storyHale(C), o = { min: 9, n: 0, live: 0 }; for (let i = 0; i < 60 * 25; i++) { const q = m3Line(M4STORY.way, 200 + i * 5), p = m3P(C, [q.x, q.y]); h.x = p.x; h.y = p.y; h.vx = Math.cos(q.rot) * 300; h.vy = Math.sin(q.rot) * 300; h.hp = 1; const was = new Set(C.m1.shots); campStep(C, 1 / 60); C.m1.shots.forEach(s => { if (!was.has(s)) { o.n++; o.min = Math.min(o.min, (s.at - s.born) / 1000); } }); } o.alive = h.hp > 0 && !!C.by[h.id]; o.res = C.result || '';
  const gun = m4Gun(3), S = C.m1, T = S.T; S.shots = []; delete S.off[3]; S.f.quiet = 0; S.f.guns = 1; for (let i = 0; i < 12; i++) { C.bullets.push({ x: T.x + gun.x - 20, y: T.y + gun.y, vx: 600, vy: 0, dmg: 12, life: 900, team: 'earth', from: h.id }); campStep(C, 1 / 60); } o.out = S.off[3] <= C.t; location = { search: '', pathname: '/x' }; campMissions(1); return o;`);
check('every shot is shown for at least 1.2 s before it lands; Hale at his last hit point does not die; a gun can be shot out', fair.n > 20 && fair.min >= 1.2 && fair.alive && !fair.res && fair.out, JSON.stringify(fair));
check('flying straight is punished and looking where the rings are is not', runs.straight1.hits >= 8 && runs.guns1.hits <= runs.straight1.hits / 2, [runs.straight1.hits, runs.guns1.hits].join());
const lit = P(`location = { search: '?mission4=1', pathname: '/x' }; const C = campNew(1, [], { seed: 5, mission: 3 }); campCockpitStartPilot(C); const says = [], h = m3storyHale(C); for (let i = 0; i < 60 * 14; i++) { const l = m4Light(C, 2); h.x = C.m1.T.x + l.x + Math.cos(l.a) * 800; h.y = C.m1.T.y + l.y + Math.sin(l.a) * 800; C.m1.keyAt = C.t; campStep(C, 1 / 60); if (C.m1.say && says[says.length - 1] !== C.m1.say) says.push(C.m1.say); } const r = { says, shots: C.m1.shotN, ph: C.m1.ph, res: C.result || '' }; location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('the engines off through the drift: no light holds him; at full thrust one does', runs.guns1.seen === 0 && runs.power1.seen === 0 && runs.straight1.seen >= 1, [runs.guns1.seen, runs.straight1.seen].join());
check('a searchlight on him: first a warning, then warning shots, and the mission goes on', lit.says[0] === 'The light has you. Get out of it' && /^Warning shots/.test(lit.says[1]) && lit.shots >= 2 && !lit.res, JSON.stringify(lit));
const order = P(`const out = {}; location = { search: '?mission4=1', pathname: '/x' }; for (const [k, how] of [['power', 'nav'], ['guns', 'nav'], ['power', 'pilot']]) { const C = campNew(1, [], { seed: 9, mission: 3 }); campCockpitStartPilot(C); campStep(C, 1 / 60); const b = m3P(C, M4STORY.berth), h = m3storyHale(C); C.ships.concat([C.carrier]).forEach(u => { u.x += b.x - h.x; u.y += b.y - h.y; u.vx = u.vy = 0; }); m3storyGo(C, 'choice'); for (let i = 0; i < 60 * 12 && !C.m1.choice; i++) { campStep(C, 1 / 60); if (i === 5) { const F = C.m1.flow; F.q = []; F.done.choice = true; F.endAt.choice = -1e9; } if (i === 20) { const q = m4storyAt(C, 'place:m4' + (k === 'power' ? 'power' : 'run')); if (how === 'nav') campNavGo(C, { id: 'place:m4' + (k === 'power' ? 'power' : 'run'), kind: 'place', name: 'x', x: q.x, y: q.y, r: 60 }, false); else m1storyUnit(C, 'Pim').order = { type: 'attack', target: C.m1.station }; } } out[k + ' ' + how] = C.m1.choice; } location = { search: '', pathname: '/x' }; campMissions(1); return out;`);
check('the choice by an order: the cruiser sent to a mark, or a pilot sent at the station', order['power nav'] === 'power' && order['guns nav'] === 'guns' && order['power pilot'] === 'power', JSON.stringify(order));

console.log('E. the pictures (a stand-in scene: that nothing throws, not how it looks)');
const draw = open => P(`const ops = { im: 0, tx: {} }, mk = () => { let pr; const o = { visible: true, text: '' }; pr = new Proxy(o, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setText') { o.text = a[0]; ops.tx[String(a[0]).replace(/  [0-9,. ]+km$/, ' (km)').trim()] = 1; } a.flat().forEach(v => { if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('not a number in ' + String(k)); }); return pr; }) }); return pr; };
  const keys = new Set(), ctx = new Proxy({}, { get: (t, k) => (/Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true }), scene = { hud: {}, _cz: null, add: { image: () => { ops.im++; return mk(); }, graphics: mk, text: mk }, textures: { exists: k => keys.has(k), createCanvas: k => { keys.add(k); return { getContext: () => ctx, refresh() {} }; } }, cameras: { main: { zoom: 1, scrollX: 0, scrollY: 0 } } };
  location = { search: '?mission4=${open}', pathname: '/x' }; const tw = toast; toast = () => { ops.toast = (ops.toast || 0) + 1; }; const C = campNew(1, [], { seed: 5, mission: 3 }); scene.camp = C; campCockpitStartPilot(C); const ph = {}; try { for (let i = 0; i < 60 * 700 && !C.result; i++) { if (${open === 'ore'} && C.m1.ph === 'choice' && i % 60 === 0 && C.by[C.m1.station] && m4Said(C, 'choice', 1)) C.by[C.m1.station].hp = 0; campStep(C, 1 / 60); C.events.length = 0; const h = m3storyHale(C); scene.cameras.main.scrollX = h.x - 640; scene.cameras.main.scrollY = h.y - 360; if (i % 6 === 0) { m4storyFrame(scene, 100); m3storyFrame(scene, 100); ph[C.m1.ph] = 1; } } } finally { toast = tw; }
  const n0 = ops.im; scene.camp = { m1: { m2: true } }; m4storyFrame(scene, 16); const out = { im: ops.im, same: n0 === ops.im, m3: !!scene.hud.m3, ph: Object.keys(ph), tx: Object.keys(ops.tx), dark: !!C.m1.darkAt }; location = { search: '', pathname: '/x' }; campMissions(1); return out;`);
const d1 = draw('1'), d2 = draw('ore'), marks = ['Past Uranus (km)', 'The moon (km)', 'Lane one (km)', 'The docks (km)', 'Dock one (km)', 'HIT THE POWER (km)', 'RUN THE GUNS (km)', 'The way out (km)', '10', '3'];
check('every part is drawn without an error, with its mark and how far it is, and the count', d1.im > 110 && d1.same && !d1.m3 && marks.every(x => d1.tx.includes(x)) && d1.ph.includes('guns') && d2.ph.includes('dark') && d2.dark && d2.tx.includes('Dock six (km)'), JSON.stringify([d1, d2]));
check('nothing was thrown', g.errors.length === 0, g.errors.slice(0, 3).join(' | '));
console.log(`MISSION4FLY ${bad ? 'FAIL' : 'OK'} (${bad ? bad + ' of ' : ''}${n})`); process.exit(bad ? 1 : 0);
