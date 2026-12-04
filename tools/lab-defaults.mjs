// SAVE MY NUMBERS (card space-game-preview-lane, step 4): the numbers Troy tuned in the lab become a ready-made defaults change.
//   lab defaults          reads the lab's state through the link (the rows that differ from their defaults), prints each: the row, the default, Troy's value, and where it lives in the tables;
//                         writes defaults-YYYYMMDD-HHMM.json (the data), .txt (a "Copy my settings" block: node tools/apply-tuning.mjs --write FILE bakes it in) and .md (the plain words) into the lab folder
//   lab defaults --card   prints a card text for the agent who owns the table: "set these defaults, keep the rows, re-pin tests", with the block inside
// It uses the game's own tables and the same planner as tools/apply-tuning.mjs (the old default, the new value, the file and line), so the words and the bake-in can never disagree. Nothing in the game is changed here.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nodeGame } from '../tests/nodegame.mjs';
import { plan, editText, FILES } from './apply-tuning.mjs';
const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const labDir = () => process.env.LAB_DIR || join(homedir(), 'dev', 'spacegame-night', 'lab');
const lit = v => typeof v === 'boolean' ? (v ? 'on' : 'off') : Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v);
export function blockFromTune(tune) { // the lab's { rowId: value } as the "Copy my settings" block the planner reads (a switch is on / off)
  const ids = Object.keys(tune || {}).filter(id => /^[a-z][a-z0-9]*$/.test(id));
  return ids.length ? ['LONG HAUL TUNING v1'].concat(ids.map(id => id + ' = ' + (typeof tune[id] === 'boolean' ? (tune[id] ? 'on' : 'off') : String(tune[id])))).join('\n') + '\n' : '';
}
export const stamp = (d = new Date()) => { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); };
export function report(tune, o = {}) { // { rows: [{ id, label, ref, was, now, file, line }], bad, block, words }
  const root = o.root || HERE, block = blockFromTune(tune), g = o.game || nodeGame({ root }), P = plan(g, block), texts = {}, rows = [];
  for (const r of P.rows) {
    if (JSON.stringify(r.was) === JSON.stringify(r.now)) continue; // set, but back at its default: nothing to change
    const f = FILES[r.name]; let line = null; if (f) { texts[f] = texts[f] || readFileSync(join(root, f), 'utf8'); const e = editText(texts[f], r.name, r.path, r.now); line = e ? e.line : null; }
    rows.push({ id: r.id, label: r.label, ref: r.ref, was: r.was, now: r.now, file: f || null, line });
  }
  const kept = rows.map(r => r.id), keptBlock = block.split('\n').filter(l => /^LONG HAUL/.test(l) || kept.indexOf((l.split('=')[0] || '').trim()) >= 0).join('\n') + '\n';
  const words = rows.length ? rows.map(r => '  ' + r.label + ' (' + r.id + '): default ' + lit(r.was) + ', Troy\'s value ' + lit(r.now) + (r.file ? '   [' + r.ref + ', ' + r.file + (r.line ? ':' + r.line : '') + ']' : '')).join('\n') : '  nothing differs from the defaults';
  return { rows, bad: P.bad, block: rows.length ? keptBlock : '', words };
}
export function cardText(rep, file) { // a ready card for the agent who owns the table
  return 'Troy tuned these numbers in the Flight Lab and likes them. Set them as the defaults: change only these table lines (keep every row and its range, keep the comments), re-pin any test that pinned the old numbers, run the touched suites, hand in.\n\n' + rep.words + '\n\nThe block (a "Copy my settings" block): ' + (file || '(see the .txt file next to the .json)') + '\nBake it in: node tools/apply-tuning.mjs --write ' + (file || 'BLOCK.txt') + '\n\n' + rep.block;
}
export function save(rep, dir = labDir(), now = new Date()) { // the three files; returns their paths
  mkdirSync(dir, { recursive: true }); const base = join(dir, 'defaults-' + stamp(now)), out = { json: base + '.json', txt: base + '.txt', md: base + '.md' };
  writeFileSync(out.json, JSON.stringify({ at: now.toISOString(), rows: rep.rows, bad: rep.bad }, null, 1) + '\n'); writeFileSync(out.txt, rep.block); writeFileSync(out.md, '# Troy\'s numbers from the lab (' + now.toISOString().slice(0, 16).replace('T', ' ') + ')\n\n' + rep.words + '\n'); return out;
}
