# Click orders for Hale's fighter and the cruiser (card space-game-hale-click-orders; 12 Dec 2026)

Troy, the morning of 12 Dec, playing the night's build: "clicking my ship .. and clicking a target.. let it auto-'do' the thing. just like it would when i instruct my ships to fire on targets, mine.. guard etc. only thing differs.. is that if i start to fly, i take control." And a little later: "including the cruiser. i want to select it.. and have it guard me on demand, or other ships..etc".

- **Base:** `night-critic2-12dec` at `b0f92bca`. Undo anchor: the local tag `space-game-hale-click-orders-before`.
- **Branch:** `night-clickorders-12dec`, worktree `spacegame-4-GAME-clickorders`. Not pushed, not merged anywhere.
- **Switch:** `CAMP.flags.clickord` (ON), the N panel's Systems row "Click my ship, then its target", `?clickord=0` in the address. It only does anything where the fleet orders are on (the lab and the lane pages). Off: every click is what it was.

## What existed

**Ordering the other ships.** Two picks and one key (`src/camptarget.js`, `src/campclick.js`, `src/camppanel.js`):

- WHO: W (or a left click on a pilot) picks Noor or Pim; nobody picked means all pilots. On a lane page Hale is taken out of that list, because he is the one you fly.
- ONE target: `]` or a left click picks a hostile; E or a left click picks a ship you protect, or a rock field; a left click on empty space drops the waypoint flag.
- Enter, or a right click, gives the order that fits the target (`campSelOrder`, then `campWingOrder`): a hostile is attacked, a ship you protect is guarded (Enter twice: escorted), a rock field is mined (Enter twice: guarded), nothing picked forms the pilots up.
- What it shows: the squares on the picks, the sentence at the top left ("All pilots guard Transport"), a tip on the target, a toast with the radio answer.
- All of it runs on the build Troy plays (lane and lab pages); the pilots' flying is `campWingAI` in `src/campaign.js` (dogfight, strafing runs, formation slots, the mining laser).

**A click on Hale's own fighter** held "me" as the target (so Enter made the pilots guard him). A left click on the cruiser did nothing in the flight view.

**What flew Hale by himself:** the Q list's rows on a lane page (`src/campfleetq.js`, `campFleetQHome`): 1 Fly to the goal (he holds the point of the V), 3 Defend the cruiser (he flies home), 4 Dock, and the C and X keys (to the cruiser, to the picked target). It writes his stick, eased since the Q 1 fix. Any flight key gives the stick back.

**What flew the cruiser:** always her autopilot on a lane page. A trip (`campNavGo`, `src/campnav.js`) is flown by `campNavDrive`, and beside a moving ship by `campFleetQDrive`'s cruise control. The Q rows start trips (1: to the goal; 2 With me: to Hale). In mission 1.1 the story's keeper (`m1storyKeep`, `src/m1story.js`) holds her behind the transport whenever no trip is on.

## What a click does now

Two left clicks. The first, on Hale's fighter or on the cruiser, picks it (a mint ring with four ticks). The second says what it is to do, and the pick is over. A pick with no second click is let go after ten seconds. Clicking the picked ship again lets it go.

| The second click is on | Hale's fighter does | The cruiser does |
|---|---|---|
| a hostile | attacks it: the pilots' own attack (dogfight or strafing runs, their guns). Over when it is dead. | closes to turret range of it and keeps with it; her guns and missiles fire by themselves, as always on a lane page. Over when it is dead. |
| a rock | mines that rock, then whatever else lies about (the pilots' Mine), until a key. | flies to it (the map's own trip to a rock); her lasers cut what is in their reach. Over when she is there. |
| a ship of yours (the transport, a miner, Noor, Pim) | guards it: in formation beside it, meeting what comes near and coming back. Over when that ship is lost or has arrived. | guards it: alongside, at its speed, until another order. |
| the other of the two | Hale on the cruiser: **docks** (the Q list's own way home into the bay). | the cruiser on Hale: **guards him** ("guard me"): she follows wherever he flies. |
| a place (a planet, an outpost) | flies to the clicked point and holds there. | flies to the place. |
| empty space | flies to the point and holds there (the pilots' Hold), until a key. | the waypoint flag is set there and she flies to it. |

Left out, and why: nothing was left out for want of reuse. Two things are deliberately plain: Hale has no "escort" second meaning (guard is the one meaning of a friend), and for the cruiser "mine" is only the trip to the rock, because that is all her mining ever was.

## How control comes back (Hale)

- **Any flight key ends the order on that tick**: turn (Left, Right), thrust (Up), brake and reverse (Down), boost (Shift), slide (A, D), fire (Space), the volley (Z).
- He flies on from the velocity and the heading he has. Nothing is reset: on handing over, his speed at that moment is allowed as his top speed and fades to the stick's own, so there is no wall. The banner says "Flying Hale", and the dashed line is gone.
- **Not flight keys, so they do not end it:** Tab (the map), Q (the list), N (the panel), Esc, W, E, Enter. Seen in Chrome with real keys.
- A key that is already held as the order is given does not end it; the next press does.
- A new click order replaces the old one. A Q row that flies him (1, 3, 4), or C or X, replaces a click order, and a click order replaces those.
- The dock order is the Q list's own way home, so it ends by a key exactly as Q 4 does.

**The cruiser has no stick.** Her order ends when it is done (arrived, the hostile dead), when another order replaces it (a click order, a Q row, a trip from the map), or with the mission.

## The story comes first (the cruiser)

A click order on the cruiser is a trip of her autopilot and nothing more. The rule that was already there decides who wins, and it is the same rule Q 1 and Q 2 live under:

- **Mission 1.1:** the keeper stands aside for any trip (`m1storyKeep` returns while `C.nav` is set), so the click order wins while it lasts. When the trip ends the keeper has her again: in the test she is back at her station by the transport within a minute. The scripted beats do not read where the cruiser is.
- **Mission 1.2:** the story's burn scene puts the cruiser where it wants her and clears the trip (`src/m2story.js`); the click order ends there, the story wins.
- **Win and lose rules are not touched.** Sending her away from the transport is something With me (Q 2) could already do.
- So every mission allows it, and no refusal line was needed.

## How it is built (reuse, no second pilot)

- **Hale:** while his order stands the cockpit's step stands aside (one line in `src/campcockpit.js`) and his fighter is stepped by `campWingAI` with the order in `u.order`, built by the pilots' own order table (`CAMPWING_ORDER`, targets through `campWingTarget`, the pairs allowed by `CAMP.wing.verbs`). For that one call he is not "the flown ship", so the dogfight rules take him as a pilot; and the mend-run is off for him (the player decides when to run). No key is ever written, so a key in his stick is always the player's hand.
- **The cruiser:** `campNavGo` with the map's own row for the thing clicked. On a trip a click gave, `campClickOrdDrive` eases her speed to what the way left asks for (the same rule as the 1.1 keeper and Q 1: one burn as a share of the engine, slowing with the engine still). Beside a moving ship `campFleetQDrive`'s cruise control has her, as under Q 1.
- **The picture** (`src/campclickorddraw.js`, a piece of `src/campjuice.js`): the pick ring; the fleet orders' own ring once as the order is taken; a dashed mint line to the target with a ring on it (a cross for a point). The word is the toast, in the order line's own words ("Hale  guard  Transport"), and a clicked hostile, friend or field is the target held, so the bracket and the top-left sentence show it.
- Hale's exhaust under a click order is worked out from his speed, as a wing pilot's is (one line in `src/look3dpaint.js`).

## Smoothness

Node, the real rules at 60 a second, the lane's mission 1.1, seed 3. "Pushes": times the ship's acceleration went over or under 40 px/s per second. "Key changes": times a key of the stick went on or off.

| Flight | Key changes | Pushes | Biggest step of speed in a frame | Last 10 s |
|---|---|---|---|---|
| Hale guards the transport, from beside it, 20 s | **0** | 2 | 5.6 px/s | 54.0 to 54.0 px/s (the transport: 54) |
| Noor, the same order | n/a | 4 | 8.6 | 54.0 to 54.0 |
| Hale guards the transport, from 3 km, 20 s | **0** | 4 | 8.7 | 53.4 to 54.0 |
| Noor, the same | n/a | 4 | 8.7 | 53.8 to 54.0 |
| Hale to a point 3 km off, 20 s | **0** | 4 | 9.6 | still, at the point |
| Noor, Hold at a point 3 km off | n/a | 4 | 9.5 | still |
| Hale attacks a gunship, 20 s | **0** | 23 | 8.7 | (strafing runs) |
| Noor, the same | n/a | 17 | 8.7 | (strafing runs) |
| **Cruiser guards Hale from 3 km, 30 s** | thrust **2**, brake 0 | 6 | 5.6 | alongside, 300 px |
| the old trip to him ("come to me", what With me uses) | thrust 568, brake 2 | 26 | 7.3 | |
| **Cruiser to a point 3 km off, 20 s** | thrust **4** (two of them the keeper taking her back), brake 0 | 6 | 5.7 | arrived at 18.4 s |
| the old map trip to the same point | thrust 770, brake 50 | 86 | 7.3 | arrived |
| Cruiser guards the transport, 30 s | thrust 0, brake 0 | 2 | 0.7 | 53.9 to 54.0 |
| Cruiser to a gunship 2.5 km off, 30 s | thrust 2, brake 0 | 8 | 6.9 | in turret range |

An attack is the pilots' strafing run, so its pushes are theirs (runs in, peels, turns); it is the same flying Noor and Pim show.

## Seen in Chrome, with real clicks and real keys

Headless Chrome, one at a time through the repo's lock, muted, `CAMP_LOOKS=defaults,walkin,night`, a 1280 by 633 window, mission 1.1 from the title by the keys, the clock stepped by hand. The clicks were real mouse events at the page point of the ship (pressed, a frame, released); the keys real key events. Every beat was pictured twice and the pictures looked at.

| Beat | What happened |
|---|---|
| Click Hale | The pick ring with its four ticks; the toast "Hale". |
| Click the transport | "Hale  guard  Transport"; a dashed line to her and a ring on her; he flew beside her at her 54 px/s with a flame like the wing's. |
| Tab, Q then Esc, N and N again | The order stood through each. |
| Up (thrust), two frames | The order ended; his velocity changed by 7 px/s (one frame of his own engine), his heading by nothing; the line was gone. |
| The story's own ambush (94 s): click Hale, click a skiff | "Hale  attack  Skiff 12"; he flew at it and stayed on its tail. He had not killed it after 12 s (see below). |
| Left (turn), two frames; and Space (fire), two frames | Each ended the order at once; the banner said "Flying Hale". |
| Click the cruiser, click Hale | "Cruiser  guard  Hale"; she came to 300 px of him and stopped there: no change of her thrust key, the biggest step of her speed 0.25 px/s a frame. He flew on by his own stick; her order stood. |
| Click the cruiser, click empty space | The flag, the dashed line, "Cruiser  Waypoint"; she flew there, the trip and the order ended, and the story's keeper took her back toward the transport. |
| Click Hale, click empty space | "Hale  Waypoint"; he flew there and was still 5 s later; Down (brake) ended it. |
| Click Hale, click the cruiser | "Hale  dock"; docked 10.5 s later from 870 px. |

**Tested in node only, not seen in Chrome:** Hale mining a rock and the cruiser's trip to a rock (mission 1.2 was not reached by the keys in the walk), the cruiser sent at a hostile, a guard of a wing pilot, the ten-second end of a pick, the switch off. No console error in any part; no feel piece switched itself off. Nothing was heard and nothing was felt at the stick.

**One thing a player will notice.** Sent at a skiff, Hale takes much longer to kill it than Noor does: over six tries in node, 3.5 to 12 s for him (and up to 24 s alone with it), about 2 s for her. The flying and the gun are the same (one hit kills a skiff for both). The difference is the enemy's: a hostile fighter flies its harder, "against the player" dogfight at the ship the player flies (it jinks off his nose and never slides backwards), and Hale's fighter is still that ship while an order flies it. Against a raider with no such rule the two are level (3.2 s and 3.0 s). Left as it is: changing how the hostiles treat his ship is a change to the fight, not to the orders.

## Shared files touched (one added line each, away from pinned neighbours)

| File | Line |
|---|---|
| `index.html` | two script tags after `src/campjuiceping.js`: `src/campclickord.js`, `src/campclickorddraw.js` |
| `src/campaign.js` | `clickord: true` in `CAMP.flags` (after `repair`) |
| `src/campaign.js` | `campClickOrdDrive(C, dt)` in the tick, after `campFleetQDrive` |
| `src/campaignscene.js` | `shipClick` asks `campClickOrdClick` first |
| `src/camptune.js` | the N panel row `clickord` (after `repair`) |
| `src/contenttables.js` | `camp.ui.tune.row.clickord` |

Not on the shared list, one added line each: `src/campcockpit.js` (`campCockpitStep` asks `campClickOrdFlies`), `src/look3dpaint.js` (`look3dPush`). New files: `src/campclickord.js`, `src/campclickorddraw.js`, `content/text/campclickord.md`, `tests/campclickord.mjs`, `tests/campclickordsmooth.mjs`, this log. `content.generated.js` was resealed.

**One new text key:** `camp.ui.tune.row.clickord` (the N panel row's words; the key was unused before; `tests/voicepack.mjs` passes). Every word the player sees in flight is an existing one. **No pin was moved.**

## Assumptions

1. Two left clicks, and the pick is for one order. A pick that stayed would turn every later target click into an order.
2. To change from one of your ships to the other, click the picked one again first: with Hale picked a click on the cruiser means dock, and with the cruiser picked a click on Hale means guard him.
3. A click on Hale's fighter used to hold "me" as the target. With the switch on it picks him instead. The pilots still guard him by Q 2 (With me).
4. Esc does nothing to an order or a pick (it is the pause's key). A click on empty space with a ship picked is "go there".
5. Hale does not break off to be mended while an order flies him (a wing pilot under 30 percent hull does): the player decides, and has the stick the moment he touches it.
6. Shift alone counts as a flight key (boost), so Shift+click with an order standing ends it.
7. The banner "Flying Hale" when the stick comes back is worth its line.
8. The right click is left exactly as it was.

## Seen and left (not this card)

- **The old autopilot taps the cruiser's thrust** on every trip that is not a click order: 568 changes in 30 s on the trip to Hale that With me (Q 2) starts, 770 on a map trip to a point. A click order's trip is eased; the old trips were left alone, because `campNavDrive` is pinned by many suites and is the shipped game's. The eased rule here would serve them.
- Chasing a fast hostile, beside it the cruiser is on `campFleetQDrive`'s cruise control, which eases her speed toward the hostile's own; with a darting raider she drifts after it. It is the existing rule for any trip to a moving ship.
- With a hostile, friend or field clicked as Hale's target it is also the target held, so the top-left sentence reads "All pilots guard Transport": true (Enter would send them), but it is not about Hale.

## Undo

Flip the switch first; that is always enough.

| Change | Commit | Files |
|---|---|---|
| The rules, the hooks, the switch and its row, the one text key | d317770c | `src/campclickord.js`, the one-line hooks, `content/text/campclickord.md` |
| The picture and the exhaust line | b9786943 | `src/campclickorddraw.js`, `src/look3dpaint.js`, `index.html` |
| The test of each order kind | 48244085 | `tests/campclickord.mjs` |
| The smoothness test | 31c63574 | `tests/campclickordsmooth.mjs` |
| The row's shorter words | 0f141738 | the text key's three places |
| This log | 774c84ad and the one after | `docs/night/clickorders-12dec.md` |

`git revert` them newest first; the first two go together (the picture needs the rules).

## Checks on the tip

Every node-only suite (459: the base's 457 and the two new ones), one after another, on a clean copy at 774c84ad: 459 pass, none fail. `tests/hygiene.mjs`, `tests/voicepack.mjs`, `node tools/economy-sim.mjs check`, `node tools/build-content.mjs --check`, `node --check` on each changed file: pass. No pin moved. `PROJECT_STATUS.md` is not updated on this branch (it describes main).

Everything at once: `git reset --hard space-game-hale-click-orders-before` on this branch, or do not merge it.
