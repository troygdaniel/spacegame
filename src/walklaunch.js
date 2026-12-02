// ---------- The walk-in scene 'launch': the launch seen from above, in the game's own top-down view (card space-game-walkin-launch; the spine is src/walkin.js, docs/WALKIN.md) ----------
// The walk's last scene gives the screen to the Phaser scene WalkLaunch of its own (src/walklaunchdraw.js, the timeline src/walklaunchtime.js: about 12 s; w.ctx.short is true after a loss: the short form, about 5 s). The scene starts the Campaign
// UNDER its picture (walkTarget(w) is the mission's start data and carries walkin: true) and fades the bay picture off it: no cut. Skip is the scene's own (Enter, Space, Escape or a click), the same keys as the walk's.
// Words are content (content/text/walklaunch.md: walkin.launch.*; walk.launch.name is the spine's).
walkRegister({
  id: 'launch',
  enter(w, h) { h.handOff('WalkLaunch', { form: w.ctx && w.ctx.short ? 'short' : 'long', go: walkTarget(w) }); },
  update() { },
  skip() { },
  done() { return false; }, // the scene takes the screen: the walk is over when it hands off (w.handedOff)
  leave() { }
});
