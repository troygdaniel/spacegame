// smoke: the ready room after a mission in the opening's look (play lane only): the switch, the layout on the frame (one wall screen in the bay right of the briefing door, the crew clear of the door and the board, the talk band under their feet), the walk through the door, the old room behind the switch, no key and no word of its own
// Card space-game-ready-room-new-look (src/readyroomlook.js, src/readyroomlook.css; the room's model is src/walkinroom.js, the page card src/scrhub.js, the pictures src/openart.js and src/openstage.js). The picture itself is looked at in Chrome by hand; this is the arithmetic and the wiring.
// Run: node tests/readyroomlook.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
g.run(`var rrP = () => { const P = campProgressNew(); P.results['1.1'] = { score: 2550, won: true }; P.mission = 1; return P; }; var rrL = () => rrlLayout(wroomModel(rrP(), { last: { hull: 600, lost: 0 }, n: 0 }));`);

console.log('A. the switch');
check('on in the table; off with the flag', J('CAMP.flags.readyroom') === true && J('readyRoomOn()') === true && P(`CAMP.flags.readyroom = false; const off = readyRoomOn(); CAMP.flags.readyroom = true; return off;`) === false);
check('the address wins: ?readyroom=0 is the old room, =1 the new one with the flag off, a word that is neither leaves the table\'s', P(`const keep = location; const say = s => { location = { search: s }; return readyRoomOn(); }; const a = say('?preview=1&readyroom=0'), b = say('?readyroom=off'); CAMP.flags.readyroom = false; const c = say('?readyroom=1'), d = say('?readyroom=maybe'); CAMP.flags.readyroom = true; const e = say('?readyroom=maybe'); location = keep; return [a, b, c, d, e];`).join() === 'false,false,true,false,true');
check('a page with no real canvas draws the old room: the look cannot be drawn, and its way in says no', J('rrlCan()') === false && P(`return rrlEnter({ add: {}, textures: {}, P: rrP(), d: { walk: {} } });`) === false);

console.log('B. where things are on the frame');
const L = J('rrL()'), I = J('OPENART.INT'), A = J('({ FW: OPENART.FW, FEET: OPENART.FEET, TALL: OPENART.TALL, WALLB: OPENART.WALLB, CEIL: OPENART.CEIL })'), K = J('RRLOOK');
check('the camera is the opening\'s own in front of the briefing door, and the door is in the middle of the frame', L.cam.x === I.camO && L.cam.z === 1 && L.cam.d === 0 && Math.abs((L.door.x0 + L.door.x1) / 2 - 640) < 4, JSON.stringify(L.door));
check('the picture is lifted as the opening\'s room beat is, so the feet clear the talk band', L.cam.oy === J('OPENSTAGE.BEATS.room.oy') && L.feet === A.FEET - K.lift && L.feet < 720 - K.band.foot - K.band.h / 2);
const ribs = I.ribs.map(x => x - A.FW * I.camO).filter(x => x >= L.door.x1 - 2).sort((a, b) => a - b);
check('ONE wall screen, in the bay between the two frames right of the door, on the wall (under the ceiling, over the floor)', L.glass.x > ribs[0] + I.ring.w && L.glass.x + L.glass.w < ribs[1] && L.glass.y - K.glass.b > A.CEIL && L.glass.y + L.glass.h + K.glass.b < A.WALLB && L.glass.x + L.glass.w < 1280 && L.glass.w > 300, JSON.stringify(L.glass));
check('the level\'s missions are its tiles: one a mission, side by side inside the glass, none over another', L.tiles.length === 3 && L.tiles.every((t, i) => t.x >= L.glass.x && t.x + t.w <= L.glass.x + L.glass.w + 1e-6 && t.y > L.glass.y && (i === 0 || t.x >= L.tiles[i - 1].x + L.tiles[i - 1].w)), JSON.stringify(L.tiles));
check('the tiles say what the old board said: 1.1 flown with its score, 1.2 next, 1.3 later, with the missions\' own titles', L.tiles.map(t => t.id + ':' + t.state + ':' + t.score).join() === '1.1:done:2550,1.2:next:0,1.3:later:0' && L.tiles.every((t, i) => t.title === J('wroomBoard(rrP())').rows[i].title), JSON.stringify(L.tiles));
check('the page card lies on the glass, under the tiles, inside the glass\'s edges (lifted with the picture)', L.card.x >= L.glass.x && L.card.x + L.card.w <= L.glass.x + L.glass.w && L.card.y + K.lift > L.tiles[0].y + L.tiles[0].h && L.card.y + L.card.h <= L.screen.y + L.screen.h && L.screen.y === L.glass.y - K.lift, JSON.stringify(L.card));
check('where you are is one line between the heading and the tiles', L.place.y + K.lift > L.glass.y + K.head.rule && L.place.y + K.lift < L.tiles[0].y);
check('the three pilots are the opening\'s own people, standing left of the door, clear of it and of the board, an arm\'s length apart', L.crew.length === 3 && L.crew.every(c => !!c.look && c.x + 60 < L.door.x0 && c.x - 60 > -60) && L.crew.map(c => c.x).sort((a, b) => a - b).every((x, i, a) => i === 0 || x - a[i - 1] >= 120), JSON.stringify(L.crew.map(c => [c.who, c.x])));
check('the names on the plates are the cast\'s (nothing in the file says a name)', L.crew.map(c => c.name).join() === J('wroomPilots().map(p => p.name)').join() && !/Hale|Noor|Pim|Arjun/.test(srcOf('src/readyroomlook.js').replace(/\/\/.*$/gm, '')));
check('the walk\'s key is under the talk band', K.hint.y > 720 - K.band.foot + K.band.h / 2 && K.hint.y < 720);

console.log('C. the walk through the door');
check('at rest the push is the room\'s own camera', JSON.stringify(J('rrlPush(0)')) === JSON.stringify(J('rrlCam()')));
check('with the room behind the door the camera goes in (the opening\'s own push), only forward, and the lift comes off', P(`let d = -1, ok = true; for (let k = 0; k <= 1.0001; k += 0.02) { const c = rrlPush(k); if (c.d < d - 1e-9 || c.z !== 1) ok = false; d = c.d; } const e = rrlPush(1); return ok && Math.abs(e.d - RRLOOK.door.d) < 1e-9 && e.oy === 0 && e.cy === OPENROOM.EYE && e.x === OPENART.INT.camO;`));
check('it stops short of the centre screen being the frame (the walk\'s own briefing follows)', K.door.d > 0.2 && K.door.d < 1 && J('openRoomC(RRLOOK.door.d)') < 0);
check('with no room behind the door (?openroom=0) the camera nears the door and does not go in', P(`CAMP.flags.openroom = false; const c = rrlPush(1), m = rrlPush(0.5); CAMP.flags.openroom = true; return c.d === 0 && c.z === RRLOOK.door.z && m.z > 1 && m.z < c.z;`));
check('the walk is short: under a second and a half', K.door.ms >= 400 && K.door.ms <= 1500);

console.log('D. the wiring, and what it does not touch');
const html = srcOf('index.html'), old = srcOf('src/walkinroomdraw.js'), code = srcOf('src/readyroomlook.js'), css = srcOf('src/readyroomlook.css'), bare = code.replace(/\/\/.*$/gm, '');
check('the script tag is after the old room\'s drawing and the opening\'s stage; the stylesheet is on the page', html.indexOf('src="src/readyroomlook.js"') > html.indexOf('src="src/walkinroomdraw.js"') && html.indexOf('src="src/readyroomlook.js"') > html.indexOf('src="src/openstage.js"') && /<link rel="stylesheet" href="src\/readyroomlook\.css">/.test(html));
check('the old room hands over in two places only: as it is entered, and once a frame', (old.match(/rrl[A-Z]\w*\(/g) || []).join() === 'rrlEnter(,rrlTick(' && /if \(typeof rrlEnter === 'function' && rrlEnter\(sc\)\) return true;/.test(old) && /if \(R\.rrl\) \{ rrlTick\(sc, R, time\); return; \}/.test(old));
check('the old room is drawn as it was when the new one says no (every piece of it still called from wroomEnter)', ['wroomShell(', 'wroomSpace(', 'wroomDoorDraw(', 'wroomBoardDraw(', 'wroomPilotsDraw(', 'wroomConsole('].every(f => old.split('function wroomEnter')[1].indexOf(f) > 0));
check('no key is read: the keys are the room\'s own (nothing here names a key code or listens)', !/\b(Key[A-Z]|Digit\d|Arrow(Up|Down|Left|Right)|Escape|keydown|keyboard)\b/.test(bare) && !/['"](Enter|Space|Esc)['"]/.test(bare));
check('no rule, save or number of the game is written: the progress and the hub\'s state are only read', !/\b(sc\.P|sc\.hub|P)\.[a-zA-Z]+\s*(=|\+=|-=|\+\+|--)[^=]/.test(bare) && !/campProgressSave|localStorage|campHubKey/.test(bare));
const keys = [...new Set((bare.match(/(?:uiText|word)\('([a-z0-9.]+)'/g) || []).map(m => m.replace(/.*\('/, '').replace(/'$/, '')))];
check('no new word: every key it shows is one the old room already had', keys.length > 0 && keys.every(k => ['scr.room.board', 'scr.room.flown', 'scr.room.next'].indexOf(k) >= 0) && keys.every(k => J(`uiText(${JSON.stringify(k)})`) !== k), keys.join());
check('the stylesheet only speaks under the look\'s own class (the page card elsewhere is as it was)', css.split('\n').filter(l => /^\s*[.#a-z]/i.test(l) && l.indexOf('{') > 0).every(l => l.indexOf('.sc-root .sc-scr.rrl-on') === 0) && css.split('\n').filter(l => l.indexOf('{') > 0 && /^\./.test(l)).length >= 10);
check('the picture is the opening\'s own painter, not a copy: it calls the stage\'s room and people', /S\.drawRoom\(X\.ctx\)/.test(code) && /A\.putCrew\(/.test(code) && /S\.L\.people/.test(code));

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
