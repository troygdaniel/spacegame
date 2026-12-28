// ---------- The ready room and its screens in the new look, the pure half: what the next-mission card, the refit, the rank and the mission pick show for a state (piece c of the new screens; card space-game-screens-c-hub) ----------
// The mock is docs/screens-mock.html (direction A for the ready room): page panels over the dimmed hangar, a few words, one number a row, the keys as chips read from the key table. This file says WHAT is shown, as the small
// tree of nodes of src/scrcards.js (scrNode builders; src/scrcardsdraw.js scrView draws it); src/scrhubdraw.js mounts it over the ready room scene (src/camphubscene.js) while the switch is on (scrOn(): CAMP.flags.screens).
// It reads the pure hub (src/camphub.js: campHubBoard, campHubBrief, campHubRefit, campHubRank ...) and changes nothing in it: the keys, the rows, the prices and the saves are the hub's own, as they were.
//   scrReadyModel(P, H, o)    the next-mission card: the station and level, Esc Title; the mission with its goal line and the L Briefing chip; the three rows with their one number; the pilots as rings
//   scrHubRefitModel(P, H, o) the refit: credits and ore pills, the fighter row with the wing as a meter, the tech fitted, Enter Buy, Backspace Undo, Left Back
//   scrHubRankModel(P)        the rank: a ring, the name, the points to the next, the six ranks as tiles with the ships each adds
//   scrHubPickModel(P, H, o)  the mission pick: nine tiles in rows of a level (lit, Next, dim, dashed when skipped), the bar with the chosen mission's goal line, its bonus count, +250 each and par
//   scrHubModel(P, H, o)      the one for what is open (H.open: '' the ready room, 'board', 'refit', 'rank')
const scrMissionNo = (level, i) => campMissionNoAll(level, i); // the place of a mission in the whole campaign (1.1 is 1, 2.1 is 4: src/camphub.js)
const scrPilotNames = () => (typeof CAMP === 'object' && Array.isArray(CAMP.pilots) ? CAMP.pilots : []).map(p => (typeof chatxNameOf === 'function' && chatxNameOf(p.squad)) || p.name); // the shown names: the characters' under ?chatter=1 (src/campxchat.js)
function scrWingCap() { // the biggest wing there can be: the bay, the second bay, what the refit adds, the top rank's ships (the wing meter's full scale)
  const top = (CAMP.ranks || []).reduce((a, r) => Math.max(a, r.fighters | 0), 0);
  return CAMP.pilotStrength + ((CAMP.tech && CAMP.tech.bay2 && CAMP.tech.bay2.fighters) | 0) + (CAMP.refit.most | 0) + top;
}
const scrHubRowIds = H => (H && H.rows && H.rows.length ? H.rows : typeof campHubDefRows === 'function' ? campHubDefRows() : CAMP_HUB.rows);
const scrHubDigit = (H, id) => 'd' + (scrHubRowIds(H).indexOf(id) + 1); // a row's digit chip: its place (the keys of the hub: 1 to 4 pick the row)
const scrHubMsg = o => (o && o.msg && o.msg.text ? scrTextN('sm', o.msg.text, o.msg.ok ? 'ok' : 'amber') : null);

// ---- the ready room ----
const scrHubGhost = (c, ghost) => c && ghost ? Object.assign(c, { ghost: true }) : c; // a chip drawn but not seen (visibility hidden): the unlit chips of the ready room keep the room of the lit one's Enter chip, so the row does not move as the cursor does (card space-game-screens-hub-polish-2)
function scrReadyModel(P, H, o) { // o: { chat: the exchange's lines (scrChatN), station: the dock's name, msg: { text, ok }, oldNote: tell an older save once }
  o = o || {}; const t = campHubTarget(P, H), b = campHubBrief(P, t.level, t.i), nx = campHubNext(P), id = scrHubRowIds(H)[H.row] || '', all = campHubAll(), no = scrMissionNo(t.level, t.i);
  const tag = uiText(t.skipped ? 'scr.hub.skippedmission' : t.replay && !t.offer ? 'scr.hub.replay' : 'scr.hub.next', { n: no, all }), rk = campHubRank(P); /* (t.offer: the room's own offer is NEXT: src/camphub.js campHubOffer) */
  const credits = Math.max(0, Math.floor(P.credits || 0)), first = campHubFlown(P) === 0; // first: the first visit, nothing flown yet (card space-game-b13-a5-a7-a8-trim, BRIEF 13 A7; Troy, 27 Nov 2026: yes): "0 of 9" and "0 credits" say nothing yet, and the pilots are on the briefing, so the room shows neither and no pilots strip
  const note = { board: first ? '' : uiText('scr.hub.notemissions', { done: campHubFlown(P), all }), refit: first && !credits ? '' : uiText('scr.hub.notecredits', { credits }), rank: rk.ranked ? rk.name : uiText('scr.hub.points', { n: rk.points }) };
  const items = ['board', 'refit', 'rank'].filter(k => scrHubRowIds(H).indexOf(k) >= 0).map(k => scrTileN([scrRowN([scrChipN(scrHubDigit(H, k)), scrTextN('t3', uiText('scr.hub.' + { board: 'missions', refit: 'refit', rank: 'rank' }[k])), note[k] ? scrTextN('sm', note[k]) : null, scrHubGhost(scrChipN('pick'), id !== k)])], { flat: true, fit: true, on: id === k, click: 'row:' + scrHubRowIds(H).indexOf(k) })); // fit: a chip is as wide as its words and never shrinks to run them over its border; the picked one carries its key (Enter) inside it, where it reads as what it opens (card space-game-screens-hub-polish: a lone Enter OPEN chip after Rank read as a fourth button)
  const lines = [scrGoalLine(t.level, t.i)];
  const sfEnd = typeof storyfixReady === 'function' ? storyfixReady(P, t) : null;   // THE STORY FIXES (src/storyfix.js fix 11): the story so far is flown and the card is on an older mission: it says so
  if (sfEnd) lines[0] = sfEnd.line;
  const bar = scrCardN('ready.bar', { bare: true, at: { left: '1.4em', right: '1.4em', top: '1.2em' }, gap: 0 }, [scrRowN([scrRowN([scrTextN('lab', o.station || ''), scrTextN('dim', '·'), scrTextN('lab', uiText('scr.hub.level', { n: nx.level, name: CAMP.levels[nx.level].name }))]), scrKeyWordN('close', uiText('scr.card.title'))], { just: 'sp', full: true })]);
  const brief = id === 'launch' ? scrKeyWordN('pick', uiText('scr.hub.briefing')) : scrKeyWordN('launch', uiText('scr.hub.briefing')); // lit on the card: Enter opens its briefing (BRIEF 13 A1), so the one chip is Enter; with the light on a row below, L still does it
  const head = scrColN([scrTextN('lab', sfEnd ? sfEnd.tag : tag, 'gold'), scrTextN(o.room ? 't2' : 't1', b ? b.title : ''), lines[0] ? scrTextN('sm', lines[0]) : null], { gap: o.room ? 0.1 : 0.2 });
  const card = o.room // the walk-in's room is a picture with depth (src/walkinroomdraw.js): the card is a slim strip under the bar, over the ceiling, on one line (the mission, its Enter, then the three rows), so the window, the door, the board and the pilots are clear (ORCH for Troy, 1 Dec 2026)
    ? scrCardN('ready', { at: { left: '1.4em', right: '1.4em', top: '2.9em' }, gap: 0.5 }, [scrRowN([head, scrRowN([brief, scrRowN(items, { gap: 0.4 })], { gap: 1.2 })], { just: 'sp', full: true, wrap: true, gap: 1 })])
    : scrCardN('ready', { w: 40, top: 20, gap: 1 }, [scrRowN([head, scrColN([brief], { gap: 0.3, ctr: true })], { just: 'sp' }), scrRuleN(), scrRowN(items, { gap: 0.6, wrap: true })]);
  card.kids.push(...[
    scrChatN(o.chat), // the wing's exchange on arriving, for what happened last (src/campxchathooks.js chatxhReady, behind ?chatter=1)
    o.oldNote ? scrTextN('sm', uiText('scr.hub.oldsave'), 'amber') : null, scrHubMsg(o)].filter(Boolean));
  const pilots = scrCardN('ready.pilots', { row: true, at: { left: '50%', bottom: '8%', transform: 'translateX(-50%)' }, gap: 1 }, scrPilotNames().map((n, i) => scrRingN(1, 'good', i + 1)).concat([scrColN([scrTextN('lab', uiText('scr.hub.pilots')), scrTextN('sm', scrPilotNames().join(', '))], { gap: 0.15 })]));
  return scrScreenN('ready', [bar, card, first || o.room ? null : pilots]); // o.room: the walk-in's room (src/walkinroomdraw.js) has the pilots standing in the hall, with their names
}

// ---- the refit ----
function scrHubRefitModel(P, H, o) {
  o = o || {}; const r = campHubRefit(P), it = r.items[0], B = CAMP.refit, wing = r.wing.fighters, bought = r.extra.fighters, full = bought >= B.most, funds = typeof campWealth === 'function' ? campWealth(P) : r.ore + r.credits;
  const status = it.ok ? uiText('scr.hub.can') : full ? uiText('scr.hub.most') : uiText('scr.hub.need', { n: Math.max(0, it.cost - funds) });
  const techs = r.techs.map(t => scrTileN([scrTextN('t3', t.name)].concat(scrTechNodes(t.id, P)), { flat: true, grow: 1 })), chips = scrRowN([].concat(it.ok ? [scrKeyWordN('pick', uiText('scr.hub.buy'))] : [], bought > 0 ? [scrKeyWordN('giveback', uiText('scr.hub.undo'))] : [], [scrKeyWordN('close', uiText('scr.hub.back'))])); // A6 (card space-game-b13-a4-a6-grid-refit; Troy, 27 Nov 2026, BRIEF 13): a cap is offered only for what the key can do now: Buy when a fighter can be bought, Undo when one was, Back always; with nothing to spend only Esc Back is there
  return scrScreenN('refit', [scrCardN('refit', { w: 34, top: 22, gap: 1 }, [
    scrRowN([scrTextN('t2', uiText('scr.hub.refit')), scrRowN([scrPillN(uiText('scr.card.credits'), null, { lead: scrNum(r.credits), leadTone: 'gold' }), scrPillN(uiText('scr.card.ore'), null, { lead: scrNum(r.ore), leadTone: 'gold' }), bought > 0 ? scrPillN(uiText('scr.card.bought', { n: bought }), null) : null])], { just: 'sp' }),
    scrTileN([scrRowN([scrColN([scrTextN('t3', uiText('scr.hub.fighter')), scrRowN([scrTextN('lab', uiText('scr.hub.wing', { n: wing })), scrMeterN(Math.min(1, wing / Math.max(1, scrWingCap())), 'blue'), scrTextN('lab', full ? wing : wing + 1)], { width: 16 })], { gap: 0.3 }), scrRowN([scrTextN('t3', it.cost, 'gold'), scrTextN('sm', status)])], { just: 'sp' })], { on: true }),
    scrHubMsg(!it.ok && o.msg && o.msg.key === 'camp.hub.noore' ? {} : o)].concat(techs.length ? [scrRowN(techs, { gap: 0.6 }), scrRowN([chips], { just: 'end' })] : [scrRowN([scrTextN('sm', uiText('scr.hub.notech'), 'dim'), chips], { just: 'sp' })]))]);
}

// ---- the rank ----
function scrHubRankModel(P) {
  const r = campHubRank(P), k = typeof campRank === 'function' ? campRank(P) : { at: 0 };
  const frac = r.next == null ? 1 : Math.max(0, Math.min(1, (r.points - k.at) / Math.max(1, r.next - k.at)));
  const head = r.ranked ? scrRowN([scrRingN(frac, 'gold', r.n, '4.6em'), scrColN([scrTextN('lab', uiText(typeof haleWord === 'function' ? haleWord('scr.hub.rankof') : 'scr.hub.rankof', { n: r.n, of: r.of }), 'gold'), scrTextN('t1', r.name), scrTextN('sm', r.next != null ? uiText('scr.hub.togo', { n: scrNum(Math.max(0, r.next - r.points)), name: r.nextName }) : uiText(typeof haleWord === 'function' ? haleWord('scr.hub.top') : 'scr.hub.top'))], { gap: 0.2 })], { gap: 1.2 }) : scrTextN('t2', uiText('scr.hub.points', { n: scrNum(r.points) }));
  return scrScreenN('rank', [scrCardN('rank', { w: 44, top: 20, gap: 1.1 }, [head,
    r.ladder.length ? scrRowN(r.ladder.map(l => scrTileN([scrTextN('sm', l.name), scrTextN('t3', uiText('scr.hub.plus', { n: l.fighters }))], { on: l.here, ctr: true, grow: 1 })), { gap: 0.5 }) : null,
    scrRowN([scrTextN('sm', uiText('scr.hub.wingnote'), 'dim'), scrKeyWordN('close', uiText('scr.hub.back'))], { just: 'sp' })])]);
}

// ---- the mission pick ----
function scrHubPickModel(P, H, o) { // o: { msg }
  o = o || {}; const sel = campHubSelectable(P), cur = H.lit === false ? null : sel[Math.max(0, Math.min(sel.length - 1, H.cur | 0))] || null, pk = H.pick, board = campHubBoard(P);
  const up = campHubOffer(P, H); // ONE NEXT (src/camphub.js campHubOffer): the room's own offer carries the word NEXT; the first one never flown, when that is another, says so
  const levels = campHubLevels().map(level => {
    const L = board.filter(r => !r.head && r.level === level);
    return scrRowN([Object.assign(scrTextN('lab', uiText('scr.hub.levelrow', { n: level, name: CAMP.levels[level].name })), { w: 11 })].concat(L.map(r => {
      const at = sel.findIndex(s => s.level === r.level && s.i === r.i), isCur = !!cur && cur.level === r.level && cur.i === r.i, isUp = !!up && up.level === r.level && up.i === r.i, isPick = !isUp && !!pk && pk.level === r.level && pk.i === r.i;
      const tag = r.state === 'next' ? (up ? scrTextN('lab', uiText('scr.hub.notflown'), 'dim') : scrTextN('lab', uiText('scr.hub.nexttag'), 'gold')) : r.state === 'passed' ? scrTextN('lab', uiText('scr.hub.skipped'), 'dim') : r.state === 'done' ? scrTextN('lab', scrNum(r.score), 'gold') : null;
      return scrTileN([scrRowN([scrTextN('t3', r.title), scrRowN([isUp ? scrTextN('lab', uiText('scr.hub.nexttag'), 'gold') : isPick ? scrTextN('lab', uiText('scr.hub.replaytag'), 'ok') : null, tag], { gap: 0.5 })], { just: 'sp' }), scrTextN('lab', uiText('camp.hub.kind.' + r.kind))], { on: isCur, dim: r.state === 'later', dash: r.state === 'passed', click: at >= 0 ? at : undefined, grow: 1 });
    })), { gap: 0.7 });
  });
  const b = cur ? campHubBrief(P, cur.level, cur.i) : null, n = b ? b.bonus.length : 0, pts = typeof CAMP === 'object' ? CAMP.score.bonus : 250;
  const count = !b ? null : cur.state === 'done' ? scrTextN('lab', uiText(n === 1 ? 'scr.hub.bonusesdone.one' : 'scr.hub.bonusesdone', { got: (cur.bonus | 0), n })) : scrTextN('lab', uiText(n === 1 ? 'scr.hub.bonuses.one' : 'scr.hub.bonuses', { n }));
  const top = scrCardN('pick.top', { bare: true, at: { left: '6%', right: '6%', top: '5%' }, gap: 0 }, [scrRowN([scrTextN('t2', uiText('scr.hub.missions')), scrRowN([scrChipN('up'), scrChipN('down'), scrChipN('left'), scrChipN('right'), scrTextN('lab', uiText('scr.hub.choose')), scrKeyWordN('pick', uiText('scr.hub.briefing')), scrKeyWordN('close', uiText('scr.hub.back'))])], { just: 'sp', full: true })]);
  const grid = scrCardN('pick.grid', { deep: true, at: { left: '6%', right: '6%', top: '15%' }, gap: 0.9 }, levels); // a panel of its own, dark: the nine tiles are words over the busy hangar otherwise (card space-game-screens-hub-polish)
  const bar = scrCardN('pick.bar', { row: true, at: { left: '6%', right: '6%', bottom: '6%' }, gap: 1 }, [scrRowN([scrColN([cur && scrGoalLine(cur.level, cur.i) ? scrTextN('sm', scrGoalLine(cur.level, cur.i)) : null, scrHubMsg(o)], { gap: 0.25 }), /* no title here: the lit box above says it (card space-game-b13-a5-a7-a8-trim, BRIEF 13 A8; Troy, 27 Nov 2026: yes) */ scrRowN([count, scrPillN(uiText('scr.hub.each', { pts }), null), b && b.par > 0 ? scrTextN('lab', uiText('scr.hub.par', { time: scrClock(b.par) })) : null /* no tile lit (or a mission with no par): nothing, not "Par 0:00" */])], { just: 'sp', full: true })]);
  return scrScreenN('pick', [top, grid, bar]);
}

function scrHubModel(P, H, o) {
  const open = H && H.open && !(o && o.dock) ? H.open : '';
  return open === 'board' ? scrHubPickModel(P, H, o) : open === 'refit' ? scrHubRefitModel(P, H, o) : open === 'rank' ? scrHubRankModel(P) : scrReadyModel(P, H, o);
}
