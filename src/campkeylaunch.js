// ---------- HE LAUNCHES AND DOCKS BY HIS OWN KEY (Troy, 18 Dec 2026) ----------
// Troy, playing: "i want to control the docking / undocking", then "id rather some keystrokes... simple for now. flight status check.. up arrow to undock..etc". NOT free flying in the bay: the launch and the
// way home are the game's own (src/rearbaydraw.js, src/campdock0.js); what is his is WHEN.
//   THE LAUNCH   a mission starts HELD in the bay: the launch from the cruiser (src/rearbaydraw.js rbayStart, forms 'long' and 'short') stands on its first frame, its clock not running. Deck control runs a short
//                flight status check, one line at a time in the launch's own caption (CAMPKEYLAUNCH.checks: five lines the first time; after a loss, Retry, only the last one), each up CAMPKEYLAUNCH.lineMs;
//                Enter or Space (the launch's own skip keys) hurries to the next line. Under the last line the prompt stands: "UP ARROW  undock" (the thrust key of the key table, src/data_controls.js
//                CAMP_KEYS.up: the Campaign has no rebinding, and W is the wing's key, not a thrust). NOTHING LAUNCHES UNTIL HE PRESSES IT; it may be pressed during the check too (the rest of the check is dropped).
//                Then the launch plays as it always did and hands him the stick; Enter, Space, Escape or a click skip the played-out launch only AFTER his key. The check's lines are shown, never said.
//   THE DOCK     in flight, beside the cruiser, the prompt "DOWN ARROW  dock" stands where the docking panel stands (src/campdock0draw.js), and the brake key (CAMP_KEYS.down) starts the way home: it IS key 0's
//                own press (campDock0OneKey: the same autopilot, the same landing, a new flight key or 0 hands the stick back; the brake still held is not read until it is let go). ALLOWED (campKeyLaunchDockOk)
//                only: with the one button dock on (campDock0One), he is alive and flying (not aboard, not on the way in, not just launched: CAMPKEYLAUNCH.after ms), within CAMPKEYLAUNCH.range px of her,
//                no film of the story has the stick, no list or map has the arrows, and NO SEEN HOSTILE is within CAMPKEYLAUNCH.clear px of him (in a fight beside her Down is his brake, never a dock by
//                mistake; 0 docks him there as it always did). Key 0, the right click and the Q list's Dock are untouched. Aboard, 0 or Up launches him, as since 15 Dec. Nothing docks him by itself.
//   LEFT ALONE   the way home after a WIN (rbayStart 'dock': the mission is over, it plays itself and Enter skips it), the cruiser's own fly-in at an outpost (src/dockfly.js), and the two older launch pictures
//                that play only with the rear bay off (src/walklaunchdraw.js, src/bayview.js).
// THE SWITCH: CAMP.flags.keylaunch (ON), ?keylaunch=0 in the address: the launch plays by itself and Down is only the brake, exactly as before. Picture and keys only: nothing here is read by the sim.
// PURE (no Phaser, no page, no clock): tests/keylaunch.mjs. The launch's side is in src/rearbaydraw.js (B.hold); the dock's prompt is drawn at the foot of this file. Words: content/text/keylaunch.md.
//   campKeyLaunchOn()                  the switch
//   campKeyLaunchCap(id)               the cap a prompt prints for a key of the table: 'UP ARROW', 'DOWN ARROW'
//   campKeyLaunchNew(form)             the hold of a launch: { form, keys: [content keys], i, t (ms on this line), done (the last line is up: the prompt stands), go (he pressed it) }
//   campKeyLaunchStep(S, ms)           the check's clock; true when a new line came up
//   campKeyLaunchKey(S, code)          a key during the hold: { used: true, go (the launch starts), next (the check was hurried) }; every key is used: nothing else acts in the bay
//   campKeyLaunchView(S)               what the caption shows: { tower, line, a (0 to 1: the line's fade in), prompt ('' until the last line is up) }
//   campKeyLaunchDockOk(C, owned)      may Down dock him now (owned: a list or the map has the arrows)       campKeyLaunchDockPrompt(C, owned)   the prompt's words, or ''
//   campKeyLaunchDockKey(C, code, owned)   the scene's key: { used, ok }; used only when it docked him
//   campKeyLaunchPageRect(s, sox, soy)     the drawn dock prompt's rectangle for the edge pills to keep clear of, or null
const CAMPKEYLAUNCH = {
  addr: 'keylaunch', memo: { s: null, v: null },
  autoLaunch: true,                             // Troy 20 Dec ("auto undock when missions start"): the launch plays by itself, no hold and no check; Down still docks him. false: held for UP ARROW, as on 18 Dec
  lineMs: 1300, fadeMs: 250,                    // a line of the check is up this long, and fades in over this
  checks: { long: ['keylaunch.check.1', 'keylaunch.check.2', 'keylaunch.check.3', 'keylaunch.check.4', 'keylaunch.check.5'], short: ['keylaunch.check.5'] },
  hurry: ['Enter', 'NumpadEnter', 'Space'],     // the keys that hurry the check (the launch's own skip keys; Escape is not one: it does nothing in the hold)
  range: 700,                                   // px from the cruiser inside which Down docks him (her slow mend's own "beside her")
  clear: 900,                                   // px: a seen hostile this near him and Down is only his brake
  after: 20000,                                 // ms after a launch before the prompt comes (20 s since the night walk of 18 Dec 2026: at 4 s "DOWN ARROW  dock" was the first thing a mission said to him; it was 4000)
  away: 700,                                    // px: and not until he has been farther than this from the cruiser once since that launch (he has flown somewhere: now docking is a thing to offer)
  draw: { above: 14, padX: 14, h: 30, size: 15, depth: 40, ink: 0x04101c, edge: 0x9fe9ff, text: '#e6f6ff' } // the dock prompt's chip (the docking panel's place and ink)
};
function campKeyLaunchAddrOff() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPKEYLAUNCH.memo;
    if (M.s !== s) { M.s = s; M.v = /[?&]keylaunch=(0|off|false|no)(?:&|#|$)/i.test(s); }
    return M.v;
  } catch (e) { return false; }
}
const campKeyLaunchOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.keylaunch && !campKeyLaunchAddrOff();
function campKeyLaunchCap(id) {
  const k = typeof CAMP_KEYS === 'object' && CAMP_KEYS && CAMP_KEYS[id] ? CAMP_KEYS[id] : null; if (!k) return '';
  return (String(k.k) + (/^Arrow/.test(String((k.codes || [])[0] || '')) ? ' arrow' : '')).toUpperCase();
}
const campKeyLaunchText = (key, vars) => (typeof uiText === 'function' ? uiText(key, vars) : key);

// ---- the launch: the hold and the flight status check ----
function campKeyLaunchNew(form) { const K = CAMPKEYLAUNCH; return { form: form === 'short' ? 'short' : 'long', keys: (form === 'short' ? K.checks.short : K.checks.long).slice(), i: 0, t: 0, done: false, go: false }; }
function campKeyLaunchStep(S, ms) {
  if (!S || S.go) return false; const n = S.keys.length;
  if (S.i >= n - 1) { S.i = Math.max(0, n - 1); S.t += Math.max(0, +ms || 0); S.done = true; return false; }
  S.t += Math.max(0, Math.min(100, +ms || 0));
  if (S.t < CAMPKEYLAUNCH.lineMs) return false;
  S.i++; S.t = 0; S.done = S.i >= n - 1; return true;
}
function campKeyLaunchKey(S, code) {
  if (!S || S.go) return { used: false };
  if (typeof campKeyIs === 'function' && campKeyIs('up', code)) { S.go = true; return { used: true, go: true }; }
  if (CAMPKEYLAUNCH.hurry.indexOf(code) >= 0 && S.i < S.keys.length - 1) { S.i++; S.t = 0; S.done = S.i >= S.keys.length - 1; return { used: true, next: true }; }
  return { used: true };
}
function campKeyLaunchView(S) {
  if (!S || S.go) return null;
  return { tower: campKeyLaunchText('walkin.launch.tower'), line: campKeyLaunchText(S.keys[S.i]), a: Math.min(1, S.t / CAMPKEYLAUNCH.fadeMs), prompt: S.done ? campKeyLaunchText('keylaunch.prompt.undock', { key: campKeyLaunchCap('up') }) : '' };
}

// ---- the dock: Down, beside her, when nothing is near ----
function campKeyLaunchDockOk(C, owned) {
  if (owned || !campKeyLaunchOn() || !C || C.result || !C.carrier || !(C.carrier.hp > 0)) return false;
  if (typeof campDock0One !== 'function' || !campDock0One(C) || typeof campDock0Hale !== 'function') return false;
  const K = CAMPKEYLAUNCH, f = campDock0Hale(C), Q = C.fq, D = C.dock0, c = C.carrier; if (!f || !(f.hp > 0)) return false;
  if ((Q && (Q.docked || Q.home === 'dock')) || campDock0OnPad(C) || (D && (D.st === 'landing' || D.st === 'out'))) return false; // aboard, on the way in, or just off the deck
  if ((C.m1cine && C.m1cine.on) || (C.m1 && C.m1.act)) return false;                                     // a film of the story has the stick
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  if (f.launchAt != null) { if (f.klAt !== f.launchAt) { f.klAt = f.launchAt; f.klFar = false; } if (d(f, c) > K.away) f.klFar = true; if (C.t - f.launchAt < K.after || !f.klFar) return false; }   // just launched: not for `after` ms, and not until he has been `away` px from her once (f.klFar, of this launch: f.klAt)
  if (d(f, c) > K.range) return false;
  const hs = typeof campTgtList === 'function' ? campTgtList(C) : [];
  return !hs.some(u => u.hp > 0 && d(u, f) <= K.clear);
}
// WHERE D DOCKS HIM (src/campdockkey.js; Troy, 22 Dec 2026) the prompt names D and Down is only his brake: D docks him from anywhere, so the arrow that also stops his ship is not a dock key there
const campKeyLaunchDockD = C => typeof campDockKeyOn === 'function' && campDockKeyOn(C);
// THE PROMPT ONLY WHEN A STOP WOULD DO SOMETHING (Troy, 27 Dec 2026: "d dock .. shouldnt appear unless its relevant.. just cruising, it feels like i should be pressing it"): a hurt hull, room in the rack, pulses spent
// (campDock0Needs, src/campdock0.js: what the crew below would do). The key itself is not gated: D still docks him whenever it did.
const campKeyLaunchDockWorth = C => { const f = typeof campDock0Hale === 'function' ? campDock0Hale(C) : null; return !!f && (typeof campDock0Needs !== 'function' || campDock0Needs(C, f)); };
const campKeyLaunchDockPrompt = (C, owned) => (campKeyLaunchDockOk(C, owned) && campKeyLaunchDockWorth(C) ? campKeyLaunchText('keylaunch.prompt.dock', { key: campKeyLaunchDockD(C) ? String(campDockKeyCap()).toUpperCase() : campKeyLaunchCap('down') }) : '');
function campKeyLaunchDockKey(C, code, owned) {
  if (campKeyLaunchDockD(C)) return { used: false };
  if (typeof campKeyIs !== 'function' || !campKeyIs('down', code) || !campKeyLaunchDockOk(C, owned) || typeof campDock0OneKey !== 'function') return { used: false };
  const r = campDock0OneKey(C, campKeyCodes('dock0')[0], owned); // key 0's own press: nothing of the way home is forked
  return { used: !!(r && r.used && r.ok), ok: !!(r && r.ok) };
}

// the dock prompt is a panel to the page's edge pills while it is up (night walk, 18 Dec 2026: at a mission's start the Miner's pill, lifted over the speaker's box, lay ON "DOWN ARROW  dock"): its rectangle as the
// other canvas panels give theirs (a centre { x, y, w, h } in the page's game px: the safe area's numbers plus where it starts, sox and soy), or null. The pills then slide along the border off it (src/camppagehud.js).
function campKeyLaunchPageRect(s, sox, soy) { const V = s && s.juice && s.juice.keylaunch, q = V && V.on ? V.rect : null; return q && q.w > 0 ? { x: q.x + (+sox || 0), y: q.y + (+soy || 0), w: q.w, h: q.h } : null; }
// ---- the dock prompt, drawn: one chip where the docking panel stands (it is never up with it: the panel is the way in's and the deck's) ----
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'keylaunch', flag: 'keylaunch',
  reset(s) { s.juice.keylaunch = null; },
  hide(s) { const V = s && s.juice && s.juice.keylaunch; if (V && V.on) { V.on = false; V.key = ''; V.g.setVisible(false); V.t.setVisible(false); } },
  idle(s) { this.hide(s); },
  frame(s) {
    if (!s || !s.add || typeof s.add.text !== 'function' || typeof s.add.graphics !== 'function') return;
    const K = CAMPKEYLAUNCH.draw, C = s.camp, owned = !!s.mp || (!!s.pn && typeof campPanelOwnsArrows === 'function' && !!campPanelOwnsArrows(s.pn));
    const words = s.mode === 'play' && !(typeof s.hudHides === 'function' && s.hudHides()) ? campKeyLaunchDockPrompt(C, owned) : '';
    let V = s.juice.keylaunch;
    if (!words) { this.hide(s); return; }
    if (!V) V = s.juice.keylaunch = { on: false, key: '', g: s.add.graphics().setScrollFactor(0).setDepth(K.depth), t: s.add.text(0, 0, '', uiFont(K.size, K.text, { fontStyle: 'bold' })).setOrigin(0.5).setScrollFactor(0).setDepth(K.depth + 2) };
    const R = typeof campDock0PanelRect === 'function' ? campDock0PanelRect(0) : { x: 440, y: 540, w: 400, h: 54 }, cx = R.x + R.w / 2, cy = R.y + R.h - K.h / 2, key = words + '|' + cx + '|' + cy;
    if (V.on && V.key === key) return;
    V.on = true; V.key = key; V.t.setText(words).setPosition(cx, cy).setVisible(true);
    const w = V.t.width + K.padX * 2; V.rect = { x: cx, y: cy, w, h: K.h };
    V.g.clear().setVisible(true); V.g.fillStyle(K.ink, 0.88).fillRoundedRect(cx - w / 2, cy - K.h / 2, w, K.h, 6); V.g.lineStyle(1, K.edge, 0.7).strokeRoundedRect(cx - w / 2, cy - K.h / 2, w, K.h, 6);
  }
});
