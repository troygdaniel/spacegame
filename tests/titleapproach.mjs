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
const reg = J("(() => { const s = WALKIN.scenes.approach; return { stub: !!s.stub, fns: ['enter', 'update', 'skip', 'done', 'leave'].every(k => typeof s[k] === 'function') }; })()");
check('the approach is registered with the walk-in and is no longer a stub; it has the one agreed shape', reg.stub === false && reg.fns === true, JSON.stringify(reg));
// the scene on a stand-in host: it draws, plays about 7.5 s, is done only then, a skip ends it at once, and nothing in it throws
const run = J(`(() => { const made = [];
  const o = () => { const x = { calls: [], clear() { return x; }, fillStyle() { return x; }, fillRect() { return x; }, fillPath() { return x; }, beginPath() { return x; }, closePath() { return x; }, moveTo() { return x; }, lineTo() { return x; }, setScale() { return x; }, setPosition() { return x; }, setDepth() { return x; }, setOrigin() { return x; }, tilePositionY: 0 }; return x; };
  const s = { add: { graphics: o, container: () => o(), tileSprite: () => o() } };
  const h = { scene: s, layer: { add() {} } }, sc = WALKIN.scenes.approach, w = { t: 0 };
  sc.enter(w, h); const e0 = sc.done(w, h); let err = null;
  try { for (let t = 0; t <= 8000; t += 100) { w.t = t; sc.update(w, h, 100); } } catch (e) { err = String(e); }
  w.t = 5900; const d1 = sc.done(w, h); w.t = 7600; const d2 = sc.done(w, h);
  const w2 = { t: 0 }; sc.enter(w2, h); sc.skip(w2, h); const d3 = sc.done(w2, h);
  return { e0, err, d1, d2, d3 }; })()`);
check('it draws and runs through the glide and the door without an error', run.err === null, run.err);
check('it is not done at the start or during the glide; it is done after the door has opened', run.e0 === false && run.d1 === false && run.d2 === true, JSON.stringify(run));
check('a skip ends it at once', run.d3 === true);
check('the title\'s carrier is there only with the walk-in on (titleApproachMount asks the walk-in switch)', /walkinOn\(\)/.test(src('src/titleapproach.js')) && /titleApproachMount\(this\)/.test(src('src/title.js')));
check('no name is drawn or typed in: the carrier is a picture only (the cruiser\'s name is on the Campaign card, from content)', !/add\.text|fillText/.test(src('src/titleapproach.js')));
console.log(failed ? `\n${failed} of ${n} failed` : `\nall ${n} checks passed`); process.exit(failed ? 1 : 0);
