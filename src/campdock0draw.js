// ---------- Key 0, the picture: the flight deck's pad, the lift, the gas jets and the small panel (Troy, 14 Dec 2026; the rules are src/campdock0.js) ----------
// THE PAD: a lit landing pad on top of the cruiser's hull (campDock0Pad: where, how big, turned with her): a dark plate, a pale edge, a cross, four corner lamps that beat while he is coming in or going out.
// THE LIFT, in the flight's own top-down view, no cut: as the pad sinks his fighter is drawn smaller and darker (its own sprite, scaled about the pad; a dark veil over it), the pad's edge dims, then two hull
// doors slide in from the sides and meet over it; in the hangar the doors stay shut with a thin seam. Raise to flight deck is the same played back.
// THE JETS: each of campDock0Puffs is a short white-blue line that leaves the hull and thins out, with a dot of gas at its end.
// THE PANEL: at the foot of the window, in the middle: the menu (its heading, its rows with the lit one marked, the keys), or one line of where he is (DOCKING, FLIGHT DECK, LIFT, HANGAR).
// THE VIEW: the camera's wished zoom eases in on the dock and back (campDock0Zoom, campDock0ZoomEase: the rules); a zoom key he presses meanwhile is his.
// A piece of src/campjuice.js for its frame hook only: nothing is written to the sim. Off with the switch (CAMP.flags.dock0, ?dock0=0) and with ?juice=0.
//   campDock0PanelRect(rows, ox, oy)   PURE: the panel's rectangle in the canvas HUD's 1280 by 720 numbers
//   campDock0Doors(pad)                PURE: the two doors now, in the pad's own frame (x along the cruiser's nose, y to her right): [{ x, y, w, h }] (none while they are open)
const CAMPDOCK0DRAW = { color: 0xd8f0ff, tip: 0x9fd8ff, w: 320, rowH: 18, pad: 9, bottom: 18, depth: 40, ink: 0x04101c, edge: 0xc9a3ff, head: '#c9a3ff', done: '#6dff9c', run: '#ffd37a', open: '#b9cbd8', sel: '#ffffff', hint: '#9fe9ff',
  padDepth: 5.5, shipDepth: 6, liftDepth: 6.6, plate: 0x0b1626, rim: 0xbfe6ff, lamp: 0x7af0c8, lampHot: 0xffd37a, door: 0x1a2634, doorEdge: 0x5f7890, seam: 0x04101c };
function campDock0PanelRect(rows, ox, oy) { const K = CAMPDOCK0DRAW, h = K.pad * 2 + K.rowH * ((rows | 0) + 2); return { x: Math.round((W - K.w) / 2), y: H + (+oy || 0) - K.bottom - h, w: K.w, h }; }
function campDock0Doors(pad) { // two plates, one from each side (her left and her right), each covering half the pad when shut
  if (!pad || !(pad.doors > 0)) return [];
  const r = pad.r * 1.15, w = r * 2, h = r * pad.doors;
  return [{ x: -r, y: -r, w, h }, { x: -r, y: r - h, w, h }];
}
campJuicePart({
  id: 'dock0', flag: 'dock0',
  reset(s) { s.juice.dock0 = null; s.juice.dock0z = {}; s.juice.dock0g = null; s.juice.dock0sp = null; s.juice.dock0d = null; },
  idle(s) {
    const J = s && s.juice; if (!J) return; const V = J.dock0;
    if (V && V.on) { V.on = false; V.key = ''; [V.g, V.head, V.hint].concat(V.rows).forEach(o => { if (o && o.setVisible) o.setVisible(false); }); }
    if (J.dock0g) { J.dock0g.pad.clear(); J.dock0g.lift.clear(); }
    this.unshrink(s); this.undepth(s);
  },
  undepth(s) { const Q = s.juice.dock0d; if (!Q) return; const sp = s.sp && s.sp[Q.id]; if (sp && sp.active !== false && sp.setDepth) sp.setDepth(Q.depth); s.juice.dock0d = null; }, // his sprite is back in its own layer (a fighter of ours is drawn UNDER the cruiser's picture: on the pad he is lifted over it)
  unshrink(s) { const Q = s.juice.dock0sp; if (!Q) return; const sp = s.sp && s.sp[Q.id]; if (sp && sp.active !== false && sp.setScale) sp.setScale(Q.sx, Q.sy); s.juice.dock0sp = null; }, // his sprite is its own size again
  frame(s, dt, me, g) {
    const C = s.camp, K = CAMPDOCK0DRAW; if (typeof campDock0Puffs !== 'function' || !s.add || typeof s.add.graphics !== 'function') return;
    const play = s.mode === 'play';
    // the pad and the lift, in the world: the pad over the cruiser's picture and under his fighter, the veil and the doors over him
    let G = s.juice.dock0g; if (!G || (G.pad.active === false && !G.pad.scene)) G = s.juice.dock0g = { pad: s.add.graphics().setDepth(K.padDepth), lift: s.add.graphics().setDepth(K.liftDepth) };
    G.pad.clear(); G.lift.clear();
    const P = play && typeof campDock0Pad === 'function' ? campDock0Pad(C) : null;
    if (P) {
      const ci = Math.cos(P.rot), si = Math.sin(P.rot), at = (x, y) => [P.x + ci * x - si * y, P.y + si * x + ci * y], r = P.r * (1 - 0.12 * P.sink), dim = 1 - 0.55 * P.sink;
      const quad = (gg, x, y, w, h) => { const a = at(x, y), b = at(x + w, y), c2 = at(x + w, y + h), d = at(x, y + h); gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.lineTo(c2[0], c2[1]); gg.lineTo(d[0], d[1]); gg.closePath(); };
      G.pad.fillStyle(K.plate, 0.9); quad(G.pad, -r, -r, 2 * r, 2 * r); G.pad.fillPath();
      G.pad.lineStyle(1.5, K.rim, 0.8 * dim); quad(G.pad, -r, -r, 2 * r, 2 * r); G.pad.strokePath();
      { const a = at(-r * 0.55, 0), b = at(r * 0.55, 0), c2 = at(0, -r * 0.55), d = at(0, r * 0.55); G.pad.lineStyle(1, K.rim, 0.45 * dim); G.pad.lineBetween(a[0], a[1], b[0], b[1]); G.pad.lineBetween(c2[0], c2[1], d[0], d[1]); }
      const beatOn = !P.lit || campJuiceStill() || (C.t % 500) < 300;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => { const p = at(q[0] * r, q[1] * r); G.pad.fillStyle(P.lit ? K.lampHot : K.lamp, (beatOn ? 0.95 : 0.25) * dim); G.pad.fillCircle(p[0], p[1], 2.2); });
      // his sprite on the lift: smaller as it sinks (put back the moment it is up, or he is gone)
      const sp = P.on && P.id && s.sp ? s.sp[P.id] : null, Q = s.juice.dock0sp, QD = s.juice.dock0d;
      if (QD && (!sp || QD.id !== P.id)) this.undepth(s);
      if (sp && sp.setDepth && !s.juice.dock0d) { s.juice.dock0d = { id: P.id, depth: sp.depth }; sp.setDepth(K.shipDepth); }
      if (Q && (!sp || Q.id !== P.id || !(P.sink > 0))) this.unshrink(s);
      if (sp && P.sink > 0 && sp.setScale) { const B = s.juice.dock0sp || (s.juice.dock0sp = { id: P.id, sx: sp.scaleX, sy: sp.scaleY }), k = 1 - CAMPDOCK0.pad.shrink * P.sink; sp.setScale(B.sx * k, B.sy * k); }
      if (P.sink > 0 && P.on) { G.lift.fillStyle(0x000000, CAMPDOCK0.pad.dark * P.sink); quad(G.lift, -r, -r, 2 * r, 2 * r); G.lift.fillPath(); } // the veil: he is in the shadow of the hull
      campDock0Doors(P).forEach(d => { G.lift.fillStyle(K.door, 1); quad(G.lift, d.x, d.y, d.w, d.h); G.lift.fillPath(); G.lift.lineStyle(1, K.doorEdge, 0.9); quad(G.lift, d.x, d.y, d.w, d.h); G.lift.strokePath(); });
      if (P.doors >= 1) { const a = at(-P.r * 1.15, 0), b = at(P.r * 1.15, 0); G.lift.lineStyle(1, K.seam, 1); G.lift.lineBetween(a[0], a[1], b[0], b[1]); }
    } else { this.unshrink(s); this.undepth(s); }
    if (play && g && typeof g.lineBetween === 'function') { // the jets, in the world
      const z = campJuiceUnit(s);
      campDock0Puffs(C).forEach(p => {
        const ex = p.x + Math.cos(p.a) * p.len, ey = p.y + Math.sin(p.a) * p.len, mx = (p.x + ex) / 2, my = (p.y + ey) / 2;
        g.lineStyle(p.w * z, K.color, p.alpha); g.lineBetween(p.x, p.y, mx, my);
        g.lineStyle(p.w * 1.8 * z, K.tip, p.alpha * 0.45); g.lineBetween(mx, my, ex, ey);
        if (typeof g.fillCircle === 'function') { g.fillStyle(K.tip, p.alpha * 0.3); g.fillCircle(ex, ey, p.w * 1.6 * z); }
      });
    }
    if (typeof CAMZOOM === 'object' && CAMZOOM && typeof campDock0ZoomEase === 'function' && play && !s.mp) { // THE VIEW: in on the dock, and back to his own zoom after (the camera's own wished zoom, src/camzoom.js: its limits and its ease are the camera's)
      const Z = s.juice.dock0z || (s.juice.dock0z = {}), t = campDock0Zoom(C, Z.on ? Z.back : CAMZOOM.want), w = campDock0ZoomEase(Z, t > 0 ? Math.min(t, CAMZOOM.max) : 0, CAMZOOM.want, dt);
      if (w != null) CAMZOOM.want = w;
    }
    if (typeof s.add.text !== 'function') return;
    const M = play && !s.mp && typeof campDock0Panel === 'function' ? campDock0Panel(C) : null;
    let V = s.juice.dock0;
    if (!M) { if (V && V.on) { V.on = false; V.key = ''; [V.g, V.head, V.hint].concat(V.rows).forEach(o => { if (o && o.setVisible) o.setVisible(false); }); } return; }
    if (!V) {
      const mk = (o, d) => o.setScrollFactor(0).setDepth(K.depth + d), tx = (size, color, bold) => mk(s.add.text(0, 0, '', uiFont(size, color, bold ? { fontStyle: 'bold' } : undefined)), 2);
      V = s.juice.dock0 = { on: false, key: '', g: mk(s.add.graphics(), 0), head: tx(14, K.head, true), hint: tx(13, K.hint), rows: [0, 1, 2, 3].map(() => tx(14, K.open)) };
    }
    const R = campDock0PanelRect(M.rows.length, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0), key = M.key + '|' + M.hint + '|' + R.x + '|' + R.y;
    if (V.on && V.key === key) return;
    V.on = true; V.key = key;
    V.g.clear().setVisible(true); V.g.fillStyle(K.ink, 0.88).fillRoundedRect(R.x, R.y, R.w, R.h, 6); V.g.lineStyle(1, K.edge, 0.55).strokeRoundedRect(R.x, R.y, R.w, R.h, 6);
    let y = R.y + K.pad; const x = R.x + K.pad + 4;
    V.head.setText(M.head).setPosition(x, y).setVisible(true); y += K.rowH;
    V.rows.forEach((t, i) => { const r = M.rows[i]; if (!r) { t.setVisible(false); return; } t.setText((r.state === 'sel' ? '> ' : '   ') + r.text + (r.done ? '  [done]' : r.state === 'run' ? '  ...' : '')).setColor(K[r.state] || K.open).setPosition(x, y).setVisible(true); y += K.rowH; });
    V.hint.setText(M.hint).setPosition(x, y).setVisible(!!M.hint);
  }
});
