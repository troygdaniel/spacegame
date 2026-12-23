// ---------- EVERY HIT ON HIS FIGHTER IS FELT, AND A BADLY HURT ONE LOOKS IT: the picture (Troy, 21 Dec 2026: "need more visual cues that hale is sufferning damage") ----------
// WHAT is shown is src/camphurtcues.js's answer (pure, tests/hurtcues.mjs); this file only draws it, as one of the feel pieces (src/campjuice.js: it hears the sim's events and is called once a frame):
//   on the pieces' own Graphics (ADD, over the ships; cleared every frame by the hook): the ship's flash, the sparks, the hull arc under the ship, the red glow of a badly hurt ship;
//   one element of the page over the flight for the red at the window's edge (in the page HUD's root, under its panels, as src/campjuiceedge.js's glow is: it takes no pointer, hides with the HUD under a card
//   and goes with it; no page HUD, no red edge);
//   the camera's own shake, by the size of the hit. THE SHAKE OF A HIT ON HIS FIGHTER IS THIS FILE'S while the piece is on: the scene asks campHurtCuesOwnsShake before its own 90 ms shake, so
//   CAMP.hurtcues.shake.k = 0 is no shake at all, and ?hurtcues=0 is the scene's shake as it was.
// HOW BIG A HIT WAS is read off his hull: the 'hit' event carries no number, so the piece keeps the hull it saw last frame and the event's drop from it is the hit (several hits in one frame: the first has it all).
// THE PICTURE ONLY: the event (hull, a: the way the shot came from) and his hull, place and size are read; nothing of the sim is written and none of its random numbers is read (the sparks' spread is
// campHurtCuesJit of their own count; the camera's shake is Phaser's own). Nothing is made per frame: the sparks are a ring of CAMP.hurtcues.sparks.cap records made at the reset, the answers are written into one object,
// and the element's style is written only when its number changed. The clock is the scene's own (it runs on while the battle's pace is slowed).
// Switch: CAMP.flags.hurtcues, ?hurtcues=0, and ?juice=0 with the rest of the feel pieces.
//   campHurtCuesCss(bx, by)       PURE: the element's background for a lean (bx, by: -1 to 1, toward the shooter)
//   campHurtCuesOwnsShake(s, e)   is the shake of this hit this piece's (the scene then leaves its own out)
const campHurtCuesClock = s => (s && s.time && typeof s.time.now === 'number' ? s.time.now : s && s.camp ? s.camp.t : 0);
function campHurtCuesCss(bx, by) { // clear in the middle, red toward the border; the clear middle moves AWAY from the side of the shot, so that side is the reddest
  const V = CAMP.hurtcues.vig, c = V.color, x = Math.round(50 - (+bx || 0) * V.bias), y = Math.round(50 - (+by || 0) * V.bias);
  return 'radial-gradient(ellipse 76% 76% at ' + x + '% ' + y + '%, rgba(' + c + ',0) 50%, rgba(' + c + ',.5) 80%, rgba(' + c + ',.95) 100%)';
}
function campHurtCuesEl(s, Q) { // the one element, made when first needed; the root remembers it, so a battle started again on the same root finds it and makes no second one
  const root = s && s.pageHud && s.pageHud.root; if (!root || typeof root.appendChild !== 'function' || !root.ownerDocument || typeof root.ownerDocument.createElement !== 'function') return null;
  if (Q.el && Q.el.parentNode === root) return Q.el;
  let el = root._hurtCuesEl && root._hurtCuesEl.parentNode === root ? root._hurtCuesEl : null;
  if (!el) {
    el = root.ownerDocument.createElement('div'); if (!el || !el.style) return null;
    el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0';
    if (typeof root.insertBefore === 'function' && root.firstChild) root.insertBefore(el, root.firstChild); else root.appendChild(el); // (first: under the HUD's own panels)
    root._hurtCuesEl = el;
  }
  Q.el = el; Q.op = -1; Q.bg = -1; return el;
}
function campHurtCuesEdge(s, Q, A) { // the red at the window's edge: its strength and its lean, written only when they changed
  const op = Math.round((A ? A.vig : 0) * 100);
  if (op <= 0) { if (Q.el && Q.op !== 0) { Q.el.style.opacity = '0'; Q.op = 0; } return; }
  const el = campHurtCuesEl(s, Q); if (!el) return;
  const bias = +CAMP.hurtcues.vig.bias || 0, qx = Math.round(A.bx * bias), qy = Math.round(A.by * bias), bg = (qx + 100) * 1000 + (qy + 100);
  if (bg !== Q.bg) { el.style.background = campHurtCuesCss(bias ? qx / bias : 0, bias ? qy / bias : 0); Q.bg = bg; }
  if (op !== Q.op) { el.style.opacity = String(op / 100); Q.op = op; }
}
function campHurtCuesQuiet(s) { const Q = s && s.juice && s.juice.cues; if (!Q) return; campHurtCuesEdge(s, Q, null); for (let i = 0; i < Q.sparks.length; i++) Q.sparks[i].t0 = -1e9; }
function campHurtCuesOwnsShake(s, e) {
  if (!s || !e || !s.juice || s.juice.ok !== true || !s.juice.cues || typeof campHurtCuesOn !== 'function' || !campHurtCuesOn() || !campJuiceOn('hurtcues')) return false;
  const p = CAMPJUICE.parts.find(q => q.id === 'hurtcues'), me = campJuiceMe(s.camp);
  return !!p && !p.dead && !!me && e.id === me.id;
}
campJuicePart({
  id: 'hurtcues', flag: 'hurtcues',
  reset(s) {
    const cap = typeof CAMP === 'object' && CAMP && CAMP.hurtcues && CAMP.hurtcues.sparks ? Math.max(0, Math.min(64, CAMP.hurtcues.sparks.cap | 0)) : 0, sparks = [];
    for (let i = 0; i < cap; i++) sparks.push({ t0: -1e9, a: 0, far: 0 });
    s.juice.cues = { S: campHurtCuesNew(), A: campHurtCuesZero({}), sparks, si: 0, el: null, op: -1, bg: -1 };
    campHurtCuesEdge(s, s.juice.cues, null);
    const old = s.pageHud && s.pageHud.root && s.pageHud.root._hurtCuesEl; if (old && old.style) old.style.opacity = '0'; // a battle started again: no red left from the last one
  },
  event(s, e, me) {
    const Q = s.juice.cues; if (!Q || !me || e.type !== 'hit' || e.id !== me.id || !campHurtCuesOn() || s.mode !== 'play') return;
    const S = Q.S, now = campHurtCuesClock(s), still = campJuiceStill();
    const share = S.id === me.id && me.maxHp > 0 ? Math.max(0, S.hp - me.hp) / me.maxHp : 0; S.id = me.id; S.hp = me.hp; // how much of the whole hull this hit took
    const cue = campHurtCuesHit(S, now, share, e.a, !!e.hull, still);
    if (cue.shakePx > 0) { const cam = s.cameras && s.cameras.main; if (cam && typeof cam.shake === 'function') cam.shake(cue.shakeMs, cue.shakePx / (cam.width > 0 ? cam.width : 1280), true); }
    const P = CAMP.hurtcues.sparks;
    for (let i = 0; i < cue.sparks && Q.sparks.length; i++) { // the oldest records are used again
      const p = Q.sparks[Q.si]; Q.si = (Q.si + 1) % Q.sparks.length;
      const j = campHurtCuesJit(S.n * 31 + i), j2 = campHurtCuesJit(S.n * 17 + i * 7 + 3);
      p.t0 = now; p.a = e.a + j * P.spread; p.far = P.far * (0.55 + 0.45 * (j2 * 0.5 + 0.5)) * (0.7 + 0.3 * cue.k);
    }
  },
  frame(s, dt, me, g) {
    const Q = s.juice.cues; if (!Q) return;
    if (!me || s.mode !== 'play' || !campHurtCuesOn()) { campHurtCuesQuiet(s); if (!me) Q.S.id = ''; return; }
    const S = Q.S, K = CAMP.hurtcues, now = campHurtCuesClock(s), still = campJuiceStill();
    if (S.id !== me.id) { const cue = S.cue; Q.S = campHurtCuesNew(); Q.S.cue = cue; Q.S.id = me.id; } // another fighter (a new one after a pod): nothing of the last one's hits
    Q.S.hp = me.hp; // the hull the next hit is measured from (the events of a frame are heard before this)
    const A = campHurtCuesAt(Q.S, now, me.maxHp > 0 ? me.hp / me.maxHp : 1, still, Q.A);
    campHurtCuesEdge(s, Q, A);
    if (!g) return;
    const z = campJuiceUnit(s), len = typeof slookMarkLen === 'function' ? slookMarkLen(s, me) : (CAMP.size && CAMP.size.fighter ? CAMP.size.fighter.len : 22), x = me.x, y = me.y;
    if (A.glow > 0) { g.fillStyle(K.flash.colorRed, A.glow * 0.5); g.fillCircle(x, y, len * K.glow.r); g.fillStyle(K.flash.colorRed, A.glow); g.fillCircle(x, y, len * K.glow.r * 0.6); } // badly hurt: the ship beats red
    if (A.flash > 0) { g.fillStyle(A.flashColor, A.flash * 0.5); g.fillCircle(x, y, len * K.flash.r); g.fillStyle(A.flashColor, A.flash); g.fillCircle(x, y, len * K.flash.r * 0.62); } // the hit: white, then red
    if (A.read > 0 && !(typeof campOwnBarsUp === 'function' && campOwnBarsUp(s))) { // (while his two bars are up under the ship, src/campownbarsdraw.js, they say it and the arc is left out: CAMP.flags.ownbars) // the hull arc under the ship: a faint track its whole length, the hull's share of it in its colour, white for a moment after a hit
      const R = K.readout, rad = Math.max(len * R.r, R.min * z), frac = Math.max(0, Math.min(1, me.maxHp > 0 ? me.hp / me.maxHp : 1)), a0 = Math.PI / 2 + R.span / 2, segs = 12, lit = Math.max(1, Math.round(segs * frac));
      for (let k = 0; k < segs; k++) {
        const b0 = a0 - R.span * k / segs, b1 = a0 - R.span * (k + 1) / segs, on = k < lit;
        g.lineStyle(R.w * z, on ? (A.readFlash > 0.5 ? 0xffffff : A.readColor) : 0x6a7684, on ? A.read : A.read * 0.35);
        g.lineBetween(x + Math.cos(b0) * rad, y + Math.sin(b0) * rad, x + Math.cos(b1) * rad, y + Math.sin(b1) * rad);
      }
    }
    if (!still) { // the sparks: short streaks that fly out from the side the shot came from
      const P = K.sparks, r0 = len * 0.4;
      for (let i = 0; i < Q.sparks.length; i++) {
        const p = Q.sparks[i], age = now - p.t0; if (!(age >= 0) || age >= P.ms) continue;
        const q = age / P.ms, e = 1 - (1 - q) * (1 - q), d1 = r0 + p.far * z * e, d0 = r0 + p.far * z * e * 0.6, c = Math.cos(p.a), n = Math.sin(p.a);
        g.lineStyle(P.w * z, P.color, P.a * (1 - q)); g.lineBetween(x + c * d0, y + n * d0, x + c * d1, y + n * d1);
      }
    }
  },
  idle(s) { campHurtCuesQuiet(s); }
});
