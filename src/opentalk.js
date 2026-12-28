// ---------- THE OPENING'S TALK (card space-game-amazing-opening, 7-GEN; Troy, 11 Dec 2026: "the cast introduced in the room they are in BEFORE the briefing: show, don't tell"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// 9-GEN's walk scene 'opening' (src/walkopening.js) owns the art, the camera and the beats; this file owns what is SAID in each beat: the script (content/text/opening.md, keys open.*), the box with the speaker's portrait, name and role, and the typed words.
// The box is the avatar box of the radio scenes (src/avatarbox.js, src/avatarboxdraw.js): a band at the foot of the picture, the portrait (the crew look, Q by default) at its left, the name and the role, the words typed under them; and a small tail from the band
// toward the speaker when the scene can say where they stand (OPENING.at(who) -> { x, y }). The ship's welcome has no face: its band is the name "Ship" and the words. Hale (the player) says only the order, in the last beat.
//   OPENTALK.enter(h, beat)   a beat has begun (h: the walk host, h.scene and h.layer; beat: 1 to 5 or airlock, room, seen, comm, order): the first line is up
//   OPENTALK.update(dt)       every frame, dt in MILLISECONDS (the walk's own): the words are typed, each line is held to be read, then the next; the box is gone when the beat is
//   OPENTALK.done()           true when the beat's last line has been read (or the beat is not one: the walk must not wait for nothing)
//   OPENTALK.key(code)        a key press while a beat talks: Enter, NumpadEnter, Space, Right put the words all up and then go to the next line; Left goes back a line; true when the key was used (Esc is the walk's, not this)
// The lines come on their own (the time to type and to read each), so nobody has to press anything; Enter only hurries them. The pure half (the script, the clock, the keys) needs no Phaser: tests/opentalk.mjs.
const OPENTALK_SCRIPT = { // beat -> [speaker's id, content key]: show, don't tell; who each one is shows in how they talk (Noor dry, Pim the eager rookie, Arjun formal and literal), and Hale, the one they wait for, speaks last
  airlock: [['ship', 'open.airlock.1']],
  room: [['pim', 'open.room.1'], ['noor', 'open.room.2'], ['pim', 'open.room.3'], ['noor', 'open.room.4']],
  seen: [['pim', 'open.seen.1'], ['noor', 'open.seen.2'], ['pim', 'open.seen.3'], ['noor', 'open.seen.4'], ['noor', 'open.seen.5']],
  comm: [['arjun', 'open.comm.1'], ['arjun', 'open.comm.2'], ['pim', 'open.comm.3'], ['arjun', 'open.comm.4']],
  order: [['hale', 'open.order.1'], ['noor', 'open.order.2']]
};
const OPENTALK_CFG = { order: ['airlock', 'room', 'seen', 'comm', 'order'], cps: 38, hold: { base: 0.9, per: 0.028 }, depth: 500, foot: 96, keys: ['Enter', 'NumpadEnter', 'Space', 'ArrowRight'], back: ['ArrowLeft'], shipColor: '#8fb3cc', tail: { half: 11, stop: 18, far: 300 } };

// THE VOICES (card space-game-opening-voices-and-esc; Troy, 11 Dec 2026: "the opening should be voiced"; his picks of 7 Dec: Hale Brian, Noor Jessica, Pim Liam, Arjun Adam; the welcome is the ship's own voice).
// OPENTALK_VOICE: speaker -> the voice's name in the voice pack (what src/voice.js voiceSay takes as its model): a character is eleven-<first name>, a recording of his own in the pack, played only from there (no recording = the box alone, the timed clock);
// the ship is null: voiceSay then uses the player's own ship voice (the pack's Aura recording of the line, or their key). The game says uiText(key) EXACTLY: the pack names a line by its words and its voice.
// Troy records the lines himself: node tools/voicepack.mjs --only opening.talk (the four characters, ElevenLabs) and --only opening.ship (the welcome, Deepgram): an agent never runs it.
const OPENTALK_VOICE = { ship: null, hale: 'eleven-brian', noor: 'eleven-jessica', pim: 'eleven-liam', arjun: 'eleven-adam' };
const OPENTALK_ELEVEN = { // the ElevenLabs voice of each character (ids are public, the key never is): the same shape as CHATXV.cast (src/campxchatvoice.js); plain words, no direction tags, as the chatter's voices but Pim's
  hale: { id: 'nPczCjzI2devNBz1zQrb', model: 'eleven_v4' },
  noor: { id: 'cgSgspJ2msm6clMCkdW9', model: 'eleven_v4' },
  pim: { id: 'TX3LPaxmHKxFdv7VOQHJ', model: 'eleven_v3' },
  arjun: { id: 'pNInz6obpgDQGcFmaJgB', model: 'eleven_v4' }
};
function otVoiceLines() { // the characters' lines for the pack's catalogue: [{ key, text, voice, eleven: { id, model, say } }] (the ship's welcome is a family of its own: open.airlock., said in the ship's voice)
  const out = [];
  const add = ([who, key]) => {
    const c = OPENTALK_ELEVEN[who], text = typeof UI_TEXT === 'object' ? UI_TEXT[key] : '';
    if (c && OPENTALK_VOICE[who] && typeof text === 'string' && text) out.push({ key, text, voice: OPENTALK_VOICE[who], eleven: { id: c.id, model: c.model, say: '' } });
  };
  OPENTALK_CFG.order.forEach(b => OPENTALK_SCRIPT[b].forEach(add));
  if (typeof openHookCast === 'function') openHookCast().forEach(add); // the hook's own lines of the cast (src/openhook.js): in the list only while its switch is on
  return out;
}
if (typeof voicePackSource === 'function') voicePackSource({ id: 'opening.talk', voice: 'cast', lines: otVoiceLines });

function otBeat(b) { // 1 to 5, or the name, to the name; null for anything else
  if (typeof b === 'number' && b >= 1 && b <= OPENTALK_CFG.order.length && Math.floor(b) === b) return OPENTALK_CFG.order[b - 1];
  const k = String(b == null ? '' : b).toLowerCase();
  if (/^[1-5]$/.test(k)) return OPENTALK_CFG.order[+k - 1];
  return OPENTALK_CFG.order.indexOf(k) >= 0 ? k : null;
}
function otLines(beat) { // the beat's lines: { who, key, text }
  const n = otBeat(beat); if (!n) return [];
  const rows = (typeof openHookScript === 'function' && openHookScript(n)) || OPENTALK_SCRIPT[n]; // THE HOOK (src/openhook.js, CAMP.flags.openhook): the airlock's exchange, and a held second after Arjun's second line; off, the table above
  return rows.map(([who, key, opt]) => otOpt({ who, key, text: typeof uiText === 'function' ? String(uiText(key)) : key }, opt));
}
// a line's own timing, where a script gives one (none of the table's lines does): wait: seconds it stays once its words are up, in place of the time to read it; gap: seconds held after it has been read (and after its voice);
// pauseAt, pause: the typing stops at this character for this many seconds
const otOpt = (l, o) => { if (o && typeof o === 'object') { ['wait', 'gap', 'pauseAt', 'pause', 'dur'].forEach(k => { if (typeof o[k] === 'number' && isFinite(o[k]) && o[k] >= 0) l[k] = o[k]; }); if (o.mute === true) l.mute = true; if (o.cut === true) l.cut = true; } return l; }; // dur: seconds its words take, in place of the typing rate; mute: a line with NO box (something shown elsewhere has the clock: the ship's screen, src/open13.js); cut: Enter takes it on at once, words up or not
const otFull = line => (line ? (line.dur != null ? line.dur : line.text.length / OPENTALK_CFG.cps + (line.pause || 0)) : 0); // seconds to type it
const otRead0 = line => (line ? otFull(line) + (line.wait != null ? line.wait : OPENTALK_CFG.hold.base + OPENTALK_CFG.hold.per * line.text.length) : 0); // seconds until it has been read
const otRead = line => (line ? otRead0(line) + (line.gap || 0) : 0); // seconds the line stays up in all
function otNew(beat) {
  if (beat && typeof beat === 'object' && Array.isArray(beat.lines)) { const ls = beat.lines.map(l => otOpt({ who: l.who, key: l.key, text: String(l.text) }, l)); return { beat: String(beat.id || 'scene'), lines: ls, i: 0, t: 0, done: !ls.length, hold: beat.hold === true }; } // a talk given as DATA (the corridor scenes, src/corrscene.js): { id, lines: [{ who, key, text }], at(who) }; the opening's beats are the names below, as ever
  const n = otBeat(beat), lines = otLines(beat);
  return { beat: n, lines, i: 0, t: 0, done: !n || !lines.length };
}
const otLine = st => (st && !st.done && st.lines[st.i]) || null;
const otShownN = st => { const l = otLine(st); if (!l) return 0; const c = l.dur > 0 ? l.text.length / l.dur : OPENTALK_CFG.cps; let t = st.t; if (l.pause > 0 && l.pauseAt >= 0) { const tp = l.pauseAt / c; t = t <= tp ? t : Math.max(tp, t - l.pause); } return Math.min(l.text.length, Math.floor(t * c + 1e-9)); }; // characters of the line that are up
function otGo(st, d) { // to the line d steps on (the last one's end is the beat's end); the clock of the new line starts again
  if (!st || st.done) return false;
  const j = st.i + d;
  if (j < 0) return false;
  if (j >= st.lines.length) { st.done = true; return true; }
  st.i = j; st.t = 0; return true;
}
function otStep(st, dt) { // dt in seconds: the line's clock goes on, and when it has been read in all the next line begins
  if (!st || st.done) return st;
  st.t += Math.max(0, +dt || 0);
  if (st.t >= otRead(otLine(st))) { if (st.hold) st.t = otRead(otLine(st)); else otGo(st, 1); } // (a talk that HOLDS, the corridor scenes': the line stays, read in all, until a key takes it on)
  return st;
}
function otKey(st, code) { // the keys of a beat that talks: true when used
  if (!st || st.done) return false;
  if (OPENTALK_CFG.back.indexOf(code) >= 0) return otGo(st, -1);
  if (OPENTALK_CFG.keys.indexOf(code) < 0) return false;
  const l = otLine(st);
  if (!l.cut && st.t < otFull(l) - 1e-9) { st.t = otFull(l); return true; } // the words all up first
  otGo(st, 1); return true;
}

// ---------- the painter ----------
const OT = { cur: null, o: null }; // cur: { st, h, shownN, i }; o: the objects (made once for a scene, kept between beats)
function otGeo(face) { // the box's rectangles: the radio box's own (avbLayout) with a portrait; with none the words start at the band's left
  const b = typeof AVBOX === 'object' ? AVBOX.band : { w: 920, h: 112, pad: 10, faceW: 78, faceH: 96 }, sy = H - OPENTALK_CFG.foot, x0 = W / 2 - b.w / 2, y0 = sy - b.h / 2;
  const L = typeof avbLayout === 'function' ? avbLayout(W, H, sy) : null;
  if (L && face) return { x0, y0, w: b.w, h: b.h, portrait: L.portrait, name: { x: L.name.x - 18, y: L.name.y }, words: L.words };
  const tx = x0 + b.pad * 2;
  return { x0, y0, w: b.w, h: b.h, portrait: null, name: { x: tx, y: y0 + 17 }, words: { x: tx, y: y0 + 33, w: x0 + b.w - b.pad - tx } };
}
function otPerson(who) { // { name, role, color } of a speaker: the ship has a label and no face, the people are the avatar box's
  if (who === 'ship') return { name: typeof uiText === 'function' ? uiText('open.who.ship') : 'Ship', role: '', color: OPENTALK_CFG.shipColor, id: null };
  const p = typeof avbPerson === 'function' ? avbPerson(who) : null;
  return p ? { name: p.name, role: p.role, color: p.color, id: who } : { name: String(who), role: '', color: OPENTALK_CFG.shipColor, id: null };
}
function otMake(h) { // the box's objects, once for this scene (a new scene makes new ones)
  const s = h && h.scene; if (!s || !s.add) return null;
  if (OT.o && OT.o.scene === s && !OT.o.dead) return OT.o;
  if (OT.o) otDestroy();
  const D = OPENTALK_CFG.depth, lay = h.layer && typeof h.layer.add === 'function' ? h.layer : null, put = (o, d) => { o.setDepth(D + d); if (lay) lay.add(o); else if (o.setScrollFactor) o.setScrollFactor(0); return o; }; // (in the walk's layer the layer places them and the camera's scroll must not: no scroll factor of 0 there, 9-GEN's find; a scene with no layer pins them to the screen)
  const o = OT.o = { scene: s, dead: false, g: null, img: null, name: null, role: null, words: null, hint: null, full: '', shown: -1 };
  o.g = s.add.graphics ? put(s.add.graphics(), 0) : null;
  o.name = put(s.add.text(0, 0, '', uiFont(15, '#ffffff', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5), 2);
  o.role = put(s.add.text(0, 0, '', uiFont(13, '#8fb3cc', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5), 2);
  o.words = put(s.add.text(0, 0, '', uiFont(20, '#e8f6ff', { wordWrap: { width: 600 }, stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0), 2);
  o.hint = put(s.add.text(0, 0, typeof uiText === 'function' ? uiText(typeof rvtalkHint === 'function' ? rvtalkHint('open.hint') : 'open.hint') : '', uiFont(12, '#5b7a92')).setOrigin(1, 1), 2);
  return o;
}
function otAt(who) { // where the scene says they stand: { x, y } or null
  try { const c = OT.cur; if (c && c.at) { const q = c.at(who); return q && isFinite(q.x) && isFinite(q.y) ? { x: +q.x, y: +q.y } : null; } // (a talk given as data says where its own people stand)
    const O = typeof OPENING === 'object' && OPENING && typeof OPENING.at === 'function' ? OPENING : null; const p = O ? O.at(who) : null; return p && isFinite(p.x) && isFinite(p.y) ? { x: +p.x, y: +p.y } : null; } catch (e) { return null; }
}
function otBand() { // the band, its frame, the tail toward the speaker and the portrait's frame, from the line's own geometry (c.geo): drawn as the line comes up, and again when a speaker who walks has moved (a talk given as data)
  const c = OT.cur, o = OT.o, q = c && c.geo; if (!q || !o || o.dead || !o.g) return;
  const G = q.G, col = q.col, T = OPENTALK_CFG.tail, at = c.hideTail && c.hideTail(q.who) ? null : otAt(q.who);
  c.tailAt = at ? Math.round(at.x) + ',' + Math.round(at.y) : '';
  o.g.clear(); o.g.setVisible(true);
  o.g.fillStyle(0x02060d, 0.86); o.g.fillRect(G.x0, G.y0, G.w, G.h); o.g.lineStyle(2, col, 0.9); o.g.strokeRect(G.x0, G.y0, G.w, G.h);
  if (at) { // a tail from the band's top toward them, stopping a little short
    const bx = Math.max(G.x0 + 60, Math.min(G.x0 + G.w - 60, at.x)), by = G.y0, dx = at.x - bx, dy = at.y - by, len = Math.hypot(dx, dy);
    if (len > T.stop + 8 && len < T.far) { const k = (len - T.stop) / len, tx = bx + dx * k, ty = by + dy * k; o.g.fillStyle(0x02060d, 0.86); o.g.fillTriangle(bx - T.half, by, bx + T.half, by, tx, ty); o.g.lineStyle(2, col, 0.9); o.g.lineBetween(bx - T.half, by, tx, ty); o.g.lineBetween(bx + T.half, by, tx, ty); }
  }
  if (q.face) { const f = G.portrait, p = 3; o.g.fillStyle(0x02060d, 1); o.g.fillRect(f.x - f.w / 2 - p, f.y - f.h / 2 - p, f.w + p * 2, f.h + p * 2); o.g.lineStyle(2, col, 1); o.g.strokeRect(f.x - f.w / 2 - p, f.y - f.h / 2 - p, f.w + p * 2, f.h + p * 2); }
}
function otFollow() { // a talk given as data whose speaker has moved since the band was drawn (someone who walks as they speak): the tail goes with them. The opening's own beats (no `at` of their own) are never redrawn
  const c = OT.cur; if (!c || !c.at || !c.follow || !c.geo) return;
  let at = null; try { at = otAt(c.geo.who); } catch (e) { at = null; }
  const k = at ? Math.round(at.x) + ',' + Math.round(at.y) : '';
  if (k !== c.tailAt) otBand();
}
function otShow() { // the line on show: the band, the frame, the portrait, the tail, the name and the role; its words wait to be typed
  const c = OT.cur, o = OT.o, l = c && otLine(c.st); if (!c || !o || o.dead) return false;
  if (!l) { otHide(); return false; }
  if (l.mute) { otHide(); o.full = ''; o.shown = -1; c.i = c.st.i; return true; } // (a line with no box)
  const P = otPerson(l.who), s = o.scene, key = P.id && typeof avbFaceKey === 'function' ? avbFaceKey(s, P.id) : null, G = otGeo(!!key), col = parseInt(String(P.color).slice(1), 16);
  c.geo = { G, col, face: !!(key && G.portrait), who: l.who }; otBand();
  if (key && G.portrait && s.add.image) {
    if (!o.img) { o.img = s.add.image(G.portrait.x, G.portrait.y, key).setDepth(OPENTALK_CFG.depth + 1); if (c.h.layer && typeof c.h.layer.add === 'function') c.h.layer.add(o.img); else if (o.img.setScrollFactor) o.img.setScrollFactor(0); }
    o.img.setTexture(key).setPosition(G.portrait.x, G.portrait.y).setDisplaySize(G.portrait.w, G.portrait.h).setVisible(true);
  } else if (o.img) o.img.setVisible(false);
  o.name.setText(String(P.name).toUpperCase()).setColor(P.color).setPosition(G.name.x, G.name.y).setVisible(true);
  o.role.setText(P.role || '').setPosition(G.name.x + (o.name.width || 40) + 12, G.name.y + 1).setVisible(!!P.role);
  if (o.words.setWordWrapWidth) o.words.setWordWrapWidth(G.words.w);
  o.words.setPosition(G.words.x, G.words.y).setVisible(true).setText('');
  o.full = typeof o.words.getWrappedText === 'function' ? o.words.getWrappedText(l.text).join('\n') : l.text; // (wrapped before it is typed, so a word does not jump to the next row as its last letters come)
  o.shown = -1;
  o.hint.setPosition(G.x0 + G.w - 10, G.y0 + G.h - 6).setVisible(true);
  c.i = c.st.i; return true;
}
function otHide() { const o = OT.o; if (!o || o.dead) return; [o.g, o.img, o.name, o.role, o.words, o.hint].forEach(x => { if (x && x.setVisible) x.setVisible(false); }); }
function otDestroy() { const o = OT.o; if (!o) return; [o.g, o.img, o.name, o.role, o.words, o.hint].forEach(x => { try { if (x && x.destroy) x.destroy(); } catch (e) { /* (already gone with its scene) */ } }); OT.o = null; }
function otPaint() { // the words of the line on show, as many as the clock says
  const c = OT.cur, o = OT.o; if (!c || !o || o.dead) return;
  const st = c.st; if (st.done) { otHide(); return; }
  if (c.i !== st.i) otShow(); else otFollow();
  const full = o.full || '', m = Math.min(full.length, otShownN(st)); // (a row break takes the place of a space: the typed share is the same by character)
  if (m !== o.shown) { o.shown = m; o.words.setText(typeof avbShown === 'function' ? avbShown(full, m) : full.slice(0, m)); }
}
const OPENTALK = {
  enter(h, beat) {
    const st = otNew(beat), data = beat && typeof beat === 'object' ? beat : null; OT.cur = { st, h, i: -1, at: data && typeof data.at === 'function' ? data.at : null, follow: !!(data && data.follow === true) };
    if (st.done) return false;
    try { if (!otMake(h)) { OT.o = null; return false; } if (OT.o.hint && OT.o.hint.setText) OT.o.hint.setText(data && typeof data.hint === 'string' && data.hint ? data.hint : (typeof uiText === 'function' ? uiText(typeof rvtalkHint === 'function' ? rvtalkHint('open.hint') : 'open.hint') : '')); otShow(); } catch (e) { if (OT.o) OT.o.dead = true; return false; } // (a scene that cannot draw it: the words are not shown and the beat is still its time; the walk does not hang)
    return true;
  },
  update(dt) {
    const c = OT.cur; if (!c || c.st.done) return;
    otStep(c.st, (+dt || 0) / 1000);
    try { otPaint(); } catch (e) { if (OT.o) OT.o.dead = true; } // (the scene is gone under it: the clock goes on, the drawing stops)
  },
  done() { const c = OT.cur; return !c || c.st.done; },
  now() { const c = OT.cur, l = c && otLine(c.st); return l ? { beat: c.st.beat, i: c.st.i, who: l.who, key: l.key, text: l.text, t: c.st.t, read: otRead0(l), full: otFull(l), gap: l.gap || 0 } : null; }, // the line on show and its clock, for the voice (src/openvoice.js, 9-GEN): null when the beat is done
  key(code) { const c = OT.cur; if (!c) return false; const r = otKey(c.st, code); if (r) { try { otPaint(); } catch (e) { if (OT.o) OT.o.dead = true; } } return r; },
  leave() { OT.cur = null; otDestroy(); }
};
if (typeof window !== 'undefined') window.OPENTALK = OPENTALK; // (the walk scene looks for it by name or on window)
