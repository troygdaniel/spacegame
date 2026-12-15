# The intro film: how we got here (play lane only)

Troy, 15 Dec 2026, after watching the first film (eight title cards over the map): "its wrong". It went against his own backstory. He gave the true timeline and asked for an opening that feels EPIC: a wartime newsreel that tells the official legend, proud and loud, in pictures like his comic; then quiet for "nineteen years later".

He watched that one too: "its good.. not great. the first slide.. we need to start at earth.. sending out the ai drones. make the drones look better. continue with other improvements." The second pass (the same day) is described under each heading below.

A new story campaign starts with the film, BEFORE the opening's airlock scene. Fifteen beats, one drawn scene each (the first has two) in a comic panel (a bold black border on a paper page, the year slammed on at the top left, a yellow caption box for each of the narrator's lines, halftone dots, a slow camera move). The newsreel's pictures have film grain, a flicker and now and then a scratch; the war's pictures come in on a white hard cut, the others through a dissolve (slower into the peace and into "now"); the quiet beats have none of the print. Left alone it runs **130 seconds**; then it dips to dark and the opening's own picture comes up as ever.

All of it is `src/introfilm.js`; the scene (`src/walkopening.js`) asks it in three lines. The words are `content/text/intro.md` (family `intro.`). Test: `node tests/introfilm.mjs`.

## What is Troy's and what is a DRAFT

**Troy's (15 Dec 2026):** the years (2060, 2099, 2129, about 2139, 2149, 2195 to 2200, 2200, 2219) and what happened in each; the sides of the war (the New Rim tried to drag the whole Rim out from under the inner worlds by force; the Rim Republic sided with Earth and Mars); the official story of Ceres (Stenton won it) and "STENTON STANDS FOR US"; the United Planets and its one shared fleet; that Hale and Arjun fly for hire in their own cruiser, the LONG HAUL; the facts on the four cards; that everyone calls Hale Captain.

**DRAFT (ORCH's wording, for Troy to edit):** the newsreel's title card over the first picture, **THE STORY OF OUR SYSTEM** / **A UNITED PLANETS NEWSREEL** (`intro.title`, `intro.title.sub`; shown 3 s, not narrated); the wording of every line below, and every heading. Nothing in a line adds a fact to his timeline, with these small choices of words to check: "It governs itself, and stands with Earth and Mars" (his: self-running, tied to Earth and Mars like a Commonwealth country); "Ten years on" (his: about 2139); "A legend from that day on"; "Flies with Hale" on Arjun's card; "Pilot, hired by Hale" on Pim's and Noor's; the map's name EARTH AND MARS for the inner worlds.

## The film (final text)

The year is shown big; the heading is the small box under it; the lines are the narrator's, one caption box each, coming up one after another.

| # | year | heading | the narrator's lines | s |
|---|---|---|---|---|
| 1 | 2060 | THE DRONES GO FIRST | (the title card, 3 s) First, we sent the drones. / They did the dangerous work, out where nothing could live. / (the second picture) They built the colonies before a single settler arrived. | 14 |
| 2 | 2099 | THE RIM REPUBLIC | Then the people came, out to the moons of Jupiter. / They founded the Rim Republic. / It governs itself, and stands with Earth and Mars. | 9 |
| 3 | 2129 | LOST BEYOND SATURN | The drones pushed on, out past Saturn. / Then they were lost. Every one. | 7.5 |
| 4 | 2139 | THE SLIP-DRIVE | Ten years on, one drone came home. / It brought back the slip-drive. / Now the planets lie minutes apart. | 9 |
| 5 | 2149 | THE NEW RIM | The slip-drive opened the moons of Saturn. / Settlers named them the New Rim. / Newer. Poorer. Farther out. | 9 |
| 6 | 2195 | WAR | Then the New Rim reached for all of it. / It tried to tear the whole Rim away from the inner worlds, by force. / The Rim Republic stood with Earth and Mars. | 9.5 |
| 7 | 2200 | THE BATTLE OF CERES | Five years of war came down to one day at Ceres. / The New Rim's fleet met the fleet of the inner worlds. / It was the last battle of the war. | 9.5 |
| 8 | 2200 | STENTON | One pilot won it: Stenton. / A legend from that day on. / STENTON STANDS FOR US. | 9 |
| 9 | 2200 | THE UNITED PLANETS | Then, peace. / Earth, Mars and the Republic became the United Planets. / One shared fleet to keep it. | 9 |
| 10 | 2219 | NOW | Nineteen years later. / A cruiser holds off the Moon, flying for hire. / Protection. Odd jobs. | 8.5 |
| 11 | | CAPTAIN HALE | Flies for hire. / Does not talk about the war. | 6 |
| 12 | | ARJUN | Flies with Hale. / Keeps the ship. | 6 |
| 13 | | PIM | Pilot, hired by Hale. Twenty-three. / The military turned him down. / Stenton is his hero. | 7 |
| 14 | | NOOR | Pilot, hired by Hale. / Keeps Pim straight. / Says little about home. | 7 |
| 15 | | LONG HAUL | The cruiser is their own. / Her name is the Long Haul. | 8.4 |

No line's words changed in the second pass. One line moved in time: the third line of 2060 ("They built the colonies...") now comes with the second picture, the domes, 9.5 s into the beat.

On the war's map: EARTH AND MARS, CERES, THE RIM REPUBLIC, THE NEW RIM. On the peace's banner: THE UNITED PLANETS.

### What it may not say (the test fails on these)

- Anything but the OFFICIAL story of Ceres. Nothing of a trap, a brother, or who really saved the day; Arjun is not in the legend.
- That Hale has anything to do with Stenton. No line names both; Hale's card says only that he does not talk about the war.
- An alien, a gate, an AI that returns, the Free Guard, the President, the mercenaries. The drones are only the machines that opened the system and brought the slip-drive.
- "The Up", Admiral, Commander. Ceres is not the New Rim's: the belt and Ceres are the mining ground between the inner worlds and the Rim.

## The pictures

Drawn in code on the opening's own canvas (`INTROART.scenes`), in the comic's look: flat colour, a black ink line, one hard shadow with halftone dots. Nothing is loaded and no file was added.

| beat | picture | reused from the game |
|---|---|---|
| 2060 | **first: Earth** (oceans, land, cloud, a thin blue air, city lights on the night side, the Moon small beyond) and the drones leaving it in waves, streams of lights fanning out as the camera pulls back; **then** the drones building domes on a bare moon | |
| 2099 | Jupiter, its four moons lighting up one by one, lanes between them | |
| 2129 | Saturn (its rings' shadow on it); a line of drones going into the dark, their lamps going out | |
| 2139 | the one drone that came home, close and scarred (burnt, scratched, a vane torn, its eye gone amber), the slip-drive's light behind it; a bolt through four planets | |
| 2149 | Saturn and its rings over Titan in its haze, a shanty with a few dim lamps, one tired hauler coming down | |
| 2195 | a newsreel's map: red arrows from the New Rim, blue from Earth and Mars, the Republic turning blue | |
| 2200 | the Battle of Ceres in depth: far lines of both fleets, the big ships trading beams, tracer both ways, 28 fighters turning, wreckage, a New Rim ship burning, the sky lit by the big guns, a dark piece of hull near us | |
| 2200 | the Stenton poster, large, on a sunburst | **Pim's poster itself** (`openHookPosterPaint`, `src/openhook.js`) |
| 2200 | Earth, Mars and Jupiter in one gold ring, one fleet, the banner | |
| 2219 | the cruiser, small, alone off the Moon | the opening's cruiser (the stage's layer) |
| the four cards | a portrait in a panel of its own, the name, the lines | **the crew look's portraits** (`CREWLOOK.portrait`, `src/crewlook.js`: the faces the comic used) |
| LONG HAUL | the cruiser close, the Moon beyond, her name on the hull and as the title | **the opening's own picture**: its sky, stars, limb and cruiser, in the same place, so the film ends where the opening begins |

**The drone** is one machine wherever it is seen (`INTROART.drone`): a faceted body lit from above, one glowing eye, two solar vanes, two working arms, an aerial, a thruster with a thin trail; in several sizes for depth, with a gentle sway.

**Cost a frame:** every world (Earth, Mars, Jupiter, Saturn, Titan, the moons) is painted once into a picture of its own and drawn as an image after that (`INTROART.world`); a dissolve keeps one copy of the frame before it; the grain is the stage's own tile. Only the moving things are drawn each frame.

The comic's pictures on Troy's disk (the cruiser's cover, the portraits) are renders of these same things, so the film draws them from the game and copies no file. Looked at in Chrome as stills of every beat (both passes; the first beat at four moments, the slip-drive and Ceres at two); the dissolves, the flicker and the motion have not been watched from the Campaign door.

## The narrator (not recorded yet)

The lines `.a .b .c` of every beat are written to be read aloud (`INTROFILM.narr`, 41 lines, no digits in them). No voice is chosen, so they are text only: `src/voicepack.js` classes them "not recorded yet" and they are not in the pack's list. To switch a voice on: choose the voice; change that rule to a spoken one (`{ re: /^intro\.\d+\.[abc]$/, spoken: 'intro.narr', voice }`, or give the film a source of its own as `storyfixVoiceLines` does); Troy records them with his own tool; `introFilmFrame` then asks `openVoiceStep` for the line that is up.

## The sound

The game has synthesised audio and no sound files, so the film has a small score of its own on that audio (`introFilmScore`, played by `introFilmSound` through the game's master volume and mute): a low drone that builds over the years, drum hits and a tense chord for the war and Ceres (the loudest), a bright chord for Stenton, a warm one for the peace, then nearly nothing: one bell for "now", one soft bell a card, a low swell for her name. **Nobody has heard it yet.** `?introsound=0` plays the film silent; `INTROFILM.sound.on = false` turns it off for good.

## Keys

- **Enter, Space or Right**: the next beat at once (on the last: the dip to dark).
- **Left**: the beat before.
- **Esc**: the whole film is over and the opening begins (the opening's shot has its own Esc, as before).
- The hint in the gutter says so (`intro.hint`); fifteen small marks at its left show which beat is up.

## When it plays, and seeing it again

- Only where the opening's shot plays (the title's Campaign door; not Esc on the title, not Single Mission), while the save has no mission won, and **once**: when it has ended or been skipped it is marked seen in a key of its own beside the save (`introfilm.seen`). A film left half way (the page closed) plays again.
- A save with a mission won forgets the mark, so a campaign begun again after that sees the film again.
- **To see it again: the address `?intro=1`** plays it at the next Campaign door, whatever the save says.

## The switch

`CAMP.flags.intro` in `src/campaign.js`, **on**. **`?intro=0` turns it off**: nothing of the film is made, the 15 s map intro and the opening start exactly as before. While it is on it takes the map intro's place. The film touches no rule of the campaign. A node test starts with it off unless it asks (`nodeGame({ intro: 'table' })`).

## Captain Hale (the same day)

Troy: everyone calls Hale Captain, not Commander. 29 lines of `content/text` changed by that one word (the ship, Arjun, Pim, Noor, the plate CAPTAIN HALE, the briefing's line, the wing's barks and exchanges, the landing's call); at the airlock the screen's fix is ADMIRAL taken out and CAPTAIN typed in. The score ladder's rank named Commander is not Hale's and stays. Lines that say Admiral are untouched.

**Eleven of the changed lines had recordings and are text only until Troy records them again** (the old files stay in `voicepack/`, unused):

| key | voice | the line now |
|---|---|---|
| `open.airlock.1` | the ship | Welcome aboard, Captain Hale. |
| `open.seen.1` | Pim | Captain! You're back. I kept your seat warm. Also your snacks. |
| `open.seen.4` | Noor | Welcome back, Captain. |
| `open.comm.1` | Arjun | Arjun actual. Captain, you fly them. I keep the ship. |
| `open.hook.hale1` | Hale | Captain. |
| `camp.xc.c11-take-pim.1` | Pim | Oh. Your stick, Captain. Sorry, hands off. |
| `camp.xc.c13-take-noor.1` | Noor | Fine. Don't scratch her, Captain. |
| `camp.xc.c22-take-hale.1` | Hale | Your stick, Captain. She pulls a little left. |
| `camp.xc.ready-perfect.2` | Noor | Say it louder, Hale. The Captain is listening. |
| `camp.xc.ready-loss.2` | Pim | Sorry, Captain. We will do better. |
| `camp.xc.ready-win.2` | Pim | Can I? Sorry. If the Captain allows. |

## How to undo

Every change is its own commit on the branch `orch-intro-film`, each message starting `[night] intro:`. List them with:

    git log --oneline --grep='^\[night\] intro:'

To switch the film off without undoing anything: `intro: false` in `src/campaign.js` (or play with `?intro=0`). To take a part out, `git revert` its commits, newest first. The rebuild of 15 Dec, in the order it was made:

1. the new words (`content/text/intro.md`, `src/contenttables.js`, the two rules in `src/voicepack.js`, the sealed pack)
2. the new film (`src/introfilm.js`, the flag's note in `src/campaign.js`)
3. the film's test (`tests/introfilm.mjs`)
4. the words file's note, shortened
5. **Captain Hale**: one commit of its own; reverting it alone brings back Commander and the eleven recordings
6. this file and the pointer in `docs/WALKIN.md`
7. the second pass (Earth first, the drone, the worlds painted once, Ceres, the print and the dissolves, the title card's two words; then its test and this file): revert these alone and the first pass is back

Under them are the six commits of the first film (the map's optional camera in `src/openmap.js`, the first words, the first film and its wiring in `index.html`, `src/walkopening.js` and `tests/nodegame.mjs`, its test and page). Reverting 1 to 4 and 6 brings the first film back; the wiring is theirs and is not changed by the rebuild.
