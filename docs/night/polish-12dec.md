# The night polish: a win walked, the small rough edges, the shove (card space-game-night-polish-12dec; 12 Dec 2026)

Troy, going to sleep: "have fun, be creative and keep improving the spacegame". Round 3 on the one try lane. The critic (docs/night/critic-12dec.md) walked the three night sets together but only saw mission 1.1 LOST. This card walks a WIN, goes on through the win card, the landing and the ready room to mission 1.2, fixes the small rough edges the critic left, and builds the feel log's next idea (docs/night/feel-12dec.md, row 6).

- **Base:** `night-critic-12dec` at `4e42fa2a`. Undo anchor: the local tag `space-game-night-polish-12dec-before-night`.
- **Branch:** `night-polish-12dec`, worktree `spacegame-3-GAME-polish`. Not pushed, not merged anywhere.
- **Rule kept:** the picture and the words only. No sim number is read into a rule or written; `tools/economy-sim.mjs check` and `tools/build-content.mjs --check` pass. The parked 2.5D view, the Long Haul and the Campaign pack format were not touched. No sound level was changed (nothing was heard: Chrome ran muted).

## How it was walked

Headless Chrome, muted, one at a time through the repo's test lock (`tests/cdp.mjs`), each run under five minutes, every picture taken twice. The look for every find below is **`CAMP_LOOKS=defaults,walkin,night`** in a 1280 by 633 window. The clock was stepped by hand, so nothing here says how it feels at the stick.

**How the win was flown.** Real keys to the flight (Esc on the title, Enter on 1.1, Esc past the briefing, Enter past the launch). In flight a walker flew Hale: it kept him beside the transport (set down beside her when more than 900 px away, as the critic's walker did) and, with a hostile within 1,400 px, held his nose on it, chased and fired (the stick and the gun are the game's own keys). Nothing else was helped: no hull was topped up, nobody was made deathless by the walker. The transport arrived at 6:05 with 164 of 200 hull, Hale unhurt, 9 hostiles killed by the fleet (1 by Hale). The two story scenes of 1.1 played themselves (the stick is taken for them).

Four parts: the win of 1.1 with a picture every minute and at each change; the win card, Enter, the landing, the ready room, Enter, the launch of 1.2 and its first minute; the same again with the landing and the room left to play out, in steps of a third of a second; the probes and the checks of each fix.

## What a player sees wrong on the way from a win to 1.2, ranked

| # | What he sees | Whose | Seen or reasoned | Done |
|---|---|---|---|---|
| 1 | **As the mission is won, the bars at the foot read `CarriSr150/150  H 600/600`** for the two seconds before the win card: the stick goes to the cruiser, and her name and her numbers are written over each other. | The base | Seen | **Fixed** `d0521e87` |
| 2 | **Mission 1.2 has no briefing in the walk.** In the ready room Enter (BRIEFING) opens the door, the screen is black for about a third of a second with only `Enter: skip this part. Esc: skip all.`, and the bay is next: the launch. The Envoy has no walk briefing of its own yet. | The story (mission 2, the play lane's) | Seen | Left: it is the story's to write |
| 3 | **The ready room's header says `The Envoy` over `Guard the miners at Ceres.`**: the line under the title is the old mission 1.2's (Mine and defend). | The story | Seen | Left: words of the story |
| 4 | **For the first tenth of a second of every flight the old canvas key line stands at the bottom left** (`Arrows fly  Space turrets  Z missile  Tab Map  H Keys`) with the canvas goal line in orange under the goal panel; six frames, then the page HUD has them. | The base | Seen (counted frame by frame) | Left: it is in the HUD's start, shared code, and a tenth of a second |
| 5 | At the win the note `Flying Hale` stands under OBJECTIVES MET while the bars say the cruiser's. | The base | Seen | Left |
| 6 | The cruiser is `Carrier 1` over the bars and `Cruiser` everywhere else. | The base | Seen | Left: words |
| 7 | In 1.2's goal panel the hint reads `Q  dock at Occator Works`: a bare Q and two spaces. | The story | Seen | Left: words |
| 8 | When a story scene begins, the page HUD (pips, goal, ORE, the key row) stands on the black bars for a moment. | The base | Seen only with the stepped clock: it was gone in a picture taken a second later, so it may be the walker and not the game | Not judged |
| 9 | The speaker's box lies under the lower edge of the goal panel when the panel has its second line (the hint). The words are clear of it. | The base | Seen | Left: taste (move the box down, or leave) |

The win card itself (MISSION COMPLETE, the four bonus chips, the numbers, PROMOTED, the two lines of Hale and Arjun, Enter HOME), the landing (FLIGHT CONTROL: approach, guidance, cleared in, the pad), the ready room (Hale's line, the board on the wall with 1.1 flown 1975 and 1.2 next) and the launch from Bay 1 showed nothing wrong. The first minute of 1.2: Vance's lines in the speaker's box, the pills of the three miners and the cruiser at the edge, nothing over anything. No console error in any run; no feel piece switched itself off.

## What was changed, and how to undo each

One commit per fix (two fixes have a second small commit, fixed forward: undo the pair together, the later one first). Each was reverted alone on a scratch clone of the tip: no conflict, the content still sealed, its suites and its neighbours' pass.

| # | Change (what he sees) | Commit | On by default | Files | Undo alone |
|---|---|---|---|---|---|
| a | The thin always-on line of the cruiser's orders stands 3 px under the window's top edge, in the middle of its band (it stood 1.3 px under it and its Q chip read as cut). | `80ac92d9` | yes (no switch) | `src/camppagehud.css`, `tests/camppagehud.mjs` (the pin `.15em` is now `.3em`) | `git revert 80ac92d9` |
| b | At a mission's start a place's name (Luna) and the radio note (Flying Hale) keep clear of the speaker's box: the pill is slid off it or dropped, the note starts under it. | `d3ccece2` | yes (no switch) | `src/camppagehud.js` (`campPageHudTalkRect`), `tests/polishtalkclear.mjs` | `git revert d3ccece2` |
| c | In the briefing's talk (1.1) a line's words begin 0.12 s after Enter, not a second after the speaker's name, where the camera stays put. The first line and the two the camera moves for keep the map's lead. How long a line is held is unchanged. | `fa3409d4` | yes (no switch) | `src/m1brief.js` (`M1BRIEF.quick`), one line of `src/walkinbrief.js`, `tests/m1brief.mjs` | `git revert fa3409d4` |
| d | The mission list on the briefing screen says its keys at the foot: `Arrows  choose     Enter  briefing     Esc  title`. | `e99454c7` | yes (no switch) | `src/briefscreendraw.js`, `src/briefscreen.js` (a comment), `content/text/briefscreenkeys.md`, `src/contenttables.js`, `content.generated.js`, `tests/briefscreen.mjs` | `git revert e99454c7` |
| e | A small hostile's side jets can be seen when it turns: a ship drawn under 30 px long gets jets 7 px long and 3 px wide at a full turn, on its own hull. His fighter, the escorts and the cruiser are as they were. No size row was added. | `f76e72be`, then `eab59b47` (the jets sit on the hull) | yes, with the looks' switch `CAMP.flags.alljets` | `src/campturnjets.js`, `tests/campturnjets.mjs` | `git revert eab59b47 f76e72be`, or `CAMPJETS.small: 0` |
| f | **The feel log's row 6: a hit on the fighter he flies shoves the view away from the side it came from** (6 px at the most, out and back in 0.19 s; a hit the shield took whole pushes 0.6 of it). | `b4bf4212`, then `3e453a02` (its N panel row moved one row down) | **ON**; the N panel's Systems row "View shoves away from a hit on me" (`CAMP.flags.hitshove`); `?juice=0` | `src/campjuiceshove.js`, one line each in `src/campmoments.js`, `src/campaign.js`, `src/camptune.js`, `index.html`, `src/contenttables.js`; `content/text/campviewshove.md`, `content.generated.js`, `tests/campjuiceshove.mjs` | the row OFF, or `git revert 3e453a02 b4bf4212` |
| g | As a mission is won the cruiser's name and numbers over the bars no longer run together: `Carrier 1   S 150  H 600` (row 1 above). | `d0521e87` | yes (no switch) | `src/camphealth.js`, `tests/camphealth.mjs` | `git revert d0521e87` |

**Undo all:** go back to the tag `space-game-night-polish-12dec-before-night` (the critic's tip `4e42fa2a`).

**The earlier night changes still undo alone** with these on top: the feel pass's five and the critic's five were each reverted alone on the scratch clone, clean. Two do not, and need saying: the looks' "enemy and AI ships show turn jets" (`4e767969`) now needs fix e undone first (`git revert eab59b47 f76e72be 4e767969`: tried, clean), and the looks' map station (`684c60c4`) already stopped on the critic's tip, in `tests/campmapstation.mjs`, before this card (the critic's legend fix `48f1652e` goes first).

## The shove, and why it does not fight the kill's kick

- **One writer still.** The camera's follow offset is written only by `campMomentsOffset` (src/campmoments.js), which already sums the kill's nudge, the end beat and the lead. It now also asks `campJuiceShoveOffset` for a push. The new file sets no offset and shakes nothing (a test reads the file for both).
- **It cannot be left behind.** The push is a function of the scene's own clock and is nothing after 190 ms; a piece that throws or is switched off leaves no state in the camera.
- **With the kill.** No shove starts while the moments' nudge toward a kill is live, or within 160 ms of his own kill (the kick is Phaser's shake); his own kill ends a shove that is running. A burst is one push: a second hit inside 110 ms starts none.
- **Which way.** The sim's hit event carries the way the shot came from; the view is pushed the other way, so a hit from the left moves the view to the right and the ship sits a little left of the middle for a moment. **Whether that is the right way round is taste**: the other reading (the ship thrown right, the view left) is one sign, `campJuiceShoveDir`.
- **Seen:** in Chrome as numbers, frame by frame: a shield hit from the left moved the view's middle 5.3 world px to the right (3.7 px on the screen at zoom 0.70) over 8 frames and back to under 1 px by frame 24; with the row off, nothing moved. A hull hit is 1.7 times that. Not seen as a picture (a few px in a still shows nothing) and not felt at the stick.

## Checked

- **Every node-only suite of the repo**: 444 suites, 0 failed, run on `eab59b47` (fixes a to f in). The two small commits after it (`3e453a02`, `d0521e87`) touch `src/camptune.js` and `src/camphealth.js`: the 99 node-only suites that read those files, their tests or the hygiene rules were run again on the code tip `d0521e87`: all pass.
- `node tools/economy-sim.mjs check` (all 10 pinned lines), `node tools/build-content.mjs --check` (sealed), `node tools/mods-fields.mjs --check`, `node tests/voicepack.mjs` (82 checks: the two new keys fall under rules that were there, `scr.room.` and the N panel's rows), `node tests/hygiene.mjs`, `node --check` on every changed file.
- Each fix reverted alone on a scratch clone (the table above).
- Each fix seen in headless Chrome after it was made: the order line's rectangle (3 px to 13 px, the panels from 16) and a picture at five times; Luna's pill above the speaker's box and the note under it (forced with C while a line was up); the briefing's lines 3 to 6 typed 0.4 s after Enter (lines 1 and 2 keep the lead, by design); the key line at the board's foot; a raider's and a drone's jets at eight times, beside the same frame with the least off; the bars at the win.
- No Chrome suite of the repo was run.

## Assumptions

1. **The shove is ON by default**, as the five feel pieces are: the card says the same pattern, it changes no number, and it has its row and `?juice=0`.
2. **One new word on the board's screen.** `tests/briefscreen.mjs` pinned "no new word: the screen uses only keys the ready room already has"; the card asked for a key line and none of the ready room's lines says these keys, so the pin now names this one key (`scr.room.boardkeys`). The words are mine: `Arrows  choose     Enter  briefing     Esc  title`.
3. **The briefing's quick lines** are for the talk of 1.1 only (the story's briefing, where the camera stays). With the voice the words now start with the recording instead of a second after it; nobody heard it.
4. **The order line "cut by the top edge"** was 1.3 px under the edge in this window, whole but tight; it is 3 px under it now. If Troy's window cuts it for another reason (a browser bar), this is not that fix.
5. **Fix e adds no row to `CAMP.size`**: the least is drawing only, in `CAMPJETS`.
6. `PROJECT_STATUS.md` is not changed: this is a preview lane for Troy to try; the entry is for the card that lands it.

## For Troy to say (taste and words, left as they are)

1. The shove's direction and size (above), and whether a hit should push at all on top of the shake.
2. The key line's words on the mission board (assumption 2), or no line.
3. The speaker's box under the goal panel's lower edge (row 9): move the box down when the panel has its hint, or leave.
4. Mission 1.2 in the walk: its briefing (row 2), the line under its title (row 3), its goal hint (row 7).
5. `Carrier 1` or `Cruiser` over the bars (row 6).
6. Still open from the critic: the wall and the frame beside the board in a wide window, the hit tick on the bracket, the dust's density and its tail at low speed, and everything that can only be heard.
