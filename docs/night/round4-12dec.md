# The night, round 4: more of the same (card space-game-night-round4-12dec; 12 Dec 2026)

Troy, at five in the morning, after playing the night's lane: "love what I've seen so far... continue on with more changes like you've done so far". This card is round 4: a few more small changes of the kind he liked (feedback that makes hits and kills land, ships that feel alive, plain fixes), each its own commit with its own switch.

- **Base:** `night-polish-12dec` at `f65dcaf5`. Undo anchor: the local tag `space-game-night-round4-12dec-before`.
- **Branch:** `night-round4-12dec`, worktree `spacegame-3-GAME-round4`. Not pushed, not merged anywhere.
- **Rule kept:** the picture and the sound only. No piece writes to the sim, reads its random numbers or adds a number to the `CAMP` table besides its own ON/OFF switch; `tools/economy-sim.mjs check` and `tools/build-content.mjs --check` pass. Not touched: Hale's Q list and the fleet orders (`src/campfleetq.js`: another helper's branch tonight), the parked 2.5D view, the Long Haul, the Campaign pack format, the story's words, and every sound level.

## What was looked at first

One headless Chrome walk of the base (`CAMP_LOOKS=defaults,walkin,night`, 1280 by 633, the clock stepped by hand): the launch to its end, the wing under thrust, a hostile killed by Hale's shot, a hit his shield took whole and one that went through to the hull. What it showed:

- **A kill** is a white frame, six shards, a ring and (his own) the kill's marks, and then nothing: empty space 0.6 s later.
- **A hit his shield took whole and a hit on his hull look the same** (a white frame and pink sparks), and the shield hit makes no sound at all.
- **The win and the lost card** come up in silence.
- **The wing's flames already match Hale's.** In the 3D look every fighter of his wears the same exhaust (`src/look3dpaint.js`): seen side by side at the end of the launch. Nothing to build.
- **The Tab map already shows where shots are fired** (`src/campmapfire.js`). Nothing to build.
- **The launch already has its weight**: the bay seen from the side (`src/hangarplay.js`, 11 Dec) ends in the light of his engines filling the frame.

## The ranked list (felt in the first two minutes of play)

| # | Idea | Why it ranks here | Built |
|---|---|---|---|
| 1 | **A dead ship leaves wreckage**: pieces that tumble away along the killing shot, glow and fade. | Every kill of the first fight, his own and the fleet's; the kill is the fight's reward and it ended in empty space. | yes |
| 2 | **A fighter's shield shows its hit** (an arc on the side hit, a ring that breaks when it goes down, the shield's own sound) so a shield hit and a hull hit read apart. | Every hit he takes: the first tells him he is safe for now, the break tells him he is not. | yes |
| 3 | **A hull hit glows red at the screen's edge on the side it came from**, stronger the less hull is left (the feel log's row 9, a low-hull warning, as a picture and not a tone). | Every hull hit; it says from where without reading the small ship, and it grows urgent by itself. | yes |
| 4 | **The win and the lost card arrive with a sting** from the sound set and rise into place. | Once a mission, but it is the moment the mission is judged; today it is silent. | yes |
| 5 | A launch moment with more weight: each fighter's engines flare as it leaves its lift, a kick as he clears the cruiser. | Every mission's first seconds. | **built, seen, dropped** (below) |
| 6 | The wing's flames and jets matching Hale's. | | no: they already do (above) |
| 7 | The Tab map showing where shots are fired. | | no: it already does (above) |
| 8 | The cruiser in flight with the title cruiser's worn look. | She is on screen all the time. | no: the wear is painted over her side-on picture (`src/opencruiser.js`); in flight she is the 3D model from above, so it is new art and not a cheap drawing |
| 9 | The feel log's row 7, a hit-stop on a kill. | | no: it changes the sim's stepping (re-pinned fights) |
| 10 | The feel log's row 8, recoil; row 10, the gun's pew varying in pitch. | | no: recoil reads as jitter at three shots a second on a 22 px ship; the pew is a change to a sound nobody has heard |

**Row 5, why it was dropped.** It was built as a feel piece (a flare at the tail as each fighter lets go of its lift, a second one and a kick of the view as his passes the bow, read from the launch's own timeline), tested, and seen in Chrome. Two things were wrong. In the launch a first try shows, the bay seen from the side covers exactly those moments with its own picture and ends in its own light, so the flares all fired late and at once, under the white frame where the two join; after that was fixed (no flares under the bayside) they were only ever seen in a retry's short launch and with `?hangar=0`. And there, with the view at six times, the blooms were flat discs larger than the fighter: they looked crude beside the 3D ships. It was taken out before it was committed; nothing of it is on the branch.

## What was built

Each piece is one file that adds itself to the feel pass's hook (`src/campjuice.js`), with a switch in `CAMP.flags`, a row on the N panel, its own word in the address and `?juice=0` to turn it off with the other feel pieces. All four are ON by default (the pattern of the feel pass and of the shove: none changes a number of the sim).

| # | Change (what he sees and hears) | Commit | Default | N panel row | Address | Undo alone |
|---|---|---|---|---|---|---|
| 1 | **A ship that dies leaves wreckage.** Five pieces of hull (ten for the cruiser or a mothership) are thrown along the way the last shot was going, turn, slow down, glow white-hot for the first half second and fade in about two seconds. Every ship that dies, whoever shot it; not a torpedo shot down; none with reduced motion. `src/campjuicewreck.js` | `8f130d9b` | ON | View: Wreckage when a ship dies (`wreckage`) | `?wreckage=0` | the row OFF, or `git revert 8f130d9b` |
| 2 | **A fighter's shield shows the hit it takes.** A hit a wing fighter's small shield takes whole draws a pale-blue arc on the side it came from, with a faint ring round the ship for a moment (pink for a rival's shield); a hit that takes the last of the shield and goes on into the hull throws a ring of dashes off it. For his own fighter a hit the shield took whole now sounds as the cruiser's shield does. `src/campjuiceshield.js` | `e91f2a50`, then `2c467516` (its script tag moved, below) | ON | View: Fighter shield flash on a hit (`shieldflash`) | `?shieldflash=0` | the row OFF, or `git revert 2c467516 e91f2a50` |
| 3 | **The win and the lost card arrive with a sting.** As the card of a mission that just ended comes up: three rising bells (a win) or a falling tone (a loss), and the card rises 14 px into place as it fades in, in a third of a second. Once a mission; not the pause card, not a level resumed at its card. `src/campjuicesting.js` | `f5ca939b` | ON | Systems: Sting as the win or lost card comes up (`cardsting`) | `?cardsting=0` | the row OFF, or `git revert f5ca939b` |
| 4 | **A hull hit glows red at the screen's edge it came from.** Each hit that gets through to the hull of the fighter he flies lights a soft red glow on the window's edge on the side of the shot, fading in 0.3 s; stronger and longer (0.6 s) the less hull is left, at its most under 30 percent. A hit the shield took whole has none. `src/campjuiceedge.js` | `5d5c6e8c` | ON | View: Red edge glow on a hull hit (`hurtedge`) | `?hurtedge=0` | the row OFF, or `git revert 5d5c6e8c` |

**Undo one:** its row off on the N panel, its word in the address, or `git revert <hash>` (each was reverted alone on a scratch clone of the tip: no conflict, the content still sealed, the feel suites and `tests/camptune.mjs` pass). **Undo all four:** `?juice=0` (with the night's other feel pieces), or go back to the tag `space-game-night-round4-12dec-before`.

**The earlier night changes still undo alone** with these on top (tried on the same clone): the feel pass's five, the critic's five, the polish pass's fixes a to d and g, the shove pair, the brake flames, and the jets' three together. The speed dust (`7015d50d`) does not revert alone, and did not before this card: the critic's fade (`dc371ed7`) changed the same file and goes first.

## The sounds (nobody has heard any of this)

No level was set or changed, and no new sound was made. Three places now play a sound the game already had, each at that sound's own level, each behind its piece's switch:

| Where | The sound | What it is |
|---|---|---|
| A hit his own fighter's shield took whole (change 2) | `shieldHit`, through the scene's own `battleSound('shield', ...)` (at most one in 90 ms, shared with the cruiser's shield) | the cruiser's shield zap |
| The won card comes up (change 3) | `chime` | the three rising bells of the game's good news |
| The lost card comes up (change 3) | `shieldDown` | a falling tone with a crackle |

Whether the bells suit a win and the falling tone a loss is Troy's ear to say; the two names are `CAMPJSTING.won` and `.lost` in `src/campjuicesting.js`.

## Shared files touched (each edit is one line, kept apart from the other night lines)

- `src/campaign.js`: four lines in `CAMP.flags` (`wreckage` after `heading`, `hurtedge` after `rearbay`, `shieldflash` after `hangar`, `cardsting` after `chatter`).
- `src/camptune.js`: four rows (`wreckage`, `shieldflash` and `hurtedge` in the View group, `cardsting` in Systems).
- `index.html`: four script tags.
- `src/contenttables.js` and `content.generated.js`: the four rows' words (resealed); `content/text/campwreckage.md`, `campshieldflash.md`, `campcardsting.md`, `camphurtedge.md` (new).
- Nothing else: `src/campaignscene.js`, `src/campmoments.js`, `src/campjuice.js`, the page HUD and the launch are as they were.

## Seen in Chrome, and what was only reasoned

Headless Chrome, muted, one at a time through the repo's test lock (`tests/cdp.mjs`), each run under five minutes, every picture taken twice, the clock stepped by hand. The look for every line is **`CAMP_LOOKS=defaults,walkin,night`** in a 1280 by 633 window, mission 1.1, flying Hale. The pictures are outside the repo.

- **Seen, wreckage:** a raider and a skiff killed by Hale's shot beside him, at 2, 8, 20, 45, 80 and 120 frames: the pieces leave away from him, glow white at first, tumble as grey shards edged in the dead ship's colour, and are gone by two seconds. The first cut's pieces were 3 px and hardly moved; they are larger and faster now, with a thin pale line behind each.
- **Seen, shield:** a hit Hale's shield took whole (the pale-blue arc on the side of the shooter, the faint ring, the white point), the hit that took the last of it (eight dashes flying off), a hull hit with the shield down (none), a wingman's arc, and the row off (none).
- **Seen, the cards:** the lost card and the won card each came up with its sound asked for once (`shieldDown`, `chime`: counted, not heard) and the card's own element animated; the won card stopped a quarter of the way through its rise stood 2.7 px low at 0.81 of its strength, and both cards sit where they sat once it is over.
- **Seen, the edge glow:** a hull hit from the left (the glow on the left border at 0.47), one from above right with the hull at a tenth (on the top border, right of the middle, at 0.72); none for the hit the shield took whole. It lies under the page HUD's panels.
- **Seen, a staged busy fight** with all four at work: no error on the page, no feel piece switched itself off.
- **Only reasoned (node tests, no picture):** a big ship's wreck (the cruiser, a mothership); a rival's pink shield; the classic card (page HUD off) and its sting; reduced motion; levels 2 and 3. **Nothing was heard**, and nothing was felt at the stick.

## The frame cost, on against off

A busy fight (16 ships, 8 tough hostiles on him, 11 to 19 shots in the air, Hale at speed and firing), made harder than any real one: a hostile beside him dies to his shot every 12 frames (eight wrecks up all the time) and he is hit every 9 frames. 240 frames stepped by hand, the four switches on against off, five times over, in headless Chrome on the Mac's GPU:

| | ms a frame (five runs) | median |
|---|---|---|
| on | 3.97, 3.38, 3.43, 3.73, 3.75 | 3.73 |
| off | 3.24, 3.48, 3.52, 3.43, 4.06 | 3.48 |

The two ranges overlap: **no jump**; the medians differ by a quarter of a millisecond of a 16.7 ms frame, with a kill rate no mission has. (This is the page's own step; it does not time the GPU.)

## Checked

- **Every node-only suite of the repo**: 448 suites (the base's 444 and the four new ones: `tests/campjuicewreck.mjs` 13 checks, `campjuiceshield` 13, `campjuicesting` 12, `campjuiceedge` 13). **The first full run, on `5d5c6e8c`, failed one: `tests/bayside.mjs`**, which pins the script tags of `src/hangarart.js` and `src/hangarplay.js` as neighbours; the shield flash's tag stood between them. It was moved (`2c467516`, fixed forward) and the suite passes. **The second full run, on the code tip `2c467516`: 448 suites, 0 failed.**
- `node tools/economy-sim.mjs check` (all 10 pinned lines), `node tools/build-content.mjs --check` (sealed), `node tools/mods-fields.mjs --check`, `node tests/voicepack.mjs` (82 checks: the four new keys are N panel rows, under the rule that was there), `node tests/hygiene.mjs`, `node --check` on every changed file.
- **Each of the four reverted alone** on a scratch clone of the tip (the shield's as its pair): no conflict, the content still sealed, the feel suites, `tests/camptune.mjs`, `tests/voicepack.mjs` and `tests/bayside.mjs` pass. The feel pass's five and the shove pair were reverted alone on the same tip: clean.
- **A trial merge** with tonight's other branch, `night-q1-12dec` (Hale's Q 1), as it stood: no conflict (nothing was merged or kept).
- No Chrome suite of the repo was run.

## Assumptions

1. **All four ON by default**, as the feel pass's five and the shove are: none changes a number, each has its row and its address word.
2. **Three existing sounds in three new places** (the table above) is inside "reuse an existing sound at an existing level, behind a switch". No level was touched.
3. **The wreckage is for every ship that dies**, friend or foe, not only his kills: a wreck is what a kill leaves, whoever fired.
4. **The pieces fly along the shot**, not with the dead ship's own speed: the sim has dropped the ship by the time the scene hears of its death, and keeping every ship's speed each frame for a picture was not worth it.
5. **The fighter shields are on where the lane is**: the wing's small shields are a lab and lane feature (`campEffortOn`), so on the shipped page with no lane address there is no fighter shield and the arc is seen only on a rival. The night lane has them.
6. **The row names are short** because `tests/camptune.mjs` measures each row's name against its value's place on the panel ("Red edge glow on a hull hit", not the longer line first written).
7. `PROJECT_STATUS.md` is not changed: this is a preview lane for Troy to try; the entry is for the card that lands it.

## For Troy to say (taste, left as they are)

1. The wreckage: how many pieces, how long they stay (`CAMPJWRECK.n`, `.life`), and whether friends' wrecks should show.
2. The red edge glow: its strength (`CAMPJEDGE.a`), and whether it is welcome on top of the shake and the shove.
3. The sting: bells for a win and the falling tone for a loss, or other sounds of the set; and the three places that can only be heard.
4. The launch: is the bayside's light enough weight, or is a kick wanted in the bay seen from the side (that is its own card: `src/hangarplay.js` is Troy's 11 Dec piece).
5. Still open from the earlier logs and not touched: the dust's density and its tail, the hit tick on the bracket, the wall and the frame in a wide window, the shove's direction, the words of 1.2.
