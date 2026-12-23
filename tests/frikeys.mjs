// smoke: the friendly keys (Troy, 19 Dec 2026; src/campfrikeys.js, switch CAMP.flags.frikeys), one pick key a side (Troy, 21 Dec 2026): the backslash takes the friendly nearest the fighter he flies, then the next nearest on each press, Shift+backslash the one before, skipping who is picked; Tab walks the enemies the same way; [ and ] are no keys; Enter sends who is picked to guard the one held (8, backslash to the ward, Enter: Pim guards it); the rows of the key pages; off, the keys as before
// Run: node tests/frikeys.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', install = true) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); ${install ? 'campFriKeysInstall(false);' : ''}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    window.P = sq => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq && u.hp > 0 && !u.docked);
    window.O = u => { const o = u && u.order; return !o ? '' : o.type + ':' + (o.at ? o.at.kind + (o.at.id ? '=' + o.at.id : '') : o.target || ''); };
    window.K = (code, shift) => campFriKey(C, code, false, !!shift); window.D = d => campNumKey(C, 'Digit' + d, false); window.CRU = () => campNumPick(C, 'cruiser'); /* (8 9 0 are Hale, Pim, Noor since 22 Dec 2026; the cruiser has no key, a click picks her: this same pick) */
    window.at = () => { const e = campFriKeysAt(C); return e ? e.id : ''; };
    window.fresh = () => { C.frikeys = { id: '', at: -1 }; C.fsel = ''; C.tgt = ''; };
    window.dist = u => Math.hypot(u.x - campEye(C).x, u.y - campEye(C).y); }`);
  return { g, J };
}
console.log('A. the walk');
{ const { J } = mk();
  const L = J(`campFriKeysList(C).map(e => e.id)`), N = J(`campFriKeysNear(C).map(e => e.id)`), far = J(`campFriKeysNear(C).map(e => Math.round(dist(e.unit)))`);
  check('1 on here; the stops are the ships you protect only (Hale, Pim, Noor and the cruiser have 7 8 9 0), nearest the fighter he flies first', J(`campFriKeysOn(C) && campEye(C) === F`) && L.length >= 2 && !L.some(id => ['hale', 'pim', 'noor', 'cruiser'].indexOf(id) >= 0) && N.slice().sort().join() === L.slice().sort().join() && far.every((d, i) => i === 0 || d >= far[i - 1]) && far[far.length - 1] > far[0], N.join() + ' ' + far.join());
  check('2 the backslash from nothing takes the nearest friendly, the next press the next nearest, and round at the end', J(`(() => { fresh(); const a = []; for (let i = 0; i < ${N.length + 1}; i++) { const r = K('Backslash'); a.push(r.used && r.ok ? at() : '?'); } return a.concat([C.fsel]); })()`).join() === N.concat([N[0], N[0]]).join());
  check('3 Shift+backslash is the one before, round at the start; from nothing it takes the last', J(`(() => { const a = []; K('Backslash', true); a.push(at()); K('Backslash', true); a.push(at()); fresh(); K('Backslash', true); a.push(at()); K('Backslash'); a.push(at()); return a; })()`).join() === [N[N.length - 1], N[(2 * N.length - 2) % N.length], N[N.length - 1], N[0]].join());
  check('4 after a pause with no press it starts again from the nearest (as Tab does: CAMP.target.restart); a press inside it steps on', J(`(() => { fresh(); K('Backslash'); K('Backslash'); const a = at(); __tick(Math.ceil(CAMP.target.restart / 1000 * 60) + 2); K('Backslash'); const b = at(); __tick(30); K('Backslash'); return [a, b, at()]; })()`).join() === [N[1], N[0], N[1]].join());
  const m = J(`(() => { const far = campFriKeysNear(C).slice(-1)[0], x = F.x, y = F.y; F.x = far.unit.x + 80; F.y = far.unit.y; fresh(); K('Backslash'); const a = at() === far.id; const keep = C.cockpit; C.cockpit = null; const eyeShip = campEye(C) === c, ship = campFriKeysNear(C).map(e => Math.round(Math.hypot(e.unit.x - c.x, e.unit.y - c.y))); fresh(); K('Backslash'); const b = at() === campFriKeysNear(C)[0].id; C.cockpit = keep; F.x = x; F.y = y; return [a, eyeShip, ship.every((d, i) => i === 0 || d >= ship[i - 1]), b]; })()`);
  check('5 the count is from the fighter he flies: beside the far one, that one is first; aboard, it is from the cruiser', m.every(Boolean), m.join());
  const t = J(`(() => { fresh(); K('Backslash'); const had = at(); const foe = campSpawn(C, 'raider', F.x + 400, F.y); __tick(2); C.tgtAt = -1; const r = campTabKey(C, false); const a = [!!had, r.ok, !!C.tgt, at(), C.fsel]; K('Backslash'); return a.concat([at() !== '', C.tgt, C.fsel === at()]); })()`);
  check('6 one thing is held: an enemy picked with Tab lets the friendly go, and the backslash lets the enemy go', t.join() === 'true,true,true,,,true,,true', t.join());
  const b = J(`(() => { fresh(); K('Backslash'); const f0 = C.fsel, P0 = campPanelNew(), a = [K('BracketLeft').used, K('BracketRight').used, campPanelKey(P0, C, 'BracketLeft', 100).used, campPanelKey(P0, C, 'BracketRight', 200).used, campPanelOpen(P0), C.fsel === f0, C.tgt, C.events.some(e => e.type === 'numord')]; return a.concat([Object.keys(CAMP_KEYS).filter(id => (CAMP_KEYS[id].codes || []).some(x => /^Bracket/.test(x))).join('+'), 'friprev' in CAMP_KEYS]); })()`);
  check('7 [ and ] are no keys: not the friendlies\', not the enemies\', no order, they open no list, and the key table has neither', b.join() === 'false,false,false,false,,true,,false,,false', b.join());
  const scene = readFileSync(new URL('../src/campaignscene.js', import.meta.url), 'utf8');
  check('8 a list open or another modifier leaves the keys alone; another key is not ours; the scene lets Shift through for the backslash only', J(`[campFriKey(C, 'Backslash', true, false).used, campFriKey(C, 'KeyW', false).used, campFriKeysIs('Backslash'), campFriKeysIs('Enter'), campFriKeysIs('BracketRight')]`).join() === 'false,false,true,false,false' && /fkShift = !!e\.shiftKey && typeof campFriKeysIs === 'function' && campFriKeysIs\(c\)/.test(scene) && /campFriKey\(C, c, listOpen \|\| \(e\.shiftKey && !fkShift\) \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey/.test(scene));
  const w = J(`(() => { CAMPFRIKEYS.ownInCycle = true; fresh(); D(9); const l = campFriKeysNear(C).map(e => e.id), a = []; for (let i = 0; i < l.length + 2; i++) { K('Backslash'); a.push(at()); } const who = campNumWho(C); D(9); const all = campFriKeysList(C).map(e => e.id).slice(0, 4).join('+'); fresh(); let k = 0; while (k++ < 9 && campFriKeysOwn(C) !== 'pim') K('Backslash'); const tab = campCrewTabsModel(C).tiles.filter(t => t.tgt).map(t => t.id).join(), f0 = C.fsel; while (k++ < 20 && (!at() || campFriKeysOwn(C))) K('Backslash'); const r = [l.indexOf('pim') < 0 && l.indexOf('hale') >= 0, a.indexOf('pim') < 0 && a[l.length] === l[0], who, all, tab, f0, campFriKeysOwn(C), C.fsel === at(), campCrewTabsModel(C).tiles.some(t => t.tgt)]; CAMPFRIKEYS.ownInCycle = false; return r; })()`);
  check('9 who is picked is stepped over, and stays picked; with your own four put back in the walk (CAMPFRIKEYS.ownInCycle) one of them is marked on its crew tab, a ship you protect is held as a click holds it', w.join() === 'true,true,pim,hale+pim+noor+cruiser,pim,,,true,false', w.join());
}
console.log('B. Enter');
{ const { J } = mk();
  const a = J(`(() => { D(2); D(9); let k = 0; while (k++ < 9 && !(campFriKeysAt(C) && campFriKeysAt(C).unit.kind === 'miner')) K('Backslash'); const w = campFriKeysAt(C), r = K('Enter'); return [r.used, r.ok, r.who, r.ids.length, O(P('yellow')), w.unit.id, O(P('green')), r.say, C.events.filter(e => e.type === 'numord' && e.what === 'guard' && e.target === w.unit.id).length, campNumWho(C)]; })()`);
  check('1 9, the backslash until the miner, Enter: Pim guards it, Noor keeps her order, the toast says so', a[0] && a[1] && a[2] === 'pim' && a[3] === 1 && a[4] === 'guard:friend=' + a[5] && a[6] === 'guard:carrier' && /guard/.test(a[7]) && a[8] === 1 && a[9] === 'pim', a.join());
  const b = J(`(() => { D(9); const r = K('Enter'), w = campFriKeysAt(C); return [r.ok, r.who, r.ids.length, O(P('green')) === 'guard:friend=' + w.unit.id, O(P('yellow')) === O(P('green')), C.clickord.hale]; })()`);
  check('2 nobody picked, Enter: every fighter but Hale\'s guards it', b.join() === 'true,,2,true,true,', b.join());
  const d = J(`(() => { D(8); const r = K('Enter'), H = C.clickord.hale, w = campFriKeysAt(C); C.cockpit.input.turn = 1; __tick(3); return [r.ok, r.who, H && H.kind, H && H.target === w.unit.id, !!C.clickord.hale]; })()`);
  check('3 8 then Enter: Hale flies there to guard it by himself, until a flight key', d.join() === 'true,hale,guard,true,false', d.join());
  const e = J(`(() => { C.cockpit.input.turn = 0; CRU(); C.nav = null; const w = campFriKeysAt(C), r = K('Enter'); return [r.ok, r.who, !!(C.nav && C.nav.on), C.clickord.cruiser && C.clickord.cruiser.target === w.unit.id]; })()`);
  check('4 the cruiser clicked, then Enter: the cruiser\'s autopilot goes to it', e.join() === 'true,cruiser,true,true', e.join());
  const f = J(`(() => { CAMPFRIKEYS.ownInCycle = true; CRU(); fresh(); let k = 0; while (k++ < 9 && campFriKeysOwn(C) !== 'pim') K('Backslash'); const own = campFriKeysOwn(C), r = D(2); return [own, r.ok, r.who, r.ids.length, O(P('yellow'))]; })()`);
  check('5 your own four in the walk, nobody picked and the backslash on Pim: 2 is Pim\'s order alone', f.join() === 'pim,true,pim,1,guard:carrier', f.join());
  const h = J(`(() => { const r0 = K('Enter'); fresh(); const r = K('Enter'); CAMPFRIKEYS.ownInCycle = false; return [r0.ok, r0.ids.length, r.used]; })()`);
  check('6 the backslash on Pim, Enter: the others guard Pim; with nothing held by the key Enter is not ours (the old order key)', h[0] === true && h[1] === 1 && h[2] === false, h.join());
}
console.log('C. the enemy key, the key pages, and off');
{ const { J } = mk();
  check('1 the table: Tab is the enemy pick, the backslash the friendly pick; ] and [ are neither, and the nearest enemy has no key of its own (its badge wears Tab\'s cap)', J(`[campKeyIs('hostiles', 'Tab'), campKeyIs('hostiles', 'Backslash'), campKeyIs('hostiles', 'BracketRight'), campKeyCodes('near').join(), CAMP_KEYS.near.k, CAMP_KEYS.hostiles.k, CAMP_KEYS.frinext.k, campKeyCodes('frinext').join(), campKeyHintCap('near')]`).join() === 'true,false,false,,Tab,Tab,\\,Backslash,Tab');
  const w = J(`(() => { [0, 1, 2].forEach(i => campSpawn(C, 'raider', F.x + 300 + i * 300, F.y)); __tick(2); const P0 = campPanelNew(), list = campTgtList(C).map(u => u.id); C.tgt = ''; C.tgtAt = -1; const a = []; for (let i = 0; i < 3; i++) { campPanelKey(P0, C, 'Tab', 1000 + i * 200); a.push(C.tgt); } const before = C.tgt; campPanelKey(P0, C, 'BracketRight', 2000); const same = C.tgt === before, r = campPanelKey(P0, C, 'Backslash', 3000); return [list.length, a[0] === list[0], list.length < 2 || a[1] === list[1], same, r.used === false && C.tgt === before]; })()`);
  check('2 in the scene\'s own key code: Tab takes the nearest, then the next; ] changes no enemy pick, and neither does the backslash', w[0] > 2 && w[1] && w[2] && w[3] && w[4], w.join());
  const rows = J(`CONTROLS.find(g => g.id === 'campaign').rows.filter(r => r.tk && /\\.fk\\./.test(r.tk)).map(r => r.k.join(' ') + '|' + r.t + '|' + uiText(r.tk))`);
  check('3 the H page and Settings have Tab\'s row and the backslash\'s in the places of the old two, each under 44 letters, and no row has [ or ]', rows.length === 2 && rows[0].indexOf('Tab|') === 0 && rows[1].indexOf('\\|') === 0 && /Friendly/.test(rows[1]) && rows.every(r => r.split('|')[1].length <= 43 && r.split('|')[2].length > 0 && r.split('|')[2].indexOf('scr.') < 0) && J(`CONTROLS.find(g => g.id === 'campaign').rows.some(r => /Next enemy|nearest threat/.test(r.t) || r.k.some(k => k === '[' || k === ']'))`) === false, rows.join(' / '));
  const page = J(`scrKeysModel().groups.find(g => g.id === 'fleet').rows.map(r => r.chips.map(c => c.k).join(' ') + ':' + r.t)`);
  check('4 the keys page: a row for Tab, one for the backslash, no second row for the same key and none for [ or ]', page.filter(x => /^\\|^Tab/.test(x)).join('|') === 'Tab:Enemy: next, Shift before|\\:Friendly: next, Shift before' && !page.some(x => /^[^:]*[\[\]]/.test(x)), page.join('|'));
}
{ const off = mk('?preview=1&frikeys=0'), bare = mk('?preview=1', false);
  check('5 ?frikeys=0: no key is ours, ] is the enemy pick and \\ the nearest threat again, and Tab does nothing', off.J(`[campFriKeysOn(C), K('BracketRight').used, K('Backslash').used, K('Enter').used, campKeyIs('hostiles', 'BracketRight'), campKeyIs('near', 'Backslash'), !!CAMP_KEYS.frinext, campTabKeyOn(), campTabKey(C, false).used]`).join() === 'false,false,false,false,true,true,false,false,false');
  const o = off.J(`(() => { const a = campSpawn(C, 'raider', F.x + 300, F.y), b = campSpawn(C, 'raider', F.x + 700, F.y); __tick(2); const P0 = campPanelNew(), list = campTgtList(C).map(u => u.id); C.tgt = ''; C.tgtAt = -1; campPanelKey(P0, C, 'BracketRight', 0); const t1 = C.tgt; campPanelKey(P0, C, 'BracketRight', 100); const t2 = C.tgt; campPanelKey(P0, C, 'Backslash', 200); return [t1 === list[0], t2 === list[1], C.tgt === list[0]]; })()`);
  check('5b ?frikeys=0 in the scene\'s own key code: ] walks the enemies and \\ takes the nearest, as before', o.every(Boolean), o.join());
  check('6 not installed: the table is as it was', bare.J(`[campKeyIs('hostiles', 'BracketRight'), campKeyIs('near', 'Backslash'), CONTROLS.find(g => g.id === 'campaign').rows.some(r => r.tk && /fk/.test(r.tk))]`).join() === 'true,true,false');
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
