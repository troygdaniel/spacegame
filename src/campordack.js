// ---------- ORDER CONFIRMATIONS: the pilot says what he is doing, and a thin line shows who guards or chases whom (Troy, 19 Dec 2026) ----------
// Troy: "Order confirmations: the pilot says it ('Guarding the miner') and a thin line shows who guards or chases whom."
// An order of the number keys (src/campnumkeys.js), of Enter on a friendly (src/campfrikeys.js) or of a right click with a pilot picked (src/camprclick.js) is answered two ways:
//   THE WORDS   the pilot who took it says a short line of his own on the fight radio (src/campfightradio.js: the strip at the top centre, and his voice once the lines are recorded): what he guards
//               ("Guarding the miner."), that he attacks, or that he is on his way. With two pilots ordered the first says it. The wing's plain "Copy that." (src/campchatter.js) is not said over
//               it: campOrdAckMutes tells the scene. Hale is the player and the cruiser has her own voice: neither speaks here.
//   THE LINE    from each ship that took the order to the ship it guards or attacks, or the place it goes to: one thin line, the order's colour (guard green, attack the hostiles' pink, go white), for
//               CAMPORDACK.ms, fading at the end. It follows both ships. Hale's and the cruiser's own orders get it too.
// The words are in content/text/ordack.md (camp.fr.<pilot>.ack<what>.<n>, two to five words, no digit, no placeholder, as every call of that radio).
// The sim is not touched: its events are read (numord, clickord), a call is queued on the radio's own queue, and the picture is a piece of src/campjuice.js. No random number is drawn.
// Switch: CAMP.flags.ordack (ON; set here), ?ordack=0 in the address: no words and no line, and "Copy that." as before. The line alone also goes with ?juice=0.
//   campOrdAckOn()              the switch
//   campOrdAckCall(C, e)        PURE: what an order's event means: { ids (the ships that took it), verb ('guard' | 'attack' | 'go'), target (a ship's id or ''), x, y, call ('ackminer' ...) } or null
//   campOrdAckHear(R, C, e)     the radio's hook (src/campxchat.js): queues the pilot's line
//   campOrdAckMutes(C)          true for a moment after a line was queued: the wing's "Copy that." is left out
//   campOrdAckAlpha(age)        PURE: how strong the line is at an age in ms (0: gone)
const CAMPORDACK = {
  ms: 3600, fade: 900, w: 1.5, gapA: 10, gapB: 14,            // the line's life and the fade at its end; its width; how far off each ship's edge it starts and stops (screen px)
  colors: { guard: 0x7fe3a1, attack: 0xff6fa8, go: 0xdfe9f2 },   // (attack: the hostile marks' pink, read from the ship look's own table when it is there; red is retired: tests/shiplookpink.mjs)
  alpha: 0.7, cap: 8,
  delay: 260, wait: 2600, mute: 1500, prio: 10,               // ms after the key the pilot answers; how long the line may wait for a clear radio; how long "Copy that." is held back; its weight on the radio (as a kill's: it is what he asked for)
  calls: ['ackminer', 'acktransport', 'ackcruiser', 'ackhale', 'ackfriend', 'ackattack', 'ackgo']
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.ordack === undefined) CAMP.flags.ordack = true;
if (typeof CAMPFR === 'object' && CAMPFR && CAMPFR.prio) CAMPORDACK.calls.forEach(c => { if (CAMPFR.prio[c] === undefined) CAMPFR.prio[c] = CAMPORDACK.prio; });
function campOrdAckAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]ordack=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campOrdAckOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.ordack && !campOrdAckAddrOff();
function campOrdAckCall(C, e) {
  if (!C || !e) return null; let ids = null, verb = '', target = '';
  if (e.type === 'numord') { ids = (e.ids || []).slice(); verb = e.verb; target = e.target || ''; }
  else if (e.type === 'clickord' && e.stage === 'give') { const f = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null; ids = e.who === 'pilot' ? [e.id] : e.who === 'cruiser' ? [C.carrier.id] : f ? [f.id] : []; verb = e.verb; target = e.target || ''; }
  else return null;
  ids = ids.filter(id => C.by && C.by[id] && C.by[id].hp > 0); if (!ids.length) return null;
  verb = verb === 'attack' ? 'attack' : verb === 'guard' || verb === 'escort' ? 'guard' : verb === 'go' || verb === 'hold' ? 'go' : ''; if (!verb) return null; // (a dock, a mine: not ours)
  const t = target && C.by ? C.by[target] : null, f = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null;
  if (verb !== 'go' && !(t && t.hp > 0) && !(verb === 'guard' && e.what === 'cruiser')) return null;
  const tu = t && t.hp > 0 ? t : verb === 'guard' ? C.carrier : null;
  const call = verb === 'attack' ? 'ackattack' : verb === 'go' ? 'ackgo' : tu === C.carrier ? 'ackcruiser' : f && tu === f ? 'ackhale' : tu.kind === 'miner' ? 'ackminer' : tu.kind === 'freighter' ? 'acktransport' : 'ackfriend';
  return { ids, verb, target: tu ? tu.id : '', x: tu ? tu.x : e.x, y: tu ? tu.y : e.y, call };
}
const campOrdAckWho = (C, A) => (A && typeof campFrPilot === 'function' && typeof campFrCan === 'function' ? A.ids.map(id => campFrPilot(C.by[id])).filter(w => w && w !== 'hale' && campFrCan(C, w))[0] || '' : ''); // the pilot who answers: the first of those ordered who flies his own ship (never the one the player flies)
function campOrdAckHear(R, C, e) {
  if (!R || !C || !e || (e.type !== 'numord' && e.type !== 'clickord') || !campOrdAckOn() || typeof campFrOn !== 'function' || !campFrOn() || typeof campFrAdd !== 'function') return false;
  const A = campOrdAckCall(C, e); if (!A) return false; R.now = C.t;
  const who = campOrdAckWho(C, A); if (!who) return false;
  if (typeof campFrPool === 'function') campFrPool(who, A.call, '').forEach(k => { const w = uiText(k); if (R.said[w] !== undefined && C.t - R.said[w] > CAMPORDACK.wait) delete R.said[w]; }); // an order's answer is always given: its words may come again sooner than a call of the fight (two orders in a row are two answers)
  R.q = R.q.filter(q => CAMPORDACK.calls.indexOf(q.kind) < 0); // the newest order is the one answered
  const ok = campFrAdd(R, { who, call: A.call, delay: CAMPORDACK.delay, wait: CAMPORDACK.wait, ok: () => true, why: who + ' took an order: ' + A.verb + ' ' + (A.target || 'a place') });
  if (ok) C.ordackAt = C.t; return ok;
}
const campOrdAckMutes = C => !!C && campOrdAckOn() && ((typeof C.ordackAt === 'number' && C.t - C.ordackAt >= 0 && C.t - C.ordackAt < CAMPORDACK.mute) || (typeof campFrOn === 'function' && campFrOn() && (C.events || []).some(e => (e.type === 'numord' || e.type === 'clickord') && !!campOrdAckWho(C, campOrdAckCall(C, e))))); // (an order given this frame is still among the events: the scene asks before the radio has heard it)
function campOrdAckAlpha(age) { const K = CAMPORDACK; if (!(age >= 0) || age >= K.ms) return 0; return age > K.ms - K.fade ? (K.ms - age) / K.fade : 1; }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'ordack', flag: 'ordack',
  reset(s) { s.juice.ordack = { lines: [], n: 0, drawn: 0 }; },
  event(s, e) {
    const Q = s.juice.ordack, C = s.camp; if (!Q || (e.type !== 'numord' && e.type !== 'clickord') || campOrdAckAddrOff()) return;
    const A = campOrdAckCall(C, e); if (!A) return; Q.n++;
    A.ids.slice(0, CAMPORDACK.cap).forEach(id => { if (id === A.target) return; Q.lines = Q.lines.filter(m => m.id !== id); Q.lines.push({ id, to: A.target, x: A.x, y: A.y, verb: A.verb, t0: C.t }); }); // one line a ship: its newest order's
  },
  frame(s, dt, me, g) {
    const Q = s.juice.ordack, C = s.camp, K = CAMPORDACK; if (!Q) return; Q.drawn = 0; if (!Q.lines.length) return;
    const z = campJuiceUnit(s);
    for (let i = Q.lines.length - 1; i >= 0; i--) {
      const m = Q.lines[i], a = campOrdAckAlpha(C.t - m.t0), u = C.by && C.by[m.id], t = m.to ? C.by && C.by[m.to] : m;
      if (!a || !u || !(u.hp > 0) || u.docked || (m.to && !(t && t.hp > 0))) { Q.lines.splice(i, 1); continue; }
      if (!g) continue;
      const dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy), r0 = (u.r || 8) + K.gapA * z, r1 = (m.to ? t.r || 8 : 0) + K.gapB * z; if (!(d > r0 + r1 + 4)) continue;
      const ux = dx / d, uy = dy / d, ex = t.x - ux * r1, ey = t.y - uy * r1, col = m.verb === 'attack' && typeof slookInt === 'function' && typeof SLOOK === 'object' && SLOOK && SLOOK.C && SLOOK.C.foe ? slookInt(SLOOK.C.foe) : K.colors[m.verb] || K.colors.go, h = 7 * z;
      g.lineStyle(K.w * z, col, K.alpha * a); g.lineBetween(u.x + ux * r0, u.y + uy * r0, ex, ey);
      g.lineBetween(ex, ey, ex - ux * h - uy * h * 0.6, ey - uy * h + ux * h * 0.6); g.lineBetween(ex, ey, ex - ux * h + uy * h * 0.6, ey - uy * h - ux * h * 0.6); // a small head: which way the order runs
      Q.drawn++;
    }
  }
});
