// smoke: Mission 1.1, easy kills (src/m11easy.js, CAMP.flags.m11easy; Troy, 26 Dec 2026): in the story's 1.1 every enemy fighter dies to 2 of his hits up the tail, 4 from the side, 8 head-on, whatever its hull; no leader and no ace; big ships, other missions and the switch off are as they were
// Run: node tests/m11easy.mjs   (exit code 1 on a failed check; a few seconds)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), quickroad: 'table', m11lean: 'table', fightfeel: 'table', sparks: 'table', duel: 'table' }));
const J = e => JSON.parse(g.run(`(() => { try { return JSON.stringify((${e})); } catch (x) { return JSON.stringify('THROWS ' + x.message); } })()`));
g.run(`window.me = () => C.by[C.cockpit.id];
  window.mk = (opt) => { window.C = campNew(1, [], Object.assign({ seed: 3, pace: CAMP.pace.start }, opt || {})); campCockpitStartPilot(C); for (let i = 0; i < 5; i++) campStep(C, 1 / 60); return C; };
  window.foe = (kind, arc, fix) => { const m = me(), u = campSpawn(C, kind, m.x + 4000, m.y + 4000); u.rot = 0; u.vx = u.vy = 0; if (fix) fix(u); m.x = u.x + (arc === 'rear' ? -300 : arc === 'nose' ? 300 : 0); m.y = u.y + (arc === 'side' ? 300 : 0); return u; };
  window.hits = (kind, arc, fix) => { const u = foe(kind, arc, fix); let k = 0; while (u.hp > 0 && k < 199) { campHurt(C, u, 0.71, me().id); k++; } return k; };
  window.three = (kind, fix) => ['rear', 'side', 'nose'].map(a => hits(kind, a, fix)).join();
  window.old = (kind, fix) => { const u = foe(kind, 'side', fix), s = campOneFightSpHits(C, u, campOneFightHits(u)); u.hp = 0; return [Math.ceil(s / CAMPOF.tail.rearK - 1e-9), Math.ceil(s - 1e-9), Math.ceil(s / CAMPOF.tail.noseK - 1e-9)].join(); };`);
const KINDS = ['skiff', 'raider', 'cutter', 'brute'];

console.log('A. the switch, and where it acts');
g.run('mk()');
check('the switch is on in the table; the battle is the lean story 1.1 with the fight feel live; the numbers are 2, 4 and 8', J('[CAMP.flags.m11easy === true, m11easyOn(), m11leanIs(C), !!C.onefight.game, m11easyIs(C), M11EASY.rear === 2, M11EASY.side === 4, M11EASY.nose === 8]').every(Boolean), J('[CAMP.flags.m11easy, m11leanIs(C), !!(C.onefight && C.onefight.game)]'));
check('the N panel has its row, with its words', J('[CAMP_TUNE.rows.some(r => r.id === "m11easy" && r.kind === "flag" && r.flag === "m11easy"), uiText("camp.ui.tune.row.m11easy")]').join() === 'true,Mission 1.1: easy kills');

console.log('B. his hits to kill, in Mission 1.1');
KINDS.forEach(k => check(`a ${k}: 2 up the tail, 4 from the side, 8 head-on`, J(`three('${k}')`) === '2,4,8', J(`three('${k}')`)));
check('the three of the duel (the first three fighters): the same', J(`three('skiff', u => campDuelMake(C, u))`) === '2,4,8', J(`three('skiff', u => campDuelMake(C, u))`));
check('a second fighter that came with the sparks, and one with a tough hull (a leader\'s or an ace\'s mark): the same', J(`[three('cutter', u => { u.spTwin = 'x'; u.spSeen = true; }), three('brute', u => { u.spTough = 3; })]`).join(';') === '2,4,8;2,4,8');
check('a bomber: the same easy hull (its gun is its own)', J(`three('cutter', u => campSixBomb(C, u))`) === '2,4,8', J(`three('cutter', u => campSixBomb(C, u))`));
check('a big ship (a torpedo boat) is not a fighter: no easy rule for it, and it takes what it took with the switch off', J(`(() => { const u = foe('tboat', 'side'); const a = [m11easyHit(C, u) === null, !campOneFightFighter(u)]; u.hp = 0; const on = hits('tboat', 'side'); CAMP.flags.m11easy = false; const off = hits('tboat', 'side'); CAMP.flags.m11easy = true; return a.concat([on === off, on > 8]); })()`).every(Boolean));
check('the enemies\' own guns are not touched: a hostile shot on him takes what it takes with the switch off', J(`(() => { const r = []; [true, false].forEach(on => { CAMP.flags.m11easy = on; const u = foe('cutter', 'side'), m = me(); m.shield = 0; const h0 = m.hp; campHurt(C, m, u.def.dmg, u.id); r.push(h0 - m.hp); m.hp = h0; u.hp = 0; }); CAMP.flags.m11easy = true; return r[0] === r[1] && r[0] > 0; })()`));

console.log('C. no leader and no ace in the first mission');
const roles = `(() => { mk(); const m = me(); for (let i = 0; i < 5; i++) { const u = campSpawn(C, 'raider', m.x + 500 + i * 30, m.y + 400); u.wave = 0; } for (let i = 0; i < 10; i++) campStep(C, 1 / 60); return [C.ships.filter(u => u.sxLead).length, C.ships.filter(u => u.ofAce).length]; })()`;
check('five fighters of the mission\'s wave met while he flies: nobody is promoted', J(roles).join() === '0,0', J(roles));
g.run('CAMP.flags.m11easy = false');
check('with the switch off one is the leader and one the ace, as before', J(roles).join() === '1,1', J(roles));

console.log('D. the switch off, the address, other battles');
g.run('mk()');
check('the switch off: no easy rule (m11easyHit is null for every kind), and the hits are the fight feel\'s own by the hull, halved by the sparks', J(`[!m11easyOn(), !m11easyIs(C)].concat(${JSON.stringify(KINDS)}.map(k => { const u = foe(k, 'side'), z = m11easyHit(C, u) === null; u.hp = 0; return z && three(k) === old(k); }))`).every(Boolean), J(`${JSON.stringify(KINDS)}.map(k => three(k) + ' / ' + old(k))`));
check('and those are more than the easy ones for the bigger hulls (a cutter and a brute head-on took far more than 8)', J(`[hits('cutter', 'side') > 4, hits('cutter', 'nose') > 8, hits('brute', 'side') > 4, hits('brute', 'nose') > 8, hits('brute', 'rear') > 2]`).every(Boolean));
g.run('CAMP.flags.m11easy = true; location = { search: "?preview=1&m11easy=0", pathname: "/play/index.html" }; mk()');
check('the address ?m11easy=0 is the same as the switch off', J(`[CAMP.flags.m11easy === true, !m11easyOn(), !m11easyIs(C), three('brute') === old('brute')]`).every(Boolean));
g.run('location = { search: "?preview=1", pathname: "/play/index.html" }; mk({ mission: 1 })');
check('Mission 1.2 is not touched: no easy rule there', J(`[m11easyOn(), !m11easyIs(C), three('brute') === old('brute')]`).every(Boolean), J('[!!C.m1, !!(C.m1 && C.m1.m2)]'));
g.run('window.C = campNew(2, [], { seed: 3 }); campCockpitStartPilot(C); for (let i = 0; i < 5; i++) campStep(C, 1 / 60);');
check('nor a mission of another level', J(`[!m11easyIs(C), three('brute') === old('brute')]`).every(Boolean));
g.run('CAMP.flags.fightfeel = false; mk()');
check('nor Mission 1.1 itself with the fight feel off (no rule of his hits at all there)', J(`(() => { const u = foe('brute', 'side'); return [!m11easyIs(C), m11easyHit(C, u) === null]; })()`).every(Boolean));

console.log(`${n - failed} of ${n} checks pass`);
process.exit(failed ? 1 : 0);
