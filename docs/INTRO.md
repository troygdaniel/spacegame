# The intro film: how we got here (play lane only)

Troy, 15 Dec 2026, after watching the first film (eight title cards over the map): "its wrong". It went against his own backstory. He gave the true timeline and asked for an opening that feels EPIC: a wartime newsreel that tells the official legend, proud and loud, in pictures like his comic; then quiet for "nineteen years later".

He watched that one too: "its good.. not great. the first slide.. we need to start at earth.. sending out the ai drones. make the drones look better. continue with other improvements." The second pass (the same day) is described under each heading below.

He watched that one too: "the intro is really good. now, make it amazing. add in voices... war time radio style.. and any other changes to improve it." The third pass (the same day): **the narrator has a voice** (a wartime radio, made live; see The narrator), the film follows his clips, there are sounds under the pictures, and the pictures named weakest were drawn again (the war, the peace, Stenton, the four cards, Earth's land, the drones leaving, the last shot and its hand-off).

A new story campaign starts with the film, BEFORE the opening's airlock scene. Fourteen beats (fifteen until 27 Dec 2026, see below), one drawn scene each (the first has two) in a comic panel (a bold black border on a paper page, the year slammed on at the top left, a yellow caption box for each of the narrator's lines, halftone dots, a slow camera move). The newsreel's pictures have film grain, a flicker and now and then a scratch; the war's pictures come in on a white hard cut, the others through a dissolve (slower into the peace and into "now"); the quiet beats have none of the print. Left alone and not recorded, at its written times, it runs **128 seconds**; once the narrator is recorded every line holds for its clip, and it runs about **150 to 170 seconds** (a guess from the letters, at 12 to 15 a second; the real figure is the clips'). At the end the last picture is the opening's own first frame: the panel opens to the whole frame, the veil only dims, and the opening goes on (Esc is still a quick dip to dark).

All of the film is `src/introfilm.js`; the narrator is `src/introvoice.js`.

The scene (`src/walkopening.js`) asks it in three lines. The words are `content/text/intro.md` (family `intro.`). Test: `node tests/introfilm.mjs`.

**The night pass (17 Dec 2026, `CAMP.flags.intronight`, ON; `?intronight=0` is the film as it was):** the crossing into "nineteen years later" goes through the dark and is held, the 2219 picture moves, the music stays under the narrator between his lines, and two beats stay a moment after their last line. See `docs/night/2026-12-17-intro.md`.

**Troy's cut (26 Dec 2026): his own words, and a quicker film.** He rewrote the newsreel's lines from 2060 to 2200 (the table below has them to the letter) and took four out (`intro.1.c`, `intro.2.c`, `intro.5.c`, `intro.8.a`), and said: "the goal is to speed up the intro. make sure its shorter as well."

- **The words.** Beats 1 and 2 are now one sentence, so its first half ("to terraform the moons of Jupiter", `intro.2.a`) is said under 2060 over the drones at work, and 2099 has the Republic's line alone. "One pilot won it: Stenton." is the last line of Ceres (`intro.7.c`), and Stenton's poster opens on "A legend from that day on." No picture, year or heading changed.
- **The quick cut (`CAMP.flags.introfast`, ON; `?introfast=0` is the film at the times it had, with his new words).** A beat is no longer a written time: each line comes up as soon as the one before has been said (its clip and 0.12 s) or, with no recording, read (0.3 s a word and 0.2 s more), and the beat ends a short hold after its last line. Ceres runs straight into Stenton and 2060 into 2099; the dark before 2219 is about a second (it was 3.4 s); a crew card ends 0.4 s after its last word; the title card is up 2 s; no dissolve is longer than half a second. Every number is in one place: `INTROFILM.fast` in `src/introfilm.js`.
- **How long.** With the clips the pack has: **107.8 s** (it was 169.1 s). With no voice at all: **90 s** (it was 134.1 s). The recordings that are left are 48.5 s of that; to go under 90 with the voice, lines of the peace, "now" or the cards would have to go, or be recorded brisker.
- **Fourteen lines have no recording now and are shown, not said**, until Troy records them again: `intro.1.a`, `intro.1.b`, `intro.2.a`, `intro.2.b`, `intro.3.a`, `intro.3.b`, `intro.4.a`, `intro.4.b`, `intro.5.a`, `intro.5.b`, `intro.6.a`, `intro.6.b`, `intro.7.a`, `intro.7.b`. A clip is found by its words, so an old recording is never played under new words; the old files stay in `voicepack/`, unused. `intro.7.c` keeps its clip (the same words, recorded as `intro.8.a`). So the newsreel is silent text to 2139's last line, and from Stenton on every line is said.
- **Not seen or heard:** the cut was made and measured in node (`tests/introfilm.mjs` section H); nobody has watched it on a screen.

**The 2099 beat is out (Troy, 27 Dec 2026).** His words, with a screenshot of the 2099 picture (THE RIM REPUBLIC, Jupiter and its moons, "The new settlers founded the Rim Republic."): "cutscene - before mission 1 there are 3 initial scenes. remove the 3rd so the first 2 aren't too fast."

- **What went.** The beat `republic`: its year, its heading, its one line (`intro.2.y`, `intro.2.h`, `intro.2.b`, taken out of the words file and the code's defaults, as the four lines of 26 Dec were), its picture (Jupiter's moons lighting up) and its notes. The film is fourteen beats and goes from 2060 (Earth, then the domes) straight to 2129. The other beats keep their numbers in the content keys, so there is no beat 2; `intro.2.a` ("to terraform the moons of Jupiter") is still 2060's third line.
- **2099 is still Troy's timeline** (the Rim Republic was founded then); the film no longer shows the year, so it is not in the film's list of years (`INTROFILM.owner`). The Republic is still named on the war's map (`intro.map.republic`), in the war's and the peace's lines, and on the game's other maps.
- **The first two scenes are slower, and the film is no longer.** The quick cut, with no recording: Earth is up **6.05 s** (it was 4.75) and the domes **4.2 s** (it was 2.55); the title is up 2 s as before, then the year and Earth alone, the first line at 3.95 s, and the last line stays 1.5 s after it has been read before the cut to 2129 (it was 0.15 s). Together that is 10.25 s: exactly what the two scenes and the 2099 beat took (7.3 s and 2.95 s). The numbers are `INTROFILM.fast.cards.drones` (`lead`, `hold`) and `INTROFILM.fast.then`.
- **How long now.** The quick cut: **86.65 s** with no voice and **106.2 s** with the clips the pack has, the same as before this change (the 90 s and 107.8 s written above were the figures of 26 Dec). At the written times (`?introfast=0`): 128.1 s with no voice (it was 134.1 s): the 9 s of 2099 are out and 3 of them went to 2060 (17 s: Earth 10.2 s, the domes 6.8 s; they were 8.9 s and 5.1 s).
- **Thirteen lines have no recording** (the list above without `intro.2.b`), and the narrator has 36 lines.
- **Not seen or heard:** measured in node only (`tests/introfilm.mjs`, the check THE FIRST TWO SCENES ARE NOT TOO FAST); nobody has watched it on a screen.

## The video opening: an experiment (28 Dec 2026, `?genieintro=1`, OFF by default)

Troy, 28 Dec 2026: "I want to experiment with Google Genie 4 to replace the existing opening cutscene in my space game with a cinematic video... create an experimental replacement for the current intro behind a preview flag. Preserve the original cutscene as a fallback. Keep the skip controls, dialogue timing where applicable, loading performance and transition into gameplay working... I want to experience what happens when a procedurally rendered game gains a cinematic layer generated by AI."

The first build played the video in the whole film's place (commit `72e163ef`). Troy watched it, said "the video looks good", and chose **the hybrid: the comic newsreel keeps the history, and the video is the present day.** That is what the switch does now.

- **It is not the default.** The switch is `CAMP.flags.genieintro` (`src/feat_genieintro.js`), off; only `?genieintro=1` in the address (or its row on the N panel) turns it on. Off, nothing of it runs: no video element, nothing fetched, the film as above. To see it on a save that has already seen the intro: `?genieintro=1&intro=1`, then the Campaign door.
- **The video** is `art/genie/intro-wing.mp4` (1280 by 720, 24 frames a second, 21.5 s, about 6 MB, with its own quiet sound): the view from the cockpit of Hale's blue fighter beside the Long Haul (hull number 07), Noor's purple and Pim's orange fighters in formation, a teal nebula. Generated with Google Genie 4 from a text description of the game's own ships (credit: `THIRD-PARTY.md`). The file and the two segments are named in one place, `GENIEINTRO.take` and `GENIEINTRO.beats` in `src/genieintro.js`.
- **The film plays exactly as it does**: its clock, narrator, music, sounds, keys and ending are the film's own code, run every frame. The eight history beats (2060 to the peace) and the four crew cards are the comic's, untouched, and begin at the same moments as with the switch off.
- **Two beats have the video for their picture**, drawn over the film's frame on the opening's own canvas, the whole 1280 by 720 frame (scaled and letterboxed as the game is, never stretched), with the film's darkening toward the corners:
  - **2219 NOW**: the take from 0 s to 9 s. It comes up out of the film's own dark (the night pass) and does not run while the beat is still dark. The beat's three lines are said and boxed as on the film, at the foot left: "Nineteen years later.", "A cruiser holds off the Moon, flying for hire.", "Protection. Odd jobs." The beat is the film's length (about 9.3 s with today's clips and the quick cut); when it is longer than the segment the last frame stays (0.3 s; with `?introfast=0` about 4 s). The year and the heading are left off the video.
  - **LONG HAUL**: the take from 9 s to its end (12.5 s). The film's dissolve from Noor's card is used. "The cruiser is their own." and "Her name is the Long Haul." are boxed at the top left, and her name slams on at the foot in the film's lettering and colour, with the second line, as on the film. **The beat stays until the segment has played out** (12.5 s; the film's own beat is 6.8 s): the one number of the film that the switch changes.
- **How long.** The quick cut with today's clips: 122.9 s (117.2 s with the switch off): the history to 70.3 s, 2219 on the video to 79.6 s, the four cards to 108.9 s, the title on the video to 121.4 s, then the film's 1.5 s ending. With `?introfast=0`: 156 s.
- **The sound.** The film's music, notes and narrator are not touched: the music is nearly silent under 2219 by itself (Titan's first eleven seconds) and its great chord still falls with her name, so nothing is cut in or out. The video's own track (thrusters, ice, breathing) comes up under them at 0.3 of the effects' volume while a video beat is up and goes when it is not (a 0.15 s time constant), through the game's master gain, so the volume and the mute apply; `?introsound=0` is silent.
- **Keys: the film's own, untouched**, across comic and video beats alike. Left from a video beat is the beat before and the video stops; a video beat that is come back to starts its segment again. Esc on a video beat is the film's skip.
- **The end is the film's own.** When the film ends on the video (the title, or Esc on a video beat) the video's last frame goes fully dark under the film's dip and the opening comes up out of the dark (the film only dims, because its last picture is the opening's first; a video's is not).
- **Loading and the fallback, per beat.** The file is fetched whole when the film starts (so either segment starts at once, on any server) and not before. A beat whose video is not ready when the beat comes up, or cannot be played or drawn, is the film's own comic beat, at the film's own times: the film is under the video on every frame, so nothing restarts and nothing is black. A `play()` refused with sound is asked again muted; refused again, the comic beat.
- **The preview lane.** The lane server (`tools/preview-server.mjs`) had no `.mp4` in its list of file types, so it answered 404 for the video and the film played instead; the type is added on this branch. A lane server started before that still answers 404 until it is started again.
- **Seen in a browser, not heard** (28 Dec 2026, one muted headless Chrome on the lane, Right through the history): the file was fetched and ready 1.6 s into the film; 2219 came up as the video with its three boxes at the foot left, clear of the cruiser and the wingmen; Left went to the peace beat and stopped the video, and coming back started the segment at 0 s; Hale's card was the comic's with the video stopped; the title took up at 9 s, her name slammed on at the foot over the cockpit and reads well, the beat stayed 12.5 s to the take's end; then the opening, the film marked seen, no console errors. The sound under the music has not been heard, and the full run without keys has not been watched; the fallbacks are tested in node only (`tests/feat-genieintro.mjs`).
- **Left alone:** the Theatre (CUTSCENES on the title) still plays the film, not the video. No campaign or flight rule is touched.
- Test: `node tests/feat-genieintro.mjs` (the switch, the segments, every beat's time against the film with the switch off, the keys, the end and each fallback, on a made-up video element).

## What is Troy's and what is a DRAFT

**Troy's (15 Dec 2026):** the years (2060, 2099 (no longer shown in the film, 27 Dec 2026), 2129, about 2139, 2149, 2195 to 2200, 2200, 2219) and what happened in each; the sides of the war (the New Rim tried to drag the whole Rim out from under the inner worlds by force; the Rim Republic sided with Earth and Mars); the official story of Ceres (Stenton won it) and "STENTON STANDS FOR US"; the United Planets and its one shared fleet; that Hale and Arjun fly for hire in their own cruiser, the LONG HAUL; the facts on the four cards; that everyone calls Hale Captain.

**DRAFT (ORCH's wording, for Troy to edit):** the newsreel's title card over the first picture, **THE STORY OF OUR SYSTEM** / **A UNITED PLANETS NEWSREEL** (`intro.title`, `intro.title.sub`; shown 3 s, not narrated); the wording of every line below, and every heading. Nothing in a line adds a fact to his timeline, with these small choices of words to check: "It governs itself, and stands with Earth and Mars" (his: self-running, tied to Earth and Mars like a Commonwealth country); "Ten years on" (his: about 2139); "A legend from that day on"; "Flies with Hale" on Arjun's card; "Pilot, hired by Hale" on Pim's and Noor's; the map's name EARTH AND MARS for the inner worlds.

## The film (final text)

The year is shown big; the heading is the small box under it; the lines are the narrator's, one caption box each, coming up one after another.

| # | year | heading | the narrator's lines | s (written) |
|---|---|---|---|---|
| 1 | 2060 | THE DRONES GO FIRST | (the title card) In the near future / We sent out drones / (the second picture) to terraform the moons of Jupiter | 17 |
| 3 | 2129 | LOST BEYOND SATURN | During this expanse, the drones were sent to Saturn / However, they were lost without a trace | 7.5 |
| 4 | 2139 | THE SLIP-DRIVE | Ten years on, a drone came home. / It brought back the slip drive / Now the planets lie minutes apart. | 9 |
| 5 | 2149 | THE NEW RIM | With moons of Saturn available, / settlers tamed them - and named them "New Rim." | 9 |
| 6 | 2195 | WAR | Soon after war broke out. / The New Rim sought independence and more access to the belt / The Rim Republic stood with Earth and Mars. | 9.5 |
| 7 | 2200 | THE BATTLE OF CERES | Five years of war at the battle of Ceres, / The New Rim lost the battle and the war. / One pilot won it: Stenton. | 9.5 |
| 8 | 2200 | STENTON | A legend from that day on. / STENTON STANDS FOR US. | 9 |
| 9 | 2200 | THE UNITED PLANETS | Then, peace. / Earth, Mars and the Republic became the United Planets. / One shared fleet to keep it. | 9 |
| 10 | 2219 | NOW | Nineteen years later. / A cruiser holds off the Moon, flying for hire. / Protection. Odd jobs. | 8.5 |
| 11 | | CAPTAIN HALE | Flies for hire. / Does not talk about the war. | 6 |
| 12 | | ARJUN | Flies with Hale. / Keeps the ship. | 6 |
| 13 | | PIM | Pilot, hired by Hale. Twenty-three. / The military turned him down. / Stenton is his hero. | 7 |
| 14 | | NOOR | Pilot, hired by Hale. / Keeps Pim straight. / Says little about home. | 7 |
| 15 | | LONG HAUL | The cruiser is their own. / Her name is the Long Haul. | 8.4 |

The lines of beats 1 to 7 are Troy's own (26 Dec 2026); the written seconds are the times with the quick cut off. The third line of 2060 comes with the second picture, the domes. There is no row 2: the 2099 beat (THE RIM REPUBLIC, "The new settlers founded the Rim Republic.", 9 s) was taken out on 27 Dec 2026, and the numbers are the content keys' own.

On the war's picture (small labels): EARTH AND MARS, CERES, THE RIM REPUBLIC, THE NEW RIM. On the peace's banner: THE UNITED PLANETS.

### What it may not say (the test fails on these)

- Anything but the OFFICIAL story of Ceres. Nothing of a trap, a brother, or who really saved the day; Arjun is not in the legend.
- That Hale has anything to do with Stenton. No line names both; Hale's card says only that he does not talk about the war.
- An alien, a gate, an AI that returns, the Free Guard, the President, the mercenaries. The drones are only the machines that opened the system and brought the slip-drive.
- "The Up", Admiral, Commander. Ceres is not the New Rim's: the belt and Ceres are the mining ground between the inner worlds and the Rim.

## The pictures

Drawn in code on the opening's own canvas (`INTROART.scenes`), in the comic's look: flat colour, a black ink line, one hard shadow with halftone dots. Nothing is loaded and no file was added.

| beat | picture | reused from the game |
|---|---|---|
| 2060 | **first: Earth** (the Americas in the light, Europe and Africa going into the night with their cities lit, ice, cloud in bands and two storms, a thin blue air, the Moon small beyond) and the drones leaving it in waves from launch fires on its edge, under power with their fins swept back, three of them going by close as the camera pulls back; **then** the drones building domes on a bare moon | |
| 2129 | Saturn (its rings' shadow on it); a line of drones going into the dark, their lamps going out | |
| 2139 | the one drone that came home, close and scarred (burnt, scratched, a vane torn, its eye gone amber), the slip-drive's light behind it; a bolt through four planets | |
| 2149 | Saturn and its rings over Titan in its haze, a shanty with a few dim lamps, one tired hauler coming down | |
| 2195 | **a scene, not a map**: the New Rim's fleet leaves Saturn in three columns and comes on, small and far then large; the Rim tears in two down the picture; the Republic's ships hold the line at Jupiter, and with the third line Earth's and Mars's come up beside them; the first shots cross the tear; far off, the sun, the inner worlds and Ceres | |
| 2200 | the Battle of Ceres in depth: far lines of both fleets, the big ships trading beams, tracer both ways, 28 fighters turning, wreckage, a New Rim ship burning, the sky lit by the big guns, a dark piece of hull near us | |
| 2200 | **the poster goes up everywhere**: a square at night under searchlights, the great poster on the hall and six more slapped up one after another on every wall, a crowd with arms up and hats in the air, ticker tape (legend only: no face in the crowd is anyone) | **Pim's poster itself** (`openHookPosterPaint`, `src/openhook.js`), painted once and hung many times |
| 2200 | **dawn**: the sun coming up over Earth's edge, nine ships of three peoples (Earth's blue, Mars's red, the Republic's cream) flying in from three sides into one V, the banner flying over them | |
| 2219 | the cruiser, small, alone off the Moon | the opening's cruiser (the stage's layer) |
| the four cards | **splash cards**: the portrait large in a frame of the person's own colour (Hale gold on navy, Arjun sea-green, Pim yellow on orange, Noor pink on purple), the name on a black plate edged in it, and behind them what they fly: a fighter in their colour going by for the three pilots, the cruiser for Arjun | **the crew look's portraits** (`CREWLOOK.portrait`, `src/crewlook.js`: the faces the comic used) |
| LONG HAUL | it starts on her stern, dark: **her engines light** (a flare that settles into the opening's own burn, her ports come on); the camera pulls back along her to the whole ship; her name is on a plate on her hull; with the second line the title **slams** on (a blink of white, a shake, a blow in the sound) | **the opening's own picture**: its sky, stars, limb, far patrol, cruiser and lit bridge window, in the same place, so the film's last frame is the opening's first and the hand-off is one move |

**The drone** is one machine wherever it is seen (`INTROART.drone`): a faceted body lit from above, one glowing eye, two solar vanes, two working arms, an aerial, a thruster with a thin trail; in several sizes for depth, with a gentle sway. Leaving Earth it is under power: the vanes are swept-back metal fins, so it reads as a machine and not a satellite.

**Cost a frame:** every world (Earth, Mars, Jupiter, Saturn, Titan, the moons) is painted once into a picture of its own and drawn as an image after that (`INTROART.world`); a dissolve keeps one copy of the frame before it; the grain is the stage's own tile. Only the moving things are drawn each frame.

The comic's pictures on Troy's disk (the cruiser's cover, the portraits) are renders of these same things, so the film draws them from the game and copies no file. Looked at in Chrome as stills (every beat in the first two passes; in the third: 2060 at two moments, the war, Stenton, the peace, Hale's, Arjun's, Pim's and Noor's cards, the last shot at four moments and twice as the panel opens); the dissolves, the flicker and the motion have not been watched from the Campaign door, and the film's last frame was not laid beside the opening's first.

## The narrator: a wartime radio

The lines `.a .b .c` of every beat (`INTROFILM.narr`, **36 lines** since the 2099 beat went on 27 Dec 2026, no digits in them) are read aloud by one narrator, and the captions stay on the screen with him. All of it is `src/introvoice.js`.

**The voice (ORCH's pick, for Troy to change):** ElevenLabs' stock voice **Daniel**, the British news presenter, as `eleven-daniel` (voice id `onwK4e9ZLuTAKqWW03F9`, written from memory: check it against the voice library before recording), on the model `eleven_v3`, the one that takes direction. Each line is sent with a direction before its words: `[1940s newsreel announcer, proud, brisk, clipped]` for the 21 lines of the years, `[quiet, close, unhurried]` for the 15 from "now" on. To change the voice, the model or the direction, edit `INTROVOICE` at the top of the file; a changed direction or model records the lines again.

**To record him (Troy, in a terminal, with his own key; an agent never runs this):**

    export ELEVENLABS_API_KEY=...
    node tools/voicepack.mjs --only intro.narr --dry-run     # the plan: which lines have no clip, the characters sent and the cost (after the cuts of 26 and 27 Dec 2026: the 13 changed lines)
    node tools/voicepack.mjs --only intro.narr               # asks "type yes", then records the missing clips into voicepack/

Nothing else is recorded by that command and no existing recording is touched. A line whose words change later is a new clip: run it again and only that line is recorded.

**Until he is recorded** the film is exactly as it was: the lines are shown, every beat keeps its written times (128 s), and nothing is fetched.

**Once he is recorded** a line's clip plays as its caption comes up, and **the film follows the audio** (`introFilmPlan`): the next line waits until the clip has ended and 0.45 s more, and the beat stays until its last clip has ended and 1.2 s more. A beat is never shorter than its written time. The first beat's second picture moves with its line; the music's held notes stretch to the beat's new end and the war's drums go on. Enter, Left and Esc cut the clip at once (a 20 ms fade, no click). While he speaks the music is at 0.42 of itself (`INTROFILM.sound.duck`).

**The radio is made live, in the game's own audio; nothing is baked into the files.** For the newsreel (2060 to 2200) the voice goes through: two high-passes at 300 Hz and two low-passes at 3.4 kHz (a telephone's band), a 5 dB lift at 1.75 kHz (the nasal middle of an old set), a soft-clip drive, a compressor (threshold -26 dB, 8 to 1), then the master volume. Under the whole newsreel, with or without clips, is a quiet bed: static (noise in a band round 2.4 kHz), a crackle like an old record (a three-second loop of small pops, made once), and a faint 60 Hz hum with two overtones.

**From "now" (2219) on, the same narrator is CLEAN AND CLOSE** (ORCH's choice over no narrator: the drop from a crackling set to a voice in the room is the film's turn from legend to people, and the four cards carry facts worth hearing). No band, no bed, a little lower.

**Honoured:** the game's volume and mute, the ship voice's switch (Settings > Sound), the radio voices' level (Settings > Sound), and `?introsound=0` (no voice, no bed, no notes; the film keeps its written times). Numbers: `INTROVOICE.radio`, `INTROVOICE.level`, `INTROFILM.voice`.

## The music

Troy, 16 Dec 2026: "love the intro.. is there free music we can add?" He picked **'Legionnaire' (2022 Remaster) by Scott Buckley, CC BY 4.0, www.scottbuckley.com.au**. The licence allows use in a game, changed or not, **as long as he is credited**: the credit is drawn under the film's first picture (`intro.music.credit`) and stands in `music/README.md`. Keep both.

- The player is `src/intromusic.js`; the file is `music/legionnaire-cut.mp3`, the track from 1:14.8 (a bar line) to its end. With the recorded narrator the newsreel runs 106.8 s and the track's last chord falls at 105.2 s, so it ends as the peace does and "nineteen years later" begins in the quiet.
- **The second piece** (Troy, the same evening: "2219 .. do we need another piece .. titan perhaps?") is **'Titan' by Scott Buckley**, the same licence. `music/titan-cards.mp3` runs under "nineteen years later" and the four cards: eleven seconds of almost nothing, then the cellos come in as Hale's card does. `music/titan-name.mp3` is its last great chord with the 2.5 s swell before it, started so that the chord falls where LONG HAUL slams on; it rings out over the opening.
- The missions have music too: `src/missionmusic.js` ('Machina' under the flying, 'Juggernaut' for a fight; Troy's picks, 16 Dec 2026). The credit line of the film names all four pieces.
- The first piece plays under the newsreel's nine beats, taller at the war, at about a third of itself while the narrator speaks, and fades at "now".
- While it plays the film's own notes and drums (below) are left out; the sounds under the pictures stay.
- `?intromusic=0`: no track, the film's own notes. `?introsound=0`: silent, as before. The levels are in `INTROMUSIC.tracks`.

## The sound

The game has synthesised audio and no sound files, so the film has a small score of its own on that audio (`introFilmScore`, played by `introFilmSound` through the game's master volume and mute): a low drone that builds over the years, drum hits and a tense chord for the war and Ceres (the loudest), a bright chord for Stenton, a warm one for the peace, then nearly nothing: one bell for "now", one soft bell a card, a low swell for her name.

**Sounds under the pictures (the third pass), made the same way:** a rumble that climbs under the launch and three waves going by; the lost drones' signal, a ping fainter each time; the slip-drive's CRACK on its flash (a snap of white noise, its roll, a thump); a thin wind at Titan; the fleet's engines under the war's drums; at Ceres quick falling zaps and the roll of the three big guns; a crowd for Stenton (three bands of noise that swell and fall); the crowd far off for the peace; a ship's hum and air for "now"; her engines lighting and the blow of her name.

**Nobody has heard any of it yet** (the score, the sounds, the radio): it was built in a muted browser to check that it runs. `?introsound=0` plays the film silent; `INTROFILM.sound.on = false` turns it off for good.

## Keys

- **Enter, Space or Right**: the next beat at once (on the last: the hand-off to the opening). The narrator's clip is cut.
- **Left**: the beat before (the clip is cut; that beat's first line is said again).
- **Esc**: the whole film is over and the opening begins (the opening's shot has its own Esc, as before).
- The hint in the gutter says so (`intro.hint`); fourteen small marks at its left show which beat is up.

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
8. the third pass (the narrator and his radio in `src/introvoice.js`, its script tag in `index.html` and the one rule in `src/voicepack.js`; the clock that follows the clips, the sounds, the new pictures and the hand-off in `src/introfilm.js`; then its test and this file): revert these alone and the second pass is back. To keep the pictures and lose only the voice: delete the script tag of `src/introvoice.js`

Under them are the six commits of the first film (the map's optional camera in `src/openmap.js`, the first words, the first film and its wiring in `index.html`, `src/walkopening.js` and `tests/nodegame.mjs`, its test and page). Reverting 1 to 4 and 6 brings the first film back; the wiring is theirs and is not changed by the rebuild.
