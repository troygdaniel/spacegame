// ---------- WATCH A DOGFIGHT (card orch-ace-flight; Troy, 16 Dec 2026): the Flight Lab with a fight already on and nobody at the stick ----------
// ?lab=1&watch=1 opens the Flight Lab (src/camplab.js) with Hale, Noor and Pim against six hostile fighters. Nothing has to be touched: the two pilots are told to attack, and Hale is given the click order on the nearest hostile again and again
// (src/campclickord.js), so the whole wing flies itself. When the six are down the wing is mended and six more come in from another side. ?watch=raider, skiff, cutter or drone names the kind; ?watch=3 (1 to 12) how many.
// The stick is his as always: any flight key takes Hale, and from then on this file gives Hale no more orders (a click on a hostile still does). Lab only: nothing here runs without the address. It gives orders and spawns as the lab's own keys do; it never steers a ship.
//   campAceWatchAddr(search)   PURE: { n, kind } when the address asks for it with the lab, else null        campAceWatchTick(C)   once a tick in the lab
const CAMPACEWATCH = { n: 6, kinds: ['raider', 'skiff'], first: 500, gap: 2500, dist: 620, spread: 130, away: 1500, keys: ['turn', 'thrust', 'brake', 'boost', 'fire', 'strafe', 'reverse', 'zv'] };
function campAceWatchAddr(search) {
  try {
    const s = typeof search === 'string' ? search : (typeof location === 'object' && location && typeof location.search === 'string' ? location.search : ''), m = /[?&]watch=([^&#]*)/i.exec(s); if (!m || !campLabAddr(s)) return null;
    const v = decodeURIComponent(m[1]).trim().toLowerCase(); if (/^(0|off|no|false)$/.test(v)) return null;
    return { n: /^\d+$/.test(v) && +v > 1 ? Math.min(12, +v) : CAMPACEWATCH.n, kind: ['raider', 'skiff', 'cutter', 'drone'].indexOf(v) >= 0 ? v : '' };
  } catch (e) { return null; }
}
function campAceWatchTick(C) {
  if (!C || !C.lab || C.result) return; const K = CAMPACEWATCH;
  if (C.lab.watch === undefined) { const q = campAceWatchAddr(); C.lab.watch = q ? { n: q.n, kind: q.kind, at: C.t + K.first, wave: 0, hand: false } : null; }
  const W = C.lab.watch; if (!W) return;
  const f = C.cockpit && C.by[C.cockpit.id], inp = C.cockpit && C.cockpit.input; if (inp && K.keys.some(k => !!inp[k]) && !(C.clickord && C.clickord.hale)) W.hand = true; // he has the stick: it stays his
  const foes = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.running);
  if (!foes.length && W.at === 0) { W.at = C.t + K.gap; campLabHeal(C); }
  if (!W.wave && f && !W.out) { W.out = true; C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter' && !u.docked) { u.x += Math.cos(f.rot || 0) * K.away; u.y += Math.sin(f.rot || 0) * K.away; } }); } // the first fight is out of the cruiser's guns' reach: the three do it alone
  if (W.at > 0 && C.t >= W.at && f) { // six more, in a loose line, noses to the wing, each wave from another side
    const a0 = (f.rot || 0) + (W.wave % 2 ? -1 : 1) * 0.35 * W.wave, x = f.x + Math.cos(a0) * K.dist, y = f.y + Math.sin(a0) * K.dist; W.at = 0; W.wave++;
    for (let i = 0; i < W.n; i++) { const o = (i - (W.n - 1) / 2) * K.spread, u = campSpawn(C, W.kind || K.kinds[i % K.kinds.length], x - Math.sin(a0) * o + Math.cos(a0) * Math.abs(o) * 0.4, y + Math.cos(a0) * o + Math.sin(a0) * Math.abs(o) * 0.4); if (!u) continue; u.lab = true; u.goal = 'carrier'; u.rot = a0 + Math.PI; u.vx = Math.cos(u.rot) * 120; u.vy = Math.sin(u.rot) * 120; foes.push(u); }
  }
  if (!foes.length) return;
  C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== f && !u.repair && (!u.order || u.order.type === 'guard')) u.order = { type: 'attack', target: '' }; }); // Noor and Pim: attack what comes
  // (on auto he finds the next one himself, src/campclickord.js: an order only when he has turned for home with hostiles still about)
  if (!f || f.hp <= 0 || W.hand || (C.clickord && C.clickord.hale && !C.clickord.hale.homing) || typeof campClickOrdGive !== 'function') return;
  const t = campNearest(foes, f); if (t) campClickOrdGive(C, 'hale', { kind: 'hostile', id: t.id, unit: t, x: t.x, y: t.y, name: campClickOrdUnitName(t) });
}
