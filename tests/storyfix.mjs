// smoke: the story fixes of 13 Dec 2026 (play lane only, src/storyfix.js): one switch, CAMP.flags.storyfix (on), ?storyfix=0; for each of the twelve fixes the on path and the off path; no new line says what the story has not shown; Noor never says where she is from
// Card space-game-story-fixes-13dec (Troy read the questions page and marked the holes of missions 1.1 and 1.2 "fix it"). Every new line is an ORCH draft for Troy to edit: this file pins that a line is THERE and where, and its words only where the words are the fix.
// Run: node tests/storyfix.mjs   (exit code 1 on a failed check). Node only; the pictures are looked at in Chrome by hand.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame({ storyfix: 'table', m1story: 'table', chatter: 'table' });
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__at = (search, f) => { const keep = location; location = { search }; try { return f(); } finally { location = keep; } };
  window.__off = f => __at('?storyfix=0', f);
  window.__won = (...ids) => { const P = campProgressNew(); P.results = {}; ids.forEach(id => { P.results[id] = { score: 2400, bonuses: ['a', 'b'], t: 100, hull: 500, lost: 0, tries: 1 }; }); P.level = 1; P.mission = ids.length; return P; };
  // a whole story mission flown headless (the battle tells the scenes line by line): every line said, in order, as 'Who: words', the scenes in order, and how it ended. each(C, o): a look every tick
  window.__fly = (mission, o) => { o = o || {}; const C = campNew(1, [], { seed: o.seed || 1, mission }), out = { lines: [], scenes: [], result: '' }; if (o.setup) o.setup(C);
    const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && fg && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true);
    let last = null, sc = '';
    for (let i = 0; i < 30 * (o.secs || 900) && !C.result; i++) { campStep(C, 1 / 30); const d = C.m1scene && !C.m1scene.done ? C.m1scene : null; if (d && d.id !== sc) { sc = d.id; out.scenes.push(sc); } if (d && d.now && d.now !== last) { last = d.now; if (d.now.text) out.lines.push(d.now.who + ': ' + d.now.text); } if (o.each) o.each(C, out); if (o.until && o.until(C, out)) break; }
    out.result = C.result ? String(C.result.won != null ? (C.result.won ? 'won' : 'lost') : C.result.kind || C.result) : ''; out.C = null; if (o.end) o.end(C, out); return out; };
`);
const WORDS = () => J(`Object.keys(STORYFIX.lines).map(k => [k, STORYFIX.lines[k].who, STORYFIX.lines[k].text])`);
const KEYS = () => J(`Object.keys(UI_TEXT).filter(k => /^sf\\./.test(k)).map(k => [k, UI_TEXT[k]])`);

console.log('0. the switch');
check('ON in the play lane\'s table; ?storyfix=0 turns it off and ?storyfix=1 on, whatever the table says; a node test that does not ask for it starts with it off', /\n    storyfix: true, /.test(src('src/campaign.js')) && J('storyfixOn()') === true && J('__off(storyfixOn)') === false && P(`CAMP.flags.storyfix = false; const r = [storyfixOn(), __at('?x=1&storyfix=1', storyfixOn)]; CAMP.flags.storyfix = true; return r;`).join() === 'false,true' && nodeGame().run('CAMP.flags.storyfix') === false);
check('a fix of a story mission does nothing while that story is off', P(`const a = [storyfixM1(), storyfixM2()]; CAMP.flags.m1story = false; CAMP.flags.m2story = false; const b = [storyfixM1(), storyfixM2()]; CAMP.flags.m1story = true; CAMP.flags.m2story = true; return a.concat(b);`).join() === 'true,true,false,false');
check('the page loads the file, and its shown words are a content file of their own in the family sf., which the voice pack rules shown only and never lists', /<script src="src\/storyfix\.js"><\/script>/.test(src('index.html')) && KEYS().length > 0 && KEYS().every(([k, t]) => src('content/text/storyfix.md').includes(`| ${k} | ${t} |`)) && KEYS().every(([k]) => { const f = J(`voicePackFamily('${k}')`); return !!f && !f.spoken; }) && P(`const c = voicePackCatalogue(), w = Object.keys(UI_TEXT).filter(k => /^sf\\./.test(k)).map(k => UI_TEXT[k]).concat(Object.keys(STORYFIX.lines).map(k => STORYFIX.lines[k].text)); return c.lines.filter(l => /^sf\\./.test(l.key || '') || w.includes(l.text)).length;`) === 0);

console.log('1. question 16: mission 1.1 has its own sober debrief and ready-room line');
const card = s => J(`${s}`);
const won11 = card(`storyfixCard('won', '1.1')`), won11off = card(`__off(() => storyfixCard('won', '1.1'))`);
check('on: the won card of 1.1 is Hale then Arjun, two short lines that name Blake, and neither is the old "Three out, three back" or "Thank you"', won11 && won11.length === 2 && won11[0].name === 'Hale' && won11[1].name === 'Arjun' && /Blake/.test(won11.map(l => l.text).join(' ')) && won11.every(l => l.text.split(/\s+/).length <= 12 && !/Three out|Thank you/.test(l.text)), JSON.stringify(won11));
check('off, or with Mission 1\'s story off, or for any other card or mission: nothing of its own (the old exchange is drawn)', won11off === null && card(`storyfixCard('lost', '1.1')`) === null && card(`storyfixCard('won', '1.3')`) === null && P(`CAMP.flags.m1story = false; const r = storyfixCard('won', '1.1'); CAMP.flags.m1story = true; return r;`) === null);
check('the flight scene asks it first and falls back to the old rows (the old keys and words are untouched)', /storyfixCard\(surface/.test(src('src/campaignscene.js')) && J(`UI_TEXT['camp.xc.c11-won.1']`) === 'Transport\'s in. Three out, three back.' && J(`UI_TEXT['camp.xc.c11-won.2']`) === 'Three berths filled. Thank you.' && J(`UI_TEXT['scr.room.clean.1']`) === 'Clean run. That\'s how it\'s done.');
const room = (p, o) => J(`wroomModel(${p}, ${o}).line`);
const r0 = room(`__won('1.1')`, `{ last: { hull: 590, lost: 0 }, n: 0 }`), r1 = room(`__won('1.1')`, `{ last: { hull: 590, lost: 0 }, n: 1 }`);
check('on: after 1.1 is won the ready room\'s line is one of the two sober ones (Hale, then Noor on the next visit), never "Clean run"', r0.who === 'hale' && r0.key === 'sf.room11.1' && r1.who === 'noor' && r1.key === 'sf.room11.2' && /Blake/.test(r0.text) && !/Clean run|Textbook|scratch/.test(r0.text + r1.text), JSON.stringify([r0, r1]));
check('off: the room says "Clean run. That\'s how it\'s done." as before; and on, after any later mission, or coming in from the title, the room\'s own pools', J(`__off(() => wroomModel(__won('1.1'), { last: { hull: 590, lost: 0 }, n: 0 }).line.key)`) === 'scr.room.clean.1' && room(`__won('1.1', '1.2')`, `{ last: { hull: 590, lost: 0 }, n: 0 }`).key === 'scr.room.clean.1' && room(`__won('1.1')`, `{ last: null, n: 0 }`).key === 'scr.room.hello.1');
check('on: the hub\'s "Clean run. Nobody scratched." exchange is not shown after 1.1; off it is, and on after 1.2 it is', P(`chatxSet(true); const a = chatxhReady(__won('1.1')), b = __off(() => chatxhReady(__won('1.1'))), c = chatxhReady(__won('1.1', '1.2')); chatxSet(null); return [a === null, b && b[0].text, c && c[0].text];`).join('|') === 'true|Clean run. Nobody scratched.|Clean run. Nobody scratched.');

console.log('2. question 17: the decoy line is not said');
g.run(`window.__hail = () => { campQuickAddr('?lab=1&quick=1&beat=hail'); const C = campNew(1, [], { seed: 1 }); campQuickApply(C, campQuickBeats().findIndex(b => b.id === 'hail')); for (let i = 0; i < 30 * 40 && !(C.m1scene && C.m1scene.id === 'hail'); i++) campStep(C, 1 / 30); campQuickAddr(''); return C.m1scene && C.m1scene.id === 'hail' ? C.m1scene.lines.filter(l => l.text).map(l => l.who + ': ' + l.text) : null; };`);
const hailOn = J('__hail()'), hailOff = J('__off(__hail)'), DECOY = "Pim: The hold's empty. It was a decoy.";
check('off: the hail is the table\'s fifteen lines, the decoy line among them', hailOff && hailOff.join('|') === J(`M1STORY.hail.lines.filter(l => l.text).map(l => l.who + ': ' + l.text)`).join('|') && hailOff.includes(DECOY), JSON.stringify(hailOff));
check('on: the same hail without that one line: Pim says "On my way back." and Hale hails the unknown ship next', hailOn && !hailOn.includes(DECOY) && hailOn.length === hailOff.length - 1 && hailOn.join('|') === hailOff.filter(l => l !== DECOY).join('|') && hailOn[hailOn.indexOf('Pim: On my way back.') + 1].startsWith('Hale: Unknown ship'), JSON.stringify(hailOn));
check('the line stays in the story\'s table (its recording is not orphaned by a deleted word)', J(`M1STORY.hail.lines.some(l => l.text === STORYFIX.decoy)`));

console.log('3. question 18: the miner\'s death is told, and the later lines follow it');
g.run(`
  window.__kill = (C, u) => { if (u && u.hp > 0) { u.deathless = false; campHurt(C, u, 1e6); if (u.hp > 0) u.hp = 0; } };
  // mission 1.1 flown to the start of the fight, the miner killed 'with' Pim there, with Pim 'lost' first, or 'never' (he lives)
  window.__miner = how => { return __fly(0, { secs: 600, until: C => C.m1.hail === 'fight', each: (C, o) => { const P = C.m1.pim; if (how === 'never' || !P || P.st === 'idle') return; if (!o.did && (C.t - P.t) / 1000 >= 4) { o.did = true; o.at = C.t; if (how === 'lost') __kill(C, C.by[P.id]); } if (o.did && !o.dead && C.t - o.at >= 1000) { o.dead = true; __kill(C, P.minerU || m1storyMinerOf(C)); } }, end: (C, o) => { o.cues = Object.keys(C.cues); } }); };
`);
const GONE = J(`STORYFIX.lines['q18.gone'].who + ': ' + STORYFIX.lines['q18.gone'].text`), BACK = J(`STORYFIX.lines['q18.back'].who + ': ' + STORYFIX.lines['q18.back'].text`), DROP = 'Hale: Pim. Drop it and get back here.', TOLD = "Pim: Hale... the miner didn't make it.", SAFE = "Pim: Miner's safe. I'm walking him back toward Earth.";
const mA = J(`__miner('with')`), mB = J(`__miner('lost')`), mN = J(`__miner('never')`), mBoff = J(`__off(() => __miner('lost'))`), mAoff = J(`__off(() => __miner('with'))`);
check('the miner lives: nothing of this fix is said; Pim reports him safe and Hale calls him in with the old line', mN.lines.includes(SAFE) && mN.lines.includes(DROP) && !mN.lines.includes(GONE) && !mN.lines.includes(BACK) && !mN.lines.includes(TOLD) && !mN.cues.includes('minergone'), JSON.stringify(mN.lines));
check('he dies with Pim beside him: Pim says so himself (the old scene), Arjun does not say it twice, "Miner\'s safe" is not said, and Hale\'s call-back in the hail is the new line, not "Drop it"', mA.lines.includes(TOLD) && !mA.lines.includes(GONE) && !mA.lines.includes(SAFE) && mA.lines.includes(BACK) && !mA.lines.includes(DROP), JSON.stringify(mA.lines));
check('he dies with Pim lost: Arjun says it, once, and nobody reports him safe', mB.lines.filter(l => l === GONE).length === 1 && !mB.lines.includes(SAFE) && !mB.lines.includes(TOLD) && mB.lines.includes(BACK), JSON.stringify(mB.lines));
check('off: with Pim lost nobody says the miner died, and the hail says "Drop it" (as before); with Pim there, his own report as before', !mBoff.lines.includes(GONE) && !mBoff.lines.includes(TOLD) && mBoff.lines.includes(DROP) && !mBoff.cues.includes('minergone') && mAoff.lines.includes(TOLD) && mAoff.lines.includes(DROP) && !mAoff.lines.includes(BACK), JSON.stringify(mBoff.lines));
check('the flow\'s own table is untouched; the battle gets a copy with the one scene more only while the switch is on', J(`M1FLOW.scenes.map(s => s.id).join()`) === 'launch,road,miner,ambush,safe,minerlost,fight1,fight2,fight3' && J(`campNew(1, [], { seed: 1 }).m1.table.scenes.map(s => s.id).join()`).includes('minerlost,minergone') && J(`__off(() => campNew(1, [], { seed: 1 }).m1.table) === undefined`));

console.log('4. question 19: Pim pulls a boat off Blake, seen and said; "square" only then');
g.run(`
  // mission 1.1 flown whole; how: 'pim' (left alone: Pim shoots the boat), 'other' (the player's own shot kills the boat), 'time' (the boat's hull is held whole: the time runs out)
  window.__save = how => { localStorage.removeItem(STORYFIX.save.store); return __fly(0, { secs: 900, each: (C, o) => { const S = C.m1.sf; if (!S) return; if (!o.sf) { o.sf = JSON.parse(JSON.stringify(S)); const b = C.by[S.boat], bl = m1storyBlakeUnit(C); o.boat = b ? { team: b.team, hold: b.m1hold && b.m1hold.kind, hp: b.hp / (b.maxHp || 1), d: Math.round(Math.hypot(b.x - bl.x, b.y - bl.y)) } : null; o.marks = storyfixSaveMarks(C); o.order = null; }
      if (!S.over) { const p = C.by[S.pim]; if (p && p.order && !o.order) o.order = { type: p.order.type, tg: p.order.tg && p.order.tg.id }; if (how === 'other' && (m1flowClock(C) - S.t0) > 2) campHurt(C, C.by[S.boat], 1e6, C.cockpit.id); if (how === 'time' && C.by[S.boat]) C.by[S.boat].hp = C.by[S.boat].maxHp; }
      else if (!o.end) { o.end = JSON.parse(JSON.stringify(S)); o.took = +(m1flowClock(C) - S.t0).toFixed(1); o.marksAfter = storyfixSaveMarks(C); o.boatAfter = C.by[S.boat] ? { hold: C.by[S.boat].m1hold && C.by[S.boat].m1hold.kind, sf: !!C.by[S.boat].sfBoat } : null; } },
    end: (C, o) => { o.sq = localStorage.getItem(STORYFIX.save.store); o.d = corrFor('1.1').map(s => s.id).includes('1.1-d'); o.cues = Object.keys(C.cues).filter(k => /^sf/.test(k)); } }); };
`);
const CALL = "Pim: Boat's off you, Blake.", OWE = 'Blake: Nice shot. I owe you.', SQUARE = 'Blake: Pim. Consider us square. See you on the other side.', LAST = 'Blake: See you on the other side.', ORDER = 'Hale: Pim, go. Get that boat off Blake.';
const sP = J(`__save('pim')`), sO = J(`__save('other')`), sT = J(`__save('time')`), sOff = J(`__off(() => __save('pim'))`);
check('Hale\'s "Get that boat off Blake." is an order: a hostile is marked as the boat on Blake (it circles him close, its hull cut down), Pim gets the pilots\' Attack on it, and the screen has its marks (the boat, Blake, Pim)', sP.sf && sP.boat && sP.boat.team === 'alien' && sP.boat.hold === 'sfboat' && sP.boat.hp <= 0.2 + 1e-9 && sP.order && sP.order.type === 'attack' && sP.order.tg === sP.sf.boat && sP.marks && sP.marks.boat && sP.marks.blake && sP.marks.pim && sP.marksAfter === null, JSON.stringify([sP.sf, sP.boat, sP.order, sP.marks]));
check('Pim shoots it off him: he calls it out, Blake\'s thanks answer him at once, and Blake\'s last line is the old one, "Pim. Consider us square." The mission is still won', sP.end.saved === true && sP.end.why === 'pim' && sP.took < 16 && sP.lines.indexOf(CALL) === sP.lines.indexOf(ORDER) + 1 && sP.lines.indexOf(OWE) === sP.lines.indexOf(CALL) + 1 && sP.lines.includes(SQUARE) && !sP.lines.includes(LAST) && sP.result === 'won' && sP.sq === '1' && sP.d === true, JSON.stringify([sP.end, sP.took, sP.lines.slice(sP.lines.indexOf(ORDER), sP.lines.indexOf(ORDER) + 4), sP.result, sP.sq]));
check('the player shoots the boat himself: Pim claims nothing, and Blake\'s last line has no "square" in it; the corridor\'s version d ("You pulled a boat off him") is not played after it', sO.end.saved === false && sO.end.why === 'other' && !sO.lines.includes(CALL) && !sO.lines.includes(SQUARE) && sO.lines.includes(LAST) && sO.sq === '0' && sO.d === false && sO.result === 'won', JSON.stringify([sO.end, sO.lines.filter(l => /square|other side|off you/.test(l)), sO.sq, sO.d]));
check('Pim cannot do it in time: the boat is let go after 16 seconds (it fights on as any other), the fight\'s old lines carry on, and again no "square"', sT.end.saved === false && sT.end.why === 'time' && Math.abs(sT.took - 16) < 0.2 && sT.boatAfter && sT.boatAfter.hold !== 'sfboat' && sT.boatAfter.sf === false && !sT.lines.includes(CALL) && !sT.lines.includes(SQUARE) && sT.lines.includes(LAST) && sT.lines.some(l => l === OWE || l === 'Blake: Thanks, contractor. Stay close.'), JSON.stringify([sT.end, sT.took, sT.boatAfter, sT.lines.filter(l => /square|other side|off you|owe|contractor\./.test(l))]));
check('off: no boat is marked, nobody calls anything out, Blake says "square" as before, and nothing is remembered', !sOff.sf && !sOff.lines.includes(CALL) && sOff.lines.includes(SQUARE) && sOff.lines.includes(ORDER) && sOff.sq === null && sOff.cues.length === 0 && sOff.d === true && sOff.result === 'won', JSON.stringify([sOff.sf, sOff.sq, sOff.cues]));
check('only Pim\'s shots and the shots of the fighter the player flies count on the marked boat; a ship that is not marked is hurt as ever', P(`const C = campNew(1, [], { seed: 1 }); const b = campSpawn(C, 'skiff', 500, 500), c = campSpawn(C, 'skiff', 900, 500); C.m1.sf = { boat: b.id, pim: 'p1', over: false, last: '' }; b.sfBoat = true; b.shield = 0; c.shield = 0; const h0 = b.hp, c0 = c.hp; campHurt(C, b, 5, 'someone'); const a = b.hp === h0; campHurt(C, b, 5, 'p1'); const d = b.hp < h0 && C.m1.sf.last === 'p1'; campHurt(C, c, 5, 'someone'); return [a, d, c.hp < c0];`).join() === 'true,true,true');
check('the old lines are untouched in their tables (Hale\'s order, Blake\'s thanks, Blake\'s last line)', J(`M1FLOW.scenes.find(s => s.id === 'fight1').lines.some(l => l.text === STORYFIX.save.order && !l.do)`) && J(`M1FLOW.scenes.find(s => s.id === 'fight2').lines[0].text === STORYFIX.save.thanks`) && J(`M1ACTS.acts.cost.lines.some(l => l.text === STORYFIX.save.square)`));

console.log('5. question 20: in 1.2 Vance turns on Pim, not Noor; Noor never says where she is from');
const sceneOf = (tbl, id) => J(`(${tbl}).scenes.find(s => s.id === '${id}').lines.map(l => l.text != null ? l.who + ': ' + l.text : '(' + l.pause + ')')`);
const sw = sceneOf('m2storyTable()', 'swoop1'), sf = sceneOf('m2storyTable()', 'safe'), swOff = sceneOf('__off(m2storyTable)', 'swoop1'), sfOff = sceneOf('__off(m2storyTable)', 'safe');
check('on: the raider\'s cry is answered by PIM; Vance turns on Pim; nobody speaks for 0.8 s (Noor\'s held beat: she says nothing); Hale answers "He\'s with me."', sw.join('|') === "Vance: About time.|Raider: For the free moons!|Pim: Nobody from the moons talks like that.|Vance: Your people, kid. You tell me how they talk.|(0.8)|Hale: He's with me. Shoot the ones shooting.", JSON.stringify(sw));
check('on: the apology at the end is to Pim, and Pim takes it; Noor\'s "Did you?" to the President stays', sf.slice(-2).join('|') === "Vance: Pim. I spoke out of turn.|Pim: You did. I'll live." && sf.includes('Noor: Did you?') && sf.length === sfOff.length, JSON.stringify(sf));
check('off: the exchange and the apology are Noor\'s, word for word as before, and the table is the story\'s own object', swOff.join('|') === "Vance: About time.|Raider: For the free moons!|Noor: Nobody from the moons talks like that.|Vance: Your people, and you know their accent?|Hale: She's with me. Shoot the ones shooting." && sfOff.slice(-2).join('|') === 'Vance: Noor. I spoke out of turn.|Noor: Yes, you did.' && J(`__off(m2storyTable) === M2STORY.flow`) && J(`M2STORY.flow.scenes.find(s => s.id === 'swoop1').lines[2].who`) === 'Noor');
check('on: the corridor\'s version b (Noor looks for the Moon; "Homesick?") is not played; the other four are; off, all five', J(`corrFor('1.1').map(s => s.id).join()`) === '1.1-a,1.1-c,1.1-d,1.1-e' && J(`__off(() => corrFor('1.1').map(s => s.id).join())`) === '1.1-a,1.1-b,1.1-c,1.1-d,1.1-e');
g.run(`
  // every line Noor can say with the switch on: the two missions' tables as a battle gets them, the hail, the acts, the 1.2 briefing, the corridor's versions that are played, and the exchanges of the cards
  window.__noor = () => { const out = [], add = (w, t) => { if (/^noor$/i.test(String(w || '')) && t) out.push(String(t)); };
    [storyfixM1Table() || M1FLOW, m2storyTable()].forEach(T => T.scenes.forEach(s => [s.lines, s.cold || []].forEach(L => L.forEach(l => add(l.who, l.text)))));
    M1STORY.hail.lines.forEach(l => add(l.who, l.text)); Object.keys(M1ACTS.acts).forEach(k => M1ACTS.acts[k].lines.forEach(l => add(l.who, l.text)));
    (typeof storyfixBriefLines === 'function' ? storyfixBriefLines(M2BRIEF.lines) : M2BRIEF.lines).forEach(l => add(l.who, l.text));
    ['1.1', '1.2'].forEach(a => corrFor(a).forEach(s => (s.beats || s.lines || []).forEach(b => add(b.who, b.text))));
    Object.keys(STORYFIX.lines).forEach(k => add(STORYFIX.lines[k].who, STORYFIX.lines[k].text));
    Object.keys(STORYFIX.won).concat(['room11']).forEach(k => ((STORYFIX.won[k] || STORYFIX[k]) || []).forEach(r => add(r[0], UI_TEXT[r[1]])));
    return out; };
`);
const noorOn = J('__noor()'), noorOff = J('__off(__noor)'), ORIGIN = /\bmoons?\b|homesick|\bborn\b|my people|where i(\'m| am) from|back home|grew up/i;
check(`on: none of Noor's ${noorOn.length} lines of missions 1.1 and 1.2 says where she is from (no Moon, moons, born, home); off, the two old ones are there`, noorOn.length > 15 && noorOn.every(t => !ORIGIN.test(t)) && noorOff.filter(t => ORIGIN.test(t)).length === 2, JSON.stringify([noorOn.filter(t => ORIGIN.test(t)), noorOff.filter(t => ORIGIN.test(t))]));

console.log('6. question 21: Sato is named before the flight');
g.run(`window.__on = f => f(); window.__handed = (v, f) => { const keep = corrHanded; corrHanded = () => v; try { return f(); } finally { corrHanded = keep; } };`);
const bOn = J(`__handed(false, () => m2briefPlan(1, 1).beats.map(b => b.who + ': ' + b.text))`), bOff = J(`__off(() => m2briefPlan(1, 1).beats.map(b => b.who + ': ' + b.text))`), OLD8 = J(`M2BRIEF.lines.map(l => l.who + ': ' + l.text)`);
const SHIP = J(`['q22.ship', 'q22.room', 'q22.word'].map(id => STORYFIX.lines[id].who + ': ' + STORYFIX.lines[id].text)`);
const SATO = J(`STORYFIX.brief.sato.ids.map(id => STORYFIX.lines[id].who + ': ' + STORYFIX.lines[id].text)`);
check('on: the 1.2 briefing says who Sato is, in two lines, right after "Her two bodyguards stay with her", and before the flight\'s "Sato\'s hit!" there is no other first mention', SATO.length === 2 && /Sato/.test(SATO[0]) && bOn.indexOf(SATO[0]) === bOn.indexOf('Arjun: Her two bodyguards stay with her. When she goes, she goes quietly.') + 1 && bOn[bOn.indexOf(SATO[0]) + 1] === SATO[1] && bOn.filter(l => !SATO.includes(l) && !SHIP.includes(l)).join('|') === OLD8.join('|'), JSON.stringify(bOn));
check('the new lines keep the map where it was, begin at once (no camera move), and every beat is whole (a view, a fit, a hold)', P(`const p = __handed(false, () => m2briefPlan(1, 1)), i = p.beats.findIndex(b => /Sato/.test(b.text)); return [JSON.stringify(p.beats[i].view) === JSON.stringify(p.beats[i - 1].view), p.beats[i].lead === M1BRIEF.quick, p.beats.every((b, k) => b.n === k && b.view && b.fit && b.hold > 0 && b.color)];`).join() === 'true,true,true');
check('off: the briefing is the eight old lines, word for word', bOff.join('|') === OLD8.join('|') && OLD8.length === 8, JSON.stringify(bOff));

console.log('7. question 22: the 1.2 briefing has a beat about the new ship');
const bHand = J(`__handed(true, () => m2briefPlan(1, 1).beats.map(b => b.who + ': ' + b.text))`);
check('on, Vance has handed her over in the corridor: Arjun says Hale flies Vance\'s ship and Hale answers, after the Sato lines and before Hale\'s closing line', bHand.indexOf(SHIP[0]) === bHand.indexOf(SATO[1]) + 1 && bHand[bHand.indexOf(SHIP[0]) + 1] === SHIP[1] && bHand[bHand.length - 1] === OLD8[7] && bHand.length === 12 && !bHand.includes(SHIP[2]) && /ship/.test(SHIP[0]), JSON.stringify(bHand));
check('on, the hand-over has not been seen (Vance offers her on the radio at Ceres): one line that points at the radio and does not make the offer for him', bOn.includes(SHIP[2]) && !bOn.includes(SHIP[0]) && !bOn.includes(SHIP[1]) && bOn.length === 11 && !/yours|flies|gave/.test(SHIP[2]), JSON.stringify(bOn));
check('off: no ship beat either way', J(`__off(() => __handed(true, () => m2briefPlan(1, 1).beats.length))`) === 8 && bOff.every(l => !SHIP.includes(l)));

console.log('8. question 23: the President says whom she is going to meet, and why');
const lv = sceneOf('m2storyTable()', 'leaves'), lvOff = sceneOf('__off(m2storyTable)', 'leaves'), WHY = J(`STORYFIX.why.ids.map(id => STORYFIX.lines[id].who + ': ' + STORYFIX.lines[id].text)`);
check('on: two lines, both hers, right after "More than two looks like an army.": one ally, out on the Rim, met alone and in secret; things seen out there that nobody can explain', WHY.length === 2 && WHY.every(l => /^President: /.test(l)) && lv.indexOf(WHY[0]) === lv.indexOf('President: More than two looks like an army.') + 1 && lv[lv.indexOf(WHY[0]) + 1] === WHY[1] && /\bally\b/.test(WHY[0]) && /the Rim/.test(WHY[0]) && /alone/.test(WHY[0]) && /secret/.test(WHY[0]) && /explain/.test(WHY[1]) && lv.filter(l => !WHY.includes(l)).join('|') === lvOff.join('|'), JSON.stringify(lv));
check('they name nobody and nothing: no name, no "New Rim", no planet, no gate, no word for what is seen', WHY.every(l => !/New Rim|Saturn|Jupiter|Titan|Neptune|Uranus|\bgates?\b|anomal|signal|alien|machine/i.test(l)));
check('off: the scene is the six old lines', lvOff.length === 6 && lvOff[0] === 'President: Admiral. My friends are waiting for me. Thank you for getting me this far.');

console.log('Z. what no new line may say');
const BAD = /stenton|new rim|free guard|\bgates?\b|\baliens?\b|\bdrones?\b|mercenar|\bpa(y|id|ys) (them|the merc)/, isBad = t => BAD.test(t.toLowerCase()) || /\bAIs?\b/.test(t);
const all = WORDS().map(w => [w[0], w[2], w[1]]).concat(KEYS().map(k => [k[0], k[1], '']));
check(`none of the ${all.length} new lines says Stenton, the New Rim, the Free Guard, a gate, an alien, a drone, an AI, or who pays`, all.every(([k, t]) => !isBad(t)), JSON.stringify(all.filter(([k, t]) => isBad(t))));
check('no new line of Noor\'s says where she is from (no moon, home, born, Rim, Earth, Mars, Ceres, family, people in her mouth)', all.filter(a => a[2] === 'Noor' || /noor/.test(a[0])).every(([k, t]) => !/moon|home|born|rim|earth|mars|ceres|saturn|jupiter|titan|family|my people|where i/i.test(t)));
check('every new line is short (14 words at most) and has words', all.every(([k, t]) => t.length > 0 && t.split(/\s+/).length <= 14), JSON.stringify(all.filter(([k, t]) => t.split(/\s+/).length > 14)));

console.log(failed ? `STORYFIX FAIL (${failed} of ${n})` : `STORYFIX OK (${n} checks)`);
process.exit(failed ? 1 : 0);
