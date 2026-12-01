// smoke: the title's carrier and the glide in: the view maths, the switch, the skip, the hand-over (plain Node, no Chrome)
// Card space-game-walkin-title-approach (Troy, 1 Dec 2026): the title is the carrier in space; on Enter the camera glides toward her about 6 s, in through a lit window, to the ready room door, which slides open; no words.
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name + (detail ? '  ' + String(detail).slice(0, 160) : '')); else { failed++; console.log('  FAIL ' + name + (detail ? '  ' + detail : '')); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
check('the file is loaded by index.html before the title', /titleapproach\.js[\s\S]*src\/title\.js/.test(src('index.html')));
const v0 = J('titleApproachView(0)'), v1 = J('titleApproachView(1)'), vh = J('titleApproachView(0.5)');
check('she starts small and ends far bigger than the view (one window fills it)', v0.scale < 1 && v1.scale >= 90 && vh.scale > v0.scale && vh.scale < v1.scale, JSON.stringify([v0.scale, vh.scale, v1.scale]));
const W = J('TITLE_APPROACH.win'), A = J('TITLE_APPROACH.anchor');
check('at the end the lit window is under the anchor (the view centre)', Math.abs(v1.x + W.x * v1.scale - A.x) < 1e-6 && Math.abs(v1.y + W.y * v1.scale - A.y) < 1e-6);
check('the window grows past the view width, so it fills the view', W.w * v1.scale >= 1280);
check('the fall only speeds up: the scale never goes down as time passes', (() => { let p = 0; for (let i = 0; i <= 100; i++) { const s = J(`titleApproachView(${i / 100})`).scale; if (s < p) return false; p = s; } return true; })());
check('the wall comes in only in the last tenth', J('titleApproachView(0.8)').wall === 0 && Math.abs(J('titleApproachView(1)').wall - 1) < 1e-9);
check('about 6 seconds of glide, then the door', J('TITLE_APPROACH.glide') === 6000 && J('TITLE_APPROACH.door') > 800);
const on = s => J(`(() => { globalThis.location = { search: ${JSON.stringify(s)} }; return titleApproachOn(); })()`);
check('the switch: on by default, off for walkin=0, off, no, false (any case); on for anything else', on('') && on('?walkin=1') && on('?walkin=on') && !on('?walkin=0') && !on('?walkin=OFF') && !on('?x=1&walkin=no') && !on('?walkin=false'));
J('(() => { delete globalThis.location; return 1; })()');
// the skip and the hand-over, on a stand-in scene
const stand = J(`(() => { const made = []; const gfx = () => ({ clear() {}, fillStyle() {}, fillRect() {}, destroy() { this.dead = true; }, setDepth() { return this; } });
  const s = { carrier: { setScale() { return this; }, setPosition() { return this; } }, add: { graphics: gfx, text: () => ({ setOrigin() { return this; }, setDepth() { return this; }, setAlpha() { return this; }, setVisible() { return this; }, destroy() {} }) }, scrParts: [], s1: null };
  let calls = 0; const ok1 = titleApproachPlay(s, () => calls++), ok2 = titleApproachPlay(s, () => calls += 10);
  const other = titleApproachKey(s, { code: 'KeyA' }), mid = calls; titleApproachKey(s, { code: 'Enter' }); titleApproachKey(s, { code: 'Space' });
  return { ok1, ok2, other, mid, calls }; })()`);
check('a second Enter while it plays starts nothing new', stand.ok1 === true && stand.ok2 === false);
check('another key does nothing; Enter skips to the ready room once (Space after it does nothing more)', stand.other === true && stand.mid === 0 && stand.calls === 1);
check('with no carrier (the switch off) the Campaign door goes straight through', /titleApproachPlay\(s, \(\) => go\(s, 'CampHub'/.test(src('src/campaignscene.js')) && /if \(!s\.carrier \|\| typeof performance/.test(src('src/titleapproach.js')));
check('the carrier\'s name is content, not a literal; the skip hint is a content key', /uiText\('camp\.map\.carrier'\)/.test(src('src/titleapproach.js')) && /scr\.title\.approach\.skip \|/.test(src('content/text/scrtitle.md')));
console.log(failed ? `\n${failed} of ${n} failed` : `\nall ${n} checks passed`); process.exit(failed ? 1 : 0);
