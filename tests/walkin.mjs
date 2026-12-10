// smoke: the walk-in spine: the order for start, win and loss with stubs, the skip keys, the switch, a missing or broken scene, the hand-over into the mission (plain Node)
// Card space-game-walkin-spine (Troy, 1 Dec 2026: the way in "just like X-Wing"). src/walkin.js is the sequencer (pure), src/walkinscene.js the scene that shows it, src/walk<scene>.js the five scenes (stubs until their owners
// replace them), docs/WALKIN.md the note. This walks the order with the stubs and a host that only records.
//   A. the order: start, won, retry; every scene entered once, the walk done at the end, the target
//   B. the skip: Enter or Space ends the scene on screen (after its grace), Esc ends the walk, nothing after the end
//   C. the switch: the flag, ?walkin= in its spellings, a browser driven by automation (ON too), a test's walkinSet
//   D. a scene that is missing, or that throws, never stops the walk
//   E. the scenes: five registered with one shape, their words in content, the N panel row, the scene in the game's list, the script order
//   F. the ways in: the title's Campaign door, the win's way home, the retry, each behind the switch
// Run: node tests/walkin.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ walkin: 'table' }); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`CAMP.flags.cruisertitle = false;`); // (the spine's own order is the old one: on the cruiser title the start is the one move, tests/walkoneshot.mjs)
g.run(`CAMP.flags.meetcrew = false;`); // (and without the crew's intro, which is one step more on the first start: tests/avatarbox.mjs)
g.run(`['approach', 'readyroom', 'briefing', 'launch', 'landing'].forEach(id => walkRegister(walkStub(id)))`); // the real scenes replace their stubs in their own files and have their own tests; the spine's rules are walked with stubs
// a host that records what the scenes did, and a runner that ticks a walk to its end at 100 ms a step
g.run(`window.__host = () => { const h = { calls: [], title(a, b) { h.calls.push('title:' + a + '|' + b); }, say(t) { h.calls.push('say'); }, reset(id) { h.calls.push('reset:' + id); } }; return h; };
  window.__run = (event, ctx, opts) => { const w = walkNew(event, ctx), h = __host(), seen = []; let guard = 0; while (!w.done && guard++ < 400) { walkTick(w, h, 100); const id = walkId(w); if (id && seen[seen.length - 1] !== id) seen.push(id); } return { seen, done: w.done, target: w.target, log: w.log, ms: guard * 100, steps: w.steps, ctx: w.ctx, calls: h.calls }; };`);
const CTX = { level: 1, mission: 0, techs: [] };

console.log('A. the order');
let r = J(`__run('start', ${JSON.stringify(CTX)})`);
check('start: the approach, the ready room, the briefing, the launch, in that order, each once, then the walk is done', r.done && r.seen.join() === 'approach,readyroom,briefing,launch', r.seen.join());
check('start: with stubs it takes about a second a scene (four seconds), and every scene was shown by name', r.ms >= 4000 && r.ms <= 5200 && ['Approach', 'Ready room', 'Briefing', 'Launch'].every(x => r.calls.some(c => c.indexOf('title:' + x) === 0)), r.ms);
check('start: the host was emptied before every scene', r.calls.filter(c => c.indexOf('reset:') === 0).map(c => c.slice(6)).join() === 'approach,readyroom,briefing,launch');
check('the hand-over: the Campaign scene starts with the mission, its techs, via retry (straight to the flight), no replay, and walkin: true (the walk brought it)', JSON.stringify(r.target) === JSON.stringify({ level: 1, mission: 0, techs: [], via: 'retry', replay: false, walkin: true }), JSON.stringify(r.target));
r = J(`__run('won', { level: 1, mission: 1, techs: ['shield'], reaction: 'good' })`);
check('won: the landing, the ready room, the briefing, the launch, then the NEXT mission (1.2) with the techs', r.done && r.seen.join() === 'landing,readyroom,briefing,launch' && r.target.level === 1 && r.target.mission === 1 && r.target.techs.join() === 'shield', JSON.stringify([r.seen, r.target]));
check('won: the ready room is told how it went (ctx.reaction)', r.ctx.reaction === 'good');
r = J(`__run('won', { level: 1, mission: 1, techs: [], noLanding: true, reaction: 'bad' })`);
check('won with noLanding (the landing was shown by a scene of its own first): the ready room, the briefing, the launch, and the reaction comes through', r.done && r.seen.join() === 'readyroom,briefing,launch' && r.ctx.reaction === 'bad', r.seen.join());
r = J(`__run('retry', { level: 3, mission: 2, techs: ['shield', 'plating'], replay: true })`);
check('retry: only the launch, in its short form (ctx.short), then the same mission, as a replay if it was one', r.done && r.seen.join() === 'launch' && r.ctx.short === true && r.target.level === 3 && r.target.mission === 2 && r.target.replay === true && r.target.via === 'retry', JSON.stringify([r.seen, r.ctx.short, r.target]));
check('start and won are not short, an unknown event is a start', J(`walkNew('start', {}).ctx.short`) === null && J(`walkNew('won', {}).ctx.short`) === null && J(`walkNew('nonsense', {}).event`) === 'start' && J(`walkNew('nonsense', {}).steps.join()`) === 'approach,readyroom,briefing,launch');

console.log('B. the skip');
g.run(`window.__w = walkNew('start', { level: 1, mission: 0, techs: [] }); window.__h = __host(); walkTick(__w, __h, 0);`);
check('the walk begins on its first scene at the first tick', J('walkId(__w)') === 'approach' && J('__w.i') === 0);
check('a skip key in the first quarter second does nothing (the press that began the walk must not skip its first scene)', J(`walkSkip(__w, __h)`) === false && J('walkId(__w)') === 'approach');
g.run(`walkTick(__w, __h, 300);`);
check('after that a skip ends the scene on screen: the next one starts at once, with its clock at 0', J(`walkSkip(__w, __h)`) === true && J('walkId(__w)') === 'readyroom' && J('__w.t') === 0, J('walkId(__w)'));
check('the keys are Enter, NumpadEnter and Space; Esc is the walk\'s; nothing else', J(`['Enter', 'NumpadEnter', 'Space'].every(walkSkipKey)`) === true && J(`['KeyA', 'Escape', 'Tab', 'ArrowUp'].some(walkSkipKey)`) === false && J(`walkAllKey('Escape') && !walkAllKey('Enter')`) === true);
g.run(`walkTick(__w, __h, 300); walkSkip(__w, __h); walkTick(__w, __h, 300); walkSkip(__w, __h); walkTick(__w, __h, 300); walkSkip(__w, __h);`);
check('skipping scene by scene to the end: the walk is done, with its target', J('__w.done') === true && J('__w.target.via') === 'retry', J('__w.log'));
check('a skip after the end does nothing', J('walkSkip(__w, __h)') === false && J('walkSkipAll(__w, __h)') === false);
g.run(`window.__w2 = walkNew('start', { level: 2, mission: 1, techs: ['shield'] }); walkTick(__w2, __h, 0); walkTick(__w2, __h, 50);`);
check('Esc ends the whole walk at once, even inside the grace, and flies the mission', J('walkSkipAll(__w2, __h)') === true && J('__w2.done') === true && J('__w2.target.level') === 2 && J('__w2.target.mission') === 1);

console.log('C. the switch');
check('the table has the walk ON for a player (this game was made with the table\'s switch: walkin: \'table\')', J('CAMP.flags.walkin') === true);
check('the node harness without a word of the walk has it OFF (today\'s flow from the title to the flight)', JSON.parse(nodeGame().run('JSON.stringify(CAMP.flags.walkin)')) === false);
g.run(`walkinSet(null); globalThis.navigator = undefined;`);
check('with no address and the table ON: the walk is on', J('walkinOn()') === true);
const say = s => J(`walkinAddrVal(${JSON.stringify(s)})`);
check('?walkin=0, off, no, false are off; 1, on, yes, true and a bare ?walkin are on; anything else says nothing (the same reading as every address switch, tests/addrswitch.mjs)', ['=0', '=off', '=no', '=false', '=OFF'].every(f => say('?walkin' + f) === false) && ['=1', '=on', '=yes', '=true', ''].every(f => say('?walkin' + f) === true) && ['=2', '=maybe'].every(f => say('?walkin' + f) === null) && say('') === null && say('?campaign=1') === null);
g.run(`globalThis.location = { search: '?walkin=off' };`);
check('the address ?walkin=off turns the whole walk off though the table says on', J('walkinOn()') === false);
g.run(`globalThis.location = { search: '?campaign=1' };`);
check('another address says nothing: the table decides (on)', J('walkinOn()') === true);
g.run(`globalThis.navigator = { webdriver: true };`);
check('a browser driven by automation has the walk ON too (the Chrome batch runs on what a player has)', J('walkinOn()') === true);
g.run(`globalThis.location = { search: '?walkin=0' };`);
check('... and ?walkin=0 turns it off there as anywhere', J('walkinOn()') === false);
g.run(`globalThis.navigator = undefined; globalThis.location = { search: '' }; CAMP.flags.walkin = false;`);
check('the N panel row (CAMP.flags.walkin) off turns it off', J('walkinOn()') === false);
g.run(`CAMP.flags.walkin = true;`);
check('a test\'s walkinSet beats everything: true or false, null gives it back', J('(walkinSet(false), walkinOn())') === false && J('(walkinSet(true), walkinOn())') === true && J('(walkinSet(null), walkinOn())') === true);

console.log('D. a scene that is missing or broken');
g.run(`window.__keep = Object.assign({}, WALKIN.scenes); delete WALKIN.scenes.readyroom;`);
r = J(`__run('start', ${JSON.stringify(CTX)})`);
check('a scene that is not registered is passed over (logged), the others are shown, the walk ends', r.done && r.seen.join() === 'approach,briefing,launch' && r.log.some(l => l === 'missing readyroom'), JSON.stringify(r.log));
g.run(`WALKIN.scenes.readyroom = { id: 'readyroom', enter() { throw new Error('boom'); }, update() {}, skip() {}, done() { return true; } };`);
r = J(`__run('start', ${JSON.stringify(CTX)})`);
check('a scene that throws as it starts is passed over', r.done && r.seen.join() === 'approach,briefing,launch' && r.log.some(l => /^enter readyroom threw/.test(l)), JSON.stringify(r.log));
g.run(`WALKIN.scenes.readyroom = { id: 'readyroom', enter() {}, update() { throw new Error('boom'); }, skip() {}, done() { return false; } };`);
r = J(`__run('start', ${JSON.stringify(CTX)})`);
check('a scene that throws while it runs ends itself and the walk goes on (it never traps the player)', r.done && r.seen.join() === 'approach,readyroom,briefing,launch' && r.log.some(l => /^update readyroom threw/.test(l)), JSON.stringify(r.log));
g.run(`WALKIN.scenes.readyroom = { id: 'readyroom', enter() {}, update() {}, skip() {}, done() { return false; } };`);
g.run(`window.__w3 = walkNew('start', {}); window.__h3 = __host(); walkTick(__w3, __h3, 0); for (let i = 0; i < 9; i++) walkTick(__w3, __h3, 400);`);
check('a scene that is never done (the real ready room waits for the player): the walk waits there, and a skip key gets the player out', J('walkId(__w3)') === 'readyroom' && J('__w3.t') >= 1600 && (g.run('walkSkip(__w3, __h3)'), J('walkId(__w3)') === 'briefing'), J('walkId(__w3)'));
g.run(`WALKIN.scenes = __keep;`);

g.run(`window.__keep2 = Object.assign({}, WALKIN.scenes); window.__beats = 0; WALKIN.scenes.briefing = { id: 'briefing', enter() {}, update() {}, skip() { return ++__beats < 3 ? 'stay' : null; }, done() { return false; } }; window.__w4 = walkNew('start', {}); window.__h4 = __host(); walkTick(__w4, __h4, 0); for (let i = 0; i < 7; i++) walkTick(__w4, __h4, 400); window.__at = walkId(__w4);`);
check('a scene whose skip() answers stay keeps the screen (the briefing steps beat by beat on each press) and leaves on the press it does not stay for', J('__at') === 'readyroom' || J('__at') === 'briefing');
g.run(`for (let i = 0; i < 6 && walkId(__w4) !== 'briefing'; i++) { walkSkip(__w4, __h4); walkTick(__w4, __h4, 300); }`);
check('the walk reached the briefing', J('walkId(__w4)') === 'briefing');
check('first press: stay (still the briefing, the time goes on); second press: stay; third: on to the launch', (g.run('walkTick(__w4, __h4, 300); walkSkip(__w4, __h4)'), J('walkId(__w4)') === 'briefing') && (g.run('walkSkip(__w4, __h4)'), J('walkId(__w4)') === 'briefing') && (g.run('walkSkip(__w4, __h4)'), J('walkId(__w4)') === 'launch'), J('__w4.log'));
g.run(`WALKIN.scenes = __keep2;`);

console.log('E. the scenes and the pieces');
const ids = ['approach', 'readyroom', 'briefing', 'launch', 'landing'];
check('five scenes are registered, each with the one shape (enter, update, skip, done, leave) and as stubs until their owners replace them', ids.every(id => J(`(() => { const s = WALKIN.scenes[${JSON.stringify(id)}]; return !!s && s.id === ${JSON.stringify(id)} && ['enter', 'update', 'skip', 'done', 'leave'].every(f => typeof s[f] === 'function'); })()`)));
check('every id the order names is a registered scene', J(`Object.values(WALKIN.order).every(list => list.every(id => !!WALKIN.scenes[id]))`));
check('every scene has its name and the hint, the step count and the N panel row have words, in content (no raw key)', ids.every(id => J(`uiText('walk.${id}.name') !== 'walk.${id}.name'`)) && J(`uiText('walk.hint') !== 'walk.hint' && uiText('walk.step', { n: 1, m: 4 }) === '1 of 4' && uiText('camp.ui.tune.row.walkin') !== 'camp.ui.tune.row.walkin'`));
check('the N panel has the row (the group systems, a switch, felt at the next start)', J(`(() => { const r = CAMP_TUNE.rows.find(x => x.id === 'walkin'); return !!r && r.kind === 'flag' && r.flag === 'walkin' && r.group === 'systems'; })()`) && J('campTuneDefault("walkin")') === true);
const main = readFileSync(ROOT + '/src/main.js', 'utf8'), html = readFileSync(ROOT + '/index.html', 'utf8');
check('the WalkIn scene is in the game\'s scene list', /CampHub, WalkIn(, WalkLaunch)?(, DockFly)?(, BayView)?\]/.test(main));
const at = f => html.indexOf('src="src/' + f + '.js"');
check('the scripts load in an order that works: the sequencer first, then its scene and the five stubs, all before main.js', at('walkin') > 0 && at('walkinscene') > at('walkin') && ['walkapproach', 'walkreadyroom', 'walkbriefing', 'walklaunch', 'walklanding'].every(f => at(f) > at('walkinscene') && at(f) < at('main')));
check('no scene file bakes in a name: none of the stubs, the sequencer or the host says Hale, Noor, Pim, Arjun or the name of the ship', ['walkin', 'walkinscene', 'walkapproach', 'walkreadyroom', 'walkbriefing', 'walklaunch', 'walklanding'].every(f => !/Hale|Noor|Pim|Arjun|Wedge|Tyr|Ceres/.test(readFileSync(ROOT + '/src/' + f + '.js', 'utf8').replace(/\/\/.*$/gm, ''))));

console.log('F. the ways in, each behind the switch');
const cs = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
check('the title\'s Campaign door goes into the walk when it is on, and to the ready room as ever when it is not', /function campaignStart\(s, level\) \{[^}]*walkinOn\(\)\) \{ walkGo\(s, 'start'\); return; \} go\(s, 'CampHub', \{\}\)/.test(cs));
check('a mission won goes home through the walk (homeAfterWin: the landing, the ready room), off: nextMission as before', /homeAfterWin\(brief\) \{ if \(typeof walkinOn === 'function' && walkinOn\(\)\) walkGo\(this, 'won', [^;]*; else this\.nextMission\(brief\); \}/.test(cs) && /showWon\(\); else this\.homeAfterWin\(/.test(cs));
check('a lost mission\'s Enter and the pause card\'s Restart both go through retryMission (the launch in its short form), off: straight to the flight as before', /if \(c === 'Enter'\) this\.retryMission\(\)/.test(cs) && /campKeyIs\('restart', c\)[^;]*this\.retryMission\(\)/.test(cs) && /walkGo\(this, 'retry'/.test(cs));
check('walkGo starts the WalkIn scene with the event and the mission the save says is next (a plain walk context from the save)', J(`(() => { let got = null; globalThis.go = (s, key, data) => { got = { key, data }; }; walkGo({}, 'start', { level: 2, mission: 1, techs: [] }); return got; })()`).key === 'WalkIn' && J('walkCtxFor({ level: 2, mission: 1, levelDone: 0, techs: ["shield"] }).level') === 2 && J('walkCtxFor({ level: 2, mission: 1, levelDone: 0, techs: ["shield"] }).mission') === 1);
check('the title\'s Campaign door cuts straight into the one-shot push-in: no fade out, none in (a black dip read as a page refresh)', J(`(() => { let viaGo = false, got = null; CAMP.flags.cruisertitle = true; globalThis.go = () => { viaGo = true; }; const s = { carrier: {}, scene: { start: (k, d) => { got = { k, d }; } } }; walkGo(s, 'start', { level: 1, mission: 0, techs: [] }); return { viaGo, k: got && got.k, cut: got && got.d && got.d.cut, leaving: s.leaving }; })()`).cut === true);
check('a win goes home through the rear dock and the ready room is still told how the win went (the landing scene told it; the dock now plays that step)', J(`(() => { let got = null, after = null; globalThis.go = (s, key, data) => { got = { key, data }; }; globalThis.rbayStart = (s, form, cb) => { after = cb; return true; }; const camp = { level: 1, L: { mission: 0 }, carrier: { hp: 30, maxHp: 100 }, lostShips: 0, kills: 2, t: 90000 }; try { walkGo({ camp, hideCard() {} }, 'won', { level: 1, mission: 0, techs: [], camp }); const early = got; if (after) after(); return { early: !!early, key: got && got.key, mood: got && got.data && got.data.ctx && got.data.ctx.reaction && got.data.ctx.reaction.mood, noLanding: got && got.data && got.data.ctx && got.data.ctx.noLanding }; } finally { delete globalThis.rbayStart; } })()`).mood === 'close');
check('no console errors', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nWALKIN FAIL: ${failed} of ${n}` : `\nWALKIN PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
