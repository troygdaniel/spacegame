# Cinematic look, the fx part: blasts, shots, sparks, shields (27 Dec 2026)

Branch `cine-fx`, cut from the tag `cinema-base`. The switch is the feature `cinefx` ("Cinematic blasts and shots" on the N panel, `?cinefx=0`), a row under the master `cinema`.
The rules are `src/cinefx.js` (pure), the picture is `src/cinefxdraw.js` (one piece of the feel hook). Looks only: nothing writes to the sim; the shake and the hit-pause are the game's.

## For the merge

### The lights list (what the backdrop and the finishing pass read)

Every blast, muzzle flash, hit and spark pickup writes one light. Until the shared hook is wired they sit in one global:

```
CINEFX_LIGHTS.list   a fixed ring of 24 records (CINEFX.caps.lights), made once, the oldest used again:
    { on, x, y,          world px
      r, g, b,           0..255
      k,                 its strength when lit (a fighter's blast about 1, the mothership's 2, a muzzle flash 0.3)
      a,                 its strength NOW (k faded by age; 0 when over). Brought up to date once a frame.
      rad,               its reach, world px
      t0, life }         the effects' clock (ms; the battle's, a pause holds it) when lit, and its life in ms
CINEFX_LIGHTS.n      how many are lit now
CINEFX_LIGHTS.now    the effects' clock of the last frame
```

Reading it needs no clock: `for (const L of CINEFX_LIGHTS.list) if (L.on) light(L.x, L.y, [L.r, L.g, L.b], L.a, L.rad)`.

To be handed each light as it is lit instead, set ONE line anywhere after `src/cinefx.js` has loaded:

```
CINEFX.sink = (x, y, rgb, strength, lifeMs, radius) => theSharedRegister(x, y, rgb, strength, lifeMs);
```

### The palette and the sun

`cineFxPal(name)` answers `CINE_PALETTE[name]` when a global table `CINE_PALETTE` has that name (an `[r, g, b]`), else this file's own (the sampler's, `CINEFX.pal`).
`cineFxSun()` answers `CINE_LIGHT.sun` (an `[x, y]` or an `{ x, y }`, toward the light: the name the ships helper assumed) or a global `CINE_SUN` when there is one, else the sampler's `[-0.75, -0.66]` (upper left).
If the shared names differ, change those two small functions; nothing else reads a colour or the sun. The names used: flash, fireHot, fireRed, amber, teal, smoke, ember, emberPale, flare,
flareWarm, ring, ringWide, ghost0..3, gold, goldSoft, goldTrail, pale, sparkCore, shield, shieldGlass, shieldRim, hitFoe, hitOwn, turret, white.

### Load order

`src/cinefx.js` then `src/cinefxdraw.js` stand just before the quiet screen's two files, which must stay the last scripts of `index.html` (`tests/campquiet.mjs` pins that).
The picture file's feel piece (`campJuicePart`) must run after the pieces that ask its hooks while they paint (punch, bubble, sparks, blast, onefight, muzzle, mytracer), because it hides at the end
of its frame what no hook asked for. If one of those is ever registered after it, it steps behind that one between two frames (`cineFxAfter`), so the order of the tags is not fragile.

### Depths

The lights are Images at depth 7.63 (ADD; just over the feel pieces' shared Graphics at 7.6), the smoke at 6.95 (plain blend), both on the main camera. A bloom or a grade over the whole
picture sees them like any other object of the scene.

### Shared files touched (each a line or two, each behind `cineFxOn(s)`)

| File | What |
|---|---|
| `index.html` | the feature's tag (features block) and the two tags at the end |
| `src/campaignscene.js` | one line in the shot loop: `cineFxBullet(this, im, b, kb)` after the scene's own picture is set |
| `src/camppunchdraw.js` | `const cine` in the frame; his gun's tongue, the shots' tails, the hostiles' muzzle discs and the kill's blast discs and rings are left out while on |
| `src/campblastdraw.js` | `cineFxBlastAt` as the first line of `campBlastAt` (a staged kill goes up); the thin ring is left out while on |
| `src/campjuicemuzzle.js`, `src/campjuicetracer.js` | one line each: his muzzle star and his tracer are left out while on |
| `src/campsparksdraw.js` | each spark through `cineFxSpark`, his hull's glow through `cineFxSparksHull` |
| `src/campbubbledraw.js` | his shield's ring and hit arcs through `cineFxBubble` (the red "down" circle and the break's shards are the game's own) |
| `src/camponefightdraw.js` | the test page's kill pop through `cineFxPop` |
| `content.generated.js`, `content/text/feat-cinefx.md`, `src/feat_cinefx.js`, `tests/feat-cinefx.mjs` | the scaffold |

Left alone on purpose (they keep the shake, the nudge or a reading the player uses): the look's own white frame, shards and ring of a kill that is not staged (`campMomentsKill`: it also nudges
the view), the big ship look's kill, the wreckage pieces and the spinning wreck of a pirate (`campjuicewreck.js`, `campwreckdraw.js`), the missile's thin smoke line (`campmtraildraw.js`),
the lesson's dotted line and pop words (`campsparkteachdraw.js`), the leader's and the bomber's marks, the hit bars.

## What is drawn

- Blasts: smoke (plain blend), a wide amber and a wider teal glow, six fireball puffs with a hot white core cooling to red, a short white flash, a lens flare streak with four ghosts toward
  the middle of the view, a thin shock ring, 38 embers. Sized by the dead ship's own length and its class (fighter 1, leader or ace 1.35, bomber 1.6, big ship 2.1 at least, mothership 3).
- Shots: one stretched sprite a shot (the scene's own pooled image, ADD): a glow in the firing side's own colour and a white core. The cruiser's turret shots are half again as big and bluer,
  a bomber's bomb is a short fat hot ball in an amber halo, the Z volley has a gold core and a gold halo, a lock-on bolt is a little bigger. A muzzle flash at every gun, one a ship a frame.
- Sparks: a soft gold halo, a bright core, a white diamond, a two-layer trail while pulled, a thin ring while held; a soft gold flash and one opening ring on his hull when taken.
- Shield: a faint glass sphere in the game's own shield colour, the sun's rim, the arc of what is left (only when it is not whole), a ripple that runs round from a hit, a shimmer on a mend
  and a gold one on the overcharge, a brush of light on the side of a near miss.
- Reduced motion: no white flash, no flare, no ring, no embers, no flicker; a blast is a glow that fades and its smoke.

## Performance

Two pools of plain Images made as first needed (lights at most 460, smoke 72), one 960 by 480 atlas, every effect a function of its age and its seed (the sampler's way): nothing is made per
frame. Frames that average over 24 ms halve the embers and drop the ghosts until they are back under 18 ms.

## What was measured (27 Dec 2026)

Headless Chrome (WebGL on the Mac's own GPU, 1280 by 720), Mission 1.1, a staged storm in ONE page with the switch flipped off, on, off, on (360 stepped frames each): 20 hostiles round
him, about 140 shots in flight, a raider killed every half second and a mothership every three quarters of a second (up to 7 blasts at once), sparks pouring in.
Time of one whole `game.step`:

| | median | 95th | mean |
|---|---|---|---|
| cinefx off | 10.9 ms, 10.9 ms | 13.9 ms, 13.5 ms | 11.1 ms, 11.2 ms |
| cinefx on | 10.7 ms, 10.8 ms | 13.4 ms, 13.4 ms | 10.9 ms, 11.0 ms |

No difference that can be measured (the Mac was heavily loaded by the other helpers, so read the pairs, not the sizes). At most 276 light sprites and 42 smoke sprites were drawn in a frame
(caps 460 and 72; nothing was ever dropped), the pools held 276 and 42 Images, the heap did not grow between the runs.

The bots (plain Node, no pictures) print byte for byte what the base prints: see the hand-in report.

## Pictures (this folder)

`before-*` is the same moment with `?cinema=0`, `after-*` with the look on. The one-fight page (`?lab=1&preview=1&onefight=1`): `1-shots` (his, the raiders', the cruiser's turrets, a bomber's bombs),
`2-hit` (a shot on his shield: the glass and the ripple), `3b-kill-fireball` and `3c-kill-ring` (his kill of a raider), `4b-sparks-pull` (a spark on its way to him), `5a-leader-bomber-flash` and `5b-leader-bomber`
(a leader and a bomber going up together). Mission 1.1: `m1-calm`, `m1-fight-shots`, `after-m1-kill`, `after-m1-mothership` (a mothership going up beside him, at the size cap), `after-storm`
(the measured storm: far more than a mission ever shows).

## Not seen, or weak

- Reduced motion was read in the code and tested in Node only (no picture of it).
- A kill the punch look stages still breaks apart its own way first (the spinning wreck, about a second), then goes up as the fireball; in a storm of kills faster than that look can stage
  (more than about six a second) the game drops the blast, with the look on or off.
- A kill that is not staged (a friend's, a big ship's) keeps the old look's white frame and shards under the fireball: they nudge the view, so they were left.
- The pale lines from pulled sparks to his fighter are the lesson's own (`src/campsparkteachdraw.js`); with a dozen sparks pulled at once they fan into a bright wedge. Left as the game has it.
- A missile's smoke is still the game's thin line with a hot point at the motor; a real ribbon was not built.
- The wreckage is the game's own pieces (`campjuicewreck.js`), not redrawn.
- The lights list is written but nothing reads it until the backdrop's hook is wired (`CINEFX.sink`).
