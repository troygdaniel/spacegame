# The walk-in: the scenes between the title and the cockpit

Card `space-game-walkin-spine` (Troy, 1 Dec 2026: "just like X-Wing"). The way into a mission is a short walk of scenes, in the same order every time the game starts: TITLE (the existing Title scene, the carrier in space) > APPROACH > READY ROOM (stays until the player chooses the briefing) > BRIEFING > LAUNCH from the seat > the mission. After a WIN: LANDING > READY ROOM (a pilot reacts) > BRIEFING > LAUNCH > the next mission. After a LOSS: Retry > LAUNCH in its short form > the mission. Troy's six decisions are on the card; this note is the shape.

## The pieces

| file | what it is |
|---|---|
| `src/walkin.js` | the SEQUENCER: pure rules, no Phaser (`WALKIN` table, `walkNew`, `walkTick`, `walkSkip`, `walkSkipAll`, `walkTarget`, the switch `walkinOn()`, the ways in `walkGo`). Tested in plain Node: `tests/walkin.mjs`. |
| `src/walkinscene.js` | the Phaser scene `WalkIn`: black ground, the skip hint, the keys, and the host `h` the walk scenes draw on. Starts the Campaign when the walk is done. |
| `src/walkapproach.js`, `walkreadyroom.js`, `walkbriefing.js`, `walklaunch.js`, `walklanding.js` | one file per scene; each registers itself with `walkRegister(...)`. A STUB until its owner replaces it. |
| `content/text/walkin.md` | the spine's words: `walk.hint`, `walk.step`, `walk.<scene>.name`, the N panel row. A scene's own words go in a file of its own (`walk<scene>.md`) with their own keys. |

## The shape of a scene (one agreed shape)

```js
walkRegister({
  id: 'approach',                       // one of: approach, readyroom, briefing, launch, landing
  enter(w, h)  { },                     // the scene starts: draw it
  update(w, h, dt) { },                 // every frame, dt in ms (w.t is the ms in this scene)
  skip(w, h)   { },                     // the skip key was pressed: finish quickly, the sequencer goes on at once; return 'stay' to keep the scene (a scene that steps on each press)
  done(w, h)   { return w.t >= 6000 },  // true when the scene is over by itself (the ready room is done only when the player chooses the briefing)
  leave(w, h)  { }                      // optional: as it ends
});
```

`w` is the walk: `w.event` ('start', 'won', 'retry'), `w.steps`, `w.i`, `w.t`, `w.ctx` (what the mission needs: `level`, `mission`, `techs`, `replay`; `ctx.reaction` is how the last mission went, for a pilot's line; `ctx.short` is true on a retry: the launch in its short form), `w.log`.

`h` is the host: `h.scene` (the WalkIn Phaser scene: add, tweens, time, cameras), `h.layer` (a container: everything added to it is taken away when the next scene starts), `h.title(name, sub)`, `h.say(text)` (a line along the bottom: text only until Troy records the voices), `h.reset(id)`, and `h.handOff(sceneKey, data)`: a LAST scene (the launch) may give the screen to a Phaser scene of its own; the host starts it with `data` (`walkTarget(w)` is the mission's start data) and the walk is over without starting the Campaign itself.

`ctx.noLanding` drops the landing step (a landing shown by a Phaser scene of its own before the walk starts `walkGo(scene, 'won', { ...ctx, noLanding: true, reaction })` when it is done). On a win `ctx.camp` and `ctx.P` are the battle that was won and the progress, for the landing and the pilot's reaction.

A scene that is not registered is skipped; one that throws as it starts, or while it runs, is passed over: the walk never stops on a broken piece and never traps the player.

## Names and words

Every name (ship, pilots, commander) comes from the game's content tables (`CAMP`, `content/text/*`), never from a drawing or a line of code: Troy says the names may change. Every new line of text goes in `content/text` with its key (grep the key first: a reused key silently replaces the old text), gets a rule in `src/voicepack.js` (the `walk.` family is shown-only), and then `node tools/build-content.mjs --seal`, `--check` and `node tests/voicepack.mjs`. Never run `tools/voicepack.mjs`.

## The keys and the switch

- Enter, NumpadEnter or Space ends the scene on screen (not in its first quarter second: the press that began the walk must not skip its first scene); Esc ends the whole walk and flies. A hint for the keys is on the screen (`walk.hint`).
- One switch turns the whole walk off: `?walkin=0` (0, off, no, false; 1, on, yes, true turn it on, the same reading as every address switch, `tests/addrswitch.mjs`) or the N panel row "Walk-in scenes" (`CAMP.flags.walkin`, ON for a player). Off, the ready room (`src/camphubscene.js`) and the briefing are what they were.
- The walk is ON for every browser, a driven one too (the player-looks Chrome batch runs on what Troy plays; it was off for a driven browser for the first hours). The node harness (`nodeGame`) has the flag off unless it is given `walkin: 'table'`. A Chrome test that needs the old flow says `?walkin=0`.

## The ways in (all behind the switch)

- the title's Campaign door (`campaignStart` in `src/campaignscene.js`) > `walkGo(s, 'start')`
- a mission won, the debrief done (`homeAfterWin`) > `walkGo(this, 'won')`
- a lost mission's Enter and the pause card's Restart (`retryMission`) > `walkGo(this, 'retry', ...)`

The hand-over into the mission is `walkTarget(w)`: `{ level, mission, techs, via: 'retry', replay, walkin: true }`: the Campaign scene flies straight to the flight (no story card, no mission card: the walk was the story). Simulation numbers do not change: this is pictures and sequence only.

## The briefing scene (card `space-game-walkin-briefing-map`, 2-GEN)
`src/walkbriefing.js` registers `walkinBriefScene()` (`src/walkinbriefdraw.js`). The BEATS are data about the mission the walk hands it (`src/walkinbrief.js`: `WALKINBRIEFS['1.1']`, or a mission row's own `briefmap`, in the place language of `src/data_briefwalk.js`): each beat says where the camera looks and what the map draws (launch point, route, a hint ring, the goal, the way home); the words are `walkin.brief.<level>.<mission>.<beat>` in `content/text/walkinbrief.md`, one key a beat (the speaker's name is `walkin.brief.who`). Enter or Space goes to the next beat (`skip()` answers `'stay'`), the last one leaves, Esc ends the walk; a mission with no briefmap is passed over at once. Tests: `tests/walkinbrief.mjs` (Node), `tests/walkinbrief-boot.mjs` (Chrome, by hand).

## The launch (card `space-game-launch-through-the-slot`, 3-GEN)
**The cruiser's launch (card `space-game-cruiser-from-intro`, 7 Dec 2026): with `CAMP.flags.cruiserlaunch` on and the battle starting as Hale, the ship in this picture is HALE'S FIGHTER (a ship length 1 L is his drawn length at the flight's start zoom) and the body outside the slot is the CRUISER's own hull with her side bay in its outer face, not the orbital station; the bay, the pad, the clamps, the lane's lights and the camera below are the same. `src/walkcruiser.js` (pure) has the switch and the numbers held to the sim's (the launch speed, where a launched fighter settles); `wslCruiserFaces` (src/walkslot.js) makes her hull: stood up (`WALKCRUISER.zs`), a bow that slopes, windows and the bay's door on her starboard flank, turned (`psi`) so her flank faces the way the ship goes out, and brought down from `WALKCRUISER.big` fighter lengths to her true size, turned to the flight's heading and placed where the flight has her, by the frame's `cjoin` as the camera lifts. The flight's pictures take over at the lift's high half: the flown fighter is laid at the picture's own place, and the cruiser and the rest are laid out from her middle. The title (src/titlecruiser.js) is the same cruiser in profile. A mid-mission undock (the `dockout` form) is a real station and is the station's.**

Out through the slot FROM BEHIND the ship, then the camera lifts to top-down. Units are the ship's length (1 L): the pad is at x -15, the station's outer face (and its slot) at -7.2, the mission starts at 0 (rest, heading 0). `src/walklaunchtime.js` is the pure timeline (`walkLaunchFrame(plan, t)`: ship x and height, clamps, lane lights, the camera as `{ T, theta, phi, dist0, e }`); `src/walkslot.js` is the orbit camera (`wslCam`, `wslProject`, `wslClip`; at theta and phi both 90 degrees it is the game's top-down view and `wslEndDist(px)` puts a ship length at the flight's pixels), the bay (`wslBayFaces`), the pad and clamps, the ship as solid parts of the Sloop's own design (`wslShipFaces`) and 9-GEN's station as faces (`wslStationFaces`, its +z is our +x); `src/walkslotpaint.js` paints one frame on a 2D context (`walkSlotPaint(ctx, f, o)`); `src/walklaunchdraw.js` is the scene (a canvas texture over the Campaign's star layers; the Campaign is launched early, paused and hidden, and resumed on the last frame). The landing mirrors it: the same bay and camera run the other way.

## Launch and docking from the stern (card `space-game-rear-dock-topdown`, 7 Dec 2026)

With the 3D look and the N row `Launch and dock from the stern` on (the default), the walk's `launch` scene no longer hands the screen to `WalkLaunch`: it ends the walk at once and the mission's start data carries `bay: 'long' | 'short'` (`walkTarget`). The flight scene (`src/campaignscene.js`) then plays the launch itself (`rbayStart` in `afterIntro`: the mode is `bay`, the sim is not stepped, `src/rearbaydraw.js` puts the sim's own fighters where `src/rearbay.js` says and drives the camera, the cruiser's see-through top and a hangar drawn under the fighters), and hands the sim over from exactly where the pilots are. After a win `homeAfterWin` plays the docking first (`rbayStart(this, 'dock', done)`) and then starts the walk with `noLanding: true` (the landing scene is not played twice). Esc during the scene skips the scene, not the walk. Off, the walk is as before.

**Softer motion** (card `space-game-slip-transit-soft-dock`, 8 Dec 2026): the staging above is unchanged; the motion is eased. In the launch each ship eases down to `launch.exit` of its speed over the last `launch.settle` seconds and each lane has its own gathering time (`lanes[].accel`); every ship wanders a little off its path and heading (`REARBAY.drift`: `rbDrift`, none on the pad, rising once the clamps let go, none where the path ends); in the docking the run in is a quartic whose slowing eases to nothing at the touchdown; small thruster puffs (`REARBAY.puff`, `rbPuffs`: pure, no random number) are drawn by `rbayDraw`. `tests/rearbaysoft.mjs` pins it.

## The opening ends on the briefing room's centre screen (card `space-game-title-briefing-one-shot`, 12 Dec 2026; play lane only)

The opening's shot (`src/walkopening.js`, `src/openstage.js`, `src/openart.js`: the title's cruiser side-on, through a viewport, the airlock, the corridor, the ready room) ended in a wash of light at the briefing door, and the mission board faded up over a dark ground. With `CAMP.flags.openroom` on (the default; `?openroom=0` puts the light and the fade back) the door has a room behind it (`src/openroom.js`): warm lamps, a table, and the centre screen on the far wall, seen through the door from the ready room. The beat `out` is ONE move: the camera comes in front of the door while it is already going in (`OPENSTAGE.BEATS.out.room`: `span` is the part of the move each number changes in, `d` is the push), passes through the door, over the table and on to the screen until its glass is exactly the frame. The real board (`bscrMount`, made once) is placed on the glass (`OPENSTAGE.screenRect()`, `openRoomAlpha`) as it grows, so the last frame of the move is the board, and a picked mission's briefing plays on the same glass. Enter in the move goes on from where the camera is, quicker; Esc ends on the glass at once. The numbers are a pinhole camera (`openRoomC`, `openRoomProj`, `openRoomScreenRect`), tested in `tests/openroom.mjs`.

The title's cruiser is worn in with `CAMP.flags.opencruiser` on (the default; `?opencruiser=0` shows her as she was): `src/opencruiser.js` paints depth (ribs, shadow, her engines' light on her stern) and a working life (patches, a worn stripe, soot, a pipe run, a bolted-on gun, one odd engine bell) over her picture, and three more running lights each frame. `tests/opencruiser.mjs`.

## The ready room after a mission is the opening's picture (card `space-game-ready-room-new-look`, 12 Dec 2026; play lane only)

With `CAMP.flags.readyroom` on (the default; `?readyroom=0` puts the room of `src/walkinroomdraw.js` back) the room the walk opens is drawn by `src/readyroomlook.js`: the opening's own painter (`OPENSTAGE.drawRoom`) with the camera in front of the briefing door, the opening's pictures of the three on a layer of this room's, and ONE screen on the wall right of the door in the frame of the briefing room's centre screen. That screen carries the level's missions as the board's tiles and the ready room's page card (`src/scrhub.js`, unchanged), which `src/readyroomlook.css` lays on the glass under the class `rrl-on`. The pilot's line is in the opening's talk band at the foot. Enter, L or Space: the camera goes through the door (`rrlPush`: the opening's own push, short), then the walk goes on. `wroomEnter` and `wroomTick` hand over in one line each; the room's model, its keys and `wroomDoor` / `wroomChose` are as they were. A page with no real canvas draws the old room. `tests/readyroomlook.mjs`; the log is `docs/night/readyroom-12dec.md`.

## Dark sides, the pages on the wall screen, and the Envoy's briefing (12 Dec 2026, afternoon; play lane only)

Three cards, each behind a switch of its own.

- **Dark sides beside the briefing room's centre screen** (card `space-game-wall-dark-sides`): with `CAMP.flags.wallsides` on (the default; `?wallsides=0` shows the wall and the bezel as before), `openRoomDraw` ends by taking everything outside the glass to the dark ground while the glass grows over its last part (`OPENROOM.sides`, `openRoomSides`, `openRoomSidesDraw` in `src/openroom.js`). When the board is the frame, a window wider than 16:9 has plain dark beside it, the same dark as the bands over and under it in a tall window. `tests/wallsides.mjs`.
- **The Missions, Refit and Rank pages on the wall screen** (card `space-game-pages-on-wall-screen`): with `CAMP.flags.wallpages` on (the default; `?wallpages=0` puts the rounded panels over the dimmed room back; `?readyroom=0` is the old room and the old pages), a page the ready room's rows open is on the room's wall screen. `src/wallpages.js` moves the room's camera into the screen (`wpgCam`: a zoom about one point until the glass covers the frame), paints the mission board's glass over the frame (`wpgPaint`: the ground, the panel between two rules, a cyan heading that is the row's own word) and gives the page's screen the class `rrl-pg`; `src/wallpages.css` lays the same page (`src/scrhub.js`, unchanged) on it in the board's typeface with square tiles. `rrlTick` and `rrlPaint` hand over in one line each. Esc: the camera comes back out. `tests/wallpages.mjs`.
- **The Envoy's briefing** (card `space-game-12-briefing-in-walkin`): with `CAMP.flags.m2brief` on (the default; `?m2brief=0`: no briefing for 1.2, as before) and the new story's Mission 2 on, the walk's briefing for 1.2 is a talk of eight lines (`M2BRIEF.lines` in `src/m2brief.js`, a draft for Troy to record or rewrite) over a map of Ceres and the miners' east claim, in the shape of Mission 1's (`src/m1brief.js`); `walkinBriefPlan` asks for it in one line when a mission has no beats of its own. A recording is found as Mission 1's are (`m1voices/`, keyed `Speaker|line`); with none a line is only text. In the Envoy the goal panel no longer says to dock at the Works because ore is aboard (`campDockHint`: the ore there reloads the new guns); with a hurt hull it still does. `tests/m2brief.mjs`.
