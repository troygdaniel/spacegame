// ---------- REVIEW B2: TEACH FLYING (Troy said yes, 26 Dec 2026) ----------
// The first half minute of Mission 1.1 is empty road, and nothing ever showed how to turn, thrust, boost or brake. In that quiet stretch three prompts are shown now, ONE AT A TIME, bottom centre, each a key
// chip from the key table (CAMP_KEYS.fly's arrows, CAMP_KEYS.boost) and a word, and each goes when he DOES it:
//   turn     the two turn keys     "Turn"                    cleared by RVBFLY.need.turn ms of turning
//   thrust   the thrust key        "Thrust", and the boost key "Boost" beside it     cleared by need.thrust ms of thrust (the boost is shown, not asked)
//   brake    the brake key         "Brake"                   cleared by need.brake ms of braking
// A prompt he ignores moves on after RVBFLY.wait ms, so the three are over before the rocks. ONCE A SAVE: when the last has gone the browser remembers it (localStorage RVBFLY.store, as the sparks' lesson is
// kept) and they are not shown again. Never in a fight (a hostile seen, or the quiet screen's "guns are busy"): the sequence ends for that flight and waits for the next. Never over a cinematic or a held scene.
// WITH THE QUIET SCREEN: these come first; its start line ("Q  Fly to the goal", src/campquietdraw.js) is not painted while one of these is up, and takes the same place when they are done. They are prompts
// of a thing to do now: an element of their own that the quiet screen never hides.
// PICTURE ONLY: the stick is read (C.cockpit.input), nothing is written to the battle. Switch: CAMP.flags.rvbfly under the master (src/rvb.js). Pure on top, the view (a piece of the feel hook) below.
//   rvbFlySeen() / rvbFlyMark() / rvbFlyForget()     the browser's note
//   rvbFlyNew(seen)                  the view's memory for one flight
//   rvbFlyCan(C)                     PURE: may a prompt stand now (the story's Mission 1.1, a fighter flown, no cinematic, no hostile about)
//   rvbFlyFight(C)                   PURE: a fight has begun
//   rvbFlyStep(F, C, inp, ms)        PURE: one frame of ms: the prompt now, { id, caps: [..], label, caps2, label2 } or null; F.done once the last has gone
//   rvbFlyShowing(scene)             is a prompt on the screen now (the quiet screen's start line asks)
const RVBFLY = {
  store: 'longhaul.fly.teach', steps: ['turn', 'thrust', 'brake'],
  need: { turn: 450, thrust: 600, brake: 300 }, wait: 8500, startMs: 1500, gapMs: 500,          // ms of doing it that clears a prompt; ms a prompt waits for him; ms of flight before the first; ms between two
  arrows: { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' },
  mem: null
};
function rvbFlySeen() { if (RVBFLY.mem !== null) return RVBFLY.mem; let v = false; try { v = typeof localStorage !== 'undefined' && localStorage.getItem(RVBFLY.store) === '1'; } catch (e) { v = false; } return (RVBFLY.mem = v); }
function rvbFlyMark() { RVBFLY.mem = true; try { localStorage.setItem(RVBFLY.store, '1'); return true; } catch (e) { return false; } }
function rvbFlyForget() { RVBFLY.mem = null; try { if (typeof localStorage !== 'undefined') localStorage.removeItem(RVBFLY.store); } catch (e) { /* storage is optional */ } }
const rvbFlyNew = seen => ({ i: 0, held: 0, shown: 0, gap: 0, done: !!seen, over: false });
function rvbFlyFight(C) {
  if (!C) return false;
  if (typeof campTeachHostile === 'function' && campTeachHostile(C)) return true;
  if (typeof campQuietSignals === 'function') { const S = campQuietSignals(C); return !!(S.fire || S.hit || S.near); }
  return false;
}
function rvbFlyCan(C) {
  if (!C || C.result || !C.m1 || C.m1.m2 || !(typeof rvbOn === 'function' && rvbOn('rvbfly'))) return false;
  const f = typeof rvbFlown === 'function' ? rvbFlown(C) : null; if (!f || !(f.hp > 0) || f.docked) return false;
  if (typeof campNumAboard === 'function' && campNumAboard(C)) return false;
  if (C.m1cine && C.m1cine.on) return false;
  return C.t >= RVBFLY.startMs;
}
function rvbFlyCaps(id) { // the caps of a step, from the key table: fly's four codes are thrust, brake, left, right in that order (src/data_controls.js)
  const K = typeof CAMP_KEYS === 'object' && CAMP_KEYS ? CAMP_KEYS : {}, A = RVBFLY.arrows, fly = K.fly && Array.isArray(K.fly.codes) ? K.fly.codes : ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], cap = c => A[c] || String(c || '').replace(/^Key/, '');
  if (id === 'turn') return [cap(fly[2]), cap(fly[3])];
  if (id === 'thrust') return [cap(fly[0])];
  if (id === 'brake') return [cap(fly[1])];
  if (id === 'boost') { const b = K.boost ? K.boost.k : ''; return [String(Array.isArray(b) ? b[0] : b || 'Shift')]; }
  return [];
}
const RVBFLY_WORDS = { turn: 'Turn', thrust: 'Thrust', brake: 'Brake', boost: 'Boost' };
function rvbFlyPrompt(id) {
  const W = k => (typeof rvbText === 'function' ? rvbText('rvb.fly.' + k, null, RVBFLY_WORDS[k]) : RVBFLY_WORDS[k]);
  const p = { id, caps: rvbFlyCaps(id), label: W(id), caps2: [], label2: '' };
  if (id === 'thrust' && typeof CAMP === 'object' && CAMP.boost && CAMP.boost.on) { p.caps2 = rvbFlyCaps('boost'); p.label2 = W('boost'); }
  return p;
}
function rvbFlyStep(F, C, inp, ms) {
  if (!F || F.done || F.over) return null;
  if (rvbFlyFight(C)) { F.over = true; return null; }     // a fight: no more this flight (not marked: the next flight teaches what is left... from the start)
  if (!rvbFlyCan(C)) return null;
  const K = RVBFLY, d = ms > 0 ? Math.min(100, ms) : 0;
  if (F.gap > 0) { F.gap -= d; return null; }
  const id = K.steps[F.i], I = inp || {}, doing = id === 'turn' ? !!I.turn : id === 'thrust' ? I.thrust > 0 : !!I.brake;
  F.shown += d; if (doing) F.held += d;
  if (F.held >= K.need[id] || F.shown >= K.wait) {
    F.i++; F.held = 0; F.shown = 0; F.gap = K.gapMs;
    if (F.i >= K.steps.length) { F.done = true; rvbFlyMark(); }
    return null;
  }
  return rvbFlyPrompt(id);
}
const rvbFlyShowing = scene => !!(scene && scene.juice && scene.juice.rvbfly && scene.juice.rvbfly.up);
function rvbFlyHide(V) { if (!V) return; V.up = false; if (V.el && typeof campPageHudSet === 'function') campPageHudSet(V.el, 'display', 'none'); }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'rvbfly', flag: 'rvbfly',
  reset(s) { s.juice.rvbfly = { F: rvbFlyNew(rvbFlySeen()), el: null, root: null, id: '', up: false, last: 0 }; },
  idle(s) { rvbFlyHide(s.juice && s.juice.rvbfly); },
  frame(s, dt, me) {
    const V = s.juice.rvbfly, C = s.camp, R = s.pageHud, canvas = s.game && s.game.canvas, now = (s.time && s.time.now) || 0; if (!V) return;
    const ms = V.last > 0 ? Math.max(0, now - V.last) : 0; V.last = now;
    const ok = typeof rvbOn === 'function' && rvbOn('rvbfly') && typeof document !== 'undefined' && s.mode === 'play' && !s.mp && !s.leaving && !(typeof m1scenePaused === 'function' && m1scenePaused(s)) && !!R && !!R.root && !(R.root.style && R.root.style.display === 'none') && !!canvas && typeof canvas.getBoundingClientRect === 'function' && typeof campPageHudSet === 'function';
    const P = ok && !V.F.done && !V.F.over ? rvbFlyStep(V.F, C, C.cockpit ? C.cockpit.input : null, ms) : null;
    if (!P) { rvbFlyHide(V); return; }
    const set = campPageHudSet, mk = campPageHudEl, doc = document;
    if (!V.el || V.root !== R.root) { V.el = mk(doc, 'div', 'ph-p rvb-fly', R.root); V.root = R.root; V.id = ''; }
    if (V.id !== P.id) { // another step: its caps and its word
      while (V.el.firstChild) V.el.removeChild(V.el.firstChild);
      P.caps.forEach(c => { mk(doc, 'span', 'ph-k', V.el).textContent = c; }); mk(doc, 'b', '', V.el).textContent = P.label;
      if (P.label2) { mk(doc, 'i', '', V.el).textContent = '·'; P.caps2.forEach(c => { mk(doc, 'span', 'ph-k', V.el).textContent = c; }); mk(doc, 'b', '', V.el).textContent = P.label2; }
      V.id = P.id;
    }
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : 1280); if (!(k > 0)) return;
    const tk = typeof rvbTextK === 'function' ? rvbTextK() : 1;
    set(V.el, 'display', ''); set(V.el, 'fontSize', Math.round(k * tk * 1000) / 100 + 'px'); V.up = true;
    const sh = V.el.offsetHeight || 34 * k, sw = V.el.offsetWidth || 220 * k; let top = r.height - 58 * k - sh; // (the quiet screen's start line stands here when these are done: src/campquietdraw.js campQuietStartPaint)
    const TR = typeof campPageHudTalkRect === 'function' ? campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0) : null;
    if (TR && typeof campKeyStripUnder === 'function' && campKeyStripUnder(TR, { left: r.width / 2, top }, sw, sh, k)) top = (TR.y - TR.h / 2) * k - 10 * k - sh;
    set(V.el, 'left', Math.round(r.width / 2) + 'px'); set(V.el, 'top', Math.max(0, Math.round(top)) + 'px');
  }
});
