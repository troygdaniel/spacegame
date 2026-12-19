# Docking

## One button (Troy, 15 Dec 2026: "the docking/undocking seems clunky. too many buttons to push")

This is how it plays now (`CAMP.flags.dockone`; `?dockone=0` is the menu described further down).

| When | Press | What happens |
|---|---|---|
| in flight, any distance | `0` (or the right click on the cruiser, or the Q list's Dock) | the autopilot flies Hale home and lands him |
| on the way in | a new flight key, or `0` again | the stick is his; a key still held from before does not count |
| aboard | nothing | the crew lowers, fuels, arms, mends and raises him, if he needs it (under 5 s) |
| aboard, any moment | `0` or `Up` | he launches by the shortest way, the stick his |

**By his own key (Troy, 18 Dec 2026; `src/campkeylaunch.js`, `?keylaunch=0` off).** A mission's launch waits in the bay through deck control's flight status check for `Up` (`UP ARROW  undock`). In flight within 700 px of the cruiser, with no seen hostile within 900 px of Hale, the prompt `DOWN ARROW  dock` stands and `Down` is the same press as `0`. In a fight beside her `Down` stays the brake; `0` docks him there as ever.

Rearming pays its ore by itself, as far as the ore goes. A second `0` within 0.6 s and an `Enter` within 1.5 s of `0` do nothing, so the old habit (`0` then `Enter`) is harmless.

## The Campaign: Hale on the cruiser (Troy's design, 14 Dec 2026; every way in and out since 15 Dec 2026)

On a lab or lane page, with the switch `CAMP.flags.dock0` on (`?dock0=0` in the address is the old way, to the number). The rules are `src/campdock0.js`, the picture `src/campdock0draw.js`, the tests `tests/campdock0.mjs`.

**In, always the same:** the autopilot flies Hale home with short gas jets, the view eases in, and he lands on the **flight deck** on top of the cruiser, drawn small. Any flight key on the way hands the stick back.

| He docks by | What starts it |
|---|---|
| `0`, then `Enter` | a request, inside 2600 px of the cruiser; Arjun clears him |
| the right click on the cruiser, Hale selected | at once, from any distance; Arjun clears him as it starts |
| the Q list's Dock | the same; Noor and Pim are called home to the bay too |

**On the flight deck** his shield fills fast, and nothing else does. `0`: Launch / Lower to hangar. **In the hangar** (down the lift): Refuel / Rearm and repair / Raise to flight deck.

**Out, always by the deck:** Launch on the deck; from the hangar, Raise and then Launch. An order of the Q list that sends the fleet out (Fly to the goal, With me, Defend the cruiser) does both by itself: the lift brings him up, he stands on the deck for `CAMPDOCK0.orderMs` (0.4 s) and lifts off, then flies as the order says. On the deck it lifts him off; half way down, the lift turns round; Dock again before he has left keeps him on the deck.

**Refuel and rearm are the hangar's alone, and nothing mends his hull on the deck.** The cruiser's slow mend of the fighter he flies within 700 px of her (`CAMP.cockpit.mend`; Troy, 27 Nov 2026) still runs in flight, but no longer loads the missile rack when he is whole; `CAMPDOCK0.mendBeside: 0` turns it off in flight too. He comes up from the hangar whole; Rearm and repair loads the rack for its ore. The repair field, a tech the player buys, still mends him in flight beside the cruiser, not on the deck. His pulses still trickle back as he flies.

**What did not change:** Noor, Pim and the cruiser. Under the Q list's Dock the pilots go to the bay, the cruiser's shield and hull refill once Hale is on the deck, and a spot picked on the map is flown in a burn; after the right click or `0` the cruiser refills with him in the hangar, not on the deck. The pilots come out of the bay when he launches or at once with a Q order.

**Nothing waits on a dock.** No mission of the Campaign has Hale's docking as a step or a win condition (the sale of ore in the old mission 1.2 is the CRUISER's dock at an outpost, `src/campoutpost.js`). On the deck and on the lift he can be hit, and lost, as in flight; a film of the story that takes the stick ends the dock and gives him back in flight.

# How Elite Dangerous does it, and a simple 2D version (Long Haul)

Research by TaskMaster-1, 2026-11-12. The Elite facts come from community guides, not Frontier, so the numbers are approximate. Sources: [roguey.co.uk docking guide](https://roguey.co.uk/elite-dangerous/help/docking), [Elite Dangerous wiki on docking and access corridors](https://elite-dangerous.fandom.com/wiki/Access_Corridor), [gamepressure manual docking guide](https://www.gamepressure.com/elitedangerous/manual-docking/zc7399), and [BBC Elite on the original docking computer](https://www.bbcelite.com/deep_dives/the_docking_computer.html).

## How it works in Elite Dangerous

1. **Get close.** Request permission from inside about 7 to 7.5 km; farther out it is refused. If the station says it is busy, ask again.
2. **Permission.** The station replies with a landing pad number and a timer of about 10 minutes. Skipping the request earns a warning and a fine.
3. **The door.** Stations have a slot or door, usually facing the planet, and some mark its direction with an arrow. You line the nose up with it and fly in under about 100 m/s. Never boost indoors.
4. **The pad.** Inside you look for your numbered pad, slow right down, and the radar switches to a small map of you against the pad.
5. **Touchdown.** Gear down, centre over the pad, align with it, descend gently. A good landing says "Docking successful". The guides give no numeric landing speed, only the 100 m/s near the door.
6. **Docking computer** (a module you buy): after permission it flies steps 3 to 5 for you. The original Elite had one too, and it could fly you into the station if you started it from the wrong side.

## Proposal for Long Haul (9 lines)

Today: press L within 320 px at under 150 px/s and you are inside. Proposed:

1. L inside 900 px is "Request docking": the station answers with a pad (1 to 3) and a 60 s timer, stops its spin, and lights a cyan funnel in front of the amber bay notch on its east side.
2. L inside 320 px without a request: "Docking denied, request first" (Elite warns and fines).
3. Inside the funnel the speed limit is 120 px/s; above it the SPD readout goes red and the prompt says "Slow down" (Elite: about 100 m/s).
4. Alignment: nose within 20 degrees of the bay axis and within 40 px of its centre line, else "Line up with the bay".
5. Touchdown: reach the pad (within 24 px) under 60 px/s and it docks and fades to the Station scene exactly as today.
6. Hitting the station ring costs 10 hull and bounces you off (my addition; the guides do not say what a collision costs).
7. Timer runs out: permission lapses, request again (Elite: about 10 minutes, shortened for play).
8. Optional shop item, "Docking computer", 150 cr: after the request, L again flies the last 400 px for you.
9. Planet landing stays one key (L under 170 px/s): no request, no funnel, so the Surface trip stays short.

Cost, my estimate: steps 1 to 5 are about 60 lines in space.js; step 8 is a few more. Keep it to the evening: do 1, 2, 5 first (request, then dock), and add 3, 4, 6 if there is time.
