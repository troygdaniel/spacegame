// ---------- The picture of the fighters going aboard for the slip and coming out of her (the rules are src/slipdock.js) ----------
// Key 0's docking look (src/campdock0draw.js), for every fighter at once: the ship's OWN sprite is put over the cruiser's picture, drawn small on her and smaller and fading as it sinks into her hull, and given back as it was when it is clear.
// Nothing is drawn on or round the cruiser; the only shapes are the short gas jets that leave the fighters' hulls, as small as the fighter is drawn, and none while it is over the cruiser. A piece of src/campjuice.js for its frame hook: the sim is read, never written. ?juice=0: no shrinking and no jets.
campJuicePart({
  id: 'slipdock', flag: 'slipdock',
  reset(s) { s.juice.slipdock = {}; },
  back(s, id) { const all = s.juice.slipdock, Q = all[id], sp = s.sp && s.sp[id]; if (!Q) return; if (sp && sp === Q.sp && sp.active !== false) { sp.setDepth(Q.depth); sp.setScale(Q.sx, Q.sy); sp.setAlpha(Q.alpha); } delete all[id]; },
  idle(s) { if (s && s.juice && s.juice.slipdock) Object.keys(s.juice.slipdock).forEach(id => this.back(s, id)); },
  frame(s, dt, me, g) {
    const C = s.camp, all = s.juice.slipdock || (s.juice.slipdock = {}); if (typeof slipdockSprites !== 'function') return;
    const list = slipdockSprites(C), on = {}, her = s.sp && C.carrier ? s.sp[C.carrier.id] : null, len = (o, sx, sy) => (o ? Math.max(Math.abs(o.width * sx) || 0, Math.abs(o.height * sy) || 0) : 0), hl = her ? len(her, her.scaleX, her.scaleY) : 0;
    list.forEach(S => {
      const sp = s.sp && s.sp[S.id]; if (!sp || !sp.setScale || !sp.setAlpha || !sp.setDepth) return; on[S.id] = true;
      let B = all[S.id]; if (!B || B.sp !== sp) B = all[S.id] = { sp, depth: sp.depth, sx: sp.scaleX, sy: sp.scaleY, alpha: sp.alpha, mx: null };
      if (B.mx !== null && Math.abs(sp.scaleX - B.mx) > 1e-9) { B.sx = sp.scaleX; B.sy = sp.scaleY; } // (the scene sized the sprite again this frame: that is its own size now)
      const k = campDock0SpriteScale(S, len(sp, B.sx, B.sy), hl); sp.setDepth(CAMPDOCK0DRAW.shipDepth); sp.setScale(B.sx * k, B.sy * k); B.mx = sp.scaleX; sp.setAlpha(B.alpha * Math.max(0, S.alpha));
    });
    Object.keys(all).forEach(id => { if (!on[id]) this.back(s, id); });
    if (!list.length || !g || typeof g.lineBetween !== 'function') return; const z = campJuiceUnit(s), K = CAMPDOCK0DRAW;
    slipdockPuffs(C).forEach(q => { const B = all[q.id], k = B && B.sx ? Math.min(1, Math.abs(B.mx / B.sx)) : 1, p = { ...q, x: q.cx + (q.x - q.cx) * k, y: q.cy + (q.y - q.cy) * k, len: q.len * k, w: q.w * k }; // (a jet is as small as the ship it leaves)
      const ex = p.x + Math.cos(p.a) * p.len, ey = p.y + Math.sin(p.a) * p.len, mx = (p.x + ex) / 2, my = (p.y + ey) / 2; g.lineStyle(p.w * z, K.color, p.alpha); g.lineBetween(p.x, p.y, mx, my); g.lineStyle(p.w * 1.8 * z, K.tip, p.alpha * 0.45); g.lineBetween(mx, my, ex, ey); });
  }
});
