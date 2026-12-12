// ---------- A hit that gets through to your hull glows red at the edge of the screen it came from (card space-game-night-round4-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Before: a hit on the hull of the fighter he flies blinked the ship red, shook and (since the polish pass) shoved the view: he knew THAT he was hurt, and had to read the small ship in the middle to know from where; nothing
// grew more urgent as the hull ran down (the feel log's row 9 asked for a low-hull warning and left it as a tone nobody could set by ear).
// Now each hit that gets through to his hull lights a soft red glow on the edge of the window, on the side the shot came from, that fades in about a third of a second. It is stronger and stays longer the less hull he
// has left, so a fighter in trouble has red at its edges all through a fight. A hit his shield took whole has none (the shield's arc says that one: src/campjuiceshield.js).
// The picture only (src/campjuice.js): the sim's 'hit' event is read (hull: it got through; a: the way it came from) and the fighter's own hull; nothing is written. The glow is one element of the page over the flight
// (in the page HUD's own root, src/camppagehud.js: no page HUD, no glow), it takes no pointer, and it is a change of colour and not a movement, so it stays with reduced motion. No sound.
// Switch: CAMP.flags.hurtedge (the N panel, View), ?hurtedge=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceEdgeAt(a)            PURE: where on the window's border the glow sits for a hit that came from the angle a (the event's own, toward the shooter): { x, y } in percent of the window; null with no angle
//   campJuiceEdgeLook(frac)       PURE: how strong and how long for a hull at `frac` of its whole (0 to 1): { a (opacity), ms }
//   campJuiceEdgeCss(p)           PURE: the glow's background for a place p
const CAMPJEDGE = {
  a: [0.42, 0.85],                           // the glow's strength with the hull whole, and with it nearly gone
  ms: [300, 620],                            // how long it takes to fade: hull whole, hull nearly gone
  low: 0.3,                                  // under this share of the hull it is at its strongest and longest
  gap: 90,                                   // ms: a hit this soon after the last glow began does not start another (a burst is one glow)
  r: 46,                                     // the glow's radius, in hundredths of the window's smaller side
  color: '255,77,109'                        // the red of the game's own warnings (the 'CRUISER UNDER ATTACK' line)
};
function campJuiceEdgeAt(a) {
  if (typeof a !== 'number' || !isFinite(a)) return null;
  const c = Math.cos(a), n = Math.sin(a), t = Math.min(50 / Math.max(1e-6, Math.abs(c)), 50 / Math.max(1e-6, Math.abs(n))); // out from the middle along the way to the shooter, to the window's border
  return { x: Math.round((50 + c * t) * 10) / 10, y: Math.round((50 + n * t) * 10) / 10 };
}
function campJuiceEdgeLook(frac) {
  const K = CAMPJEDGE, f = Math.max(0, Math.min(1, +frac || 0)), k = f <= K.low ? 1 : 1 - (f - K.low) / (1 - K.low); // 0 with the hull whole, 1 at `low` and under
  return { a: K.a[0] + (K.a[1] - K.a[0]) * k, ms: Math.round(K.ms[0] + (K.ms[1] - K.ms[0]) * k) };
}
const campJuiceEdgeCss = p => 'radial-gradient(circle ' + CAMPJEDGE.r + 'vmin at ' + p.x + '% ' + p.y + '%, rgba(' + CAMPJEDGE.color + ',1) 0, rgba(' + CAMPJEDGE.color + ',.45) 38%, rgba(' + CAMPJEDGE.color + ',0) 100%)';
function campJuiceEdgeAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]hurtedge=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campJuiceEdgeEl(s, Q) { // the one element, made when first needed, in the page HUD's root (it goes when the root goes)
  const root = s && s.pageHud && s.pageHud.root; if (!root || typeof root.appendChild !== 'function' || !root.ownerDocument || typeof root.ownerDocument.createElement !== 'function') return null;
  if (Q.el && Q.el.parentNode === root) return Q.el;
  const el = root.ownerDocument.createElement('div'); if (!el || !el.style) return null;
  el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0';
  if (typeof root.insertBefore === 'function' && root.firstChild) root.insertBefore(el, root.firstChild); else root.appendChild(el); // (first: under the HUD's own panels)
  Q.el = el; return el;
}
campJuicePart({
  id: 'hurtedge', flag: 'hurtedge',
  reset(s) { s.juice.edge = { el: null, at: -1e9, n: 0 }; },
  event(s, e, me) {
    const Q = s.juice.edge, C = s.camp, K = CAMPJEDGE; if (!Q || !me || e.type !== 'hit' || !e.hull || e.id !== me.id || campJuiceEdgeAddrOff()) return;
    const p = campJuiceEdgeAt(e.a); if (!p || (C.t - Q.at >= 0 && C.t - Q.at < K.gap)) return;
    const el = campJuiceEdgeEl(s, Q); if (!el || typeof el.animate !== 'function') return;
    const L = campJuiceEdgeLook(me.maxHp > 0 ? me.hp / me.maxHp : 1);
    Q.at = C.t; Q.n++;
    el.style.background = campJuiceEdgeCss(p);
    try { if (Q.anim && typeof Q.anim.cancel === 'function') Q.anim.cancel(); Q.anim = el.animate([{ opacity: L.a }, { opacity: 0 }], { duration: L.ms, easing: 'ease-out' }); } catch (err) { Q.anim = null; }
  },
  idle(s) { const Q = s.juice && s.juice.edge; if (Q && Q.anim) { try { if (typeof Q.anim.cancel === 'function') Q.anim.cancel(); } catch (e) { /* gone */ } Q.anim = null; } }
});
