// ---------- The one-fight feel test, the scene half (card space-game-one-fight-feel-test; the rules are src/camponefight.js) ----------
// The picture, the sound and the keys of the test fight, as ONE piece of the feel hook (src/campjuice.js: reset, every sim event, once a frame, one Graphics). Nothing here acts unless the battle is the test's
// (s.camp.onefight, made only by ?lab=1&onefight=1), and nothing here writes to the sim but the two switches the keys flip (through the N panel's own setter, so the panel shows them and the browser keeps them).
// It builds on the feel pass that is already in the game and does not repeat it: the hit tick and mark (campjuicehit.js: this file only gives the tick its note), the smoke under a third of the hull
// (campjuicesmoke.js: this file smokes from a half down to there, and burns under a quarter), the glint before a shot (campjuicetell.js: the rules half makes the gun wait so it is always seen), the kill's notes and pips
// (campjuicekill.js: this file adds the freeze, the bigger pop and the harder kick).
//   KEYS (shown in the strip): Y bare (every mode switch off)   I wingmen on or off   O cruiser on or off   U drones on or off. The feedback switches are rows of the N panel, group "One fight test".
//   campOneFightKey(s, e)       the scene's key handler asks first: true when the key was one of the three
//   campOneFightHoldK(s)        0 while his kill's freeze lasts, else 1 (the scene multiplies the sim's step by it)
//   campOneFightHitF(C, e, f)   PURE: the Hz of his hit's tick: f (the feel pass's own climb) with the hit switch off; with it on, higher the less hull the ship he hit has left
//   campOneFightStripText(C)    PURE: the two lines of the strip
//   campOneFightEdge(v, x, y, m) PURE: where on the edge of the view v { x, y, width, height } the arrow to a point outside it stands (m world px in from the edge), and its angle; null when the point is in the view
const CAMPOFD = {
  keys: { bare: 'KeyY', wing: 'KeyI', cruiser: 'KeyO', drones: 'KeyU', vance: 'KeyB', tail: 'KeyT' },
  tail: { noteK: 1.5, glanceK: 0.5, flashK: 1.9, glanceMs: 420, glance: { size: 13, up: 30, hex: '#c8d2dc' }, warn: { color: 0xffb040, hex: '#ffc060', y: 215, size: 26, edge: 9, arc: 46, w: 4 } }, // ON HIS TAIL: the cue on a raider whose tail he is on (two gold lines down its rear arc, screen px long, and a ring that swells); a tail hit's note is this much higher and its flash this much bigger, a glance's note this much lower; ms the word glance stands; the warning (amber: the words' place down the screen and size, the pulsing edge's width, the arc behind his fighter)
  pulses: { pop: 0.45, vol: 0.5, gap: 0.07, hz: 880 }, // pulses back on a gun kill: the pop's size against the kill's, the ticks' loudness against the kill's thump, s between two ticks, the first tick's pitch
  pips: { r: 2.4, gap: 7.5, up: 18, color: 0xffd37a, dim: 0x5a6672 }, // a controller's drone stock: a row of pips over it (screen px), gold for one it still carries, dim for one spent
  note: { base: 740, semis: 14 },            // his hit's note: Hz at a whole hull, and how many semitones it has risen by the time the hull is gone
  flash: { ms: 80, k: 1.5, min: 9, a: 0.9 }, // the white flash on the ship he hit: ms, times its hit circle, at least this many screen px, strength
  kill: { stop: 75, kick: [150, 0.007], ms: 460, r: [12, 100], disc: 30, rays: 10, ray: [16, 70], thump: [0.14, 0.11, 210, 55] }, // HIS KILL: ms the fight stands still; the view's kick (ms, strength: the kill confirm's is 110 and 0.0035); the pop's life, its ring from and to (screen px), the white disc of the freeze, its rays; the low thump (s, level, Hz from and to)
  smoke: { from: 0.5, every: 190, cap: 60 }, // DAMAGE: under this share of the hull a raider smokes (the feel pass's own smoke takes over under a third: CAMPJSMOKE.low); ms between two puffs; the most puffs up
  fire: { below: 0.25, r: [3.5, 6.5], spark: 150 }, // under this share it burns: the flames' radius (screen px), ms between two sparks
  yours: { color: 0x7df0c0, r: 9, w: 1.5, tail: 1.8 },  // the thin mint ring on a raider a wingman has left for him
  arrow: { m: 44, size: 14, color: 0x7fd8ff, font: 12 }, // the arrow home: screen px in from the edge, its size, the cruiser's blue, the label's size
  strip: { x: 12, up: 78, line: 15, color: '#ffd37a' } // the strip: above the lab's own line at the foot
};
function campOneFightSet(id, v) { // a switch, through the N panel's setter (so the panel shows it and the browser keeps it); a page with no panel sets the table itself
  if (typeof campTuneSet === 'function' && campTuneSet(id, v) !== null) { if (typeof campTuneSave === 'function') campTuneSave(); return v; }
  if (typeof CAMP === 'object' && CAMP.flags) CAMP.flags[id] = v;
  return v;
}
function campOneFightKey(s, e) {
  const C = s && s.camp; if (!C || !C.onefight || C.onefight.game || !e || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (typeof campSparksKey === 'function' && campSparksKey(s, e)) return true; // SPARKS (src/campsparksdraw.js): Enter on the seven waves' end screen
  const K = CAMPOFD.keys, c = e.code, say = t => { if (typeof toast === 'function') toast(s, t, '#ffd37a'); return true; };
  if (c === K.bare) { campOneFightSet('ofwing', false); campOneFightSet('ofcruiser', false); campOneFightSet('ofdrones', false); return say('One fight: bare. You and the raiders.'); }
  if (c === K.tail) { const v = campOneFightSet('oftail', !campFlag('oftail')); return say(v ? 'On his tail: a shot up the tail does 3 times. Head-on it glances.' : 'On his tail: off. Every hit counts the same.'); }
  if (c === K.vance) { const v = campOneFightSet('ofvance', !campFlag('ofvance')); return say(v ? "Vance's fighter: the volley is yours." : 'The fighter before it: gun only.'); }
  if (!campFlag('ofvance') && typeof campKeyIs === 'function' && campKeyIs('missile', c)) return true; // gun only: the volley's key does nothing
  if (c === K.drones) { const v = campOneFightSet('ofdrones', !campFlag('ofdrones')); return say(v ? 'One fight: drones. Kill the controllers that send them.' : 'One fight: drones off.'); }
  if (c === K.wing) { const v = campOneFightSet('ofwing', !campFlag('ofwing')); return say(v ? 'One fight: Noor and Pim fly with you.' : 'One fight: wingmen off.'); }
  if (c === K.cruiser) { const v = campOneFightSet('ofcruiser', !campFlag('ofcruiser')); return say(v ? 'One fight: your cruiser is behind you. Near her is safe.' : 'One fight: cruiser off.'); }
  return false;
}
const campOneFightHoldK = s => (s && s.ofHold > 0 ? 0 : 1);
function campOneFightHitF(C, e, f) {
  if (!C || !C.onefight || !campOneFightFlag('ofhit', C)) return f;
  const u = C.by && e ? C.by[e.id] : null, frac = u && u.maxHp > 0 ? Math.max(0, Math.min(1, u.hp / u.maxHp)) : 0, N = CAMPOFD.note;
  const a = campOneFightFlag('oftail', C) ? C.onefight.arc : 'side', k = a === 'rear' ? CAMPOFD.tail.noteK : a === 'nose' ? CAMPOFD.tail.glanceK : 1; // (ON HIS TAIL: a tail hit rings a fifth higher, a glance an octave lower)
  return N.base * Math.pow(2, Math.round((1 - frac) * N.semis) / 12) * k;
}
function campOneFightBrakeCap() { // the cap of the key that brakes, from the tables and never typed in here: the code is the controls table's (CAMP_KEYS.fly: thrust, BRAKE, turn), the mark on the cap is the keyboard picture's (SCRKB.arrows, src/scrkeyboard.js)
  const code = typeof CAMP_KEYS === 'object' && CAMP_KEYS.fly ? CAMP_KEYS.fly.codes[1] : '';
  const key = typeof SCRKB === 'object' && code ? [].concat(...SCRKB.arrows).find(k => k[0] === code) : null;
  return { code, cap: key ? key[1] : code.replace('Arrow', '') };
}
const campOneFightWarnText = () => uiText('camp.of.warn') + '  ·  ' + uiText('camp.of.brake'); // ON YOUR TAIL, and what to do about it (Troy, 26 Dec 2026): the key's cap stands beside it as a chip
function campOneFightStripText(C) {
  const S = campOneFightStatus(C); if (!S.on) return '';
  const mm = Math.floor(S.s / 60), ss = String(S.s % 60).padStart(2, '0'), on = v => (v ? 'ON' : 'off'), K = CAMPOFD.keys, cap = k => k.replace('Key', '');
  // SHORT LINES (the night of 25 Dec: on screen the one long line ran under the target's hull bar at the foot of the screen): the fight, then (drones) the controllers, then the run, then the keys; none is longer than about 70 letters
  const L = ['ONE FIGHT   kills ' + S.mine + (S.kills > S.mine ? ' (others ' + (S.kills - S.mine) + ')' : '') + '   time ' + mm + ':' + ss + '   wave ' + S.wave + '   ' + (S.drones ? 'drones ' : 'raiders ') + S.alive];
  if (S.drones) L.push('controllers ' + S.ctls.length + (S.ctls.length ? ' (stock ' + S.ctls.map(c => (c.duel ? 'duel' : c.stock)).join(', ') + ')' : '') + (S.beaten ? '   ran off ' + S.beaten : ''));
  const run = (S.scoreOn ? 'score ' + S.score + (S.streak > 1 ? '  x' + S.streak : '') + '   best ' + S.best + (S.lastRun >= 0 && !S.score ? '   last run ' + S.lastRun : '') : '') + (S.downs ? '   shot down ' + S.downs : '') + (S.mending ? '   MENDING' : '') + (S.pull && S.pull.st !== 'here' ? '   ' + uiText('camp.of.away') + (S.pull.st === 'away' ? ' ' + S.pull.left + ' s' : '') : '');
  if (run) L.push(run.replace(/^ +/, ''));
  L.push(cap(K.bare) + ' bare  ' + cap(K.wing) + ' wingmen ' + on(S.wing) + '  ' + cap(K.cruiser) + ' cruiser ' + on(S.cruiser) + '  ' + cap(K.drones) + ' drones ' + on(S.drones) + '  ' + cap(K.vance) + ' Vance ' + on(S.vance) + '  N more');
  L.push(cap(K.tail) + ' on his tail ' + on(S.tailOn) + (S.tailOn ? '   tail kills ' + S.tails + ' (+' + CAMPOF.tail.score + ' each)' + (S.onTail ? '   ONE ON YOURS' : '') : '')); // (its own line: the keys' line is at its 72 letters)
  const spl = typeof campSparksStripLine === 'function' ? campSparksStripLine(C) : ''; if (spl) L.splice(1, 0, spl); // SPARKS (src/campsparksdraw.js): its own line under the first; none with the switch off
  return L.join('\n');
}
// THE CAMERA row (CAMPOF.cam.mode): 0 centred (the game's own: nothing is touched), 1 soft (the game's follow of before 20 Dec: CAMPFEEL.center is put off while the row says so), 2 lead (centred ahead of his nose).
// PURE: { center, x, y }: what CAMPFEEL.center should be, and the point ahead of his nose (world px) the view is centred on (0, 0: on him). L is the lead as it stood (eased toward the nose), dt ms
function campOneFightCamWant(mode, rot, L, dt) {
  const K = CAMPOF.cam, m = Math.round(+mode || 0);
  if (m !== 2) return { center: m !== 1, x: 0, y: 0 };
  const k = 1 - Math.exp(-Math.max(0, +dt || 0) / 1000 * K.rate), tx = Math.cos(rot) * K.lead, ty = Math.sin(rot) * K.lead;
  return { center: true, x: (L ? L.x : 0) + (tx - (L ? L.x : 0)) * k, y: (L ? L.y : 0) + (ty - (L ? L.y : 0)) * k };
}
// once a frame in the test: the row is put on the scene's camera. Centred (0) touches nothing, except once to give back what another value took (CAMPFEEL.center, the follow's offset)
function campOneFightCamApply(s, me, dt, Q) {
  const cam = s && s.cameras && s.cameras.main; if (!cam || !Q) return 0;
  const mode = me && s.camp && s.camp.onefight ? Math.max(0, Math.min(2, Math.round(+CAMPOF.cam.mode || 0))) : 0, was = Q.camMode | 0;
  if (!mode && !was) return 0;
  const W = campOneFightCamWant(mode, me ? me.rot : 0, Q.lead, dt); Q.lead = { x: W.x, y: W.y }; Q.camMode = mode;
  if (typeof CAMPFEEL === 'object') { // soft: the game's own switch, taken while the row says so and given back after
    if (!W.center && Q.center0 === undefined) { Q.center0 = CAMPFEEL.center; CAMPFEEL.center = false; }
    else if (W.center && Q.center0 !== undefined) { CAMPFEEL.center = Q.center0; Q.center0 = undefined; }
  }
  if (typeof cam.setFollowOffset === 'function' && (mode === 2 || was === 2)) { // (Phaser follows the ship minus the offset)
    cam.setFollowOffset(-W.x, -W.y);
    // the game's own camera frame (src/campfeel.js, on the scene's postupdate event) puts its own offset back after this one (seen on screen, the night of 25 Dec: lead did nothing): the lead is written once more after it, by a listener added later than the game's
    if (mode === 2 && !Q.camPost && s.events && typeof s.events.on === 'function') {
      const post = () => { const q = s.juice && s.juice.of; if (q && q.camMode === 2 && q.lead && s.cameras && s.cameras.main && s.camp && s.camp.onefight) s.cameras.main.setFollowOffset(-q.lead.x, -q.lead.y); };
      Q.camPost = post; s.events.on('postupdate', post); if (typeof s.events.once === 'function') s.events.once('shutdown', () => s.events.off('postupdate', post));
    }
  }
  return mode;
}
function campOneFightEdge(v, x, y, m) {
  if (!v || !(v.width > 0) || !(v.height > 0)) return null;
  if (x >= v.x && x <= v.x + v.width && y >= v.y && y <= v.y + v.height) return null;
  const cx = v.x + v.width / 2, cy = v.y + v.height / 2, dx = x - cx, dy = y - cy, hw = Math.max(1, v.width / 2 - m), hh = Math.max(1, v.height / 2 - m);
  const k = Math.min(Math.abs(dx) > 1e-9 ? hw / Math.abs(dx) : Infinity, Math.abs(dy) > 1e-9 ? hh / Math.abs(dy) : Infinity);
  return { x: cx + dx * k, y: cy + dy * k, a: Math.atan2(dy, dx), d: Math.hypot(dx, dy) };
}
const campOneFightNow = s => (s && s.time && typeof s.time.now === 'number' ? s.time.now : 0); // the real clock: the freeze stops the sim's
function campOneFightText(s, old, x, y, size, color, fixed) { // one text object, made once
  if (old && old.active !== false) return old;
  if (!s.add || typeof s.add.text !== 'function') return null;
  const t = s.add.text(x, y, '', { fontFamily: 'monospace', fontSize: size + 'px', color }).setDepth(60); if (fixed) t.setScrollFactor(0);
  return t;
}
campJuicePart({
  id: 'onefight', flag: 'onefight',
  reset(s) { s.juice.of = { flashes: [], pops: [], puffs: [], last: {}, spark: {}, n: 0, cam: null }; s.ofHold = 0; s.ofStrip = null; s.ofHome = null; s.ofWarn = null; s.ofWarnKey = null; s.ofGlance = null; s.juice.of.glance = null; },
  event(s, e, me) {
    const C = s.camp, Q = s.juice.of; if (!C.onefight || !Q) return;
    if (e.type === 'ofsay') { if (typeof toast === 'function') toast(s, uiText(e.key), e.key === 'camp.of.yours' || e.key === 'camp.of.clear' ? '#7df0c0' : '#9fe9ff'); return; }
    if (!me) return;
    if (e.type === 'oftail') { Q.arcOf = { id: e.id, arc: e.arc, t0: campOneFightNow(s) }; if (e.arc === 'nose') Q.glance = { id: e.id, x: e.x, y: e.y, t0: campOneFightNow(s) }; return; } // where his shot landed (it comes just before the hit): the flash that follows is bigger for a tail hit, small for a glance, and a glance shows its word
    if (e.type === 'hit' && e.by === me.id && e.side === 'own' && e.id !== me.id && campOneFightFlag('ofhit', C)) { // his shot landed: the ship flashes white
      const old = Q.flashes.findIndex(f => f.id === e.id); if (old >= 0) Q.flashes.splice(old, 1);
      if (Q.flashes.length >= 8) Q.flashes.shift();
      const A = Q.arcOf && Q.arcOf.id === e.id && campOneFightNow(s) - Q.arcOf.t0 < 50 ? Q.arcOf.arc : 'side';
      Q.flashes.push({ id: e.id, x: e.x, y: e.y, t0: campOneFightNow(s), k: A === 'rear' ? CAMPOFD.tail.flashK : A === 'nose' ? 0.5 : 1, gold: A === 'rear' });
    }
    if (e.type === 'ofpulses' && me) { // PULSES BACK on a gun kill: a small pop on his own fighter and two rising ticks (the kill's own pop and thump, smaller and higher)
      if (Q.pops.length >= 4) Q.pops.shift(); Q.pops.push({ x: me.x, y: me.y, t0: campOneFightNow(s), k: CAMPOFD.pulses.pop });
      campJuiceSound(t => { const K = CAMPOFD.kill, P = CAMPOFD.pulses; for (let i = 0; i < e.n; i++) burst(t + 0.09 + i * P.gap, K.thump[0] * P.vol, 0.05, 'bandpass', P.hz * (1 + 0.2 * i), P.hz * (1 + 0.2 * i)); });
    }
    if (e.type === 'ofstreak' && typeof toast === 'function') toast(s, uiText('camp.of.streak', { n: e.n }), '#ffd37a');
    if (e.type === 'ofover' && typeof toast === 'function') toast(s, uiText('camp.of.over', { score: e.score, best: e.best }), '#ffd37a');
    if (e.type === 'ofstreak') { if (Q.pops.length >= 4) Q.pops.shift(); Q.pops.push({ x: e.x, y: e.y, t0: campOneFightNow(s) }); campJuiceSound(t => { const K = CAMPOFD.kill; burst(t + 0.05, K.thump[0] * 0.6, K.thump[1], 'lowpass', K.thump[2] * (1 + 0.25 * e.n), K.thump[3] * (1 + 0.25 * e.n)); }); } // a step of the streak: the kill's pop again and its thump, higher with each step
    if (e.type === 'ofout') { // HE IS SHOT DOWN: the kill's own pop, kick and thump, on him (nothing new is drawn)
      const K = CAMPOFD.kill;
      if (!campJuiceStill() && s.cameras && s.cameras.main && typeof s.cameras.main.shake === 'function') s.cameras.main.shake(K.kick[0] * 2, K.kick[1] * 1.5, true);
      if (Q.pops.length >= 4) Q.pops.shift();
      Q.pops.push({ x: e.x, y: e.y, t0: campOneFightNow(s) });
      campJuiceSound(t => { burst(t, K.thump[0], K.thump[1], 'lowpass', K.thump[2], K.thump[3]); });
    }
    if (e.type === 'boom' && e.by === me.id && e.team === 'alien' && !e.pod && campOneFightFlag('ofkill', C)) { // his kill: the freeze, the pop, the kick, the thump
      const K = CAMPOFD.kill, still = campJuiceStill();
      if (!still) { s.ofHold = K.stop; if (s.cameras && s.cameras.main && typeof s.cameras.main.shake === 'function') s.cameras.main.shake(K.kick[0], K.kick[1], true); }
      if (Q.pops.length >= 4) Q.pops.shift();
      Q.pops.push({ x: e.x, y: e.y, t0: campOneFightNow(s) });
      campJuiceSound(t => { burst(t, K.thump[0], K.thump[1], 'lowpass', K.thump[2], K.thump[3]); });
    }
  },
  frame(s, dt, me, g) {
    const C = s.camp, Q = s.juice.of, O = C.onefight;
    if (!O || !Q) { if (s.ofStrip) s.ofStrip.setVisible(false); if (s.ofHome) s.ofHome.setVisible(false); return; }
    if (s.ofHold > 0) s.ofHold = Math.max(0, s.ofHold - (dt > 0 ? dt : 16));
    const now = campOneFightNow(s), z = campJuiceUnit(s), cam = s.cameras && s.cameras.main, still = campJuiceStill();
    // the tight view: taken once when his switch is on and he has the stick, given back when it goes off (his own zoom keys work in between)
    if (typeof CAMZOOM === 'object') {
      const want = campOneFightFlag('ofcam', C) && !!me && !(O.game && s.mode !== 'play');
      if (want && Q.cam == null) { Q.cam = CAMZOOM.want; const z = O.game && typeof campZoomStart === 'function' ? campZoomStart() * CAMPOF.game.camK : CAMPOF.cam.zoom; CAMZOOM.want = typeof camzoomClamp === 'function' ? camzoomClamp(z) : z; } // (a campaign mission: the same piece of space on screen as the test's 1.2 shows, about 970 px across: camK times the mission's own start zoom, whose scale is another)
      else if ((!campOneFightFlag('ofcam', C) || (O.game && !me && !(typeof fastCamHolds === 'function' && fastCamHolds(C)) /* (a seen cinematic run through fast: the tight view is kept, src/fastcam.js) */)) && Q.cam != null) { CAMZOOM.want = Q.cam; Q.cam = null; } // (in a campaign mission the view is given back when he leaves the fighter)
    }
    if (typeof CAMZOOM === 'object' && !O.game) { // (a campaign mission holds its view in src/campzoom.js, from her own length) THE CRUISER BIGGER: the game's view is worked out from her length, so a longer cruiser zoomed the whole fight in (seen in Chrome, 26 Dec: 1.5 became 2.9 and she was off the screen). The view is held where it was: his zoom is taken down by as much as she grew, and given back when she is her own size again
      const B = CAMPOF.bigcar, k = B.was != null && CAMP.size.carrier.len > 0 ? B.was / CAMP.size.carrier.len : 1; if ((Q.camK || 1) !== k) { CAMZOOM.want = CAMZOOM.want / (Q.camK || 1) * k; Q.camK = k; } }
    if (!O.game) campOneFightCamApply(s, me, dt > 0 ? dt : 16, Q); // the Camera row: soft, tight or lead (the test only)
    // the strip
    if (!O.game) s.ofStrip = campOneFightText(s, s.ofStrip, CAMPOFD.strip.x, H - CAMPOFD.strip.up, 12, CAMPOFD.strip.color, true); // (a campaign mission has no strip)
    if (s.ofStrip && O.game) s.ofStrip.setVisible(false); else if (s.ofStrip) { const want = campOneFightStripText(C); if (s.ofStrip.text !== want) s.ofStrip.setText(want); const y = H - CAMPOFD.strip.up - CAMPOFD.strip.line * (want.split('\n').length - 2); if (s.ofStrip.y !== y && typeof s.ofStrip.setY === 'function') s.ofStrip.setY(y); s.ofStrip.setVisible(s.mode === 'play' && !s.mp); } // (it grows upward: its foot stays above the lab's own lines)
    if (!g) return;
    // damage: smoke from a half, fire under a quarter
    if (campOneFightFlag('ofdamage', C) && !still && s.mode === 'play') {
      const SM = CAMPOFD.smoke, F = CAMPOFD.fire, low = typeof CAMPJSMOKE === 'object' && campFlag('hullsmoke') ? CAMPJSMOKE.low : 0;
      C.ships.forEach(u => {
        if (u.team !== 'alien' || !(u.hp > 0) || !(u.maxHp > 0)) return;
        if (O.game && !campOneFightFighter(u)) return; // (a campaign mission: the enemy fighters only; a tower or the mothership has its own look)
        const frac = u.hp / u.maxHp, c = Math.cos(u.rot || 0), n = Math.sin(u.rot || 0), tx = u.x - c * (u.r || 6) * 1.2, ty = u.y - n * (u.r || 6) * 1.2;
        if (frac < SM.from && frac >= low && !(C.t - (Q.last[u.id] == null ? -1e9 : Q.last[u.id]) < SM.every)) { // (under `low` the feel pass's own, thicker, smoke has it)
          Q.last[u.id] = C.t; Q.n++; if (Q.puffs.length >= SM.cap) Q.puffs.shift();
          const j = campJuiceSmokeJit(Q.n); Q.puffs.push({ x: tx, y: ty, vx: (u.vx || 0) * 0.5 - n * j * 12, vy: (u.vy || 0) * 0.5 + c * j * 12, t0: C.t });
        }
        if (frac < F.below) { // it burns: three flames that flicker at its tail, and a spark now and then
          for (let i = 0; i < 3; i++) { const fl = 0.5 + 0.5 * Math.sin(now * 0.021 * (1 + i * 0.37) + i * 2.1), r = (F.r[0] + (F.r[1] - F.r[0]) * fl) * z * (1 - i * 0.22); g.fillStyle(i === 2 ? 0xfff0a0 : i === 1 ? 0xffb040 : 0xffa030, 0.5 + 0.3 * fl); g.fillCircle(tx - c * i * 2.5 * z + n * (fl - 0.5) * 3 * z, ty - n * i * 2.5 * z - c * (fl - 0.5) * 3 * z, r); }
          if (!(C.t - (Q.spark[u.id] == null ? -1e9 : Q.spark[u.id]) < F.spark)) { Q.spark[u.id] = C.t; Q.n++; if (Q.puffs.length >= SM.cap) Q.puffs.shift(); const j = campJuiceSmokeJit(Q.n), a = (u.rot || 0) + Math.PI + j * 1.2; Q.puffs.push({ x: tx, y: ty, vx: (u.vx || 0) * 0.4 + Math.cos(a) * 120, vy: (u.vy || 0) * 0.4 + Math.sin(a) * 120, t0: C.t, hot: true }); }
        }
      });
      for (let i = Q.puffs.length - 1; i >= 0; i--) {
        const p = Q.puffs[i], age = C.t - p.t0, life = p.hot ? 380 : 800; if (!(age >= 0) || age >= life) { Q.puffs.splice(i, 1); continue; }
        const q = age / life, x = p.x + p.vx * age / 1000, y = p.y + p.vy * age / 1000;
        if (p.hot) { g.fillStyle(0xffc060, 0.9 * (1 - q)); g.fillCircle(x, y, 1.6 * z); } else { g.fillStyle(0x9aa5b1, 0.4 * (1 - q) * (1 - q)); g.fillCircle(x, y, 3 * (1 + 2 * q) * z); }
      }
    } else Q.puffs.length = 0;
    // the raider a wingman has left for him: a thin mint ring
    if (O.said || O.tail) C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && (O.said[u.id] || u.ofTail)) { const Y = CAMPOFD.yours, pu = 0.6 + 0.4 * Math.sin(now * 0.008), k = u.ofTail ? Y.tail : 1; g.lineStyle(Y.w * k * z, Y.color, 0.35 + 0.45 * pu); g.strokeCircle(u.x, u.y, (u.r || 6) + (Y.r * k + 2 * pu) * z); } }); // (the one on a wingman: a bigger, thicker ring: it was hard to pick out on screen)
    // ON HIS TAIL: the cue on each raider whose tail he is on (two gold lines down the edges of its rear arc and a ring that swells), the word on a glance, and the warning when one is on his
    const TL = CAMPOFD.tail, tailOn = campOneFightFlag('oftail', C) && s.mode === 'play';
    const onT = tailOn && me ? campOneFightOnTails(C, me) : []; // (the gold lines and the ring that stood here are gone: Troy, 26 Dec 2026, "i dont like the lines (yellow)": the ship itself carries the cue)
    if (campOneFightFlag('ofends', C) && s.mode === 'play') C.ships.forEach(u => { if (u.team !== 'alien' || !campOneFightTgt(C, u) || !(u.hp > 0)) return; // NOSE AND TAIL ON THE SHIP ITSELF: the plume, the tail band, the nose tip; on a tail he is on the plume flares pale gold and the band lights
      const E = campOneFightEnds(u, onT.indexOf(u) >= 0), c = E.c, n = E.n, T = E.tail, N = E.nose, fl = 0.85 + 0.15 * Math.sin(now * 0.03 + u.x * 0.01), pl = E.plume * fl;
      g.fillStyle(E.lit ? 0xffe9b0 : 0x4a2a78, E.lit ? 0.6 : 0.6); g.fillTriangle(T.x + c * E.band - n * E.bandW, T.y + n * E.band + c * E.bandW, T.x + c * E.band + n * E.bandW, T.y + n * E.band - c * E.bandW, T.x - n * E.bandW, T.y + c * E.bandW); g.fillTriangle(T.x + c * E.band + n * E.bandW, T.y + n * E.band - c * E.bandW, T.x + n * E.bandW, T.y - c * E.bandW, T.x - n * E.bandW, T.y + c * E.bandW);
      g.fillStyle(E.lit ? 0xffd37a : 0xc79bff, E.lit ? 0.85 : 0.6); g.fillTriangle(T.x - n * E.wide, T.y + c * E.wide, T.x + n * E.wide, T.y - c * E.wide, T.x - c * pl, T.y - n * pl);
      g.fillStyle(0xffffff, 0.9); g.fillTriangle(T.x - n * E.wide * 0.45, T.y + c * E.wide * 0.45, T.x + n * E.wide * 0.45, T.y - c * E.wide * 0.45, T.x - c * pl * 0.55, T.y - n * pl * 0.55);
      g.fillStyle(0xffffff, 0.9); g.fillTriangle(N.x + c * E.tip * 0.35, N.y + n * E.tip * 0.35, N.x - c * E.tip * 0.65 - n * E.tipW, N.y - n * E.tip * 0.65 + c * E.tipW, N.x - c * E.tip * 0.65 + n * E.tipW, N.y - n * E.tip * 0.65 - c * E.tipW); });
    if (campOneFightFlag('offlame', C) && s.mode === 'play' && me && C.cockpit && !(O.outUntil > C.t)) { // HALE'S FLAME READS: amber with a white core (the raiders' is violet), longer with the thrust, blue-white and longer still on the boost; on a brake two short jets forward from the nose
      const inp = C.cockpit.input, spr = s.sp && s.sp[me.id], len = spr && spr.displayWidth > 0 ? spr.displayWidth * CAMPOF.flame.art : 0, w0 = campOneFightFlame(me, inp, null, len), k = Math.min(1, CAMPOF.flame.ease * (dt > 0 ? dt : 16) / 1000); Q.flame = Q.flame == null ? w0.want : Q.flame + (w0.want - Q.flame) * k;
      const F = campOneFightFlame(me, inp, Q.flame * (0.9 + 0.1 * Math.sin(now * 0.045)), len), c = F.c, n = F.n, T = F.tail, N = F.nose, tri = (bx, by, hw, ax, ay) => g.fillTriangle(bx - n * hw, by + c * hw, bx + n * hw, by - c * hw, ax, ay);
      g.fillStyle(F.boost ? 0x7fd8ff : 0xff9a2e, 0.85); tri(T.x, T.y, F.wide, T.x - c * F.plume, T.y - n * F.plume);
      g.fillStyle(F.boost ? 0xe8f8ff : 0xffe08a, 0.9); tri(T.x, T.y, F.wide * 0.7, T.x - c * F.plume * 0.75, T.y - n * F.plume * 0.75);
      g.fillStyle(0xffffff, 0.95); tri(T.x, T.y, F.wide * 0.4, T.x - c * F.plume * F.core, T.y - n * F.plume * F.core);
      if (F.retro > 0) [-1, 1].forEach(sd => { const bx = N.x - c * F.len * 0.12 - n * F.off * sd, by = N.y - n * F.len * 0.12 + c * F.off * sd; g.fillStyle(0xff9a2e, 0.85); tri(bx, by, F.wide * 0.45, bx + c * F.retro, by + n * F.retro); g.fillStyle(0xffffff, 0.9); tri(bx, by, F.wide * 0.2, bx + c * F.retro * 0.5, by + n * F.retro * 0.5); });
    } else Q.flame = null;
    const GL = tailOn ? Q.glance : null, glOn = !!GL && now - GL.t0 < TL.glanceMs;
    if (glOn || s.ofGlance) { s.ofGlance = campOneFightText(s, s.ofGlance, 0, 0, TL.glance.size, TL.glance.hex, false); if (s.ofGlance) { if (glOn) { const u = C.by && C.by[GL.id], zm = cam && cam.zoom > 0 ? cam.zoom : 1, want = uiText('camp.of.glance'); if (s.ofGlance.text !== want) s.ofGlance.setText(want); if (typeof s.ofGlance.setOrigin === 'function') s.ofGlance.setOrigin(0.5); s.ofGlance.setScale(1 / zm); s.ofGlance.setPosition(u && u.hp > 0 ? u.x : GL.x, (u && u.hp > 0 ? u.y : GL.y) - ((u && u.r) || 6) - TL.glance.up / zm); } s.ofGlance.setVisible(glOn); } }
    const foe = tailOn && me && O.onTail ? C.by[O.onTail] : null, warn = false; // cinema (27 Dec 2026): the "ON YOUR TAIL" warning and its brake-key chip no longer draw on screen (too much visual noise, Troy, M1.1); O.onTail tracking and the tail rule are untouched — only this on-screen text is suppressed (was: !!(foe && foe.hp > 0))
    if (warn || s.ofWarn) { s.ofWarn = campOneFightText(s, s.ofWarn, W / 2, TL.warn.y, TL.warn.size, TL.warn.hex, true); if (s.ofWarn) { if (warn) { const want = campOneFightWarnText(); if (s.ofWarn.text !== want) { s.ofWarn.setText(want); if (typeof s.ofWarn.setFontStyle === 'function') s.ofWarn.setFontStyle('bold'); if (typeof s.ofWarn.setStroke === 'function') s.ofWarn.setStroke('#1a0d00', 5); } s.ofWarn.setAlpha && s.ofWarn.setAlpha(0.7 + 0.3 * Math.sin(now * 0.02)); if (typeof s.ofWarn.setOrigin === 'function') s.ofWarn.setOrigin(0.5); } s.ofWarn.setVisible(warn); } }
    if (warn || s.ofWarnKey) { // the brake key's cap, as a chip beside the words: dark on amber
      if (!s.ofWarnKey && s.add && typeof s.add.text === 'function') { s.ofWarnKey = s.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: TL.warn.size + 'px', fontStyle: 'bold', color: '#1a0d00', backgroundColor: TL.warn.hex, padding: { x: 9, y: 2 } }).setDepth(60).setScrollFactor(0); }
      const kc = s.ofWarnKey; if (kc) { if (warn) { const cap = campOneFightBrakeCap().cap; if (kc.text !== cap) kc.setText(cap); if (typeof kc.setOrigin === 'function') kc.setOrigin(0, 0.5); const half = s.ofWarn && s.ofWarn.width > 0 ? s.ofWarn.width / 2 : 0; if (typeof kc.setPosition === 'function') kc.setPosition(W / 2 + half + 14, TL.warn.y); } kc.setVisible(warn); } }
    if (warn) { const pu = 0.5 + 0.5 * Math.sin(now * 0.02), vw = cam && cam.worldView, zm = cam && cam.zoom > 0 ? cam.zoom : 1, a = Math.atan2(foe.y - me.y, foe.x - me.x), R = ((me.r || 6) + TL.warn.arc * z);
      g.lineStyle(TL.warn.w * z, TL.warn.color, 0.6 + 0.4 * pu); g.beginPath(); g.arc(me.x, me.y, R, a - 0.7, a + 0.7); g.strokePath(); // the arc behind his fighter, on the side the raider is
      if (vw) { g.lineStyle(TL.warn.edge / zm, TL.warn.color, 0.35 + 0.5 * pu); g.strokeRect(vw.x + TL.warn.edge / zm / 2, vw.y + TL.warn.edge / zm / 2, vw.width - TL.warn.edge / zm, vw.height - TL.warn.edge / zm); } } // the edge of the screen pulses amber
    // the ace: a gold ring, steady
    C.ships.forEach(u => { if (u.ofAce && u.hp > 0) { const Y = CAMPOFD.yours; g.lineStyle(Y.w * 1.4 * z, CAMPOFD.pips.color, 0.9); g.strokeCircle(u.x, u.y, (u.r || 6) + (Y.r + 3) * z); } });
    // a controller's stock: a row of pips over it
    (O.ctls || []).forEach(c => { if (!(c.hp > 0) || c.ofCtl.duel) return; const P = CAMPOFD.pips, all = CAMPOF.drones.stock, left = c.ofCtl.stock + c.ofCtl.pend.length; for (let k = 0; k < all; k++) { g.fillStyle(k < left ? P.color : P.dim, k < left ? 0.95 : 0.5); g.fillCircle(c.x + (k - (all - 1) / 2) * P.gap * z, c.y - (c.r || 8) - P.up * z, P.r * z); } });
    // his hit: the white flash rides the ship
    for (let i = Q.flashes.length - 1; i >= 0; i--) {
      const f = Q.flashes[i], F = CAMPOFD.flash, age = now - f.t0; if (!(age >= 0) || age >= F.ms) { Q.flashes.splice(i, 1); continue; }
      const u = C.by && C.by[f.id], x = u && u.hp > 0 ? u.x : f.x, y = u && u.hp > 0 ? u.y : f.y;
      g.fillStyle(f.gold ? 0xfff0a0 : 0xffffff, F.a * (1 - age / F.ms)); g.fillCircle(x, y, Math.max(F.min * z, ((u && u.r) || 6) * F.k) * (f.k || 1));
    }
    // his kill: the white disc of the freeze, then the ring and the rays
    for (let i = Q.pops.length - 1; i >= 0; i--) {
      const p = Q.pops[i], K = CAMPOFD.kill, age = now - p.t0; if (!(age >= 0) || age >= K.ms) { Q.pops.splice(i, 1); continue; }
      const small = p.k > 0 && p.k < 1; // (a small pop: the pulses coming back, on his own fighter: the ring only, in the volley's pale blue)
      if (small) { const q = age / K.ms, e = 1 - Math.pow(1 - q, 3); g.lineStyle(3 * (1 - q) * z + 1, 0x9fe9ff, 0.9 * (1 - q)); g.strokeCircle(p.x, p.y, (K.r[0] + (K.r[1] - K.r[0]) * e) * p.k * z); continue; }
      if (typeof cineFxPop === 'function' && cineFxPop(s, g, p.x, p.y, age, K, z)) continue; /* the cinematic look (src/cinefxdraw.js): the pop of his kill as a soft flash and a thin ring; the freeze, the kick and the thump are untouched */
      if (age < K.stop) { g.fillStyle(0xffffff, 0.95); g.fillCircle(p.x, p.y, K.disc * z); continue; }
      const q = (age - K.stop) / (K.ms - K.stop), e = 1 - Math.pow(1 - q, 3), r = (K.r[0] + (K.r[1] - K.r[0]) * e) * z;
      g.lineStyle(4 * (1 - q) * z + 1, 0xffe9b0, 0.9 * (1 - q)); g.strokeCircle(p.x, p.y, r);
      g.fillStyle(0xffffff, 0.5 * (1 - q) * (1 - q)); g.fillCircle(p.x, p.y, K.disc * (1 - 0.6 * q) * z);
      if (!still) { g.lineStyle(2 * z, 0xffd37a, 0.85 * (1 - q)); for (let k = 0; k < K.rays; k++) { const a = k / K.rays * 2 * Math.PI + 0.3, r0 = (K.ray[0] + (K.ray[1] - K.ray[0]) * e) * z, r1 = r0 + 14 * (1 - q) * z; g.lineBetween(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0, p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); } }
    }
    // the arrow home: only with the cruiser in the test and off the screen
    const car = C.carrier, view = cam && cam.worldView, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, A = CAMPOFD.arrow;
    const E = O.cruiser && car && view ? campOneFightEdge(view, car.x, car.y, A.m / zoom) : null;
    if (E) {
      const sz = A.size / zoom, c = Math.cos(E.a), n = Math.sin(E.a);
      g.fillStyle(A.color, 0.95); g.fillTriangle(E.x + c * sz, E.y + n * sz, E.x - c * sz * 0.6 - n * sz * 0.7, E.y - n * sz * 0.6 + c * sz * 0.7, E.x - c * sz * 0.6 + n * sz * 0.7, E.y - n * sz * 0.6 - c * sz * 0.7);
      s.ofHome = campOneFightText(s, s.ofHome, 0, 0, A.font, '#7fd8ff', false);
      if (s.ofHome) { const km = me ? Math.hypot(car.x - me.x, car.y - me.y) : E.d, want = 'HOME ' + (typeof campNavKm === 'function' ? campNavKm(km) : Math.round(km / 10)) + ' km'; if (s.ofHome.text !== want) s.ofHome.setText(want); if (typeof s.ofHome.setOrigin === 'function') s.ofHome.setOrigin(0.5); s.ofHome.setScale(1 / zoom).setPosition(E.x - c * sz * 3.2, E.y - n * sz * 2.2).setVisible(true); }
    } else if (s.ofHome) s.ofHome.setVisible(false);
  },
  idle(s) { if (s && s.juice && s.juice.of && s.juice.of.camMode) campOneFightCamApply(s, null, 16, s.juice.of); if (s.ofStrip) s.ofStrip.setVisible(false); if (s.ofHome) s.ofHome.setVisible(false); if (s.ofWarn) s.ofWarn.setVisible(false); if (s.ofWarnKey) s.ofWarnKey.setVisible(false); if (s.ofGlance) s.ofGlance.setVisible(false); if (s) s.ofHold = 0; }
});
