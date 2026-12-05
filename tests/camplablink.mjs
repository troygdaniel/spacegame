// smoke: the Flight Lab's live link (card space-game-flight-lab, second part): the page's whitelist of commands and its state, the local server (127.0.0.1 only, whitelist, log and pictures in one folder), and the CLI's words, in plain Node
//   A  the page: state, the whitelist, a number clamped by its row, spawn / clear / heal / reset / pick / fly, nothing outside the lab, the events log
//   B  the server: host and origin checks, command cleaning, queue, state round trip, picture and log files in the given folder
//   C  the wiring: the script is in the page once, the scene calls the tick and the log, the CLI file is there
// Run: node tests/camplablink.mjs   (exit code 1 on a failed check)
import { readFileSync, mkdtempSync, existsSync, readFileSync as rf } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import { nodeGame } from './nodegame.mjs';
import { start, clean } from '../tools/lab-server.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 200) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWN: String(e && e.message || e) }); } })()`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run('campLabEnsure();'); g.run(`window.mk = () => { window.C = campNew('lab', [], { seed: 1 }); for (let i = 0; i < 90; i++) campStep(C, 1 / 30); window.S = { camp: C }; return C; }; mk();`);
const D = c => J('campLabLinkDo(S, ' + JSON.stringify(c) + ')');

console.log('A. the page');
const st = J('campLabLinkState(C)');
check('the state: the picks, the cruiser, the wing, the enemies, the feel numbers, the events', st && st.lab.kind === 'skiff' && st.cruiser.hp > 0 && st.wing >= 1 && st.enemies === 0 && st.feel.hp === 1 && Array.isArray(st.events));
check('a battle that is not the lab has no state and takes no command', (g.run('window.C1 = campNew(1, [], { seed: 1 });'), J('campLabLinkState(C1)') === null && J('campLabLinkDo({ camp: C1 }, { op: "clear" })').ok === false));
check('set: a row is set and clamped by the row (the lab hull row has 5 as its top)', D({ op: 'set', id: 'labhp', value: 99 }).ok && J('CAMPLAB.feel.hp') === 5 && D({ op: 'set', id: 'labhp', value: 1 }).ok && J('CAMPLAB.feel.hp') === 1);
check('set: an unknown row, a word for a number, an op that is not on the list are all refused with a reason', !D({ op: 'set', id: 'nonsuch', value: 1 }).ok && !D({ op: 'set', id: 'labhp', value: 'x' }).ok && D({ op: 'eval', code: '1' }).msg.startsWith('unknown op') && !D({ op: 'set', id: 'labhp', value: 'abc' }).ok);
check('spawn: what is picked, or what the command says; a kind that is not in the lab is refused', D({ op: 'spawn', kind: 'raider', n: 3, where: 'ahead' }).ok && J('C.ships.filter(u => u.lab).length') === 3 && !D({ op: 'spawn', kind: 'dreadnought' }).ok);
check('clear, heal, reset, pick, fly each answer', D({ op: 'clear' }).ok && J('C.ships.filter(u => u.lab).length') === 0 && D({ op: 'heal' }).ok && D({ op: 'reset' }).ok && D({ op: 'pick', kind: 'drone', n: 99, where: 'far' }).ok && J('C.lab.n') === 30 && J('C.lab.kind') === 'drone' && D({ op: 'fly', which: 'cruiser' }).ok && J('C.lab.fly') === 'cruiser');
g.run('C.events.push({ type: "kill", id: "a1", kind: "raider" }, { type: "say", key: "x" }); campLabLinkNote(C, C.events); campLabLinkNote(C, C.events);');
check('the events log takes kills and hits once each (the same event twice is one line) and not the radio', J('C.lab.log.filter(e => e.type === "kill").length') === 1 && J('C.lab.log.some(e => e.type === "say")') === false);

console.log('B. the server');
const dir = mkdtempSync(join(tmpdir(), 'lab-'));
const h = await start({ port: 0, dir });
const req = (method, path, body, headers = {}) => new Promise(ok => { const r = http.request({ host: '127.0.0.1', port: h.port, method, path, headers }, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => ok({ code: res.statusCode, json: (() => { try { return JSON.parse(d); } catch (e) { return null; } })() })); }); r.on('error', () => ok({ code: 0 })); r.end(body); });
check('it listens on 127.0.0.1 only', h.server.address().address === '127.0.0.1');
check('a wrong Host or a foreign Origin is refused (403)', (await req('GET', '/lab/state', null, { host: 'evil.example' })).code === 403 && (await req('GET', '/lab/state', null, { origin: 'https://evil.example' })).code === 403);
check('clean(): the whitelist, kinds, places, numbers; anything else is null', clean({ op: 'spawn', kind: 'raider', n: 50, where: 'far' }).n === 30 && clean({ op: 'rm' }) === null && clean({ op: 'spawn', kind: 'x' }) === null && clean({ op: 'set', id: 'a b!', value: 2 }).id === 'ab' && clean({ op: 'set', id: 'labhp', value: 'x' }) === null);
const c1 = await req('POST', '/lab/cmd', JSON.stringify({ op: 'set', id: 'labhp', value: 2 }));
check('a command is queued with a number; one not on the list is 400', c1.code === 200 && c1.json.id === 1 && (await req('POST', '/lab/cmd', JSON.stringify({ op: 'shell' }))).code === 400);
const q = await req('GET', '/lab/cmd'); const q2 = await req('GET', '/lab/cmd');
check('the page takes the queue once (then it is empty)', q.json.cmds.length === 1 && q.json.cmds[0].op === 'set' && q.json.cmds[0].id === 'labhp' && q.json.cmds[0].cid === 1 && q2.json.cmds.length === 0);
await req('POST', '/lab/state', JSON.stringify({ state: { t: 5, enemies: 2 }, results: [{ id: 1, ok: true, msg: 'labhp = 2' }] }));
const gs = await req('GET', '/lab/state');
check('state round trip: what the page posted, its age, the command results', gs.json.state.enemies === 2 && gs.json.age >= 0 && gs.json.results[0].ok === true);
const png = 'data:image/png;base64,iVBORw0KGgo=';
const sn = await req('POST', '/lab/snap', png);
check('a picture goes to the one folder; a body that is not a png data URL is refused', sn.code === 200 && existsSync(join(dir, 'snaps', 'snap-001.png')) && (await req('POST', '/lab/snap', 'data:text/html,<script>')).code === 400);
await req('POST', '/lab/log', JSON.stringify({ text: 'felt slow\nsecond line' }));
const lg = rf(join(dir, 'lab-log.md'), 'utf8');
check('the log has the commands, the results and a marker line (one line each), in that folder only', /cmd \{"op":"set"/.test(lg) && /result/.test(lg) && /felt slow second line/.test(lg));
check('a body over the limit is dropped (the connection ends)', (await req('POST', '/lab/cmd', 'x'.repeat(30000))).code === 0);
await h.close();

console.log('D. the feel marker');
g.run('mk(); CAMPLAB.feel.rate = 1.5; campLabSpawn(C, "raider", 2, "ahead"); C.events.push({ type: "hull", id: "c", kind: "", v: 7 }); campLabLinkNote(C, C.events);');
g.run('window.M = campLabMark(C, "  the raiders\\nfelt   slow  ");');
check('a mark has the time, the cleaned text, the picks, the feel numbers, the cruiser, the enemies and the last events', J('M.n') === 1 && J('M.text') === 'the raiders felt slow' && J('M.lab.kind') === 'skiff' && J('M.feel.rate') === 1.5 && J('M.enemies') === 2 && J('M.cruiser.hp') > 0 && J('M.events.length') >= 1 && J('C.lab.marks.length') === 1);
const line = J('campLabMarkLine(M)');
check('its line is ONE line with the number, the words, the feel, what is changed and the last events', typeof line === 'string' && !line.includes('\n') && line.startsWith('MARK #1') && line.includes('"the raiders felt slow"') && line.includes('rate=1.5') && line.includes('hull'));
g.run('window.T = []; window.toast = (s, t) => { T.push(t); }; window.R = campLabKey(S, { code: "F3" }); if (S.labMarkBox) { campLabMarkSave(S, C.lab.pend || campLabMark(C, ""), "typed"); C.lab.marks.pop(); }');
check('F3 is the lab\'s key and takes the moment at once (a box opens when there is a page); saving keeps it with the words, and says so', J('R') === true && (g.run('window.M2 = campLabMark(C, ""); C.lab.marks.pop(); campLabMarkSave(S, M2, "  saved   words "); '), J('C.lab.marks[C.lab.marks.length - 1].text') === 'saved words' && J('T[T.length - 1]').startsWith('Marked #')) && /mark: 'F3'/.test(src('src/camplab.js')));
check('the command line op mark makes a mark with its words; a mark never throws without a link', D({ op: 'mark', text: 'from the line' }).ok && J('C.lab.marks[C.lab.marks.length - 1].text') === 'from the line');
check('the marks are kept short (200 at most)', (g.run('for (let i = 0; i < 230; i++) campLabMark(C, "x");'), J('C.lab.marks.length') <= 200));
g.run('CAMPLAB.feel.rate = 1;');

console.log('C. the wiring');
check('the page loads the file once, after camplab.js; the scene takes the log and ticks the link; the CLI is there and runs on node', (src('index.html').match(/camplablink\.js/g) || []).length === 1 && src('index.html').indexOf('camplab.js') < src('index.html').indexOf('camplablink.js') && /campLabLinkNote\(C, C\.events\)/.test(src('src/campaignscene.js')) && /campLabLinkTick\(this, Date\.now\(\)\)/.test(src('src/campaignscene.js')) && src('bin/lab').startsWith('#!/usr/bin/env node'));
check('the page only reaches out to 127.0.0.1 and only in the lab', /host: '127\.0\.0\.1'/.test(src('src/camplablink.js')) && /if \(!C \|\| !C\.lab/.test(src('src/camplablink.js')));
check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nLAB LINK FAIL: ${failed} of ${n} checks failed` : `\nLAB LINK PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
