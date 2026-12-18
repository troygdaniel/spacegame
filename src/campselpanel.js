// ---------- "HALE SELECTED": the panel that names the one selection (card space-game-left-select-right-act; Troy, 12 Dec 2026; the rules are src/camprclick.js) ----------
// Troy: "selecting a ship.. maybe have the avatar and name show up as 'Hale selected'". At the bottom left of the window, the corner the commands come from and the only one with nothing in it on a lane page:
// the pilot's PORTRAIT (the radio box's own faces: src/avatarboxdraw.js avbFaceKey, src/crewlook.js), "<Name> selected" in the pilot's own colour, and one line of what that ship is doing ("guarding Transport",
// "attacking Skiff 3", "docking", "you have the stick"). THE CRUISER has no pilot: she shows ARJUN, who runs the ship and is her voice on the radio, with the name "Cruiser". With no portrait to show (?crew=0, a name
// the crew look has no face for) the panel is the two lines alone. Nothing selected: no panel.
// It never lies over the speaker's box: that box is over the bar block in the middle of the foot of the screen (src/m1scene.js m1sceneFootY, 17 Dec 2026; at the top with ?talkfoot=0) and ends above this panel's top: this is CAMPSELPANEL.h px at the very bottom.
// Shown when the corner panels are (campTdispOn: not behind a card, the pause, the keys page or the Tab map). A piece of src/campjuice.js only for its frame hook: it writes nothing to the sim.
// Switch: the selection's own, CAMP.flags.rclick (?rclick=0); off, or with ?juice=0, there is no panel.
//   campSelPanelRect(ox, oy)     PURE: the panel's rectangle in the canvas HUD's 1280 by 720 numbers { x, y, w, h } (ox, oy: how far the window's corner is outside the safe area, src/fillwindow.js)
//   campSelPanelModel(C)         PURE: what it shows { who, name, title, face (a person's id of AVBOX, or ''), color, doing, key } or null when nothing is selected
//   campSelPanelPageRect(s, soy)  the panel as one of the page HUD's panels while it is up: { x, y, w, h } (centre, the page's game px: the window's own corner), for the pills at the edge to keep clear of (src/camppagehud.js); null when it is not shown
const CAMPSELPANEL = { x: 16, bottom: 16, w: 250, h: 66, pad: 6, faceW: 44, faceH: 54, depth: 40, ink: 0x04101c, edge: 0x7af0c8, cruiserFace: 'arjun', cruiserColor: '#c9a3ff', plain: '#7af0c8', dim: '#9fbdd1' };
function campSelPanelRect(ox, oy) { const K = CAMPSELPANEL; return { x: K.x - (+ox || 0), y: H + (+oy || 0) - K.bottom - K.h, w: K.w, h: K.h }; }
function campSelPanelPageRect(s, soy) { // (seen in a browser, 12 Dec: the Miner's pill at the foot of the window lay ON the panel: a canvas panel is not one of the page's elements, so the pills did not know it)
  const V = s && s.juice && s.juice.selpanel; if (!V || !V.on) return null;
  const K = CAMPSELPANEL, oy = +soy || 0; return { x: K.x + K.w / 2, y: H + 2 * oy - K.bottom - K.h / 2, w: K.w, h: K.h }; // the panel is drawn K.x from the WINDOW's left edge and K.bottom from its foot (campSelPanelRect in the safe area's numbers, moved by where that area starts)
}
function campSelPanelModel(C) {
  const sel = typeof campRClickSel === 'function' ? campRClickSel(C) : null; if (!sel) return null;
  const K = CAMPSELPANEL, id = sel.who === 'cruiser' ? K.cruiserFace : (typeof avbWho === 'function' ? avbWho(sel.name) : null) || '', P = id && typeof avbPerson === 'function' ? avbPerson(id) : null;
  const title = typeof uiText === 'function' ? uiText('camp.sel.picked', { name: sel.name }) : sel.name + ' selected', doing = typeof campRClickDoing === 'function' ? campRClickDoing(C, sel) : '';
  const color = sel.who === 'cruiser' ? K.cruiserColor : P ? P.color : K.plain;
  return { who: sel.who, name: sel.name, title, face: P ? id : '', color, doing, key: [sel.who, title, id, doing].join('|') };
}
campJuicePart({
  id: 'selpanel', flag: 'rclick',
  reset(s) { s.juice.selpanel = null; },
  idle(s) { const V = s && s.juice && s.juice.selpanel; if (V && V.on) { V.on = false; V.key = ''; [V.g, V.img, V.title, V.doing].forEach(o => { if (o && o.setVisible) o.setVisible(false); }); } },
  frame(s) {
    const C = s.camp, K = CAMPSELPANEL; if (!s.add || typeof s.add.text !== 'function' || typeof s.add.graphics !== 'function') return;
    const M = s.mode === 'play' && (typeof campTdispOn !== 'function' || campTdispOn(s)) ? campSelPanelModel(C) : null;
    let V = s.juice.selpanel;
    if (!M) { if (V && V.on) this.idle(s); return; }
    if (!V) {
      const mk = (o, d) => o.setScrollFactor(0).setDepth(K.depth + d);
      V = s.juice.selpanel = { on: false, key: '', face: '', g: mk(s.add.graphics(), 0), img: null, title: mk(s.add.text(0, 0, '', uiFont(15, K.plain, { fontStyle: 'bold' })), 2), doing: mk(s.add.text(0, 0, '', uiFont(12, K.dim)), 2) };
    }
    const R = campSelPanelRect(typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0), key = M.key + '|' + R.x + '|' + R.y;
    if (V.on && V.key === key) return;
    V.on = true; V.key = key;
    const fk = M.face && typeof avbFaceKey === 'function' ? avbFaceKey(s, M.face) : null, col = parseInt(String(M.color).slice(1), 16), fx = R.x + K.pad, fy = R.y + (R.h - K.faceH) / 2, tx = fk ? fx + K.faceW + 10 : R.x + K.pad + 6;
    V.g.clear().setVisible(true); V.g.fillStyle(K.ink, 0.85).fillRoundedRect(R.x, R.y, R.w, R.h, 6); V.g.lineStyle(1, K.edge, 0.55).strokeRoundedRect(R.x, R.y, R.w, R.h, 6);
    if (fk) {
      if (!V.img && typeof s.add.image === 'function') V.img = s.add.image(0, 0, fk).setScrollFactor(0).setDepth(K.depth + 1).setOrigin(0, 0);
      if (V.img) { V.img.setTexture(fk).setPosition(fx, fy).setDisplaySize(K.faceW, K.faceH).setVisible(true); V.g.lineStyle(2, col, 1).strokeRect(fx - 1, fy - 1, K.faceW + 2, K.faceH + 2); }
    } else if (V.img) V.img.setVisible(false);
    V.title.setText(M.title).setColor(M.color).setPosition(tx, R.y + (M.doing ? 13 : 23)).setVisible(true);
    V.doing.setText(M.doing).setPosition(tx, R.y + 36).setVisible(!!M.doing);
  }
});
