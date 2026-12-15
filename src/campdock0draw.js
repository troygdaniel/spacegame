// ---------- Key 0, the picture: his fighter on the cruiser, the gas jets and the small panel (Troy, 14 Dec 2026; the rules are src/campdock0.js) ----------
// NOTHING IS DRAWN ON OR ROUND THE CRUISER (Troy, 14 Dec 2026, on the lit pad and the doors this file once drew: "this is ugly... never this"): no pad, no box, no outline, no cross, no lamp, no door, no veil.
// She looks exactly as she did before this file. What it draws in the world is campDock0DrawList: the gas jets on HIS hull, and no other shape.
// HIS FIGHTER ON HER: his own sprite is put over her picture (a fighter of ours is drawn under the cruiser otherwise) and drawn SMALL, a fifth of her picture's length (CAMPDOCK0.deckLen: a fighter on a carrier;
// eased in over the last of the way home and back out as he clears her: campDock0SpriteScale, from the two pictures' own lengths); on the lift it is drawn smaller and fades as he sinks into her
// hull (campDock0Sprite: its scale and alpha); coming up it is the same played back. His sprite is given back as it was (its layer, its size, its alpha) the moment he is off her.
// THE JETS: each of campDock0Puffs is a short white-blue line that leaves his hull and thins out, with a dot of gas at its end.
// THE PANEL: the menu (its heading, its rows with the lit one marked, the keys), or one line of where he is. It stands ABOVE the bar block of the ship he flies (the S and H bars in the middle of the foot of the
// screen, src/camphealth.js campHealthGeom, and the target's bars under them): campDock0PanelRect is in that block's own numbers, at every bar size, so the two never touch.
// THE VIEW: the camera's wished zoom eases in on the dock and back (campDock0Zoom, campDock0ZoomEase: the rules); a zoom key he presses meanwhile is his.
// A piece of src/campjuice.js for its frame hook only: nothing is written to the sim. Off with the switch (CAMP.flags.dock0, ?dock0=0) and with ?juice=0.
//   campDock0DrawList(C)        PURE: every shape this file draws in the world now: [{ shape: 'jet', kind, x, y, a, len, w, alpha }] (jets only)
//   campDock0PanelRect(rows)    PURE: the panel's rectangle { x, y, w, h } (its corner), in the bar block's numbers (the 1280 by 720 screen)
const CAMPDOCK0DRAW = { color: 0xd8f0ff, tip: 0x9fd8ff, w: 392, rowH: 18, pad: 9, above: 14, depth: 40, shipDepth: 6, ink: 0x04101c, edge: 0xc9a3ff, head: '#c9a3ff', done: '#6dff9c', run: '#ffd37a', open: '#b9cbd8', sel: '#ffffff', hint: '#9fe9ff' }; // (w: the menu's line of keys is 360 px long and must stay inside the box; above: px kept clear between the panel's foot and the top of his bar block)
const campDock0DrawList = C => (typeof campDock0Puffs === 'function' ? campDock0Puffs(C) : []).map(p => Object.assign({ shape: 'jet' }, p));
function campDock0PanelRect(rows) {
  const K = CAMPDOCK0DRAW, h = K.pad * 2 + K.rowH * ((rows | 0) + 2), Wd = typeof W === 'number' ? W : 1280, Hd = typeof H === 'number' ? H : 720;
  const G = typeof campHealthGeom === 'function' ? campHealthGeom(typeof campHealthSize === 'function' ? campHealthSize() : 1, 'left') : { y: Hd - 120 };
  return { x: Math.round((Wd - K.w) / 2), y: Math.max(8, G.y - K.above - h), w: K.w, h };
}
campJuicePart({
  id: 'dock0', flag: 'dock0',
  reset(s) { s.juice.dock0 = null; s.juice.dock0z = {}; s.juice.dock0sp = null; },
  hide(s) { const V = s.juice.dock0; if (V && V.on) { V.on = false; V.key = ''; [V.g, V.head, V.hint].concat(V.rows).forEach(o => { if (o && o.setVisible) o.setVisible(false); }); } },
  idle(s) { if (!s || !s.juice) return; this.hide(s); this.giveBack(s); },
  giveBack(s) { // his sprite is as it was: its layer, its size, its alpha
    const Q = s.juice.dock0sp; if (!Q) return; const sp = s.sp && s.sp[Q.id];
    if (sp && sp.active !== false) { if (sp.setDepth) sp.setDepth(Q.depth); if (sp.setScale) sp.setScale(Q.sx, Q.sy); if (sp.setAlpha) sp.setAlpha(Q.alpha); }
    s.juice.dock0sp = null;
  },
  frame(s, dt, me, g) {
    const C = s.camp, K = CAMPDOCK0DRAW; if (typeof campDock0Puffs !== 'function') return;
    const play = s.mode === 'play';
    // his own sprite on her: over her picture, and smaller and fading on the lift
    const S = play && typeof campDock0Sprite === 'function' ? campDock0Sprite(C) : null, sp = S && s.sp ? s.sp[S.id] : null, Q = s.juice.dock0sp;
    if (Q && (!sp || Q.id !== S.id)) this.giveBack(s);
    if (sp && sp.setScale && sp.setAlpha && sp.setDepth) {
      const B = s.juice.dock0sp || (s.juice.dock0sp = { id: S.id, depth: sp.depth, sx: sp.scaleX, sy: sp.scaleY, alpha: sp.alpha, mx: null });
      if (B.mx !== null && Math.abs(sp.scaleX - B.mx) > 1e-9) { B.sx = sp.scaleX; B.sy = sp.scaleY; } // the scene put his sprite back at its own scale this frame (a look that sizes it every frame, a zoom step): that is the size to start from
      const her = s.sp && C.carrier ? s.sp[C.carrier.id] : null, len = o => (o ? Math.max(Math.abs(o.width * o.scaleX) || 0, Math.abs(o.height * o.scaleY) || 0) : 0);
      const k = campDock0SpriteScale(S, Math.max(Math.abs(sp.width * B.sx) || 0, Math.abs(sp.height * B.sy) || 0), len(her)); // a fighter on a carrier: his picture is CAMPDOCK0.deckLen of hers
      sp.setDepth(K.shipDepth); sp.setScale(B.sx * k, B.sy * k); B.mx = sp.scaleX; sp.setAlpha(B.alpha * Math.max(0, S.alpha));
    }
    if (play && g && typeof g.lineBetween === 'function') { // the jets, in the world: the only shapes
      const z = campJuiceUnit(s);
      campDock0DrawList(C).forEach(p => {
        const ex = p.x + Math.cos(p.a) * p.len, ey = p.y + Math.sin(p.a) * p.len, mx = (p.x + ex) / 2, my = (p.y + ey) / 2;
        g.lineStyle(p.w * z, K.color, p.alpha); g.lineBetween(p.x, p.y, mx, my);
        g.lineStyle(p.w * 1.8 * z, K.tip, p.alpha * 0.45); g.lineBetween(mx, my, ex, ey);
      });
    }
    if (typeof CAMZOOM === 'object' && CAMZOOM && typeof campDock0ZoomEase === 'function' && play && !s.mp) { // THE VIEW: in on the dock, and back to his own zoom after (the camera's own wished zoom, src/camzoom.js: its limits and its ease are the camera's)
      const Z = s.juice.dock0z || (s.juice.dock0z = {}), t = campDock0Zoom(C, Z.on ? Z.back : CAMZOOM.want), w = campDock0ZoomEase(Z, t > 0 ? Math.min(t, CAMZOOM.max) : 0, CAMZOOM.want, dt);
      if (w != null) CAMZOOM.want = w;
    }
    if (!s.add || typeof s.add.text !== 'function' || typeof s.add.graphics !== 'function') return;
    const M = play && !s.mp && typeof campDock0Panel === 'function' ? campDock0Panel(C) : null;
    let V = s.juice.dock0;
    if (!M) { this.hide(s); return; }
    if (!V) {
      const mk = (o, d) => o.setScrollFactor(0).setDepth(K.depth + d), tx = (size, color, bold) => mk(s.add.text(0, 0, '', uiFont(size, color, bold ? { fontStyle: 'bold' } : undefined)), 2);
      V = s.juice.dock0 = { on: false, key: '', g: mk(s.add.graphics(), 0), head: tx(14, K.head, true), hint: tx(13, K.hint), rows: [0, 1, 2, 3].map(() => tx(14, K.open)) };
    }
    const R = campDock0PanelRect(M.rows.length), key = M.key + '|' + M.hint + '|' + R.x + '|' + R.y;
    if (V.on && V.key === key) return;
    V.on = true; V.key = key;
    V.g.clear().setVisible(true); V.g.fillStyle(K.ink, 0.88).fillRoundedRect(R.x, R.y, R.w, R.h, 6); V.g.lineStyle(1, K.edge, 0.55).strokeRoundedRect(R.x, R.y, R.w, R.h, 6);
    let y = R.y + K.pad; const x = R.x + K.pad + 4;
    V.head.setText(M.head).setPosition(x, y).setVisible(true); y += K.rowH;
    V.rows.forEach((t, i) => { const r = M.rows[i]; if (!r) { t.setVisible(false); return; } t.setText((r.state === 'sel' ? '> ' : '   ') + r.text + (r.done ? '  [done]' : r.state === 'run' ? '  ...' : '')).setColor(K[r.state] || K.open).setPosition(x, y).setVisible(true); y += K.rowH; });
    V.hint.setText(M.hint).setPosition(x, y).setVisible(!!M.hint);
  }
});
