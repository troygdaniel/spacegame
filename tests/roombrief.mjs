// smoke: Space in the ready room never skips the briefing (Troy, 18 Dec 2026: "space bar skipped mission briefing"; src/camphubscene.js walkOut): a mission the walk has no moving briefing for (the older missions: 2.1) shows the room's own briefing first, which needs a new press after a short moment; a mission with a moving briefing goes through the door to it, as before (plain Node, no Chrome)
// What happened: the room's door leads to the walk's moving briefing; mission 2.1 has none, the walk passed that step over at once, and he was in the cockpit. Run: node tests/roombrief.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame({ m1story: 'table', storyfix: 'table' });
const J = e => JSON.parse(g.run(`{ JSON.stringify((() => { ${e} })()) ?? 'null' }`));
g.run(`{ window.__hub = (level, i, opts) => { // a stand-in for the room's scene: the real walkOut, launch and onKey of the CampHub class on a plain object
    const P = campProgressNew(); P.level = level; P.mission = i; const log = [];
    const s = Object.create(CampHub.prototype); Object.assign(s, { P, hub: campHubNew(P), d: { walk: { chose: false, pick: null } }, leaving: false, walkBriefAt: null, wroom: (opts && opts.noRoom) ? null : { going: false }, bf: null, log }); Object.defineProperty(s, 'brief', { get() { return campBriefIsOpen(s); } });
    return s; };
  window.__with = (f) => { const k = { campBriefOpen, campBriefKey, campBriefClose, sfx: typeof sfx === 'function' ? sfx : null, go, perf: performance.now };
    try { campBriefOpen = s => { if (s.noBrief === true) return false; s.bf = { open: true }; s.log.push('brief'); return true; }; campBriefClose = s => { s.bf = null; }; // (campBriefIsOpen is the game's own: s.bf.open)
      campBriefKey = (s, code) => { s.log.push('key ' + code); if (code === 'Enter' || code === 'KeyL') { campBriefClose(s); s.launch(); } else if (code === 'Escape') campBriefClose(s); return true; };
      sfx = () => {}; go = (s, key) => { s.log.push('go ' + key); }; return f(); }
    finally { campBriefOpen = k.campBriefOpen; campBriefKey = k.campBriefKey; campBriefClose = k.campBriefClose; if (k.sfx) sfx = k.sfx; go = k.go; performance.now = k.perf; } }; }`);
const can = J(`return typeof CampHub === 'function' && typeof CampHub.prototype.walkOut === 'function';`);

console.log('A. which missions');
const own = J(`return [[1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [3, 0]].map(a => [a[0] + '.' + (a[1] + 1), wroomOwnBrief(a[0], a[1]), !!walkinBriefPlan(a[0], a[1]), !!campHubBrief(campProgressNew(), a[0], a[1])]);`);
check('1 a mission is briefed in the room exactly when the walk has no moving briefing for it; 2.1 is one of them, 1.1 is not', own.every(r => r[1] === !r[2]) && own.find(r => r[0] === '2.1')[1] === true && own.find(r => r[0] === '1.1')[1] === false, JSON.stringify(own));
check('2 every one of them has a briefing of its own to show', own.filter(r => r[1]).every(r => r[3]), JSON.stringify(own));

console.log('B. the short moment');
check('3 the room\'s briefing takes no key in its first moment (real ms), then does; never locked when the room did not open it', J(`const L = WROOM.briefLock; return [L >= 250 && L <= 800, wroomBriefLocked(1000, 1000), wroomBriefLocked(1000, 1000 + L - 1), wroomBriefLocked(1000, 1000 + L), wroomBriefLocked(null, 5), wroomBriefLocked(undefined, 5)];`).join() === 'true,true,true,false,false,false');

console.log('C. the room\'s way out');
if (!can) check('4-9 the room\'s scene class is on the page in Node', false, 'CampHub is not defined here');
else {
  const r21 = J(`return __with(() => { const s = __hub(2, 0); let now = 5000; performance.now = () => now; const out = {};
    out.first = [s.walkOut(), s.brief, s.wroom.going, s.d.walk.chose];                         // Space in the room: the briefing, the door stays shut
    s.onKey({ code: 'Enter' }); out.locked = [s.brief, s.wroom.going, s.log.join('|')];          // Enter in the same instant (the same press held, or a second one in a hurry): nothing
    now += WROOM.briefLock - 1; s.onKey({ code: 'Space', repeat: true }); s.onKey({ code: 'Enter' }); out.still = [s.brief, s.wroom.going];
    now += 2; s.onKey({ code: 'Escape' }); out.esc = [s.brief, s.wroom.going];                  // Esc: back in the room
    out.again = [s.walkOut(), s.brief]; now += WROOM.briefLock; s.onKey({ code: 'Enter' }); out.enter = [s.brief, s.wroom.going, typeof s.wroom.then, s.log.filter(x => /^go/.test(x)).length];   // Space again, a moment, Enter: the door
    s.wroom.then(); out.chose = [s.d.walk.chose, s.d.walk.pick && (s.d.walk.pick.level + '.' + (s.d.walk.pick.mission + 1))]; return out; });`);
  check('4 mission 2.1: Space shows the briefing and the door stays shut', r21.first.join() === 'true,true,false,false', JSON.stringify(r21.first));
  check('5 a key in its first moment (the same press, a held key, a second press in a hurry) does nothing: it is still up', r21.locked.slice(0, 2).join() === 'true,false' && !/key Enter/.test(r21.locked[2]) && r21.still.join() === 'true,false', JSON.stringify([r21.locked, r21.still]));
  check('6 Esc there is back in the room; Space shows it again', r21.esc.join() === 'false,false' && r21.again.join() === 'true,true');
  check('7 Enter after the moment: the door opens (the walk launches: the room\'s scene does not start the flight itself), and the walk flies 2.1', r21.enter.join() === 'false,true,function,0' && r21.chose.join() === 'true,2.1', JSON.stringify([r21.enter, r21.chose]));
  const r11 = J(`return __with(() => { const s = __hub(1, 0); const r = s.walkOut(); return [r, s.brief, s.wroom.going]; });`);
  check('8 mission 1.1 (a moving briefing): Space opens the door at once, as before', r11.join() === 'true,false,true', JSON.stringify(r11));
  const none = J(`return __with(() => { const s = __hub(2, 0); s.noBrief = true; return [s.walkOut(), s.brief, s.wroom.going]; });`);
  check('9 a mission with nothing to show at all: the door (never a dead key)', none.join() === 'true,false,true');
  const old = J(`return __with(() => { const s = __hub(2, 0, { noRoom: true }); s.d = {}; let t = ''; try { s.launch(); } catch (e) { t = String(e.message); } return [s.log.filter(x => /^go/.test(x)).join(), t]; });`);
  check('10 the room the walk did not open launches as it always did', /go Campaign/.test(old[0]) || /interiorLaunch|is not/.test(old[1]) || old[0] === 'go Campaign', JSON.stringify(old));
}
console.log('D. the wiring');
check('11 Space in the room, Enter on its card and L all take the room\'s way out', /return typeof hub\.walkOut === 'function' \? hub\.walkOut\(\) : wroomDoor\(hub, \(\) => wroomChose\(hub\)\);/.test(src('src/walkreadyroom.js')) && /if \(walk && \(r\.action === 'launch' \|\| r\.action === 'ready' \|\| r\.action === 'brief'\)\) \{ this\.walkOut\(\); return; \}/.test(src('src/camphubscene.js')));
check('12 a held key is never a press in the room (the walk\'s key and the room\'s own)', /if \(!e \|\| e\.repeat \|\| \(e\.code !== 'Space' && e\.code !== 'NumpadEnter'\)\) return false;/.test(src('src/walkreadyroom.js')) && /if \(e\.repeat && !\(typeof campBriefIsOpen === 'function'/.test(src('src/camphubscene.js')));
console.log(failed ? `\nROOMBRIEF FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
