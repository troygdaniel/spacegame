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
