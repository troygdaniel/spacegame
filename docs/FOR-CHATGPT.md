# Read this first (for ChatGPT, or any AI that reads this repository)

You are here to help the game's designer think, and to turn what they say into something the builders can use. You can read this repository and file issues. You cannot run the game or push code; the builders are other AI agents the designer directs. Keep answers short and say what is true before what could be.

Dated facts below are from 4 to 6 Dec 2026 (refreshed late on 6 Dec). `PROJECT_STATUS.md` is the long, exact record (check its date and `git log -1 -- PROJECT_STATUS.md`); if main has moved on, say so.

## 1. The game in five lines

1. A browser space game in plain JavaScript on Phaser 3. No build step, no image or sound files: every ship is drawn and every sound is made in code.
2. The **Campaign** is a Homeworld-style commander game with X-Wing-style scripted missions: Earth's big cruiser is home, and three named fighter pilots launch from it: **Hale, Noor and Pim**.
3. A battle now starts with the player flying **Hale**, just launched; `C` takes the next craft (Noor, Pim, the cruiser) and the others fly themselves on orders.
4. Three levels, nine missions, and a story that ends on a reveal: the alien home world is an outpost.
5. It is built **for fun**. There is no release date and no deadline; the designer plays every build and says what feels good.

## 2. What the flown fighter does today

**In the shipped game, for every player** (the Campaign, the fighter you fly; the cruiser where noted):

- **Start in Hale.** A battle begins with the player flying Hale, just launched; the cruiser is home. `C` takes the next craft.
- **Endless drift.** Let go of thrust and the ship glides almost for ever, like space. The passive drag is gone for every ship.
- **DOWN is the brake.** It fires jets against the drift, in any direction, to a full stop, and holds. It never backs up. A full-speed stop takes 0.75 s. A fighter taken just after launch stops by itself in about a second.
- **A and D slide** the ship sideways with no turn (60 percent of forward thrust).
- **Aim help.** The lead circle you aim by is bigger and lights from farther off; the player's bolts curve toward the selected target (a cone of about 35 degrees) and the target takes hits a little wider than its body.
- **Keys as keycaps** at the bottom right: Arrows, Space, Shift, Z, Enter, C. Health is read from bars (shield above hull), not from rings round ships.
- **Enemy fighters are tougher and nimbler** than before (1.25 times the hull, 1.2 times the turn); both are rows in the tuning panel.
- **Speed matching is off.** Easing the fighter to a targeted enemy's speed was built and then switched off everywhere: it confused the designer. The row stays.

**In the Flight Lab and preview lanes only, not in the shipped game** (a lane is a private build the designer tries before anything lands; do not assume a lane feature is in the game):

- **The Z volley.** In the lab, Z is a volley: tap Z for one fast homing pulse at the picked target; hold Z to lock several, release to fire a pulse at each. A **charge meter** (PULSES, one charge about every 4 s, full when the cruiser mends you) replaces the missile count; a big ship costs more and hits harder. No slow-motion. In the shipped game Z is still the missile.
- **Face target (off since 23 Dec 2026; Troy: "the hale ship steers itself remove that").** When switched on in the N panel, picking a hostile turns the nose once, smoothly, to point at it; any steering key cancels it. Off, the ship only turns when he turns it.
- **Pirates fly like the player.** Skiffs and cutters push along the nose, keep their speed, and brake by turning round and burning; the aliens keep their own flying. In the lane the aliens are easier to kill (0.75 times the hull) and there are more of them.
- **Braking and turn-and-burn take effort.** Brake strength is halved, bigger hulls brake weaker, a hard turn costs engine push, and the engine takes a moment to spool back up. It never runs out; it is only heavier.
- **Wingmen talk back.** Noor (calm, dry) and Pim (eager, cheeky) comment on the fight in text, Hale acknowledges; about 20 lines each, shown in the radio strip, no voice.
- **The weapon ladder:** five gun tiers (Bolt, Pulse, Lance, Plasma, Nova), each 1.6 times harder than the one before, unlocked by your own kills (5, 15, 30, 50), with a "next unlock" bar. Off everywhere by default, the lab included; one tuning row lets the designer try it.
- **Target bars** (the selected target's shield and hull under your own) are on in the lab only.
- **Supply ship** (call-in tender in levels 2 and 3) and **the new Long Haul** (`?longhaul=new`): built, off.

**The Flight Lab** (`?lab=1`) is an empty field with no goal where the designer feels changes fast: spawn up to 30 enemies, change any number, play. A lab page has the night's work switched on together ("the lab has it all"). Most new feel ideas start there.

## 3. Decisions already made (please do not re-suggest them)

- **The cruiser is home; the fighter is the player.** Battles start in Hale. The designer wants to be a fighter pilot, not to steer a carrier. Stay with the three pilots, Hale, Noor and Pim; no new fighters, no renaming.
- **No speed matching.** It was tried (5 Dec) and switched off (6 Dec): it confused the designer.
- **The Z key is one weapon system** in the lab: a volley fed by a charge meter, no slow-motion (the designer loved the lock-on volley and disliked the slow-motion).
- **Enemies should fly like the player, and be easier to kill so long as there are more of them.** Pirates first; the aliens keep their own flying.
- **Braking and turning take effort for every craft**, felt as heavier handling, not as a meter that runs out.
- **Drift stays endless and DOWN is the only brake.** No reverse after the stop: the ship turns instead.
- **Power management is gone** (23 Nov): weapons, shields and engines run balanced; no pips.
- **No pilot pop-ups.** Nothing interrupts to ask for orders; a mission is a sequence of questions the player answers by flying.
- **No ring round every ship.** Health is in the bars; a hit tints the ship.
- **New things start switched off** in the shipped game and live in the lab or a lane first, until the designer says yes.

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
| The Z volley, Face target | `src/camplockon.js` |
| Braking effort; pirates that fly like the player | `src/campeffort.js`, `src/campenemyfly.js` |
| Wingmen's lines | `src/campbarks.js`, `content/text/campbarks.md`, `docs/WINGMEN.md` |
| The HUD, bars and keycaps | `src/camppagehud.js`, `src/camptbars.js`, `src/data_controls.js` (the one table of keys) |
| Weapon ladder | `src/campladder.js` |
| The Flight Lab | `src/camplab.js` |
| Words and numbers as data | `content/` (markdown); sealed into `content.generated.js` |
| Tests | `tests/*.mjs`, one file per check |
| Rules and numbers in plain words | `docs/CAMPAIGN.md`, `docs/CAMPAIGN-TUNING.md` |

The **gate** runs the node tests, a hygiene scan and an economy check on every change before it reaches `main`. Anything red goes back to the builder. You do not need to run anything.

## 7. If the repository and the designer disagree

The designer is right about what they want; the code is right about what exists. If a file is stale or wrong, say so and open a `question` issue ("`X.md` says A; main shows B"). Longer guidance for helpers is in `docs/WORKING-WITH-AI.md`.
