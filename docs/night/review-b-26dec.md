# Review, batch B: the screen and the view (26 Dec 2026)

On the try-out branch `quiet` (not on main), on top of the merge of review batch A (`33012931`; local tag `quiet-before-b` is the tip before both). Troy said yes to each of B1 to B8 in a wizard.

One master row on the N panel, group View: **"Review: screen and view"** (`CAMP.flags.rvb`, `?rvb=0`). Under it one row an item. With the master off the game is the merged base (proved below). All are ON on this branch. The node harness has the master off unless a test asks for the table's, so old pins fly the old game.

New code is `src/rvb*.js`, one job a file; the look is `src/rvb.css` and `src/rvbtext.css`; the numbers are `CAMP.rvb`; the words are `content/text/reviewb.md` (shown only); the checks are `tests/review-b.mjs` (48).

## The items

| Item | What changed | Row (switch) | Commit |
|---|---|---|---|
| B1 find your own ship | The fighter he flies wears one steady pair of thin white-cyan brackets, upright on the screen, never under 14 px across however far the view is out, the same in every state, drawn over the ships and the other marks. No text. The quiet screen's bare fight does not hide it. | "Review: a mark on your own ship" (`rvbmark`) | `a5e505a4` |
| B2 teach flying | In the empty road at the start of Mission 1.1 three prompts stand bottom centre, one at a time, key chips from the key table: the two turn arrows "Turn"; the up arrow "Thrust" with Shift "Boost" beside it; the down arrow "Brake". Each goes when he does it (0.45, 0.6, 0.3 s of it) or after 8.5 s; all are over before the rocks. Once a save (kept in the browser, `longhaul.fly.teach`). Never in a fight (they end for that flight), a cinematic or a held scene. They come BEFORE the quiet screen's "Q  Fly to the goal", which takes the same place after them; the quiet screen never hides them. | "Review: teach flying at the start" (`rvbfly`) | `816fd542` |
| B3 bigger text | No text of the flight HUD under 11 px: one rule for each of the 68 em font sizes of the HUD's five stylesheets. A **Text size** choice in Options (Flight tab): Normal, Large, Larger (1, 1.15, 1.3), kept in the browser (`longhaul.text.size`); the N panel has the same number. | "Review: no text under 11 px" (`rvbtext`), "Review: text size" (`CAMP.rvb.textSize`) | `655f2d67` |
| B4 bigger hull bar | A panel near the bottom centre: SHIELD over HULL, each a thick bar with its percent; the hull green, amber under 60 percent, red under 30. Up while he is being hit or under 60 percent hull; it stays 3 s after, then fades over 0.6 s. The quiet screen keeps it in a fight. | "Review: hull bar when hurt" (`rvbhull`) | `82968d3e` |
| B5 gun aims forward | THE ONE SIM CHANGE. His gun finds a hostile and aims by itself only inside a forward cone, 70 degrees each side of the nose (it was 157.5). Outside it the shot flies straight ahead. A hostile he picked himself is still tracked anywhere, and shot at only inside the cone. | "Review: gun aims forward only" (`aimcone`), "Review: gun cone each side" (`CAMP.rvb.aimCone`) | `9d761ad0` |
| B6 a sense of speed | **Already there, nothing added.** `src/campspeeddust.js` has drawn two layers of faint grey-blue motes nearer than the ships since 12 Dec, on every lane page (the plain page is one). One line: with the master on it is not drawn under reduced motion. | (the master) | `9d2eefe8` |
| B7 steadier view | The Campaign's zoom on the glass goes to what the game asks smoothly (the biggest jump, 1.51 to 0.28, is 95 percent done in 0.7 s and never starts with a jerk). While he flies a fighter the view is no further out than 0.9 (the big fight sat at 0.7) unless the map, a cinematic, a glide, a peek, a pick, the drag's zoom or his own wheel and zoom keys ask for more room. His own wheel and keys are not slowed, and lift the floor until he boards. The one-fight test page keeps its fixed zoom (no floor). Reduced motion: no ease. | "Review: steadier view" (`rvbview`); `CAMP.rvb.viewFloor`, `viewEase` | `0382e034` |
| B8 small screen bugs | Six: the hostiles' box wraps its names; an edge pill's arrow and digit keep their width; "Spares" and "CRUISER AUTO" stand under the crew cards; no "Cruiser · 30 km" pill while any of her hull is on the screen; the canvas's key line says guns; far from the fight the radio line says "Q: fly to the goal." and, 300 km or more from the goal with no hostile near him, "Q  Fly back to the goal" stands bottom centre until he is within 150 km. | "Review: small screen fixes" (`rvbfix`) | `f4450334` |

Two commits carry what the items share and change nothing by themselves: `2afe83b0` (the master, the rows, the numbers, the harness line) and `a26c5930` (the stylesheet and the words of B2 and B4).

## Undo

- All of batch B and the merge of batch A: `git reset --hard quiet-before-b` on the branch.
- One item: its row off on the N panel; or `git revert <its commit>`. `tests/review-b.mjs` is one file: after a revert, take that item's section out of it. `src/rvbaim.js` (B5's rule) came in with B1's commit; reverting `9d761ad0` takes the question out of the sim and leaves the file unused.
- Batch B without the merge: the master row off, or `?rvb=0`.

## Judgment calls

- **B1, brackets, not a chevron.** The wing's far-view mark is already a chevron; a bracket pair is his alone. Colour `#e6fbff`.
- **B2, a prompt he ignores moves on after 8.5 s**, so "once a save" is true for a player who never brakes, and the three always end before the ambush (about 34 s). A fight before they end stops them for that flight and nothing is marked: the next flight starts them again.
- **B2 shows the boost beside the thrust** and does not ask for it.
- **B3, Text size grows the cards.** It multiplies the font size of each HUD root, so every em inside grows together and nothing is cut. Cards grow from their anchors: at Large and Larger they may meet each other on a small window. Not seen at those sizes (see Unseen). Words drawn on the canvas (the wing's tag, 11 px already) and the menus are not covered.
- **B3, the N panel's number over 1 wins over the Options choice**; a run with it changed is a tuned run, as with any N row. The Options choice is not.
- **B4 stands 132 px over the foot**, over the start line and the key rows, over the target's bars when they are up, and over the speaker's box when that stands at the foot.
- **B5, the gun's look-out was narrowed too.** A first try kept the old look-out (157.5 degrees) and only refused the help outside 70: the game then picked a hostile at his side and the shot at the one dead ahead flew unhelped. The 1.2 bots lost a quarter of Hale's kills. Now the gun looks only where it may shoot.
- **B7, the floor also holds in a mission's fight** (the fight feel's own view there is about 0.7). The one-fight TEST page is left alone.
- **B8.2 is reasoned from the stylesheet**: in a pill with a width limit the arrow's and the digit's boxes could be squeezed to nothing. The exact picture "333▸km" was not reproduced.
- **B8.6**: the radio line is about the transport left alone; with Q flying him to the goal it names Q. The new bottom line is about HIM being far, which nothing said before.

## B5, the numbers

Bots, 8 seeds, the page's switches with fight feel, sparks, both lean missions and easy kills on (`tune=CAMP.flags.fightfeel=true;CAMP.flags.sparks=true;CAMP.flags.m11lean=true;CAMP.flags.m11easy=true;CAMP.flags.m12lean=true;`), before to after:

| | careless | middling | good |
|---|---|---|---|
| Mission 1.1 (`m1deploy-bot 8 all page duel tough hard restless wary harder press quick`) | 0 to 0 of 8 | 8 to 8 | 1 to 1 (the same ends to the second) |
| Mission 1.2 (`m2bot 8 all tough hard restless wary`) | 0 to 0 | 0 to 1 | 2 to 0 |
| Hale's kills in 8 flights of 1.2 | 0 to 0 | 55 to 69 | 57 to 57 |

Mission 1.2 on these switches is lost by nearly every bot before and after; two wins to none for the good bot is within that noise, and his kills did not fall. The bots already point at the ship they shoot.

One-fight bot (`onefight-bot --seeds 6 --min 3`, 18 minutes a row), before to after:

| | kills a minute | shot down |
|---|---|---|
| careless, bare | 27.9 to 26.9 | 8 to 12 |
| careless, with the cruiser | 28.3 to 27.6 | 7 to 5 |
| careful, bare | 27.9 to 27.3 | 0 to 0 |
| careful, with the cruiser | 28.5 to 26.9 | 0 to 0 |

## Proofs

See the hand-in for the last numbers. What was run:

- **Master off equals the merged base.** The story bots (the two commands above) print the same bytes on the quiet tip before the merge, on the merge, and on the final tip with the master off (1,518 bytes for 1.1). A seeded tick trace (lean 1.1 and lean 1.2, seed 5, 200 s, a scripted stick that chases and shoots, every ship's place, speed, hull and shield and the count of shots hashed every tick) gives the same two hashes on the merge commit, on the tip with the master off, and on the tip with the master ON, `aimcone` off and every view rule of the batch asked every tick: so B1 to B4, B6, B7 and B8 change no sim output. With `aimcone` on the hashes differ, as they should.
- **The merge of batch A** changed no bot output either (the same bytes before and after it).
- `tests/review-b.mjs` 48 checks; the whole node suite without the Chrome suites; the content check; `tests/voicepack.mjs`; `node tools/economy-sim.mjs check`; `tests/hygiene.mjs`; `bash tests/smoke.sh --list`.

## Unseen

Seen once, in one muted headless Chrome (27 Dec, the Mac idle 85 minutes), Mission 1.1, the pictures in `docs/night/review-b-26dec/`:

- **B2** seen: Turn, Thrust, Brake one after another, then the start line (`rvb-b2-1` to `rvb-b2-4`).
- **B1** seen in calm flight (the white bracket round Hale in `rvb-b2-1-turn`) and on a wide view (`rvb-fight-2`). In the 18-ship fight picture his ship is under a white hit flash, so the mark in the worst of a fight is **not yet judged by eye**.
- **B4** seen: the bar under him, bottom centre, at 37 percent (`rvb-fight-1`).
- **B3** seen: no word of the flight HUD under 11 px in the fight (the pictures found four words at 10 px, the deploy chips and this batch's own bar; their rules were added). Text size Larger seen (`rvb-fight-3`): the crew cards hold their words, but **the hull bar's left edge sits over the Transport pill** at Larger. Not fixed.

Not seen at all: B5 (how the narrower cone feels on the stick), B7 (the eased zoom moving), B8's six fixes, Text size Large, the Options row, and anything outside Mission 1.1. Nobody has played it.
