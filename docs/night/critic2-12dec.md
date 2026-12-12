# The night, the second critic: the combined build walked as a player (card space-game-night-critic2-12dec; 12 Dec 2026)

Troy, at five in the morning, after playing the night's lane: "love what I've seen so far... continue on with more changes like you've done so far". This card walks the combined build (the night's work, the Q 1 fix, the cruiser fix and round 4) as a player would, ranks what looks wrong, fixes the worst and adds a few more small pieces of the kind he liked.

- **Base:** `night-all2-12dec` at `84929de4`. Undo anchor: the local tag `space-game-night-critic2-12dec-before`.
- **Branch:** `night-critic2-12dec`, worktree `spacegame-3-GAME-critic2`. Not pushed, not merged anywhere.
- **Rule kept:** the picture only. No change writes to the sim, reads its random numbers or adds a number to the `CAMP` table besides its own ON/OFF switch; the Q 1 and cruiser flight code is not touched; `tools/economy-sim.mjs check` passes. No sound was added and no sound level changed.

## How it was looked at

Headless Chrome, one at a time through the repo's lock, muted, `CAMP_LOOKS=defaults,walkin,night`, a 1280 by 633 window, the lane page (`?preview=1`), mission 1.1, the clock stepped by hand, real key events for Q, 1 and 2. Every beat was pictured twice and looked at. **Every finding below used that one look.** Nothing was heard and nothing was felt at the stick: these are a critic's eyes on stills and on numbers read from the running page.

## What a player sees wrong, ranked

| # | What | How it was found | Done |
|---|---|---|---|
| 1 | **Under Q then 1, Hale's fighter is not on the screen.** His place is the point of the V, which is where the transport flies; the transport's picture was drawn over him (both on layer 4, hers made later), so the ship the player flies vanished under her. | Seen: his screen place 731,364, hers 731,365; only the transport in the picture. | **Fixed** (`6eb0c6d7`): the flown fighter is drawn over the ships of his own side. Seen after: Hale on top of the transport. |
| 2 | **Hale's exhaust under Q 1 is wrong twice.** On the last of the way the autopilot taps the engine (48 taps in two seconds) and the painted flame stood half lit and trembling with the engine all but off; in his place it fell to the idle stub (0.15) while his wingmen, at the same 54 px/s, wore 0.28. So he read as the one ship of the wing with a dead engine. | Measured in Chrome from the look's own numbers; seen in the close picture. | **Fixed** (`538540ab`): while a fleet order flies him the flame shows the burn it flies, and in his place the same flame as a ship at his speed. Seen and measured after: no swings on the way, 0.276 in place, his wingmen 0.276. |
| 3 | **Pressing Q puts the row of orders across the speaker's words.** In 1.1 someone is nearly always speaking; the open row ("1 Fly to the goal 2 With me ...") lay right on the line. | Seen (Noor's line hidden behind the row). | **Fixed** (`a0cf814c`): while a line is up the row stands under it. Seen with a line and without. |
| 4 | **Under Q 1 he still sits dead centre on the transport.** He is seen now (row 1), but a fighter parked on top of the ship it escorts looks odd. | Seen. | **Left for Troy**: the place is flight code (`src/campfleetq.js`), outside this card. See the questions. |
| 5 | **Nothing between hits says a ship is nearly dead.** At a fifth of his hull the only sign was the small bar at the foot; a hostile one shot from dead looked new. | Seen. | **New piece** (`e4f122f1`): smoke. |
| 6 | **An order changes a small word at the top left and nothing on the ships.** | Seen. | **New piece** (`65e4abb3`): a ring on each ship that takes it. |
| 7 | **The shield coming back is silent on the ship itself**: the bar fills, and that is all. | Seen. | **New piece** (`4f297da4`): a ring closes onto the fighter. |
| 8 | In the real 1.1 fight the speaker's box and the toast cover the top middle of the screen, which is where the first hostiles come from. | Seen. | Left: his story text and its place are Troy's. |
| 9 | The lost card leaves the dimmed speaker's box above it when a line was up as he died. | Seen. | Left: small, and the box is the story's. |
| 10 | With no key pressed after launch, Hale sits still and the fleet leaves the screen in about ten seconds. | Seen. | Not a bug: the hint line says Q 1. |

## The three things ORCH asked for a verdict on

- **The cruiser and the two wingmen holding station behind the transport (30 s): smooth.** Her speed eases to 54.0 and stays; the wingmen and the bodyguards hold steady. **Her single steady burn does not look odd**: her exhaust is painted from her speed, so two steady blue flames show the whole time she cruises, and the one real burn (thrust 0.05 for a moment at about ten seconds) changes nothing a player would notice. Seen.
- **Hale under Q 1 (30 s): his motion is smooth** (54 px/s, steady, no swings). **Flameless read as broken, not as coasting**: every other ship of the wing wore a flame. That is rows 1 and 2 above, both fixed: he now wears the wing's flame and is drawn over the transport. No idle glow was needed. **The overlap is total**: he sits on the middle of the transport (row 4, left for Troy).
- **The busy fight with everything on: it reads clearly.** A kill is layered and each layer can be told apart (the white ring, his own mint marks, the purple wreckage, the hot shards); hit ticks, glints, near-miss streaks, the shield arc and the red edge glow were each seen and none hides another. Only at a staged, silly rate (a kill every 12 frames) did two rows of streak pips crowd. **Nothing was thinned.** The red edge glow runs on real time, so stepped stills understate it. A kill, a hull hit at low hull, the win card and the lost card were each seen.

## What was built

| # | Change | Hash | Switch | Default | Off with `?juice=0` |
|---|---|---|---|---|---|
| F1 | The fighter he flies is drawn over the ships of his own side (layer 4.4; a fighter lifted higher, as in the bay, is left alone). | `6eb0c6d7` + `e940f43f` | `CAMP.flags.flowntop`, the N panel's View row "My fighter over friendly ships", `?flowntop=0` | ON | yes |
| F2 | While a fleet order flies Hale, his exhaust shows the burn it flies. | `538540ab` | none on the panel; `L3DAUTO.on = false` in `src/look3dpaint.js` | ON | no (it is the 3D look's paint, not a feel piece) |
| F3 | Q opens the row of orders under the speaker's line. | `a0cf814c` + `e7bd43c1` | none: a place on the page | ON | no |
| P1 | A badly hurt ship trails smoke, and embers under a fifth of its hull: his own fighter, the wing, the escorts, the transport and every hostile; not the cruiser, a mothership, a tower or a torpedo. None with reduced motion. | `e4f122f1` | `CAMP.flags.hullsmoke`, "Smoke from a badly hurt fighter", `?hullsmoke=0` | ON | yes |
| P2 | When his fighter's shield is whole again a thin blue ring closes onto it and blinks once. | `4f297da4` + `cfc5c5df` | `CAMP.flags.shieldback`, "Ring when my shield is back", `?shieldback=0` | ON | yes |
| P3 | The fleet answers an order: a thin mint ring opens on each ship that takes it, his own at once, the nearest first. Only on a page with the fleet orders. | `65e4abb3` | `CAMP.flags.orderping`, "Ring on ships that take my order", `?orderping=0` | ON | yes |

Each has its own node test: `tests/campflowntop.mjs`, `tests/look3dautopush.mjs`, `tests/campqrowtalk.mjs`, `tests/campjuicesmoke.mjs`, `tests/campjuiceback.mjs`, `tests/campjuiceping.mjs`.

## Undo

Flip the switch first; that is always enough. By revert, each of these was tried alone on a scratch clone of the tip: no conflict, the content still sealed, the neighbours' suites passing.

| To undo | Run |
|---|---|
| F1 the flown fighter's layer | `git revert e940f43f 6eb0c6d7` |
| F2 the exhaust under an order | `git revert 538540ab` |
| F3 the Q row under the line | `git revert e7bd43c1 a0cf814c` |
| P1 smoke | `git revert e4f122f1` |
| P2 the shield ring | `git revert cfc5c5df 4f297da4` |
| P3 the order ring | `git revert 65e4abb3` |
| Everything of this card | `git reset --hard space-game-night-critic2-12dec-before` on a branch nobody else has |

Three of the rows name two hashes. The second hash of each (`e940f43f`, `cfc5c5df`, `e7bd43c1`) only moves a line: as first placed, a revert of an OLDER night commit alone (the engine sound, the glint, the shield flash, the polish round's band rule) met a conflict with a line of mine on the next line. After the moves each of those older commits reverts alone again (tried).

One thing depends on another: `tests/look3dautopush.mjs` flies the Q 1 flight, so undoing the Q 1 fix (`00c0026b`) wants F2 undone with it.

## Frame cost

A busy staged fight, 240 frames timed five times, the 17 night switches on against off (the three pieces of this card among them; the order ring was added after and draws at most a few circles for a third of a second after an order). Measured while the node suites were running on the same Mac, so the numbers are noisy.

| | ms a frame, five runs | median |
|---|---|---|
| All on | 2.596, 2.439, 2.706, 2.690, 2.492 | 2.596 |
| All off | 2.202, 2.515, 2.632, 2.548, 2.694 | 2.548 |

The ranges overlap: no cost that can be told from noise. No console error and no feel piece switched itself off in any run.

## Checked

- Every node-only suite (first line `// smoke:`, no `./cdp.mjs`), serially, on a clean clone of the code tip `e7bd43c1`: the count and result are on the card.
- `node tests/hygiene.mjs`, `node tests/voicepack.mjs`, `node tools/economy-sim.mjs check`, `node tools/build-content.mjs --check`, and `node --check` on every changed file.
- The revert trials above, and the older night commits again.
- Chrome, on the final code: Q with a line up and without; Q 1 held, close; the order rings frame by frame; the exhaust measured near and from far.

## What was seen and what was only reasoned

- **Seen in Chrome:** every row of the ranked list; each fix after it was made; each new piece (smoke at 28% and 10% of the hull, flying and slow; the shield ring closing and blinking; the order rings opening on the cruiser, the two wingmen and Hale).
- **Reasoned, not seen:** the pieces with reduced motion (node tests only); windows wider or narrower than 1280 by 633; the order ring for Q 3 and Q 4 (node test for the rule; only Q 1 and Q 2 were pressed in Chrome).
- **Not judged at all:** how any of it feels at the stick, and all sound.

## Assumptions

- A fighter drawn over the transport is better than one hidden under her, whatever is decided about his place.
- Smoke on every ship under a third of its hull, hostiles too, is the right reach: it tells him which hostile is one shot from dead.
- The three pieces start ON, as the earlier night pieces did.

## Questions for Troy (taste; nothing waits on them)

1. **Hale's place under Q 1** is the middle of the transport. Should he fly a little ahead of her, or to one side? (Flight code; not touched.)
2. **Smoke:** is the trail the right strength, and should hostiles smoke too? On the slow transport it is only a faint smudge at the stern.
3. **The shield ring and the order ring:** keep, thinner, or off?
4. Still open from before, not touched here: the speed dust's density, where the hit ticks sit, the wall and frame in wide windows, mission 1.2's briefing and subtitle.
