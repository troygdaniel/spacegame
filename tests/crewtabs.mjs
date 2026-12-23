// smoke: the crew tabs at the left edge (Troy, 17 Dec 2026; src/campcrewtabs.js): four tabs, Hale, Pim, Noor, Cruiser, slim at rest and full tiles when the mouse is near the left edge or a pilot is picked; a click on a pilot's tab sends the next W or E to him alone and then it is the whole wing again; Hale's tab is the whole wing; the cruiser's shows her ore and the reserve line; ?crewtabs=0 and the flag off: no tabs
// Run: node tests/crewtabs.mjs   (exit code 1 on a failed check)
// The real rules on the game page's mission 1.1 (a lane address: the fleet orders, and so W and E by the mouse, are on), as tests/wemouse.mjs.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.Ek = m => campWeKey(C, 'KeyE', m || null, 1);
    window.Wk = () => campWeKey(C, 'KeyW', null, 1);
    window.ord = u => { const o = u.order || {}; return [o.type || '', o.target || (o.at && (o.at.id || o.at.kind)) || ''].join(':'); };
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier;
    window.sq = id => campCrewTabsSquad(id); window.U = id => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq(id) && u.hp > 0);
    window.T = id => campCrewTabsModel(C).tiles.find(t => t.id === id);
    window.foe = (dx, dy) => { const u = campSpawn(C, "skiff", F.x + dx, F.y + dy); u.vmax = 0; u.accel = 0; return u; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const K = mk().J('CAMPCREWTABS');

console.log('A. the switch');
{ const { J } = mk();
  check('1 on in the table and on this page (where W and E order the wing)', J('[CAMP.flags.crewtabs, campCrewTabsOn(C), campWeOn(C)]').join() === 'true,true,true');
  const off = mk('?preview=1&crewtabs=0');
  check('1b Noor\'s tab is the purple of fighters4 (#7e48c8), not teal', K.colors.noor[0] === '#7e48c8');
  check('2 ?crewtabs=0: off; a click on a tab is not taken and picks nobody; W and E are as they were', off.J('[campCrewTabsOn(C), campCrewTabsClick(C, "pim").used, C.sel === CAMP_SELALL || !C.sel, campWeOn(C), Ek({ x: c.x, y: c.y }).ok]').join() === 'false,false,true,true,true', JSON.stringify(off.J('[campCrewTabsOn(C), campCrewTabsClick(C, "pim"), C.sel]')));
  const fl = mk('?preview=1', 'CAMP.flags.crewtabs = false;');
  check('3 the flag off: the same', fl.J('[campCrewTabsOn(C), campCrewTabsClick(C, "noor").used]').join() === 'false,false');
  const we = mk('?preview=1&wemouse=0');
  check('4 where W and E are the two picks (?wemouse=0) there are no tabs', we.J('campCrewTabsOn(C)') === false);
  const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  check('5 the view is a piece behind the same switch, draws nothing while it is off, and the drag and the E key ask it', /campJuicePart\(\{\s*id: 'crewtabs', flag: 'crewtabs'/.test(src('src/campcrewtabsdraw.js')) && /if \(!on\) \{ campCrewTabsHide\(s\); return; \}/.test(src('src/campcrewtabsdraw.js')) && /campCrewTabsOver\(s, x, y\)\) return false/.test(src('src/campdrag.js')) && /campCrewTabsEats\(this, c\)\) return;/.test(src('src/campaignscene.js')));
  check('6 the page loads the two scripts after the W and E rules, and the style', /campwemousedraw\.js"><\/script>\s*<script src="src\/campcrewtabs\.js"><\/script>\s*<script src="src\/campcrewtabsdraw\.js">/.test(src('index.html')) && /href="src\/campcrewtabs\.css"/.test(src('index.html')));
}

console.log('B. at rest and grown, by how far the mouse is from the left edge');
{ const { J } = mk();
  check('1 the sizes: a tab 224 wide (the name and the line of what the pilot is doing: Troy, 23 Dec 2026; it was 52), a tile 256 by 104 (it was 184), grown within 260 px', K.rest === 224 && K.open === 256 && K.h === 104 && K.near === 260 && K.near > K.rest && K.far > K.near);
  check('2 no pointer, or the mouse in the middle of the screen: at rest', J('[campCrewTabsGrown(false, null, false), campCrewTabsGrown(false, 640, false), campCrewTabsGrown(false, 261, false)]').join() === 'false,false,false');
  check('3 the mouse within 260 px of the edge (and on the edge itself): grown', J('[campCrewTabsGrown(false, 259, false), campCrewTabsGrown(false, 0, false), campCrewTabsGrown(false, 30, false)]').join() === 'true,true,true');
  check('4 once grown they stay grown until the mouse is 320 px away (no flicker at the line), then rest', J('[campCrewTabsGrown(true, 280, false), campCrewTabsGrown(true, 320, false), campCrewTabsGrown(true, 321, false), campCrewTabsGrown(false, 280, false)]').join() === 'true,true,false,false');
  check('5 while a pilot is picked they are grown wherever the mouse is', J('[campCrewTabsGrown(false, 900, true), campCrewTabsGrown(false, null, true)]').join() === 'true,true');
  const r = J('campCrewTabsGeo(false, 0, 720)'), o = J('campCrewTabsGeo(true, 0, 720)');
  check('6 four of them, top to bottom Hale, Pim, Noor, Cruiser, flush to the left edge, touching (no dead strip between)', r.tiles.map(t => t.id).join() === 'hale,pim,noor,cruiser' && r.tiles.every((t, i) => t.x === 0 && t.y === r.y + i * r.tile) && r.x === 0);
  check('7 at rest 224 wide, grown 256 wide: they grow SIDEWAYS only (the same top and height each)', r.w === 224 && o.w === 256 && r.tiles.every((t, i) => t.w === 224 && o.tiles[i].w === 256 && t.y === o.tiles[i].y && t.h === o.tiles[i].h && t.h === 104));
  check('8 they start under the Q strip (176 down, or lower when the strip is taller) and end clear of the foot of the screen (the selection panel at 638, the key row)', r.y === 176 && r.y + r.h <= 720 - K.foot && J('campCrewTabsGeo(false, 230, 720).y') === 230 && J('(() => { const g = campCrewTabsGeo(true, 230, 720); return g.y + g.h <= 720 - CAMPCREWTABS.foot && g.tile >= CAMPCREWTABS.minH; })()'), JSON.stringify(r));
  check('9 the radio box at the foot (600 wide at most, centred: it starts at 340) and the orders strip are clear of a grown tile', o.w < 340 && o.y > 60);
  check('10 the tab under a point: by its row; the edge itself (x 0, and a pointer stopped past it) is the tab; beside it, above and below are not', J('(() => { const g = campCrewTabsGeo(false, 0, 720), y = i => g.y + i * g.tile + 5; return [campCrewTabsHit(g, 0, y(0)), campCrewTabsHit(g, 223, y(1)), campCrewTabsHit(g, -3, y(2)), campCrewTabsHit(g, 20, y(3)), campCrewTabsHit(g, 225, y(1)), campCrewTabsHit(g, 20, g.y - 1), campCrewTabsHit(g, 20, g.y + g.h)]; })()').join('|') === 'hale|pim|noor|cruiser|||');
  check('11 a grown tile is hit across its whole width, a tab at rest is not hit out there', J('(() => { const a = campCrewTabsGeo(true, 0, 720), b = campCrewTabsGeo(false, 0, 720); return [campCrewTabsHit(a, 250, a.y + 110), campCrewTabsHit(b, 250, b.y + 110)]; })()').join('|') === 'pim|');
}

console.log('C. what the tabs show');
{ const { J, run } = mk();
  const M = J('campCrewTabsModel(C)');
  check('1 four tiles in order; the pilots by the name the game shows, the cruiser by hers', M.tiles.map(t => t.id).join() === 'hale,pim,noor,cruiser' && M.tiles.slice(0, 3).map(t => t.name).join() === J('["hale", "pim", "noor"].map(id => campSelLabel(CAMP_SELPILOT + sq(id)))').join() && M.tiles[3].name === 'Cruiser', M.tiles.map(t => t.name).join());
  check('2 the colours: Hale blue with gold, Pim orange with yellow, Noor deep purple #7e48c8', M.tiles[0].color === '#4f86bf' && M.tiles[0].color2 === '#ffd166' && M.tiles[1].color === '#e79a4d' && M.tiles[2].color === '#7e48c8');
  check('3 Hale is the fighter he flies (self); all three are out with a whole hull', J('T("hale").self') === true && J('F.squad === sq("hale")') && M.tiles.slice(0, 3).every(t => t.out && t.hull.frac === 1) && M.tiles[1].self === false);
  check('4 nobody picked: the line says the whole wing, Hale\'s tab is the lit one (WING), Pim and Noor are marked as in it, the tiles need not stay grown', M.goto.label === 'Orders go to:' && M.goto.name === 'whole wing' && M.goto.one === false && M.picked === '' && M.hold === false && M.tiles[0].sel && M.tiles[0].chip === 'WING' && M.tiles[1].wing && M.tiles[2].wing && !M.tiles[1].sel);
  check('5 hull and shield are the ship\'s own numbers', J('(() => { const u = U("pim"); u.hp = u.maxHp / 2; const t = T("pim"); return [t.hull.frac, t.hull.n === Math.round(u.hp), t.shield ? t.shield.frac === campFShieldFrac(u) : !campFShieldOn(C, u)]; })()').join() === '0.5,true,true');
  check('6 a hit just now: under fire (red); 2 s later it is over; a hull under 40 percent: hull low (amber)', J('(() => { const u = U("pim"); u.hp = u.maxHp; u.hurtAt = C.t; const a = T("pim"); u.hurtAt = C.t - 2000; const b = T("pim"); u.hp = u.maxHp * 0.3; const d = T("pim"); u.hp = u.maxHp; return [a.fire, a.tone, a.state, b.fire, b.tone, d.hurt, d.tone, d.state]; })()').join('|') === 'true|fire|under fire|false||true|hurt|hull low');
  check('7 a pilot who is lost: his tab is dim and says so, with no bars', J('(() => { const u = U("noor"), hp = u.hp; u.hp = 0; C.bay.fighters = 0; const t = T("noor"); u.hp = hp; return [t.out, t.state, t.hull, t.shield]; })()').join('|') === 'false|lost||');
  check('8 THE CRUISER: shield, hull, her ore as a number and the reserve line (100 unless the table sets CAMP.ore.reserve)', J('(() => { C.ore = 140; const t = T("cruiser"), r = campCrewTabsReserve(); return [t.kind, t.ore.n, t.ore.reserve === r, r === (CAMP.ore.reserve > 0 ? CAMP.ore.reserve : 100), t.ore.at > 0 && t.ore.at < 1, Math.abs(t.ore.frac - 140 / (r * CAMPCREWTABS.oreBar)) < 1e-9, t.ore.low, t.ore.line, t.shield.frac, t.hull.frac]; })()').join('|') === 'ship|140|true|true|true|true|false|reserve ' + J('campCrewTabsReserve()') + '|1|1', JSON.stringify(J('(() => { C.ore = 140; return T("cruiser"); })()')));
  check('9 the line stands where the reserve is on the bar: ore at the reserve fills the bar exactly to it; under it the tab says so in amber', J('(() => { const r = campCrewTabsReserve(); C.ore = r; const a = T("cruiser"); C.ore = r - 20; const b = T("cruiser"); return [Math.abs(a.ore.frac - a.ore.at) < 1e-9, a.ore.low, b.ore.low, b.tone, b.state, b.ore.line === "under reserve " + r]; })()').join('|') === 'true|false|true|hurt|ore low|true');
  check('10 a table that sets the reserve moves the line\'s number', J('(() => { const was = CAMP.ore.reserve; CAMP.ore.reserve = 250; const r = [campCrewTabsReserve(), T("cruiser").ore.reserve]; if (was === undefined) delete CAMP.ore.reserve; else CAMP.ore.reserve = was; return r; })()').join() === '250,250');
  check('11 a full bay does not overflow the bar', J('(() => { C.ore = CAMP.ore.cap; return T("cruiser").ore.frac; })()') === 1);
  // (18 Dec 2026, src/m1deploy.js: in Mission 1 her tab says her job; with that switch off it is Arjun's name, as before)
  check('11b the real CAMP.ore.reserve is read (not the 100 fallback), and a cruiser at the start ore (CAMP.ore.start, 300) is not "ore low"', J('(() => { C.ore = CAMP.ore.start; const t = T("cruiser"); CAMP.flags.m1deploy = false; const t0 = T("cruiser").state; CAMP.flags.m1deploy = true; return [campCrewTabsReserve() === CAMP.ore.reserve, CAMP.ore.start > CAMP.ore.reserve, t.ore.low, t.state, t.tone, t0]; })()').join('|') === 'true|true|false|guarding the freighter||Arjun', JSON.stringify(J('(() => { C.ore = CAMP.ore.start; return [CAMP.ore.start, CAMP.ore.reserve, T("cruiser").state]; })()')));
  check('12 the cruiser hit: under fire', J('(() => { C.shieldHitAt = C.t; return T("cruiser").tone; })()') === 'fire');
  run('C.shieldHitAt = -1e9; C.ore = 500;');
}

console.log('D. a click on a tab');
{ const { J } = mk();
  check('1 PIM\'S TAB: he is the one picked (the pick a click on his fighter makes), the line says his name, his tab is lit (ORDERS), the tiles stay grown', J('(() => { const r = campCrewTabsClick(C, "pim"), M = campCrewTabsModel(C), e = campRClickPilot(C); return [r.used, r.pick, e && e.squad === sq("pim"), campWeWho(C).one, M.picked, M.hold, M.goto.name === T("pim").name, M.goto.one, T("pim").sel, T("pim").chip, T("hale").sel, T("noor").wing]; })()').join('|') === 'true|pim|true|true|pim|true|true|true|true|ORDERS|false|false');
  check('2 THE NEXT E goes to him ALONE: Pim attacks, Noor\'s order is as it was', J('(() => { const h = foe(700, 0), P = U("pim"), N = U("noor"), was = JSON.stringify(N.order), r = Ek({ x: h.x, y: h.y }); return [r.ok, r.verb, ord(P) === "attack:" + h.id, JSON.stringify(N.order) === was]; })()').join() === 'true,attack,true,true');
  check('3 and the pick is over after that one order: the whole wing again (the line, Hale\'s tab, at rest)', J('(() => { const M = campCrewTabsModel(C); return [campRClickPilot(C), campWeWho(C).one, M.picked, M.hold, M.goto.name, M.goto.one, T("hale").sel]; })()').join('|') === '|false||false|whole wing|false|true');
  check('4 so the order after it is the whole wing\'s: both guard the cruiser', J('(() => { const r = Ek({ x: c.x, y: c.y }); return [r.ok, ord(U("pim")), ord(U("noor"))]; })()').join() === 'true,guard:carrier,guard:carrier');
  check('5 NOOR\'S TAB, then W: she alone forms on Hale, and it is the whole wing again', J('(() => { campCrewTabsClick(C, "noor"); const was = JSON.stringify(U("pim").order), r = Wk(); return [r.ok, r.verb, ord(U("noor")) === "guard:" + F.id, JSON.stringify(U("pim").order) === was, campCrewTabsModel(C).goto.name]; })()').join('|') === 'true|form|true|true|whole wing');
  check('6 THE PICKED TAB AGAIN: the whole wing', J('(() => { campCrewTabsClick(C, "pim"); const a = campCrewTabsModel(C).picked, r = campCrewTabsClick(C, "pim"); return [a, r.used, r.pick, campCrewTabsModel(C).picked, campWeWho(C).one]; })()').join('|') === 'pim|true|wing||false');
  check('7 HALE\'S TAB (Troy 20 Dec): selects him, as 7 does, whoever was picked (the line names him, the tabs open); his tab again: the whole wing, the tabs flush', J('(() => { campCrewTabsClick(C, "noor"); const r = campCrewTabsClick(C, "hale"), M = campCrewTabsModel(C), r2 = campCrewTabsClick(C, "hale"), M2 = campCrewTabsModel(C); return [r.used, r.pick, M.picked, M.goto.name === T("hale").name, M.hold, r2.pick, M2.goto.name, M2.hold]; })()').join('|') === 'true|hale||true|true|wing|whole wing|false');
  check('8 one tab after another: the last one is the pick (one at a time)', J('(() => { campCrewTabsClick(C, "pim"); campCrewTabsClick(C, "noor"); const M = campCrewTabsModel(C); campCrewTabsClick(C, "hale"); return [M.picked, T("pim").sel]; })()').join('|') === 'noor|false');
  check('9 Esc and a click on empty space let the pick go, as they do a click on the fighter (campWeUnpick)', J('(() => { campCrewTabsClick(C, "pim"); const u = campWeUnpick(C); return [u, campCrewTabsModel(C).picked]; })()').join('|') === 'true|');
  check('10 THE CRUISER\'S TAB: she is selected as a left click on her selects her (the same state as campRClickClick makes), her tab is lit and the line over the tabs names her; her tab again lets her go', J('(() => { C.clickord = null; campRClickClick(C, c.x + c.r * 0.9, c.y, 1, "left"); const want = JSON.stringify([C.clickord.sel, campRClickSel(C).who]); campRClickClear(C); const r = campCrewTabsClick(C, "cruiser"), got = JSON.stringify([C.clickord.sel, campRClickSel(C).who]), M = campCrewTabsModel(C), t = T("cruiser").sel, r2 = campCrewTabsClick(C, "cruiser"); return [campRClickOn(C), r.used, r.pick, got === want, t, M.goto.name, M.hold, T("hale").sel, r2.pick, C.clickord.sel, T("cruiser").sel]; })()').join('|') === 'true|true|cruiser|true|true|' + J('campOrderLineCruiser()') + '|true|true|wing||false', JSON.stringify(J('[campRClickOn(C), C.clickord]'))); // (hold: Troy 20 Dec, any selection opens the tabs) // (Troy 20 Dec: the line over the tabs names her while she is selected; it said whole wing)
  check('11 a pilot\'s tab lets the cruiser go, and the cruiser\'s tab lets the pilot go: one selection', J('(() => { campCrewTabsClick(C, "cruiser"); campCrewTabsClick(C, "pim"); const a = [C.clickord.sel, campCrewTabsModel(C).picked]; campCrewTabsClick(C, "cruiser"); const b = [C.clickord.sel, campCrewTabsModel(C).picked]; campRClickClear(C); return a.concat(b); })()').join('|') === '|pim|cruiser|');
  check('12 a pilot who is lost is not picked; a name that is no tab is not a click', J('(() => { const u = U("noor"), hp = u.hp; u.hp = 0; C.bay.fighters = 0; const r = campCrewTabsClick(C, "noor"); u.hp = hp; return [r.used, r.pick, campCrewTabsModel(C).picked, campCrewTabsClick(C, "arjun").used]; })()').join('|') === 'true|||false');
  check('13 no digit key is the tabs\': 1 to 4 are the Q orders\'', !/Digit|Numpad/.test(readFileSync(new URL('../src/campcrewtabs.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '') + readFileSync(new URL('../src/campcrewtabsdraw.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')));
}

console.log('E. the view: the elements, the click that is the tab\'s, E on the tabs');
{ const { g, J } = mk();
  g.run(`{ const mkEl = tag => { const e = { tag, children: [], parentNode: null, _cls: '', _text: '', innerHTML: '', style: { setProperty(k, v) { this[k] = v; } } };
      Object.defineProperty(e, 'className', { get() { return e._cls; }, set(v) { e._cls = v; } }); Object.defineProperty(e, 'textContent', { get() { return e._text; }, set(v) { e._text = v; } });
      e.appendChild = c => { c.parentNode = e; e.children.push(c); return c; }; e.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 30, bottom: 50 }); return e; };
    window.document = { createElement: mkEl, body: mkEl('body') };
    const ls = {}; window.PTR = { x: 640, y: 360, moveTime: 1, downTime: 0, leftButtonDown: () => true };
    window.S = { camp: C, mode: 'play', mp: null, pn: null, time: { now: 0 }, game: { canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }) } }, events: { once() {} },
      input: { activePointer: PTR, on(n, f) { ls[n] = f; }, off() {} }, pageHud: { root: mkEl('div'), qamb: { el: mkEl('div') } } };
    window.press = () => ls.pointerdown && ls.pointerdown(PTR);
    C.ore = 500; campJuiceReset(S); window.fr = () => { S.time.now += 200; campJuiceFrame(S, 16); }; fr(); }`);
  const cls = 'S.juice.crewtabs.view.el._cls';
  check('1 the tabs are made inside the page HUD\'s root (four tiles), at rest, with the line over them (the Q strip is as it was)', J('S.pageHud.root.children.length') === 1 && J('S.juice.crewtabs.view.el.children.filter(c => /crt-tile/.test(c._cls)).length') === 4 && J(cls) === 'ph-p crt-crew' && J('S.juice.crewtabs.view.goto.el.parentNode === S.juice.crewtabs.view.el') && J('S.pageHud.qamb.el.children.length') === 0 && J('S.juice.crewtabs.view.goto.name._text') === 'whole wing' && J('S.crewTabsGeo.w') === 224);
  check('2 a tile says its name, its bars and its numbers; the cruiser\'s has the ore and the reserve line a third of the way along', J('(() => { const V = S.juice.crewtabs.view.tiles; return [V.pim.name._text === T("pim").name, V.pim.hull.fill.style.width, V.cruiser.ore.n._text === String(T("cruiser").ore.n), V.cruiser.res.style.left, V.cruiser.resl._text, V.hale.edge.style.background === T("hale").color]; })()').join('|') === 'true|100%|true|33.3%|reserve ' + J('campCrewTabsReserve()') + '|true', JSON.stringify(J('(() => { const V = S.juice.crewtabs.view.tiles; return [V.pim.hull.fill.style.width, V.cruiser.res.style.left, V.cruiser.resl._text]; })()')));
  check('3 the mouse near the left edge: grown (256 wide for the click too); away again: at rest', J(`(() => { PTR.x = 100; PTR.y = 300; fr(); const a = [${cls}, S.crewTabsGeo.w]; PTR.x = 640; fr(); return a.concat([${cls}, S.crewTabsGeo.w]); })()`).join('|') === 'ph-p crt-crew crt-open|256|ph-p crt-crew|224');
  check('4 a point on a tab starts no drag and no ship click; a point beside it does', J('(() => { const g = S.crewTabsGeo; return [campDragCanStart(S, 20, g.y + 10), campDragCanStart(S, 300, g.y + 10), campCrewTabsOver(S, 20, g.y + 10)]; })()').join() === 'false,true,true');
  check('5 a left press on Pim\'s tab picks him, and the tiles grow and stay grown though the mouse goes away', J(`(() => { const g = S.crewTabsGeo; PTR.x = 20; PTR.y = g.y + g.tile + 10; press(); fr(); const a = [campCrewTabsModel(C).picked, S.juice.crewtabs.view.tiles.pim.el._cls.indexOf(" sel") > 0, S.juice.crewtabs.view.goto.el._cls]; PTR.x = 900; fr(); return a.concat([${cls}]); })()`).join('|') === 'pim|true|crt-goto one|ph-p crt-crew crt-open');
  check('6 E with the mouse on the tabs gives no order (the key is eaten); W is not; with the mouse off them E is the order\'s', J('(() => { const g = S.crewTabsGeo; PTR.x = 20; PTR.y = g.y + 10; const a = [campCrewTabsEats(S, "KeyE"), campCrewTabsEats(S, "KeyW")]; PTR.x = 640; return a.concat([campCrewTabsEats(S, "KeyE")]); })()').join() === 'true,false,false');
  check('7 a right press on a tab does nothing', J('(() => { campCrewTabsClick(C, "hale"); const g = S.crewTabsGeo; PTR.x = 20; PTR.y = g.y + g.tile + 10; PTR.leftButtonDown = () => false; press(); PTR.leftButtonDown = () => true; return campCrewTabsModel(C).picked; })()') === '');
  check('8 the map up, a list open, or the switch off: the tabs are hidden and take no click', J(`(() => { PTR.x = 640; S.mp = {}; fr(); const a = [S.juice.crewtabs.view.el.style.display, S.crewTabsGeo]; S.mp = null; fr(); const b = S.juice.crewtabs.view.el.style.display; CAMP.flags.crewtabs = false; fr(); const d = [S.juice.crewtabs.view.el.style.display, S.crewTabsGeo, campDragCanStart(S, 20, 200)]; CAMP.flags.crewtabs = true; return a.concat([b], d); })()`).join('|') === 'none|||none||true');
  check('9 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'crewtabs').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
