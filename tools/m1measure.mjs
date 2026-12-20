// Mission 1 measured: how long its two fights and the mission last, how many hostiles there are, and how often each of the three bot players of tools/m1deploy-bot.mjs wins, on the page's configuration (night change 13, 19 Dec 2026).
// Run: node tools/m1measure.mjs [seeds=12] [who=good,middling,careless] [-v] ["tune=<js run before the battle is made>"]   (about 20 s a seed and player)
// Each line: wins, the mission's seconds (wins only), the ambush (from its first ship to the quiet before the hail), the mercenaries (from the charge to the last of them or the cost), hostiles made, the most alive at once, the transport's lowest hull, runners caught.
const n = parseInt(process.argv[2], 10) || 12, whos = (process.argv[3] || 'good,middling,careless').split(','), v = process.argv.includes('-v'), tune = process.argv.find(a => a.startsWith('tune=')) || '';
const { m1deployPlay } = await import('./m1deploy-bot.mjs');
const PRE = `X = { amb0: null, amb1: null, fight0: null, fight1: null, cost: null, kills: {}, grp: {}, foesMax: 0, spawned: 0, seen: {}, down: [] };`;
const EACH = `{ const D = C.m1.dep || {}, t = Math.round(C.t / 100) / 10;
  C.ships.forEach(u => { if (u.team === 'alien' && !X.seen[u.id]) { X.seen[u.id] = 1; X.spawned++; } });
  C.events.forEach(e => { if (e.type === 'boom' && e.team === 'alien') { const k = C.by[e.by], who = !e.by ? 'none' : !k ? 'gone' : k.kind === 'carrier' ? 'cruiser' : C.cockpit && k.id === C.cockpit.id ? 'hale' : k.kind === 'fighter' ? 'wing' : k.kind; X.kills[who] = (X.kills[who] | 0) + 1; } if (e.type === 'm1group') X.down.push(e.fight + e.n + '@' + t); });
  if (D.raidAt != null && X.amb0 == null) X.amb0 = t; if (X.amb0 != null && X.amb1 == null && C.m1.hail !== 'wait') X.amb1 = t;
  if (C.m1.hail === 'fight' && X.fight0 == null) X.fight0 = t;
  if (X.fight0 != null && X.fight1 == null && (C.m1.act || !C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact))) X.fight1 = t;
  if (C.m1.act && X.cost == null) X.cost = t;
  if (typeof m1groupsList === 'function') m1groupsList(C).forEach(g => { const k = g.fight + g.n, r = X.grp[k] || (X.grp[k] = { n: g.ids.length, came: null, down: null }); if (g.came != null && r.came == null) r.came = t; if (!g.alive && r.down == null) r.down = t; });
  X.foesMax = Math.max(X.foesMax, C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !(u.m1hold && u.m1hold.kind === 'grp')).length); }`;
for (const who of whos) {
  const rows = [];
  for (let s = 1; s <= n; s++) { const r = m1deployPlay(s, who, { page: true, pre: PRE, each: EACH, tune: tune.slice(5) }); rows.push(r); if (v) console.log(JSON.stringify({ s, res: r.result, t: r.t, fr: r.frMin, me: r.me, st: r.st, x: Object.assign({}, r.x, { seen: undefined }) })); }
  const avg = f => { const a = rows.map(f).filter(x => x != null && !Number.isNaN(x)); return a.length ? Math.round(a.reduce((p, q) => p + q, 0) / a.length) : '-'; };
  console.log(`${who}: won ${rows.filter(r => r.result === 'won').length}/${n}  mission ${avg(r => r.result === 'won' ? r.t : null)}s(wins)  ambush ${avg(r => r.x.amb1 != null ? r.x.amb1 - r.x.amb0 : null)}s  mercs ${avg(r => r.x.fight1 != null ? r.x.fight1 - r.x.fight0 : null)}s  hostiles ${avg(r => r.x.spawned)}  most at once ${avg(r => r.x.foesMax)}  transport low ${avg(r => r.frMin)}  runner caught ${rows.filter(r => r.st.run === 'caught').length}  ends ${rows.map(r => r.result[0] + r.t).join(' ')}`);
}
