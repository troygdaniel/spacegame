// ---------- MUSIC ON THE TITLE AND THE MENUS, AND A STING FOR A WIN AND A LOSS (review A8; Troy said yes, 26 Dec 2026) ----------
// The Title and the menus were silent, and a mission ended with no music of its own.
//   THE MENUS    the flying piece the missions already have (music/machina-flying.mp3: no new file), quietly (RVMUSIC.level, under half of what it has in flight), while one of RVMUSIC.scenes is the
//                scene on top and no flight, walk or film is running. It fades in and out, follows Settings > Sound's Music switch and volume, the master volume and M, and stops in a hidden tab.
//                A browser plays nothing before the first key or click, so the Title is silent until then (as every sound is).
//   THE STINGS   'winSting' as the debrief of a mission won comes, 'loseSting' as the card of a mission lost comes: synthesized (src/audio.js SFX), through the effects' volume, and only with the Music
//                switch on.
//   THE CHATTER  the wingmen's single lines (CAMP.flags.wingtalk, src/campbarks.js: shown only, no recording asked for) were off everywhere but the Flight Lab: on where he plays, as the mission's music
//                and the fight radio already are (through CAMP.flags.laneall: see docs/night/review-a-26dec.md).
// Switch: CAMP.flags.menumusic (on), the address ?menumusic=0, the N panel's row.
//   rvmusicOn()                    the switch
//   rvmusicWants(active)           PURE: does the menu music play, for the list of the scenes that run now
//   rvmusicSting(result)           the scene's line: 'won' | 'lost'
const RVMUSIC = { file: 'music/machina-flying.mp3', level: 0.1, up: 1.4, down: 0.6, look: 300, scenes: ['Title', 'Settings', 'ModsSetup', 'CampHub', 'Journal'], never: ['Campaign', 'WalkIn', 'CampWarp', 'Space', 'Station', 'Surface', 'Hyper', 'DockFly', 'Ending'], m: null, bad: false, timer: null };
function rvmusicOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.menumusic === true;
  try { if (on && typeof location === 'object' && location && /[?&]menumusic=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvmusicWants(active) {
  if (!rvmusicOn() || !Array.isArray(active)) return false;
  return active.some(k => RVMUSIC.scenes.indexOf(k) >= 0) && !active.some(k => RVMUSIC.never.indexOf(k) >= 0);
}
function rvmusicTick() {
  const R = RVMUSIC; if (typeof Audio !== 'function' || typeof window === 'undefined' || !window.game || !window.game.scene || R.bad) return false;
  let active = []; try { active = window.game.scene.getScenes(true).map(s => s.scene.key); } catch (e) { active = []; }
  const want = rvmusicWants(active) && typeof musicUsable === 'function' && musicUsable() && !(typeof document === 'object' && document.hidden) && typeof AUD === 'object' && !!AUD.gesture && typeof audioReady === 'function' && audioReady() && AC.state === 'running';
  if (!want && !R.m) return false;
  try {
    if (!R.m) { const el = new Audio(R.file), g = AC.createGain(); el.preload = 'auto'; el.loop = true; g.gain.value = 0.0001; AC.createMediaElementSource(el).connect(g); g.connect(AUD.master); el.onerror = () => { R.bad = true; }; R.m = { el, g, to: 0, off: 0 }; }
    const m = R.m, to = want ? R.level * MUSIC.vol : 0, now = AC.currentTime; if (Math.abs(to - m.to) < 1e-4) return want;
    if (to > 0 && m.to === 0) { clearTimeout(m.off); m.off = 0; const p = m.el.paused ? m.el.play() : null; if (p && p.catch) p.catch(() => { m.to = 0; }); }
    m.g.gain.cancelScheduledValues(now); m.g.gain.setTargetAtTime(Math.max(0.0001, to), now, to > m.to ? R.up : R.down); m.to = to;
    if (to === 0) { clearTimeout(m.off); m.off = setTimeout(() => { try { m.el.pause(); } catch (e) { /* gone */ } }, R.down * 5000); }
  } catch (e) { R.bad = true; }
  return want;
}
function rvmusicSting(result) {
  if (!rvmusicOn() || typeof sfx !== 'function' || typeof musicUsable !== 'function' || !musicUsable()) return false;
  sfx(result === 'won' ? 'winSting' : 'loseSting'); return true;
}
if (typeof campLanePage === 'function' && campLanePage() && typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.wingtalk = true;   // the wingmen's lines: ON on the page he plays (as CAMP.flags.fightradio, src/campfightradio.js); a Node test or a bot has the table's false
if (typeof window !== 'undefined' && typeof setInterval === 'function' && typeof document === 'object' && document && typeof Audio === 'function') RVMUSIC.timer = setInterval(rvmusicTick, RVMUSIC.look);
