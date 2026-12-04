// smoke: lab defaults, "Save my numbers" (plain Node, no Chrome): the rows he tuned in the lab become a list (row, default, his value, file:line), a settings block the apply tool reads, three files and a card text; a row back at its default is left out
// Card space-game-preview-lane (step 4; tools/lab-defaults.mjs, bin/lab defaults). The CLI is run against a lab server of its own on a free port and a temp lab folder: Troy's 8801 and his lab log are not touched.
// Run: node tests/labdefaults.mjs   (exit code 1 on a failed check)
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
const run = (bin, args, env) => new Promise(ok => { const c = spawn(process.execPath, [bin, ...args], { env }); let o = '', e = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => e += d); c.on('close', code => ok({ status: code, stdout: o, stderr: e })); }); // (async: the lab server below lives in this process, so a blocking spawn would stop it answering)
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { report, cardText, save, blockFromTune, stamp } from '../tools/lab-defaults.mjs';
import { start } from '../tools/lab-server.mjs';
let failed = 0, n = 0; const check = (name, ok, extra) => { n++; if (!ok) failed++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || extra === undefined ? '' : '  (' + extra + ')')); };
const tune = { labhp: 2, cruiserspeed: 300, ctlbanner: false, labspeed: 1, 'bad id!': 5 };
console.log('A. the report');
const rep = report(tune);
check('three rows differ (the lab hull, the cruiser speed, the banner switch); the row set back at its default (labspeed 1) and a bad id are left out', rep.rows.map(r => r.id).join() === 'labhp,cruiserspeed,ctlbanner', rep.rows.map(r => r.id).join());
check('each has its default, his value and the table line it lives on (file and line)', rep.rows.every(r => r.file && r.line > 0) && rep.rows[0].was === 1 && rep.rows[0].now === 2 && rep.rows[2].was === true && rep.rows[2].now === false);
check('the words say: the row, default, Troy\'s value, and where', /Lab: enemy hull \(labhp\): default 1, Troy's value 2 +\[CAMPLAB\.feel\.hp, src\/camplab\.js:\d+\]/.test(rep.words) && /ctlbanner\): default on, Troy's value off/.test(rep.words), rep.words);
check('the block is a settings block (head + one line a changed row) and nothing else', rep.block === 'LONG HAUL TUNING v1\nlabhp = 2\ncruiserspeed = 300\nctlbanner = off\n', JSON.stringify(rep.block));
check('nothing tuned: nothing differs, an empty block, no files to write', report({}).rows.length === 0 && report({}).block === '' && /nothing differs/.test(report({}).words) && blockFromTune({}) === '');
console.log('B. the files and the card');
const dir = mkdtempSync(join(tmpdir(), 'labdef-'));
{
  const f = save(rep, dir, new Date(2026, 11, 4, 17, 5)); check('three files named defaults-YYYYMMDD-HHMM in the folder', f.json === join(dir, 'defaults-20261204-1705.json') && existsSync(f.txt) && existsSync(f.md) && stamp(new Date(2026, 0, 2, 3, 4)) === '20260102-0304');
  check('the .json has the rows, the .txt is the block, the .md is the words', JSON.parse(readFileSync(f.json, 'utf8')).rows.length === 3 && readFileSync(f.txt, 'utf8') === rep.block && /Troy's value/.test(readFileSync(f.md, 'utf8')));
  const c = cardText(rep, f.txt); check('the card text asks to set the defaults, keep the rows, re-pin tests, and carries the list, the bake-in command and the block', /Set them as the defaults/.test(c) && /re-pin any test/.test(c) && c.includes(rep.words) && c.includes('node tools/apply-tuning.mjs --write ' + f.txt) && c.includes('labhp = 2'));
}
console.log('C. the command line');
{
  const h = await start({ port: 0, dir }), env = { ...process.env, LAB_PORT: String(h.port), LAB_DIR: dir }, bin = fileURLToPath(new URL('../bin/lab', import.meta.url));
  const none = await run(bin, ['defaults'], env); check('no lab page yet: it says there is no state and exits 1', none.status === 1 && /no state/.test(none.stdout), none.stdout + none.stderr);
  await fetch('http://127.0.0.1:' + h.port + '/lab/state', { method: 'POST', body: JSON.stringify({ state: { tune, feel: {} } }) });
  const d = await run(bin, ['defaults'], env); check('lab defaults prints the list and the written files', d.status === 0 && /3 differ from the defaults/.test(d.stdout) && /Lab: enemy hull/.test(d.stdout) && /defaults-\d{8}-\d{4}\.txt/.test(d.stdout), d.stdout + d.stderr);
  const c = await run(bin, ['defaults', '--card'], env); check('lab defaults --card prints the card text', c.status === 0 && /Set them as the defaults/.test(c.stdout) && /labhp = 2/.test(c.stdout), c.stdout + c.stderr);
  await h.close();
}
rmSync(dir, { recursive: true, force: true });
console.log('\n' + (n - failed) + '/' + n + ' checks passed'); process.exit(failed ? 1 : 0);
