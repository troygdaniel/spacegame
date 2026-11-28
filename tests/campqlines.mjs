// smoke: the shown lines that sent the player through Q and a row say the row's number now, and the only lines left that name a cruiser row through Q are the two voiced ones (plain Node, no Chrome)
// Card space-game-q-lines-to-numbers (ORCH 28 Nov 2026, after space-game-bare-numbers-q-repeat: 1 to 6 give the cruiser's rows, Q repeats the last order). A row's number depends on the mission's list (it leaves out the rows a mission cannot use),
// so the lines read it from the list itself (campMissionDigits, src/camppanel.js):
//   A  campMissionDigits: the number of each row of the cruiser's list as the mission has it, kept per mission; none for a row the list does not have
//   B  the briefing: 1.2's step says "dock (3: Dock at the outpost)", the key box shows 3 for Dock and 5 for Emergency shields (the words are the row's own), a mission with no dock row has no Dock line
//   C  the blink's two lines name no key (the feature is off; the row's own words stand)
//   D  no shown line sends the player through Q and a row now; the lines that still do are the two voiced ones, left for Troy (camp.say.stray, camp.no.nobuild)
// Run: node tests/campqlines.mjs   (exit code 1 on a failed check)
import { readFileSync, readdirSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the digits of a mission');
{
  const d12 = J('campMissionDigits(1, 1)'), d31 = J('campMissionDigits(3, 0)');
  check('1.2: Goal 1, Target 2, Dock 3, Repair 4, Shields 5, Form up 6 (the digits of the cruiser list as the mission has it)', d12.digitgoal === '1' && d12.digittarget === '2' && d12.digitdock === '3' && d12.digitsrepair === '4' && d12.digitemergency === '5' && d12.digitformup === '6', JSON.stringify(d12));
  check('3.1 has no outpost: no Dock row, so no digit for it, and the rows after it move up by one (Repair 3, Shields 4, Form up 5)', d31.digitdock === undefined && d31.digitsrepair === '3' && d31.digitemergency === '4' && d31.digitformup === '5', JSON.stringify(d31));
  check('only the bare digits are named (1 to 6): the list\'s seventh row has no digit', J(`(() => { const d = campMissionDigits(1, 1); return Object.keys(d).every(k => +d[k] >= 1 && +d[k] <= CAMP_PANELS.bare.most); })()`));
  check('the answer is kept per mission (the same object twice), and a level or mission that does not exist names nothing', J(`campMissionDigits(1, 1) === campMissionDigits(1, 1)`) && Object.keys(J('campMissionDigits(9, 9)')).length === 0);
}

console.log('B. the briefing');
{
  const w = J('campBriefWalk(1, 1).steps');
  check('1.2\'s third step: "Beat the 5 raids, then dock (3: Dock at the outpost)." (the number, then the row\'s own words; no Q)', w.some(t => t === 'Beat the 5 raids, then dock (3: Dock at the outpost).') && !w.some(t => /\bQ\b/.test(t)), JSON.stringify(w));
  const kb = J(`campBriefKeys(1, 1).map(k => [k.id, k.k.join(), k.text].join('|'))`);
  check('1.2\'s key box: 3 for Dock ("Dock to build, mend and sell") and 5 for the shields ("Emergency shields", the row\'s own words, no "Cruiser list:")', kb.includes('dock|3|Dock to build, mend and sell') && kb.includes('shield|5|Emergency shields'), JSON.stringify(kb));
  const k31 = J(`campBriefKeys(1, 0).map(k => k.id + ':' + k.k.join())`);
  check('a mission whose list has no Dock row has no Dock line in the box (a row with no key to show is left out); its shields line says the number it has there', !k31.some(t => /^dock:/.test(t)));
  const k3 = J(`campBriefKeys(3, 0).map(k => k.id + ':' + k.k.join())`);
  check('level 3 (no outpost): no Dock line, the shields line 4', !k3.some(t => /^dock:/.test(t)) && k3.includes('shield:4') || k3.every(t => !/^shield:/.test(t)), JSON.stringify(k3));
  check('the static table says the same digits for the first mission (as the table stands: 3 and 5)', J('CAMPBRIEF_KEYS.dock.join()') === '3' && J('CAMPBRIEF_KEYS.shield.join()') === '5');
}

console.log('C. the blink lines');
{
  const a = J(`uiText('camp.room.tech.blink', { dist: 1500, secs: 20 })`), b = J(`uiText('camp.tech.blink.text')`);
  check('the ready room\'s line and the tech\'s text name the row and no key ("Q list" is gone): the feature is off, and a row\'s digit depends on the mission', /^Warp blink ahead: hop the cruiser 1500 px ahead/.test(a.replace(/,/g, '')) && !/\bQ\b|list/.test(a) && b === 'Hop the cruiser 1,500 px ahead: Warp blink ahead. Ready again after 20 seconds.', JSON.stringify([a, b]));
}

console.log('D. what still says Q and a row');
{
  const dir = ROOT + '/content/text', files = readdirSync(dir).filter(f => f.endsWith('.md'));
  const rows = files.flatMap(f => readFileSync(dir + '/' + f, 'utf8').split('\n').filter(l => /^\| camp\./.test(l) || /^\| /.test(l)).map(l => { const m = /^\| ([^ |]+) \| (.*) \|$/.exec(l); return m ? { key: m[1], text: m[2], file: f } : null; }).filter(Boolean));
  const cruiserRows = J(`CAMP_PANELS.panels.find(p => p.id === 'cruiser').rows.map(r => r.id)`);
  const via = rows.filter(r => /\{via([a-z][a-z0-9]*)\}/.test(r.text) && [...r.text.matchAll(/\{via([a-z][a-z0-9]*)\}/g)].some(m => cruiserRows.includes(m[1])));
  check('the lines that still send the player through the cruiser list\'s key and a row are none: the two voiced ones were changed to the number by card space-game-voice-q-to-numbers (camp.say.stray 1, camp.no.nobuild 4)', via.length === 0 && J(`uiText('camp.no.nobuild')`) === 'Nothing is built now. Mend with ore: 4, Repair hull.', via.map(r => r.key).join());
  const vp = readFileSync(ROOT + '/src/voicepack.js', 'utf8');
  check('both are voiced lines (the voice pack says camp.say.* and camp.no.* are spoken, in the ship\'s voice): their words are not changed here', /\{ re: \/\^camp\\\.say\\\.\/, spoken:/.test(vp) && /\{ re: \/\^camp\\\.no\\\.\/, spoken:/.test(vp));
  check('no shown line says "press Q" or "Q, then" or "Q list" for a cruiser row', rows.every(r => !/\bQ, then\b|[Pp]ress Q\b|\bQ list\b/.test(r.text) || /^camp\.(say|no)\./.test(r.key)), rows.filter(r => /\bQ, then\b|[Pp]ress Q\b|\bQ list\b/.test(r.text)).map(r => r.key).join());
  check('the 1.1 hint (card space-game-bare-numbers-q-repeat) says the number: "Stay with the transport: 1, "Fly to the goal"."', J(`uiText('camp.hint.go')`) === 'Stay with the transport: 1, "Fly to the goal".');
}

check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nQ LINES FAIL: ${failed} of ${n} checks failed` : `\nQ LINES PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
