# Q 1: Hale follows smoothly (card space-game-q1-smooth-follow; 12 Dec 2026)

Troy, 05:20, after playing the night lane: "hale.. when hitting q1.. it isnt a smooth follow like his fighters.. its bursts.. not very clean. like he is hitting the gas.. waiting.. then hitting it again. fix that."

- **Base:** `night-polish-12dec` at `f65dcaf5`. Undo anchor: the local tag `space-game-q1-smooth-follow-before`.
- **Branch:** `night-q1-12dec`, worktree `spacegame-4-GAME-q1`. Not pushed, not merged anywhere.
- **Files:** `src/campfleetq.js` (Hale's own flying, `campFleetQHome`, and its numbers `CAMPFLEETQFLY`), `tests/campfleetqsmooth.mjs` (new), this log. No shared file (`src/campaignscene.js`, `src/campaign.js`, `index.html`), no text key, no content.

## Which row Q 1 is

On a lane or lab page the fleet orders replace the Q list's rows (`src/campfleetq.js`, rows fq1 to fq4). Q then 1 is **fq1, "Fly to the goal"** (`campFleetQDo(C, 'go')`). In mission 1.1 the goal is the transport, so:

- the cruiser's autopilot follows the transport (`campFleetQDrive`, a cruise control: it was already smooth, a steady 54 px/s);
- the two pilots guard the cruiser in a V (`campStation`: their wish is the slot's own velocity plus the way to it, the push a share of what they are short of: smooth);
- **Hale is flown for the player to the point of the V, 260 px ahead of the cruiser's nose, and held there until a key** (`campFleetQHome`, home `go`). This is the one that pulsed.

Checked in the real scene with real keys (headless Chrome, Q then 1 on mission 1.1): the list reads `fq1 Fly to the goal, fq2 With me, fq3 Defend the cruiser, fq4 Dock`; after the keys the order is `go`, Hale's autopilot is `go`, the cruiser's trip is to `Transport convoy`.

The same function also flies him for 3 (Defend the cruiser: home to his slot, then the stick is his), 4 (Dock) and the C and X keys (fly to the cruiser, to the picked target and hold beside it). 2 (With me) never moves him. All of them pulsed for the same reason; C and X worst.

## The cause

`campFleetQHome` wrote the thrust KEY as 0 or 1, and the brake as on or off, about a line.

1. **In his slot it let the engine go.** On a lane the flown fighter coasts: with the engine off it keeps 0.55 of its speed each second (`CAMP.coast`). The slot moves with the cruiser at 54 px/s, so with the engine off he lost about 0.5 px/s every frame, slid out of the back of the 30 px slot, and the "near the slot" rule then pressed thrust FULL (1.0) for a frame or two, which also starts the held-thrust build-up again at 20 percent (`CAMP.thrustBuild`). Back in the slot, engine off, and again: about three taps a second, for as long as the order stood. The night's engine hum and the flame follow the same burn, so each tap was seen and heard.
2. **On the way there** the rule was thrust 1 below a speed line and the brake above it, with nothing between, so at the line it turned about from one to the other every frame or two (Dock from 3 km: 164 changes of each in 7 s); and the boost was on under 500 px/s and off over it, so it went on and off about that line too.

The wingmen never had this: nobody writes a key for them.

## The fix (the cause, not the picture)

- **In his place** (within 70 px of the slot and under 90 px/s against it; he stays "in place" out to 130 px) he flies as the wingmen do and as the cruiser beside the transport does: his velocity eases to the slot's own plus 1.5 times the gap a second (at most 90 px/s), the difference closed at four times itself a second. The engine is still, no key is written on and off. The same hold keeps him beside the cruiser or the picked target for C and X.
- **On the way** the thrust is a SHARE (as much as the speed he is short of, full at 80 px/s short), so it eases off. The brake is ONE pull: full thrust while there is room to stop in, then the brake down to the speed the way left allows, then the coast with a little thrust under it. That last line is set a little under the coast's own rate (0.92 of it), so the coast alone brings him down it; with the coast switched off in the N panel it is the old 0.9 of the way left. The brake now also slows him whichever way his nose points near the slot. The boost is one push up to speed at the start of a long way.
- He comes into his slot still moving at up to 45 px/s and is eased to a stop there (the bay: 30 px/s, it is flown into), which keeps the arrival times close to what they were.
- **Not touched:** the wingmen, the cruiser, the formations and the slots, the orders themselves, what a key does (any flight key still takes the stick back at once), and every page without the fleet orders (the shipped game and every node suite but the fleet orders' own keep the old Q list; this code does not run there).

## Before and after

Node, the real rules (`campStep` at 60 a second), mission 1.1 as the lane plays it (the new story, fleet orders, effort, build-up and coast on), seed 3, Hale just launched, the order six seconds in, no key after it. "Thrust changes": times the stick's thrust crossed 0.02. Before is `f65dcaf5`.

| Flight | Thrust changes | Brake changes | Boost changes | Flame shows or hides | Hale's speed, last 10 s (cruiser 53.9 to 54.0) | Off his slot, last 10 s | In his place (40 px) |
|---|---|---|---|---|---|---|---|
| **Q 1 from beside the cruiser, 30 s, before** | 167 | 4 | 0 | 150 | 46.9 to 62.0 px/s | 28 to 29 px (the slot's edge) | 2.20 s |
| **after** | **1** | 0 | 0 | 2 | **53.9 to 54.0 px/s** | 4.5 px | 2.32 s |
| Q 1 from 3 km off, 30 s, before | 151 | 20 | 7 | 120 | 45.6 to 63.3 | 28 to 29 px | 7.30 s |
| after | 1 | 2 | 1 | 2 | 53.9 to 54.0 | 4.5 px | 7.77 s |
| 3 (defend) from 3 km, before | 27 | 22 | 5 | 14 | (the stick is his again) | | 7.18 s |
| after | 5 | 2 | 1 | 2 | | | 7.50 s |
| 4 (dock) from 3 km, before | 164 | 164 | 3 | 1 | | | docked in 7.0 s |
| after | 9 | 2 | 1 | 2 | | | docked in 7.8 s |
| C (to the cruiser) from 3 km, 30 s, before | 271 | 230 | 3 | 48 | 39 to 70 | | |
| after | 15 | 2 | 1 | 2 | 55 to 60 (cruiser 51 to 57) | | |

The wingman in the same flights: at the cruiser's speed, 0.8 px off its slot, before and after (not touched).

Under the 0.02 line the thrust still crosses zero while he comes down the last of the way (39 times in the first flight, 85 in the second, each under two hundredths of full thrust, none once he is in place): the coast only slows him with the engine fully off, so a thrust that eases to nothing ends in a flutter too small for the flame (which needs 0.04) or the hum (0.02) to show.

**Mission 1.1's outcome.** The whole mission with Q 1 and no other key (nobody fights): lost both before and after, as a mission nobody fights should be. Seed 3: lost at 215.7 s before, 223.9 s after; seed 7: 239.3 s before, 221.5 s after. The cruiser 600 of 600 hull in all four. Thrust changes over the whole mission: 760 and 884 before, 4 and 4 after. Mean distance off the slot while the order stood: 29 px before, 7 px after.

**In the real scene** (headless Chrome, muted, `CAMP_LOOKS=defaults,walkin,night`, a page with `?preview=1`, real keys to the flight and Q then 1, twenty seconds stepped a frame at a time): thrust changes 135 before, 1 after; the flame showed or hid 111 times before, once after; the engine hum's level (worked out with the game's own rule from the same burn; nothing was heard) went on or off 104 times before, once after; his speed in the last ten seconds 43.6 to 63.7 px/s before, 52.9 to 54.0 after against the cruiser's 52.9 to 54.0. In place the flame and the hum are off and stay off: he coasts in formation, engine still. No console error.

## What was run

- `node tests/campfleetqsmooth.mjs`: 18 checks (it fails 11 of them on the base).
- Every node-only smoke suite, one after another, on `00c0026b` (the code's tip; this log came after): 445 ran, 0 failed. `node tools/economy-sim.mjs check` and `node tools/build-content.mjs --check` pass. With this log in: `node tests/hygiene.mjs` and `node --check` on the two changed files pass.
- No pinned number moved: the fleet orders are off in every suite but their own, and in the bots and the economy sim.

## What a player may notice that is new

- Holding the point of the V he shows no engine flame (before: a flicker). The wingmen show none either.
- From far off he brakes once, harder and later, instead of feathering the brake; he arrives about half a second later than before (7.8 s against 7.3 s from 3 km) and docks about 0.8 s later.
- The boost on a long way home is one push, so less of his boost store is used.

## Seen and left (not Hale, not this card)

- **With no Q order given, the CRUISER's own station keeping behind the transport in 1.1 taps its thrust** (`m1storyKeep` in `src/m1story.js`, the story's): 24 key changes in 30 s, its speed 51 to 57 px/s, its flame flickering to 0.13. The wingmen follow that saw. After Q 1 the cruiser is on `campFleetQDrive` and is steady. It is the same kind of fault in the story's code, which this card was told to stay out of.
- In 1.1 the point of the V (260 px ahead of the cruiser) is about where the transport flies, so Hale sits on top of the transport's picture while he holds it. As before.

## Undo

| Change | Commit | Files | Undo alone |
|---|---|---|---|
| Hale's smooth flying | `0038ed5f` | `src/campfleetq.js` | `git revert 0038ed5f` (then the test below fails: revert it too, first) |
| The test that pins it | `00c0026b` | `tests/campfleetqsmooth.mjs` | `git revert 00c0026b` |
| This log | (the commit after) | `docs/night/q1-12dec.md` | `git revert` it |

Everything at once: `git reset --hard space-game-q1-smooth-follow-before` on this branch, or do not merge it.
