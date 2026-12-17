// smoke: Mission 5 of the new story, The Door (src/m5story.js, a try-out, off in the table), flown from start to end by both choices, flown and hands-off, on several seeds: every scripted line once and in order, none over another, always a goal, no part that hangs, the choice kept, the shots fair and the big hulls real cover, and nothing changed when it is off
import { nodeGame } from './nodegame.mjs';
let bad = 0, n = 0; const check = (name, ok, note) => { n++; if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || note === undefined ? '' : '  (' + String(note).slice(0, 900) + ')')); };
const DEBUG = process.argv.includes('--log');
const g = nodeGame({ m1story: 'table', storyfix: 'table', slipdock: 'table', store: new Map() });
const P = e => JSON.parse(g.run(`JSON.stringify((() => { ${e} })()) ?? 'null'`));
// the pilot at the stick. 'race' and 'warn' fly to what the goal says, look where the rings are and go round them, and on the road home steer to their lane (and, racing, out of the rings); 'straight' flies at the goal and looks at nothing;
// 'none' touches nothing; 'lost' holds the key and flies in a circle. order: nobody steers on the road, and the cruiser is sent to that mark from the map's list ('relay' or 'road'). skip: Enter, that many seconds into every cinematic
const fly = (how, seed, order, skip) => P(`location = { search: '?preview=1&mission5=1', pathname: '/x' }; CAMP.cockpit.fleetq = 1; const how = '${how}', order = '${order || ''}', C = window.C = campNew(1, [], { seed: ${seed}, mission: m5storyIdx() }); campCockpitStartPilot(C);
  const skip = ${+skip || 0}; let act0 = '', actAt = 0; const o = { id: C.L.id, skips: [], said: [], blank: 0, nogoal: 0, held: 0, foe: { early: 0, n: 0, show: 0 }, gap: 1e9, music: [missionMusicStory(C).fly], pile: 0, min: 9, rmin: 9, sides: [] }; let now0 = null, sent = false; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), seen = new Set();
  for (let i = 0; i < 60 * 1500 && !C.result; i++) {
    const S = C.cockpit, I = S && S.input, M = C.m1, h = m3storyHale(C), R = M.road;
    if (I && how !== 'none' && !M.act) {
      const t = campNavGoal(C);
      if (how === 'lost') { I.turn = 0.6; I.thrust = 0.7; }
      else if (t) {
        const d = Math.hypot(t.x - h.x, t.y - h.y), hold = 170 + (t.r || 0); let w = Math.atan2(t.y - h.y, t.x - h.x);
        if (how !== 'straight' && (M.ph === 'run' || M.ph === 'clear')) { const v = 470, risk = a => { let r = Math.abs(wrap(a - w)) * 0.5 + Math.abs(wrap(a - h.rot)) * 0.15; for (const s of M.shots) { if (s.done || m5Under(C, s, s.at)) continue; const dt = (s.at - C.t) / 1000, x = h.x + (h.vx * 0.45 + Math.cos(a) * v * 0.55) * dt, y = h.y + (h.vy * 0.45 + Math.sin(a) * v * 0.55) * dt, e = Math.hypot(x - s.x, y - s.y) - s.r - 30; if (e < 0) r += 4 - e / 60; } return r; }; let best = 1e9, b = w; for (let k = -8; k <= 8; k++) { const a = w + k * 0.19, r = risk(a); if (r < best) { best = r; b = a; } } w = b; }
        const a = wrap(w - h.rot); I.turn = Math.max(-1, Math.min(1, a * 3)); I.thrust = d > hold && Math.abs(a) < 0.9 ? 1 : 0; I.brake = d <= hold; I.boost = false; I.fire = M.ph === 'hold' && Math.abs(a) < 0.2;
      }
    }
    if (!S && R && R.on && !M.act) { let st = 0; if (how === 'race' || how === 'warn') { if (M.ph === 'choice') { const to = R[how]; st = Math.abs(to - R.side) > 15 ? Math.sign(to - R.side) : 0; } else if (M.ph === 'race') { const hot = M.rr.filter(r => !r.done && Math.abs(R.side - r.side) < r.r + 70)[0], lo = Math.min(R.warn, R.race) - 150, hi = Math.max(R.warn, R.race) + 150; if (hot) { st = R.side >= hot.side ? 1 : -1; const to = R.side + st * 300; if (to > hi || to < lo || M.rr.some(r => !r.done && r !== hot && Math.abs(to - r.side) < r.r)) st = -st; } } } C.input.turn = st * (R.sx || 1); }
    if (order && M.ph === 'choice' && !sent && m3storyAge(C) > 3) { sent = true; const q = m5storyAt(C, 'place:m5' + order); campNavGo(C, { id: 'place:m5' + order, kind: 'place', name: 'x', x: q.x, y: q.y, r: 60 }, false); }
    if (M.act !== act0) { act0 = M.act; actAt = C.t; } if (skip && M.act && C.m1cine && C.m1cine.on && C.m1scene && !C.m1scene.done && C.t - actAt > skip * 1000) { C.m1scene.skipped = true; C.m1scene.done = true; o.skips.push(M.act); }   // (what Enter does: src/m1scene.js m1sceneSkip)
    campStep(C, 1 / 60); const t = Math.round(C.t) / 1000, now = C.m1scene && C.m1scene.now;
    if (now && now !== now0) { now0 = now; if (now.text) o.said.push({ t, who: now.who, text: now.text, ph: M.ph, act: M.act || '' }); }
    if (!m5storyWords(C)) o.blank++; if (!C.result && !campNavGoal(C) && M.ph !== 'over') o.nogoal++; o.pile = Math.max(o.pile, M.shots.length); if (C.ceasefire && !M.act && ['run', 'clear', 'hold'].includes(M.ph)) o.held++;
    M.shots.forEach(s => { if (!seen.has(s.n)) { seen.add(s.n); o.min = Math.min(o.min, (s.at - s.born) / 1000); } }); M.rr.forEach(s => { if (!seen.has(s.n)) { seen.add(s.n); o.rmin = Math.min(o.rmin, (s.at - s.born) / 1000); } });
    C.ships.forEach(u => { if (u.team !== 'alien' || !(u.hp > 0)) return; if (M.ph !== 'hold' && M.ph !== 'slip') o.foe.early++; if (!seen.has(u.id)) { seen.add(u.id); o.foe.n++; } if (u.untargetable || u.deathless || u.sfQuiet) o.foe.show++; });
    if (i % 12 === 0 && !R && M.f.out != null) { const l = m5Loc(C, C.carrier); M.fleet.forEach(H => { const q = m5Hull(C, H); if (q && Math.abs(l.u - q.u) < q.len / 2 + 120) o.gap = Math.min(o.gap, Math.abs(l.v - q.v) - q.wide / 2); }); }
    if (M.f.light && o.music.length < 2) o.music.push(missionMusicStory(C).fly); if (M.ph === 'race' && i % 30 === 0) o.sides.push(Math.round(R.side)); C.events.length = 0;
  }
  const M = C.m1, D = M.dock, R = M.road; Object.assign(o, { t: Math.round(C.t / 1000), result: C.result, log: M.log, choice: M.choice, kept: C.m1choice, auto: M.auto || 0, ph: M.ph, shots: M.shotN, hits: M.hits, stops: M.stops, rhits: M.rhits, kills: C.kills || 0, lead: Math.round(M.lead * 10) / 10, gap: Math.round(o.gap), black: !!M.f.black, arrive: !!M.f.arrive, left: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length,
    wing: new Set(C.ships.concat(D ? D.list.map(L => C.by[L.id]).filter(Boolean) : []).filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0)).size, stayed: slipdockStayed(C), home: Math.round(Math.hypot(C.carrier.x - M5STORY.home.x, C.carrier.y - M5STORY.home.y)) }); location = { search: '', pathname: '/x' }; campMissions(1); return o;`);
const A = s => s.trim().split('\n').map(x => x.trim());
const COMMON = A(`Pim: So. This is nice.
  Hale: See the bright one, behind us? That's the sun.
  Pim: That's everybody. Everybody we ever met.
  Arjun: Our clocks don't agree. We're four seconds apart.
  Vance: Meaning what?
  Arjun: I don't know. I don't enjoy saying that.
  Pim: Hello? Anyone out there?
  Noor: Hale. Some of the stars are gone.
  Pim: Are we allowed to be here?
  Noor: No.
  Arjun: I've been trying to measure it. I've stopped.
  Vance: Blake should have seen this.
  President: That must be a year of Ceres, just sitting there.
  Arjun: You don't need that much ore to trade.
  Hale: What do you need it for?
  Arjun: Building.
  Pim's voice: Hello? Anyone out there?
  Arjun: Pim, was that you?
  Pim: Not just now.
  Noor: Those aren't our stars.
  Pim: They're not even shooting at us.
  Arjun: They don't need to. Two hundred. Three hundred.
  Hale: Where are they going?
  Arjun: In. Towards the ore.
  Hale: Ceres.
  Hale: Everybody home. Go!
  Noor: You came back.
  Pim: Don't talk to me.
  Arjun: Slip drive is hot. Three. Two. One.
  Arjun: Stop and warn them, and we lose our lead.
  President: There are nine thousand people on Ceres.
  Arjun: Don't stop, and we get there first. With no warning.`);
const WARN = ['President: Ceres, this is Reyes. Get everyone out. Now.'], RACE = ["Pim: We're winning! Are we winning?"], HOME = ["Arjun: Hal. It's the same approach. Same as last time.", 'Hale: I know.'];
const BEFORE = ["arjun: The ore goes on past Neptune. There's nothing past Neptune.", "hale: Then we'll go and look at nothing.", "vance: Call the fleet, ma'am. Please.", 'president: Those were our own codes, Vance. Who do I call?'];

console.log('A. off, nothing changes');
const OFF = `const t = UI_TEXT, C = campNew(1, [], { seed: 2, mission: 2 }), hub = campHubBoard(campProgressNew()).map(r => r.head ? 'h' : r.level + '.' + r.n + r.title).join(); return { ids: campMissions(1).map(m => m.id).join(), words: ['camp.m.1.4.title', 'camp.m.1.4.b1', 'camp.m.1.5.title', 'scr.m.1.4.goal', 'camp.o.story5'].map(k => t[k] === undefined), m5: !!(C.m1 && C.m1.m5), place: !!CAMP.levels[1].places.m5start, rows: campNavRows(C).some(r => /^place:m5/.test(r.id)), goal: campNavGoal(C).id, hub, music: JSON.stringify(MMUSIC.story), start: walkNew('start', { level: 1, mission: 2 }).steps.join(), idx: m5storyIdx(), began: m5storyStart({ scene: { start() {} } }), won: m5storyWon({ camp: C }) };`;
const off = P(OFF); check('the switch is off in the table: level 1 has its three missions, no word, place, mark, music or way in of this one', g.run('CAMP.flags.m5story') === false && off.ids === 'escort,envoy,haulers' && off.words.every(x => x) && !off.m5 && !off.place && !off.rows && off.idx === -1 && !off.began && !off.won && !/m5/.test(off.music), JSON.stringify(off));
const slot = P(`const r = {}; for (const q of ['?preview=1', '?preview=1&mission4=0', '?preview=1&mission5=0', '?preview=1&mission5=1', '?mission5', '?preview=1&mission4=1&mission5=1', '?preview=1&mission4=1']) { location = { search: q, pathname: '/x' }; r[q] = campMissions(1).map(m => m.id).join() + ' ' + m5storyIdx() + ' ' + (UI_TEXT['camp.m.1.4.title'] || '-') + '/' + (UI_TEXT['camp.m.1.5.title'] || '-') + ' ' + MMUSIC.story.filter(x => x.cue === 'm5gate').map(x => x.mission).join(); } location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('?mission5=1 puts it in a slot of its own after the others (after Mission 4 too, when both are asked for); the play link has it joined on after Mission 4 (tests/storyjoin.mjs), with ?mission5=0 the story stops at Mission 4, and with ?mission4=0 the play link is as it was', slot['?preview=1'] === 'escort,envoy,poornoor,hiddenmoon,thedoor 4 The Hidden Moon/The Door 4' && slot['?preview=1&mission4=0'] === 'escort,envoy,poornoor -1 -/- ' && slot['?preview=1&mission5=0'] === 'escort,envoy,poornoor,hiddenmoon -1 The Hidden Moon/- ' && slot['?preview=1&mission5=1'] === 'escort,envoy,poornoor,thedoor 3 The Door/- 3' && slot['?mission5'] === 'escort,envoy,haulers,thedoor 3 The Door/- 3' && slot['?preview=1&mission4=1&mission5=1'] === 'escort,envoy,poornoor,hiddenmoon,thedoor 4 The Hidden Moon/The Door 4' && slot['?preview=1&mission4=1'] === 'escort,envoy,poornoor,hiddenmoon -1 The Hidden Moon/- ', JSON.stringify(slot));
check('and after it has been on, everything is as it was', JSON.stringify(P(OFF)) === JSON.stringify(off), JSON.stringify(P(OFF)));
const board = P(`const r = []; for (const q of ['?preview=1&mission4=0', '?preview=1&mission5=1']) { location = { search: q, pathname: '/x' }; campMissions(1); r.push(bscrLayout(campProgressNew()).tiles.map(t => [t.no, t.title, t.state, t.cur]).join('|')); } location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('the mission board is the same with the try-out on as with no Mission 5 at all', board[0] === board[1] && /5,The Door,soon/.test(board[1]), JSON.stringify(board));

console.log('B. the talk on foot, the way in and the end');
const W = P(`const run = w => { const c = corrBegin(w); if (!c) return null; const st = corrNew(c); let i = 0; const T = { enter() { this.i = 0; this.t = 0; }, update(d) { this.t += d; if (this.t > 1500) { this.t = 0; this.i++; } }, done() { return this.i >= c.beats.length; }, now() { return { i: this.i }; }, key() { return false; }, leave() {} }; for (; i < 4000 && !st.over; i++) corrTick(st, 50, T, {}); const x = k => (m => m ? Math.round(m.x) : null)(corrMember(st, k)); return { lines: c.beats.map(b => b.who + ': ' + b.text), over: st.over, at: { noor: x('noor'), pim: x('pim'), hale: x('hale') }, bad: c.cast.filter(m => CORRIDOR.cast.indexOf(m.who) < 0 || CORRIDOR.poses.indexOf(m.pose) < 0).length + (Object.prototype.hasOwnProperty.call(CORRIDOR.places, c.place) ? 0 : 1) }; };
  const r = {}; location = { search: '?preview=1&mission5=1', pathname: '/x' }; CAMP_ADDR.used = false; const got = [], s = { scene: { start: (k, d) => got.push([k, d]) } }; const took = m5storyStart(s), again = m5storyStart(s), w = walkNew('start', got[0][1].ctx); r.in = { took, again, key: got[0][0], mission: got[0][1].ctx.mission, steps: w.steps.join(), talk: run(w) };
  const C = campNew(1, [], { seed: 1, mission: m5storyIdx() }), v = walkNew('won', { level: 1, mission: C.mission, camp: C, noLanding: true }); r.after = { steps: v.steps.join(), id: C.L.id }; const O = [], h = { title: (a, b) => O.push(a + ' / ' + b), handOff: k => O.push('go ' + k) }, e = WALKIN.scenes.m5end, ew = {}; e.enter(ew, h); e.skip(ew, h); r.end = O;
  let wrote = 0; const was = campProgressSave; campProgressSave = () => { wrote++; }; r.won = m5storyWon({ camp: C, P: null, scene: { start() {} }, cameras: { main: { fadeOut() {}, once() {} } }, time: { delayedCall() {} } }); campProgressSave = was; r.wrote = wrote; location = { search: '', pathname: '/x' }; campMissions(1); return r;`);
check('the address goes straight to the talk and then the launch, once a page', W.in.took && !W.in.again && W.in.key === 'WalkIn' && W.in.mission === 3 && W.in.steps === 'corridor,launch', JSON.stringify(W.in));
check('the talk before: word for word, and Pim has moved to the far end, away from Noor', W.in.talk.over && W.in.talk.lines.join('|') === BEFORE.join('|') && !W.in.talk.bad && W.in.talk.at.pim - W.in.talk.at.noor > 900, JSON.stringify(W.in.talk));
check('there is no talk after (the script ends in the black): the end card, then the title', W.after.id === 'thedoor' && W.after.steps === 'm5end' && /THE DOOR/.test(W.end[0]) && W.end[1] === 'go Title', JSON.stringify([W.after, W.end]));
check('the win writes nothing to the save', W.won === true && W.wrote === 0, W.wrote);

console.log('C. the flight');
const runs = {}, read = s => 1.2 + 0.055 * s.length, CAP = 100;
for (const [k, s, order] of [['race', 1], ['warn', 1], ['race', 3], ['warn', 4], ['race', 11], ['warn', 12], ['straight', 1], ['straight', 3], ['none', 7], ['none', 8, 'relay'], ['none', 9, 'road'], ['lost', 9]]) {   // (seed 1 is the one the game itself flies)
  const o = runs[k + s + (order || '')] = fly(k, s, order), way = order ? (order === 'relay' ? 'warn' : 'race') : k === 'warn' ? 'warn' : 'race', want = COMMON.concat(way === 'warn' ? WARN : RACE, HOME), got = o.said.map(l => l.who + ': ' + l.text), part = o.log.map((x, i) => [x[0], Math.round(((i + 1 < o.log.length ? o.log[i + 1][1] : o.t) - x[1]) * 10) / 10]);
  const what = { race: 'the pilot who races them home', warn: 'the pilot who stops at the relay', straight: 'one who flies straight and looks at nothing', none: order ? 'nobody at the stick, the cruiser sent to the mark of ' + (order === 'relay' ? 'the relay' : 'the road') : 'nobody at the stick', lost: 'a pilot who only flies in circles' }[k] + ' (seed ' + s + ')';
  const quiet = o.said.map((l, i) => (i ? Math.round((l.t - o.said[i - 1].t - read(o.said[i - 1].text)) * 10) / 10 : 0)), longest = Math.max(...quiet), li = quiet.indexOf(longest); o.longest = longest; o.after = li > 0 ? o.said[li - 1].text : '';
  console.log(`  ${k} ${s}${order ? ' ' + order : ''}: ${o.result} in ${Math.floor(o.t / 60)} min ${o.t % 60} s, choice ${o.choice}, hits ${o.hits} of ${o.shots} shots (${o.stops} stopped by a hull), road hits ${o.rhits}, lead ${o.lead}, autopilot ${o.auto}, longest with no talk ${longest} s (after "${o.after}")   ${o.log.map(x => x.join(' ')).join(', ')}`); if (DEBUG) o.said.forEach(l => console.log('     ', l.t, l.ph, l.act, l.who + ': ' + l.text));
  check(`${what}: the mission ends, won, by the way chosen, and the choice is kept for Mission 6`, o.result === 'won' && o.choice === way && o.kept === way && o.id === 'thedoor', o.result + ' ' + o.ph + ' ' + o.choice + ' ' + o.kept);
  check(`${what}: every line of the branch once and in order`, got.join('|') === want.join('|'), want.find((x, i) => x !== got[i]) + ' <> ' + got.find((x, i) => x !== want[i]));
  const over = o.said.filter((l, i) => i && l.t - o.said[i - 1].t < read(o.said[i - 1].text) - 0.1); check(`${what}: no line begins before the one before it has been said`, over.length === 0, JSON.stringify(over));
  check(`${what}: always something to do, in words, and a goal to fly to`, o.blank === 0 && o.nogoal === 0, JSON.stringify([o.blank, o.nogoal]));
  check(`${what}: no part hangs`, part.every(p => p[1] <= CAP), JSON.stringify(part.filter(p => p[1] > CAP)));
  const i20 = got.indexOf('Pim: Are we allowed to be here?'); check(`${what}: nobody speaks for twenty seconds before the ring, and no music plays until it`, quiet[i20] >= 19.5 && o.music[0] === 'm5none' && o.music[1] === 'gate', quiet[i20] + ' ' + o.music.join());
  check(`${what}: nobody of theirs is a ship of the battle until the chase at the relay, none of those is only for show, and no fire of ours is held where there is something to shoot`, o.foe.early === 0 && o.foe.show === 0 && o.held === 0 && o.foe.n === (way === 'warn' ? 6 : 0), JSON.stringify([o.foe, o.held]));
  check(`${what}: the three of the wing are aboard and stay aboard to the end, she stops short of Ceres, their first ships come in behind, and it ends in the black`, o.wing === 3 && o.stayed && o.home > 900 && o.home < 1700 && o.arrive && o.black && o.left === 0, JSON.stringify([o.wing, o.stayed, o.home, o.arrive, o.black, o.left]));
  check(`${what}: none of their ships is ever over the cruiser`, o.gap >= 200, o.gap);
}
const flown = ['race1', 'warn1', 'race3', 'warn4', 'race11', 'warn12'];
check('a whole flight is 4 to 7 minutes for a pilot who knows the way; nobody at the stick is carried through it too', flown.every(k => runs[k].t > 240 && runs[k].t < 420) && runs.none7.t < 480 && runs.none7.auto >= 1, flown.concat(['none7']).map(k => runs[k].t).join());
check('away from the ring, the reveal and the fight at the relay, no stretch without a word is longer than half a minute', flown.every(k => runs[k].longest < (runs[k].choice === 'warn' ? 60 : 30)), flown.map(k => runs[k].longest).join());
for (const [k, s, sec] of [['race', 2, 1.5], ['warn', 2, 1.5], ['warn', 5, 7], ['race', 5, 9]]) {
  const o = fly(k, s, '', sec), want = COMMON.concat(k === 'warn' ? WARN : RACE, HOME), got = o.said.map(l => l.who + ': ' + l.text), part = o.log.map((x, i) => Math.round(((i + 1 < o.log.length ? o.log[i + 1][1] : o.t) - x[1]) * 10) / 10); let at = -1; const inOrder = got.every(l => { const i = want.indexOf(l, at + 1); if (i < 0) return false; at = i; return true; });
  console.log(`  ${k} ${s}, Enter ${sec} s into each cinematic: ${o.result} in ${Math.floor(o.t / 60)} min ${o.t % 60} s, choice ${o.choice}, skipped ${o.skips.join()}, ${got.length} of ${want.length} lines`);
  check(`every cinematic skipped ${sec} s in (${k}, seed ${s}): it still ends, won, the way chosen, the lines that were said in order and once, always a goal, nothing hangs, and she is where she would have been: short of Ceres, the three aboard, the black`, o.result === 'won' && o.choice === k && o.kept === k && o.skips.length >= 3 && inOrder && got.length >= 24 && o.blank === 0 && o.nogoal === 0 && Math.max(...part) <= CAP && o.wing === 3 && o.stayed && o.home > 900 && o.home < 1700 && o.arrive && o.black && o.left === 0, JSON.stringify([o.result, o.choice, o.skips, got.length, o.blank, o.nogoal, part, o.wing, o.stayed, o.home, o.arrive, o.black, o.left]));
}
check('the chase at the relay is fought: six come, and the wing and the cruiser shoot some of them down', ['warn4', 'warn12', 'none8relay'].every(k => runs[k].foe.n === 6 && runs[k].kills >= 1), ['warn4', 'warn12', 'none8relay'].map(k => runs[k].kills).join());

console.log('D. the shots, the cover and the road');
check('every shot is shown for at least 1.2 s before it lands, on the run and on the road', Object.values(runs).every(o => o.min >= 1.2 && (o.choice !== 'race' || o.rmin >= 1.2)) && runs.race3.shots > 20, Object.values(runs).map(o => [o.min, o.rmin]).join(' '));
check('flying straight is punished and looking where the rings are is not', [1, 3].every(s => runs['straight' + s].hits >= 6 && runs['race' + s].hits <= runs['straight' + s].hits / 2), [1, 3].map(s => [runs['straight' + s].hits, runs['race' + s].hits]).join(' '));
check('on the road home steering out of the rings keeps the lead, and sitting still loses it', runs.race3.rhits <= 2 && runs.none7.rhits >= 4 && runs.race3.lead > runs.none7.lead && new Set(runs.race3.sides).size > 3, [runs.race3.rhits, runs.none7.rhits, runs.race3.lead, runs.none7.lead].join());
const cover = P(`location = { search: '?mission5=1', pathname: '/x' }; const out = {}; for (const how of ['under', 'open']) { const C = campNew(1, [], { seed: 5, mission: m5storyIdx() }); campCockpitStartPilot(C); campStep(C, 1 / 60); const M = C.m1, h = m3storyHale(C), e = M5STORY.e; M.f.out = C.t - 60000; M.f.turn = C.t; m5Hunt(C); m3storyGo(C, 'run'); M.fireAt = 0; let stops = 0, n = 0, low = 1;
    for (let i = 0; i < 60 * 30; i++) { const H = M.fleet.map(x => m5Hull(C, x)).filter(q => q && q.u > 12500 && q.u < 24000 && Math.abs(q.v - 3000) < 5000)[0]; if (!H) break; const p = how === 'under' ? H : m5Map(C, H.u, H.v + H.wide / 2 + 420); h.x = p.x; h.y = p.y; h.vx = e.x * 360; h.vy = e.y * 360; h.rot = Math.atan2(e.y, e.x); h.hp = Math.max(h.hp, 1); M.keyAt = C.t; M.phAt = C.t; M.f.cut = M.f.cut || 1; M.f.rejoin = M.f.rejoin || 1; n++; campStep(C, 1 / 60); low = Math.min(low, h.hp / h.maxHp); C.events.length = 0; }
    out[how] = { n, hits: M.hits, stops: M.stops, shots: M.shotN, low: Math.round(low * 100) / 100, alive: h.hp > 0 && !!C.by[h.id], res: C.result || '', under: m5Under(C, h) }; }
  const C = campNew(1, [], { seed: 6, mission: m5storyIdx() }); campCockpitStartPilot(C); campStep(C, 1 / 60); const M = C.m1, h = m3storyHale(C); M.f.out = C.t - 60000; M.f.turn = C.t; m5Hunt(C); m3storyGo(C, 'run'); M.f.cut = 1; M.f.rejoin = 1; let dead = false; const at = m5Map(C, 14000, 10400); for (let i = 0; i < 60 * 25; i++) { h.x = at.x; h.y = at.y; h.vx = 0; h.vy = 0; h.hp = 1;   // (out to the side of all their lanes: nothing over him)
      M.phAt = C.t; M.keyAt = C.t; campStep(C, 1 / 60); if (!(h.hp > 0) || !C.by[h.id]) dead = true; C.events.length = 0; } out.one = { dead, hits: M.hits, res: C.result || '' };
  location = { search: '', pathname: '/x' }; campMissions(1); return out;`);
check('the big hulls are real cover: under one for half a minute every shot at him is stopped by it; beside it, in the open, they land', cover.under.n > 1500 && cover.under.hits === 0 && cover.under.stops >= 10 && cover.under.under && cover.open.hits >= 3 && cover.open.stops < cover.open.shots / 2, JSON.stringify(cover));
check('Hale at his last hit point, under fire the whole time, does not die', !cover.one.dead && cover.one.hits >= 3 && !cover.one.res, JSON.stringify(cover.one));

console.log('E. the pictures (a stand-in scene: that nothing throws, not how it looks)');
const draw = how => P(`const ops = { im: 0, rect: 0, tx: {} }, mk = () => { let pr; const o = { visible: true, text: '' }; pr = new Proxy(o, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'setText') { o.text = a[0]; ops.tx[String(a[0]).replace(/  [0-9,. ]+km$/, ' (km)').replace(/[0-9]{2}:[0-9]{2}:[0-9]{2}/, 'hh:mm:ss').trim()] = 1; } if (k === 'setVisible') o.visible = !!a[0]; if (k === 'setAlpha') o.alpha = a[0]; if (k === 'setScale') { o.sx = a[0]; o.sy = a.length > 1 ? a[1] : a[0]; } if (k === 'setPosition') { o.x = a[0]; o.y = a[1]; } a.flat().forEach(v => { if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('not a number in ' + String(k)); }); return pr; }) }); return pr; };
  const keys = new Set(), ctx = new Proxy({}, { get: (t, k) => (/Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true }), scene = { hud: {}, _cz: null, add: { image: () => { ops.im++; return mk(); }, graphics: mk, text: mk, rectangle: () => { ops.rect++; return mk(); } }, textures: { exists: k => keys.has(k), createCanvas: k => { keys.add(k); return { getContext: () => ctx, refresh() {} }; } }, cameras: { main: { zoom: 1, scrollX: 0, scrollY: 0 } } };
  location = { search: '?preview=1&mission5=1', pathname: '/x' }; CAMP.cockpit.fleetq = 1; const tw = toast, says = []; toast = (s, t) => { says.push(t); }; const C = campNew(1, [], { seed: 5, mission: m5storyIdx() }); scene.camp = C; campCockpitStartPilot(C); const ph = {}, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), grow = []; let big = 0, most = 0, black = 0, road = 1e9, beside = 0;
  try { for (let i = 0; i < 60 * 900 && !C.result; i++) { const S = C.cockpit, I = S && S.input, M = C.m1, h = m3storyHale(C);
      if (I && !M.act) { const t = campNavGoal(C); if (t) { const d = Math.hypot(t.x - h.x, t.y - h.y), hold = 170 + (t.r || 0), a = wrap(Math.atan2(t.y - h.y, t.x - h.x) - h.rot); I.turn = Math.max(-1, Math.min(1, a * 3)); I.thrust = d > hold && Math.abs(a) < 0.9 ? 1 : 0; I.brake = d <= hold; } }
      if (!S && M.road && M.road.on) C.input.turn = M.ph === 'choice' && '${how}' === 'warn' ? Math.sign(M.road.warn - M.road.side) * M.road.sx : M.ph === 'race' ? Math.sign(Math.sin(C.t / 1300)) : 0;   // (racing, hard over from side to side: the ships beside her have to give way)
      campStep(C, 1 / 60); C.events.length = 0; scene.cameras.main.scrollX = h.x - 640; scene.cameras.main.scrollY = h.y - 360;
      if (i % 6 === 0) { m5storyFrame(scene, 100); m4storyFrame(scene, 100); m3storyFrame(scene, 100); ph[M.ph] = 1; const V = scene.hud.m5; if (M.ph === 'gate' && i % 300 === 0) grow.push(Math.round(V.disc.sx * 500)); const up = V.hull.filter(e => e.b.visible); most = Math.max(most, up.length); up.forEach(e => { big = Math.max(big, Math.round(e.b.sx * 2048)); }); if (V.black.alpha > 0.99) black++; const R = M.road, c = C.carrier; if (R) { let n = 0; V.slip.forEach(im => { if (!im.visible) return; const dx = im.x - c.x, dy = im.y - c.y, al = dx * R.dir.x + dy * R.dir.y, la = dx * R.n.x + dy * R.n.y; if (Math.abs(al) < im.sx * 1024 + 700) { road = Math.min(road, Math.abs(la) - im.sy * 256); n++; } }); if (M.ph === 'choice') beside = Math.max(beside, n); } } } } finally { toast = tw; }
  const n0 = ops.im; scene.camp = { m1: { m4: true } }; m5storyFrame(scene, 16); const out = { im: ops.im, same: n0 === ops.im, rect: ops.rect, m4: !!scene.hud.m4, m3: !!scene.hud.m3, ph: Object.keys(ph), tx: Object.keys(ops.tx), says, grow, big, most, black, road: Math.round(road), beside, len: CAMPSIZE.live.cruiser, res: C.result }; location = { search: '', pathname: '/x' }; campMissions(1); return out;`);
const d1 = draw('race'), d2 = draw('warn'), marks = ['The ore trail (km)', 'The ring (km)', 'The first mark (km)', 'The second mark (km)', 'The last mark (km)', 'Hold here (km)', 'The Long Haul (km)', 'Clear of the ring (km)', '\u25C0 WARN CERES', 'RACE THEM HOME \u25B6', 'Ceres (km)', 'LONG HAUL  hh:mm:ss', 'HALE  hh:mm:ss'];
check('every part is drawn without an error, with its mark and how far it is, the two clocks, and the black at the end', d1.im > 200 && d1.same && !d1.m4 && !d1.m3 && marks.every(x => d1.tx.includes(x)) && d1.ph.includes('race') && d2.ph.includes('hold') && d2.tx.includes('The relay (km)') && d1.res === 'won' && d2.res === 'won' && d1.black >= 1 && d2.black >= 1, JSON.stringify([d1, d2]));
check('the ring grows as he flies at it, to its full size at the edge; their ships dwarf the cruiser (she is as long as in Missions 1, 3 and 4), and there are many at once', d1.grow.length >= 5 && d1.grow.every((v, i) => !i || v > d1.grow[i - 1]) && d1.grow[0] < 1500 && d1.len === 180 && d1.big >= 20 * d1.len && d1.most >= 40, JSON.stringify([d1.grow, d1.big, d1.most, d1.len]));
check('on the road home their ships are beside her and never over her, whichever way she steers', d1.beside >= 2 && d2.beside >= 2 && d1.road >= 200 && d2.road >= 200, JSON.stringify([d1.beside, d1.road, d2.beside, d2.road]));
console.log('F. the choice: the map\'s list, the orders and the panels work in every part of the mission (17 Dec 2026: it froze on the list of marks at the choice)');
const list = P(`location = { search: '?preview=1&mission5=1', pathname: '/x' }; const C = campNew(1, [], { seed: 1, mission: m5storyIdx() }); campCockpitStartPilot(C); const seen = {}, bad = [], lean = {}; let rows = null, words = '', ph0 = '';
  for (let i = 0; i < 60 * 900 && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; const M = C.m1, R = M.road; if (ph0 !== M.ph || i % 120 === 0) { ph0 = M.ph; seen[M.ph] = 1; try { campNavRows(C); campNavFind(C, 'the objective'); CAMPFLEETQ.modes.forEach(m => campFleetQDo(C, m, '', true)); } catch (e) { bad.push(M.ph + ': ' + e.message); } }
    if (M.ph === 'choice' && !rows) { rows = campNavRows(C).filter(r => /^place:m[345]/.test(r.id)).map(r => r.id); words = m5storyWords(C); lean.a = R.side; } if (M.ph === 'choice') { C.input.turn = -1; if (m3storyAge(C) > 1.5 && lean.b == null) { const x = s => R.n.x * s; lean.b = R.side; lean.dx = x(R.side) - x(lean.a); lean.left = M.left; } } else C.input.turn = 0; }
  location = { search: '', pathname: '/x' }; campMissions(1); return { seen: Object.keys(seen), bad, rows, words, lean, res: C.result };`);
check('nothing throws in any part, and the marks of the choice are its own two', !list.bad.length && list.seen.includes('choice') && JSON.stringify(list.rows.sort()) === '["place:m5relay","place:m5road"]' && list.res === 'won', JSON.stringify(list));
check('the left key takes her to the left of the screen, and the words say so', list.lean.dx < -50 && list.lean.left > 3 && /^Steer (left|right): stop at the relay/.test(list.words), JSON.stringify([list.lean, list.words]));
check('nothing was thrown', g.errors.length === 0, g.errors.slice(0, 3).join(' | '));
console.log(`MISSION5FLY ${bad ? 'FAIL' : 'OK'} (${bad ? bad + ' of ' : ''}${n})`); process.exit(bad ? 1 : 0);
