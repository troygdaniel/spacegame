# 12 Dec 2026, afternoon: the third critic walk and three new touches

Card `space-game-critic3-12dec`. Branch `orch-h4-12dec`, off `night-all3-12dec` at 3809a2fe.
Walked in a muted headless Chrome at the player's default address, 1280 by 633, the clock stepped by hand. Nothing was heard.

## The commits

| commit | what the player notices | switch | how to undo |
|---|---|---|---|
| 7e78137d | The Tab map shows a small cross where each ship died, in its side's colour, fading over 45 s | `CAMP.flags.mapwrecks`, N panel View row, `?mapwrecks=0`, `?juice=0` | switch off, or `git revert 7e78137d` (revert 4bf2cdd9 first) |
| 4bf2cdd9 | Those crosses are stronger and a little bigger (they were hard to find at a glance) | the same | `git revert 4bf2cdd9` |
| c374e293 | Every fast small ship leaves a thin engine trail for 0.7 s: the wing blue, pirates pink; none at convoy cruise | `CAMP.flags.wingtrails`, N panel View row, `?wingtrails=0`, `?juice=0` | switch off, or `git revert c374e293` |
| 0aca03f8 | When a click order ends by itself a mint ring closes on the ship, a tick shows over it, one quiet note (level 0.02, not heard by anyone yet) | `CAMP.flags.orderdone`, N panel View row, `?orderdone=0`, `?juice=0` | switch off, or `git revert 0aca03f8` |

All three are picture (and one sound) only: nothing of the sim is written and no sim number moved.
Tests: `tests/campjuicemapwreck.mjs`, `tests/campjuicetrail.mjs`, `tests/campjuicedone.mjs`.

## What the walk found (pictures in the night folder's shots/12dec-critic3)

Asked to verify:
- Under Q 1 Hale settles beside the transport on her left, about 70 screen px from her and about 110 from Pim: it reads well and does not crowd the wingman. He takes about 45 s to settle, easing back at 48 against her 54 px/s (p9-01-q1-55s, p8-03, p8-04).
- Under Q 1 Hale never fires. Skiffs came within 137 to 243 px; his shield went to 0 and his hull from 216 to 199 in the first fight; the fleet won that fight in about 10 s and the whole mission (score 2050) with him idle (p12-05-fight-trails-0). Troy's call: balance.
- The label Cruiser over the bars: NOT seen. Flying Hale the bars say Hale; the walk never showed the cruiser's bars.

Left for Troy or another card:
- A click order's end leaves Hale coasting to a stop while the convoy flies on (p10-02-attack-3). The new ring and tick say it is over; whether he should fall back into his Q order is a flight rule, Troy's call.
- The top of the flight screen is crowded: the speaker's box, the toast, the CRUISER AUTO label and the floating key boxes overlap (p3-04-q1-order, p8-05-fight-0, p13-01-trails-1).
- Boosting down and right (mission 1.1's own route) the camera lead puts Hale near the top left, under the speaker's box (p12-02-boost).
- The cinematic's hint "Space pauses Enter skips" floats in mid space before its caption box is up, and small pirate pictures show through the box (p9-07-end-4, p9-07-end-4c).
- On landing the cruiser's picture is soft at the end of the camera push (p11-01-landing-4, p11-01-landing-6).
- The LAUNCH mark sits on the LUNA label in the 1.1 briefing (p2-02-brief-a).
- In 1.2 a transport is drawn over Hale for a moment at about 40 s (p11-06-m12-40s).

Not walked: the wall screen's Missions, Refit and Rank pages (another helper's), a click order on the cruiser, the bay hatches frame by frame.
