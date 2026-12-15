// ---------- The QUICK MISSION LOOP (card space-game-quick-mission-loop; Troy, 6 Dec 2026: "I want to be able to iterate as quickly as I did with the lab on micro changes, but I want to streamline the first mission ... I do not want the big game") ----------
// A lab tool for trying, tweaking and trying Mission 1 (1.1 Escort) again in seconds. Lab only: nothing here runs unless the address says ?lab=1&quick=1 (or the lab's P key was pressed); the shipped game, the saved progress and the scores are not touched (a quick run is TUNED, as every
// lab run is: no score, no rank, and nothing is written to the save).
//   ENTER    ?lab=1&quick=1 (add &beat=probe to start at a beat) or P in the Flight Lab: straight into Mission 1 flying Hale, no title, story, menu or briefing (the retry path; the full way in stays as it was)
//   RESTART  P in a quick run: Mission 1 again at once (the same scene, so every N panel number and lab switch stays), at the beat the N row Start at (or U) names
//   BEAT     the N row Start at (0 launch, 1 probe, 2 distress, 3 ambush, 4 leader) and U (the next beat): the restart puts the transport, the cruiser and the wing on that part of the road, the waves and the call-outs before it taken as passed
//   CHECKPOINT  G saves the whole battle (every ship, the clocks, the waves, the charge); B brings it back, as often as he likes (a lost or won card too)
//   campQuickAddr(search)         PURE: { beat } when the address asks for a quick run (?lab=1&quick=1[&beat=id|n]), else null
//   campQuickBeats()              the beats of Mission 1: { id, name, lane } (lane: the share of the transport's road to be flown when the beat is entered)
//   campQuickApply(C, beat)       puts a freshly made battle of Mission 1 at the beat (0: nothing to do); true when it did
//   campQuickSave(C) / campQuickLoad(C)   the checkpoint; load puts every field of the battle back in place (the same object, so the scene keeps working)
//   campQuickKey(s, e)            the scene's keys; campQuickStrip(s) the line at the foot
const CAMPQUICK = {
  beats: [ // the real beats of 1.1 (docs/CAMPAIGN.md "Mission 1.1 in four beats"; src/campaign.js the waves' lane shares): the lane is where the road is when the beat is entered, a little before the beat's trigger
    { id: 'launch', name: 'Launch', lane: 0 },
    { id: 'probe', name: 'The probe (the patrol turns back)', lane: 0.09 },
    { id: 'distress', name: "The miner's distress call", lane: 0.27 },
    { id: 'ambush', name: 'The ambush on the road', lane: 0.48 },
    { id: 'leader', name: 'The pirate leader near Ceres', lane: 0.71 }
  ],
  keys: { restart: 'KeyP', save: 'KeyG', load: 'KeyB', beat: 'KeyU' },
  saved: null, noSave: false, beat: 0, // the checkpoint (one, in memory); the progress save is off while a quick run is flown; the beat the next restart starts at
  clock: 5, behind: 260, spread: 150 // seconds past the convoy's start the jump begins at (the transport has left); px the cruiser is put behind the transport; px the wing is scattered round the cruiser
};
function campQuickAddr(search) {
  try {
    if (typeof m1storyBeats === 'function') m1storyBeats(); // the new story's beat (src/m1story.js, play lane only)
    if (typeof m2storyBeats === 'function') m2storyBeats(); // Mission 2's beats (src/m2story.js, play lane only): each carries the mission it is of
    const s = typeof search === 'string' ? search : (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '');
    const q = {}; s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k) q[k] = eq < 0 ? '' : decodeURIComponent(p.slice(eq + 1)).trim().toLowerCase(); });
    if (!('lab' in q) || /^(0|off|false|no)$/.test(q.lab) || !('quick' in q) || /^(0|off|false|no)$/.test(q.quick)) return null;
    const b = q.beat != null ? q.beat : (/^(1|on|true|yes|)$/.test(q.quick) ? '' : q.quick), i = CAMPQUICK.beats.findIndex((x, k) => x.id === b || String(k) === b);
    return { beat: i < 0 ? 0 : i };
  } catch (e) { return null; }
}
const campQuickBeats = () => CAMPQUICK.beats;
const campQuickBeatNow = () => { const k = typeof CAMP === 'object' && CAMP && CAMP.cockpit ? Math.round(+CAMP.cockpit.quickBeat) : NaN; return k >= 0 && k < CAMPQUICK.beats.length ? k : CAMPQUICK.beat; };

function campQuickApply(C, beat) {
  if (C && C.m1 && C.m1.m2 && typeof m2storyQuick === 'function') return m2storyQuick(C, beat); // a beat of Mission 2 (src/m2story.js, play lane only)
  const B = CAMPQUICK.beats[beat | 0]; if (!C || !B || !(B.lane > 0) || !C.L || C.L.id !== 'escort') return false;
  C.arrivedAt = C.t - CAMPQUICK.clock * 1000; campStep(C, 1 / 30); // the convoy leaves at 4 s after the cruiser is at the place: one tick makes the transport (the tick is the battle's own, nothing flown yet)
  const f = C.by['freighter-t1']; if (!f || !f.from || !f.dest) return false;
  const s = B.lane, ux = f.dest.x - f.from.x, uy = f.dest.y - f.from.y, d = Math.hypot(ux, uy) || 1, nx = ux / d, ny = uy / d;
  f.x = f.from.x + ux * s; f.y = f.from.y + uy * s; f.vx = nx * (f.vmax || 0); f.vy = ny * (f.vmax || 0); f.rot = Math.atan2(uy, ux);
  C.arrivedAt = C.t - (CAMPQUICK.clock + s * f.lane / Math.max(1, f.vmax || 54)) * 1000; // the clock has run as long as she would have taken to fly that far
  const c = C.carrier; c.x = f.x - nx * CAMPQUICK.behind; c.y = f.y - ny * CAMPQUICK.behind; c.vx = nx * 40; c.vy = ny * 40; c.rot = f.rot; C.nav = null;
  const sec = campMissionClock(C), wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked);
  wing.forEach((u, i) => { const a = f.rot + (i + 1) * 2.1; u.x = c.x + Math.cos(a) * CAMPQUICK.spread; u.y = c.y + Math.sin(a) * CAMPQUICK.spread; u.vx = c.vx; u.vy = c.vy; u.rot = f.rot; });
  (C.L.waves || []).forEach((w, i) => { if (w.on && w.on.lane != null && w.on.lane <= s + 0.02 && C.waves[i]) { C.waves[i].started = true; C.waves[i].at = sec; C.waves[i].said2 = true; } }); // the waves of the road behind the beat are passed (no pirate comes from them)
  (C.L.cues || []).forEach(q => { if (q.on && q.on.lane != null && q.on.lane <= s + 0.02 && C.cues[q.name] == null) C.cues[q.name] = C.t; });
  if (typeof m1storyQuick === 'function') m1storyQuick(C, s, sec); // the new story's waves come on the story's own cues, not by the road: the ones behind the beat are passed too (src/m1story.js, play lane only)
  if (s >= 0.12) { C.ships.filter(u => u.escort && u.escort.convoy === 't1' && u.kind !== 'bodyguard').forEach(u => { C.ships = C.ships.filter(x => x !== u); delete C.by[u.id]; }); if (C.beats) C.beats.patrolSaid = true; } // the patrol has turned back and gone home
  if (B.m1 && typeof m1storyGoTo === 'function') m1storyGoTo(C, B.m1); // a beat past the ambush: the fight, or an act of the ending (src/m1story.js, play lane only)
  C.events.length = 0; C.bullets.length = 0;
  return true;
}

// the checkpoint: a copy of the whole battle (the ships, the clocks, the waves, the pilot's charge), taken with a map of what it has seen so that a ship that two lists hold is one ship in the copy and the battle itself is never copied into itself
function campQuickClone(v, memo) {
  if (v === null || typeof v !== 'object') return v;
  if (memo.has(v)) return memo.get(v);
  if (v instanceof Map) { const m = new Map(); memo.set(v, m); v.forEach((x, k) => m.set(k, campQuickClone(x, memo))); return m; }
  if (v instanceof Set) { const m = new Set(); memo.set(v, m); v.forEach(x => m.add(campQuickClone(x, memo))); return m; }
  const o = Array.isArray(v) ? [] : Object.create(Object.getPrototypeOf(v)); memo.set(v, o);
  Object.keys(v).forEach(k => { o[k] = campQuickClone(v[k], memo); }); // (a function, such as the battle's dice, is kept as it is)
  return o;
}
function campQuickSave(C) {
  if (!C) return false; const memo = new Map([[C, C]]), snap = {};
  Object.keys(C).forEach(k => { snap[k] = campQuickClone(C[k], memo); });
  CAMPQUICK.saved = snap; return true;
}
function campQuickLoad(C) {
  const S = CAMPQUICK.saved; if (!C || !S) return false; const memo = new Map([[C, C]]), back = {};
  Object.keys(S).forEach(k => { back[k] = campQuickClone(S[k], memo); }); // a copy of the copy: the checkpoint stays for the next time
  Object.keys(C).forEach(k => { if (!(k in back)) delete C[k]; });
  Object.keys(back).forEach(k => { if (typeof back[k] !== 'function') C[k] = back[k]; }); // (the dice are the battle's own, not turned back)
  return true;
}

function campQuickKey(s, e) {
  if (!s || !s.quick || !s.camp || !e) return false; const K = CAMPQUICK.keys, c = e.code, C = s.camp;
  if (e.metaKey || e.ctrlKey || e.altKey) return false;
  const say = t => { if (typeof toast === 'function') toast(s, t, '#ffd37a'); return true; };
  if (s.mode !== 'play' && s.mode !== 'lost' && s.mode !== 'debrief' && s.mode !== 'won') return false;
  if (c === K.restart) { s.quickRestart(); return true; }
  if (c === K.save) { if (s.mode !== 'play') return false; campQuickSave(C); return say('Checkpoint saved (B brings it back)'); }
  if (c === K.load) {
    if (!CAMPQUICK.saved) return say('No checkpoint yet (G saves one)');
    if (s.mode !== 'play') { if (typeof s.hideCard === 'function') s.hideCard(); s.mode = 'play'; }
    campQuickLoad(s.camp); s.tuned = true; return say('Checkpoint loaded');
  }
  if (c === K.beat) { const n = (campQuickBeatNow() + 1) % CAMPQUICK.beats.length; CAMPQUICK.beat = n; if (CAMP.cockpit) CAMP.cockpit.quickBeat = n; return say('Start at: ' + CAMPQUICK.beats[n].name + ' (P restarts there)'); }
  return false;
}
// Two short rows over the place of the "Noor selected" card (src/campselpanel.js), at its left edge: as one long row at the foot of the view it ran under that card and, with the teaching chips lit, under the key row (15 Dec 2026, a screen walk).
function campQuickStrip(s) {
  if (!s || !s.add || typeof s.add.text !== 'function') return;
  if (!s.quick || s.mp) { if (s.quickStrip) s.quickStrip.setVisible(false); return; }
  if (!s.quickStrip) s.quickStrip = s.add.text(12, H - 90, '', { fontFamily: 'monospace', fontSize: '12px', color: '#9fc4d8', stroke: '#02060d', strokeThickness: 3 }).setScrollFactor(0).setDepth(60);
  const B = CAMPQUICK.beats[campQuickBeatNow()], want = 'QUICK MISSION 1   P restart at: ' + B.name + '\nU next beat   G checkpoint   B back to it' + (CAMPQUICK.saved ? '  (saved)' : '');
  if (s.quickStrip.text !== want) s.quickStrip.setText(want); s.quickStrip.setVisible(true);
  if (typeof campSelPanelRect === 'function' && s.quickStrip.setOrigin && s.quickStrip.setPosition) { const R = campSelPanelRect(typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0); s.quickStrip.setOrigin(0, 1).setPosition(R.x, R.y - 8); }
}
