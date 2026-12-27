# Quiet screen (26 Dec 2026): a try-out branch, not on main

Troy: "im thinking - that less noise on the UI as well... the start of a mission .. hit '1' to fly to the goal - have the left side have 8,9,0 as indicators for the left to click... or maybe the 123 on the top left only show up when i click 1.. same with the bottom.. if i click one of those keys they show up". He picked five in a wizard.

Branch `quiet` (on top of the sparks branch at 3caacf74), lane `quiet`. Try it: the lane's `index.html?preview=1`, Mission 1.1 or 1.2, flying Hale.

## What is in it

Each is a row of the N panel (group View, after "Crew cards compact"), under one master row "Quiet screen". Rules: `src/campquiet.js` (numbers in `CAMPQUIET`, pure, writes nothing to the battle). View: `src/campquietdraw.js` (the last feel piece). Look: `src/campquiet.css`. Tests: `tests/campquiet.mjs`.

| Row | Flag | What it does |
|---|---|---|
| Quiet screen | `quiet` | the master; off is the game without any of it (`?quiet=0`) |
| Quiet: key hints only when pressed | `qkeys` | the order line at the top left (1 2 3 and the dock key) and the key rows at the foot (the key strip, the Map and More chips) are not shown in flight. A key of a group shows that group for 5 s, each press starts the 5 s again, then it fades over 0.5 s. 1 2 3 show both groups; the dock key the top line; 8 9 0, the brackets, Tab, Enter and the map key the foot rows |
| Quiet: one line at the start | `qstart` | from the moment he has the stick, bottom centre: the key cap of order 1 and its name, "1  Fly to the goal" (both read from the key table). It goes when he presses 1, when he arrives within 450 px of the goal, or when the first fight starts, and does not come back |
| Quiet: pick keys on the crew cards | `qnums` | a small dim number in the bottom right corner of each pilot's card: 8 Hale, 9 Pim, 0 Noor (the number keys' own table) |
| Quiet: bare in a fight | `qfight` | while the guns are busy only his own bars, the crew cards, one radio line, the sparks chip and the must-act warnings stay. The rest fades out over 0.4 s and is back 2 s after calm |
| Quiet: the goal says what to do now | `qgoal` | in the lean Missions 1.1 and 1.2 the goal box shows a short line for the part of the mission he is in; it flashes once when the part changes. Any other mission: the goal's own words |

## The lines

Mission 1.1 (lean):

| Part | Line | Second line |
|---|---|---|
| the road, before the rocks | Stay with the transport | |
| the ambush (three fighters) | Kill the three fighters, then Kill the two fighters, then Kill the last fighter | |
| the ambush with the duel switched off (torpedo boats are in it) | Kill the torpedo boats | 2 left |
| the mercenaries talk | Hold your fire | |
| they charge the transport | Guard the transport | 9 left |
| the field is clear, before the slip | Stay with the transport | |

Mission 1.2 (lean):

| Part | Line | Second line |
|---|---|---|
| at Ceres, before the raid | Guard the miners | |
| raiders on the east claim | Drive off the raiders | 4 left |
| the claim is clear, the envoy leaves | Stay with the miners | |
| her mayday | Get to the envoy | |
| the ambush round her | Save the envoy | 14 left |
| the field is clear | Stay with the envoy | |

The words are `camp.quiet.line.*` in `content/text/campquiet.md`. A part is read from the mission's own state every time (the hail's stage in 1.1, the scenes said in 1.2, the hostiles alive), so nothing is kept and a restart needs nothing.

## Judgment calls

- **No 15 s of key hints at the first mission.** The start line teaches 1, the cards teach 8 9 0, and a teaching chip that is lit still keeps the foot row up at its moment. Esc and H have every key.
- **"The guns are busy"**: he fired (the gun or the volley), his fighter was hit, or a hostile is within 760 px, in the last 3 s. 760, not 600: the duel's fighters circle him 700 px out, and at 600 the screen filled up again between their runs. The sim has no in-fight flag of its own to reuse.
- **Back "2 s after calm"** is read as: 3 s busy, then 2 s more, so things return 5 s after the last sign.
- **A fight wins over a key press.** A key pressed in a fight does not bring its key line up; the order's own answer on the radio line still shows.
- **Key 0 on Noor's card.** In flight 0 picks Noor, so her card says 0. Aboard the cruiser 0 launches him and 8 is refused, so there Hale's and Noor's cards show no number and Pim's keeps 9: a card only shows a key that does what the card says. Docking is the dock key (D) or Q then 0, never a bare 0.
- **Key 1 orders the wing.** With nobody picked, 1 sends Pim and Noor to the goal; Q flies his own fighter there. The start line says "1  Fly to the goal" as he asked and as the top line names it.
- **"Reached the goal" is an arrival.** In 1.1 he starts 150 px from the transport, which then leaves: the line stays until he presses 1 or the ambush comes. A goal he flies to (1.2's east claim) ends it on arrival.
- **What a fight puts away**: the goal box (its dock or retreat hint stays, being a prompt), the hostiles panel, ore and missiles, the order line, the key strip, the Map and More chips, the wing's chatter under the radio line, "Orders go to: whole wing" (a picked pilot's name stays), the place pills (not the goal's), the pills of friends that are neither the goal nor under attack, the selection panel, and on his own ship the wing's tag ("Guard"), the tip ("Hale will attack"), the Enter badge and the pick ring. The hostiles' pill at the edge stays (a threat).
- **Not touched in a fight**: the hint chips (dock, mend), "LET GO TO COLLECT", "ON YOUR TAIL · BRAKE HARD", the story's captions and Enter, his hull ring and shield bubble, the sparks ring, the volley's charge meter, the target's bars under his own, the spares.
- **The count is the second line** only where the number is not already in the line: "Kill the three fighters" has none; "Guard the transport" has "9 left".
- **The ambush counts the fighters still in their rocks**, so the line says three from the first moment, not one, two, three as they come out.
- **The number on a card** was checked by arithmetic for the compact cards (the default): it starts under the name and the two lines. On the old big cards (`?crewcompact=0`) it is unseen.

## Proofs

- `tests/campquiet.mjs`, 36 checks: every rule, the lines in order as both lean missions are flown, the words and the pins of the stylesheet and the hooks.
- The sim is not touched: five seeded 200 s flights (test page, lean 1.1, lean 1.2, level 2 with the fight feel, 1.1 without), every ship's place, speed, hull, shield and order hashed every tick, give the same five hashes on the branch base, on this branch with the master off, with it on, and with it on and every rule asked every tick.
- The story bots print the same bytes on the base, with the master off and with it on (see the numbers in the hand-in).

## Undo

N panel, View, the row "Quiet screen" off, or `?quiet=0`. To remove the code: delete `src/campquiet.js`, `src/campquietdraw.js`, `src/campquiet.css` and their three tags in `index.html`, the six flags in `src/campaign.js`, the six rows in `src/camptune.js`, `content/text/campquiet.md` with its defaults in `src/contenttables.js` and its rule in `src/voicepack.js`, the line in `tests/nodegame.mjs`, and the five calls named `campQuiet*` (`src/camppagehud.js`, `src/campwingtag.js`, `src/camporderline.js`, `src/campkeyhintdraw.js`, `src/campclickorddraw.js`); each is guarded and is 1, or the goal itself, without the file.

## Proofs, final numbers (26 Dec, late)

- Bots, byte for byte the same on the base (3caacf74), this branch with the master off, and a copy with the master on: `m1deploy-bot 4 all page duel` (1,599 bytes), `m2bot 4 all` (1,792), `campaign-bot --level 1 --seeds 2 --fightfeel --sparks --json` (77,481).
- Seeded tick trace, five flights of 200 s, seed 5: the same hashes on the base, master off, master on, and master on with every rule asked every tick.
- Whole node suite (638 files): 634 passed on the first run; the four that did not were `applytuning` (asks for the quiet row's table default now), `tidy` (a real find: the wing's tag had its alpha written with the master off; fixed), `campquiet` (ran while it was being edited) and `bigsystems` (a timing check under load); all four pass on the tip. The run began at 72e79bcb; the later commits changed only the view piece, its style, the wing tag line, two tests and the docs, and those suites were run again on the tip.
- `tests/contentproof.mjs`: 1 of 47 fails, the same one as on the base. Content check, voicepack (82), economy-sim check, hygiene: pass.

## Pictures

SEEN, once, in one headless muted Chrome while the Mac was idle (lean Mission 1.1, the lane page, the same stepped moments with the master off and on). In `docs/night/quiet-26dec/`, `before-*` is the master off and `after-*` is on:

1. `1-calm-start` (9 s in): before, the order line, the key strip, the full corner row and the goal's two lines; after, the goal line, the crew cards with 8 9 0, the stock, and "1  Fly to the goal" bottom centre.
2. `2-after-pressing-1`: the order line and the foot row are up, the start line is gone.
3. `3-seven-seconds-later`: they are gone again.
4. `4-in-a-fight` (three skiffs put beside him): after, only the crew cards, one radio line, his own bars and ring, and the goal's edge pill.

What the pictures changed (three fixes made after the first look): a fight now puts the WHOLE corner key row away (lit teaching chips kept it up); the order sentence under the left panel ("All pilots attack Skiff 7") goes in a fight; Mission 1.1's opening hint in the goal box is taken out while the start line says the same thing. In calm flight a lit teaching chip stands alone and the chips beside it are taken out.

Not seen: Mission 1.2, the fades in motion (pictures are stills), reduced motion, a window of another size, the non-compact crew cards.
