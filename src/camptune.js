// ---------- Campaign: the tuning panel's numbers and switches (card space-game-tuning-panel; Troy, 22 Nov 2026) ----------
// Troy tunes the Campaign by feel: most of his asks are "change this number" or "turn this off". The tuning panel (src/camptunedraw.js; the N key, in flight and in the ready room) lists the
// numbers and the switches of this file's table, changes them LIVE, and keeps them in this browser. This file is the rule of it, pure (no Phaser): the table, the overrides, and the text
// block "Copy my settings" puts on the clipboard so an agent can bake the values in as the new defaults (tools/apply-tuning.mjs reads it and prints the CAMP changes it means).
//
//   THE ROWS (CAMP_TUNE.rows): { id, kind, group, label (camp.ui.tune.row.<id>), when, ... }
//     kind 'num' (the default): { root: 'CAMP' | 'CAMPZOOM' | 'CAMPSTRAY' | 'CAMPMINER', path: 'carrier.speed', min, max, step, unit }: a number of that table (a path may go through a list by its place: 'levels.1.missions.0.waves.2.ships.tboat'). An array with `of: 2` is a row of numbers by power pips: the row shows the
//         value at pip 2 (the default setting) and every pip of the array is scaled with it, so the shape of the curve stays.
//     kind 'flag': { flag: 'distress' }: a switch of CAMP.flags (src/campaign.js), one place that the missions and the systems read (campFlag).
//     when: 'now' the change is felt at once; 'next' from the next mission start (the number is copied into a ship or a rock when the mission is made).
//   THE OVERRIDES (CAMP_TUNE.state.over): { id: value } for the rows that differ from the default. The default is what CAMP held the first time anything here was asked (the snapshot).
//   campTuneRow(id) / campTuneRows(group)   the rows
//   campTuneDefault(id) / campTuneValue(id) the default and the value now (a number, or true or false for a switch)
//   campTuneSet(id, v) / campTuneStep(id, dir, big) / campTuneReset(id) / campTuneResetAll()   change one: clamped to the row's range and rounded to its step; a value that is the default is no override
//   campTuneActive() / campTuneCount()      is any override on; how many
//   campTuneText() / campTuneParse(text)    the block "Copy my settings" writes (only the changed rows) and its reading again (the tool's)
//   campTuneLoadOnce() / campTuneSave()     the browser's localStorage: read once per page by the Campaign and the ready room, written at every change. NEVER read by a bot, a node test or a boot script:
//                                           only a scene calls campTuneLoadOnce, and a browser driven by automation (navigator.webdriver) is refused (campTuneBlocked), which also keeps it from saving
// Scores and ranks earned while any override is on are not kept (campTuneKeepScore, used by the Campaign scene's debrief).
const CAMP_TUNE = {
  store: 'longhaul.campaign.tuning',      // the localStorage key: { v: 1, over: { id: value } }
  ver: 1,
  bigStep: 10,                            // Shift with Left or Right: this many steps at once
  groups: ['feel', 'sizes', 'onefight', 'fluid', 'cockpit', 'ship', 'guns', 'wing', 'foes', 'time', 'view', 'ore', 'systems'],   // the panel's headings, in order (camp.ui.tune.group.<id>)
  rows: [
    // THE SHIPS' SIZES (card space-game-ship-sizes-live-tuning; Troy, 3 Dec 2026: "gameplay will help me tell whats right"): three lengths in px, stepped by 3, each applied at once to the picture, the hit circle, the turrets, the bay and the slots (src/campsizes.js); the default is the first cut
    { id: 'sizefighter', group: 'sizes', root: 'CAMPSIZE', path: 'live.fighter', derive: 'sizefighter', min: 20, max: 100, step: 5, unit: 'px', when: 'now' },
    { id: 'sizeescort', group: 'sizes', root: 'CAMPSIZE', path: 'live.escort', derive: 'sizeescort', from: 1, min: 26, max: 151, step: 5, unit: 'px', when: 'now' },
    { id: 'sizecruiser', group: 'sizes', root: 'CAMPSIZE', path: 'live.cruiser', derive: 'sizecruiser', min: 35, max: 200, step: 5, unit: 'px', when: 'now' },
    // card space-game-ship-sizes-second-cut (Troy, 4 Dec 2026, "too small.. all"): the fourth row steps EVERY ship together (the three above and the enemies with them, 1 = as set), by 0.1, about 10 percent; the fifth is how long the cruiser is on the screen at the start of a flight
    { id: 'sizeall', group: 'sizes', root: 'CAMPSIZE', path: 'live.all', derive: 'sizeall', min: 0.5, max: 2, step: 0.1, unit: 'x', when: 'now' },
    { id: 'sizestart', group: 'sizes', root: 'CAMPZOOM', path: 'view.startShipPx', from: 3.6, min: 0, max: 300, step: 10, unit: 'px', when: 'now' },    // (0 is the six presses, 0.335; from 3.6: the grid holds the default 73.6, a 92 px cruiser opening at 0.8, so Reset gives it back exactly)
    // the cruiser's feel (card space-game-cruiser-feel-sliders; Troy, 26 Nov 2026: he wants to dial the way it flies in, by feel, before anyone guesses numbers): five numbers, each read by the flight every frame, so each is felt at once; the live strip (src/camptunedraw.js) shows these five as sliders over the running battle
    { id: 'cruiserspeed', group: 'feel', root: 'CAMP', path: 'carrier.speed', min: 60, max: 600, step: 10, unit: 'px/s', when: 'now', holds: 'boostspeed' },   // the top speed (campCarrier: k.speed)
    { id: 'cruiseraccel', group: 'feel', root: 'CAMP', path: 'carrier.accel', min: 170, max: 900, step: 10, unit: 'px/s a second', when: 'now' },               // the thrust (k.accel)
    { id: 'cruiserturn', group: 'feel', root: 'CAMP', path: 'carrier.turn', min: 0.3, max: 4, step: 0.1, unit: 'rad/s', when: 'now' },                           // the turn (k.turn)
    { id: 'boostspeed', group: 'feel', root: 'CAMP', path: 'boost.speed', derive: 'boostspeed', min: 210, max: 1000, step: 10, unit: 'px/s', when: 'now' },       // the boost's top speed in px/s: what the table holds is a multiple of the top speed (CAMP.boost.speed, 1.57: 210 to about 330); the row shows the product and keeps it when the top speed moves
    { id: 'startview', group: 'feel', root: 'CAMPZOOM', path: 'view.startOver', derive: 'startview', min: 0.2, max: 4, step: 0.005, unit: 'x', when: 'now' },       // the zoom a flight starts at and Backspace goes back to (0.335 today: six presses of minus); the table's startOver is 0 (the presses) until a value is put in it
    // HALE'S NEW SHIP (card space-game-ship-handling-audit; src/campaign.js CAMP.hale): its own turn, thrust and size
    { id: 'haleturn', group: 'cockpit', root: 'CAMP', path: 'hale.turn', min: 2, max: 8, step: 0.1, unit: 'rad/s', when: 'now' },
    { id: 'haleaccel', group: 'cockpit', root: 'CAMP', path: 'hale.accel', min: 300, max: 1800, step: 20, unit: 'px/s a second', when: 'now' },
    { id: 'halesize', group: 'cockpit', root: 'CAMP', path: 'hale.size', min: 0.5, max: 1.2, step: 0.01, unit: 'x', when: 'now' },
    // FLUID FLIGHT (card space-game-fluid-flight; src/campfluid.js): the switch and its knobs, in the fluid group
    { id: 'fluid', kind: 'flag', group: 'fluid', flag: 'fluid', when: 'now' },
    { id: 'fluidturnrise', group: 'fluid', root: 'CAMP', path: 'fluid.turnRise', min: 0, max: 400, step: 10, unit: 'ms', when: 'now' },
    { id: 'fluidturnfall', group: 'fluid', root: 'CAMP', path: 'fluid.turnFall', min: 0, max: 800, step: 10, unit: 'ms', when: 'now' },
    { id: 'fluidturnweight', group: 'fluid', root: 'CAMP', path: 'fluid.turnWeight', min: 0, max: 0.8, step: 0.05, unit: '', when: 'now' },
    { id: 'fluidthrustrise', group: 'fluid', root: 'CAMP', path: 'fluid.thrustRise', min: 0, max: 800, step: 20, unit: 'ms', when: 'now' },
    { id: 'fluidthrustfall', group: 'fluid', root: 'CAMP', path: 'fluid.thrustFall', min: 0, max: 1200, step: 20, unit: 'ms', when: 'now' },
    { id: 'fluidreverse', group: 'fluid', root: 'CAMP', path: 'fluid.reverse', min: 0, max: 1, step: 0.05, unit: 'x', when: 'now' },
    { id: 'fluidglide', group: 'fluid', root: 'CAMP', path: 'fluid.glide', min: 0, max: 1, step: 0.05, unit: '', when: 'now' },
    { id: 'e1isme', group: 'cockpit', root: 'CAMP', path: 'eme.on', min: 0, max: 1, step: 1, unit: '', when: 'next' },   // card space-game-e1-is-me: E 1 is the ship he flies (1), the ships you protect follow as E 2, E 3 (0: the old numbering); read when a mission starts
    { id: 'driftdrag', group: 'cockpit', root: 'CAMP', path: 'drift.loss', min: 0, max: 0.6, step: 0.01, unit: '', when: 'now' },   // card space-game-endless-drift: the share of its speed a ship loses a second with no thrust and no brake (0.01: nearly endless; 0.45 was the cruiser's and the fighter's)
    { id: 'topspeed', group: 'cockpit', root: 'CAMP', path: 'drift.top', min: 0.5, max: 2, step: 0.1, unit: 'x', when: 'now' },   // card space-game-endless-drift: times every ship's top speed (1: today's; thrust cannot build past it)
    { id: 'brakestrength', group: 'cockpit', root: 'CAMP', path: 'slide.brake', min: 0, max: 3, step: 0.1, unit: 'x', when: 'now' },   // card space-game-down-arrow-brake: DOWN held stops the drift; 1 is a full-speed stop in 1.5 s, 2 in 0.75 s (0: the plain drag brake)
    { id: 'strafeside', group: 'cockpit', root: 'CAMP', path: 'slide.side', min: 0, max: 1, step: 0.05, unit: 'x', when: 'now' },   // card space-game-strafe-and-reverse: A and D slide sideways at this share of the forward thrust (0: off; src/campstrafe.js)
    // THE FLOWN FIGHTER (card space-game-fly-fighter-l3; Troy, 26 Nov 2026: he will fly a pilot's fighter with the C key, src/campcockpit.js, the table CAMP.cockpit): the Wren's flight numbers, the hull, the guns and the rate as multiples of the pilot's own, and the cruiser's turrets while he is away.
    // The flight numbers, the multipliers of the guns and the turrets are read every tick of a flown fighter, so they are felt at once; hpK is read when the stick is taken (the next C). The switch is CAMP.flags.cockpit: off, nothing of this runs.
    { id: 'cockpitflag', kind: 'flag', group: 'cockpit', flag: 'cockpit', when: 'now' },
    { id: 'cockpitspeed', group: 'cockpit', root: 'CAMP', path: 'cockpit.speed', min: 100, max: 900, step: 10, unit: 'px/s', when: 'now' },
    { id: 'cockpitboost', group: 'cockpit', root: 'CAMP', path: 'cockpit.boost', min: 100, max: 1600, step: 10, unit: 'px/s', when: 'now' },
    { id: 'cockpitaccel', group: 'cockpit', root: 'CAMP', path: 'cockpit.accel', min: 100, max: 1600, step: 10, unit: 'px/s2', when: 'now' },
    { id: 'cockpitturn', group: 'cockpit', root: 'CAMP', path: 'cockpit.turn', min: 0.5, max: 8, step: 0.1, unit: 'rad/s', when: 'now' },
    { id: 'cockpitstore', group: 'cockpit', root: 'CAMP', path: 'cockpit.store.max', min: 10, max: 400, step: 10, unit: 'units', when: 'now' },
    { id: 'cockpitdrain', group: 'cockpit', root: 'CAMP', path: 'cockpit.store.drain', min: 1, max: 100, step: 1, unit: '/s', when: 'now' },
    { id: 'cockpitregen', group: 'cockpit', root: 'CAMP', path: 'cockpit.store.regen', min: 1, max: 100, step: 1, unit: '/s', when: 'now' },
    { id: 'cockpithull', group: 'cockpit', root: 'CAMP', path: 'cockpit.hpK', min: 0.25, max: 8, step: 0.05, unit: 'x', when: 'now' },
    { id: 'cockpitdamage', group: 'cockpit', root: 'CAMP', path: 'cockpit.damageK', min: 0.25, max: 8, step: 0.025, unit: 'x', when: 'now' },
    // night card space-game-enemies-fly-like-me (6 Dec 2026): the hostile fighters fly like the player's (thrust along the nose), and come in numbers (src/campenemyfly.js); toughness is the row above (enemytough)
    // card space-game-heavier-brake-and-turn-effort (6 Dec 2026): braking and turn-and-burn take effort (src/campeffort.js); on in the lab and a preview lane, off in the shipped game
    { id: 'effortbrake', group: 'cockpit', root: 'CAMP', path: 'effort.brake', min: 0, max: 1.5, step: 0.05, unit: 'x', when: 'now' },
    { id: 'effortsize', group: 'cockpit', root: 'CAMP', path: 'effort.size', min: 0, max: 2, step: 0.1, unit: 'x', when: 'now' },
    { id: 'effortpenalty', group: 'cockpit', root: 'CAMP', path: 'effort.penalty', min: 0, max: 0.8, step: 0.05, unit: '', when: 'now' },
    { id: 'effortspool', group: 'cockpit', root: 'CAMP', path: 'effort.spool', min: 0.05, max: 1.5, step: 0.05, unit: 's', when: 'now' },
    { id: 'coastkeep', group: 'cockpit', root: 'CAMP', path: 'coast.keep', min: 0.1, max: 1, step: 0.05, unit: '', when: 'now' },
    { id: 'coaston', group: 'cockpit', root: 'CAMP', path: 'coast.on', min: 0, max: 1, step: 1, unit: '', when: 'now' },
    { id: 'efforton', group: 'cockpit', root: 'CAMP', path: 'effort.on', min: 0, max: 1, step: 1, unit: '', when: 'now' },
    { id: 'buildtime', group: 'cockpit', root: 'CAMP', path: 'thrustBuild.time', min: 0, max: 5, step: 0.1, unit: 's', when: 'now' },
    { id: 'buildstart', group: 'cockpit', root: 'CAMP', path: 'thrustBuild.start', min: 0, max: 1, step: 0.05, unit: '', when: 'now' },
    { id: 'gripull', group: 'cockpit', root: 'CAMP', path: 'grip.pull', min: 0, max: 4, step: 0.1, unit: '', when: 'now' },
    { id: 'gripbleed', group: 'cockpit', root: 'CAMP', path: 'grip.bleed', min: 0, max: 2, step: 0.05, unit: '', when: 'now' },
    { id: 'fshieldmax', group: 'cockpit', root: 'CAMP', path: 'fshield.max', min: 0, max: 60, step: 1, unit: '', when: 'now' },
    { id: 'fshieldflownk', group: 'cockpit', root: 'CAMP', path: 'fshield.flownK', min: 1, max: 6, step: 0.5, unit: '', when: 'now' },
    { id: 'fshielddelay', group: 'cockpit', root: 'CAMP', path: 'fshield.delay', min: 0, max: 15, step: 0.5, unit: 's', when: 'now' },
    { id: 'aceflight', kind: 'flag', group: 'foes', flag: 'aceflight', when: 'now' }, // card orch-ace-flight: every fighter that flies itself, both sides, flies along its nose and fights with real manoeuvres (src/aceflight.js)
    { id: 'dockslow', kind: 'flag', group: 'systems', flag: 'dockslow', when: 'now' }, // she eases down while a fighter he has called flies home (src/campdockslow.js)
    { id: 'duel', kind: 'flag', group: 'foes', flag: 'duel', when: 'next' },
    { id: 'smallfix', kind: 'flag', group: 'systems', flag: 'smallfix', when: 'now' },   // review A11 (src/rvsmall.js)
    { id: 'tuneshift', kind: 'flag', group: 'systems', flag: 'tuneshift', when: 'now' },   // review A10 (src/rvtunekey.js)
    { id: 'tidywords', kind: 'flag', group: 'systems', flag: 'tidywords', when: 'now' },   // review A9 (src/rvtidy.js)
    { id: 'menumusic', kind: 'flag', group: 'systems', flag: 'menumusic', when: 'now' },   // review A8 (src/rvmusic.js)
    { id: 'stereopan', kind: 'flag', group: 'systems', flag: 'stereopan', when: 'next' },   // review A7 (src/rvpan.js)
    { id: 'foesound', kind: 'flag', group: 'systems', flag: 'foesound', when: 'now' },   // review A6 (src/rvsound.js)
    { id: 'loglines', kind: 'flag', group: 'systems', flag: 'radiolog', when: 'now' },   // review A5 (src/rvlog.js)
    { id: 'autopause', kind: 'flag', group: 'systems', flag: 'autopause', when: 'now' },   // review A4 (src/rvpause.js)
    { id: 'keepstick', kind: 'flag', group: 'systems', flag: 'keepstick', when: 'now' },   // review A3 (src/rvstick.js): cinematics once a save, a recap after; radio scenes wait while he is hit
    { id: 'talkless', kind: 'flag', group: 'systems', flag: 'talkless', when: 'now' },   // review A2 (src/rvtalk.js): the opening seen once, Esc skip on the hints, Enter held skips a talk
    { id: 'rightwords', kind: 'flag', group: 'foes', flag: 'rightwords', when: 'next' },   // review A1 (src/rvwords.js): the lean 1.1's duel is spoken of as three fighters   // card spacegame-m1-duel-test: Mission 1's ambush is three fighters that duel him (src/campduel.js)
    { id: 'foedog', kind: 'flag', group: 'foes', flag: 'foedog', when: 'now' },   // card space-game-fluid-flight: the hostile fighters dogfight the ship he flies (attack runs, breaks, jinks)
    { id: 'enemyfly', group: 'foes', root: 'CAMP', path: 'enemyFly.on', min: 0, max: 1, step: 1, unit: '', when: 'now' },
    { id: 'piratetough', group: 'foes', root: 'CAMP', path: 'alien.pirateToughness', min: 0, max: 3, step: 0.05, unit: 'x', when: 'next' },
    { id: 'piratecount', group: 'foes', root: 'CAMP', path: 'alien.pirateCount', min: 1, max: 4, step: 0.5, unit: 'x', when: 'next' },
    { id: 'enemycount', group: 'foes', root: 'CAMP', path: 'alien.count', min: 1, max: 4, step: 0.5, unit: 'x', when: 'next' },
    { id: 'cockpitrate', group: 'cockpit', root: 'CAMP', path: 'cockpit.rateK', min: 0.25, max: 8, step: 0.25, unit: 'x', when: 'now' },
    { id: 'cockpitturnease', group: 'cockpit', root: 'CAMP', path: 'cockpit.turnEase', min: 0, max: 400, step: 10, unit: 'ms', when: 'now' }, // card space-game-look3d-smooth-bank: how long the flown fighter's turn takes to ease out after the key is released: 0 is the old dead stop
    { id: 'turretarc', group: 'cockpit', root: 'CAMP', path: 'cockpit.turretArc', min: 0, max: 360, step: 5, unit: 'deg', when: 'now' }, // card space-game-fighter-guns-as-turrets: the gun arc, 0 is off
    { id: 'quickbeat', group: 'cockpit', root: 'CAMP', path: 'cockpit.quickBeat', min: 0, max: 4, step: 1, unit: '', when: 'now' },   // card space-game-quick-mission-loop: where a quick Mission 1 restarts (0 launch, 1 probe, 2 distress, 3 ambush, 4 leader)
    { id: 'cockpitaim', group: 'cockpit', root: 'CAMP', path: 'cockpit.aimCone', min: 0, max: 180, step: 1, unit: 'deg', when: 'now' },       // card space-game-fly-fighter-aim-help: the auto-target's cone, the slider: 0 is no help (the nose is the aim), 20 is the default, 30 the widest (src/campcockpitaim.js)
    { id: 'cockpitmend', group: 'cockpit', root: 'CAMP', path: 'cockpit.mend', min: 0, max: 10, step: 0.5, unit: '%/s', when: 'now' },     // card space-game-b12-c8-cruiser-mends-slow: percent of the flown hull the cruiser mends a second while he is within 700 px of her; 0 is off (src/campcockpitmend.js)
    { id: 'slowmend', kind: 'flag', group: 'cockpit', flag: 'slowmend', when: 'now' },   // Troy, 21 Dec 2026: beside the cruiser the fighter he flies mends as a slow trickle, and a hurt hull is mended in the hangar, which takes time (src/campcockpitmend.js, src/campdock0.js); off: the three rows under it do nothing
    { id: 'mendflown', group: 'cockpit', root: 'CAMP', path: 'mend.flownSecs', min: 10, max: 180, step: 5, unit: 's', when: 'now' },           // s the cruiser takes to mend a whole hull of the fighter he flies, beside her
    { id: 'mendflowndelay', group: 'cockpit', root: 'CAMP', path: 'mend.flownDelay', min: 0, max: 15000, step: 500, unit: 'ms', when: 'now' }, // ms after a hit on him before that trickle runs again
    { id: 'dockfix', group: 'cockpit', root: 'CAMP', path: 'repair.dockSecs', min: 2, max: 60, step: 1, unit: 's', when: 'now' },               // s the hangar takes to mend a whole hull of his, with ore (a part takes its share)
    // card space-game-fighter-auto-target (Troy, 4 Dec 2026): the flown fighter picks a target for him (the bracket), and Space shots lean toward the lead point inside the cone by the strength; three rows, each at once
    { id: 'cockpitauto', kind: 'flag', group: 'cockpit', flag: 'cockpitauto', when: 'now' },
    { id: 'aimspeed', group: 'cockpit', root: 'CAMP', path: 'cockpit.aimSpeed', min: 0, max: 2, step: 0.05, unit: 'x', when: 'now' },   // card space-game-fighter-turret-aim: a helped shot flies at this times the cruiser turrets' shot speed (1 = theirs; 0 = the plain shot's)
    { id: 'cockpitassist', group: 'cockpit', root: 'CAMP', path: 'cockpit.assist', min: 0, max: 1, step: 0.1, unit: 'x', when: 'now' },
    { id: 'starthale', kind: 'flag', group: 'cockpit', flag: 'starthale', when: 'now' },   // card space-game-start-as-hale-launch-from-cruiser: a battle begins with Hale's stick (a battle started after the switch)
    { id: 'matchspeed', kind: 'flag', group: 'cockpit', flag: 'matchspeed', when: 'now' },   // card space-game-match-target-speed: the flown fighter eases to the targeted hostile's velocity while he flies with it
    { id: 'matchrate', group: 'cockpit', root: 'CAMP', path: 'cockpit.matchRate', min: 0, max: 6, step: 0.1, unit: '1/s', when: 'now' },
    { id: 'matchangle', group: 'cockpit', root: 'CAMP', path: 'cockpit.matchAngle', min: 10, max: 180, step: 5, unit: 'deg', when: 'now' },
    { id: 'targetbars', kind: 'flag', group: 'cockpit', flag: 'targetbars', when: 'now' },   // card space-game-target-bars-under-mine: the target's bars under his own, in every battle (off until Troy says yes)
    { id: 'labbars', kind: 'flag', group: 'cockpit', flag: 'labbars', when: 'now' },   // the same, in the Flight Lab (off)
    { id: 'wingtalk', kind: 'flag', group: 'cockpit', flag: 'wingtalk', when: 'now' },   // card space-game-wingmen-talk-back: Noor and Pim talk back, in every battle and the ready room (off until Troy says yes)
    { id: 'labwings', kind: 'flag', group: 'cockpit', flag: 'labwings', when: 'now' },   // the same, in the Flight Lab (on)
    { id: 'fightradio', kind: 'flag', group: 'cockpit', flag: 'fightradio', when: 'now' },   // card orch-fight-radio: quick calls in a dogfight (src/campfightradio.js)
    { id: 'fightvoice', kind: 'flag', group: 'cockpit', flag: 'fightvoice', when: 'now' },   // card run-fight-voices: the same calls in the pilots' recorded voices (src/campfightvoice.js)
    { id: 'missionmusic', kind: 'flag', group: 'cockpit', flag: 'missionmusic', when: 'now' },   // card run-mission-music: music under the flying, and another for a fight (src/missionmusic.js)
    { id: 'weapontiers', kind: 'flag', group: 'cockpit', flag: 'weapontiers', when: 'now' },   // card space-game-weapon-ladder: the gun ladder in every battle (off until Troy says yes)
    { id: 'labtiers', kind: 'flag', group: 'cockpit', flag: 'labtiers', when: 'now' },   // the gun ladder in the Flight Lab (off)
    { id: 'ladderstep', group: 'cockpit', root: 'CAMP', path: 'ladder.step', min: 1, max: 4, step: 0.1, unit: 'x', when: 'now' },
    { id: 'ladderkills', group: 'cockpit', root: 'CAMP', path: 'ladder.kills', min: 1, max: 40, step: 1, unit: 'kills', when: 'now' },
    { id: 'ladderset', group: 'cockpit', root: 'CAMP', path: 'ladder.set', min: 0, max: 5, step: 1, unit: '', when: 'now' },
    { id: 'cockpitautorange', group: 'cockpit', root: 'CAMP', path: 'cockpit.autoRange', min: 500, max: 100000, step: 1000, unit: 'px', when: 'now' },
    { id: 'cockpitaimk', group: 'cockpit', root: 'CAMP', path: 'cockpit.aimK', min: 0.05, max: 2, step: 0.01, unit: 'x', when: 'now' },     // and the damage of a shot the help sent, times the flown gun's own (0.32: it hits about three times as many of its shots)
    { id: 'cockpitturrets', group: 'cockpit', root: 'CAMP', path: 'cockpit.turrets', derive: 'cockpitturrets', min: 0, max: 1, step: 1, unit: '', when: 'now' },
    // the cruiser
    { id: 'shieldsize', group: 'ship', root: 'CAMP', path: 'carrier.shield', min: 30, max: 600, step: 10, unit: 'points', when: 'now' },
    { id: 'shieldmend', group: 'ship', root: 'CAMP', path: 'power.shields.regen', of: 2, min: 0, max: 30, step: 0.5, unit: 'a second', when: 'now' },
    { id: 'emergencyore', group: 'ship', root: 'CAMP', path: 'emergency.ore', min: 0, max: 400, step: 5, unit: 'ore', when: 'now' },                // card space-game-keys2-cruiser: what Emergency shields costs
    { id: 'emergencycool', group: 'ship', root: 'CAMP', path: 'emergency.cooldown', min: 0, max: 120000, step: 1000, unit: 'ms', when: 'now' },       // and how long before it can be given again
    // the guns: the turrets, the missiles, the charge the turrets draw
    { id: 'turretdamage', group: 'guns', root: 'CAMP', path: 'carrier.pd', min: 1, max: 40, step: 1, unit: '', when: 'now' },
    { id: 'turretdelay', group: 'guns', root: 'CAMP', path: 'carrier.pdDelay', min: 100, max: 2000, step: 50, unit: 'ms', when: 'now' },
    { id: 'sensorrange', group: 'guns', root: 'CAMP', path: 'sensor.range', min: 0, max: 20000, step: 500, unit: 'px', when: 'now' },
    { id: 'turretreach', group: 'guns', root: 'CAMP', path: 'carrier.pdRange', min: 150, max: 1500, step: 50, unit: 'px', when: 'now' },
    { id: 'missilecount', group: 'guns', root: 'CAMP', path: 'missile.magazine', min: 0, max: 12, step: 1, unit: '', when: 'next' },
    { id: 'missilereload', group: 'guns', root: 'CAMP', path: 'missile.reload', min: 2000, max: 60000, step: 1000, unit: 'ms', when: 'now' },    // the BUILD time of a missile now (card space-game-missiles-cost-ore)
    { id: 'missilecost', group: 'guns', root: 'CAMP', path: 'missile.cost', min: 0, max: 100, step: 5, unit: 'ore', when: 'now' },               // what a missile costs to build; 0: free
    { id: 'lasertank', group: 'guns', root: 'CAMP', path: 'tank.max', min: 20, max: 400, step: 10, unit: '', when: 'now' },
    { id: 'laserrefill', group: 'guns', root: 'CAMP', path: 'tank.refill', of: 2, min: 1, max: 40, step: 1, unit: 'a second', when: 'now' },
    // the wing and the ships you escort
    { id: 'fighterhull', group: 'wing', root: 'CAMP', path: 'fighter.hp', min: 6, max: 200, step: 2, unit: '', when: 'next' },
    { id: 'fighterdamage', group: 'wing', root: 'CAMP', path: 'fighter.damage', min: 1, max: 40, step: 1, unit: '', when: 'now' },
    { id: 'autocollect', group: 'wing', root: 'CAMP', path: 'autoCollect.range', min: 0, max: 3000, step: 100, unit: 'px', when: 'now' },   // card space-game-fighters-auto-collect-ore: how far a guarding fighter that is not under fire goes for ore a dead ship left, from itself and from what it guards (0: they never go)
    { id: 'pilotleash', group: 'wing', root: 'CAMP', path: 'flight.leash', min: 0, max: 10000, step: 250, unit: 'px', when: 'now' },        // card space-game-pilot-chase-leash: how far from what it guards a pilot follows a runner before it breaks off and comes back (0: no leash, as it was)
    { id: 'repairbelow', group: 'wing', root: 'CAMP', path: 'repair.below', min: 0.05, max: 0.9, step: 0.05, unit: '', when: 'now' },     // card space-game-keys2-orders: the hull a pilot breaks off at and returns home by itself
    { id: 'repairtime', group: 'wing', root: 'CAMP', path: 'repair.time', min: 2, max: 90, step: 2, unit: 's', when: 'now' },                  // and the seconds its mend takes before it comes back out whole
    { id: 'convoyspeed', group: 'wing', root: 'CAMP', path: 'convoy.speedScale', min: 0.3, max: 3, step: 0.05, unit: 'x', when: 'next' },
    // what the radio tells you (card space-game-stray-n-rows: the numbers of src/campstray.js and src/campminer.js; each is read every tick, so a change is felt at once)
    { id: 'strayfar', group: 'wing', root: 'CAMPSTRAY', path: 'far', min: 300, max: 6000, step: 100, unit: 'px', when: 'now' },            // how far the nearest ship you escort is before the radio says you are left behind (1500 px is 150 km on the HUD)
    { id: 'straygrace', group: 'wing', root: 'CAMPSTRAY', path: 'grace', min: 0, max: 30, step: 1, unit: 's', when: 'now' },              // how long she must have been that far before the first warning
    { id: 'strayagain', group: 'wing', root: 'CAMPSTRAY', path: 'again', min: 5, max: 120, step: 5, unit: 's', when: 'now' },             // and how long before it says so again while it lasts
    { id: 'minergone', group: 'wing', root: 'CAMPMINER', path: 'gone', min: 300, max: 3000, step: 100, unit: 'px', when: 'now' },         // the miner's call of mission 1.1: how far from the cruiser a pilot is to count as away
    { id: 'minernear', group: 'wing', root: 'CAMPMINER', path: 'near', min: 300, max: 3000, step: 100, unit: 'px', when: 'now' },         // and how near the miner he must be to count as away at him
    { id: 'minerwait', group: 'wing', root: 'CAMPMINER', path: 'wait', min: 0, max: 10, step: 0.5, unit: 's', when: 'now' },              // how long the price line waits after the first pilot is seen away (so three sent together are counted together)
    { id: 'haulgap', group: 'wing', root: 'CAMP', path: 'l13.gapFar', min: 300, max: 4000, step: 100, unit: 'px', when: 'now' },                // card space-game-13-radio-lines: how far the last hauler may be behind the next one before the radio says so (the haulers leave 12 s apart: 744 px)
    // the enemy
    { id: 'baittboats', group: 'foes', root: 'CAMP', path: 'levels.1.missions.0.waves.2.ships.tboat', min: 0, max: 8, step: 1, unit: 'ships', when: 'now' },  // the THIRD wave of mission 1.1 (the bait: it goes for the transport ten seconds after the miner's call): its torpedo boats. The wave reads its ships when it comes, so a change is felt unless it has come
    { id: 'baitskiffs', group: 'foes', root: 'CAMP', path: 'levels.1.missions.0.waves.2.ships.skiff', min: 0, max: 8, step: 1, unit: 'ships', when: 'now' },  // and its skiffs
    { id: 'contactdrones', group: 'foes', root: 'CAMP', path: 'levels.1.missions.2.waves.5.ships.drone', min: 0, max: 6, step: 1, unit: 'ships', when: 'now' },     // the drones of FIRST CONTACT in 1.3 (card space-game-13-all-haulers-savable; the wave reads it when it comes, so a change is felt if the wave has not come yet)
    { id: 'contactgunships', group: 'foes', root: 'CAMP', path: 'levels.1.missions.2.waves.5.ships.gunship', min: 0, max: 6, step: 1, unit: 'ships', when: 'now' }, // and its gunships, the ships that killed the lead hauler
    { id: 'enemyhull', group: 'foes', root: 'CAMP', path: 'alien.hpScale', min: 0.2, max: 5, step: 0.1, unit: 'x', when: 'next' },
    { id: 'labhp', group: 'foes', root: 'CAMPLAB', path: 'feel.hp', min: 0.1, max: 5, step: 0.1, unit: 'x', when: 'now' },       // THE FLIGHT LAB's enemy feel (src/camplab.js; card space-game-flight-lab): hull,
    { id: 'labspeed', group: 'foes', root: 'CAMPLAB', path: 'feel.speed', min: 0.2, max: 3, step: 0.1, unit: 'x', when: 'now' },
    { id: 'labturn', group: 'foes', root: 'CAMPLAB', path: 'feel.turn', min: 0.2, max: 3, step: 0.1, unit: 'x', when: 'now' },
    { id: 'labrate', group: 'foes', root: 'CAMPLAB', path: 'feel.rate', min: 0.2, max: 5, step: 0.1, unit: 'x', when: 'now' },
    { id: 'labdmg', group: 'foes', root: 'CAMPLAB', path: 'feel.dmg', min: 0, max: 5, step: 0.1, unit: 'x', when: 'now' },
    { id: 'labshot', group: 'foes', root: 'CAMPLAB', path: 'feel.shot', min: 0.3, max: 3, step: 0.1, unit: 'x', when: 'now' },
    { id: 'enemytough', group: 'foes', root: 'CAMP', path: 'alien.toughness', min: 0.5, max: 3, step: 0.05, unit: 'x', when: 'next' },   // card space-game-enemies-tougher-nimbler: times the hull of the hostile fighters (raider, drone, skiff, cutter); 1 is as before
    { id: 'enemyagile', group: 'foes', root: 'CAMP', path: 'alien.agility', min: 0.5, max: 2.5, step: 0.05, unit: 'x', when: 'next' },   // card space-game-enemies-tougher-nimbler: times how fast those fighters turn and slide sideways; 1 is as before
    { id: 'enemydamage', group: 'foes', root: 'CAMP', path: 'alien.damageScale', min: 0.2, max: 5, step: 0.1, unit: 'x', when: 'next' },
    // time
    { id: 'pace', group: 'time', root: 'CAMP', path: 'pace.scale', min: 0.4, max: 1.6, step: 0.05, unit: 'x', when: 'next' },
    { id: 'fightpace', group: 'time', root: 'CAMP', path: 'pace.fight', min: 0.25, max: 1, step: 0.05, unit: 'x', when: 'now' },     // how fast the small ships fly and fire while a foe is near (card space-game-slower-fights); 1 is as fast as they travel
    { id: 'sharpon', group: 'time', root: 'CAMP', path: 'sharp.on', min: 0, max: 1, step: 1, unit: '', when: 'next' },
    { id: 'sharphires', group: 'time', root: 'CAMP', path: 'sharp.hires', min: 0, max: 1, step: 1, unit: '', when: 'now' },
    { id: 'sharpres', group: 'time', root: 'CAMP', path: 'sharp.res', min: 1, max: 3, step: 1, unit: 'x', when: 'now' },
    { id: 'sharpwide', group: 'time', root: 'CAMP', path: 'sharp.wide', min: 0, max: 6, step: 1, unit: 'steps', when: 'next' },
    { id: 'targetrestart', group: 'foes', root: 'CAMP', path: 'target.restart', min: 500, max: 10000, step: 500, unit: 'ms', when: 'now' }, // how long a pause with no press of ] is before the next press starts again from the nearest hostile (card space-game-keys4-onekey)
    { id: 'marktime', group: 'time', root: 'CAMP', path: 'mark.show', min: 500, max: 10000, step: 500, unit: 'ms', when: 'now' },   // how long the squares on the pilots and on the target held stay before they fade (card space-game-pilot-squares-fade)
    { id: 'peekhold', group: 'time', root: 'CAMP', path: 'peek.hold', min: 0, max: 10000, step: 250, unit: 'ms', when: 'now' },       // card space-game-pick-peek: how long the camera stays on a picked ship that was off the screen
    { id: 'peekglide', group: 'time', root: 'CAMP', path: 'peek.glide', min: 100, max: 2000, step: 50, unit: 'ms', when: 'now' },     // and how long each glide takes, out and back
    { id: 'peekzoom', group: 'time', root: 'CAMP', path: 'peek.zoom', min: 0.2, max: 1.6, step: 0.05, unit: 'x', when: 'now' },       // the least zoom a peek is made at (a readable ship)
    { id: 'wavetime', group: 'time', root: 'CAMP', path: 'time.waves', min: 0.25, max: 3, step: 0.05, unit: 'x', when: 'now' },
    { id: 'startzoom', group: 'time', root: 'CAMPZOOM', path: 'view.startPresses', min: 0, max: 12, step: 1, unit: 'presses', when: 'next' },
    // the ships on the screen (card space-game-ships-bigger): the least size a ship is drawn at when the view is out, a fighter's in px and the capital ships' as a multiple of it; only the picture, nothing in the fight
    { id: 'leastfighter', group: 'view', root: 'CAMPZOOM', path: 'view.leastSmall', min: 0, max: 60, step: 1, unit: 'px', when: 'now' },     // a fighter's least length on the screen (22 px long at close zoom; 0 = true scale: the ship shrinks with the camera, the default since 2 Dec 2026); the ships between it and the cruiser grow in proportion
    { id: 'flowntop', kind: 'flag', group: 'view', flag: 'flowntop', when: 'now' },   // My fighter over friendly ships (card space-game-night-critic2-12dec, src/campflowntop.js)
    { id: 'leastclass', group: 'view', root: 'CAMPZOOM', path: 'view.leastClass', min: 1, max: 8, step: 0.05, unit: 'x', when: 'now' },    // the cruiser's and every capital ship's least size as a multiple of a fighter's (card space-game-ships-bigger-proportions: at least 3, so the cruiser still reads as the big ship); 1 keeps no proportion
    { id: 'cockpitzoom', group: 'view', root: 'CAMPZOOM', path: 'view.cockpit', min: 1, max: 5, step: 0.1, unit: 'x', when: 'now' },                              // how many times closer the view is while he flies a pilot's fighter (card space-game-fly-fighter-l2; 3 is the Long Haul's own 1.0 from the start zoom; 1 is no change)
    { id: 'sayhold', group: 'view', root: 'CAMP', path: 'sayhold.ms', min: 0, max: 15000, step: 500, unit: 'ms', when: 'now' },             // card space-game-price-line-held: how long a kept radio line (the miner's call, the price of answering it, the stray ship's warning) stays up before another radio line may replace it; 0: none is kept
    // the ore
    { id: 'orerock', group: 'ore', root: 'CAMP', path: 'ore.rock', min: 5, max: 100, step: 5, unit: 'ore', when: 'next' },
    { id: 'miningrate', group: 'ore', root: 'CAMP', path: 'laser.dps', min: 1, max: 60, step: 1, unit: 'a second', when: 'now' },
    { id: 'repairprice', group: 'ore', root: 'CAMP', path: 'mend.hullOre', min: 5, max: 400, step: 5, unit: 'ore a hull', when: 'now' },          // card space-game-repair-with-ore: the cruiser's whole hull, mended in space (the dock takes half)
    { id: 'wardprice', group: 'ore', root: 'CAMP', path: 'mend.wardPoint', min: 0, max: 2, step: 0.05, unit: 'ore a point', when: 'now' },     // a ship you protect
    { id: 'fightermend', group: 'ore', root: 'CAMP', path: 'repair.ore', min: 0, max: 50, step: 1, unit: 'ore', when: 'now' },                  // a landed fighter's mend (none: twice the time)
    // the switches (each turns a whole system off, as if it were not in the mission; autofire turns one on)
    { id: 'radiofx', kind: 'flag', group: 'systems', flag: 'radiofx', when: 'now' },   // the radio sound on the characters' voices (card space-game-chatter-radio-fx)
    { id: 'hitmark', kind: 'flag', group: 'systems', flag: 'hitmark', when: 'now' },   // Hit tick and hit mark for my shots (card space-game-night-feel-12dec, src/campjuicehit.js)
    { id: 'ctlbanner', kind: 'flag', group: 'systems', flag: 'ctlbanner', when: 'now' },   // the banner when the stick changes hands (card space-game-control-changes-clear)
    { id: 'hitshove', kind: 'flag', group: 'systems', flag: 'hitshove', when: 'now' },   // The view shoves away from a hit on me (card space-game-night-polish-12dec, src/campjuiceshove.js)
    { id: 'starsfade', kind: 'flag', group: 'systems', flag: 'starsfade', when: 'now' },   // the stars thin out as the view zooms out (card space-game-stars-fade-zoomed-out)
    { id: 'enginehum', kind: 'flag', group: 'systems', flag: 'enginehum', when: 'now' },   // Engine hum and brake hiss (card space-game-night-feel-12dec, src/campjuiceengine.js)
    { id: 'puffscale', group: 'systems', root: 'CAMPFX', path: 'puff.scale', min: 0, max: 3, step: 0.1, unit: 'x', when: 'now' },   // the thrust puffs' size (card space-game-thrust-puffs-in-scale): a multiplier of the in-scale size, 1 as set, 0 = no puffs
    { id: 'waypoint', kind: 'flag', group: 'systems', flag: 'waypoint', when: 'now' },   // a click on empty space drops a waypoint (card space-game-click-waypoint)
    { id: 'foetell', kind: 'flag', group: 'systems', flag: 'foetell', when: 'now' },   // Glint before a hostile fires at me (card space-game-night-feel-12dec, src/campjuicetell.js)
    { id: 'radiostrength', group: 'systems', root: 'CAMP', path: 'radio.strength', min: 0, max: 1, step: 0.05, unit: 'x', when: 'now' },
    { id: 'cardsting', kind: 'flag', group: 'systems', flag: 'cardsting', when: 'now' },   // Sting as the win or lost card comes up (card space-game-night-round4-12dec, src/campjuicesting.js)
    { id: 'distress', kind: 'flag', group: 'systems', flag: 'distress', when: 'next' },
    { id: 'nearmiss', kind: 'flag', group: 'systems', flag: 'nearmiss', when: 'now' },   // Near miss whoosh and streak (card space-game-night-feel-12dec, src/campjuicemiss.js)
    { id: 'dockfly', kind: 'flag', group: 'systems', flag: 'dockfly', when: 'now' },
    // THE ONE-FIGHT FEEL TEST (card space-game-one-fight-feel-test, src/camponefight.js): its three switches and its feedback switches, a group of their own after the ship sizes. They act only in a lab battle opened with ?lab=1&onefight=1
    { id: 'fightfeel', kind: 'flag', group: 'cockpit', flag: 'fightfeel', when: 'next' },   // the one-fight test's keepers in every mission while he flies a fighter (src/camponefight.js, the fold-in; Troy, 25 Dec 2026)
    { id: 'sparks', kind: 'flag', group: 'cockpit', flag: 'sparks', when: 'now' },   // SPARKS, the master (src/campsparks.js; Troy, 26 Dec 2026): under the fight feel; its five rows follow
    { id: 'spcore', kind: 'flag', group: 'cockpit', flag: 'spcore', when: 'now' },
    { id: 'spmult', kind: 'flag', group: 'cockpit', flag: 'spmult', when: 'now' },
    { id: 'spfeed', kind: 'flag', group: 'cockpit', flag: 'spfeed', when: 'now' },
    { id: 'sparc', kind: 'flag', group: 'cockpit', flag: 'sparc', when: 'now' },
    { id: 'spweak', kind: 'flag', group: 'cockpit', flag: 'spweak', when: 'now' },
    { id: 'm11easy', kind: 'flag', group: 'cockpit', flag: 'm11easy', when: 'now' },   // MISSION 1.1, EASY KILLS (src/m11easy.js; Troy, 26 Dec 2026)
    { id: 'spbank', kind: 'flag', group: 'cockpit', flag: 'spbank', when: 'now' },   // THE SIX (src/campsix.js; Troy, 26 Dec 2026): six more rows under the sparks master, and the shake's own switch
    { id: 'sproles', kind: 'flag', group: 'cockpit', flag: 'sproles', when: 'now' },
    { id: 'spbuild', kind: 'flag', group: 'cockpit', flag: 'spbuild', when: 'now' },
    { id: 'spgraze', kind: 'flag', group: 'cockpit', flag: 'spgraze', when: 'now' },
    { id: 'sppunch', kind: 'flag', group: 'cockpit', flag: 'sppunch', when: 'now' },
    { id: 'spshake', kind: 'flag', group: 'cockpit', flag: 'spshake', when: 'now' },
    { id: 'spwing', kind: 'flag', group: 'cockpit', flag: 'spwing', when: 'now' },
    { id: 'spteach', kind: 'flag', group: 'cockpit', flag: 'spteach', when: 'now' },   // TEACH SPARKS (src/campsparkteach.js; Troy, 26 Dec 2026): the first-time freeze, the hint, the waiting sparks' line, the words on a collect. Off and on again: the lesson is given again
    { id: 'crewcompact', kind: 'flag', group: 'view', flag: 'crewcompact', when: 'now' },   // the crew tabs compact at the top left (src/campcrewtabs.js; Troy, 25 Dec 2026); off: the centre left, as they were
    { id: 'quiet', kind: 'flag', group: 'view', flag: 'quiet', when: 'now' },   // THE QUIET SCREEN, the master (src/campquiet.js; Troy, 26 Dec 2026); its five rows follow
    { id: 'qkeys', kind: 'flag', group: 'view', flag: 'qkeys', when: 'now' },
    { id: 'qstart', kind: 'flag', group: 'view', flag: 'qstart', when: 'now' },
    { id: 'qnums', kind: 'flag', group: 'view', flag: 'qnums', when: 'now' },
    { id: 'qfight', kind: 'flag', group: 'view', flag: 'qfight', when: 'now' },
    { id: 'qgoal', kind: 'flag', group: 'view', flag: 'qgoal', when: 'now' },
    { id: 'rvb', kind: 'flag', group: 'view', flag: 'rvb', when: 'now' },   // REVIEW, BATCH B, the master (src/rvb.js; Troy, 26 Dec 2026); its rows follow
    { id: 'rvbmark', kind: 'flag', group: 'view', flag: 'rvbmark', when: 'now' },
    { id: 'rvbfly', kind: 'flag', group: 'view', flag: 'rvbfly', when: 'now' },
    { id: 'rvbtext', kind: 'flag', group: 'view', flag: 'rvbtext', when: 'now' },
    { id: 'rvbtextsize', group: 'view', root: 'CAMP', path: 'rvb.textSize', min: 1, max: 1.3, step: 0.05, unit: 'x', when: 'now' },   // B3: the Text size as a number (1 leaves it to Options)
    { id: 'rvbhull', kind: 'flag', group: 'view', flag: 'rvbhull', when: 'now' },
    { id: 'aimcone', kind: 'flag', group: 'view', flag: 'aimcone', when: 'now' },   // B5: THE SIM
    { id: 'rvbaimdeg', group: 'view', root: 'CAMP', path: 'rvb.aimCone', min: 20, max: 160, step: 5, unit: 'deg', when: 'now' },
    { id: 'rvbview', kind: 'flag', group: 'view', flag: 'rvbview', when: 'now' },
    { id: 'rvbfix', kind: 'flag', group: 'view', flag: 'rvbfix', when: 'now' },
    { id: 'oftail', kind: 'flag', group: 'onefight', flag: 'oftail', when: 'now' },
    { id: 'ofbig', kind: 'flag', group: 'onefight', flag: 'ofbig', when: 'now' },
    { id: 'offlame', kind: 'flag', group: 'onefight', flag: 'offlame', when: 'now' },
    { id: 'ofpull', kind: 'flag', group: 'onefight', flag: 'ofpull', when: 'now' },
    { id: 'ofbigcar', kind: 'flag', group: 'onefight', flag: 'ofbigcar', when: 'now' },
    { id: 'ofends', kind: 'flag', group: 'onefight', flag: 'ofends', when: 'now' },
    { id: 'ofwing', kind: 'flag', group: 'onefight', flag: 'ofwing', when: 'now' },
    { id: 'ofcruiser', kind: 'flag', group: 'onefight', flag: 'ofcruiser', when: 'now' },
    { id: 'ofdrones', kind: 'flag', group: 'onefight', flag: 'ofdrones', when: 'now' },
    { id: 'ofyours', kind: 'flag', group: 'onefight', flag: 'ofyours', when: 'now' },
    { id: 'ofcover', kind: 'flag', group: 'onefight', flag: 'ofcover', when: 'now' },
    { id: 'ofself', kind: 'flag', group: 'onefight', flag: 'ofself', when: 'now' },
    { id: 'ofraid', kind: 'flag', group: 'onefight', flag: 'ofraid', when: 'now' },
    { id: 'ofhurt', kind: 'flag', group: 'onefight', flag: 'ofhurt', when: 'now' },
    { id: 'ofmend', kind: 'flag', group: 'onefight', flag: 'ofmend', when: 'now' },
    { id: 'ofmayday', kind: 'flag', group: 'onefight', flag: 'ofmayday', when: 'now' },
    { id: 'ofbuild', kind: 'flag', group: 'onefight', flag: 'ofbuild', when: 'now' },
    { id: 'ofscore', kind: 'flag', group: 'onefight', flag: 'ofscore', when: 'now' },
    { id: 'ofcammode', group: 'onefight', root: 'CAMPOF', path: 'cam.mode', min: 0, max: 2, step: 1, unit: '', when: 'now' },
    { id: 'ofvance', kind: 'flag', group: 'onefight', flag: 'ofvance', when: 'now' },
    { id: 'ofzvkill', kind: 'flag', group: 'onefight', flag: 'ofzvkill', when: 'now' },
    { id: 'ofgun', kind: 'flag', group: 'onefight', flag: 'ofgun', when: 'now' },
    { id: 'ofhit', kind: 'flag', group: 'onefight', flag: 'ofhit', when: 'now' },
    { id: 'ofdamage', kind: 'flag', group: 'onefight', flag: 'ofdamage', when: 'now' },
    { id: 'ofkill', kind: 'flag', group: 'onefight', flag: 'ofkill', when: 'now' },
    { id: 'ofrun', kind: 'flag', group: 'onefight', flag: 'ofrun', when: 'now' },
    { id: 'oftell', kind: 'flag', group: 'onefight', flag: 'oftell', when: 'now' },
    { id: 'ofcam', kind: 'flag', group: 'onefight', flag: 'ofcam', when: 'now' },
    { id: 'killconfirm', kind: 'flag', group: 'systems', flag: 'killconfirm', when: 'now' },   // Kill confirm: notes, kick and streak pips (card space-game-night-feel-12dec, src/campjuicekill.js)
    { id: 'reticles', kind: 'flag', group: 'view', flag: 'reticles', when: 'now' },
    { id: 'fightmarks', kind: 'flag', group: 'view', flag: 'fightmarks', when: 'now' },   // card orch-fight-radio: no corner boxes round the ships that leave a stream in a dogfight (src/campfightmarks.js)
    { id: 'turnjets', kind: 'flag', group: 'view', flag: 'turnjets', when: 'now' },
    { id: 'turnjetsize', group: 'view', root: 'CAMP', path: 'turnjets.size', min: 0.5, max: 2, step: 0.1, when: 'now' },
    { id: 'wreckage', kind: 'flag', group: 'view', flag: 'wreckage', when: 'now' },   // Wreckage when a ship dies (card space-game-night-round4-12dec, src/campjuicewreck.js)
    { id: 'heading', kind: 'flag', group: 'view', flag: 'heading', when: 'now' },
    { id: 'hullsmoke', kind: 'flag', group: 'view', flag: 'hullsmoke', when: 'now' },   // Smoke from a badly hurt fighter (card space-game-night-critic2-12dec, src/campjuicesmoke.js)
    { id: 'mapwrecks', kind: 'flag', group: 'view', flag: 'mapwrecks', when: 'now' },   // Crosses on the map where ships died (card space-game-critic3-12dec, src/campjuicemapwreck.js)
    { id: 'headmarker', group: 'view', root: 'CAMP', path: 'heading.marker', min: 0, max: 1, step: 1, when: 'now' },
    { id: 'headsize', group: 'view', root: 'CAMP', path: 'heading.size', min: 0.5, max: 2, step: 0.1, when: 'now' },
    { id: 'shieldflash', kind: 'flag', group: 'view', flag: 'shieldflash', when: 'now' },   // Fighter shield flash on a hit (card space-game-night-round4-12dec, src/campjuiceshield.js)
    { id: 'healthbars', kind: 'flag', group: 'view', flag: 'healthbars', when: 'now' },
    { id: 'hitflash', kind: 'flag', group: 'view', flag: 'hitflash', when: 'now' },
    { id: 'hurtedge', kind: 'flag', group: 'view', flag: 'hurtedge', when: 'now' },   // Red edge glow on a hull hit (card space-game-night-round4-12dec, src/campjuiceedge.js)
    { id: 'hitring', kind: 'flag', group: 'view', flag: 'hitring', when: 'now' },
    { id: 'circles', kind: 'flag', group: 'view', flag: 'circles', when: 'now' },
    { id: 'boltsteer', group: 'cockpit', root: 'CAMP', path: 'cockpit.boltSteer', min: 0, max: 400, step: 10, unit: '', when: 'now' },   // card space-game-aim-assist-stronger: degrees a second his bolts turn toward the selected target (0: off)
    { id: 'boltcone', group: 'cockpit', root: 'CAMP', path: 'cockpit.boltCone', min: 0, max: 90, step: 5, unit: '', when: 'now' },   // the cone, in degrees, inside which a bolt steers
    { id: 'forgive', group: 'cockpit', root: 'CAMP', path: 'cockpit.forgive', min: 0, max: 2, step: 0.1, unit: 'x', when: 'now' },   // times the selected enemy's radius added to the radius his bolts hit at (0: off)
    { id: 'lockmode', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockMode', min: 0, max: 1, step: 1, unit: '', when: 'now' },   // card space-game-night-lockon
    { id: 'locktime', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockTime', min: 0.05, max: 1, step: 0.05, unit: 's', when: 'now' },   // card space-game-night-lockon
    { id: 'lockmax', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockMax', min: 1, max: 12, step: 1, unit: '', when: 'now' },   // card space-game-night-lockon
    { id: 'lockcone', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockCone', min: 10, max: 90, step: 5, unit: '', when: 'now' },   // card space-game-night-lockon
    { id: 'lockdmg', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockDmg', min: 0.5, max: 10, step: 0.5, unit: 'x', when: 'now' },   // card space-game-night-lockon
    { id: 'lockhome', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockHome', min: 60, max: 720, step: 30, unit: '', when: 'now' },   // card space-game-night-lockon
    { id: 'zvolley', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvolley', min: 0, max: 1, step: 1, unit: '', when: 'now' },   // card space-game-z-volley
    { id: 'zvm1', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvM1', min: 0, max: 1, step: 1, unit: '', when: 'now' },   // card space-game-m1-rapid-loop note 7: 0 = Mission 1 is guns only while the story is on (no Z pulses, no PULSES line)
    { id: 'zvore', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvOre', min: 0, max: 10, step: 0.5, unit: 'ore', when: 'now' },   // card space-game-m1-rapid-loop note 9: the ore a pulse costs to recharge, by the trickle and at the dock (0 = free)
    { id: 'facetarget', group: 'cockpit', root: 'CAMP', path: 'cockpit.faceTarget', min: 0, max: 1, step: 1, unit: '', when: 'now' },   // card space-game-z-volley
    { id: 'zvcap', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvCap', min: 4, max: 60, step: 2, unit: '', when: 'now' },   // card space-game-z-volley
    { id: 'zvtrickle', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvTrickle', min: 0.2, max: 6, step: 0.1, unit: 's', when: 'now' },   // card space-game-z-volley
    { id: 'zvheavycost', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvHeavyCost', min: 1, max: 10, step: 1, unit: '', when: 'now' },   // card space-game-z-volley
    { id: 'zvheavydmg', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvHeavyDmg', min: 1, max: 10, step: 0.5, unit: 'x', when: 'now' },   // card space-game-z-volley
    { id: 'zvdmg', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvDmg', min: 0.5, max: 10, step: 0.5, unit: 'x', when: 'now' },   // card space-game-z-volley
    { id: 'zvspeed', group: 'cockpit', root: 'CAMP', path: 'cockpit.zvSpeed', min: 0.5, max: 3, step: 0.1, unit: 'x', when: 'now' },   // card space-game-z-volley
    { id: 'lockcool', group: 'cockpit', root: 'CAMP', path: 'cockpit.lockCool', min: 0, max: 5, step: 0.1, unit: 's', when: 'now' },   // card space-game-night-lockon
    { id: 'leadsize', group: 'cockpit', root: 'CAMP', path: 'cockpit.leadSize', min: 0.5, max: 3, step: 0.1, unit: 'x', when: 'now' },   // card space-game-bigger-lead-circle: the lead circle's size, drawn and lit angle together (1: the old size)
    { id: 'healthsize', group: 'view', root: 'CAMP', path: 'healthbars.size', min: 0.5, max: 2, step: 0.1, when: 'now' },
    { id: 'shieldback', kind: 'flag', group: 'view', flag: 'shieldback', when: 'now' },   // Ring when my shield is back (card space-game-night-critic2-12dec, src/campjuiceback.js)
    { id: 'alwaysring', kind: 'flag', group: 'view', flag: 'alwaysring', when: 'now' },
    { id: 'oreshot', kind: 'flag', group: 'view', flag: 'oreshot', when: 'now' },   // Ore flies to the cruiser (card run-ore-shot, src/camporefly.js)
    { id: 'wingtrails', kind: 'flag', group: 'view', flag: 'wingtrails', when: 'now' },   // Engine trails behind every fighter (card space-game-critic3-12dec, src/campjuicetrail.js)
    { id: 'shieldring', group: 'view', root: 'CAMP', path: 'heading.ring', min: 0, max: 2, step: 1, when: 'now' },
    { id: 'orderping', kind: 'flag', group: 'view', flag: 'orderping', when: 'now' },   // Ring on ships that take my order (card space-game-night-critic2-12dec, src/campjuiceping.js)
    { id: 'atkline', kind: 'flag', group: 'view', flag: 'atkline', when: 'now' },   // Thin red line to an attack target (card space-game-left-select-right-act, src/campatkline.js)
    { id: 'orderdone', kind: 'flag', group: 'view', flag: 'orderdone', when: 'now' },   // Ring and tick when a click order is done (card space-game-critic3-12dec, src/campjuicedone.js)
    { id: 'reticleunder', group: 'view', root: 'CAMP', path: 'reticle.under', min: 0, max: 60, step: 1, unit: 'px', when: 'now' },   // card space-game-reticles-only-when-tiny: a ship has a box only while it is shorter than this on the screen
    { id: 'tboats', kind: 'flag', group: 'systems', flag: 'tboats', when: 'next' },
    { id: 'rival', kind: 'flag', group: 'systems', flag: 'rival', when: 'next' },
    { id: 'repair', kind: 'flag', group: 'systems', flag: 'repair', when: 'now' },
    { id: 'clickord', kind: 'flag', group: 'systems', flag: 'clickord', when: 'now' },   // Click my ship, then its target (card space-game-hale-click-orders, src/campclickord.js)
    { id: 'rclick', kind: 'flag', group: 'systems', flag: 'rclick', when: 'now' },   // Left click selects, right click orders (card space-game-left-select-right-act, src/camprclick.js)
    { id: 'convoyorders', kind: 'flag', group: 'systems', flag: 'convoyorders', when: 'now' },
    { id: 'autofire', kind: 'flag', group: 'systems', flag: 'autofire', when: 'now' },
    { id: 'laser', kind: 'flag', group: 'systems', flag: 'laser', when: 'now' },
    { id: 'hints', kind: 'flag', group: 'systems', flag: 'hints', when: 'now' },
    { id: 'supply', kind: 'flag', group: 'systems', flag: 'supply', when: 'now' },     // card space-game-campaign-supply-ship: the call-in supply ship in other systems, OFF by default
    { id: 'pagedigit', kind: 'flag', group: 'systems', flag: 'pagedigit', when: 'now' }, // card space-game-page-hud-3: the digit instead of the initial inside the page HUD's rings
    { id: 'rearbay', kind: 'flag', group: 'systems', flag: 'rearbay', when: 'next' },   // card space-game-rear-dock-topdown: the launch and the docking from the cruiser's stern, in the flight's own view
    { id: 'cruiserlaunch', kind: 'flag', group: 'systems', flag: 'cruiserlaunch', when: 'next' },   // card space-game-cruiser-from-intro: the launch and the landing are Hale's fighter and the cruiser's own side bay (src/walkcruiser.js); off, the station's picture
    { id: 'cruisertitle', kind: 'flag', group: 'systems', flag: 'cruisertitle', when: 'next' },   // card space-game-briefing-title-on-cruiser: the title and the approach show the cruiser, not the orbital station (src/titlecruiser.js; the walk-in must be on)
    { id: 'walkin', kind: 'flag', group: 'systems', flag: 'walkin', when: 'next' }       // card space-game-walkin-spine: the walk-in scenes between the title and the cockpit (src/walkin.js); felt at the next start, win or loss
  ],
  state: { over: {}, snap: null, loaded: false }
};

const campTuneRow = id => CAMP_TUNE.rows.find(r => r.id === id) || null;
const campTuneRows = group => CAMP_TUNE.rows.filter(r => !group || r.group === group);
const campTuneIsFlag = row => !!row && row.kind === 'flag';

// where a row's number lives: its table and path
function campTuneRoot(name) { // the tables a row can live in: the Campaign's own (src/campaign.js), the flight view's zoom (src/campzoom.js), the radio's two rules' numbers (src/campstray.js, src/campminer.js: card space-game-stray-n-rows)
  if (name === 'CAMPSIZE') return typeof CAMPSIZE === 'object' ? CAMPSIZE : null;
  if (name === 'CAMPZOOM') return typeof CAMPZOOM === 'object' ? CAMPZOOM : null;
  if (name === 'CAMPLAB') return typeof CAMPLAB === 'object' ? CAMPLAB : null; // the Flight Lab's enemy feel (src/camplab.js)
  if (name === 'CAMPFX') return typeof CAMPFX === 'object' ? CAMPFX : null; // the cruiser's flight effects (src/campfeelfx.js): the thrust puffs' size
  if (name === 'CAMPOF') return typeof CAMPOF === 'object' ? CAMPOF : null; // the one-fight feel test's camera row (src/camponefight.js)
  if (name === 'CAMPSTRAY') return typeof CAMPSTRAY === 'object' ? CAMPSTRAY : null;
  if (name === 'CAMPMINER') return typeof CAMPMINER === 'object' ? CAMPMINER : null;
  return typeof CAMP === 'object' ? CAMP : null;
}
function campTuneSlot(row) { // { obj, key } of the row's number (the parent object and its key), or null when the table has no such place
  if (!row) return null;
  if (campTuneIsFlag(row)) { const C = campTuneRoot('CAMP'); return C && C.flags ? { obj: C.flags, key: row.flag } : null; }
  let obj = campTuneRoot(row.root); const parts = row.path.split('.');
  for (let i = 0; i < parts.length - 1 && obj; i++) obj = obj[parts[i]];
  return obj ? { obj, key: parts[parts.length - 1] } : null;
}
const campTuneDec = row => { const s = String(row.step || 1), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };
const campTuneRound = (row, v) => +(+v).toFixed(campTuneDec(row) + 3);

// the derived rows (card space-game-cruiser-feel-sliders): a row whose number is not what the table holds. read(): the number the row shows now; put(v, snap): write it into the table (the snapshot's own v, when v is the default and nothing it depends on has moved, puts the table's own number back exactly, so a reset is exact and nothing is rounded into the shipped table).
//   boostspeed  the boost's top speed in px/s: CAMP.boost.speed is a multiple of the top speed (1.57: 210 to about 330), so the row shows the product, and writing it divides by the top speed. The top speed's row holds it (holds: 'boostspeed'): when the top speed moves, the boost's px/s stays what it was.
//   startview   the flight's start zoom: the table's view.startOver is 0 (use the presses: six of them, 0.335) or the zoom wanted (src/campzoom.js campZoomDefault)
const CAMP_TUNE_DERIVE = {
  boostspeed: {
    read: () => CAMP.boost.speed * CAMP.carrier.speed,
    put: (v, s) => { const spd = CAMP.carrier.speed, d = CAMP_TUNE.state.snap && CAMP_TUNE.state.snap.cruiserspeed; CAMP.boost.speed = Math.abs(v - s.v) < 1e-6 && d && Math.abs(spd - d.v) < 1e-9 ? s.raw : v / spd; }
  },
  cockpitturrets: { // the cruiser's turrets while the player is in a fighter (CAMP.cockpit.turrets is 'auto' or 'off', a word): the row shows 1 for 'auto' and 0 for 'off' (card space-game-fly-fighter-l3)
    read: () => (CAMP.cockpit.turrets === 'auto' ? 1 : 0),
    put: (v, s) => { CAMP.cockpit.turrets = v >= 0.5 ? 'auto' : 'off'; }
  },
  sizefighter: { read: () => CAMPSIZE.live.fighter, put: (v, s) => { campSizeSet('fighter', v); } },   // the ships' sizes (src/campsizes.js): the number the row shows is the length itself
  sizeescort: { read: () => CAMPSIZE.live.escort, put: (v, s) => { campSizeSet('escort', v); } },
  sizecruiser: { read: () => CAMPSIZE.live.cruiser, put: (v, s) => { campSizeSet('cruiser', v); } },
  sizeall: { read: () => CAMPSIZE.live.all, put: (v, s) => { campSizeSet('all', v); } },
  startview: {
    read: () => (typeof campZoomDefault === 'function' ? campZoomDefault() : 0),
    put: (v, s) => { CAMPZOOM.view.startOver = Math.abs(v - s.v) < 1e-6 ? (s.raw || 0) : v; }
  }
};

// the snapshot: what the table held before any override went in, taken once (so every default is the table's own, whatever a mod or a test did to it before)
function campTuneSnap() {
  const S = CAMP_TUNE.state; if (S.snap) return S.snap;
  S.snap = {};
  CAMP_TUNE.rows.forEach(row => {
    const sl = campTuneSlot(row); if (!sl) return;
    const v = sl.obj[sl.key];
    if (row.derive) S.snap[row.id] = { v: CAMP_TUNE_DERIVE[row.derive].read(), arr: null, raw: v };   // a derived row: the number it shows is worked out from the table (the default is that number at the start), and the table's own number is kept to put back exactly
    else if (campTuneIsFlag(row)) S.snap[row.id] = { v: v === true, arr: null };
    else if (row.of != null && Array.isArray(v)) S.snap[row.id] = { v: v[row.of], arr: v.slice() };
    else S.snap[row.id] = { v, arr: null };
  });
  return S.snap;
}
function campTuneDefault(id) { const s = campTuneSnap()[id]; return s ? s.v : undefined; }
function campTuneValue(id) { const o = CAMP_TUNE.state.over; return Object.prototype.hasOwnProperty.call(o, id) ? o[id] : campTuneDefault(id); }
const campTuneChanged = id => Object.prototype.hasOwnProperty.call(CAMP_TUNE.state.over, id);
const campTuneCount = () => Object.keys(CAMP_TUNE.state.over).length;
const campTuneActive = () => campTuneCount() > 0;

// put a value into the live table (a scaled array: every pip moves with the one the row shows)
function campTunePut(row, v) {
  const sl = campTuneSlot(row), s = campTuneSnap()[row.id]; if (!sl || !s) return false;
  if (campTuneIsFlag(row)) { sl.obj[sl.key] = !!v; return true; }
  if (row.derive) { CAMP_TUNE_DERIVE[row.derive].put(v, s); return true; }
  if (s.arr) { const base = s.arr[row.of]; sl.obj[sl.key] = s.arr.map((x, i) => i === row.of ? v : base ? campTuneRound(row, x * v / base) : x); return true; }
  sl.obj[sl.key] = v; return true;
}
function campTuneClamp(row, v) {
  if (campTuneIsFlag(row)) return !!v;
  v = Number(v); if (!isFinite(v)) return campTuneDefault(row.id);
  return campTuneRound(row, Math.max(row.min, Math.min(row.max, Math.round((v - (row.from || 0)) / row.step) * row.step + (row.from || 0))));  // (a row may sit on a grid that is not the multiples of its step: row.from, the escorted ships' 40 is 1 more than a multiple of 3)
}
const campTuneSame = (row, a, b) => campTuneIsFlag(row) ? !!a === !!b : Math.abs(a - b) < (row.derive ? row.step / 2 : 1e-9); // (a derived row's default is worked out, 329.7 for 330: a value within half a step of it is the default)

function campTuneSet(id, v) {
  const row = campTuneRow(id); if (!row || !campTuneSnap()[id]) return null;
  const val = campTuneClamp(row, v), d = campTuneDefault(id);
  const same = campTuneSame(row, val, d);
  if (same) delete CAMP_TUNE.state.over[id]; else CAMP_TUNE.state.over[id] = val;
  campTunePut(row, same ? d : val);
  if (row.holds) { const h = campTuneRow(row.holds); if (h) campTunePut(h, campTuneValue(h.id)); } // the top speed moved: the boost's px/s stays what it was
  campTuneSave();
  return same ? campTuneRound(row, d) : val;
}
function campTuneStep(id, dir, big) {
  const row = campTuneRow(id); if (!row) return null;
  if (campTuneIsFlag(row)) return campTuneSet(id, !campTuneValue(id));
  return campTuneSet(id, campTuneValue(id) + dir * row.step * (big ? CAMP_TUNE.bigStep : 1));
}
const campTuneReset = id => { const row = campTuneRow(id); return row ? campTuneSet(id, campTuneDefault(id)) : null; };
function campTuneResetAll() { Object.keys(CAMP_TUNE.state.over).forEach(id => campTuneReset(id)); return campTuneCount(); }
function campTuneApply() { // the overrides into the table: the plain rows first, then every derived row (the boost's px/s depends on the top speed, whichever was set first)
  Object.keys(CAMP_TUNE.state.over).forEach(id => { const row = campTuneRow(id); if (row && !row.derive) campTunePut(row, CAMP_TUNE.state.over[id]); });
  CAMP_TUNE.rows.filter(r => r.derive && campTuneSnap()[r.id]).forEach(r => campTunePut(r, campTuneValue(r.id)));
}
function campTuneRestore() { campTuneSnap(); CAMP_TUNE.rows.forEach(row => campTunePut(row, campTuneDefault(row.id))); } // every row back to the table's own (the overrides are kept: campTuneApply puts them in again)

// how a value reads on the panel: the number in the row's step, with its unit; a switch is ON or OFF
function campTuneFmt(row, v) {
  if (campTuneIsFlag(row)) return uiText(v ? 'camp.ui.tune.on' : 'camp.ui.tune.off');
  const n = (+v).toFixed(campTuneDec(row));
  return row.unit ? n + ' ' + row.unit : n;
}
const campTuneLabel = row => uiText('camp.ui.tune.row.' + row.id);
const campTuneWhen = row => uiText('camp.ui.tune.when.' + (row.when || 'now'));

// the cruiser's feel as text (card space-game-cruiser-feel-sliders): the five numbers in one line, as the panel and the live strip show them, so Troy can read them back; nothing leaves the page
//   campTuneFeelRows()   the five rows, in order; campTuneFeelText()   "Top speed 210 px/s · Thrust 340 · Turn 2.2 rad/s · Boost 330 px/s · Start zoom 0.335"
const campTuneFeelRows = () => campTuneRows('feel');
function campTuneFeelText() {
  const n = id => { const r = campTuneRow(id); return r ? (+campTuneValue(id)).toFixed(campTuneDec(r)) : ''; };
  return uiText('camp.ui.tune.feel.line', { speed: n('cruiserspeed'), accel: n('cruiseraccel'), turn: n('cruiserturn'), boost: n('boostspeed'), zoom: n('startview') });
}

// ----- the browser's storage -----
// A browser a program drives (a boot script, a screenshot tool: navigator.webdriver) has no overrides and keeps none. Node has no localStorage here at all unless a test gives one.
function campTuneBlocked() { try { return typeof navigator === 'object' && !!navigator && navigator.webdriver === true; } catch (e) { return true; } }
function campTuneSave() {
  try {
    if (campTuneBlocked() || typeof localStorage === 'undefined') return false;
    if (!campTuneCount()) localStorage.removeItem(CAMP_TUNE.store); else localStorage.setItem(CAMP_TUNE.store, JSON.stringify({ v: CAMP_TUNE.ver, over: CAMP_TUNE.state.over }));
    return true;
  } catch (e) { return false; }
}
function campTuneLoad() { // read the saved overrides and put them in; an id this build does not know is dropped, a value is clamped to its row
  let n = 0;
  try {
    if (campTuneBlocked() || typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem(CAMP_TUNE.store); if (!raw) return 0;
    const j = JSON.parse(raw), over = j && j.v === CAMP_TUNE.ver && j.over && typeof j.over === 'object' ? j.over : {};
    campTuneSnap();
    Object.keys(over).forEach(id => { const row = campTuneRow(id); if (!row || !campTuneSnap()[id]) return; const val = campTuneClamp(row, over[id]); if (!campTuneSame(row, val, campTuneDefault(id))) { CAMP_TUNE.state.over[id] = val; campTunePut(row, val); n++; } });
    if (n) campTuneApply();
  } catch (e) { return 0; }
  return n;
}
function campTuneLoadOnce() { if (!CAMP_TUNE.state.loaded) { CAMP_TUNE.state.loaded = true; campTuneLoad(); } return campTuneCount(); }

// ----- Copy my settings -----
// One line a changed row: "<id> = <value>   # <words>, default <default>". Only the changed rows; nothing changed is an empty block (the panel says so). The id and the value are what the tool reads.
const CAMP_TUNE_HEAD = 'LONG HAUL TUNING v1';
function campTuneText() {
  const rows = CAMP_TUNE.rows.filter(r => campTuneChanged(r.id));
  if (!rows.length) return '';
  const val = (row, v) => campTuneIsFlag(row) ? (v ? 'on' : 'off') : String(campTuneRound(row, v));
  return [CAMP_TUNE_HEAD].concat(rows.map(r => r.id + ' = ' + val(r, campTuneValue(r.id)) + '   # ' + campTuneLabel(r) + ', default ' + val(r, campTuneDefault(r.id)))).join('\n') + '\n';
}
function campTuneParse(text) { // the block back: { rows: [{ id, value }], bad: [the lines that were not understood] }; the head, blank lines and # comments are skipped
  const out = { rows: [], bad: [] };
  String(text || '').split(/\r?\n/).forEach(line => {
    const t = line.replace(/#.*$/, '').trim(); if (!t || t === CAMP_TUNE_HEAD) return;
    const m = /^([a-z][a-z0-9]*)\s*=\s*(on|off|true|false|-?\d+(?:\.\d+)?)$/i.exec(t); const row = m && campTuneRow(m[1]);
    if (!row) { out.bad.push(line.trim()); return; }
    const w = m[2].toLowerCase(), flag = w === 'on' || w === 'true';
    if (campTuneIsFlag(row) !== (flag || w === 'off' || w === 'false')) { out.bad.push(line.trim()); return; }
    out.rows.push({ id: row.id, value: campTuneIsFlag(row) ? flag : Number(w) });
  });
  return out;
}

// the debrief's score: a mission flown with any override on is a zero-score run for the save (the level still moves on; the best scores and the rank, which are sums of them, do not). The words say so.
const campTuneKeepScore = tuned => !tuned;

// ---------- the panel's model (pure: the drawing is src/camptunedraw.js) ----------
// The list: two action rows (Copy my settings, Reset everything), then each group's heading and rows. A heading is never the highlight. P: { cur, top, msg }.
//   campTuneItems(P)                the list, in order: { kind: 'copy' | 'reset' | 'live' | 'head' | 'row', group?, row? } ('live' only while P.live: the panel was opened in a flight)
//   campTunePanelNew()              a fresh panel model (the highlight on the first row)
//   campTunePanelKey(P, code, shift)  a key in the open panel -> { used: true, close, changed, action: '' | 'copy' | 'reset' | 'live', text, say } (every key is the panel's while it is open; the battle waits)
const CAMP_TUNE_VIEW = { show: 15 };        // how many lines of the list are on the screen at once; a longer list scrolls with the highlight
function campTuneItems(P) {
  const it = [{ kind: 'copy' }, { kind: 'reset' }];
  if (P && P.live) it.push({ kind: 'live' });                // in a flight only: the sliders over the running battle (src/camptunedraw.js campTuneLiveOpen)
  CAMP_TUNE.groups.forEach(g => { const rows = campTuneRows(g); if (!rows.length) return; it.push({ kind: 'head', group: g }); rows.forEach(r => it.push({ kind: 'row', row: r })); if (g === 'sizes') it.push({ kind: 'sizesreset' }); });
  return it;
}
const campTunePanelNew = () => ({ cur: 0, top: 0, msg: '' });
function campTuneKeepSeen(P, items) { // the highlight stays on the screen: the window starts at or above it (and a row's heading comes into view with it)
  const show = CAMP_TUNE_VIEW.show;
  let want = P.cur; if (items[want - 1] && items[want - 1].kind === 'head') want--;
  if (want < P.top) P.top = want;
  if (P.cur >= P.top + show) P.top = P.cur - show + 1;
  P.top = Math.max(0, Math.min(P.top, Math.max(0, items.length - show)));
}
function campTunePanelKey(P, code, shift) {
  const items = campTuneItems(P), res = { used: true, close: false, changed: false, action: '', text: '', say: '' };
  if (P.cur >= items.length || items[P.cur].kind === 'head') P.cur = items.findIndex(x => x.kind !== 'head');
  const cur = items[P.cur];
  const move = d => { let i = P.cur; do { i = (i + d + items.length) % items.length; } while (items[i].kind === 'head'); P.cur = i; P.msg = ''; };
  if (campKeyIs('tune', code) || code === 'Escape') res.close = true;
  else if (code === 'ArrowUp') move(-1);
  else if (code === 'ArrowDown') move(1);
  else if (code === 'ArrowLeft' || code === 'ArrowRight') { if (cur.kind === 'row') { campTuneStep(cur.row.id, code === 'ArrowRight' ? 1 : -1, !!shift); res.changed = true; P.msg = ''; } }
  else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
    if (cur.kind === 'copy') { res.action = 'copy'; res.text = campTuneText(); P.msg = res.text ? 'copied' : 'nothing'; }
    else if (cur.kind === 'reset') { const n = campTuneCount(); campTuneResetAll(); res.action = 'reset'; res.changed = n > 0; P.msg = n ? 'reset' : 'nothing'; }
    else if (cur.kind === 'sizesreset') { const ids = ['sizefighter', 'sizeescort', 'sizecruiser', 'sizeall', 'sizestart'], n = ids.filter(campTuneChanged).length; ids.forEach(campTuneReset); res.changed = n > 0; P.msg = n ? 'reset' : 'nothing'; }  // back to the first cut
    else if (cur.kind === 'live') { res.action = 'live'; res.close = true; }                    // the panel closes and the strip comes up over the battle, which runs
    else if (cur.kind === 'row' && campTuneIsFlag(cur.row)) { campTuneStep(cur.row.id, 1, false); res.changed = true; P.msg = ''; }
  } else if (code === 'Backspace' || code === 'Delete') { if (cur.kind === 'row' && campTuneChanged(cur.row.id)) { campTuneReset(cur.row.id); res.changed = true; P.msg = ''; } }
  campTuneKeepSeen(P, items);
  return res;
}
