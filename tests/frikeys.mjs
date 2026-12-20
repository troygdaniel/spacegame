// smoke: the friendly keys (Troy, 19 Dec 2026; src/campfrikeys.js, switch CAMP.flags.frikeys): ] and [ step Hale, Pim, Noor, the cruiser and then the ships you protect, skipping who is picked; Enter sends who is picked to guard the one held (8, [ to the ward, Enter: Pim guards it); Tab walks the enemies, nearest first, and the backslash is the nearest (20 Dec 2026; the walk was the backslash's); the rows of the key pages; off, the keys as before
// Run: node tests/frikeys.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', install = true) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMPFRIKEYS.ownInCycle = true; /* the checks below walk the old cycle; 7 checks Troy's 20 Dec one */
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); ${install ? 'campFriKeysInstall(false);' : ''}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    window.P = sq => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq && u.hp > 0 && !u.docked);
    window.O = u => { const o = u && u.order; return !o ? '' : o.type + ':' + (o.at ? o.at.kind + (o.at.id ? '=' + o.at.id : '') : o.target || ''); };
    window.K = code => campFriKey(C, code, false); window.D = d => campNumKey(C, 'Digit' + d, false);
    window.at = () => { const e = campFriKeysAt(C); return e ? e.id : ''; }; }`);
  return { g, J };
}
console.log('A. the walk');
{ const { J } = mk();
  const L = J(`campFriKeysList(C).map(e => e.id)`), wards = L.slice(4);
  check('1 on here; the stops are Hale, Pim, Noor, Cruiser and then the ships you protect', J(`campFriKeysOn(C)`) && L.slice(0, 4).join() === 'hale,pim,noor,cruiser' && wards.length >= 1, L.join());
  check('2 ] goes down the list from the first and round at the end; [ goes up', J(`(() => { const a = []; for (let i = 0; i < ${L.length + 1}; i++) { K('BracketRight'); a.push(at()); } K('BracketLeft'); a.push(at()); return a; })()`).join() === L.concat([L[0], L[L.length - 1]]).join());
  check('3 from nothing, one [ is the last: the ship you protect', J(`(() => { C.frikeys.id = ''; K('BracketLeft'); return [at(), C.fsel]; })()`).join() === [L[L.length - 1], L[L.length - 1]].join());
  check('4 one of your own four is marked on its crew tab; a ship you protect is held as a click holds it', J(`(() => { C.frikeys.id = ''; C.fsel = ''; K('BracketRight'); K('BracketRight'); const a = campCrewTabsModel(C).tiles.filter(t => t.tgt).map(t => t.id).join(), b = campFriKeysOwn(C), f0 = C.fsel; K('BracketLeft'); K('BracketLeft'); return [a, b, f0, at(), C.fsel === at(), campFriKeysOwn(C), campCrewTabsModel(C).tiles.some(t => t.tgt)]; })()`).join() === ['pim', 'pim', '', L[L.length - 1], true, '', false].join());
  check('5 who is picked is stepped over, and stays picked', J(`(() => { C.frikeys.id = ''; C.fsel = ''; D(8); const a = campFriKeysList(C).map(e => e.id).slice(0, 3).join('+'); K('BracketLeft'); return [a, campNumWho(C), at()]; })()`).join() === ['hale+noor+cruiser', 'pim', L[L.length - 1]].join());
  check('6 an enemy picked lets the friendly go; a list open or a modifier leaves the keys alone', J(`(() => { const had = at(); C.tgt = 'raider-x'; const a = at(); C.tgt = ''; return [!!had, a, campFriKey(C, 'BracketRight', true).used, campFriKey(C, 'KeyW', false).used]; })()`).join() === 'true,,false,false');
  const w = J(`(() => { CAMPFRIKEYS.ownInCycle = false; C.frikeys.id = ''; C.fsel = ''; const l = campFriKeysList(C).map(e => e.id), a = []; for (let i = 0; i < l.length + 1; i++) { K('BracketRight'); a.push(at()); } CAMPFRIKEYS.ownInCycle = true; return [l.join('+'), a.join('+'), l.some(id => ['hale', 'pim', 'noor', 'cruiser'].indexOf(id) >= 0)]; })()`);
  check('7 Troy 20 Dec: the cycle holds only the ships you protect (Hale, Pim, Noor and the cruiser have 7 8 9 0)', w[0] === wards.join('+') && w[1] === wards.concat([wards[0]]).join('+') && w[2] === false, w.join(' / '));
}
console.log('B. Enter');
{ const { J } = mk();
  const a = J(`(() => { D(2); D(8); K('BracketLeft'); const w = campFriKeysAt(C), r = K('Enter'); return [r.used, r.ok, r.who, r.ids.length, O(P('yellow')), w.unit.id, O(P('green')), r.say, C.events.filter(e => e.type === 'numord' && e.what === 'guard' && e.target === w.unit.id).length, campNumWho(C)]; })()`);
  check('1 8, [ to the ship you protect, Enter: Pim guards it, Noor keeps her order, the toast says so', a[0] && a[1] && a[2] === 'pim' && a[3] === 1 && a[4] === 'guard:friend=' + a[5] && a[6] === 'guard:carrier' && /guard/.test(a[7]) && a[8] === 1 && a[9] === 'pim', a.join());
  const b = J(`(() => { D(8); const r = K('Enter'), w = campFriKeysAt(C); return [r.ok, r.who, r.ids.length, O(P('green')) === 'guard:friend=' + w.unit.id, O(P('yellow')) === O(P('green')), C.clickord.hale]; })()`);
  check('2 nobody picked, Enter: every fighter but Hale\'s guards it', b.join() === 'true,,2,true,true,', b.join());
  const d = J(`(() => { D(7); const r = K('Enter'), H = C.clickord.hale, w = campFriKeysAt(C); C.cockpit.input.turn = 1; __tick(3); return [r.ok, r.who, H && H.kind, H && H.target === w.unit.id, !!C.clickord.hale]; })()`);
  check('3 7 then Enter: Hale flies there to guard it by himself, until a flight key', d.join() === 'true,hale,guard,true,false', d.join());
  const e = J(`(() => { C.cockpit.input.turn = 0; D(0); C.nav = null; const w = campFriKeysAt(C), r = K('Enter'); return [r.ok, r.who, !!(C.nav && C.nav.on), C.clickord.cruiser && C.clickord.cruiser.target === w.unit.id]; })()`);
  check('4 0 then Enter: the cruiser\'s autopilot goes to it', e.join() === 'true,cruiser,true,true', e.join());
  const f = J(`(() => { D(0); C.frikeys.id = ''; C.fsel = ''; K('BracketRight'); K('BracketRight'); const own = campFriKeysOwn(C), r = D(2); return [own, r.ok, r.who, r.ids.length, O(P('yellow'))]; })()`);
  check('5 nobody picked and the brackets on Pim: 2 is Pim\'s order alone', f.join() === 'pim,true,pim,1,guard:carrier', f.join());
  const h = J(`(() => { const r0 = K('Enter'); C.frikeys.id = ''; C.fsel = ''; const r = K('Enter'); return [r0.ok, r0.ids.length, r.used]; })()`);
  check('6 the brackets on Pim, Enter: the others guard Pim; with nothing held by the brackets Enter is not ours (the old order key)', h[0] === true && h[1] === 1 && h[2] === false, h.join());
}
console.log('C. the enemy key, the key pages, and off');
{ const { J } = mk();
  check('1 Tab is the enemy pick (nearest first, then the next: the walk ] was), ] and the backslash are not, and the backslash is the nearest enemy', J(`[campKeyIs('hostiles', 'Tab'), campKeyIs('hostiles', 'Backslash'), campKeyIs('hostiles', 'BracketRight'), campKeyCodes('near').join(), CAMP_KEYS.near.k, CAMP_KEYS.hostiles.k, CAMP_KEYS.frinext.k + CAMP_KEYS.friprev.k]`).join() === 'true,false,false,Backslash,\\,Tab,][');
  const w = J(`(() => { [0, 1, 2].forEach(i => campSpawn(C, 'raider', F.x + 300 + i * 300, F.y)); __tick(2); const P0 = campPanelNew(), list = campTgtList(C).map(u => u.id); C.tgt = ''; C.tgtAt = -1; const a = []; for (let i = 0; i < 3; i++) { campPanelKey(P0, C, 'Tab', 1000 + i * 200); a.push(C.tgt); } const before = C.tgt; campPanelKey(P0, C, 'BracketRight', 2000); const same = C.tgt === before, b = []; for (let i = 0; i < 2; i++) { campPanelKey(P0, C, 'Backslash', 3000 + i * 200); b.push(C.tgt); } return [list.length, a[0] === list[0], list.length < 2 || a[1] === list[1], same, b[0] === list[0] && b[1] === list[0]]; })()`);
  check('2 in the scene\'s own key code: Tab takes the nearest, then the next; ] changes no enemy pick; \\ is the nearest on every press', w[0] > 2 && w[1] && w[2] && w[3] && w[4], w.join());
  const rows = J(`CONTROLS.find(g => g.id === 'campaign').rows.filter(r => r.tk && /\\.fk\\./.test(r.tk)).map(r => r.k.join(' ') + '|' + r.t + '|' + uiText(r.tk))`);
  check('3 the H page and Settings have the friendlies\' row and Tab\'s in the places of the old ones and the nearest\'s after them, each under 44 letters', rows.length === 3 && rows[0].indexOf('[ ]|') === 0 && rows[1].indexOf('Tab|') === 0 && rows[2].indexOf('\\|') === 0 && rows.every(r => r.split('|')[1].length <= 43 && r.split('|')[2].length > 0 && r.split('|')[2].indexOf('scr.') < 0) && J(`CONTROLS.find(g => g.id === 'campaign').rows.some(r => /Next enemy|nearest threat/.test(r.t))`) === false, rows.join(' / '));
  check('4 the keys page: a row for [ ], one for Tab, one for the nearest, and no second row for the same key', J(`scrKeysModel().groups.find(g => g.id === 'fleet').rows.map(r => r.chips[0].k + ':' + r.t).filter(x => /^\\[|^\\\\|^Tab/.test(x))`).join('|') === '[ ]:Friendly: before, next|Tab:Enemy: next, Shift before|\\:Nearest threat');
}
{ const off = mk('?preview=1&frikeys=0'), bare = mk('?preview=1', false);
  check('5 ?frikeys=0: no key is ours, ] is the enemy pick and \\ the nearest threat again, and Tab does nothing', off.J(`[campFriKeysOn(C), K('BracketRight').used, K('Enter').used, campKeyIs('hostiles', 'BracketRight'), campKeyIs('near', 'Backslash'), !!CAMP_KEYS.frinext, campTabKeyOn(), campTabKey(C, false).used]`).join() === 'false,false,false,true,true,false,false,false');
  check('6 not installed: the table is as it was', bare.J(`[campKeyIs('hostiles', 'BracketRight'), CONTROLS.find(g => g.id === 'campaign').rows.some(r => r.tk && /fk/.test(r.tk))]`).join() === 'true,false');
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
