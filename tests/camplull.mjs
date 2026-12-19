// smoke: radio chatter in the dead air of a story mission (src/camplull.js, src/camplulldata.js, switch CAMP.flags.lullchat; Troy, 18 Dec 2026): the table keeps its rules; nothing is said in a fight or over the story, a voiced line or a key hint; the 12 s gap; each row once; cut at once when a fight starts; every reactive moment; no joke after a loss; a row starts only when it fits before the next scene; the switch off says nothing; and the battle is the same with it on, off or not there (Missions 1, 2 and 3)
// Run: node tests/camplull.mjs   (exit code 1 on a failed check; about 40 s: it flies Mission 1 with the two bot players of tools/m1deploy-bot.mjs, and the first minutes of Missions 2 and 3)
import { readFileSync, readdirSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
import { m1deployPlay, M1DEPLOY_CHATTER } from '../tools/m1deploy-bot.mjs';
import { m2Lane } from './m2lane.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame({ m1story: 'table', chatter: 'table', store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));

console.log('A. the table');
{
  const a = J(`({ bad: campLullCheck(CAMPLULL_ROWS), n: CAMPLULL_ROWS.length, lines: CAMPLULL_ROWS.reduce((s, r) => s + r.lines.length, 0), keys: CAMPLULL_ROWS.flatMap(r => r.lines.map(l => l[1])), flag: CAMP.flags.lullchat,
    fam: CAMPLULL_ROWS.flatMap(r => r.lines.map(l => l[1])).concat(['camp.lull.name.vance', 'camp.lull.name.deck']).filter(k => { const f = voicePackFamily(k); return !f || f.spoken || !/camp\\\\.lull/.test(String(f.re)); }),
    long: CAMPLULL_ROWS.filter(r => r.kind === 'beat' && (r.lines.length < 2 || r.lines.length > 4)).map(r => r.id), max: Math.max(...CAMPLULL_ROWS.flatMap(r => r.lines.map(l => campLullWords(uiText(l[1]))))) })`);
  check('every row keeps the rules (ids, kinds, who, keys named by their row, words there, at most 14 words and 4 lines)', a.bad.length === 0, a.bad.join(' | '));
  check('the switch is ON in the table, and there are rows for Missions 1, 2 and 3', a.flag === true && a.n >= 25, a.n);
  check('no line is over 14 words; a character beat is 2 to 4 lines', a.max <= 14 && a.long.length === 0, a.max + ' ' + a.long);
  check('every key is in the shown-only family of the voice pack (never recorded, never spoken)', a.fam.length === 0, a.fam.join(' '));
  const md = readFileSync(ROOT + '/content/text/camplull.md', 'utf8').split('\n').filter(l => l.startsWith('| camp.lull.')).map(l => l.split('|')[1].trim());
  check('the words file holds exactly the rows\' keys and the two names, each once', md.length === new Set(md).size && a.keys.every(k => md.includes(k)) && md.length === a.keys.length + 2, md.length + ' vs ' + a.keys.length);
  const other = readdirSync(ROOT + '/content/text').filter(f => f !== 'camplull.md').filter(f => /\|\s*camp\.lull\./.test(readFileSync(ROOT + '/content/text/' + f, 'utf8')));
  check('no other words file has a camp.lull key (none is reused)', other.length === 0, other.join(' '));
}

// A real battle of Mission 1 (the story, the lane's page), flown 12 s so the wing is out; then the story is put aside (every scene marked said) and the test moves the clock and the pieces by hand: the scheduler only reads.
g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
  window.__mk = () => { const C = window.C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); for (let i = 0; i < 60 * 12; i++) { campStep(C, 1 / 60); C.events.length = 0; }
    const F = C.m1.flow; m1flowT(C).scenes.forEach(sc => { F.done[sc.id] = true; }); m1flowT(C).fires.forEach(fr => { F.fired[fr.id] = true; }); delete F.done.miner; delete F.endAt.road; /* (the part of the mission is still the flight out; the miner's call, which waits on the road's talk, is never due) */ F.q = []; F.cur = ''; C.m1scene = null; if (C.m1.dep) C.m1.dep.hint = null;
    C.ships = C.ships.filter(u => u.team !== 'alien'); window.L = campLullNew(); window.SAID = []; return C; };
  window.__me = () => C.by[C.cockpit.id]; window.__wing = who => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && chatxRoleOf(u.squad) === who);
  window.__foe = (dx) => { const m = __me(), u = { id: 'foe-' + C.ships.length, kind: 'skiff', team: 'alien', hp: 10, maxHp: 10, x: m.x + dx, y: m.y, vx: 0, vy: 0, r: 12 }; C.ships.push(u); C.by[u.id] = u; return u; };
  window.__nofoe = () => { C.ships = C.ships.filter(u => u.team !== 'alien'); };
  // ms of the battle's clock, 50 ms a tick, the sim itself not stepped: what was up on each tick
  window.__run = (ms, busy) => { const out = []; for (let k = 0; k < ms / 50; k++) { C.t += 50; if (C.m1.dep && C.m1.dep.hint) C.m1.dep.hint = window.__hint || null; const v = campLullTick(L, C, !!busy); out.push(v ? v.id.slice(5) + '.' + (v.i + 1) : ''); if (v && SAID.indexOf(v.id.slice(5) + '.' + (v.i + 1)) < 0) SAID.push(v.id.slice(5) + '.' + (v.i + 1)); } return out; };
  window.__rows = o => o.filter((x, i) => x && x !== o[i - 1]); }`);

console.log('B. only in the calm');
{
  const a = J(`(() => { __mk(); const o = {}; __foe(900); o.fight = __rows(__run(20000)); o.why = L.why; __nofoe();
    o.voice = __rows(__run(5000, true)); o.whyV = L.why;
    C.m1scene = { id: 'x', lines: [], done: false }; o.story = __rows(__run(5000)); o.whyS = L.why; C.m1scene = null;
    C.m1.hail = 'quiet'; o.hush = __rows(__run(3000)); C.m1.hail = 'wait';
    C.m1.flow.q = ['road']; o.queued = __rows(__run(3000)); C.m1.flow.q = [];
    C.m1cine = { on: true }; o.cine = __rows(__run(3000)); C.m1cine = { on: false };
    C.torpedoes.push({ id: 't', hp: 5, x: 0, y: 0 }); o.torp = __rows(__run(3000)); o.whyT = L.why; C.torpedoes.length = 0;
    C.m1.dep = C.m1.dep || m1deployState(C); C.m1.dep.hint = { id: 'run', at: C.t }; window.__hint = C.m1.dep.hint; o.hint = __rows(__run(8000)); o.whyH = L.why;
    C.m1.dep.hint = { id: 'form', at: C.t }; window.__hint = C.m1.dep.hint; const h2 = __run(9000); o.form = [h2.slice(0, 95).every(x => !x), h2.slice(100).some(x => x)]; window.__hint = null; C.m1.dep.hint = null;
    C.result = 'won'; o.over = __rows(__run(20000)).length; o.said = SAID.slice(); return o; })()`);
  check('a hostile within range of the fighter he flies: nothing is said, for as long as it is there', a.fight.length === 0 && a.why === 'fight', JSON.stringify(a.fight));
  check('nothing over a voiced line or a short call (the scene\'s busy)', a.voice.length === 0 && a.whyV === 'voice', JSON.stringify(a.voice));
  check('nothing over the story: a scene on stage, the hail\'s quiet, a scene waiting its turn, a cinematic', a.story.length === 0 && a.whyS === 'story' && a.hush.length === 0 && a.queued.length === 0 && a.cine.length === 0, JSON.stringify([a.story, a.hush, a.queued, a.cine]));
  check('a torpedo in flight is a fight', a.torp.length === 0 && a.whyT === 'fight');
  check('nothing while a key hint that asks for a key now is up (the runner\'s)', a.hint.length === 0 && a.whyH === 'hint', JSON.stringify(a.hint));
  check('a hint that can wait (W forms the wing) holds the radio for its first 5 s only', a.form[0] && a.form[1], JSON.stringify(a.form));
  check('nothing once the mission is over', a.over === 0);
}

console.log('C. the gap, once only, the order');
{
  const a = J(`(() => { __mk(); const o = {}; const out = __run(60000); o.rows = L.log.filter(l => l.id && l.i === 0).map(l => [l.id, l.t]); o.lines = __rows(out);
    // the end of each row: the last tick a line of it was up
    o.gaps = []; let end = null, cur = ''; out.forEach((x, k) => { const id = x ? x.split('.')[0] : ''; if (id && id !== cur && end != null) o.gaps.push((k - end) * 50); if (id) end = k + 1; cur = id || cur; });
    o.dur = campLullDur(CAMPLULL_ROWS.find(r => r.id === 'm1-ceres')); o.first = out.findIndex(x => x) * 50;
    const more = __rows(__run(120000)); o.more = more; o.used = Object.keys(L.used); return o; })()`);
  check('in the calm of the flight out the first character beat comes after half a second, line by line in order', a.lines.slice(0, 4).join(' ') === 'm1-ceres.1 m1-ceres.2 m1-ceres.3 m1-ceres.4' && a.first <= 600, JSON.stringify(a.lines) + ' ' + a.first);
  check('the next row starts no sooner than 12 s after the last one ended', a.gaps.length >= 1 && a.gaps.every(x => x >= 12000) && a.gaps[0] < 12200, JSON.stringify(a.gaps));
  check('the beats of a part are said in the table\'s order', a.rows.map(r => r[0]).join(' ') === 'm1-ceres m1-moon', JSON.stringify(a.rows));
  check('each row once: with both said, three more minutes of calm say nothing', a.more.length === 0 && a.used.length === 2, JSON.stringify(a.more));
}

console.log('D. cut at once');
{
  const a = J(`(() => { __mk(); const o = {}; const out = __run(4000); o.up = out[out.length - 1]; __foe(1700); const cut = __run(100); o.cut = cut; o.view = L.view; o.cuts = L.cuts; o.log = L.log[L.log.length - 1];
    __nofoe(); const later = __rows(__run(40000)); o.later = later; o.gap = later.length ? L.log.find(l => l.id === 'm1-moon').t - o.log.t : 0;
    // and by the story
    __mk(); __run(2000); C.m1scene = { id: 'x', lines: [], done: false }; o.story = __run(50)[0]; o.storyCut = L.log[L.log.length - 1].cut; return o; })()`);
  check('a hostile comes within range while a line is up: the strip is empty on that very tick, and the cut is noted', a.up === 'm1-ceres.2' && a.cut[0] === '' && a.cut[1] === '' && a.view === null && a.cuts === 1 && a.log.cut === 'fight', JSON.stringify(a));
  check('the row that was cut is not said again; the next row waits out the gap from the cut', a.later.every(x => x.indexOf('m1-ceres') < 0) && a.later[0] === 'm1-moon.1' && a.gap >= 12000, JSON.stringify(a.later) + ' ' + a.gap);
  check('the story cuts it as fast', a.story === '' && a.storyCut === 'story', a.storyCut);
}

console.log('E. what just happened');
{
  // each moment is made in a fight (a hostile near), so nothing is said; then the hostile goes and the row comes in the first calm
  const one = (make, pre = '') => J(`(() => { __mk(); L.used['m1-ceres'] = L.used['m1-moon'] = true; ${pre} const f = __foe(900); __run(500); ${make} const during = __rows(__run(3000)); __nofoe(); const first = __run(1000).findIndex(x => x) * 50; const after = __rows(__run(12000)); return { during, after: __rows([SAID[0]].concat(after)).filter(Boolean), first }; })()`);
  const rows = {
    'm1-hurt-noor': one(`__wing('noor').hp -= 3;`), 'm1-hurt-pim': one(`__wing('pim').hp -= 3;`),
    'm1-hurt-hale': one(`{ const m = __me(); m.maxHp = m.maxHp || m.hp; m.hp = m.maxHp * 0.5; }`),
    'm1-kill-hale': one(`campLullHear(L, C, { type: 'boom', team: 'alien', by: __me().id });`), 'm1-kill-noor': one(`campLullHear(L, C, { type: 'boom', team: 'alien', by: __wing('noor').id });`), 'm1-kill-pim': one(`campLullHear(L, C, { type: 'boom', team: 'alien', by: __wing('pim').id });`),
    'm1-runcaught': one(`D.run.st = 'caught';`, `const D = m1deployState(C); D.run = { id: 'x', st: 'run' }; __run(100);`), 'm1-rungone': one(`D.run.st = 'gone';`, `const D = m1deployState(C); D.run = { id: 'x', st: 'run' }; __run(100);`),
    'm1-exposed': one(`D.exposed = true; __run(2000); D.exposed = false;`, `const D = m1deployState(C);`),
    'm1-mend': one(`D.healedMe = 3.5; { const m = __me(); m.x = C.carrier.x + 200; m.y = C.carrier.y; f.x = m.x + 900; f.y = m.y; }`, `const D = m1deployState(C);`),
    'm1-rockhit': one(`D.rockHits = 1;`, `const D = m1deployState(C);`),
    'm1-rockpass': one(`{ const m = __me(); D.rocks = [{ x: m.x, y: m.y + 80, r: 50 }]; m.vx = 300; __run(200); D.rocks[0].y += 2000; }`, `const D = m1deployState(C);`),
    'm1-freighter': one(`{ const fr = C.by['freighter-t1']; fr.maxHp = fr.maxHp || fr.hp; fr.hp = fr.maxHp * 0.5; }`),
    'm1-clear': one(`C.m1.hail = 'fight'; C.m1.fightAt = m1flowClock(C); __run(200); __nofoe(); __run(100); __foe(900);`)
  };
  Object.keys(rows).forEach(id => { const r = rows[id]; check(`${id}: nothing during the fight, then its lines in the first calm`, r.during.length === 0 && r.after.length >= 1 && r.after.every(x => x.split('.')[0] === id) && r.first <= 600, JSON.stringify(r)); });
  const b = J(`(() => { __mk(); L.used['m1-ceres'] = L.used['m1-moon'] = true; const o = {}; const f = __foe(900); __wing('noor').hp -= 3; __run(30000); __nofoe(); o.stale = __rows(__run(15000));
    __mk(); L.used['m1-ceres'] = L.used['m1-moon'] = true; const m = __me(); m.maxHp = m.maxHp || m.hp; m.hp = m.maxHp * 0.9; __foe(900); __run(200); m.hp -= 1; __run(500); __nofoe(); o.light = __rows(__run(15000));
    __mk(); L.used['m1-ceres'] = L.used['m1-moon'] = true; const D = m1deployState(C); __foe(900); D.exposed = true; __run(1000); __nofoe(); o.still = __rows(__run(8000)); D.exposed = false; o.back = __rows(__run(3000)); return o; })()`);
  check('a moment older than 25 s is not "what just happened": it is dropped', b.stale.length === 0, JSON.stringify(b.stale));
  check('a scratch on the fighter he flies (hull over 60 percent) is not spoken of', b.light.length === 0, JSON.stringify(b.light));
  check('"we are back on her" is not said while the cruiser is still away; it is when she is back', b.still.length === 0 && b.back[0] === 'm1-exposed.1', JSON.stringify(b));
}

console.log('F. no joke after a loss; all of a row fits before the next scene');
{
  const a = J(`(() => { const o = {}; __mk(); campLullHear(L, C, { type: 'boom', team: 'earth', kind: 'fighter', id: 'zz' }); const out = __run(59000); o.sober = __rows(out); o.then = __rows(__run(3000));
    __mk(); L.used['m1-ceres'] = L.used['m1-moon'] = true; __foe(900); campLullHear(L, C, { type: 'boom', team: 'alien', by: __me().id }); __wing('noor').hp -= 3; __run(300); campLullHear(L, C, { type: 'boom', team: 'earth', kind: 'fighter', id: 'zz' }); __nofoe(); o.dropped = __rows(__run(20000));
    // a scene of the story due in 6 s: the four-line beat (about 11 s) does not start, the two-line one (about 4.5 s) does
    __mk(); const F = C.m1.flow; F.done.road = false; F.endAt.launch = m1flowClock(C) - 6; o.room = Math.round(campLullRoom(C) * 10) / 10; o.fit = __rows(__run(5000)); o.durs = [campLullDur(CAMPLULL_ROWS[0]), campLullDur(CAMPLULL_ROWS[1])];
    __mk(); C.m1.flow.done.road = false; C.m1.flow.endAt.launch = m1flowClock(C) - 9; o.room2 = Math.round(campLullRoom(C) * 10) / 10; o.none = __rows(__run(2900)); return o; })()`);
  check('for a minute after one of ours is lost no light row is said (the Ceres beat waits; the Moon one, not a joke, is said)', a.sober.every(x => x.indexOf('m1-moon') === 0) && a.sober.length === 2 && a.then[0] === 'm1-ceres.1', JSON.stringify([a.sober, a.then]));
  check('what was waiting to be said when one of ours was lost is not said', a.dropped.length === 0, JSON.stringify(a.dropped));
  check('with 6 s before the next scene the long beat is passed over and the short one, which fits, is said whole', a.room === 6 && a.durs[0] > 6000 && a.fit.join(' ') === 'm1-moon.1 m1-moon.2', JSON.stringify(a));
  check('with 3 s left nothing is started', a.room2 === 3 && a.none.length === 0, JSON.stringify(a.none));
}

console.log('G. the switch');
{
  const a = J(`(() => { const o = {}; __mk(); campLullSet(false); o.forced = __rows(__run(20000)).length; campLullSet(null);
    __mk(); CAMP.flags.lullchat = false; o.table = __rows(__run(20000)).length; CAMP.flags.lullchat = true;
    __mk(); location = { search: '?preview=1&lullchat=0', pathname: '/night-all/index.html' }; o.addr = __rows(__run(20000)).length; o.on = campLullOn(C);
    location = { search: '?preview=1&chatter=0', pathname: '/night-all/index.html' }; __mk(); o.strip = __rows(__run(20000)).length;
    location = { search: '?preview=1', pathname: '/night-all/index.html' }; __mk(); o.back = __rows(__run(20000)).length;
    const C2 = campNew(1, [], { seed: 1, mission: 3 }); o.other = campLullMission(C2) + '|' + campLullOn(C2); o.view = (() => { __mk(); __run(1500); return L.view; })(); return o; })()`);
  check('off by a test\'s word, by the table (CAMP.flags.lullchat) and by the address (?lullchat=0): nothing is said', a.forced === 0 && a.table === 0 && a.addr === 0 && a.on === false, JSON.stringify(a));
  check('the characters\' own switch off (?chatter=0: no radio strip) says nothing either; back on, it talks', a.strip === 0 && a.back > 0, JSON.stringify(a));
  check('a line is shown the way a wingman\'s bark is: bark true (the voice is never asked for a recording), with its name, its words and its own time', !!a.view && a.view.bark === true && a.view.lull === true && a.view.ms > 1000 && a.view.name === 'Pim' && typeof a.view.text === 'string' && a.view.text.length > 5, JSON.stringify(a.view));
  const s = J(`(() => { __mk(); const S = chatxNew(); let said = 0, spoke = 0; const was = window.chatxSpeak; window.chatxSpeak = () => { spoke++; return true; }; for (let k = 0; k < 200; k++) { C.t += 50; const v = chatxTick(S, C, false); if (v) { said++; chatxVoiceWatch(S, v); } } window.chatxSpeak = was; return { said, spoke, lull: !!S.lull, view: !!CHATX.view || said > 0 }; })()`);
  check('through the flight scene\'s own door (chatxTick) the line reaches the radio strip, and no voice is asked for', s.lull && s.said > 0 && s.spoke === 0, JSON.stringify(s));
}
check('nothing was thrown', g.errors.length === 0, g.errors.slice(0, 2).join(' | '));

console.log('H. Mission 1 flown by the two bot players: the battle is the same with the chatter on, switched off, or not there');
{
  const strip = o => JSON.stringify(Object.assign({}, o, { x: null }));
  const OFF = { pre: 'campLullSet(false); ' + M1DEPLOY_CHATTER.pre, each: M1DEPLOY_CHATTER.each };
  for (const [who, seed] of [['good', 1], ['good', 2], ['careless', 1], ['careless', 2]]) {
    const bare = m1deployPlay(seed, who), on = m1deployPlay(seed, who, M1DEPLOY_CHATTER), off = m1deployPlay(seed, who, OFF);
    const rows = on.x.log.filter(l => l.id && l.i === 0), ids = rows.map(l => l.id);
    check(`${who}, seed ${seed}: the same result, second, hulls and story (${bare.result} at ${bare.t} s) with the chatter on and with it switched off`, strip(on) === strip(bare) && strip(off) === strip(bare), strip(on) + ' | ' + strip(bare));
    check(`${who}, seed ${seed}: on, it talks (${ids.join(', ')}): the flight out's two beats, no row twice, never a line up outside the calm; off, not a word`, ids[0] === 'm1-ceres' && ids[1] === 'm1-moon' && new Set(ids).size === ids.length && on.x.bad === 0 && off.x.log.length === 0, JSON.stringify(on.x.log.filter(l => l.cut)) + ' bad ' + on.x.bad);
    const starts = rows.map(l => l.t), gapOk = starts.every((t, k) => k === 0 || t - starts[k - 1] >= 12000);
    check(`${who}, seed ${seed}: rows start at least 12 s apart`, gapOk, JSON.stringify(starts));
  }
}

console.log('I. Missions 2 and 3: the same scheduler, a smaller set');
{
  // (two pages, one with the chatter and one without, each flying Mission 2 and then 3: a second battle in one page does not start exactly as the first did, with or without the chatter, so on and off are compared like for like)
  const A = m2Lane(), B = m2Lane();
  const fly = (P, mission, secs, lull) => P.J(`(() => { campLullSet(${lull ? 'null' : 'false'}); const C = campNew(1, [], { seed: 3, mission: ${mission} }); campCockpitStartPilot(C); __t(C, 120); campFleetQDo(C, 'go', 'key'); const LL = campLullNew(); let bad = 0;
    for (let i = 0; i < 60 * ${secs} && !C.result; i++) { campStep(C, 1 / 60); C.events.forEach(e => campLullHear(LL, C, e)); const v = campLullTick(LL, C, false); if (v && campLullCalm(LL, C, false)) bad++; C.events.length = 0; }
    campLullSet(null); return { ids: LL.log.filter(l => l.id && l.i === 0).map(l => l.id), bad, sum: C.ships.reduce((a, u) => a + u.x * 3 + u.y * 7 + u.hp * 11, 0) + C.t + (C.kills || 0) * 1000, mis: campLullMission(C) }; })()`);
  const m2on = fly(A, 1, 200, true), m3on = fly(A, 2, 115, true), m2off = fly(B, 1, 200, false), m3off = fly(B, 2, 115, false);
  check('Mission 2: the beats at Ceres and after the President leaves are said (' + m2on.ids.join(', ') + '), never outside the calm', m2on.mis === 'm2' && m2on.ids.indexOf('m2-admiral') === 0 && m2on.ids.indexOf('m2-blake') > 0 && m2on.bad === 0, JSON.stringify(m2on));
  check('Mission 2: every ship is where it is without the chatter', m2on.sum === m2off.sum && m2off.ids.length === 0, m2on.sum + ' ' + m2off.sum);
  check('Mission 3: the beats in the rings are said (' + m3on.ids.join(', ') + '), never outside the calm', m3on.mis === 'm3' && m3on.ids.indexOf('m3-saturn') === 0 && m3on.ids.indexOf('m3-quiet') > 0 && m3on.bad === 0, JSON.stringify(m3on));
  check('Mission 3: every ship is where it is without the chatter', m3on.sum === m3off.sum && m3off.ids.length === 0, m3on.sum + ' ' + m3off.sum);
  check('nothing was thrown (Missions 2 and 3)', A.g.errors.length === 0 && B.g.errors.length === 0, A.g.errors.concat(B.g.errors).slice(0, 2).join(' | '));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
