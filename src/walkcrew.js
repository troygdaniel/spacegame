// ---------- The walk-in scene 'crew': MEET THE CREW (card space-game-meet-the-crew, 7-GEN; Troy, 10 Dec 2026: "top-down is not enough", the crew should be seen). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Once, the first time the Campaign is walked into (no mission flown yet), between the briefing and the launch: a card for each of the four who are aboard, Hale, Noor, Pim and Arjun: a big portrait (9-GEN's, src/crewlook.js, the style from crewLookStyle()), the name, the role and one line in the manner each has, typed.
// The rules are src/avatarbox.js (the cards, the clock, the keys); the portrait is src/avatarboxdraw.js's. Enter puts the words all up, then goes to the next card; Left goes back; Esc ends the whole moment (and the walk goes on to the launch: it is not the walk's Esc). It is told once: the browser keeps a note under the Campaign's own store key,
// and ?meetcrew=1 plays it again. No recordings (the lines are text; a voice can come when Troy records them). Behind CAMP.flags.meetcrew and CAMP.flags.avatarbox; with ?crew=0 (no portraits drawn) it is not played at all.
//   walkCrewDue(ctx)    should the walk have this step: the switches, a style to draw, the first mission not flown, not told yet (or ?meetcrew=1)
//   walkCrewMark()      it has been told: the note is kept
const WALKCREW = { cps: 38, card: { x: 380, y: 360, k: 1.35 }, words: { x: 640, w: 520 }, note: '.crewmet', addr: 'meetcrew' };
function walkCrewAddr() { try { const q = (typeof location !== 'undefined' && location && location.search) || ''; const m = new RegExp('[?&]' + WALKCREW.addr + '=([a-z0-9]+)', 'i').exec(q); return m ? m[1].toLowerCase() : null; } catch (e) { return null; } }
function walkCrewKey() { return String((typeof CAMP === 'object' && CAMP && CAMP.store) || 'longhaul.camp') + WALKCREW.note; }
function walkCrewTold() { try { return localStorage.getItem(walkCrewKey()) === '1'; } catch (e) { return false; } }
function walkCrewMark() { try { localStorage.setItem(walkCrewKey(), '1'); return true; } catch (e) { return false; } }
function walkCrewDue(ctx) {
  if (typeof avbOn !== 'function' || !avbOn() || !(typeof CAMP === 'object' && CAMP.flags && CAMP.flags.meetcrew === true)) return false;
  if (typeof crewLookStyle !== 'function' || !crewLookStyle()) return false;
  const a = walkCrewAddr(); if (a === '0') return false;
  if (a === '1') return true;
  const c = ctx || {};
  return (c.level || 1) === 1 && (c.mission || 0) === 0 && c.replay !== true && !walkCrewTold();
}
function walkCrewShow(w, h) { // the card on show: its portrait, name, role and the words (typed by update)
  const O = w.crew, c = avbIntroCard(O.st); if (!c) return;
  const s = h.scene, L = WALKCREW, col = c.color;
  const key = avbFaceKey(s, c.id); // (the portrait is made on the first card that has one; a card with none shows no face)
  if (key && !O.face && s.add.image && h.layer) { O.face = s.add.image(L.card.x, L.card.y, key).setScale(L.card.k); h.layer.add(O.face); }
  if (O.face) { if (key) O.face.setTexture(key).setVisible(true); else O.face.setVisible(false); }
  O.name.setText(c.name.toUpperCase()).setColor(col); O.role.setText(c.role); O.words.setText(''); O.full = typeof O.words.getWrappedText === 'function' ? O.words.getWrappedText(c.line).join('\n') : c.line; O.shown = -1;
  if (O.dots) O.dots.forEach((d, i) => { if (d && d.setFillStyle) d.setFillStyle(i === O.st.i ? parseInt(col.slice(1), 16) : 0x24364a, 1); });
  if (O.frame) { O.frame.clear(); const k = L.card.k, cw = CREWLOOK.W * k, ch = CREWLOOK.H * k; O.frame.fillStyle(0x02060d, 1); O.frame.fillRect(L.card.x - cw / 2 - 6, L.card.y - ch / 2 - 6, cw + 12, ch + 12); O.frame.lineStyle(3, parseInt(col.slice(1), 16), 1); O.frame.strokeRect(L.card.x - cw / 2 - 6, L.card.y - ch / 2 - 6, cw + 12, ch + 12); }
}
walkRegister({
  id: 'crew',
  enter(w, h) {
    const s = h.scene, O = w.crew = { st: avbIntroNew(), face: null, name: null, role: null, words: null, hint: null, dots: [], frame: null, full: '', shown: -1, keys: null, took: false, stub: false };
    if (!O.st.cards.length || !s || !s.add || !h.layer || typeof h.layer.add !== 'function') { O.stub = true; return; }
    const L = WALKCREW, add = o => { h.layer.add(o); return o; };
    add(s.add.text(W / 2, 64, 'YOUR CREW', uiFont(16, '#5b7a92', { fontStyle: 'bold' })).setOrigin(0.5));
    O.frame = s.add.graphics ? add(s.add.graphics()) : null;
    O.name = add(s.add.text(L.words.x, 250, '', uiFont(46, '#ffffff', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 5 })).setOrigin(0, 0.5));
    O.role = add(s.add.text(L.words.x, 296, '', uiFont(20, '#8fb3cc', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5));
    O.words = add(s.add.text(L.words.x, 340, '', uiFont(28, '#e8f6ff', { wordWrap: { width: L.words.w }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0, 0));
    O.st.cards.forEach((c, i) => { if (s.add.circle) O.dots.push(add(s.add.circle(W / 2 + (i - (O.st.cards.length - 1) / 2) * 26, H - 120, 6, 0x24364a, 1))); });
    O.hint = add(s.add.text(W / 2, H - 70, 'Enter: next      Esc: skip', uiFont(14, '#5b7a92')).setOrigin(0.5));
    walkCrewShow(w, h);
    O.keys = Object.prototype.hasOwnProperty.call(s, 'onKey') ? s.onKey : null; O.took = true;
    s.onKey = e => { // Enter, Space and the arrows are the cards' own; Esc ends the moment only (the host's own Esc, which would end the whole walk, is not let through)
      if (!e || s.leaving || e.repeat) return;
      const r = avbIntroKey(O.st, e.code === 'NumpadEnter' ? 'Enter' : e.code);
      if (r.moved) walkCrewShow(w, h);
    };
    if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(false);
  },
  update(w, h, dt) {
    const O = w.crew; if (!O || O.stub || O.st.done) return;
    avbIntroStep(O.st, (+dt || 0) / 1000);
    const n = Math.min(O.full.length, avbIntroN(O.st, WALKCREW.cps));
    if (n !== O.shown) { O.shown = n; O.words.setText(avbShown(O.full, n)); }
  },
  skip(w) { return 'stay'; },
  done(w) { return !!(w.crew && (w.crew.stub || w.crew.st.done)); },
  leave(w, h) {
    const s = h && h.scene, O = w.crew || {};
    if (s && O.took) { if (O.keys) s.onKey = O.keys; else delete s.onKey; O.took = false; }
    if (s && s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(true);
    if (!O.stub && walkCrewAddr() !== '1') walkCrewMark(); // (told: even a skip counts; ?meetcrew=1 plays it every time and keeps no note)
  }
});
