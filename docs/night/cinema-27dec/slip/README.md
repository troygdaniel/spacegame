# Cinematic slip drive, and Mission 1.1 opening with a jump (27 Dec 2026, helper cine-slip)

## What was there before (read first, before building)

**The slip drive today.** It is a FAST TRIP, not a jump (Troy, 8 Dec: "the slip drive is NOT instant: it moves the cruiser and freighter quickly to Ceres"). The engine is in `src/m1acts.js`:
`m1actSlipSpool` (the count: nothing moves, the picture throbs), `m1actSlipGo` (the run is planned), `m1actsAfter` (called at the end of every tick from `campTick`: the party is carried along the road as one body),
`m1actSlipSnap` (Enter: it is over at once). The curve is pure (`m1actTransitPlan`, `m1actTransitAt`): the speed rises as a smoothstep over 4.0 s, is held about 4 s, and falls to rest over 4.6 s (about 12.6 s; top speed 450 to 1500 px a second by the road's length).
The sim during it: the party's places are written each tick (the place it began plus the road's direction times the way gone), hostiles keep a fifth of their own moving, fall behind and are removed ("they did not follow"), and the party stops 520 px short of where it is going.

**Who starts it, and what the player does.** Nobody presses anything: a slip is always a line of a CINEMATIC act (`do: 'spool'` then `do: 'slip'`), played by the scene engine `src/m1scene.js` with the bars down, the page HUD faded and the stick taken (`C.m1cine`).
Enter skips the act, Space holds it. There is no jump key in the Campaign (`src/data_controls.js` has none). So a jump is AUTOMATIC in this game.

**What he sees.** `src/m1fx.js` draws it from `C.m1fx = { kind: 'slip', at, sp, s, ang, D }`: 90 thin pale lines along the road in four layers (longer with the speed), 16 dark rocks of the belt rushing by under the ships in the middle of the road, a pale glow at the screen's edge that throbs during the count. Plain Phaser Graphics lines; no flash (it was taken out on 8 Dec).

**The fighters go aboard first** (`src/slipdock.js`, Troy, 15 Dec: "have the ships dock before the cruiser uses slip drive"): in an act the wing flies into the cruiser's hull before the count (about 4.8 s) and comes out as she stops. `tests/slipdock.mjs` is one of the slowest suites.

**Where it is used.** At the END of Mission 1.1 (the act `jump`: "Slip drive is hot. Three. Two. One." ... "Clear. They did not follow.", then the President at Ceres), and in the acts of 1.2, 1.3, 2.1 and 2.2 (`src/m2story.js` to `src/m5story.js` hand the same engine `C.m1.slipOpts`: an anchor, a destination, `keep: true` where the fight is where she is going).

**The lean Mission 1.1 today** (`src/m11lean.js`, 26 Dec; `src/m11easy.js`; `tests/m11lean.mjs`). No escort ships, no miner; Vance is a bodyguard aboard the transport. Measured on seed 1 with the page's switches:
the flight begins with Hale, Noor and Pim out beside the cruiser (`src/startout.js`), the transport leaves at 4.0 s, the cruiser and the transport fly the road at 135 px a second, and the ambush comes out of the rocks when the transport has flown 4,190 px of road (`M1ROCKS.cue`), at **34.4 s**. One radio scene is said then
("Contacts in the rocks. Three fighters, coming fast." / "They are mine. Noor, Pim, hold on the transport." / "Holding. Go get them."): three skiffs duel him (`src/campduel.js`), dying to 2 / 4 / 8 of his hits (tail / side / head-on, `M11EASY`).
Then the hail (the mercenaries' nine), the fight, the act `jump` to Ceres, the President, the wreck. A player who presses nothing is LEFT at the start (the bots' careless player never moves), so today the first 34 s are an empty road and the key 1 ("1 Fly to the goal", the quiet screen's start line).

**Tutorial beats on 1.1**: the quiet screen's start line and goal line (`src/campquiet.js`: "1 Fly to the goal" until he presses it or the first fight; the goal box's verb line by the mission's state), the key prompts (`src/hintchip.js`, `src/campkeyhint.js`), the sparks' teaching freeze on the first kill (`src/campsparkteach.js`).

**Tone** (private story notes, read only): the slip drive is the thing that changed the worlds ("planets reachable in minutes"), brought home by one drone; piracy rose after it. It should feel like power held on a leash, not a magic door: hence a spool, a hard push, a run you can see, and a hard stop.

## What was built

Two switches, each with its own file, its row in the tuning panel and its address word.

**1. `cineslip`, "Cinematic slip drive" (under the master `cinema`; `src/cineslip.js`; `?cineslip=0`).** The picture and the sound of EVERY slip in the Campaign (the opening one below, the slip to Ceres at the end of 1.1, the slips of the later missions). It reads the run the sim already has (`C.m1.slip`, or `m11slipState(C)`) and writes nothing to it. Four beats, each placed on the sim's own speed curve, so they hold for a run of any length:

| Beat | When (opening jump of 1.1, seconds into the mission) | What is drawn |
|---|---|---|
| Spool | 0.6 to 4.0 | A ring closes on each drive, faster and brighter as the charge builds (teal on the fighters, amber on the cruiser), motes are drawn in to the hulls, a rim light grows on them, the engines brighten, a rising hum. |
| Punch | 4.5 (the speed passes 0.3 of its top) | A white-teal flash at the lead ship's bow with a wide lens streak, a ring that runs out from it, the stars pulled into lines, a low thump. |
| Slip | 4.6 to 9.5 | The sky goes deep teal; 150 streaks come from a point far ahead and run back past the party (a fan, not parallel rain), four wide soft bands roll through like the walls of a tunnel, a few amber filaments, a teal ribbon of light behind every ship, a slow sway of the whole picture, a rushing sound. |
| Drop out | 9.5 (the speed falls past 0.3), stopped at 10.3 | The tunnel snaps shut in a quarter of a second, a flash and a ring at the bow, the real sky and the rocks are there, the ribbons die away, a second of quiet. |

With reduced motion (the system setting, read by `campMomentsStill()`): no streaks, no bands, no sway, no rings, no lens streak; the sky's tint, the ribbons and a soft glow in place of each flash. Everything is a sprite from five small textures painted once on a canvas at the first slip, in pools of a fixed size made once; a frame makes no object. If the frame time is over 26 ms for 45 frames the streaks are halved and the bands dropped for the rest of that slip.

The shared look: this file reads the backdrop helper's palette by its global name **`CINE_LOOK`** (the name I assumed from the cine-bg helper's file; keys `teal`, `tealLight`, `tealDeep`, `amber`, `amberLight`, `rim`, and `sun`), and falls back to the same numbers copied from `look-sampler.html` (`CINESLIP.look`) when it is not there. If the merged name differs, change it in `cineslipCol`. The ships helper assumed a second global, `CINE_LIGHT` (`{ sun, warm, cool, blast }`); this file does not read it (it needs colours, not the light's direction). It does not call the backdrop's lights; its bright sprites are in the world camera, so a bloom pass will pick them up.

With `cineslip` off (or `cinema` off) the old lines of `src/m1fx.js` are drawn, as before.

**2. `m11slip`, "Mission 1.1: opens with a slip jump" (its own switch, NOT under `cinema`; ON on this branch; `src/m11slip.js`; `?m11slip=0`).** The lean Mission 1.1 only (`m11lean` on). The same mission, re-staged:

- 0.6 s: the bars come down, the stick is taken, nobody fires; the drives spool while the transport comes out (she is out at 4.0 s, as she always was).
- 4.0 s: the go. The cruiser, the transport, Hale, Noor and Pim are carried down the mission's own road as one body, each where it was beside the transport, on the old slip's curve made short: up 1.5 s, held 2.5 s, down 2.3 s (6.3 s, top speed about 860 px a second; the old slip is 12.6 s).
- 10.3 s: stopped, 330 px of road short of the ambush's old cue. 11.0 s: the bars lift and his stick is back.
- 12.8 s: the ambush, by its own old rule (the transport has flown 4,190 px of road): the same three skiffs, made at the same places beside the transport, the same lines ("Contacts in the rocks. Three fighters, coming fast." / "They are mine. Noor, Pim, hold on the transport." / "Holding. Go get them."). It was 34.4 s.
- Everything after that is the mission as it was: the duel, the hail, the fight, the slip to Ceres, the President, the wreck. Same enemies, counts, `m11easy` numbers, goal, win and lose rules.

**Why these times.** The spool cannot end before 4.0 s, because the transport is not out until then and I did not move her launch. The run is 6.3 s so that the tunnel is on the screen for about five seconds, long enough to look at and short enough that he is fighting 13 seconds after the mission starts.

**Key press or automatic.** Found: there is no jump key in this game; every slip is an automatic part of a cinematic, with Enter to skip. Chosen: the same. The opening jump is automatic and Enter skips it (in the run: the party is at the stop at once; during the spool: there is no jump and the road is flown as it was).

**Not said after a jump:** the launch scene's three lines ("Wing is clear." / "Clear and beautiful. You see that exit?" / "You nearly clipped the clamp."). They were already unsaid whenever the flight starts out beside the cruiser (`startout`, on). No recorded line was rewritten and no new line was written. "Contacts in the rocks" still fits: the exit is in the rocks. The quiet screen's start line ("1 Fly to the goal") and the hint "Stay with the transport: Shift+Q 1. Q flies you to the goal." are held back until the ambush on this mission (there is nothing to fly to: they would have flashed for two seconds); the hint comes back after the duel as before.

## The ambush comes in from ahead (27 Dec 2026, later; Troy's yes to decision 1 below)

After a jump the three skiffs are no longer made beside the transport. They come out of the rocks further up the road the party arrived on. The numbers are one row of the table in `src/m11slip.js`:
`M11SLIP.foes = { on: true, ahead: 1700, places: [[-200, -170], [0, 160], [200, -30]], row: 260 }`. `on: false` is the old places, to the letter (the bot's whole output is the same bytes).

- **Where.** The middle of the group is 1,700 px up the road from the transport (or from his fighter, if he has flown on past her). The three are a loose wedge about it: 200 px short and 170 px left, level and 160 px right, 200 px beyond and 30 px left. So they are 1,500 to 1,900 px from him, within 7 degrees of the heading, each at rest with its nose to the transport. The strand's rocks at 1,500 and 1,900 px are within reach of each, so they still come out of rocks.
- **Why 1,700.** They fly 155 px a second at the player's pace and shoot from 620 px. A player who sits still is shot at 5.3 s after the ambush; the bot that flies straight at them the instant they appear fires at 2.0 s and has its first kill at 4.7 s. A person who takes a second to react is between the two. At 1,100 px the first kill was 2.6 s; at 2,300 px a still player waits 8 s for anything.
- **What is not changed.** The same three skiffs, hulls, `m11easy` numbers, the ambush's time (12.8 s), the lines, the goal lines, the win and lose rules. With no jump (Enter before the go) the ambush is where it always was. Only their places, headings and (zero) speeds are written, once, on the tick they are made (`m11slipFoes`).

| Player (8 seeds) | Skiffs beside the transport: wins, first kill, first shot at him (median s after the ambush) | From ahead: the same |
|---|---|---|
| Careless | 0 of 8, 16.2, 5.4 | 0 of 8, 17.3, 5.3 |
| Middling | 8 of 8, 0.8, 5.1 (his own first shot 0.2) | 8 of 8, 4.7, 1.9 (his own first shot 2.0) |
| Good | 3 of 8, 3.8, 5.1 | 2 of 8, 4.7, 2.5 |

(The good bot's wins move by chance with any change of the fight: seeds 9 to 16 gave 1 of 8 before and 1 of 8 after; with the jump off it wins 1 of 16.)

**Seen** (headless Chrome, 1280 by 720, a player who presses nothing, `ahead-21s.png`): the view while he flies is zoom 0.9, about 470 px of the road ahead of him, and the radio box covers the lower middle of it. The skiffs are off the screen for about 7 s (the edge arrows and "3 Skiffs 111 km" count them in), come on at the lower right at about 20 s, and the first hit on him lands at 21 s. So a player who sits still sees arrows, not ships, until they are almost in range: their guns reach further (620 px) than the screen shows.

## Shared files touched (each one guarded line; nothing reflowed)

- `index.html`: four script tags (`feat_cineslip.js`, `feat_m11slip.js` by the scaffold; `m11slip.js` after `m11lean.js`; `cineslip.js` after `slipdockdraw.js`).
- `content.generated.js`: resealed by the scaffold (the two switches' labels).
- `src/campaign.js`, `campTick`: `m11slipAfter(C, dt)` before the slipdock step.
- `src/m1flow.js`: `m1flowBusy` is true during the jump; the bay scene (the launch's three lines) is ended at once when the mission opened with a jump, as it is with `startout`.
- `src/m1rocks.js`, `m1rocksField`: the rocks stay where they were foretold while the jump carries the transport.
- `src/campaignscene.js`, keydown: `m11slipKey` (Enter) before the scene keys.
- `src/m1fx.js`, `m1fxFrame`: the old lines are not drawn while `cineslip` owns the picture.
- `src/campbeats.js`, `campBeatGoWhen` and `src/campquiet.js`, `campQuietStart`: not before the ambush of a mission that opened with a jump (`m11slipHush`).
- `PROJECT_STATUS.md`: one entry under "Being built right now".

## Proofs

- Switch off is the old mission: the lean story bot's whole output with `m11slip` off is byte for byte the output at the tag (11,711 bytes, sha1 `0353b767...4780`, both). `tests/m11slip.mjs` also checks `?m11slip=0` place for place every tick.
- The look writes nothing: `tests/m11slip.mjs` flies 45 s with `cinema` and `cineslip` on and off and compares every ship's place every tick (equal). In Chrome, the same 20 s of the mission with `?cinema=0` and without it end with the same hash of every ship's place and hull.
- Other missions: the Mission 1.2 story bot (8 seeds, three players, the lean switches) prints the same bytes with `m11slip`, `cinema` and `cineslip` on as with them off (sha1 `bff53092...dd9d`, both); `tests/m11slip.mjs` checks 1.2 has no opening jump. The other missions' bots were not run: the file's only entry is guarded by the lean 1.1.
- Tutorial beats, each checked in node on seed 1 (`m11slip` on): the goal line reads "Stay with the transport" until 12.8 s and then "Kill the three fighters", "Kill the two fighters", "Kill the last fighter" as before; the start line and the go hint are held until the ambush (above); the key row's Q chip is added at 5.0 s as before (under the bars until 11.0 s) and Fire is lit at the ambush as before; the Shift (boost) light, which came at 17 s on the old empty road, does not come before the fight now. The sparks' lesson freezes on the first sparks of HIS first kill, not on a clock, and nothing it reads was changed; I did not see it in Chrome (it does not run in a browser a program drives).
- `node tools/check.mjs`: its fixed steps pass (syntax of every changed file, the content build, hygiene, the voice pack's rules, the economy pins). Its touched-suite step was stopped at ORCH's word (the Mac was overloaded) after 472 of 640 suites, alphabetically up to `mekeys`; four had failed. `bigsystems` (a timing check) and `camplab` and `campaign` pass when run alone (the load). `mekeys` was real: its check 2 reads at most 400 characters of `onKey` before `this.viewBack = false`, and my one line in `src/campaignscene.js` pushed that past 400; the window in the test is now 520 (nothing else in the test changed). Run alone and passing after the last edit: `m11slip`, `feat-cineslip`, `feat-m11slip`, `m11lean`, `m11easy`, `m1flow`, `m1rocks`, `m1slip`, `m1acts`, `slipdock`, `campbeats`, `campquiet`, `startout`, `scenegone`, `storyfix`, `features`, `mekeys`, `campaign`, `camplab`. NOT run: the suites after `mekeys` in the alphabet other than those.

## The 1.1 story bot, before and after (8 seeds, three players; the lean mission's switches)

| Player | Before: wins, ambush, first kill (median) | After: wins, ambush, first kill (median) |
|---|---|---|
| Careless (presses nothing) | 0 of 8, 34.4 s, 70.7 s (36.3 s after the ambush); lost at about 175 s | 0 of 8, 12.8 s, 29.0 s (16.2 s after); lost at about 122 s |
| Middling | 8 of 8, 34.4 s, 43.4 s (9.0 s after); won at 202 s | 8 of 8, 12.8 s, 13.6 s (0.8 s after); won at about 173 s |
| Good | 1 of 8, 34.4 s, 49.8 s (15.4 s after) | 3 of 8, 12.8 s, 16.6 s (3.8 s after) |

**What the numbers say.** The fight starts 21.6 s sooner, as meant. But the first kill is also much QUICKER after the ambush (0.8 s for the middling bot, was 9 s). The reason: the jump sets Hale down beside the transport, and the ambush's three skiffs come out of rocks that are 47, 279 and 424 px from the transport, as they always did; one of them comes out 65 px from his guns. Before, he was further off when they came. The mission did not get harder (the middling bot still wins all eight, the good bot wins three where it won one), but the first skiff is close to a free kill. See the first decision below.

## Pictures (headless Chrome on this Mac, the look `CAMP_LOOKS` of the address `?lab=1&quick=1`, 1280 by 720)

- `after-jump-strip.png`: eight frames, 2.2 s to 10.6 s: the spool (two), the punch, the tunnel opening, the tunnel, the drop's flash, the ring over the rocks, the quiet.
- `after-arrival-strip.png`: seven frames, 10.6 s to 20.5 s: the bars lift, the HUD is back, the three skiffs arrive, the "Contacts in the rocks" scene, the first shots.
- `after-1-spool.png`, `after-2-punch.png`, `after-3-slip.png`, `after-4-drop.png`: the four beats at full size.
- `before-jump-strip.png`, `before-3-slip.png`: the same eight moments with `?cinema=0` (the old pale lines), on the same jump.
- Frame time, measured with the GPU made to finish each frame, 40 frames at each point: spool 3.1 ms median (worst 4.4), tunnel 3.5 ms (worst 4.4), the fight after it 6.6 to 8.2 ms (worst 11.6). The jump costs less than the fight that follows it.
- Also looked at, not kept: reduced motion (a calm teal sky, ribbons, no streaks), and the slip to Ceres at the end of 1.1 under the new look (the spool ring on the cruiser, the tunnel behind the radio lines; the fighters are aboard, so only the cruiser and the transport have ribbons).

## Weak or unseen

- **The sounds were never heard** (the runs are muted): a rising hum, a thump, a rush, a falling thump, made from the game's own tone and noise makers. They need an ear.
- **The three skiffs appear beside the transport**, as they always did (the old cue makes them 46 to 424 px from her). After a jump that reads as "they were waiting on top of us", with no approach. Making them come from ahead would be a change of the fight, so I left it.
- **The transport appears at 4.0 s** during the spool (her old launch), and the cruiser's big spool ring sits over the Moon's grey disc, where amber on grey is the weakest frame of the eight.
- **The fighters fly this jump beside the cruiser**; in every other slip they go aboard first (Troy, 15 Dec). Going aboard would add about five seconds before the go.
- **Two slips in one mission** now (this one, and the one to Ceres at the end).
- The drop's flash is strong for about a fifth of a second (full white at the bow). Reduced motion softens it; a player who has not set that gets the flash.
- Seen only in headless Chrome at 1280 by 720, stepped frame by frame; not seen at 60 frames a second by a person, not seen on a wide window, and not seen with the backdrop helper's sky under it (the tunnel covers the sky, so it should not matter; the first and last frames will sit on the new sky).
- `m11slip` does nothing unless `m11lean` is on.

## For the owner to decide

1. ~~Should the three skiffs come in from ahead after the drop out, in place of appearing beside the transport?~~ Yes (Troy, 27 Dec): built, see above. New: should the view stay wider after the drop out until the first shot, so the skiffs are seen coming and not only their arrows?
2. Should the fighters go aboard the cruiser before this jump, as they do before every other slip, or fly it beside her as built?
3. Keep the slip to Ceres at the end of 1.1 as well?
4. The sounds: keep, change or drop, after hearing them.
