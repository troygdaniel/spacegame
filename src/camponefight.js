// ---------- Campaign: THE ONE-FIGHT FEEL TEST (card space-game-one-fight-feel-test; Troy, 24 Dec 2026: the dogfight itself is not fun enough: not enough feedback, too much noise from many ships, and he cannot tell what he did himself) ----------
// A bare fight in the Flight Lab to tune the ten-second loop on (aim, hit, see it land, get rewarded), before the wingmen and the cruiser are layered back in. Reached by ?lab=1&onefight=1 (a lane link adds &preview=1).
// It flies the game's own fighter (the one the lab takes: Hale's, src/campcockpit.js) against the game's own raiders, with the game's own keys. THE RULES HALF (pure, no Phaser); the picture and the keys are src/camponefightdraw.js.
// NOTHING HERE ACTS OUTSIDE THE TEST: every function asks for C.onefight first, and C.onefight is made only by campOneFightNew in a lab battle whose address says onefight (or a test that sets CAMPOF.force). So with the
// address without it, every battle, bot and suite is as it was, whatever the switches below say.
//   THREE SWITCHES (CAMP.flags, the N panel's group "One fight test", and the keys Y I O of the scene half):
//     bare (both off)   Hale alone against CAMPOF.n raiders; when they are dead, CAMPOF.n more after CAMPOF.beat ms; never more than CAMPOF.cap hostile fighters alive. The cruiser is parked CAMPOF.far px away and no raider goes for it.
//     ofwing            Noor and Pim fly with him (the wing's own AI, guarding his fighter). With ofyours on they do NOT deliver the killing blow to the ship he is aiming at or last hit: it is left at CAMPOF.wing.floor of its hull, and a line says so.
//     ofcruiser         his cruiser is beside the fight as home base: her turrets reach only CAMPOF.home.reachK of their range (campReach asks campOneFightReach), so near her is a safe zone.
//   THE FEEDBACK SWITCHES (each its own flag, so he can A/B them): ofgun (each of his hits takes at least 1 part in CAMPOF.gun.hits of a raider's hull: the loop is seconds, not half a minute), ofhit (a hit shoves the raider and holds its gun a moment; the flash and the pitch are the scene half's), ofdamage (smoke and fire: scene half),
//     ofkill (freeze, pop, kick: scene half), ofrun (a raider under CAMPOF.run.below of its hull breaks off and runs for CAMPOF.run.ms, once), oftell (a raider's gun waits CAMPOF.tell.ms after its nose comes onto him, so the
//     glint of src/campjuicetell.js is always seen before the shot), ofcam (the tighter view: scene half).
//   campOneFightAddr(search)        does the address ask for it (onefight, =1, on, true, yes; with the lab's own ?lab)
//   campOneFightNew(C)              called by campNew for a lab battle: makes C.onefight when the address asks
//   campOneFightTick(C, dt)         once a tick, before the ships fly: the switches are applied, the raiders come, the cap holds, the raiders pick a fighter, the tell's hold
//   campOneFightHurt(C, u, dmg, by) called by campHurt just before the hull takes the hit: the wingmen leave his kill, his own fighter is not lost, the hit's shove; returns the damage
//   campOneFightReach(C)            times the turrets' reach (1 outside the test or with the cruiser switch off)
//   campOneFightRun(C, u, dt)       called by campAlienAI first: true while this raider runs (it was flown here)
//   ROUND 2 (Troy flew it, 24 Dec 2026: bare is fun, help made it less so): ofcover (the wingmen fight only a raider that is on him, hit it lightly and it breaks away: they never kill), ofself (the cruiser's turrets answer only a raider that hit her, weakly),
//     the wave is CAMPOF.help.n and the cap CAMPOF.help.cap while the wingmen are on, ofzv (the Z volley's pulses refill from the first second: the store is kept in ore)
//   ROUND 3: ofdrones (off; key U): the raiders are DRONES of controllers (the game's gunship) that hold a stand-off range; a controller flies CAMPOF.drones.each drones from a stock of CAMPOF.drones.stock, a dead controller's drones go up, one with
//     nothing left comes in as a duel and runs off the field under 30 percent (beaten). campOneFightGroup, campOneFightCtlTick, campOneFightCtlFly
//   VANCE'S FIGHTER: ofvance (on; key B): on, his Z is the volley; off, the gun only (campZvOn asks campOneFightVance; the scene half swallows Z). ofzvkill (on): the volley refills CAMPOF.vance.perKill pulses for each GUN kill, not on the timer
//     and not from ore; off: round 2's timed refill with the store kept in ore
//   ENEMY HITS HURT: ofhurt (on): campOneFightHitMe scales a hostile shot on his fighter (4 hits the shield, 10 more the hull); shot down he is out 1.5 s (event ofout: the scene half's blast, kick and thump), then back whole
//   MEND AT THE CRUISER: ofmend (on): beside her (CAMPOF.mend.range) hull and shield come back in CAMPOF.mend.s seconds, the strip says MENDING; away from her the hull does not come back
//   A WINGMAN IN TROUBLE: ofmayday (on): campOneFightMayday marks a raider on Noor or Pim once a wave (u.ofTail; the scene half rings it), lines camp.of.mayday.* / thanks.* / hit.*
//   WAVES THAT BUILD: ofbuild (on): campOneFightWave makes each wave's raiders a little tougher and quicker to fire (CAMPOF.build), and from wave 2 one of them is the ACE (u.ofAce: tougher, faster, breaks across his line; the scene half rings it gold)
//   ONE MORE GO: ofscore (on): campOneFightPoints scores his kills with a streak; shot down ends the run (best kept by campOneFightBest in the browser), the field is cleared and wave 1 comes again
//   campOneFightStatus(C)           what the strip shows: { on, kills, mine, s, wave, alive, wing, cruiser, downs }
const CAMPOF = {
  force: null,                               // a test's way in: true makes every lab battle a one-fight test, false none, null asks the address
  memo: { s: null, v: false },
  kind: 'raider', n: 3, cap: 4,              // the raiders of a wave; the most hostile fighters alive at once
  help: { n: 5, cap: 6 },                    // MORE ENEMIES WHEN HE HAS HELP (round 2; Troy, 24 Dec 2026): with the wingmen on, the wave and the cap
  cover: { range: 650, cone: 0.5, stick: 1200, hitK: 0.5, keep: 0.1, off: 3500, sayGap: 6000 }, // THE WINGMEN COVER HIM (ofcover): a raider within this many px with its nose within this of him is ON HIM, and stays so this many ms; a wingman's hit takes this share of one of HIS hits (a sixteenth of the hull), never under this share of the hull; the raider it hit breaks away for this long; ms between two "tail's clear" lines
  self: { ms: 4000, dmgK: 0.25 },            // THE CRUISER ONLY DEFENDS ITSELF (ofself): her turrets pick only a raider that hit HER in the last this many ms, at this share of their damage
  drones: {                                  // THE TRIANGLE SHIPS ARE DRONES (round 3, ofdrones; Troy, 25 Dec 2026): a group is controllers that hang back and send the raiders out as drones
    kind: 'gunship', n: 2, helpN: 3,         // the controller is the game's gunship (the biggest of the hostile fighters); controllers in a group, and with the wingmen on
    each: 2, stock: 6, refill: 1500,         // drones one controller flies at once, the drones it carries in all, ms before a lost one is replaced
    dist: 1100, spread: 0.5,                 // px ahead of his nose a group comes in at, the angle between two controllers
    stand: 750, speed: 340, accel: 520, turn: 3, orbit: 0.45, flip: 2600, // THE STAND-OFF: px it holds from him, its speed (his is 480), thrust and turn; it slides round him this many rad ahead of where it is, the other way every this many ms
    near: 450, aim: 0.3,                     // it shoots back only when he is this near, with its nose within this of him
    ctlHits: 16,                             // with "Your gun bites" on, each of his hits takes at least one part in this many of a controller's hull
    die: 150,                                // ms between two of a dead controller's drones going up
    duel: { speed: 470, accel: 640, turn: 5.6, dmg: 8, shot: [380, 640], range: 520, aim: 0.4 }, // THE DUEL (no stock, no drones): it comes in itself, flying like a quick raider with a faster gun, on the hull it has left
    flee: 0.3, gone: 2600                    // under this share of its hull in a duel it turns and runs; this far from him it is off the field, and beaten
  },
  hurt: { shield: 1, hull: 4, out: 1500 },  // ENEMY HITS HURT (ofhurt; Troy, 25 Dec 2026: dodging must matter): a raider's or a controller's shot on the fighter he flies takes his full shield in this many hits and then his hull in this many more, whatever the shot's own damage; shot down, he is out for this many ms (still, no shot of his counts, nothing hits him), then back whole
  mend: { range: 350, s: 3.5 },              // MEND AT THE CRUISER (ofmend): within this many px of her (cruiser on) his hull and his shield come back, a whole one in this many seconds; anywhere else in the test his hull does not come back at all (the game's own slow mend within 700 px of her is held off); his shield refills by itself as it does in the game
  mayday: { perWave: 1, after: 5000, ms: 10000, hurt: 0.4, floor: 0.2, rest: 12000, names: { kara: 'noor', apollo: 'pim' } }, // A WINGMAN IN TROUBLE (ofmayday; wingmen on): this many times a wave, this many ms after the wave came in, a raider gets on Noor or Pim and is marked; he has this long to kill it or drive it off (it runs, hurt); if he does not the wingman loses this share of its hull (never under `floor`) and is out of the fighting for `rest` ms; the lines' names by pilot
  build: { hp: 0.08, shot: 0.06, most: 8,    // WAVES THAT BUILD (ofbuild): each wave after the first the raiders' hull is this share more and the wait between their shots this share less, for at most this many steps (wave 9 on: 64 percent more hull, about half the wait)
    ace: { from: 2, hp: 1.6, speed: 1.12, turn: 1.25, cone: 0.16, range: 650, ms: 450, gap: 1500, kick: 0.6 } }, // THE ACE: from this wave on one raider of the wave: this many times the wave's hull, speed and turn; when his nose is within `cone` rad of it inside `range` px it breaks hard across his line for `ms` ms (a sideways shove of `kick` of its top speed to start it), at most once every `gap` ms (the game's ace flying, src/aceflight.js, never flies against a ship flown by hand, so the dodge is the test's own)
  score: { kill: 100, ace: 200, ctl: 200, gap: 4000, most: 5, store: 'longhaul.onefight.best' }, // ONE MORE GO (ofscore): points for a kill of his, extra for the ace and for a controller; a kill within `gap` ms of his last is one more on the streak (the points are times it, up to `most`); the browser's key his best is kept under
  foe: { shot: 0.35, bullet: 1.3 },               // THE RAIDERS' GUN IN THE TEST (with ofhurt on; set by the human-like bot, tools/onefight-bot.mjs): the wait between a raider's shots is times `shot`, its bullet's speed times `bullet` (1 and 1: the game's raider)
  game: { force: null, hits: 12, minHits: 2, cap: 4, capWing: 6, near: 900, hurt: { shield: 0, hull: 12 }, foe: { shot: 0.35, bullet: 1.3 }, perKill: 2, answer: 6000, turretK: 0.75, gunK: 0.25, gunAll: false, his: 500, camK: 2.16, mayday: { first: 20000, every: 45000, near: 1200 }, bigKeep: ['gunship', 'tboat', 'lancer', 'patrol'], /* (THE TEST PAGE'S RULES IN EVERY MISSION, Troy, 26 Dec 2026: hits 12 with the tail rule is 4 up the tail, 12 from the side, 30 head-on; hurt: an enemy fighter's shot on him takes at least 1 part in `hull` of his hull, his own shield first (shield 0: the mission's own shield rule; a number: the shield is gone in that many hits, as on the test page). The test page's own 1 and 4 lost Mission 1.1 for the good bot 16 times in 16, so a mission keeps a twelfth; twice that from behind, 0.6 head-on. foe: the gun of an enemy fighter whose nose is on HIM, the test's (its gun on anybody else is the mission's own); gunK: THE CRUISER'S TURRETS ON AN ENEMY FIGHTER, the one real multiplier while the pull-out rule is on (it replaces turretK, it is not stacked on it; the test's stacked sixteenth lost the convoys her turrets guard); mayday: ms before the first wingman in trouble, between two, and how near him the wingman must be; bigKeep: the enemy kinds that keep their size when the fighters double) */ // (camK: the closer view while he flies: times the mission's start zoom; the test's 1.2 is 2.16 times the lab's start; (his: an enemy fighter within this many px of him is in HIS fight: the cruiser's turrets leave it to him unless it hit her or a hauler, a miner; answer: for how long the cruiser's turrets answer a fighter that hit her or a hauler, a miner; turretK: times their damage on it) // THE FOLD-IN, in every campaign mission while he flies a fighter (CAMP.flags.fightfeel): his hits to kill a raider (the other fighters in proportion, never under minHits);
    on: { ofgun: true, ofhit: true, ofdamage: true, ofkill: true, oftell: true, ofrun: true, ofcam: true, ofcover: true, ofself: true, ofhurt: true, ofzvkill: true, oftail: true, ofbig: true, ofends: true, offlame: true, ofpull: true, ofbigcar: true, ofmayday: true } }, // the most enemy fighters at once (capWing: with wingmen out; a waiting one comes in when he is within `near` px); an enemy hit takes at least 1 part in hurt.hull of his hull; pulses back a gun kill; `on`: which of the test's switches it carries. force: null = the switch, true or false = a test's word
  tail: { arc: 1.05, nose: 0.87, rearK: 3, noseK: 0.4, range: 600, // ON HIS TAIL (oftail; Troy, 25 Dec 2026: "the fighting is better.. but still not engaging"): WHERE A SHOT LANDS MATTERS. His shot into an enemy fighter's rear arc (within `arc` rad, 60 degrees, either side of dead astern) does rearK times, into its nose arc (within `nose` rad of dead ahead) noseK times (a glance), from the side as it was: 12 side hits, 4 tail hits, 30 head-on. range: how near he must be for the cue on a raider whose tail he is on
    hunt: { every: 5000, ms: 5000, back: 300, range: 1100, min: 160, past: 320 }, // ONE OF THEM GOES FOR HIS TAIL: every `every` ms the nearest raider inside `range` px (not one closer than `min`) flies for at most `ms` at a spot `back` px behind him, at speed, and from behind him runs in straight at him, shooting, never slowing: a hard brake sends it past his nose (inside `past` px and out of his rear arc its run is over)
    brk: { range: 520, after: 800, ms: 450, gap: 1600, kick: 0.5, turn: 1.2, ace: { after: 400, ms: 550, gap: 1000, kick: 0.8 } }, // THEY PROTECT THEIR TAILS: he has been in a raider's rear arc within `range` px for `after` ms (the time he has for his shots; the ace gives him half): it breaks for `ms` (a shove sideways of `kick` of its top speed, a hard turn of `turn` rad off its nose), and not again for `gap` ms; the ace breaks longer, harder and sooner
    him: { arc: 1.05, nose: 0.87, rearK: 2, noseK: 0.6, range: 560, on: 0.6, settle: 450, sayGap: 8000 }, // THE SAME AGAINST HIM: a raider's shot from his rear arc takes rearK times of his hull, head-on noseK times. A raider within `range` px, in his rear arc, its nose within `on` rad of him, for `settle` ms is ON HIS TAIL (the warning; a wingman calls it, once in sayGap ms). A brake makes it overshoot: the game's raider flies at speed and cannot stop (nothing was added for that)
    score: 150 },                              // a kill from its tail is worth this much more (times the streak)
  bigcar: { lens: 3.5, was: null },           // THE CRUISER BIGGER (ofbigcar; Troy, 26 Dec 2026, of a picture of the test: "the cruiser needs to be bigger"): her drawn length in lengths of his fighter (she was 1.84: 92 px to his 50; now 175 px). The game's own size setter does it (src/campsizes.js: the hit circle, the turret mounts, the bay's mouth and the dock point follow), so its cap of 200 px holds
  big: { k: 2, was: null },                  // THE RAIDERS ARE BIGGER IN THE TEST (ofbig; Troy, 26 Dec 2026: "if they are bigger, and improved.. so i can tell that im chasing the rear"): the enemies' size (the N panel's own number, src/campsizes.js: drawn length AND hit circle together) is k times what it was while a test battle is on; `was` holds the number to put back
  ends: { plume: [0.35, 0.9], wide: 0.17, flare: 1.7, band: 0.3, bandW: 0.21, nose: 0.2, noseW: 0.08 }, // NOSE AND TAIL ON THE SHIP ITSELF (ofends): shares of the hull's length: the exhaust plume from standing to top speed and its half width, how much it grows when he is on that tail, the dark tail band and its half width, the bright nose tip and its half width
  flame: { idle: 0.1, thrust: 0.6, boost: 1, wide: 0.11, core: 0.55, brake: 0.3, brakeAt: 0.22, ease: 9, art: 0.58 }, // HALE'S FLAME READS (offlame; Troy, 26 Dec 2026: "the white ship hale.. the flames arent obvious"): shares of his fighter's length: the plume with the engine idle, at full thrust and on the boost; its half width; the white core's share of it; the two retro jets at the nose on a brake and how far off the centre line they sit; how fast the plume follows the stick (per second); art: the share of his sprite's width that is hull (seen in Chrome, 26 Dec: the sprite is 163 px wide and the hull on it 95: the scene draws him nearly twice the table's 50 px, so the plume is measured from the sprite)
  // THE CRUISER PULLS OUT TO RECHARGE (ofpull; Troy, 26 Dec 2026: "the cruiser is too powerful. ruins the game. have it so it needs to get away quickly to recharge its shields, hull.. it never dies.. but needs to stay away")
  //   HER GUNS    gunK: her turret hits on a raider do this share of what they did (on top of ofself's share); they pick a raider that hit her in the last self.ms, or one he has hit in the last hisMs that is under `finish` of its hull (a finisher);
  //               a raider her turret hits breaks off for scare.ms, at most once every scare.gap ms
  //   SHE RUNS    her shield at or under `shield` of its cap AND her hull at or under `hull`: she calls it and flies off at `speed` px a second until she is `clear` px from him; nothing hurts her from the call on; `floor`: the hull share no hit takes her under (the backstop)
  //   AWAY        `away` ms from the call: no mending for him, her turrets silent, no raider goes for her. Then she flies back to `station` px from him with a full shield and `backHull` of her hull, and calls it
  //   THE THREAT  with the rule on, one raider in `third` of a wave goes for her (it was one in home.third) and EVERY raider hit on her takes hit.shield points of her shield (of its 150), or with the shield gone hit.hull of her hull: her own numbers, so the fight on her is the same whatever the game's guns are
  pull: { gunK: 0.25, finish: 0.6, hisMs: 6000, scare: { ms: 1500, gap: 6000 }, shield: 0.02, hull: 0.5, away: 30000, speed: 650, clear: 2400, floor: 0.3, backHull: 1, station: 300, third: 2, hit: { shield: 13, hull: 0.07 } },
  vance: { perKill: 2 },                     // VANCE'S FIGHTER (ofvance; Troy, 25 Dec 2026: the Z volley is the feature of the fighter Vance gives Hale in Mission 2; before it the fighter has the gun only): pulses back for each kill made with the GUN (ofzvkill); a kill by the volley gives none; nothing on the timer, nothing from ore
  zv: { ore: 50, hits: 3 },                           // THE Z VOLLEY FROM THE START (ofzv): the store is kept at this much ore at least, so the pulses' trickle (CAMP.cockpit.zvOre a pulse; the lab starts with 0 ore) never runs dry
  first: 1200, beat: 2500,                   // ms before the first wave (after he has the stick), and between the last kill of a wave and the next
  dist: 900, fan: 0.35,                      // px ahead of his nose a wave comes in at, and the angle between two of its ships
  far: 60000,                                // px: where the cruiser waits while her switch is off (nothing of the fight reaches her)
  home: { reachK: 0.5, behind: 300, ring: 900, stray: 1200, third: 3, hitK: 0.5, floor: 0.25 }, // (round 2b; Troy: "the cruiser is far away") she is put 300 px behind him, on screen; with her on a wave comes in on a ring this far from HER, on his side of her, or on the far side of her from his nose once he is more than `stray` px from her; one raider in `third` of a wave goes for HER (ofraid), its shot at this share on her hull, which is never taken under `floor` of itself (the test never ends by her loss); her turrets reach reachK of their range (500 px: 250 here)
  wing: { floor: 0.2, keep: 0.35, sayGap: 6000, beside: 90 }, // THE WINGMEN: the share of its hull a raider he owns is left at; the share of his own hull a wingman never goes under while the cruiser is away (there is nowhere to be mended); ms between two "he's yours" lines; px beside him they appear
  gun: { hits: 12 },                          // HIS GUN BITES: each of his hits takes at least one part in this many of a raider's hull (the game's own gun with the aim help takes 0.71 of 37.5: 53 hits, 15 to 35 s a raider for a pilot who never misses)
  hit: { push: 45, stun: 140, every: 600 },  // HIS HIT: px/s the raider is shoved along the shot, ms its gun is held, and at most one hold in this many ms (so steady fire does not silence it)
  run: { below: 0.3, ms: 4000, sayGap: 8000 }, // THE RUN: under this share of its hull a raider breaks off, once, for this long, then comes back; ms between two "he's running" lines
  tell: { ms: 300 },                         // THE TELL: ms the gun waits after the nose comes onto him
  cam: { zoom: 1.2, mode: 0, lead: 150, rate: 5, peek: false } // (THE CAMERA row, ofcammode: 0 centred, as the game is since 20 Dec (CAMPFEEL.center: his fighter in the middle, the follow locked); 1 soft, the follow of before that (CAMPFEEL.center is put off while the row says so: it lags at speed and leads a boost); 2 lead, locked on a point `lead` px ahead of his nose, which follows the nose at `rate` a second. peek: false: in the test a target that is picked off the screen is NOT peeked at (src/campselzoom.js): the game's auto target picks each raider of a new wave while it is still off the screen, and the peek took the view off his fighter for about 2.3 s each time (true: the game's way, to compare)
  // THE TIGHT VIEW (the flight starts at 0.8): read by the scene half
};
function campOneFightAddr(search) {
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CAMPOF.memo;
    if (own && M.s === s) return M.v; // (the page's own address is read again only when it changed)
    const v = s.replace(/^[?#]/, '').split('&').some(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(), val = eq < 0 ? '' : decodeURIComponent(p.slice(eq + 1)).trim().toLowerCase(); return k === 'onefight' && ['', '1', 'on', 'true', 'yes'].indexOf(val) >= 0; });
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return false; }
}
const campOneFightFlag = (id, C) => (C && C.onefight && C.onefight.game ? CAMPOF.game.on[id] === true && campOneFightGameOn() : typeof campFlag === 'function' && campFlag(id)); // in the test: the N panel's switch; in a campaign mission (the fold-in below): the fold-in's fixed set
// THE FOLD-IN (Troy, 25 Dec 2026: "maybe fold these changes into the game"): ONE switch, CAMP.flags.fightfeel (the N panel's row; ?fightfeel=0 in the address turns it off, ?fightfeel=1 on), carries the test's keepers into every
// campaign mission WHILE HE FLIES A FIGHTER: his gun bites, the hit and kill feel, the tighter view with no peek, at most four enemy fighters at once, the wingmen with him cover him, the cruiser's turrets answer only what hits her,
// enemy hits matter, the volley refills from his gun kills. Not the test's drones, score, wingman in trouble or mend only at the cruiser. With the switch off no state is made (C.onefight stays unset) and every line of the game is as it was.
function campOneFightGameAddr() { try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : ''; return /[?&]fightfeel=(0|off|false|no)(?:&|#|$)/i.test(s) ? false : /[?&]fightfeel=(1|on|true|yes)(?:&|#|$)/i.test(s) ? true : null; } catch (e) { return null; } }
function campOneFightGameOn() { const G = CAMPOF.game; if (G.force !== null) return G.force === true; const a = campOneFightGameAddr(); return a === null ? typeof campFlag === 'function' && campFlag('fightfeel') : a; }
const campOneFightFighter = u => !!(u && u.team === 'alien' && u.def && !u.boat && !u.rival && (PIRATES[u.kind] || CAMP.pirate.kinds[u.kind]) && !campBig(u)); // an enemy FIGHTER: not a tower, the mothership, a gunship, a leader, a boat or a rival
const campOneFightHits = u => Math.max(CAMPOF.game.minHits, Math.round(CAMPOF.game.hits * ((u.def && u.def.hp) || PIRATES.raider.hp) / PIRATES.raider.hp)); // his hits to kill it: a raider's 8, the others in proportion to their hull (a skiff 6, a cutter 14), never under 2
const campOneFightSpHits = (C, u, n) => (typeof campSparksHits === 'function' ? campSparksHits(C, u, n) : n); // SPARKS (src/campsparks.js, CAMP.flags.sparks): an enemy fighter takes half the hits, the ace of the seven waves more; n itself with the switch off
const campOneFightSpMore = C => (typeof campSparksCapMore === 'function' ? campSparksCapMore(C) : 0); // and two more of them at once; 0 with the switch off
const campOneFightHis = (C, u) => { const me = campOneFightMe(C); return !!me && campOneFightFighter(u) && campDist(u, me) < CAMPOF.game.his; }; // an enemy fighter in HIS fight: near the fighter he flies (the cruiser's turrets leave it to him)
const campOneFightStory = u => !!(u.m1hold || u.m2hold || u.m3hold || u.duel || u.school || u.runner || u.slipin); // a ship the story or another rule flies: the fold-in leaves it alone
function campOneFightGameTick(C, dt) { // once a tick in a campaign mission
  const O = C.onefight, G = CAMPOF.game, me = campOneFightGameOn() ? campOneFightMe(C) : null, foes = campOneFightFoes(C).filter(campOneFightFighter);
  campOneFightGamePull(C, me && me.hp > 0 ? me : null, dt); // the cruiser pulls out to recharge (it runs on while he is out of his fighter, so she always comes back)
  if (!me || !(me.hp > 0)) { foes.forEach(u => { u.ofSeen = true; u.ofHold = null; if (u.ofGun) { u.def = u.ofGun; u.ofGun = null; } }); O.onTail = ''; if (O.tail) { const r = C.by[O.tail.foe]; if (r) r.ofTail = null; O.tail = null; } return; } // he is not flying (or the switch went off): nothing waits, nothing else is touched
  // AT MOST FOUR AT ONCE (six with wingmen out): a fighter that arrives over the cap waits where it arrived, and comes in when one of the others is dead. It is alive all the while: a wave is dead when its last waiting ship is dead
  const cap = (campOneFightMates(C, me).length ? G.capWing : G.cap) + campOneFightSpMore(C) + (typeof campSixCapStep === 'function' ? campSixCapStep(C) : 0); let live = 0; // (THE SIX, src/campsix.js: one more for each beat of the mission)
  foes.forEach(u => { if (u.ofHold && (campOneFightStory(u) || u.hp < u.maxHp || campDist(u, me) < G.near)) u.ofHold = null; if (u.ofSeen && !u.ofHold) live++; }); // (one he has flown out to, or that was hit, waits no longer)
  foes.forEach(u => { if (!u.ofSeen) { u.ofSeen = true; if (live >= cap && !campOneFightStory(u) && campDist(u, me) >= G.near) u.ofHold = { x: u.x, y: u.y }; else live++; } });
  foes.forEach(u => { if (u.ofHold && live < cap) { u.ofHold = null; live++; } });
  if (campOneFightFlag('ofzvkill', C) && typeof campZvOn === 'function' && campZvOn(C) && C.cockpit.lock) C.cockpit.lock.trickle = 0; // the volley refills from his gun kills: the timer never comes round
  const T = CAMPOF.tell, tell = campOneFightFlag('oftell', C), tail = campOneFightFlag('oftail', C), hurt = campOneFightFlag('ofhurt', C), away = campOneFightAway(C); let onTail = null;
  if (campOneFightFlag('ofmayday', C)) campOneFightMayday(C, me);
  foes.forEach(u => {
    if (u.ofHold) { u.ofOn = null; u.ofBehind = null; if (u.ofGun) { u.def = u.ofGun; u.ofGun = null; } return; }
    const fast = hurt && (u.ofOn != null || u.ofBehind != null) && !campOneFightStory(u) && (G.foe.shot !== 1 || G.foe.bullet !== 1); // ENEMY HITS HURT: a fighter whose nose is on HIM (or that sits behind him) shoots with the test's gun (quicker shots, faster bullets); its gun on anybody else (a convoy, the cruiser, the wing) is the mission's own, and so is its gun again when it turns away
    if (fast && !u.ofGun && u.def && Array.isArray(u.def.shot) && u.def.bullet > 0) { u.ofGun = u.def; u.def = Object.assign({}, u.def, { shot: [u.def.shot[0] * G.foe.shot, u.def.shot[1] * G.foe.shot], bullet: u.def.bullet * G.foe.bullet }); } else if (!fast && u.ofGun) { u.def = u.ofGun; u.ofGun = null; }
    if (away && C.carrier && u.hitBy === C.carrier.id) { u.hitBy = me.id; u.distractedUntil = C.t + 400; } // she is away recharging: a fighter that was on her turns on him
    if (tail && campOneFightTgt(C, u)) { const H = CAMPOF.tail.him, beh = campDist(u, me) < H.range && campOneFightArc(me, u, H.arc, H.nose) === 'rear' && Math.abs(campWrap(Math.atan2(me.y - u.y, me.x - u.x) - u.rot)) < H.on; // ON HIS TAIL: behind him, its nose on him
      if (!beh) u.ofBehind = null; else { if (u.ofBehind == null) u.ofBehind = C.t; if (C.t - u.ofBehind >= H.settle && !onTail) onTail = u; } } else if (u.ofBehind != null) u.ofBehind = null;
    if (campDist(u, me) < CAMPOF.cover.range && Math.abs(campWrap(Math.atan2(me.y - u.y, me.x - u.x) - u.rot)) < CAMPOF.cover.cone) u.ofOnHim = C.t + CAMPOF.cover.stick; // it is ON HIM (the wingmen's cover reads it)
    if (!tell || typeof u.nextShot !== 'number') { u.ofOn = null; return; }
    const dx = me.x - u.x, dy = me.y - u.y, on = Math.hypot(dx, dy) < u.def.range && Math.abs(campWrap(Math.atan2(dy, dx) - u.rot)) < (u.def.aim || 0.14);
    if (!on) u.ofOn = null; else if (u.ofOn == null) { u.ofOn = C.t; if (u.nextShot < C.t + T.ms) u.nextShot = C.t + T.ms; } // THE TELL
  });
  const was = O.onTail || ''; O.onTail = onTail ? onTail.id : ''; // ON YOUR TAIL: the warning (the scene draws it); a wingman out with him calls it
  if (O.onTail && O.onTail !== was && campOneFightFlag('ofcover', C) && campOneFightMates(C, me).length && C.t - (O.tailSaidAt == null ? -1e9 : O.tailSaidAt) >= CAMPOF.tail.him.sayGap) { O.tailSaidAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.ontail', id: O.onTail }); }
}
// THE CRUISER PULLS OUT TO RECHARGE, in a campaign mission (Troy, 26 Dec 2026). The same three states as the test's (here, away, back) and the same numbers (CAMPOF.pull: she calls it with her shield gone and her hull at half, 30 s away, back whole), with the mission's own rules round it:
//   the mission's own guns hurt her as ever until the call (torpedoes and big ships too); from the call on nothing does, and while the rule is live no hit takes her under pull.floor of her hull
//   it begins only while he flies a fighter, and never for a cruiser the story holds deathless or one docked at an outpost
//   THE SCRIPT WINS: away, she is moved by this rule alone (campCarrier and her autopilot rest); the moment anything else moves her (a story's burn or slip, a quick start, a dock) or the battle ends, the pull-out is over at once: she is where the script put her, as she was (not mended), and does not call it again for 30 s
//   back: with a trip of her own on (C.nav) she is given back to it, whole; with none she flies to where she was when she called it
function campOneFightGamePull(C, me, dt) {
  const O = C.onefight, P = CAMPOF.pull, c = C.carrier, S0 = O.pull;
  if (!c || !(c.hp > 0) || C.result || !campOneFightFlag('ofpull', C)) { O.pull = null; return; }
  const S = S0 || (O.pull = { st: 'here', until: -1, n: 0, max: Math.max(c.maxHp || 0, c.hp), game: true }), smax = typeof campShieldMax === 'function' ? campShieldMax(C) : 0;
  const go = (a, dist) => { c.x += Math.cos(a) * dist; c.y += Math.sin(a) * dist; c.rot = a; c.vx = 0; c.vy = 0; if (typeof campTurretPlace === 'function' && C.turrets) campTurretPlace(C); };
  const end = whole => { S.st = 'here'; c.vx = 0; c.vy = 0; if (whole) { C.shield = smax; c.hp = Math.max(c.hp, S.max * P.backHull); C.events.push({ type: 'ofsay', key: 'camp.of.pullback' }); } else S.noUntil = C.t + P.away; }; // (whole: her 30 s are done. Not whole: a script took her back early: she is as she was, and does not call it again for 30 s)
  if (S.st === 'here') {
    S.live = !!me && !c.deathless && !C.docked; if (!S.live) return;
    if (C.shield <= smax * P.shield && c.hp <= S.max * P.hull && !(S.noUntil > C.t)) { S.st = 'away'; S.until = C.t + P.away; S.n++; S.home = { x: c.x, y: c.y }; S.a = campDist(c, me) > 1 ? Math.atan2(c.y - me.y, c.x - me.x) : me.rot + Math.PI; S.px = c.x; S.py = c.y; C.events.push({ type: 'ofsay', key: 'camp.of.pullout' }); }
    return; }
  if (Math.abs(c.x - S.px) > 0.5 || Math.abs(c.y - S.py) > 0.5 || C.docked) return end(false); // THE SCRIPT WINS: something else moved her
  if (S.st === 'away') { if (campDist(c, S.home) < P.clear) go(S.a, P.speed * dt); if (C.t >= S.until) S.st = 'back'; }
  else if (C.nav && C.nav.on) return end(true); // she has a trip of her own: she takes it up again, whole
  else { const d = campDist(c, S.home); if (d > 1) go(Math.atan2(S.home.y - c.y, S.home.x - c.x), Math.min(P.speed * dt, d)); if (campDist(c, S.home) <= 1) return end(true); }
  S.px = c.x; S.py = c.y;
}
const campOneFightGameHeld = C => !!(C && C.onefight && C.onefight.game && campOneFightAway(C)); // asked by campCarrier: away recharging in a mission, she is flown by the pull-out alone
function campOneFightGameAI(C, u, dt) { // called by campAI for a hostile in a campaign mission: true when it was flown here
  const O = C && C.onefight; if (!O || !O.game || !campOneFightFighter(u) || campOneFightStory(u)) return false;
  if (u.ofHold) { u.vx = 0; u.vy = 0; u.x = u.ofHold.x; u.y = u.ofHold.y; if (typeof u.nextShot === 'number' && u.nextShot < C.t + 600) u.nextShot = C.t + 600; return true; } // waiting off the field: still, its gun silent
  const me = campOneFightGameOn() ? campOneFightMe(C) : null; if (!me) return false;
  if (u.sxBomb && typeof campSixBombAI === 'function' && campSixBombAI(C, u, dt)) return true; // THE SIX (src/campsix.js): a bomber flies for the cruiser or the ship the mission guards, never for him
  const away = () => { const a = Math.atan2(u.y - me.y, u.x - me.x); campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); return true; };
  if (u.ofOff && C.t < u.ofOff.until) return away(); // chased off his tail by a wingman
  if (campOneFightTailAI(C, u, me, dt)) return true; // ON HIS TAIL: it breaks to shake him, or it is the one that goes for his tail
  if (!campOneFightFlag('ofrun', C)) return false;
  if (!u.ofRun) { if (!(u.hp < (u.maxHp || u.hp) * CAMPOF.run.below)) return false; u.ofRun = { until: C.t + CAMPOF.run.ms }; }
  return C.t < u.ofRun.until ? away() : false; // badly hurt: it breaks off once, then comes back
}
function campOneFightGameHitMe(C, u, dmg, byId) { // a hostile shot on the fighter he flies: it takes at least one part in `hull` of his hull (his shield takes its share first, by the game's own rule; he can be lost, as the campaign has it)
  const sh = byId && C.by ? C.by[byId] : null; if (!sh || sh.team !== 'alien' || !campOneFightFlag('ofhurt', C)) return dmg;
  const H = CAMPOF.game.hurt, O = C.onefight, on = typeof campFShieldOn === 'function' && campFShieldOn(C, u), mx = on ? campFShieldMax(C, u) : 0, has = on ? (u.fsh === undefined ? mx : u.fsh) : 0;
  let k = 1; if (campOneFightFlag('oftail', C)) { const T = CAMPOF.tail.him, a = campOneFightArc(u, sh, T.arc, T.nose); k = a === 'rear' ? T.rearK : a === 'nose' ? T.noseK : 1; O.hitArc = a; } // from behind it hurts more, head-on less
  return has > 0.001 && H.shield > 0 ? Math.min(has, Math.max(dmg, mx / H.shield) * k) : Math.max(dmg, (u.maxHp || u.hp) / H.hull) * k; // the test's numbers: his shield is gone in `shield` hits (a shot on the last of it takes only the shield), then his hull in `hull` more; never less than the mission's own shot
}
function campOneFightGameHurt(C, u, dmg, byId) {
  const O = C.onefight, S = C.cockpit, sh = byId && C.by ? C.by[byId] : null, K = CAMPOF;
  if (sh && sh.team === 'alien' && u.team !== 'alien' && !(u.team === 'earth' && u.kind === 'fighter')) sh.ofCarAt = C.t; // it hit the cruiser, or a ship she protects (a hauler, a miner, the supply ship): she may answer it
  if (u === C.carrier && O.pull && dmg > 0) { if (O.pull.st !== 'here') return 0; if (O.pull.live) return Math.max(0, Math.min(dmg, u.hp - O.pull.max * K.pull.floor)); } // SHE PULLS OUT TO RECHARGE: from her call on nothing hurts her; while the rule is live no hit takes her under the floor (she runs at half)
  if (!(dmg > 0) || !S || u.team !== 'alien' || !campOneFightGameOn()) return dmg;
  const small = campOneFightFighter(u);
  if (S && byId === S.id) u.ofHisAt = C.t;
  if (sh && sh === C.carrier && small && campOneFightFlag('ofpull', C) && (K.game.gunAll || campOneFightHis(C, u))) { const P = K.pull; if (!campOneFightStory(u) && !(C.t - (u.ofScareAt == null ? -1e9 : u.ofScareAt) < P.scare.gap)) { u.ofScareAt = C.t; u.ofOff = { until: C.t + P.scare.ms }; u.ofOnHim = 0; } return dmg * K.game.gunK; } // HER GUNS BARELY HURT A FIGHTER while he flies: game.gunK of their damage (one multiplier, nothing stacked on it), and the fighter breaks off a moment
  if (sh && sh === C.carrier && campOneFightHis(C, u) && campOneFightFlag('ofself', C)) return dmg * K.game.turretK; // her turrets, answering a fighter of his fight: weaker
  if (sh && sh.team === 'earth' && sh.kind === 'fighter' && byId !== S.id && small && sh.ofCov != null && C.t - sh.ofCov < 500 && campOneFightFlag('ofcover', C)) { // A WINGMAN FLYING WITH HIM: the hit is small, never kills, and the fighter breaks away
    const V = K.cover, keep = Math.max(1, (u.maxHp || u.hp) * V.keep), cut = u.hp <= keep ? 0 : Math.min(dmg, (u.maxHp || u.hp) / campOneFightSpHits(C, u, campOneFightHits(u)) * V.hitK, u.hp - keep);
    if (campOneFightOnHim(C, u)) { u.ofOff = { until: C.t + V.off }; u.ofOnHim = 0; }
    return cut;
  }
  if (byId !== S.id) return dmg;
  const pulse = !!(O.shot && O.shot.from === S.id && O.shot.pulse); O.shot = null; O.last = u.id;
  if (small && campOneFightFlag('ofhit', C) && sh && !(C.t - (u.ofStunAt == null ? -1e9 : u.ofStunAt) < K.hit.every)) {
    const dx = u.x - sh.x, dy = u.y - sh.y, d = Math.hypot(dx, dy) || 1; u.vx = (u.vx || 0) + dx / d * K.hit.push; u.vy = (u.vy || 0) + dy / d * K.hit.push;
    u.ofStunAt = C.t; if (typeof u.nextShot === 'number' && u.nextShot < C.t + K.hit.stun) u.nextShot = C.t + K.hit.stun;
  }
  if (pulse) return dmg;
  const easy = small && typeof m11easyHit === 'function' && campOneFightFlag('ofgun', C) ? m11easyHit(C, u) : null; // MISSION 1.1, EASY KILLS (src/m11easy.js, CAMP.flags.m11easy): there every enemy fighter dies to the same few hits, whatever its hull; null everywhere else
  let out = easy ? Math.max(dmg, easy.side) : small && campOneFightFlag('ofgun', C) ? Math.max(dmg, (u.maxHp || u.hp) / campOneFightSpHits(C, u, campOneFightHits(u))) : dmg;
  let arc = 'side'; if (small && sh && campOneFightFlag('oftail', C)) { arc = campOneFightArc(u, sh, K.tail.arc, K.tail.nose); if (easy) out = Math.max(dmg, arc === 'rear' ? easy.rear : arc === 'nose' ? easy.nose : easy.side); else out *= arc === 'rear' ? K.tail.rearK * (typeof campSixRearK === 'function' ? campSixRearK(u) : 1) : arc === 'nose' ? K.tail.noseK : 1; if (arc !== 'side') C.events.push({ type: 'oftail', arc, id: u.id, x: u.x, y: u.y }); } // ON HIS TAIL: where the shot landed (enemy fighters only)
  O.arc = arc; if (out < u.hp && u.hp - out < 0.001) out = u.hp; // (the last hit takes the last sliver)
  if (out >= u.hp && small && campOneFightFlag('ofzvkill', C) && typeof campZvOn === 'function' && campZvOn(C) && typeof campLockState === 'function') { const L = campLockState(C), cap = campLockNum('zvCap', 24); L.ch = Math.min(cap, L.ch + K.game.perKill); L.noOre = false; C.events.push({ type: 'ofpulses', n: K.game.perKill, id: u.id }); } // A GUN KILL: pulses back
  return out;
}
const campOneFightTgt = (C, u) => !!u && (C.onefight && C.onefight.game ? campOneFightFighter(u) && !campOneFightStory(u) && !u.ofHold : !!u.of); // a ship the tail rule, the marks and the hunter reach: in the test its own raiders; in a campaign mission every enemy FIGHTER the story is not flying (big ships untouched)
function campOneFightArc(of, from, arc, nose) { // PURE: where `from` stands round the ship `of`: 'rear' (within `arc` rad of dead astern), 'nose' (within `nose` rad of dead ahead) or 'side'
  const a = Math.abs(campWrap(Math.atan2(from.y - of.y, from.x - of.x) - (of.rot || 0)));
  return a > Math.PI - arc ? 'rear' : a < nose ? 'nose' : 'side';
}
function campOneFightOnTails(C, me) { // the raiders whose tail he is on now: he is in its rear arc and within the cue's range (the scene marks them; the bot reads it)
  const O = C && C.onefight, T = CAMPOF.tail; if (!O || !me || !campOneFightFlag('oftail', C)) return [];
  return C.ships.filter(u => u.team === 'alien' && u.hp > 0 && (campOneFightTgt(C, u) || u.ofCtl) && u.ofDieAt == null && campDist(u, me) < T.range && campOneFightArc(u, me, T.arc, T.nose) === 'rear');
}
function campOneFightBest(v) { // his best score, kept in the browser between loads (the N panel's own way, src/camptune.js: never for a browser a program drives); with a number: it is written
  try {
    if ((typeof campTuneBlocked === 'function' && campTuneBlocked()) || typeof localStorage === 'undefined') return 0;
    if (v === undefined) { const n = +localStorage.getItem(CAMPOF.score.store); return n > 0 && isFinite(n) ? Math.floor(n) : 0; }
    localStorage.setItem(CAMPOF.score.store, String(Math.floor(v))); return v;
  } catch (e) { return 0; }
}
function campOneFightPoints(C, u, tail) { // a kill of his (the gun or the volley): the run's score and streak
  const O = C.onefight, K = CAMPOF.score, R = O.run; if (!campOneFightFlag('ofscore')) return 0;
  const was = R.streak; R.streak = C.t - R.lastAt <= K.gap ? Math.min(K.most, R.streak + 1) : 1; R.lastAt = C.t; R.kills++;
  const pts = (K.kill + (u.ofAce ? K.ace : u.ofCtl ? K.ctl : 0) + (tail ? CAMPOF.tail.score : 0)) * R.streak * (typeof campSparksMult === 'function' ? campSparksMult(C) : 1); R.score += pts; if (tail) R.tails = (R.tails | 0) + 1; // (a kill from its tail: worth more, and counted)
  if (R.streak > was && R.streak > 1) C.events.push({ type: 'ofstreak', n: R.streak, x: u.x, y: u.y });
  return pts;
}
function campOneFightBig(C) { // the enemies' size for this battle: k times in a test battle with the switch on, the number it was in every other battle (put back the moment the test is left or the switch goes off); living ships take the new hit circle at once
  const B = CAMPOF.big, want = !!(C && C.onefight && campOneFightFlag('ofbig', C)); if (typeof CAMPSIZE !== 'object' || typeof campSizeSet !== 'function' || want === (B.was != null)) return false;
  if (want) { B.was = CAMPSIZE.live.enemy; if (C.onefight.game) CAMPOF.game.bigKeep.forEach(k => { CAMPSIZE.hold[k] = 1 / B.k; }); /* (a campaign mission: the fighters only; the gunship, the boats and the patrols keep their size) */ campSizeSet('enemy', B.was * B.k); } else { CAMPSIZE.hold = {}; campSizeSet('enemy', B.was); B.was = null; }
  ((C && C.ships) || []).forEach(u => { const t = CAMP.size[u.kind], h = t && t.hit > 0 ? t.hit : (u.team === 'alien' ? CAMP.pirateHit[u.kind] : 0); if (h > 0) u.r = h; });
  return true;
}
function campOneFightBigCar(C) { // the cruiser's size for this battle: `lens` fighter lengths in a test battle with the switch on and the cruiser in the fight, the number it was otherwise (put back the moment the test is left or the switch goes off)
  const B = CAMPOF.bigcar, want = !!(C && C.onefight && (C.onefight.game ? C.carrier : C.onefight.cruiser) && campOneFightFlag('ofbigcar', C)); if (typeof CAMPSIZE !== 'object' || typeof campSizeSet !== 'function' || want === (B.was != null)) return false;
  if (want) { B.was = CAMPSIZE.live.cruiser; B.len0 = C.onefight.game ? CAMP.size.carrier.len : 0; campSizeSet('cruiser', B.lens * CAMPSIZE.live.fighter); } else { campSizeSet('cruiser', B.was); B.was = null; B.len0 = 0; }
  if (C && C.carrier && CAMP.size.carrier) C.carrier.r = CAMP.size.carrier.hit;
  if (C && typeof campTurretPlace === 'function' && C.turrets) campTurretPlace(C);
  return true;
}
const campOneFightCarK = () => (CAMPOF.bigcar.len0 > 0 && CAMP.size.carrier.len > 0 ? CAMP.size.carrier.len / CAMPOF.bigcar.len0 : 1); // asked by the flight's start zoom (src/campzoom.js): how much longer the cruiser is in a campaign mission than her own size, so the view is worked out from her own size and stays where it was
function campOneFightFlame(me, inp, level, len) { // PURE: his plume from the stick: how long it wants to be (a share of the hull: idle, thrust, boost), the marks' places, and the retro jets on a brake. `level` is the eased length the scene keeps
  const F = CAMPOF.flame, L = len > 0 ? len : (typeof CAMP === 'object' && CAMP.size.fighter && CAMP.size.fighter.len) || 50, th = inp ? Math.max(0, Math.min(1, +inp.thrust || 0)) : 0, boost = !!(inp && inp.boost && th > 0), brake = !!(inp && inp.brake);
  const want = boost ? F.boost : F.idle + (F.thrust - F.idle) * th, lv = level == null ? want : level, c = Math.cos(me.rot || 0), n = Math.sin(me.rot || 0);
  return { len: L, want, plume: L * lv, wide: L * F.wide * (boost ? 1.3 : 1), core: F.core, boost, brake, retro: brake ? L * F.brake : 0, off: L * F.brakeAt, tail: { x: me.x - c * L / 2, y: me.y - n * L / 2 }, nose: { x: me.x + c * L / 2, y: me.y + n * L / 2 }, c, n };
}
function campOneFightEnds(u, on) { // PURE: the marks that tell a raider's nose from its tail, in world px from its own length: the plume behind it (longer with its speed, flaring when he is on that tail), the dark band across its tail (lit when he is on it), the bright tip of its nose
  const E = CAMPOF.ends, L = (typeof CAMP === 'object' && CAMP.size[u.kind] && CAMP.size[u.kind].len) || (typeof SLOOKDRAW === 'object' && SLOOKDRAW.len[u.kind]) || (u.r || 6) * 3.4;
  const c = Math.cos(u.rot || 0), n = Math.sin(u.rot || 0), sp = Math.min(1, Math.hypot(u.vx || 0, u.vy || 0) / (u.vmax || 400)), k = on ? E.flare : 1;
  return { len: L, lit: !!on, tail: { x: u.x - c * L / 2, y: u.y - n * L / 2 }, nose: { x: u.x + c * L / 2, y: u.y + n * L / 2 }, plume: L * (E.plume[0] + (E.plume[1] - E.plume[0]) * sp) * k, wide: L * E.wide * k, band: L * E.band, bandW: L * E.bandW, tip: L * E.nose, tipW: L * E.noseW, c, n };
}
function campOneFightNew(C) {
  if (C && !C.lab && campOneFightGameOn()) { C.onefight = { game: true, run: { score: 0, streak: 0, lastAt: -1e9, kills: 0 }, best: 0, lastRun: -1, outUntil: -1, wing: null, cruiser: null, drones: null, ctls: [], last: '', said: {}, downs: 0, kills0: 0, mine0: 0, t0: -1, wave: 0 }; campOneFightBig(C); campOneFightBigCar(C); return C.onefight; } // a campaign mission with the fold-in on
  if (!C || !C.lab) return null;
  if (!(CAMPOF.force === null ? campOneFightAddr() : CAMPOF.force === true)) return null;
  C.onefight = { run: { score: 0, streak: 0, lastAt: -1e9, kills: 0 }, best: campOneFightBest(), lastRun: -1, reset: false, t0: -1, wave: 0, nextAt: -1, wing: null, cruiser: null, outUntil: -1, drones: null, ctls: [], beaten: 0, last: '', saidAt: -1e9, said: {}, downs: 0, kills0: C.kills | 0, mine0: C.ownKills | 0 };
  campOneFightBig(C);
  return C.onefight;
}
const campOneFightMe = C => (C && C.cockpit && C.by ? C.by[C.cockpit.id] : null);
const campOneFightFoes = C => C.ships.filter(u => u.team === 'alien' && u.hp > 0);
const campOneFightMates = (C, me) => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== me && !u.cockpit);
function campOneFightDrop(C, list) { // ships taken out of the battle with no kill counted (the lab's own way: src/camplab.js campLabClear)
  if (!list.length) return 0; const gone = new Set(list.map(u => u.id));
  C.ships = C.ships.filter(u => !gone.has(u.id)); gone.forEach(id => { delete C.by[id]; if (C.tgt === id) C.tgt = ''; }); C.flights = null;
  return list.length;
}
function campOneFightWing(C, me, on) { // the wingmen switch: Noor and Pim beside him, guarding his fighter; or gone
  const O = C.onefight; O.wing = on;
  campOneFightDrop(C, campOneFightMates(C, me)); // (a fresh pair each time: whole, beside him)
  C.launchQ.length = 0; C.bay.fighters = 0; if (C.repairs) C.repairs = C.repairs.filter(r => r.kind !== 'fighter' || r.pod);
  if (!on) return 0;
  const W = CAMPOF.wing, cs = Math.cos(me.rot), sn = Math.sin(me.rot); let made = 0;
  [-1, 1].forEach(side => {
    const u = campSpawn(C, 'fighter', me.x - cs * W.beside - sn * side * W.beside, me.y - sn * W.beside + cs * side * W.beside); if (!u) return;
    u.rot = me.rot; u.vx = me.vx || 0; u.vy = me.vy || 0; u.order = { type: 'guard', at: { kind: 'ship', id: me.id } }; made++;
  });
  return made;
}
function campOneFightCruiser(C, me, on) { // the cruiser switch: beside the fight, still; or parked far off
  const O = C.onefight, c = C.carrier; O.cruiser = on; if (!c) return;
  const d = on ? CAMPOF.home.behind : CAMPOF.far, a = me.rot + Math.PI;
  c.x = me.x + Math.cos(a) * d; c.y = me.y + Math.sin(a) * d; c.vx = 0; c.vy = 0; C.nav = null;
  if (typeof campTurretPlace === 'function' && C.turrets) campTurretPlace(C);
}
const campOneFightPullOn = C => !!(C && C.onefight && C.onefight.cruiser && campOneFightFlag('ofpull'));
const campOneFightAway = C => !!(C && C.onefight && C.onefight.pull && C.onefight.pull.st !== 'here'); // she has called it and is not back on her station
function campOneFightPull(C, me, dt) { // THE CRUISER PULLS OUT TO RECHARGE: her three states (here, away, back), once a tick
  const O = C.onefight, P = CAMPOF.pull, c = C.carrier;
  if (!campOneFightPullOn(C) || !c || !(c.hp > 0)) { if (O.pull && O.pull.st !== 'here' && c && O.cruiser) campOneFightCruiser(C, me, true); O.pull = null; return; } // the row put off while she was away: she is back on her station at once
  const S = O.pull || (O.pull = { st: 'here', until: -1, n: 0, max: Math.max(c.maxHp || 0, c.hp), awayS: 0, hereS: 0 }), smax = typeof campShieldMax === 'function' ? campShieldMax(C) : 0, go = (a, dist) => { c.x += Math.cos(a) * dist; c.y += Math.sin(a) * dist; c.rot = a; c.vx = 0; c.vy = 0; if (typeof campTurretPlace === 'function' && C.turrets) campTurretPlace(C); };
  if (S.st === 'here') { S.hereS += dt; S.sh = C.shield;
    if (C.shield <= smax * P.shield && c.hp <= S.max * P.hull) { S.st = 'away'; S.until = C.t + P.away; S.n++; S.a = campDist(c, me) > 1 ? Math.atan2(c.y - me.y, c.x - me.x) : me.rot + Math.PI; C.events.push({ type: 'ofsay', key: 'camp.of.pullout' });
      campOneFightFoes(C).forEach(u => { if (u.hitBy === c.id) { u.hitBy = null; u.distractedUntil = 0; } }); } // the raiders that were on her turn on him
    return; }
  S.awayS += dt;
  if (S.st === 'away') { if (campDist(c, me) < P.clear) go(S.a, P.speed * dt); if (C.t >= S.until) S.st = 'back'; return; }
  const d = campDist(c, me); // back: she flies in to her station beside him
  if (d > P.station) go(Math.atan2(me.y - c.y, me.x - c.x), Math.min(P.speed * dt, d - P.station));
  if (campDist(c, me) <= P.station + 1) { S.st = 'here'; C.shield = smax; c.hp = Math.max(c.hp, S.max * P.backHull); C.events.push({ type: 'ofsay', key: 'camp.of.pullback' }); }
}
function campOneFightEntry(C, me) { // where a wave or a group comes in: { x, y, a, d, near }: a ring of d px round (x, y), its middle at angle a. Cruiser off: ahead of his nose, as it was. Cruiser on: round HER, so the fight stays in her picture
  const c = C.carrier; if (!C.onefight.cruiser || !c || !(c.hp > 0) || campOneFightAway(C)) return { x: me.x, y: me.y, a: me.rot, d: CAMPOF.dist, near: false }; // (she is away recharging: the wave comes in on him, and none of it is hers)
  const H = CAMPOF.home, far = campDist(c, me) > H.stray;
  return { x: c.x, y: c.y, a: far ? Math.atan2(c.y - me.y, c.x - me.x) : me.rot, d: H.ring, near: true }; // he has strayed: they arrive beyond her, and he flies back to her to meet them
}
const campOneFightCap = C => (C && C.onefight && C.onefight.wing ? CAMPOF.help.cap : CAMPOF.cap) + campOneFightSpMore(C);
function campOneFightWave(C, me) { // the next raiders, ahead of his nose; never past the cap
  const K = CAMPOF, room = campOneFightCap(C) - campOneFightFoes(C).length, n = Math.min((C.onefight.wing ? K.help.n : K.n) + (campOneFightSpMore(C) ? CAMPSP.weak.n : 0), room); let made = 0;
  const P = campOneFightEntry(C, me), raid = P.near && campOneFightFlag('ofraid', C);
  for (let i = 0; i < n; i++) {
    const a = P.a + (i - (n - 1) / 2) * K.fan, u = campSpawn(C, K.kind, P.x + Math.cos(a) * P.d, P.y + Math.sin(a) * P.d); if (!u) continue;
    u.lab = true; u.of = true; u.rot = a + Math.PI; u.goal = 'carrier'; if (raid && i % (campOneFightPullOn(C) ? K.pull.third : K.home.third) === 1) u.ofRaid = true; made++; // every third of a wave goes for the cruiser
    if (campOneFightFlag('ofhurt') && (K.foe.shot !== 1 || K.foe.bullet !== 1)) { u.def = Object.assign({}, u.def, { shot: [u.def.shot[0] * K.foe.shot, u.def.shot[1] * K.foe.shot], bullet: u.def.bullet * K.foe.bullet }); if (u.base) u.base.def = u.def; } // the test's raider gun
    if (campOneFightFlag('ofbuild')) { // this wave's step up, and its ace (the first of the wave)
      const B = K.build, w = C.onefight.wave + 1, k = Math.min(B.most, w - 1), ace = w >= B.ace.from && i === 0, hpK = (1 + B.hp * k) * (ace ? B.ace.hp : 1), sK = Math.max(0.3, 1 - B.shot * k);
      if (k > 0 || ace) {
        u.maxHp = u.hp = u.hp * hpK; u.def = Object.assign({}, u.def, { shot: [u.def.shot[0] * sK, u.def.shot[1] * sK] });
        if (ace) { u.ofAce = { until: 0, next: 0, side: 1 }; u.vmax *= B.ace.speed; u.accel *= B.ace.speed; u.turn *= B.ace.turn; u.def.max = (u.def.max || u.vmax) * B.ace.speed; }
        if (u.base) u.base = { vmax: u.vmax, accel: u.accel, turn: u.turn, def: u.def }; // (the lab's own note of a ship's numbers: what it puts back)
      }
    }
  }
  if (made) C.onefight.wave++;
  return made;
}
// ----- the drones mode -----
function campOneFightGroup(C, me) { // the next group: the controllers, ahead of his nose; each sends its first drones at once
  const D = CAMPOF.drones, n = C.onefight.wing ? D.helpN : D.n, P = campOneFightEntry(C, me); let made = 0;
  for (let i = 0; i < n; i++) {
    const a = P.a + (i - (n - 1) / 2) * D.spread, u = campSpawn(C, D.kind, P.x + Math.cos(a) * (P.near ? P.d + 200 : D.dist), P.y + Math.sin(a) * (P.near ? P.d + 200 : D.dist)); if (!u) continue;
    u.lab = true; u.rot = a + Math.PI; u.goal = 'carrier'; u.ofCtl = { stock: D.stock, pend: [], sent: 0, duel: false, fled: false, ph: i * 900 }; C.onefight.ctls.push(u); made++;
  }
  if (made) C.onefight.wave++;
  return made;
}
const campOneFightDronesOf = (C, ctl) => C.ships.filter(u => u.ofBoss === ctl.id && u.hp > 0 && u.ofDieAt == null);
function campOneFightCtlTick(C, me) { // once a tick: a dead controller's drones go dead, a lost drone is replaced from the stock, a controller with nothing left comes in itself
  const O = C.onefight, D = CAMPOF.drones;
  O.ctls = O.ctls.filter(c => {
    if (c.hp > 0 && C.by[c.id] === c) return true;
    if (!c.ofCtl.fled) { const ds = C.ships.filter(u => u.ofBoss === c.id && u.hp > 0 && u.ofDieAt == null); ds.forEach((d, i) => { d.ofDieAt = C.t + (i + 1) * D.die; d.ofKiller = c.killer; }); if (ds.length) C.events.push({ type: 'ofsay', key: 'camp.of.dead', id: c.id }); } // KILLED: its drones stop and go up one after the other, his kills if the controller was
    return false;
  });
  O.ctls.forEach(c => {
    const S = c.ofCtl; if (S.duel) return;
    const alive = campOneFightDronesOf(C, c).length;
    if (alive + S.pend.length < D.each && S.stock > 0) { S.stock--; S.pend.push(C.t + (S.sent < D.each ? 0 : D.refill)); S.sent++; }
    while (S.pend.length && S.pend[0] <= C.t) { S.pend.shift(); const a = Math.atan2(me.y - c.y, me.x - c.x), d = campSpawn(C, CAMPOF.kind, c.x + Math.cos(a) * 30, c.y + Math.sin(a) * 30); if (d) { d.lab = true; d.of = true; d.ofBoss = c.id; d.rot = a; d.vx = c.vx || 0; d.vy = c.vy || 0; d.goal = 'carrier'; } }
    if (!S.stock && !S.pend.length && !alive) { // nothing left to send: THE DUEL
      const U = D.duel; S.duel = true; c.def = Object.assign({}, PIRATES.raider, { dmg: U.dmg, shot: U.shot.slice(), range: U.range, aim: U.aim, max: U.speed, speed: U.accel });
      c.vmax = U.speed; c.accel = U.accel; c.turn = U.turn; c.base = { vmax: c.vmax, accel: c.accel, turn: c.turn, def: c.def }; c.lab0 = null; c.fp = 1;
      C.events.push({ type: 'ofsay', key: 'camp.of.duel', id: c.id });
    }
  });
}
function campOneFightCtlFly(C, u, me, dt) { // a controller's own flying: true when it was flown here (false: the duel, which the game's own hostile AI flies)
  const S = u.ofCtl, D = CAMPOF.drones, dx = u.x - me.x, dy = u.y - me.y, d = Math.hypot(dx, dy) || 1, away = Math.atan2(dy, dx), at = away + Math.PI;
  if (S.fled) { u.vmax = D.duel.speed; u.accel = D.duel.accel; campSeek(u, u.x + Math.cos(away) * 1000, u.y + Math.sin(away) * 1000, dt, away); if (d > D.gone) { C.onefight.beaten = (C.onefight.beaten | 0) + 1; campOneFightDrop(C, [u]); } return true; } // it runs off the field: beaten, no kill
  if (S.duel) { if (u.hp < (u.maxHp || u.hp) * D.flee) { S.fled = true; C.events.push({ type: 'ofsay', key: 'camp.of.fled', id: u.id }); return true; } return false; }
  u.vmax = D.speed; u.accel = D.accel; u.turn = D.turn;
  const side = Math.floor((C.t + S.ph) / D.flip) % 2 ? 1 : -1, b = away + side * D.orbit; // THE STAND-OFF: a point `stand` px from him, a little round from where it is, the other way every few seconds: it is never still
  campSeek(u, me.x + Math.cos(b) * D.stand, me.y + Math.sin(b) * D.stand, dt, at);
  if (d < D.near && u.def && C.t > u.nextShot && Math.abs(campWrap(at - u.rot)) < D.aim) { // he is close: it shoots back
    u.nextShot = C.t + campBetween(C, u.def.shot[0], u.def.shot[1]); const n = u.def.spread || 1;
    for (let i = 0; i < n; i++) campBullet(C, u, u.rot + (i - (n - 1) / 2) * 0.17, u.def.bullet * C.shot, u.def.dmg * C.dmgS, 1800, 'alien', 14);
  }
  return true;
}
// ----- a wingman in trouble -----
const campOneFightName = u => CAMPOF.mayday.names[u && u.pilot] || 'noor';
function campOneFightMayday(C, me) { // once a tick with the wingmen on
  const O = C.onefight, M = CAMPOF.mayday, T = O.tail;
  if (T) {
    const r = C.by[T.foe], w = C.by[T.mate], who = T.who;
    const end = (key) => { O.tail = null; if (r) r.ofTail = null; if (O.game) O.tailAt = C.t + CAMPOF.game.mayday.every; if (key) C.events.push({ type: 'ofsay', key: 'camp.of.' + key + '.' + who }); };
    if (!w || !(w.hp > 0)) return end('');
    if (!r || !(r.hp > 0)) return end(r && r.killer === me.id ? 'thanks' : ''); // he killed it: thanks (the cruiser's kill: no line)
    if (r.ofRun || (r.ofOff && C.t < r.ofOff.until)) return end(r.hitBy === me.id || r.ofRun ? 'thanks' : ''); // driven off
    if (C.t >= T.until) { const mx = w.maxHp || w.hp; w.hp = Math.max(Math.min(w.hp, mx * M.floor), w.hp - mx * M.hurt); w.ofRest = C.t + M.rest; return end('hit'); } // too late: the wingman is hurt and pulls back for a while (not lost)
    r.hitBy = w.id; r.distractedUntil = C.t + 400; // it stays on the wingman
    return;
  }
  if (O.game) { if (O.tailAt == null) O.tailAt = C.t + CAMPOF.game.mayday.first; if (C.t < O.tailAt) return; } // (a campaign mission has no waves of the test's: by the clock, game.mayday)
  else { if (O.tailWave !== O.wave) { O.tailWave = O.wave; O.tailN = 0; O.tailAt = C.t + M.after; }
  if (O.tailN >= M.perWave || C.t < O.tailAt) return; }
  const mates = campOneFightMates(C, me).filter(w => !(w.ofRest > C.t) && (!O.game || campDist(w, me) < CAMPOF.game.mayday.near)), foes = campOneFightFoes(C).filter(u => campOneFightTgt(C, u) && !u.sxBomb && !u.ofRaid && !u.ofRun && !u.ofDieAt && !(u.ofOff && C.t < u.ofOff.until) && (!O.game || campDist(u, me) < CAMPOF.game.mayday.near));
  if (!mates.length || !foes.length) return;
  const w = mates[Math.floor(campBetween(C, 0, mates.length - 0.001))], r = campNearest(foes, w);
  O.tailN++; O.tail = { foe: r.id, mate: w.id, who: campOneFightName(w), until: C.t + M.ms }; r.ofTail = w.id;
  C.events.push({ type: 'ofsay', key: 'camp.of.mayday.' + O.tail.who, id: r.id });
}
function campOneFightTick(C, dt) {
  const O = C && C.onefight; if (!O) return;
  if (O.game) return campOneFightGameTick(C, dt);
  if (CAMPOF.big.was != null || campOneFightFlag('ofbig')) campOneFightBig(C); // (the Raiders bigger row put on or off in mid fight)
  const me = campOneFightMe(C); if (!me || !(me.hp > 0)) return; // (the lab takes the stick a moment after it opens; until then nothing is set up)
  if (O.t0 < 0) { O.t0 = C.t; O.nextAt = C.t + CAMPOF.first; }
  if (O.outUntil > C.t) { me.vx = 0; me.vy = 0; if (C.cockpit.input) { C.cockpit.input.fire = false; C.cockpit.input.zv = false; } } // SHOT DOWN: the beat: he hangs still, his guns silent
  const wing = campOneFightFlag('ofwing', C), cru = campOneFightFlag('ofcruiser', C);
  if (O.cruiser !== cru) campOneFightCruiser(C, me, cru);
  if (O.wing !== wing) campOneFightWing(C, me, wing);
  if (O.pull || campOneFightFlag('ofpull')) campOneFightPull(C, me, dt);
  if (CAMPOF.bigcar.was != null || campOneFightFlag('ofbigcar')) campOneFightBigCar(C);
  if (!cru && C.carrier) { if (campDist(C.carrier, me) < CAMPOF.far / 2) campOneFightCruiser(C, me, false); C.carrier.vx = 0; C.carrier.vy = 0; C.nav = null; } // parked: she stays where she was put (and is put back if the lab's reset brought her to the field)
  O.mending = false;
  if (O.reset) { O.reset = false; campOneFightDrop(C, campOneFightFoes(C)); O.ctls = []; O.tail = null; O.wave = 0; O.nextAt = O.outUntil > C.t ? O.outUntil : C.t + CAMPOF.beat; } // ONE MORE GO: shot down: the field is cleared (no kill counted) and wave 1 comes when he is back
  if (O.run.streak && C.t - O.run.lastAt > CAMPOF.score.gap) O.run.streak = 0; // the gap has passed: the streak is gone
  if (campOneFightFlag('ofmend', C)) { // MEND AT THE CRUISER: the hull comes back only beside her
    if (O.hpKeep == null || me.hp < O.hpKeep || O.outUntil > C.t) O.hpKeep = me.hp;
    const M = CAMPOF.mend, mx = me.maxHp || me.hp, near = cru && C.carrier && C.carrier.hp > 0 && campDist(C.carrier, me) <= M.range && !(O.outUntil > C.t) && !campOneFightAway(C); // (she is away recharging: no mending)
    if (near) {
      const on = typeof campFShieldOn === 'function' && campFShieldOn(C, me), smx = on ? campFShieldMax(C, me) : 0;
      if (O.hpKeep < mx || (on && me.fsh !== undefined && me.fsh < smx)) O.mending = true;
      O.hpKeep = Math.min(mx, O.hpKeep + mx * dt / M.s); if (on && me.fsh !== undefined) me.fsh = Math.min(smx, me.fsh + smx * dt / M.s);
      if (O.mending && C.cockpit) C.cockpit.mending = dt / M.s; // (the game's own pale tether from her to him is drawn while this is set: src/campcockpitmend.js)
    }
    me.hp = O.hpKeep;
  } else O.hpKeep = null;
  if (wing && campOneFightFlag('ofmayday', C)) campOneFightMayday(C, me); else if (O.tail) { const r = C.by[O.tail.foe]; if (r) r.ofTail = null; O.tail = null; }
  let foes = campOneFightFoes(C);
  if (campOneFightFlag('ofzvkill', C)) { if (C.cockpit && C.cockpit.lock) C.cockpit.lock.trickle = 0; } // the volley refills from his gun kills (campOneFightHurt): the timer never comes round
  else if ((C.ore || 0) < CAMPOF.zv.ore) C.ore = CAMPOF.zv.ore; // the row off: round 2's timed refill, the store kept in ore so it can be paid for
  const dr = campOneFightFlag('ofdrones', C); if (O.drones !== dr) { if (O.drones != null) { campOneFightDrop(C, foes); foes = []; O.nextAt = C.t + CAMPOF.first; } O.drones = dr; O.ctls = []; } // the drones switch: the field is cleared (no kill counted) and the next group is of the new kind
  if (dr) { campOneFightCtlTick(C, me); foes = campOneFightFoes(C); }
  const cap = campOneFightCap(C), small = foes.filter(u => !u.ofCtl); if (small.length > cap) { campOneFightDrop(C, small.slice(cap)); foes = campOneFightFoes(C); } // THE CAP: more were made by hand (the lab's V): the newest go, no kill counted
  if (typeof campSparksArcOn === 'function' && campSparksArcOn(C)) { campSparksArc(C, me, foes); O.nextAt = -1; foes = campOneFightFoes(C); } /* SPARKS: the seven waves and the end (src/campsparks.js) in place of the test's own waves */ else if (!foes.length) { if (O.nextAt < 0) O.nextAt = C.t + CAMPOF.beat; else if (C.t >= O.nextAt) { if (dr) campOneFightGroup(C, me); else campOneFightWave(C, me); O.nextAt = -1; foes = campOneFightFoes(C); } }
  const mine = [me].concat(wing ? campOneFightMates(C, me) : []), T = CAMPOF.tell, tell = campOneFightFlag('oftell'); const tail = campOneFightFlag('oftail'); let onTail = null;
  foes.forEach(u => {
    const h = u.hitBy && u.distractedUntil > C.t ? C.by[u.hitBy] : null;
    if (u.ofRaid && O.cruiser && C.carrier && C.carrier.hp > 0 && campOneFightFlag('ofraid') && !campOneFightAway(C)) { if (!(h && h.hp > 0 && h !== C.carrier)) { u.hitBy = C.carrier.id; u.distractedUntil = C.t + 400; } } // it goes for the cruiser (until a fighter hits it: then it turns on that fighter for a while, as any raider does)
    else if (u.ofTail) { /* on a wingman (campOneFightMayday keeps it there) */ }
    else if (!(h && h.hp > 0)) { const near = campNearest(mine, u); if (near) { u.hitBy = near.id; u.distractedUntil = C.t + 400; } } // a raider of the test fights a fighter, the nearest one unless one just hit it: never the cruiser (she is the safe zone, not the goal)
    if (u.def && campDist(u, me) < CAMPOF.cover.range && Math.abs(campWrap(Math.atan2(me.y - u.y, me.x - u.x) - u.rot)) < CAMPOF.cover.cone) u.ofOnHim = C.t + CAMPOF.cover.stick; // it is ON HIM: near, its nose on him (the wingmen's cover reads it)
    if (tail && u.of) { // ON HIS TAIL: is it behind him, its nose on him (the game's own raider already carries its speed: when he brakes hard it flies past him: measured, and pinned in tests/camponefight.mjs)
      const H = CAMPOF.tail.him, beh = campDist(u, me) < H.range && campOneFightArc(me, u, H.arc, H.nose) === 'rear' && Math.abs(campWrap(Math.atan2(me.y - u.y, me.x - u.x) - u.rot)) < H.on;
      if (!beh) u.ofBehind = null; else { if (u.ofBehind == null) u.ofBehind = C.t; if (C.t - u.ofBehind >= H.settle && !onTail) onTail = u; }
    } else if (u.ofBehind != null) u.ofBehind = null;
    if (!tell || !u.def || typeof u.nextShot !== 'number') { u.ofOn = null; return; }
    const dx = me.x - u.x, dy = me.y - u.y, on = Math.hypot(dx, dy) < u.def.range && Math.abs(campWrap(Math.atan2(dy, dx) - u.rot)) < (u.def.aim || 0.14);
    if (!on) u.ofOn = null; else if (u.ofOn == null) { u.ofOn = C.t; if (u.nextShot < C.t + T.ms) u.nextShot = C.t + T.ms; } // THE TELL: the nose has just come onto him: the gun waits, and the glint swells over that wait
  });
  const was = O.onTail || ''; O.onTail = onTail ? onTail.id : ''; // ON YOUR TAIL: the warning (the scene draws it), and with the wingmen covering him one of them calls it
  if (O.onTail && O.onTail !== was && wing && campOneFightFlag('ofcover') && C.t - (O.tailSaidAt == null ? -1e9 : O.tailSaidAt) >= CAMPOF.tail.him.sayGap) { O.tailSaidAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.ontail', id: O.onTail }); }
}
function campOneFightOwned(C, u) { // is this the raider he is on: the one his guns track or he has picked, or the last one he hit
  const O = C.onefight, S = C.cockpit; if (!S) return false;
  return u.id === O.last || (S.aim && S.aim.id === u.id) || C.tgt === u.id;
}
function campOneFightHitMe(C, u, dmg, byId) { // called by campHurt BEFORE his shield takes its share: the incoming shot's damage on the fighter he flies
  const O = C && C.onefight, S = C && C.cockpit; if (!O || !S || u.id !== S.id || !(dmg > 0)) return dmg;
  if (O.game) return campOneFightGameOn() ? campOneFightGameHitMe(C, u, dmg, byId) : dmg;
  if (O.outUntil > C.t) return 0; // he is out: nothing hits him
  const sh = byId && C.by ? C.by[byId] : null; if (!sh || sh.team !== 'alien' || !campOneFightFlag('ofhurt', C)) return dmg;
  const H = CAMPOF.hurt, on = typeof campFShieldOn === 'function' && campFShieldOn(C, u), mx = on ? campFShieldMax(C, u) : 0, has = on ? (u.fsh === undefined ? mx : u.fsh) : 0;
  let k = 1; if (campOneFightFlag('oftail')) { const T = CAMPOF.tail.him, a = campOneFightArc(u, sh, T.arc, T.nose); k = a === 'rear' ? T.rearK : a === 'nose' ? T.noseK : 1; O.hitArc = a; } // ON HIS TAIL, against him: from behind it hurts more, head-on less
  return has > 0.001 ? Math.min(has, mx / H.shield * k) : (u.maxHp || u.hp) / H.hull * k; // (a shot on the last of the shield takes only the shield: none of it goes through)
}
function campOneFightHurt(C, u, dmg, byId) {
  const O = C && C.onefight; if (!O) return dmg;
  if (O.game) return campOneFightGameHurt(C, u, dmg, byId);
  const S = C.cockpit, sh = byId && C.by ? C.by[byId] : null, K = CAMPOF;
  if (u === C.carrier && sh && sh.team === 'alien') sh.ofCarAt = C.t; // a raider that hit the cruiser (her shield took it or not): she may answer it (campOneFightTurretFoes)
  if (u === C.carrier && sh && sh.team === 'alien' && campOneFightPullOn(C)) { // SHE PULLS OUT TO RECHARGE: a raider's hit on her is counted by her own numbers (the shield first, then the hull, never under the floor); from her call on nothing hurts her
    const P = K.pull, mx = (O.pull && O.pull.max) || u.maxHp || u.hp; O.carHits = (O.carHits | 0) + 1;
    if (!campOneFightAway(C)) { const had = O.pull && O.pull.sh != null ? Math.max(C.shield, O.pull.sh) : C.shield; // (the game's own shield took its share of this shot before this is asked: it is given back, and her number is taken)
      const bk = typeof campSixCarK === 'function' ? campSixCarK(C, sh) : 1; /* (THE SIX: a bomber's shot is several of her hit counts) */ if (had > 0.001) { C.shield = Math.max(0, had - P.hit.shield * bk); C.shieldHitAt = C.t; if (O.pull) O.pull.sh = C.shield; } else u.hp = Math.max(mx * P.floor, u.hp - mx * P.hit.hull * bk); }
    return 0; }
  if (!(dmg > 0)) return dmg;
  if (S && u.id === S.id) { // HIS OWN FIGHTER IS NOT LOST in the test: the hit that would kill him mends him whole, and is counted
    if (u.hp - dmg <= 0.001) { O.downs++; u.hp = u.maxHp || u.hp; if (u.fsh !== undefined && typeof campFShieldMax === 'function') u.fsh = campFShieldMax(C, u); C.events.push({ type: 'ofsay', key: 'camp.of.down' }); if (campOneFightFlag('ofscore', C)) { O.lastRun = O.run.score; if (O.run.score > O.best) { O.best = O.run.score; campOneFightBest(O.best); } C.events.push({ type: 'ofover', score: O.lastRun, best: O.best }); O.run = { score: 0, streak: 0, lastAt: -1e9, kills: 0 }; O.reset = true; } /* the run is over: campOneFightTick clears the field and begins again at wave 1 */ if (campOneFightFlag('ofhurt', C)) { O.outUntil = C.t + K.hurt.out; C.events.push({ type: 'ofout', x: u.x, y: u.y, id: u.id }); } return 0; } // (with ofhurt: the beat, campOneFightTick holds him still)
    return dmg;
  }
  if (u.team === 'earth' && u.kind === 'fighter' && !O.cruiser) { const keep = (u.maxHp || u.hp) * K.wing.keep; return u.hp <= keep ? 0 : Math.min(dmg, u.hp - keep); } // a wingman with no cruiser to be mended at stays in the fight
  if (u === C.carrier && campOneFightPullOn(C)) return 0; // (she pulls out to recharge: from her call on nothing hurts her; the floor is the backstop)
  if (u === C.carrier) { const d = sh && sh.ofRaid ? dmg * K.home.hitK : dmg; return Math.max(0, Math.min(d, u.hp - (u.maxHp || u.hp) * K.home.floor)); }
  if (u.team !== 'alien') return dmg;
  if (S && byId === S.id) u.ofHisAt = C.t; // (he hit it: her turrets may finish it, campOneFightTurretFoes)
  if (sh && sh === C.carrier && campOneFightPullOn(C)) { const P = K.pull; if (!u.ofCtl && !(C.t - (u.ofScareAt == null ? -1e9 : u.ofScareAt) < P.scare.gap)) { u.ofScareAt = C.t; u.ofOff = { until: C.t + P.scare.ms }; u.ofOnHim = 0; } return dmg * P.gunK * (campOneFightFlag('ofself') ? K.self.dmgK : 1); } // HER GUNS BARELY HURT: a quarter of what they did, and the raider breaks off
  if (sh && sh === C.carrier && campOneFightFlag('ofself')) return dmg * K.self.dmgK; // her turrets, defending herself: weak
  if (sh && sh.team === 'earth' && sh.kind === 'fighter' && !(S && byId === S.id) && campOneFightFlag('ofcover')) { // A WINGMAN COVERING HIM: the hit is small, never kills, and the raider breaks away
    const V = K.cover, keep = Math.max(1, (u.maxHp || u.hp) * V.keep), cut = u.hp <= keep ? 0 : Math.min(dmg, (u.maxHp || u.hp) / campOneFightSpHits(C, u, K.gun.hits) * V.hitK, u.hp - keep);
    if (campOneFightOnHim(C, u)) { u.ofOff = { until: C.t + V.off }; u.ofOnHim = 0; if (C.t - (O.clearAt == null ? -1e9 : O.clearAt) >= V.sayGap) { O.clearAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.clear', id: u.id, by: sh.id }); } }
    return cut;
  }
  if (S && byId === S.id && O.outUntil > C.t) return 0; // he is out: his shots in the air count for nothing
  if (S && byId === S.id) { // his own shot
    const pulse = !!(O.shot && O.shot.from === S.id && O.shot.pulse); O.shot = null;
    O.last = u.id;
    if (campOneFightFlag('ofhit', C) && sh && !(C.t - (u.ofStunAt == null ? -1e9 : u.ofStunAt) < K.hit.every)) {
      const dx = u.x - sh.x, dy = u.y - sh.y, d = Math.hypot(dx, dy) || 1; u.vx = (u.vx || 0) + dx / d * K.hit.push; u.vy = (u.vy || 0) + dy / d * K.hit.push; // the shove, along the shot
      u.ofStunAt = C.t; if (typeof u.nextShot === 'number' && u.nextShot < C.t + K.hit.stun) u.nextShot = C.t + K.hit.stun; // and its gun is held a moment
    }
    if (pulse) { const d = u.of && K.zv.hits > 0 && campOneFightFlag('ofzvkill') ? Math.min(dmg, (u.maxHp || u.hp) / campOneFightSpHits(C, u, K.zv.hits)) : dmg; if (d >= u.hp) campOneFightPoints(C, u); return d; } // (zv.hits: a raider of the test takes at least that many pulses; 0: the game's pulse) // a pulse of the volley: its own damage, and a kill by it gives no pulses back
    let out = !campOneFightFlag('ofgun') ? dmg : u.of ? Math.max(dmg, (u.maxHp || u.hp) / campOneFightSpHits(C, u, K.gun.hits)) : u.ofCtl ? Math.max(dmg, (u.maxHp || u.hp) / K.drones.ctlHits) : dmg;
    let arc = 'side'; if (campOneFightFlag('oftail') && sh && (u.of || u.ofCtl)) { arc = campOneFightArc(u, sh, K.tail.arc, K.tail.nose); out *= arc === 'rear' ? K.tail.rearK * (typeof campSixRearK === 'function' ? campSixRearK(u) : 1) : arc === 'nose' ? K.tail.noseK : 1; if (out < u.hp && u.hp - out < 0.001) out = u.hp; if (arc !== 'side') C.events.push({ type: 'oftail', arc, id: u.id, x: u.x, y: u.y }); } // ON HIS TAIL: where the shot landed
    O.arc = arc;
    if (out >= u.hp) campOneFightPoints(C, u, arc === 'rear');
    if (out >= u.hp && campOneFightVance(C) && campOneFightFlag('ofzvkill') && typeof campLockState === 'function') { const L = campLockState(C), cap = campLockNum('zvCap', 24); L.ch = Math.min(cap, L.ch + K.vance.perKill); L.noOre = false; O.zvGot = (O.zvGot | 0) + K.vance.perKill; C.events.push({ type: 'ofpulses', n: K.vance.perKill, id: u.id }); } // A GUN KILL on Vance's fighter: pulses back
    return out;
  }
  if (sh && sh.team === 'earth' && sh.kind === 'fighter' && campOneFightFlag('ofyours', C) && campOneFightOwned(C, u)) { // A WINGMAN'S SHOT ON HIS RAIDER: it harries, it does not finish
    const floor = Math.max(1, (u.maxHp || u.hp) * K.wing.floor), left = u.hp - floor, cut = left <= 0 ? 0 : Math.min(dmg, left);
    if (cut < dmg && !O.said[u.id] && C.t - O.saidAt >= K.wing.sayGap) { O.said[u.id] = true; O.saidAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.yours', id: u.id, by: sh.id }); }
    return cut;
  }
  return dmg;
}
function campOneFightGameTurretFoes(C, list) {
  if (campOneFightAway(C)) return []; /* away recharging: her turrets are silent */ return C.cockpit && campOneFightGameOn() && campOneFightFlag('ofself', C) ? list.filter(u => !campOneFightHis(C, u) || (u.ofCarAt != null && C.t - u.ofCarAt < CAMPOF.game.answer)) : list; // a campaign mission, while he flies: an enemy fighter in HIS fight (within game.his px of him) only when it hit her or a ship she protects; every other hostile as ever // called by campTurrets: with the switch on, only the raiders that hit the cruiser a moment ago
}
const campOneFightOnHim = (C, u) => !!(u && u.hp > 0 && u.ofOnHim > C.t && !(u.ofOff && C.t < u.ofOff.until));
function campOneFightWingFoe(C, u, foe, anchor) {
  if (C && C.onefight && C.onefight.game) { // a campaign mission: the cover is for a wingman flying WITH HIM (its guard order is on his fighter) and for enemy fighters; a wingman on any other order, and any big target, is as it was
    if (u.ofRest > C.t) return null; /* hurt by the one that was on it: it fights nothing for a while */ const me = campOneFightGameOn() && !u.cockpit && campOneFightFlag('ofcover', C) ? campOneFightMe(C) : null; if (!me || anchor !== me) return foe;
    u.ofCov = C.t; if (foe && !campOneFightFighter(foe)) return foe;
    return campNearest(campOneFightFoes(C).filter(a => campOneFightFighter(a) && campOneFightOnHim(C, a)), u) || null;
  } // called by campWingAI once it has picked a foe: with the cover on, a wingman fights only a raider that is on him (the nearest to this wingman), and none otherwise
  if (C && C.onefight && u.ofRest > C.t) return null; // hurt, pulled back: it fights nothing for a while
  if (!C || !C.onefight || !campOneFightFlag('ofcover', C) || u.cockpit) return foe;
  return campNearest(campOneFightFoes(C).filter(a => campOneFightOnHim(C, a)), u) || null;
}
function campOneFightTurretFoes(C, list) { // called by campTurrets: with the switch on, only the raiders that hit the cruiser a moment ago
  if (C && C.onefight && C.onefight.game) return campOneFightGameTurretFoes(C, list);
  if (campOneFightPullOn(C)) { const P = CAMPOF.pull; if (campOneFightAway(C)) return []; return list.filter(u => (u.ofCarAt != null && C.t - u.ofCarAt < CAMPOF.self.ms) || (u.ofHisAt != null && C.t - u.ofHisAt < P.hisMs && u.hp <= (u.maxHp || u.hp) * P.finish)); } // (she pulls out to recharge: the raiders on her, and his hurt ones; none while she is away)
  if (!C || !C.onefight || !campOneFightFlag('ofself')) return list;
  return list.filter(u => u.ofCarAt != null && C.t - u.ofCarAt < CAMPOF.self.ms);
}
const campOneFightVance = C => !C || !C.onefight || !!C.onefight.game || campOneFightFlag('ofvance', C); // Vance's fighter (the volley on Z) or the one before it (the gun only); outside the test always true (campZvOn asks)
const campOneFightNoPeek = C => !!(C && C.onefight && C.cockpit && CAMPOF.cam.peek !== true && (!C.onefight.game || (campOneFightGameOn() && campOneFightFlag('ofcam', C)))); // asked by campSelPeek (src/campselzoom.js): in the test, while he flies, the view stays on his fighter
const campOneFightReach = C => (C && C.onefight && campOneFightFlag('ofcruiser', C) ? CAMPOF.home.reachK : 1);
function campOneFightTailAI(C, u, me, dt) { // the tail rule's flying, for the test's raiders and (in a campaign mission) the enemy fighters: true when it was flown here
  const O = C.onefight, tgt = campOneFightTgt(C, u);
  if (tgt && campOneFightFlag('oftail', C) && !(u.ofRun && C.t < u.ofRun.until)) { // IT PROTECTS ITS TAIL: he is in its rear arc, in range: it breaks, turning hard
    const T = CAMPOF.tail, B = T.brk, A = u.ofAce ? B.ace : B, S = u.ofBrk || (u.ofBrk = { until: -1, next: -1, side: u.side || 1 });
    const six = !(O.outUntil > C.t) && campDist(u, me) < B.range && campOneFightArc(u, me, T.arc, T.nose) === 'rear'; if (!six) S.six = null; else if (S.six == null) S.six = C.t;
    if (C.t >= S.until && C.t >= S.next && six && C.t - S.six >= A.after) { S.six = null; S.until = C.t + A.ms; S.next = C.t + A.ms + A.gap; S.side = -S.side; const k = u.rot + S.side * Math.PI / 2; u.vx += Math.cos(k) * u.vmax * A.kick; u.vy += Math.sin(k) * u.vmax * A.kick; }
    if (C.t < S.until) { const a = u.rot + S.side * B.turn; campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); return true; }
    if (six && S.six != null && C.t >= S.next) { campSeek(u, u.x + Math.cos(u.rot) * 1000, u.y + Math.sin(u.rot) * 1000, dt, u.rot); return true; } // CAUGHT: until it breaks it runs straight ahead at its top speed, no shot: these are his shots up its tail (without this the game's raider turned to face him at once and no tail could be held: the bot's holds were 0.3 s)
  }
  if (tgt && campOneFightFlag('oftail', C) && !(O.outUntil > C.t) && !(u.ofRun && C.t < u.ofRun.until) && !(u.hp < (u.maxHp || u.hp) * CAMPOF.run.below && campOneFightFlag('ofrun', C) && !u.ofRun)) { // ONE OF THEM GOES FOR HIS TAIL
    const N = CAMPOF.tail.hunt, Hm = CAMPOF.tail.him, Q = O.hunt || (O.hunt = { id: '', until: -1, next: C.t + N.every });
    if (Q.id && (C.t >= Q.until || !C.by[Q.id] || !(C.by[Q.id].hp > 0))) { Q.id = ''; Q.run = false; Q.next = C.t + N.every; }
    if (!Q.id && C.t >= Q.next) { const d = campDist(u, me); if (d < N.range && d > N.min && !C.ships.some(q => q !== u && q.team === 'alien' && campOneFightTgt(C, q) && q.hp > 0 && campDist(q, me) > N.min && campDist(q, me) < d)) { Q.id = u.id; Q.run = false; Q.until = C.t + N.ms; } }
    if (Q.id === u.id) {
      const d = campDist(u, me), beh = campOneFightArc(me, u, Hm.arc, Hm.nose) === 'rear', to = Math.atan2(me.y - u.y, me.x - u.x), def = u.def;
      if (!Q.run && beh && d < Hm.range) Q.run = true; // it is behind him: the run in
      if (Q.run && !beh && d < N.past) { Q.id = ''; Q.run = false; Q.next = C.t + N.every; return false; } // it has flown past him (he braked, or it overran him): its run is over, and its tail is his
      if (!Q.run) { const bx = me.x - Math.cos(me.rot) * N.back, by = me.y - Math.sin(me.rot) * N.back, a = Math.atan2(by - u.y, bx - u.x); campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); return true; } // (it flies THROUGH the spot, never slowing for it)
      campSeek(u, u.x + Math.cos(to) * 1000, u.y + Math.sin(to) * 1000, dt, to); // THE RUN IN: straight at him at its top speed, never slowing, and it shoots as the game's raider shoots (the same range, aim, wait and bullet; the tell's wait is the test's own)
      if (def && d < def.range && C.t > u.nextShot && Math.abs(campWrap(to - u.rot)) < def.aim) { u.nextShot = C.t + campFightGap(u, campBetween(C, def.shot[0], def.shot[1])); campBullet(C, u, u.rot, def.bullet * C.shot, def.dmg * C.dmgS, 1800, 'alien', 14); }
      return true;
    }
  }
  return false;
}
function campOneFightRun(C, u, dt) {
  const O = C && C.onefight; if (!O || O.game) return false; // (a campaign mission: campOneFightGameAI, called by campAI for the pirates too)
  const me = campOneFightMe(C); if (!me) return false;
  if (u.ofDieAt != null) { const keep = Math.pow(0.02, dt); u.vx *= keep; u.vy *= keep; u.x += u.vx * dt; u.y += u.vy * dt; if (C.t >= u.ofDieAt) { u.killer = u.ofKiller; campKill(C, u); } return true; } // a dead controller's drone: it stops, then goes up
  if (u.ofCtl) return campOneFightCtlFly(C, u, me, dt);
  if (u.sxBomb && typeof campSixBombAI === 'function' && campSixBombAI(C, u, dt)) return true; // THE SIX (src/campsix.js): a bomber flies for the cruiser, never for him
  if (u.ofAce) { // THE ACE DODGES: his nose has come onto it: it breaks across his line
    const A = CAMPOF.build.ace, S = u.ofAce, to = Math.atan2(u.y - me.y, u.x - me.x);
    if (C.t >= S.until && C.t >= S.next && campDist(u, me) < A.range && Math.abs(campWrap(to - me.rot)) < A.cone) { S.until = C.t + A.ms; S.next = C.t + A.gap; S.side = -S.side; const k = to + S.side * Math.PI / 2; u.vx += Math.cos(k) * u.vmax * A.kick; u.vy += Math.sin(k) * u.vmax * A.kick; } // (the break starts with a shove sideways: it is off his line at once)
    if (C.t < S.until) { const a = to + S.side * Math.PI / 2; campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); return true; }
  }
  if (u.ofOff && C.t < u.ofOff.until) { const a = Math.atan2(u.y - me.y, u.x - me.x); campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); return true; } // chased off his tail by a wingman: it breaks away, no shot
  if (campOneFightTailAI(C, u, me, dt)) return true; // ON HIS TAIL: it breaks to shake him, or it is the one that goes for his tail
  if (!u.of || !campOneFightFlag('ofrun')) return false;
  if (!u.ofRun) { if (!(u.hp < (u.maxHp || u.hp) * CAMPOF.run.below)) return false; u.ofRun = { until: C.t + CAMPOF.run.ms }; if (C.t - (O.runSaidAt == null ? -1e9 : O.runSaidAt) >= CAMPOF.run.sayGap) { O.runSaidAt = C.t; C.events.push({ type: 'ofsay', key: 'camp.of.run', id: u.id }); } }
  if (C.t >= u.ofRun.until) return false; // it has run: it comes back and fights on as it was
  const a = Math.atan2(u.y - me.y, u.x - me.x); campSeek(u, u.x + Math.cos(a) * 1000, u.y + Math.sin(a) * 1000, dt, a); // straight away from him, nose first, no shot
  return true;
}
const campOneFightRunning = (C, u) => !!(C && C.onefight && u && u.ofRun && C.t < u.ofRun.until);
function campOneFightStatus(C) {
  const O = C && C.onefight; if (!O) return { on: false };
  return { on: true, kills: (C.kills | 0) - O.kills0, mine: (C.ownKills | 0) - O.mine0, s: O.t0 < 0 ? 0 : Math.floor((C.t - O.t0) / 1000), wave: O.wave, alive: campOneFightFoes(C).filter(u => !u.ofCtl).length, wing: !!O.wing, cruiser: !!O.cruiser, downs: O.downs, out: O.outUntil > C.t, mending: !!O.mending, pull: O.pull ? { st: O.pull.st, left: O.pull.st === 'away' ? Math.max(0, Math.ceil((O.pull.until - C.t) / 1000)) : 0, n: O.pull.n } : null, scoreOn: campOneFightFlag('ofscore'), tailOn: campOneFightFlag('oftail'), tails: O.run.tails | 0, onTail: !!O.onTail, score: O.run.score, streak: O.run.streak, best: Math.max(O.best, O.run.score), lastRun: O.lastRun, tail: O.tail ? O.tail.who : '', drones: !!O.drones, vance: campOneFightVance(C), ctls: (O.ctls || []).map(c => ({ id: c.id, stock: c.ofCtl.stock + c.ofCtl.pend.length, duel: c.ofCtl.duel, fled: c.ofCtl.fled })), beaten: O.beaten | 0 };
}
