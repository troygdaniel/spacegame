// ---------- THE AVATAR BOX: the painter (card space-game-meet-the-crew, 7-GEN; Troy, 10 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The rules are src/avatarbox.js; the faces are 9-GEN's src/crewlook.js (the style from crewLookStyle(): D, or F with ?crew=f; ?crew=0 has no portraits and the old band stays). A radio scene (src/m1scene.js) already has its band, its name and its words: this does not make a second set, it MOVES those three to make room
// for a portrait when the speaker has a face, and puts them back when the next speaker has none. The portrait, its frame and the role are its own objects; they follow the band's own alpha (the scene hides and shows the band for a pause and for a silence), so no other place in the scene needs to know about them.
//   avbMake(scene, S)            once, when the scene starts: the objects, and the old geometry of the band, the name and the words (to put back)
//   avbShow(scene, S, line, silent)   a line has begun: the box for it, or the old band; its words wait to be typed (silent: a line the pause stepped to has all its words up at once)
//   avbFrame(scene, S, dt)       every frame: the box follows the band's alpha, the words are typed at the rate of the voice (held: all up)
//   avbIconX(S)                  where the radio icon goes by the name (null: the old place)
//   avbBrief(s, w, beat)         a beat of the walk-in's briefing (src/walkinbriefdraw.js) has begun: the speaker's portrait at the foot of the picture with the label and the words moved right of it (or put back, for a voice with no face)
//   avbDestroy(S)                the scene is over
const AVBDRAW = { face: 'avb', frameDepth: 60, faceDepth: 61, roleColor: '#8fb3cc', ink: 0x02060d,
  brief: { fx: 60, fy: 556, fw: 78, fh: 96, tx: 160, ww: 1060, ox: 60, ow: 1160, whoY: 560, wordsY: 590 } }; // the briefing's own picture is 1280 by 720: its label is at (60, 560) and its words at (60, 590), 1160 wide; with a face they start at tx and are ww wide

function avbFaceKey(scene, id) { // the portrait of this person in the style of the room, drawn once on a canvas texture; null where there is none (?crew=0, a person nobody drew, a scene with no canvas)
  const st = typeof crewLookStyle === 'function' ? crewLookStyle() : null, p = typeof CREWLOOK === 'object' && CREWLOOK && CREWLOOK.BYID ? CREWLOOK.BYID[id] : null;
  if (!st || !p || !scene || !scene.textures || typeof scene.textures.createCanvas !== 'function') return null;
  const key = AVBDRAW.face + '-' + st.id + '-' + id;
  if (typeof scene.textures.exists === 'function' && scene.textures.exists(key)) return key;
  let tex = null; try { tex = scene.textures.createCanvas(key, CREWLOOK.W, CREWLOOK.H); } catch (e) { tex = null; }
  const ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null; if (!ctx) return null;
  ctx.fillStyle = st.toon ? (st.id === 'toon2' ? '#f2b632' : '#2f8fe0') : '#1c2a40'; ctx.fillRect(0, 0, CREWLOOK.W, CREWLOOK.H); // (the page of crew looks puts each portrait on these colours)
  try { CREWLOOK.portrait(ctx, st, p, 0, 0, 1); } catch (e) { return null; }
  if (typeof tex.refresh === 'function') tex.refresh();
  return key;
}
const avbGeo = o => o ? { x: o.x, y: o.y, ox: o.originX, oy: o.originY, w: o.displayWidth, h: o.displayHeight } : null;

function avbMake(scene, S) {
  if (!avbOn() || !scene || !scene.add || !S || S.av || !S.band || !S.name || !S.txt) return false;
  const A = S.av = { on: false, full: '', len: 0, rate: 30, shown: -1, key: null, img: null, L: null,
    old: { band: avbGeo(S.band), name: avbGeo(S.name), txt: avbGeo(S.txt), wrap: S.txt.style && S.txt.style.wordWrapWidth } };
  A.g = scene.add.graphics ? scene.add.graphics().setScrollFactor(0).setDepth(AVBDRAW.frameDepth).setAlpha(0) : null;
  A.role = scene.add.text(0, 0, '', uiFont(13, AVBDRAW.roleColor, { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5).setScrollFactor(0).setDepth(AVBDRAW.frameDepth).setAlpha(0);
  return true;
}
function avbOld(S) { // the old band, as the scene made it
  const A = S.av, o = A && A.old; if (!o) return;
  if (S.txt.setLineSpacing) S.txt.setLineSpacing(0);
  if (o.band) { S.band.setPosition(o.band.x, o.band.y); S.band.setDisplaySize(o.band.w, o.band.h); }
  if (o.name) S.name.setOrigin(o.name.ox, o.name.oy).setPosition(o.name.x, o.name.y);
  if (o.txt) { S.txt.setOrigin(o.txt.ox, o.txt.oy).setPosition(o.txt.x, o.txt.y); if (S.txt.setAlign) S.txt.setAlign('center'); if (o.wrap && S.txt.setWordWrapWidth) S.txt.setWordWrapWidth(o.wrap); }
  A.on = false; A.shown = -1;
}
function avbWrap(S, text) { // the words wrapped to the box's width (three rows stand 3 px closer, so the last is inside the box: 33 px down, 28 px a row, the box 112)
  const rows = typeof S.txt.getWrappedText === 'function' ? S.txt.getWrappedText(text) : [text]; if (S.txt.setLineSpacing) S.txt.setLineSpacing(rows.length > 2 ? -3 : 0);
  return rows.join('\n');
}
function avbShow(scene, S, line, silent) {
  const A = S && S.av; if (!A || !line) return false;
  const id = avbWho(line.who), key = id && avbOn() ? avbFaceKey(scene, id) : null;
  if (!key) { if (A.on) avbOld(S); A.on = false; return false; } // (a voice with no face: the old band)
  const P = avbPerson(id), text = String(line.text == null ? '' : line.text), lowOn = typeof campSpeechLow === 'function' && campSpeechLow(scene && scene.camp), cine = S.low === true && lowOn, atFoot = cine || (S.low === false && typeof m1sceneFootOn === 'function' && m1sceneFootOn()); let F = null; // cine (Troy, 18 Dec 2026): in a cinematic the box is as wide as its line too, so the portrait and the words are centred as one (the wide band left them hanging at its left end)
  const cap = !cine && atFoot && lowOn && campSpeechLowAtFoot(scene) ? campSpeechLowCap(scene) : 0; // (right at the foot of the window: no wider than leaves the key strip clear, src/campspeechlow.js)
  if (atFoot) { // AT THE FOOT OF THE SCREEN (Troy, 17 Dec 2026): the box is as wide as its line, so the words are wrapped in the most room they may have and measured before the box is laid out
    S.txt.setOrigin(0, 0); if (S.txt.setAlign) S.txt.setAlign('left'); if (S.txt.setWordWrapWidth) S.txt.setWordWrapWidth(avbFootWords(cap));
    const full = avbWrap(S, text); S.txt.setText(full); A.role.setText(P.role);
    const tw = typeof m1sceneTextW === 'function' ? m1sceneTextW(S.txt, 21) : avbFootWords(cap), nw = +S.name.width > 0 ? S.name.width : 40, rw = +A.role.width > 0 ? A.role.width : P.role.length * 8;
    F = avbFoot(tw, 18 + nw + 12 + rw, full.split('\n').length, cap); F.cap = cap;
  }
  A.foot = F; A.dx = F && lowOn && !cine ? (+A.dx || 0) : 0; // (the box's place sideways is kept from the last line: the unit does not jump as a line begins)
  const L = A.L = avbLayout(W, H, S.sy = (typeof m1sceneSubYNow === 'function' ? m1sceneSubYNow(scene, S, F ? F.h : AVBOX.band.h) : S.sy), A.room = S.low === false && !F ? avbRoom(scene.pageCols, null) : null, F, A.dx);
  A.on = true; A.key = key;
  S.band.setPosition(L.band.x, L.band.y); S.band.setDisplaySize(L.band.w, L.band.h);
  S.name.setOrigin(0, 0.5).setPosition(L.name.x, L.name.y);
  S.txt.setOrigin(0, 0).setPosition(L.words.x, L.words.y); if (S.txt.setAlign) S.txt.setAlign('left'); if (S.txt.setWordWrapWidth) S.txt.setWordWrapWidth(F ? avbFootWords(F.cap) : L.words.w); // (at the foot the rows are the ones that were measured: the wrap is not made narrower with the box)
  A.full = avbWrap(S, text); // (wrapped before it is typed, so a word does not jump to the next row as its last letters come)
  A.text = text; A.len = A.full.length; A.shown = silent ? A.len : -1;
  const dur = S.cur ? Math.max(0.1, S.cur.speechEnd - S.cur.startT) : 3; A.rate = avbRate(A.len, dur);
  S.txt.setText(silent ? A.full : '');
  A.role.setText(P.role).setPosition(S.name.x + (S.name.width || 40) + 12, L.role.y).setColor(AVBDRAW.roleColor);
  if (A.img) A.img.setTexture(key); else if (scene.add.image) A.img = scene.add.image(L.portrait.x, L.portrait.y, key).setScrollFactor(0).setDepth(AVBDRAW.faceDepth);
  if (A.img) A.img.setPosition(L.portrait.x, L.portrait.y).setDisplaySize(L.portrait.w, L.portrait.h);
  if (A.g) { // the frame: the speaker's own colour, as the name has
    const col = parseInt(String(P.color).slice(1), 16), f = L.portrait, p = 3;
    A.g.clear(); A.g.fillStyle(AVBDRAW.ink, 1); A.g.fillRect(f.x - f.w / 2 - p, f.y - f.h / 2 - p, f.w + p * 2, f.h + p * 2); A.g.lineStyle(2, col, 1); A.g.strokeRect(f.x - f.w / 2 - p, f.y - f.h / 2 - p, f.w + p * 2, f.h + p * 2);
    A.g.x = 0; A.gx = f.x; A.g.y = 0; A.gy = L.band.y; // (avbFollow moves the frame with the box)
  }
  return true;
}
// THE BOX FOLLOWS ITS PLACE WHILE A LINE IS UP (h28, 13 Dec 2026; the watch-through's shot d-06): the place was asked only as a line began, so at a mission's start the first line's box was put where a goal panel with one row leaves room,
// the panel's hint row came up a moment later, and the panel lay over the box's top until the next line. Asked every frame now: when the place has changed the whole box (band, portrait and its frame, name, role, words) goes there; the words typed so far stay. Picture only.
// AND IT STANDS BETWEEN THE SIDE PANELS (15 Dec 2026, a screen walk): with a pilot picked the ship panel at the top left is taller and wider and lay over the portrait (at 1440 by 800: 94 px of it), and the box's right end was under the stock's column. scene.pageCols (src/camppagehud.js campPageHudCols) says
// where those panels end; the box is as wide as the room between them (avbLayout). A panel that grows while a line is up makes the box narrower at once, its words wrapped again; one that shrinks gives the room back at the next line, so the words do not jump twice.
function avbFollow(scene, S) {
  const A = S && S.av; if (!A || !A.on || !A.L || S.low !== false || typeof m1sceneSubYNow !== 'function') return false;
  const F = A.foot || null, sy = m1sceneSubYNow(scene, S, F && F.h), room = F ? null : avbRoom(scene.pageCols, A.room), was = A.L; if (!(sy > 0)) return false; // (F: the box is at the foot of the screen, 17 Dec 2026: it keeps its size and follows what it stands on, his bars or the docking panel)
  if (F && typeof campSpeechLow === 'function' && campSpeechLow(scene.camp)) A.dx = campSpeechLowEase(A.dx, campSpeechLowDx(scene)); else A.dx = 0; // the unit (the ship camera's window and the box) is centred: the box makes room as that window comes up (src/campspeechlow.js)
  const L = avbLayout(W, H, sy, room, F, A.dx); if (sy === was.band.y && L.band.x === was.band.x && L.band.w === was.band.w) return false;
  A.L = L; A.room = room; S.sy = sy;
  if (L.band.w !== was.band.w) { // (another width: the words are wrapped again, as many of them up as there were)
    S.band.setDisplaySize(L.band.w, L.band.h); if (S.txt.setWordWrapWidth) S.txt.setWordWrapWidth(L.words.w);
    const all = A.shown >= A.len; A.full = avbWrap(S, A.text); A.len = A.full.length; if (all) A.shown = A.len; S.txt.setText(avbShown(A.full, A.shown));
  }
  S.band.setPosition(L.band.x, L.band.y); S.name.setPosition(L.name.x, L.name.y); S.txt.setPosition(L.words.x, L.words.y);
  if (A.role) A.role.setPosition(A.role.x + L.name.x - was.name.x, L.role.y); if (A.img) A.img.setPosition(L.portrait.x, L.portrait.y); if (A.g) { A.g.y = L.band.y - (A.gy != null ? A.gy : L.band.y); A.g.x = L.portrait.x - (A.gx != null ? A.gx : L.portrait.x); }
  return true;
}
function avbFrame(scene, S, dt) {
  const A = S && S.av; if (!A) return false;
  avbFollow(scene, S);
  const vis = A.on && !!S.cur && S.band.alpha > 0.01;
  [A.img, A.role, A.g].forEach(o => { if (o && o.setAlpha) o.setAlpha(vis ? 1 : 0); });
  if (!vis || A.shown >= A.len) return vis;
  const n = S.held ? A.len : Math.min(A.len, Math.floor(Math.max(0, S.t - S.cur.startT) * A.rate));
  if (n !== A.shown) { A.shown = n; S.txt.setText(avbShown(A.full, n)); }
  return true;
}
const avbIconX = S => (S && S.av && S.av.on && S.av.L ? { x: S.av.L.icon.x, y: S.av.L.icon.y } : null);
function avbDestroy(S) {
  if (typeof lookRadioDrop === 'function') lookRadioDrop(S); /* the comic panel and bubble of the scene go with it (src/lookradio.js) */
  const A = S && S.av; if (!A) return;
  [A.img, A.role, A.g].forEach(o => { if (o && o.destroy) o.destroy(); }); S.av = null;
}

// ---------- the briefing's beats (the walk-in's briefing, in the centre screen's container: its label, its words and the dots stay where they are; only the portrait is added and the label and the words step right) ----------
function avbBriefOld(w) {
  const B = AVBDRAW.brief; if (!w || !w.who || !w.words) return;
  w.who.setPosition(B.ox, B.whoY); w.words.setPosition(B.ox, B.wordsY); if (w.words.setWordWrapWidth) w.words.setWordWrapWidth(B.ow);
  [w.avFace, w.avRole, w.avFrame].forEach(o => { if (o && o.setVisible) o.setVisible(false); });
}
function avbBrief(s, w, beat) {
  if (!s || !w || !w.who || !w.words || !beat) return false;
  const id = avbOn() ? avbWho(beat.who) : null, key = id ? avbFaceKey(s, id) : null;
  if (!key) { avbBriefOld(w); return false; } // (a voice with no face, a briefing with no portraits: as it was)
  const B = AVBDRAW.brief, P = avbPerson(id), add = (o, d) => { if (o.setScrollFactor) o.setScrollFactor(w.into ? 1 : 0); if (o.setDepth) o.setDepth(d); w.objs.push(o); if (w.into && typeof w.into.add === 'function') w.into.add(o); return o; };
  if (!w.avFrame && s.add.graphics) w.avFrame = add(s.add.graphics(), AVBDRAW.frameDepth + 100);
  if (!w.avRole) w.avRole = add(s.add.text(0, 0, '', uiFont(13, AVBDRAW.roleColor)).setOrigin(0, 0), AVBDRAW.frameDepth + 100);
  if (!w.avFace && s.add.image) w.avFace = add(s.add.image(B.fx + B.fw / 2, B.fy + B.fh / 2, key), AVBDRAW.faceDepth + 100);
  if (w.avFace) w.avFace.setTexture(key).setPosition(B.fx + B.fw / 2, B.fy + B.fh / 2).setDisplaySize(B.fw, B.fh).setVisible(true);
  if (w.avFrame) { const col = parseInt(String(P.color).slice(1), 16), p = 3; w.avFrame.setVisible(true); w.avFrame.clear(); w.avFrame.fillStyle(AVBDRAW.ink, 1); w.avFrame.fillRect(B.fx - p, B.fy - p, B.fw + p * 2, B.fh + p * 2); w.avFrame.lineStyle(2, col, 1); w.avFrame.strokeRect(B.fx - p, B.fy - p, B.fw + p * 2, B.fh + p * 2); }
  w.who.setPosition(B.tx, B.whoY); w.words.setPosition(B.tx, B.wordsY); if (w.words.setWordWrapWidth) w.words.setWordWrapWidth(B.ww);
  w.avRole.setText(P.role).setPosition(B.tx + (w.who.width || 60) + 14, B.whoY + 1).setVisible(true);
  return true;
}
