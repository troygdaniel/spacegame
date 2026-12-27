// ---------- The walk-in: the scene that shows it (card space-game-walkin-spine) ----------
// ONE Phaser scene, 'WalkIn', hosts every walk scene (src/walkin.js has the order and the shape). It owns the black ground, the skip hint, the keys (Enter or Space ends the scene on screen, Esc ends the walk) and the hand-over into
// the mission: when the sequencer is done it starts the Campaign scene with walkTarget(w). A walk scene draws on the HOST h this scene gives it:
//   h.scene        this Phaser scene (add, tweens, time, cameras: a walk scene may use all of them; everything it adds on h.layer is taken away when the next scene starts)
//   h.layer        a container the scene adds its pictures to (depth 0 and up; the hint is above it at depth 1000)
//   h.title(name, sub)   the stub's way: a big name in the middle and a line under it
//   h.say(text)    a line of words along the bottom (text only until Troy records the voices; the same place for every scene)
//   h.reset(id)    called by the sequencer between two scenes: empties the layer
// A scene that needs sound uses the game's own (sfx(), beep(), src/audio.js). The scene never ends the walk itself: it says done(); the sequencer goes on.
class WalkIn extends Phaser.Scene {
  constructor() { super('WalkIn'); }
  init(d) { this.d = d || {}; this.leaving = false; this.w = walkNew(this.d.event, this.d.ctx); this.host = null; }
  create() {
    const cam = this.cameras.main; cam.setBackgroundColor('#02040a'); if (!this.d.cut) cam.fadeIn(280, 0, 0, 0); // cut: the title's picture goes on as it is (no dip to black; card space-game-polish-title-to-room)
    if (typeof fillSync === 'function') fillSync(this); // Fill the window: from the first frame (src/fillwindow.js)
    this.layer = this.add.container(0, 0).setDepth(0);
    this.hint = this.add.text(W - 24, H - 22, uiText('walk.hint'), uiFont(13, '#6b8296', { letterSpacing: 1 })).setOrigin(1, 1).setDepth(1000).setScrollFactor(0);
    const self = this;
    this.host = {
      scene: this, layer: this.layer,
      title(name, sub) { self.layer.add(self.add.text(W / 2, H / 2 - 12, String(name), uiFont(54, '#e6edf7', { fontStyle: 'bold' })).setOrigin(0.5)); if (sub) self.layer.add(self.add.text(W / 2, H / 2 + 38, String(sub), uiFont(16, '#8fb4c9', { letterSpacing: 2 })).setOrigin(0.5)); },
      say(text) { if (self.sayText) self.sayText.destroy(); self.sayText = self.add.text(W / 2, H - 64, String(text), uiFont(20, '#cfefff', { align: 'center', wordWrap: { width: 900 } })).setOrigin(0.5, 1).setDepth(900); },
      reset() { self.layer.removeAll(true); if (self.sayText) { self.sayText.destroy(); self.sayText = null; } },
      handOff(key, data) { self.leaving = true; self.w.handedOff = true; self.w.done = true; self.w.target = walkTarget(self.w); self.scene.start(key, data); } // the screen goes to a scene of its own (the launch); the walk is over and the Campaign is that scene's to start
    };
    if (Object.prototype.hasOwnProperty.call(this, 'onKey')) delete this.onKey; // the ready room puts its own onKey on this reused scene object; a walk that was stopped in the room (Esc: the Title) must not leave it, or Enter does nothing in the next walk
    this.rvHold = { at: null, fired: false };   // (review A2, src/rvtalk.js: Enter held skips the talk on screen)
    this.input.keyboard.on('keydown', e => { if (typeof rvtalkDown === 'function' && e) rvtalkDown(this.rvHold, e.code, e.repeat, performance.now()); this.onKey(e); });
    this.input.keyboard.on('keyup', e => { if (typeof rvtalkUp === 'function' && e) rvtalkUp(this.rvHold, e.code); });
  }
  onKey(e) {
    if (this.leaving || e.repeat) return;
    if (walkAllKey(e.code)) { walkSkipAll(this.w, this.host); return; }
    if (walkSkipKey(e.code)) walkSkip(this.w, this.host);
  }
  update(time, dt) {
    if (typeof fillSync === 'function') fillSync(this); // the walk keeps its 1280 by 720 picture in the safe area while Fill the window is on
    if (this.leaving) return;
    if (typeof rvtalkDue === 'function' && Object.prototype.hasOwnProperty.call(this, 'onKey') && this.onKey && this.onKey.rvTalk === true && rvtalkDue(this.rvHold, performance.now())) this.onKey({ code: 'Escape', repeat: false, held: true });   // a talk has the keys and says so (onKey.rvTalk: the opening's shot, a corridor scene, the briefing room's talk): Enter held is its Esc. Not the ready room or the mission board, whose Esc is the title
    walkTick(this.w, this.host, dt);
    if (this.w.done && !this.w.handedOff) this.finish();
  }
  finish() { // the walk is over: the mission
    if (this.leaving) return;
    go(this, 'Campaign', this.w.target);
  }
}
