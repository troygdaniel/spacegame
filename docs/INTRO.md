# The intro film: how we got here (play lane only)

Troy, 15 Dec 2026: "the scenes don't connect without the universe making sense.. we need an intro movie that explains the timeline... things that took place to get where we are." And: "explain the factions... the first war was with the New Rim against the Up."

A new story campaign starts with a short film, BEFORE the opening's airlock scene: eight title cards over a slow pan across the game's own map of the solar system (the map intro's picture, `src/openmap.js`: Earth and the Moon, Mars, the belt and Ceres, the far planets). One card per beat, calm fades, text only: no voice and no sound of its own. Left alone it lasts about 47 seconds; then it dips to dark and the opening's shot comes up as ever.

All of it is `src/introfilm.js`; the scene (`src/walkopening.js`) asks it in three lines. The words are `content/text/intro.md` (family `intro.`, shown only, never recorded). Test: `node tests/introfilm.mjs`.

## The cards (final text)

Each card has a small heading and two or three lines. **Approved** means it is one of the six beats Troy approved on 15 Dec, tightened to the game's style. **DRAFT** means the words are ORCH's and wait for Troy.

| # | heading (DRAFT) | lines | whose words |
|---|---|---|---|
| 1 | THE SPREAD | People spread out from Earth: the Moon, Mars, the mining works at Ceres. / Out on the rim, the law barely reaches. | approved beat 1 |
| 2 | THE UP | Earth, the Moon and Mars are the inner worlds: the old powers. / They sit up the Sun's well. The rim calls them the Up. | **DRAFT** (`intro.2.a`, `intro.2.b`) |
| 3 | THE NEW RIM | The belt, Ceres and the miners are the outer colonies. / They named themselves the New Rim. | **DRAFT** (`intro.3.a`, `intro.3.b`) |
| 4 | THE WAR | Then the war: the New Rim against the Up. / One pilot turned it: Halon Stenton. / His posters say STENTON STANDS FOR US. | approved beat 2, with Troy's "the New Rim against the Up" |
| 5 | AFTER THE WAR | Stenton rose to Admiral. Then his record was sealed. / Today he flies as plain Commander Hale. Only the ship knows. | approved beat 3 |
| 6 | THE PEACE | Peace, on paper. Pirates raid the rim miners. / One fleet keeps the peace. Arjun's cruiser flies for it. / That fleet is stretched thin. | approved beat 4; the middle line is a **DRAFT** (`intro.6.b`) |
| 7 | LATELY | The raiders grow bolder. / Some of their ships run outward, away from the Sun. / Someone wants this war. | approved beat 5 |
| 8 | TODAY | Hale comes back aboard Arjun's cruiser. / Two new pilots are waiting: Pim and Noor. / First job: escort a transport from the Moon to Ceres, with Vance and Blake. | approved beat 6 |

On the map the band over the inner worlds is named THE UP (`intro.name.up`) and the band over the belt THE NEW RIM (`intro.name.newrim`); the far band (Jupiter and beyond) has no name in the film. Both names are **DRAFT** placements of Troy's two words.

### What is DRAFT, and why

- **Every heading** (`intro.N.h`): labels of ORCH's. No date is shown anywhere: the film has no year and no "years ago" (the map intro's draft says "nineteen years ago"; the film does not repeat it).
- **Cards 2 and 3, the factions.** Troy gave the names and the sides ("the first war was with the New Rim against the Up"); the task gave who is in each (the Up: Earth, the Moon, Mars, the old powers up the Sun's well; the New Rim: the belt, Ceres and the miners). Invented by ORCH: that "the rim calls them the Up" and that the colonies "named themselves" the New Rim.
- **`intro.6.b`, whom the cruiser serves.** The story docs do not say it outright. The nearest is the map intro's own draft line ("Then a peace, and one fleet to keep it.", `open.map.3`) and Troy's beat 4 ("the fleet is stretched thin"), so the film says the cruiser flies for the one fleet that keeps the peace. It does not say which side that fleet answers to, who won the war, or which side Stenton flew for: nothing in the docs says, so the film does not either.
- Nothing is said about the aliens, the gates, the drones, the Free Guard, the President or the mercenaries (the test fails on those words).

### Three things Troy should know

1. **The film tells what the opening holds back.** Card 5 says Hale is Stenton and was an Admiral; until now the story kept that for the ship's screen, Pim's poster and the President (`src/storyfix.js` forbids its own lines from saying it, and from naming the New Rim). Card 7 says "run outward" and "Someone wants this war", which is the end of mission 1.2. These are Troy's approved beats, so they are in; the older lines and their rules are not changed.
2. **The film takes the place of the 15 s map intro** while the switch is on (`CAMP.flags.openmap` is still on in the table, and `?intro=0` brings the map intro back). Both are maps of the same system, and the map intro's names (THE INNERS, THE BELT, THE RIM; "The Rim wanted its own way") are the older ones.
3. **"The rim".** Troy's beat 1 puts Ceres "on the rim" and the New Rim is the belt; the map intro called Jupiter and beyond THE RIM. The film follows Troy's newer words.

## Keys

- **Enter, Space or Right**: the next card at once (on the last card: the dip to dark).
- **Left**: the card before (as the opening's own talk has).
- **Esc**: the whole film is over and the opening begins (the opening's shot has its own Esc, as before).
- The hint at the foot says so (`intro.hint`); eight small marks at the foot's left show which card is up.

## When it plays, and seeing it again

- Only where the opening's shot plays (the title's Campaign door; not Esc on the title, not Single Mission), while the save has no mission won, and **once**: when it has ended or been skipped it is marked seen in a key of its own beside the save (`introfilm.seen`). A film left half way (the page closed) plays again.
- A save with a mission won forgets the mark, so a campaign begun again after that sees the film again.
- **To see it again: the address `?intro=1`** plays it at the next Campaign door, whatever the save says.

## The switch

`CAMP.flags.intro` in `src/campaign.js`, **on**. **`?intro=0` turns it off**: nothing of the film is made, the map intro and the opening start exactly as before. The film touches no rule of the campaign (`node tools/economy-sim.mjs check` is unchanged). A node test starts with it off unless it asks (`nodeGame({ intro: 'table' })`).

## How to undo

Every change is its own commit on the branch `orch-intro-film`, each message starting `[night] intro:`. List them with:

    git log --oneline --grep='^\[night\] intro:'

To switch the film off without undoing anything: `intro: false` in `src/campaign.js` (or play with `?intro=0`). To take it out altogether, `git revert` the commits newest first. In the order they were made:

1. the map intro's picture takes an optional camera and names (`src/openmap.js`; no change for the map intro)
2. the words (`content/text/intro.md`, `src/contenttables.js`, `src/voicepack.js`, the sealed pack)
3. the film and its wiring (`src/introfilm.js`, `index.html`, `src/campaign.js`, `src/walkopening.js`, `tests/nodegame.mjs`)
4. the test and this file (`tests/introfilm.mjs`, `docs/INTRO.md`)
5. a fix to one check of the test, and the pointer in `docs/WALKIN.md` (`PROJECT_STATUS.md` is not changed: it has no word of the play lane's opening)

Not looked at in Chrome: the picture is the map intro's own with another camera, and the card is drawn by the same calls; the layout of the lines at the foot wants one look by eye.
