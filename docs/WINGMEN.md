# Wingmen who talk back (card `space-game-wingmen-talk-back`; Troy, 6 Dec 2026)

Noor and Pim comment on the fight as it happens, each in their own voice, and the ready room has a little banter before the launch. **Text only** (shown in the radio strip at the top centre, as the characters' exchanges are): nothing is recorded or spoken, and no voice service is called. **Off in the shipped game until Troy says yes**; on in the Flight Lab. It lives on the preview lane `7-GEN-wingmen`, not on main.

The scripted exchanges of `docs/characters.html` (src/campxchat.js) stay as they are: those are one-off moments a mission draws once. This is the second layer under them: short reactive lines, with variants, that follow real events.

## The three of them (character sheets)

**Noor** (green squad, today's Kara; voice Jessica). Calm, precise and dry. She wants a clean fight with no wasted shots; she understates danger until it is critical. She speaks in short flat sentences, numbers and deadpan, and never raises her voice or uses an exclamation mark.

**Pim** (yellow squad, today's Apollo; voice Liam, directed). The youngest: eager, cheeky and quick to be impressed, nervous when it gets hard. He wants to impress Hale and the Commander; under pressure he talks too much and his jokes crack into worry. Exclamation marks, questions, nicknames for everything.

**Hale** (red squad, today's Wedge; voice George). The flight lead: steady and brief. He only acknowledges: six short lines, no jokes. When the Commander flies Hale himself (the start of every battle) he is silent, as is whoever the Commander flies.

## What sets a line off (the triggers)

One line at a time, **at most one every 6 seconds** (Quiet in Settings doubles that; Off says nothing). A line shows for 2.5 s in the radio strip with the speaker's name. A line never repeats back to back (the variants rotate), the speaker is the one who has been quiet longest unless the moment is his own, and nobody speaks for the ship the Commander is flying.

| Moment | Who | Weight |
|---|---|---|
| `spot`: a wave comes out of the dark | Noor or Pim | normal |
| `troykill`: a kill by the fighter the Commander flies | the other two | low |
| `mykill`: a kill by a wingman's own fighter | that wingman | low |
| `multi`: two kills within 1.2 s (the Z volley) | Noor or Pim | normal |
| `hurt`: a wingman's fighter is hit in the hull | that wingman | normal |
| `cmdhurt`: the Commander's fighter is under half hull and hit | Noor or Pim | normal |
| `shield`: the cruiser's shields run low (the computer says so) | Noor or Pim | normal |
| `dry`: the flown fighter's pulse charge is empty | Noor or Pim | low |
| `help`: a wingman's hull is under 30 percent (a call for help) | that wingman | **first**; Hale answers (`helpreply`) |
| `recall`: the cruiser calls the wing home | Hale, Noor or Pim | normal |
| `take` / `give`: the Commander takes another stick / hands it back | Hale | low |
| `won` / `lost`: the mission ends | Noor, Pim (Hale on a win) | high |
| the ready room: four short exchanges before the launch (about the briefing, each other, the last mission) | Noor, Pim | once a visit |

Quiet: the first 8 s of a battle (the launch), and heavy fire (five hull hits on our ships within 3 s): only a call for help gets through those, and then only after the 6 s gap. A line that cannot start within 5 s of its moment (8 s for help) is dropped, not queued. Today's short spoken calls ("Splash one", "I'm hit") hold the radio much of a fight and win it: a wingman line waits for them.

## The switch and the options

- **Lab row Wingman chatter (lab)**: ON. **Row Wingman chatter**: OFF in the shipped game (the lab's own pairing, as the target bars have). The address `?wingtalk=1` (or `=0`) overrides both, so the ready room can be tried without a battle.
- **Options**: the existing Settings row *Chatter* (On, Quiet, Off) governs these lines too: Quiet is half as many, Off is none. No separate volume row: they make no sound.

## Sample lines (10 each; the full set is `content/text/campbarks.md`)

**Noor**

1. Contacts, bearing steady. Nothing we haven't already beaten. (a wave arrives)
2. Hostiles on the board. I'll count them so you needn't. (a wave arrives)
3. Clean. That's one fewer to worry about. (the Commander's kill)
4. One down. Please don't applaud. (her own kill)
5. Two with one volley. Efficient, Commander. (a multi-kill)
6. Hull took a hit. I've had worse commutes. (she is hit)
7. Shields are low. That's a reading, not an opinion. (cruiser shields)
8. Hull critical. Mildly urgent, if anyone is free. (a call for help)
9. Recall acknowledged. Heading home, in an orderly fashion. (recall)
10. Not how I'd have drawn it up. (the mission is lost)

**Pim**

1. Ooh, company! Can I have the big one? (a wave arrives)
2. Uh, Commander? We have visitors. Many visitors. (a wave arrives)
3. Show-off! Okay, okay, teach me that. (the Commander's kill)
4. Splash! I'm basically a legend now. (his own kill)
5. Two at once?! Okay, you're my hero. (a multi-kill)
6. I'm hit! I'm fine! I'm hit! (he is hit)
7. Commander, you're hit! Please don't die, I'm not ready. (the Commander is hit)
8. Pulse is empty! Yours, not mine. Mine's fine. Probably. (pulse dry)
9. Hale, I've got three on me. Please? (a call for help)
10. We did it! Was that okay? That was okay! (the mission is won)

**Hale** (all six): "Your wing, Commander. We'll cover you." / "Copy. Hale covering. Fly well." (a stick taken) / "Stick's back with us, Commander. Good flying." (handed back) / "Wing's coming home." (recall) / "Hold on. Hale's inbound." (answers a call for help) / "Good flying, Commander. Bring us home." (won).

**Ready room** (four exchanges, Noor and Pim): the snacks (Pim packed some; Noor: they are not on the manifest), the flight suit (Pim's is inside out: "a fashion choice"), "Last run was clean. Mostly." (after a win) and "I flew it great! Okay. I flew it." (after a loss).

## Where things are

- In a dogfight these lines give way to the quick calls of two to five words (`src/campfightradio.js`, card `orch-fight-radio`, switch `fightradio`); they are still heard at a fight's start and end. The quick calls are spoken too, once Troy has recorded them (`src/campfightvoice.js`, docs/VOICE.md).
- `src/campbarks.js` the pure engine (no Phaser; tests/campbarks.mjs runs it in Node): the switch, the moments, the budget, the picker.
- `src/campxchat.js` calls it from the exchanges' own once-a-frame and once-an-event doors (`chatxHear`, `chatxTick`) and shows a bark through the same radio strip.
- `content/text/campbarks.md` (and `src/contenttables.js`) the words; `src/voicepack.js` says they are shown only.
- `src/campxchatdata.js` the four ready-room rows (`wing: true`: they exist only while the switch is on).
- `src/campaign.js` the two switches (`wingtalk`, `labwings`), `src/camptune.js` their N rows.
- Not touched: any number of the fight, the enemies, the brake, the drift, the aim, the fighter modes. No voice service is called; recordings are a later card.
