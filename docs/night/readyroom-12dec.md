# The ready room after a mission, in the opening's look (card space-game-ready-room-new-look; 12 Dec 2026)

Troy, in the morning, with a picture of the ready room after mission 1.1: "change this view to fit the new look".

- **Base:** `night-critic2-12dec` at `b0f92bca` (the build he was playing). Undo anchor: the local tag `space-game-ready-room-new-look-before`.
- **Branch:** `night-readyroom-12dec`, worktree `spacegame-3-GAME-readyroom`. Not pushed, not merged anywhere.
- **Switch:** `CAMP.flags.readyroom`, ON on this lane; `?readyroom=0` puts the old room back (the same spellings as every address switch). It only matters in a room the walk opened.
- **Rule kept:** drawing and layout only. No key, no word, no rule, no simulation number and no step of the mission flow changed. No content key was added.

## What "the new look" was taken to mean (an assumption)

The night's opening: the title's cruiser, the teal ready room with its lamps and polished floor, the three as people, the BRIEFING door with the warm briefing room behind it, and that room's centre screen, whose glass is the mission board. The room after a mission was still an older drawing of its own (a cold flat room, its own lockers, door and slanted board) with a page card floating over its ceiling that listed the next mission and three choices: two mission lists, and neither in the opening's style.

## The design choices

1. **The room is the opening's own picture, not a copy of it.** `src/readyroomlook.js` calls the opening's painter (`OPENSTAGE.drawRoom`) with a camera of its own: the opening's camera in front of the briefing door (`OPENART.INT.camO`), lifted as the opening's `room` beat is. Same wall, lamps, floor, haze, dust, lockers and door, and the briefing room seen through the door. Anything the opening's room gains later, this room gains too.
2. **The crew are the opening's own pictures** (`OPENART.person`), on a layer of this room's: Pim and Noor where the opening leaves them, Hale by the door. Each has a small name plate in the style of the plate the opening puts over Hale, edged in their own colour. No rings on the floor (the opening has none).
3. **One board.** A screen on the wall in the bay right of the door, in the frame of the briefing room's centre screen (teal bezel, dark glass, cyan heading, the lit tab under it). On it: the heading, where you are, the level's missions as the opening board's tiles (flown and the score, next), then the same page card as before (next mission, its line, Enter BRIEFING, 1 Missions, 2 Refit, 3 Rank). The card is the SAME card (`src/scrhub.js`, every state and every click); `src/readyroomlook.css` lays it on the glass in the board's typeface instead of over the ceiling. The old slanted board and the floating panel are gone in this look.
4. **The door is the opening's door.** Enter, L or Space: the camera goes through it toward the centre screen (the opening's own push, 0.9 s; the old door slid open for 0.52 s), then the walk's briefing follows as before. With `?openroom=0` (no room behind the door) the camera nears the door's light instead.
5. **The talk is the opening's talk band** at the foot: the portrait, the name in their colour, their role, the words, a short tail toward the one who speaks. It comes up after the same beat as before. The walk's key (Space) is under the band at the right, the way out (Esc TITLE) under it at the left.
6. **Left as it was:** the pages the three choices open (Missions, Refit, Rank) are still the rounded page panels; the room behind them is now dimmed. The H page and the N panel are as they were.

## What changed, piece by piece

| Piece | Commit | Files |
|---|---|---|
| The look: the room, the crew, the board, the card on the glass, the talk band, the door | `c4e6d611` | `src/readyroomlook.js`, `src/readyroomlook.css` (new); one added line each in `index.html` (two: a script tag after `walkreadyroom.js`, a stylesheet after `campmappanel.css`), `src/campaign.js` (the flag, after `opencruiser`), `src/walkinroomdraw.js` (two: `wroomEnter` and `wroomTick` hand over) |
| Soft top and bottom edges in a tall window, larger tile words, a real canvas check, the node suite | `3eb172bf` | `src/readyroomlook.js`, `tests/readyroomlook.mjs` (new) |
| The talk band's tail leans toward a speaker who stands past its end; this log; the note in `docs/WALKIN.md` | `df6ca92b` (and a docs-only commit after it that writes this hash) | `src/readyroomlook.js`, `docs/` |

No pin of another suite was moved.

## Undo

| To undo | Do |
|---|---|
| For one visit | `?readyroom=0` in the address |
| For everyone on the lane | `readyroom: false` in `CAMP.flags` (`src/campaign.js`) |
| All of it | `git revert` the commits of the branch, newest first (or reset the branch to the tag `space-game-ready-room-new-look-before`) |

## Checked

- Node: `tests/readyroomlook.mjs` (26 checks), every plain-Node suite with a `// smoke:` first line that does not import `./cdp.mjs`, run one at a time on the final code; `tests/hygiene.mjs`; `node --check` on every changed file; `node tools/economy-sim.mjs check`; `node tools/build-content.mjs --check`. The numbers are on the card.
- Chrome, one at a time through the test lock, muted, `CAMP_LOOKS=defaults,walkin,night`, the lane address (`?preview=1`), the clock stepped, every picture taken twice.

## Seen in Chrome, and what was only reasoned

**Seen**, in the new look, after mission 1.1 was won (real keys from the title to the flight, the win card, Enter, the landing):
- the room at 1280 by 720, 1280 by 633 and 2170 by 1000, beside the old room at the same sizes;
- **1, 2, 3** each light their row, **Enter** opens it (Missions, Refit, Rank) and **Esc** closes it;
- **Enter** on the card, **L** and **Space** each go through the door, and the launch of 1.2 follows (the mode `bay`);
- **Esc** in the room goes to the Title;
- a click on the Refit row picks it, a second click opens it;
- **H** (the keys page) and **N** (the tuning panel) open over the room and close;
- Hale's line and Pim's line in the talk band.

**Reasoned, not seen:** the lines after a costly or a close win (the same band, other words); a level with other than three missions (the tiles share the glass's width); a cast with a fourth pilot (a spare place, no picture unless the opening has one); `?openroom=0` with this look (a node check only); how the walk through the door feels at speed (stills only); nothing was heard.

**How the win was reached.** One run was flown for real at 2170 by 1000 (the night's walker flew Hale, every frame drawn, 148 s to the win), then the win card, Enter, the landing, the room, every key above and on into the launch of 1.2 with no error. In the other runs the flight itself was not flown frame by frame: the scene's own simulation was stepped to its own win without drawing (six seconds instead of four minutes), then the win card, Enter and the landing were real. One thing that shortcut does and a player cannot: it leaves a radio scene of 1.1 on the stage, and the next flight then throws in `avbFrame` (a text of the scene that ended). With that scene let go by the walker the flow is clean. Not this card's code and not touched; see the questions.

## Assumptions

- "The new look" is the opening (above).
- The lockers stay, the window does not: with the camera in front of the briefing door the ready room's window is off the left edge at 16:9 and its edge shows in a wider window. The door and the board mattered more.
- The door's plate says BRIEFING (the opening's wall); the old room's said BRIEFING ROOM. The plate is the opening's picture, so it was left.
- A slightly longer walk to the briefing (0.9 s against 0.52 s) is drawing, not flow.
- The H page still says Left and Right choose Missions, Refit or Rank: the keys are unchanged, but the three rows now stand under each other on the glass.

## Questions for Troy

1. The Missions, Refit and Rank pages are still rounded page panels over the dimmed room. Should they move onto the wall screen too?
2. In a window taller than 16:9 (his is) there is a dark band over and under the picture (the old room ran on past the frame). Fine, or should the room's picture grow to fill it?
3. Not this card: a radio scene still on stage when a mission ends is not cleared before the next flight (`scene.m1s`), which threw in a driven run. Worth a card to make sure a player cannot get there.
