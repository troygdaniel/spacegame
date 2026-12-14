// ---------- Key 0, the picture: the gas jets and the small panel (Troy, 14 Dec 2026; the rules are src/campdock0.js) ----------
// THE JETS: each of campDock0Puffs is a short white-blue line that leaves the hull and thins out, with a dot of gas at its end: on Hale's fighter as the autopilot turns, slows, slides and settles him into the bay,
// behind him for a moment as he leaves, and at the cruiser's door as the launch deck comes down and the door opens. With reduced motion they are drawn steady (no flicker is added here: the beat is the rule's).
// THE PANEL: at the foot of the window, in the middle: DOCKING and one line (waiting, cleared, the autopilot and how to take the stick back), or PRE-LAUNCH CHECKS with its four rows, each with its own key (done, doing, open, waiting)
// and the key of the next one. A piece of src/campjuice.js for its frame hook only: nothing is written to the sim. Off with the switch (CAMP.flags.dock0, ?dock0=0) and with ?juice=0.
// THE VIEW: the camera's wished zoom eases in on the dock and back (campDock0Zoom, campDock0ZoomEase: the rules); a zoom key he presses meanwhile is his.
//   campDock0PanelRect(rows, ox, oy)   PURE: the panel's rectangle in the canvas HUD's 1280 by 720 numbers
const CAMPDOCK0DRAW = { color: 0xd8f0ff, tip: 0x9fd8ff, w: 300, rowH: 18, pad: 9, bottom: 18, depth: 40, ink: 0x04101c, edge: 0xc9a3ff, head: '#c9a3ff', done: '#6dff9c', run: '#ffd37a', open: '#e8f6ff', wait: '#6f8aa0', hint: '#9fe9ff' };
function campDock0PanelRect(rows, ox, oy) { const K = CAMPDOCK0DRAW, h = K.pad * 2 + K.rowH * ((rows | 0) + 2); return { x: Math.round((W - K.w) / 2), y: H + (+oy || 0) - K.bottom - h, w: K.w, h }; }
campJuicePart({
  id: 'dock0', flag: 'dock0',
  reset(s) { s.juice.dock0 = null; s.juice.dock0z = {}; },
  idle(s) { const V = s && s.juice && s.juice.dock0; if (V && V.on) { V.on = false; V.key = ''; [V.g, V.head, V.hint].concat(V.rows).forEach(o => { if (o && o.setVisible) o.setVisible(false); }); } },
  frame(s, dt, me, g) {
    const C = s.camp, K = CAMPDOCK0DRAW; if (typeof campDock0Puffs !== 'function') return;
    if (s.mode === 'play' && g && typeof g.lineBetween === 'function') { // the jets, in the world
      const z = campJuiceUnit(s);
      campDock0Puffs(C).forEach(p => {
        const ex = p.x + Math.cos(p.a) * p.len, ey = p.y + Math.sin(p.a) * p.len, mx = (p.x + ex) / 2, my = (p.y + ey) / 2;
        g.lineStyle(p.w * z, K.color, p.alpha); g.lineBetween(p.x, p.y, mx, my);
        g.lineStyle(p.w * 1.8 * z, K.tip, p.alpha * 0.45); g.lineBetween(mx, my, ex, ey);
        if (typeof g.fillCircle === 'function') { g.fillStyle(K.tip, p.alpha * 0.3); g.fillCircle(ex, ey, p.w * 1.6 * z); }
      });
    }
    if (typeof CAMZOOM === 'object' && CAMZOOM && typeof campDock0ZoomEase === 'function' && s.mode === 'play' && !s.mp) { // THE VIEW: in on the dock, and back to his own zoom after (the camera's own wished zoom, src/camzoom.js: its limits and its ease are the camera's)
      const Z = s.juice.dock0z || (s.juice.dock0z = {}), t = campDock0Zoom(C, Z.on ? Z.back : CAMZOOM.want), w = campDock0ZoomEase(Z, t > 0 ? Math.min(t, CAMZOOM.max) : 0, CAMZOOM.want, dt);
      if (w != null) CAMZOOM.want = w;
    }
    if (!s.add || typeof s.add.text !== 'function' || typeof s.add.graphics !== 'function') return;
    const M = s.mode === 'play' && !s.mp && typeof campDock0Panel === 'function' ? campDock0Panel(C) : null;
    let V = s.juice.dock0;
    if (!M) { if (V && V.on) this.idle(s); return; }
    if (!V) {
      const mk = (o, d) => o.setScrollFactor(0).setDepth(K.depth + d), tx = (size, color, bold) => mk(s.add.text(0, 0, '', uiFont(size, color, bold ? { fontStyle: 'bold' } : undefined)), 2);
      V = s.juice.dock0 = { on: false, key: '', g: mk(s.add.graphics(), 0), head: tx(14, K.head, true), hint: tx(13, K.hint), rows: CAMPDOCK0.steps.map(() => tx(13, K.wait)) };
    }
    const R = campDock0PanelRect(M.rows.length, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0), key = M.key + '|' + M.hint + '|' + R.x + '|' + R.y;
    if (V.on && V.key === key) return;
    V.on = true; V.key = key;
    V.g.clear().setVisible(true); V.g.fillStyle(K.ink, 0.85).fillRoundedRect(R.x, R.y, R.w, R.h, 6); V.g.lineStyle(1, K.edge, 0.55).strokeRoundedRect(R.x, R.y, R.w, R.h, 6);
    let y = R.y + K.pad; const x = R.x + K.pad + 4;
    V.head.setText(M.head).setPosition(x, y).setVisible(true); y += K.rowH;
    V.rows.forEach((t, i) => { const r = M.rows[i]; if (!r) { t.setVisible(false); return; } t.setText((r.state === 'done' ? '[x] ' : r.state === 'run' ? '[>] ' : '[ ] ') + r.text).setColor(K[r.state] || K.wait).setPosition(x, y).setVisible(true); y += K.rowH; });
    V.hint.setText(M.hint).setPosition(x, y).setVisible(!!M.hint);
  }
});
