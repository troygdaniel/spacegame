// ---------- Radio SCENES of Mission 1's new story: lines with speakers, played in order with recorded voices (card space-game-m1-hail, step 2; Troy, 7 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// A scene is a list of lines { who, text, gap?, cut? } and pauses { pause: s }. The engine shows the speaker's name (in the speaker's colour) and the words over the flight, plays the line's recording if there is one, and goes
// on when the line is over: a line's own `gap` (seconds after the one before it ends; negative: it comes in over the end of that one, which is cut off with a short fade, `cut`) or the default; a line with no recording is held
// as long as it takes to read. The flight does not stop. Enter skips the whole scene. The voices are Troy's recordings in an untracked folder, m1voices/ (never committed): m1voices/index.js says window.M1AUDIO = { 'Speaker|line': 'file.mp3' };
// a missing folder, file or refused play is never a stall: the line is held as long as it takes to read. No audio is generated here and none leaves the machine.
//   m1sceneStart(scene, def)   begins a scene on the flight scene: def { id, lines }; false when one is already playing          m1sceneFrame(scene, ms)   once a frame: the clock, the lines, the voices, the words
//   m1sceneSkip(scene)         ends it at once (the recordings stop)                                                             m1sceneKey(scene, e)      Enter skips; true when it used the key
//   m1sceneEnd(scene)          takes the words and the voices away and tells the battle (C.m1scene.done)
//   m1sceneRead(line)          PURE: seconds a line is held with no recording (a second and a bit, and the time to read it)
const M1SCENE = { base: 'm1voices/', gap: 0.35, read: { base: 1.2, perChar: 0.055 }, fade: 0.14, keys: ['Enter', 'NumpadEnter'],
  color: { Hale: '#ffd166', Noor: '#6ee7ff', Pim: '#8ff0a4', Arjun: '#c9a3ff', Vance: '#ff9f6e', Blake: '#ffb4a2', Miner: '#d9b38c', Mercs: '#ff5c7a', President: '#ffffff' } };
const m1sceneRead = line => M1SCENE.read.base + M1SCENE.read.perChar * String((line && line.text) || '').length;
function m1sceneIndex() { // window.M1AUDIO, asked for once (a script tag: the folder is a plain folder of files, and a missing one is only a 404 and no voices)
  if (typeof window === 'undefined') return null;
  if (window.M1AUDIO) return window.M1AUDIO;
  if (!M1SCENE.asked && typeof document !== 'undefined' && document.createElement) { M1SCENE.asked = true; try { const s = document.createElement('script'); s.src = M1SCENE.base + 'index.js'; s.onerror = () => { M1SCENE.bad = true; }; document.head.appendChild(s); } catch (e) { M1SCENE.bad = true; } }
  return null;
}
function m1sceneStart(scene, def) {
  if (!scene || !def || !scene.add || scene.m1s) return false;
  const S = scene.m1s = { def, lines: def.lines.slice(), i: -1, t: 0, cur: null, old: [], nextAt: 0.2, over: false, pending: false };
  m1sceneIndex();
  S.band = scene.add.rectangle(W / 2, 134, 820, 96, 0x02060d, 1).setScrollFactor(0).setDepth(59).setAlpha(0);
  S.name = scene.add.text(W / 2, 98, '', uiFont(13, '#ffffff', { stroke: '#02060d', strokeThickness: 3, fontStyle: 'bold' })).setOrigin(0.5).setScrollFactor(0).setDepth(60).setAlpha(0);
  S.txt = scene.add.text(W / 2, 112, '', uiFont(21, '#e8f6ff', { align: 'center', wordWrap: { width: 780 }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5, 0).setScrollFactor(0).setDepth(60).setAlpha(0);
  S.hint = scene.add.text(W / 2 + 400, 184, 'Enter skips', uiFont(13, '#5b7a92')).setOrigin(1, 0).setScrollFactor(0).setDepth(60);
  if (typeof voiceStop === 'function') { try { voiceStop('scene'); } catch (e) { /* nothing was speaking */ } }
  return true;
}
function m1sceneVolume() { const g = typeof G === 'object' && G ? G : null; return g && g.muted ? 0 : g && g.volume >= 0 ? Math.min(1, g.volume) : 1; }
function m1sceneBegin(scene, S, line) { // a line starts: its words up, its recording playing
  S.cur = { line, startT: S.t, audio: null, dur: m1sceneRead(line) };
  const col = M1SCENE.color[line.who] || '#ffffff';
  S.name.setText(String(line.who).toUpperCase()).setColor(col).setAlpha(1); S.txt.setText(line.text).setAlpha(1); S.band.setAlpha(0.6);
  const A = typeof window !== 'undefined' ? window.M1AUDIO : null, file = A ? A[line.who + '|' + line.text] : null;
  if (file && typeof Audio === 'function' && m1sceneVolume() > 0) {
    try {
      const a = new Audio(M1SCENE.base + file); a.volume = m1sceneVolume(); S.cur.audio = a;
      const p = a.play(); if (p && p.catch) p.catch(() => { if (S.cur && S.cur.audio === a) { S.cur.audio = null; S.cur.blocked = a; } }); // refused (the browser lets no sound start before a key or a click): the line is held as long as it takes to read, and the next key or click tries it again (m1sceneKey)
    } catch (e) { S.cur.audio = null; }
  }
}
function m1sceneCut(S, a) { if (!a) return; a.fadeFrom = a.volume; a.fadeT = 0; S.old.push(a); } // fades out and stops over M1SCENE.fade
function m1sceneGapAfter(S) { const nx = S.lines[S.i + 1]; if (!nx) return 0.4; if (nx.pause != null) return 0.3; return nx.gap != null ? nx.gap : M1SCENE.gap; } // after the line that is up: the next one's gap (negative: it comes in over this one's end)
function m1sceneFrame(scene, ms) {
  const C = scene && scene.camp; if (!C) return;
  if (C.m1scene && !C.m1scene.done && !scene.m1s) m1sceneStart(scene, C.m1scene);
  const S = scene.m1s; if (!S || S.over) return;
  const dt = Math.max(0, Math.min(100, +ms || 0)) / 1000; S.t += dt;
  S.old = S.old.filter(a => { a.fadeT += dt; if (a.fadeT >= M1SCENE.fade) { try { a.pause(); } catch (e) { /* gone */ } return false; } try { a.volume = Math.max(0, a.fadeFrom * (1 - a.fadeT / M1SCENE.fade)); } catch (e) { /* gone */ } return true; }); // (a line that was cut off fades out)
  const cur = S.cur;
  if (cur) { const a = cur.audio; cur.dur = a && isFinite(a.duration) && a.duration > 0 ? a.duration : m1sceneRead(cur.line); S.nextAt = cur.startT + cur.dur + m1sceneGapAfter(S); } // the line that is up decides when the next is due: its end (the recording's own length once it is known) plus the next one's gap
  if (S.t < S.nextAt) return;
  const nx = S.lines[S.i + 1]; if (!nx) { m1sceneEnd(scene); return; }
  S.i++;
  if (nx.pause != null) { S.cur = null; S.name.setAlpha(0); S.txt.setAlpha(0); S.band.setAlpha(0); S.nextAt = S.t + nx.pause; return; } // a pause: nothing is up
  if (cur && cur.audio && nx.gap != null && nx.gap < 0) m1sceneCut(S, cur.audio);                                                          // the next one comes in over this one: this one is cut off
  m1sceneBegin(scene, S, nx); S.nextAt = S.t + S.cur.dur + m1sceneGapAfter(S);
}
function m1sceneEnd(scene) {
  const S = scene && scene.m1s; if (!S) return;
  S.over = true;
  [S.cur && S.cur.audio].concat(S.old).forEach(a => { if (a) { try { a.pause(); } catch (e) { /* gone */ } } });
  [S.band, S.name, S.txt, S.hint].forEach(o => { if (o && o.destroy) o.destroy(); });
  if (scene.camp && scene.camp.m1scene) scene.camp.m1scene.done = true;
  scene.m1s = null;
}
const m1sceneSkip = scene => { if (!scene || !scene.m1s) return false; m1sceneEnd(scene); return true; };
function m1sceneKey(scene, e) {
  const S = scene && scene.m1s; if (!S) return false;
  if (e && !e.repeat && M1SCENE.keys.indexOf(e.code) >= 0 && S.t > 0.3) { m1sceneSkip(scene); return true; }
  const b = S.cur && S.cur.blocked; // a key is the gesture the browser wanted: the recording that was refused starts now (from its beginning; the line is a little late)
  if (b) { S.cur.blocked = null; try { const p = b.play(); S.cur.audio = b; if (p && p.catch) p.catch(() => { if (S.cur && S.cur.audio === b) S.cur.audio = null; }); } catch (e2) { S.cur.audio = null; } }
  return false;
}
