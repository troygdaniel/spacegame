// ---------- The walk-in scene 'launch': the launch seen from above, in the game's own top-down view (card space-game-walkin-launch; the spine is src/walkin.js, docs/WALKIN.md) ----------
// The walk's last scene gives the screen to the Phaser scene WalkLaunch of its own (src/walklaunchdraw.js, the timeline src/walklaunchtime.js: about 12 s; w.ctx.short is true after a loss: the short form, about 5 s). The scene starts the Campaign
// UNDER its picture (walkTarget(w) is the mission's start data and carries walkin: true) and fades the bay picture off it: no cut. Skip is the scene's own (Enter, Space, Escape or a click), the same keys as the walk's.
// Words are content (content/text/walklaunch.md: walkin.launch.*; walk.launch.name is the spine's).
// (the rendered bay, src/bayview.js: with its pictures loaded the launch is BayView: the three fighters leave the bay one after another, then the flight)
walkRegister({
  id: 'launch',
  enter(w, h) { const form = w.ctx && w.ctx.short ? 'short' : 'long'; if (typeof startoutOn === 'function' && startoutOn()) { w.launchBay = true; return; } /* NO LAUNCH AT A MISSION'S START (Troy, 23 Dec 2026; src/startout.js, ?startout=0): the walk ends here and the flight begins with the three out beside the cruiser; no form is carried, so the Campaign plays none */ if (typeof bayViewOn === 'function' && bayViewOn()) { h.handOff('BayView', { form: form === 'short' ? 'short' : 'launch', go: walkTarget(w) }); return; } if (typeof rearBayOn === 'function' && rearBayOn()) { w.ctx.bay = form; w.launchBay = true; return; } h.handOff('WalkLaunch', { form, go: walkTarget(w) }); }, // (card space-game-rear-dock-topdown: with the rear bay on, the launch is the flight's own start (the mission's data carries bay: the form): the walk ends here and the Campaign plays it)
  update() { },
  skip() { },
  done(w) { return w && w.launchBay === true; }, // the old picture takes the screen (the walk is over when it hands off, w.handedOff); the rear bay's launch ends the walk at once, the flight plays it
  leave() { }
});
