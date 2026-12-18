// smoke: with the new ready room on, every way to the ready room is the walk's room, never the old card over the hangar (Troy, 18 Dec 2026: "takes us to the ready room .. but its the old one. remove?"; src/walkin.js walkRoomWay, src/campaignscene.js roomGo) (plain Node, no Chrome)
// Where the old card came from: the scene 'CampHub' started with no walk, by a lost mission's Esc, K on the pause card, and the start of a new level. Run: node tests/roomway.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame({ walkin: 'table', storyfix: 'table', m1story: 'table' });
const J = e => JSON.parse(g.run(`{ JSON.stringify((() => { ${e} })()) ?? 'null' }`));
g.run(`{ window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } };
  window.__scene = () => { const P = campProgressNew(); ['1.1', '1.2', '1.3'].forEach(k => { P.results[k] = { score: 2000, bonuses: [], t: 100, hull: 500, lost: 0, tries: 1 }; }); P.level = 2; P.mission = 0;
    const s = Object.create(Campaign.prototype); Object.assign(s, { P, leaving: false, went: [] }); return s; };
  window.__go = (q, f) => __at(q, () => { const k = go; try { go = (s, key, d) => { s.went.push([key, d && d.event || '', d && d.ctx ? d.ctx.level + '.' + (d.ctx.mission + 1) : '', d && d.brief === true]); }; const s = __scene(); f(s); return s.went; } finally { go = k; } }); }`);
console.log('A. the rule');
check('1 the walk-in and the new room on: the way is the walk\'s room; either off: the old card', J(`return [__at('?walkin=1&readyroom=1', walkRoomWay), __at('?walkin=1&readyroom=0', walkRoomWay), __at('?walkin=0&readyroom=1', walkRoomWay)];`).join() === 'true,false,false');
check('2 the room\'s own walk: the room, the briefing, the launch (no landing, no approach), and it is not a win', J(`const w = __at('?walkin=1&readyroom=1', () => walkNew('room', { level: 2, mission: 0 })); return [w.event, w.steps[0], w.steps.indexOf('landing'), w.steps.indexOf('approach'), w.steps.indexOf('briefing') > 0, w.steps[w.steps.length - 1]];`).join() === 'room,readyroom,-1,-1,true,launch');
console.log('B. the scene\'s ways to the ready room');
const can = J(`return typeof Campaign === 'function' && typeof Campaign.prototype.roomGo === 'function';`);
if (!can) check('3-6 the flight\'s scene class is on the page in Node', false);
else {
  const on = J(`return __go('?walkin=1&readyroom=1', s => { s.nextMission(); s.nextMission(true); s.roomGo({}); });`);
  check('3 new room on: a lost mission\'s Esc and K on the pause card (nextMission) start the walk at its room, for the save\'s next mission; the old card is never started', on.length === 3 && on.every(r => r[0] === 'WalkIn' && r[1] === 'room' && r[2] === '2.1'), JSON.stringify(on));
  const off = J(`return [__go('?walkin=1&readyroom=0', s => { s.nextMission(); s.nextMission(true); }), __go('?walkin=0', s => { s.nextMission(); })];`);
  check('4 the new room off (?readyroom=0), or the walk-in off: the old card, as before (and its briefing-at-once)', off[0].map(r => r[0] + ':' + r[3]).join() === 'CampHub:false,CampHub:true' && off[1][0][0] === 'CampHub', JSON.stringify(off));
}
check('5 the start of a new level goes the same way; no other line of the flight\'s scene starts the room\'s scene on its own (a dock at a station opens its own room over the flight)', /if \(!last\) \{ this\.roomGo\(\{\}\); return; \}/.test(src('src/campaignscene.js')) && (src('src/campaignscene.js').match(/go\(this, 'CampHub'/g) || []).length === 1 && /roomGo\(d\) \{ if \(typeof walkRoomWay === 'function' && walkRoomWay\(\)\) \{ walkGo\(this, 'room', walkCtxFor\(this\.P\)\); return; \} go\(this, 'CampHub', d \|\| \{\}\); \}/.test(src('src/campaignscene.js')));
console.log('C. the card in the walk\'s room');
{ const r = J(`const P = __scene().P, H = campHubNew(P); const ids = m => { const out = []; const walk = n => { if (!n) return; if (n.id) out.push(n.id); (n.kids || []).forEach(walk); }; walk(m); return out.join(); };
    const a = scrHubModel(P, H, { room: true, chat: [{ name: 'HALE', text: 'x' }] }), b = scrHubModel(P, H, { room: false }); return [JSON.stringify(a).indexOf('ready.pilots') < 0, JSON.stringify(b).indexOf('ready.pilots') >= 0, JSON.stringify(a).indexOf('HALE') >= 0];`);
  check('6 the walk\'s room has no "Pilots ready" row (the pilots stand in the room); the old card has it; the wing\'s exchange is on the room\'s board', r.join() === 'true,true,true', JSON.stringify(r)); }
check('7 the exchange is given to the board in the room of the new look (the old flat room keeps its one spoken line), and the stylesheet wraps it inside the glass', /chat: typeof wroomOf === 'function' && wroomOf\(sc\) && !wroomOf\(sc\)\.rrl \? null : typeof chatxhReady === 'function' \? chatxhReady\(sc\.P\) : null/.test(src('src/camphubscene.js')) && /\.rrl-on>\.sc-p>\.sc-tile\.sc-flat \.sc-t3\{[^}]*white-space:normal/.test(src('src/readyroomlook.css')));
console.log(failed ? `\nROOMWAY FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
