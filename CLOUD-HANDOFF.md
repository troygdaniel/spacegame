# Handoff: the story missions (17 Dec 2026)

Start here, then read `CLAUDE.md`. This branch (`story-handoff`) holds Missions 1 to 4 together. **It must never go to the public `spacegame` repository**: the story is private until Troy says publish.

## What is here
- **Missions 1 to 3** are in the game and Troy is playing them. Files: `src/m1*.js`, `src/m2story.js`, `src/m2brief.js`, `src/m3story.js`, `src/m3storydraw.js`, `src/storyfix.js`, `src/slipdock.js`.
- **Mission 4** is a try-out, not joined to the game: `src/m4story.js`, `src/m4storydraw.js`. Its words are a draft Troy has not approved.

## How to run it
- Serve the folder with any static server and open `index.html` with `?preview=1&intro=1` (the whole story), `?preview=1&mission3=1` or `?preview=1&mission4=1` (`mission4=ore` is the opening after following the ore).
- Tests are plain Node: `node tests/mission4fly.mjs`, `mission3fly`, `m2story`, `storyfix`, `slipdock`, `contentproof`. All six pass on this branch. `openvoice` failed on 17 Dec before this work. Suites that need Chrome were not run.
- The recorded voices are not in git, so a cloud copy plays with text only. Missions 1 and 2 are recorded on Troy's Mac; Mission 3 is waiting for him.

## Rules
- The words are Troy's. Do not change or add dialogue without asking; do not rework Pim's voice or the Noor and Pim banter.
- Never run `tools/voicepack.mjs` (it spends Troy's credit). `tests/voicepack.mjs` is fine.
- Never draw anything on the cruiser, and it never shows forward braking jets.
- Look changes keep the simulation's numbers. Missions not touched by a change must play the same.

## Open, waiting for Troy
1. Mission 3, after the choice: still 20 to 35 s without talk after saving the ship, about 50 s after the ore. A line or two may be needed, in his words.
2. A map picture showing the territories, for him to approve before anything is built.

## Done 17 Dec (Troy said yes)
- Right click on the cruiser in a fight: Hale guards her; with no fight he docks.
- The cruiser is drawn the same size in Missions 1 to 3 (in Mission 2 only her picture grew; its fight numbers are as they were).
- Q for orders leaves the zoom alone; on the map it still resets it.

## Known flaws
- Mission 4: the enemy panel says "1 Tower" instead of "Power station"; the "The way out" mark can sit over the talk box.
- Missions 1 to 3: the ready room's Missions list (key 1) shows old campaign names after Mission 3; Noor is purple in the opening film and teal in flight; about 30 s of quiet before the Mission 2 ambush; the Mission 3 trap often runs to its 60 s limit; the SAVE HER label can sit under the talk box.
- Mission 3's shorter way out (17 Dec) is tested but has not been watched on screen.
