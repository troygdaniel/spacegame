# A shut hatch hides the fighter under it (card space-game-bay-doors-hide-fighters; 12 Dec 2026)

Troy, in the morning, playing the night's lane: "when docking/undocking in 2d the top sliding doors when they are closed, and the ships are in the docking bay - should hide the fighters."

- **Base:** `night-critic2-12dec` at `b0f92bca` (the build on the lane page). Undo anchor: the local tag `space-game-bay-doors-hide-fighters-before`.
- **Branch:** `night-baydoors-12dec`, worktree `spacegame-4-GAME-baydoors`. Not pushed, not merged anywhere.
- **Rule kept:** the picture only. No clock, path, hatch motion, sim number or layer is changed; no text key; no new file and no new script tag.

## What was wrong

The top-down launch and docking are played at the bow's lifts (`src/rearbay.js` `rbLaunchFront` / `rbDockFront`, drawn by `src/rearbaydraw.js`): over each of the three berths a hatch of two leaves slides apart, the lift raises the fighter, it flies; coming home it settles on the lift, is lowered, and the hatch closes.

The launch puts the three pilots' pictures on layer 5.8 and the hatches on 5.4 ("the hatches over her, the fighters over the hatches"). That is right for a fighter on its raised lift or flying over her. It is wrong for one that is down inside her: it was drawn on top of the deck and on top of the leaves. Seen on the lane page:

1. **The launch (a retry's short form, top-down from its first frame):** all three fighters sit in plain view on the deck, engines lit, while every hatch is shut. As Hale's hatch opens, the leaves slide out from under him.
2. **The docking:** each fighter is lowered, then its hatch's leaves close underneath its picture, and it stays in view on the deck after the hatch is shut. At the end all three sit on a deck whose hatches are shut.
3. **A pilot who was already aboard** (recalled, or docked for mending) is drawn parked on a berth by the cruiser's own picture, all through the docking: a fighter on a shut hatch again. Not seen in a picture (the berth was under the speaker's box or out of the frame); measured: the cruiser's picture differs by a fighter's worth of pixels with and without it.

The long launch from the walk-in is covered for its first eight seconds by the bay seen from the side (`src/hangarplay.js`), so there the fault shows least.

**The flown fighter's rule (`flowntop`, `6eb0c6d7` + `e940f43f`) is not the cause.** It lifts Hale to layer 4.4 only when he stands lower; in the bay he is on 5.8 and the rule leaves him alone (its own test, check 3 and 5). The wingmen had the same fault and the rule never touches them.

## The fix

| # | Change | Hash | Files |
|---|---|---|---|
| 1 | A pilot down inside her (on its berth, the lift down) is cut to the opening between its hatch's two leaves: a mask of its own, the opening's four corners in the world. Nothing shows while the hatch is shut. The cut is taken off the moment its lift goes up. | `5feab882` | `src/rearbay.js` (`RBHATCH`, `rbUnder`, pure), `src/rearbaydraw.js` (`rbayCover`, `rbayUncover`, one line in `rbayPost`, two in `rbayEnd`, the leaves read `RBHATCH`) |
| 2 | The node test. | `c5c8e2d5` | `tests/baydoors.mjs` |
| 3 | While the launch or the docking plays at the lifts, the cruiser draws no pilot parked on her deck. | `7a2fb2bc` | `src/look3dpaint.js` (one condition), `src/rearbay.js` (`rbDeckShut`), `tests/baydoors.mjs` (checks 6 and 21) |

How the two rules agree: in the bay the hatch wins. The cut is a mask and never writes a layer, so `flowntop` and the launch's own 5.8 are as they were; `flowntop` still leaves a picture on 5.8 alone (test checks 19 and 20).

What goes with the fighter: everything painted into its picture is cut with it (the engines' flames, the lights, its shadow). What is not part of its picture and was checked:

- Name labels, the CRUISER AUTO pill, places' names: already put away by the bay scene.
- Hull smoke and the order ring: only drawn in the flight (`mode === 'play'`); the flight's puffs are hidden by the scene.
- The hit mark, the shield arc, the shield-back ring, the ring on taking a ship: each lasts under a second and is made by a sim event or a key; the sim is not stepped in the bay, and a fighter is not down inside her until seconds after it starts. None was seen in any picture.
- The thruster puffs of the bay scene itself are under the fighters (layer 5.4) and stop when a ship is at rest.
- Not touched: the cruiser's own turrets (the blue marks on her deck) are hers and are still drawn over a hatch.

A skipped docking puts the three on their berths under shut hatches at once; at the docking's end the masks stay on until the scene goes (the picture is fading to the ready room), then are given back.

## How it was looked at

Headless Chrome through the repo's lock, muted, one at a time, `CAMP_LOOKS=defaults,walkin,night`, the clock stepped by hand, every picture taken twice. Before: the lane page (`/night-all/index.html?preview=1`). After: this worktree's page with `?preview=1`. The Campaign scene was started with the walk's own launch data (the short form), flown to the flight, and the docking started the way a win starts it (`rbayStart(scene, 'dock')`).

Seen, at each door state, launch and landing (pictures `baydoors-before-*.png` and `baydoors-after-*.png` in the night's shots folder):

| State | Before | After |
|---|---|---|
| Launch, hatches shut | three fighters on the deck | a clean deck |
| Launch, a quarter and a half open | the whole fighter on top of the leaves | the fighter between the leaves, its wings cut by them |
| Launch, open | the fighter in the pit | the same |
| Launch, lift up, flying | whole, over the deck | the same; the next one is cut under its own hatch |
| Landing, lowered, hatch open | the fighter in the pit | the same |
| Landing, half and a quarter shut | the whole fighter on top of the leaves | cut by the leaves |
| Landing, shut | three fighters on the deck | a clean deck |
| Landing skipped | (not pictured) | masks on, nothing on the deck |

No error was logged by the page in any run.

Reasoned, not seen: the long launch's join (the top-down picture takes over at 8.2 s, when all three have left their lifts); the canvas renderer (the game runs on WebGL; a geometry mask is a clip path there); row 3 above was measured, not pictured.

## Tests

- `tests/baydoors.mjs`, 23 checks: the rule; every frame of the long launch, the short launch and the docking (no fighter is ever whole on a berth whose leaves are not fully apart, none that flies is ever cut); the masks on a stand-in scene (made, filled with the opening, emptied, taken off, given back; a skip; a scene that cannot make one); the flown fighter's rule; the parked pilots.
- Every node-only suite of the repo, serially, on `7a2fb2bc`: 457 pass (the 456 of the base and this one).
- `node tools/economy-sim.mjs check`, `node tools/build-content.mjs --check`, `node --check` on the four changed files: pass.

## Undo

Everything: `git reset --hard space-game-bay-doors-hide-fighters-before` on this branch, or do not merge it.

| To undo | Run |
|---|---|
| The parked pilots (row 3) | `git revert 7a2fb2bc` |
| The cut and its test | `git revert 7a2fb2bc c5c8e2d5 5feab882` |

Row 3 stands on row 1's file (`rbDeckShut` sits beside `rbUnder`), so row 1 is undone after row 3. There is no switch on the N panel: this is a fault put right, not a look to choose.

## Assumptions

1. "The top sliding doors" are the hatches over the three lifts at the bow, the only doors the top-down launch and docking have on this build. The stern door of the older launch is off (`REARBAY.front.on`), and there the fighters are under the cruiser's top, which already hides them.
2. A fighter on its raised lift is above the deck and is whole; only one that is fully lowered is cut. The hatch is always fully open while a lift moves, so no leaf is ever over a fighter that is not cut (test checks 7 to 9).
3. With the leaves fully apart the fighter is cut to the pit's own rectangle: the deck round the pit hides what is past its edge (a sliver of shadow).
4. Pilots already aboard are not drawn on the deck during the bay scene. In the flight the deck still shows them parked, as before: that is the flight's look and was not asked about.
5. `PROJECT_STATUS.md` is not changed: the night's branches have not changed it, and ORCH merges.

## Seen and left

- With one pilot left to dock, he lands on the rear berth, which is outside the docking camera's frame at its closest: the landing is not seen. Camera work, not this card.
- In the flight, the cruiser shows pilots who are aboard parked on her deck, where the bay scene now shows shut hatches. Troy's call whether the flight's deck should be clean too.
