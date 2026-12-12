# The cruiser keeps its place smoothly in 1.1 (card space-game-cruiser-keep-smooth; 12 Dec 2026)

Found beside Hale's Q 1 bursts (`docs/night/q1-12dec.md`, "Seen and left"): with no Q order given, the cruiser's own station keeping behind the transport in mission 1.1 tapped its thrust, and the wing followed. Troy may have seen this before he ever pressed Q then 1.

- **Base:** `night-q1-12dec` at `24f421c1`. Undo anchor: the local tag `space-game-cruiser-keep-smooth-before`.
- **Branch:** `night-keep-12dec`, worktree `spacegame-4-GAME-keep`. Not pushed, not merged anywhere.
- **Files:** `src/m1story.js` (`m1storyKeep` and its numbers `M1STORY.station`), `tests/m1keepsmooth.mjs` (new), this log. No shared file (`src/campaignscene.js`, `src/campaign.js`, `index.html`), no text key, no content.

## READ FIRST: the mission's end time, run by run

**Who lives and how it ends did not change. The scripted beats did not move. No pin moved. But the end time of one seeded run with no player input moved by tens of seconds, and it does that for ANY change, however small.**

- Outcome over seeds 1 to 12, no player input: lane page 12 of 12 won before and after; plain page 12 of 12 lost before and after. The cruiser 600 of 600 hull in all 48 runs.
- The story's timed beats are the same to the tenth of a second in all 48: the miner's call 51.3 s, Pim away 61.0 s, the bite 71.0 s, the ambush 83.8 s.
- After the first fight starts (84 s) every later beat waits for "all hostiles dead", and how long a fight that nobody steers takes is chaotic. As a control, the OLD rule with the station one pixel farther back (410 to 411 px) moves single runs by as much: lane seed 2 by +84 s, plain seed 1 by +30 s.
- So the fair measure is the average over seeds:

| No player input, seeds 1 to 12 | Old rule (base) | Old rule, station 1 px back (control) | New rule |
|---|---|---|---|
| Lane page: won, mean end, median end | 12 of 12, 389.4 s, 373.7 s | 12 of 12, 390.1 s, 381.6 s | 12 of 12, 387.4 s, 378.3 s |
| Plain page: lost, mean end, median end | 12 of 12, 242.3 s, 235.7 s | 12 of 12, 246.8 s, 244.3 s | 12 of 12, 244.9 s, 242.1 s |
| Mean change of one run against the base (either way) | | lane 21 s, plain 11 s | lane 20 s, plain 26 s |

The two seeds asked for, alone:

| Run | Before | After |
|---|---|---|
| Lane, seed 3 | won at 365.0 s | won at 374.7 s |
| Lane, seed 7 | won at 433.2 s | won at 392.9 s |
| Plain, seed 3 | lost at 234.3 s | lost at 304.9 s |
| Plain, seed 7 | lost at 231.8 s | lost at 271.8 s |

The card's brief said to stop if the fix changes how 1.1 plays out by more than a few seconds. Judged: it does not (same outcome, same beats, the averages within 3 s, the run-by-run spread the same size as a one-pixel change makes). That is a judgement, and it is the first assumption on the card. If it is the wrong call: do not merge, or `git revert` the two commits.

"Lane page": the new story, fleet orders on, Hale launched, no order and no key. "Plain page": the new story, no fleet orders, nobody launched. Both in node with the real rules (`campStep`, 60 a second).

## The cause

`m1storyKeep` (`src/m1story.js`) worked out a good smooth wish (the transport's speed plus half the gap) and then flew it by writing KEYS: thrust 1 when more than 3 px/s short, else 0; the brake over 8 px/s too fast; the side jets on past 3 px/s. With the endless drift (`CAMP.drift.loss` 0.01) one frame of full thrust is a jump of 5.7 px/s (340 px/s² for a sixtieth of a second) that then glides for seconds. So:

- as the transport pulled away the cruiser came up to her speed in **eleven one-frame kicks** between 9.7 s and 21 s (the stairs: 6, 12, 17, 23, 28, 34, 39, 45, 50, 54 px/s);
- after that it **sawed 51 to 57 px/s about her 54**, one kick about every ten seconds, for the whole mission, the gap swinging 402 to 411 px;
- the side jets ticked the same way (24 one-frame pulses in the first 30 s);
- the wing that guards the cruiser follows its speed, so the pilots sawed with it;
- in a fight (the dash to her side) the thrust key turned about every frame or two: 176 changes between 80 s and 130 s.

## The fix (the same as Q 1: ease, do not tap)

The wish is the same rule. What changed is how it is flown:

- **The speed eases to the wish.** What the cruiser is short of, along her road and across it, is closed at 4 times itself a second (`ease`), never quicker than the engine could (`CAMP.carrier.accel`). The brake and the side jets are no longer written.
- **A real speeding-up along her road is the engine's**, the thrust a SHARE of its full push, as much as the eased step asks for (`burn`: when the share is 0.03 or more). So the engine shows one steady burn that fades, as she pulls away (0.03 to 0.08 of full for two seconds) and once for each dash in a fight, and is still otherwise.
- **It holds 405 px astern** (`settle` 5: 5 px nearer than `behind` 410). That is where the tapped keys held it on average (405.3 px, measured 25 to 80 s), so the course is the one it was, and the station's pinned band in `tests/m1bodyguards.mjs` (340 to 410 px, both ends out) holds without a change.
- It does not back up (it never could: the old rule had thrust and a brake, no reverse), and along her road it eases only with the nose within 0.6 rad of it, as the thrust did.
- `M1STORY.station.ease = 0` is the old tapped keys, whole and unchanged (the test checks the switch).
- **Not touched:** the wish itself (gain, the caps, the guard point and when it reacts), the turn, the wingmen's own follow code, the transport, the fleet orders (after Q 1 the cruiser is on `campFleetQDrive` and this does not run), a trip the player set on the map (still left alone), every mission but 1.1, and every page with the new story off (this code does not run there: the public game, and every node suite that does not ask for the story).

## Before and after

Node, the real rules, mission 1.1 with the new story, measured from 6 s to 36 s (she leaves at 4.0 s). Seeds 3 and 7 give the same numbers here (the seed only matters once a fight starts). Before is `24f421c1`.

| | Thrust changes, 30 s | Side jet changes | Brake changes | Biggest step of speed in one frame | Cruiser's speed, last 10 s (transport 54.0) | Gap, last 10 s | Each wing pilot's speed, last 10 s |
|---|---|---|---|---|---|---|---|
| **Lane page, before** | 24 | 24 | 0 | 5.66 px/s | 51.1 to 56.7 | 402.0 to 410.2 px | 51.1 to 57.3 (both) |
| **after** | **2** (one burn: on, off) | 0 | 0 | 0.36 px/s | **54.0 to 54.0** | 405.3 to 405.3 px | **54.0 to 54.0** (both) |
| **Plain page, before** | 24 | 24 | 0 | 5.66 px/s | 51.1 to 56.7 | 402.0 to 410.2 px | 51.1 to 57.3 (all three) |
| **after** | **2** | 0 | 0 | 0.36 px/s | **54.0 to 54.0** | 405.3 to 405.3 px | **54.0 to 54.0** (all three) |

In the first fight (80 s to 130 s, plain page, seed 1): thrust changes 176 before, 18 after (nine burns of about a second each); top speed 210 px/s both.

**Positions at 60 s** (all four runs the same): the transport at (-7009, -11377) before and after; the cruiser at (-7218, -11722) before, (-7221, -11722) after: 3 px. The gap 404.2 px before, 405.3 px after.

## Sibling keepers (the same kind of rule elsewhere)

The cause is in one small place and that place is fixed. Others that write a thrust key as 0 or 1, listed and left:

- `m1storyCarrier` (`src/m1story.js`): the cruiser's station during the hail's scene. While the keeper is on it writes over this one each tick, so it is not what flies the cruiser; it only shows through when `M1STORY.station.on` is 0. Left.
- `campFleetQDrive` (`src/campfleetq.js`), its approach part (more than 2.2 stops from the goal): thrust 1 or 0, brake on or off about a line. Its arrived part is already eased. Fleet orders code (lane and lab pages); the Q 1 card measured the cruiser steady under it. Left.
- `campNavDrive` (`src/campnav.js`): the map's autopilot, in the public game, pinned by many suites. A trip there is one long burn and a brake, not a hold. Left.
- `src/m2story.js` writes no thrust key: mission 1.2 has no keeper of this kind.

## What was run

See the card for the final counts. In node: `tests/m1keepsmooth.mjs` (22 checks; it fails 12 of them on the base), every node-only smoke suite one after another, `node tools/economy-sim.mjs check`, `node tools/build-content.mjs --check`, `node tests/hygiene.mjs`, `node --check` on the two changed files. No Chrome look was taken: nothing was seen on a screen.

## What a player may notice that is new

- Behind the transport the cruiser's engine is still (before: a one-frame flicker about every ten seconds). As she pulls away it shows one faint steady burn for about two seconds (before: eleven flickers).
- The pilots beside the cruiser hold still against it.
- In a fight the cruiser's dash to her side is a burn of about a second (before: a flutter).

## Undo

| Change | Commit | Files | Undo alone |
|---|---|---|---|
| The cruiser's smooth station keeping | `2a7e3a53` | `src/m1story.js` | `git revert 2a7e3a53` (then the test below fails: revert it too, first), or set `M1STORY.station.ease = 0` |
| The test that pins it | `5319ef47` | `tests/m1keepsmooth.mjs` | `git revert 5319ef47` |
| This log | (the commit after) | `docs/night/keep-12dec.md` | `git revert` it |

Everything at once: `git reset --hard space-game-cruiser-keep-smooth-before` on this branch, or do not merge it.
