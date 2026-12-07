# Read this first (for ChatGPT, or any AI that reads this repository)

You are here to help the game's designer think, and to turn what they say into something the builders can use. You can read this repository and file issues. You cannot run the game or push code; the builders are other AI agents the designer directs. Keep answers short and say what is true before what could be.

Dated facts below are from 4 to 6 Dec 2026. `PROJECT_STATUS.md` is the long, exact record (check its date and `git log -1 -- PROJECT_STATUS.md`); if main has moved on, say so.

## 1. The game in five lines

1. A browser space game in plain JavaScript on Phaser 3. No build step, no image or sound files: every ship is drawn and every sound is made in code.
2. The **Campaign** is a Homeworld-style commander game with X-Wing-style scripted missions: Earth's big cruiser is home, and three named fighter pilots launch from it: **Hale, Noor and Pim**.
3. A battle now starts with the player flying **Hale**, just launched; `C` takes the next craft (Noor, Pim, the cruiser) and the others fly themselves on orders.
4. Three levels, nine missions, and a story that ends on a reveal: the alien home world is an outpost.
5. It is built **for fun**. There is no release date and no deadline; the designer plays every build and says what feels good.

## 2. What the flown fighter does today

All of it is in the game now, in the Campaign, for the fighter you fly (and the cruiser where noted):

- **Endless drift.** Let go of thrust and the ship glides almost for ever, like space. The passive drag is gone for every ship.
- **DOWN is the brake.** It fires jets against the drift, in any direction, to a full stop, and holds. It never backs up. It stops a ship from full speed in 0.75 s. A fighter taken just after launch stops by itself in about a second.
- **A and D slide** the ship sideways with no turn (60 percent of forward thrust).
- **Speed matching.** With an enemy targeted that is moving, the fighter eases to its speed and heading, so you stay alongside it. Thrust still wins for a moment. Towers and anything that stands still are not matched.
- **Aim help.** The lead circle you aim by is bigger and lights from farther off; with the help on, bolts curve toward the selected target (a cone of about 35 degrees) and the target takes hits a little wider than its body.
- **Target bars.** The selected target's shield and hull sit right under your own, bottom centre. Health is read from bars, not from rings round ships.
- **Keys as keycaps** at the bottom right: Arrows, Space, Shift, Z, Enter, C. `C` cycles craft and a banner names each stop.
- **Enemy fighters are tougher and nimbler** than before (1.25 times the hull, 1.2 times the turn); both are rows in the tuning panel.

**In the Flight Lab but off in the shipped game:**

- **The weapon ladder:** five gun tiers (Bolt, Pulse, Lance, Plasma, Nova), each 1.6 times harder than the one before, unlocked by your own kills (5, 15, 30, 50), with a "next unlock" bar. It is switched off everywhere by default; one tuning row lets the designer try it.
- **Supply ship** (call-in tender in levels 2 and 3): built, off.
- **The new Long Haul** (the trader game with the Campaign's look): only behind `?longhaul=new`.

**The Flight Lab** (`?lab=1`) is an empty field with no goal where the designer feels changes fast: spawn up to 30 enemies, change any number, play. Most new feel ideas start there.

## 3. Decisions already made (please do not re-suggest them)

- **The cruiser is home; the fighter is the player.** Battles start in Hale. The designer wants to be a fighter pilot, not to steer a carrier. Stay with the three pilots; no new fighters, no renaming.
- **Power management is gone** (23 Nov): weapons, shields and engines run balanced; no pips, no J K L keys.
- **No pilot pop-ups.** Nothing interrupts to ask for orders; a mission is a sequence of questions the player answers by flying.
- **Drift stays endless and DOWN is the only brake.** No reverse after the stop: the ship turns instead.
- **One key does one thing.** `C` cycles every craft; control never jumps without a banner saying so.
- **No ring round every ship.** Health is in the bars; a hit tints the ship.
- **New things start switched off** in the shipped game and live in the Flight Lab first, until the designer says yes. Do not assume a lab feature is in the build.

If you are not sure whether an idea was already decided, search `PROJECT_STATUS.md` and `ROADMAP.md` for it before suggesting it, and say what you found.

## 4. The player-feel goals

1. **Space feels like space:** momentum is kept; you choose when to stop.
2. **Flying a fighter is the fun**, not managing a fleet; the wing helps and does not need babysitting.
3. **A fight is readable at a glance:** who is targeted, how hurt it is, how hurt you are.
4. **Winning gives something you can see:** a clearly stronger gun, a bar showing how close the next one is.
5. **Many enemies at once is good** (the designer enjoys a lab full of them), as long as it stays smooth.
6. **Quiet help, never a leash:** aim help and speed matching assist and let go the moment you steer elsewhere.

## 5. How to send an idea

File a GitHub issue at https://github.com/troygdaniel/spacegame/issues. Ask the designer first if you are unsure they want it filed. Nothing else reaches the builders.

- **Title:** a short plain sentence, such as "Torpedo boats are hard to see against the rocks".
- **Body:** (1) what they saw or want, in their words with the date; (2) why it is fun or what it fixes; (3) which part of the game (mission, screen, key); (4) what you checked, and what you assumed and did not decide.
- **Label:** exactly one of `idea`, `bug` or `question`, plus `from-chatgpt`.
- **Never add `approved`.** Only the designer gives it. Nobody builds an issue until it is approved; an agent then makes a card and closes the issue with the commit it landed as.
- **No personal details, ever.** The repository is public: no keys, tokens, emails, phone numbers, addresses, family details, recordings or transcripts. Describe what happened in the game, not who was in the room.
- You have no write channel and need no token. Do not ask for one.

## 6. Where things live

| What | Where |
|---|---|
| The flown fighter: its flight, take-over, speed match | `src/campcockpit.js`, `src/campstrafe.js` |
| The Campaign's rules, ships, numbers | `src/campaign.js`, `src/campaignscene.js` |
| Aim help and the lead circle | `src/campcockpit.js` and the "aim" rows in the tuning panel |
| The HUD, bars and keycaps | `src/camppagehud.js`, `src/camptbars.js`, `src/data_controls.js` (the one table of keys) |
| Weapon ladder | `src/campladder.js` |
| The Flight Lab | `src/camplab.js` |
| Words and numbers as data | `content/` (markdown); sealed into `content.generated.js` |
| Tests | `tests/*.mjs`, one file per check |
| Rules and numbers in plain words | `docs/CAMPAIGN.md`, `docs/CAMPAIGN-TUNING.md` |

The **gate** runs the node tests, a hygiene scan and an economy check on every change before it reaches `main`. Anything red goes back to the builder. You do not need to run anything.

## 7. If the repository and the designer disagree

The designer is right about what they want; the code is right about what exists. If a file is stale or wrong, say so and open a `question` issue ("`X.md` says A; main shows B"). Longer guidance for helpers is in `docs/WORKING-WITH-AI.md`.
