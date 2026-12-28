// ---------- Campaign: Earth's fleet against the aliens (docs/CAMPAIGN.md, card space-game-campaign-mvp) ----------
// The whole mode in plain numbers, no Phaser: the tuning table, the ships, the waves, the five orders, win and lose, the tech pick and its save.
// src/campaignscene.js reads the keys, calls campStep(C, seconds) and draws what C says; tests/campaign.mjs flies whole battles of it in Node.
//   campNew(level, techs, opts)      a fresh game of one level: C. opts.seed makes the alien flying repeat exactly (tests); opts.god: the carrier cannot die;
//                                    opts.via: how the level was started ('menu', 'address', 'next', 'retry', 'skip', 'hub': Launch in the ready room, src/camphubscene.js): kept on C, and read by the play log
//   campStep(C, seconds)             the game moves on (cut into CAMP.step pieces); C.events gets what the scene should show, and the scene empties it
//   campOrder(C, name, arg, how)     one of the five orders: launch, attack, escort, guard, recall -> { ok, code, say }; how: 'key', 'strip', 'voice' or 'click' (the play log's)
//   campCheck(C, name, arg)          the same answer and nothing done (the ship computer checks, announces, then orders)
//   campIntent(text)                 plain words -> { act: 'fleet_attack', arg } or null (the ship computer calls it; src/shipcomputer.js)
//   campTechChoices(level)           the three techs offered after that level;  campPick(P, id): the pick, kept in P
//   campProgressLoad() / campProgressSave(P)   { level, techs } in localStorage under CAMP.store, apart from the Long Haul save
//   campStory(level, 'before' | 'after', revealed)  the plain lines of the story, from content/text/ui.md (keys camp.l<level>.<before|after>.<n>; after the ending has been seen, .r. lines where a level has them)
// C: { level, t (ms), ships, bullets, events, input, earth, bay, techs, carrier, result ('won' | 'lost' | null), why, delivered, lost, kills, ... }
// A ship: { id, kind, team ('earth' | 'alien'), x, y, vx, vy, rot, hp, maxHp, r, vmax, accel, turn, def, order }  (the alien ones are src/enemies.js PIRATES)
// The aliens fly with the game's own pirateSteer (circle, pass, break, run), so a fight here moves like a fight in Long Haul.
//
// ---------- THE TUNING TABLE: every number you will want to change is here, in this one table, one line each ----------
// Units: px, seconds for the times written in a level (at, early), milliseconds for a delay or a cooldown, px/s for a speed, rad/s for a turn.
const CAMP = {
  store: 'longhaul.campaign',              // the localStorage key of the campaign progress (the level reached and the techs picked)
  step: 1 / 30,                            // s: the longest step the sim takes at once (a longer frame is cut into steps)
  time: {                                  // the clock of the missions' scripts (card space-game-tuning-panel)
    waves: 1                               // times every `at` and `early` second of a wave row: 0.5 brings every timed wave in twice as soon, 2 holds each back twice as long (a wave that waits for a place or an event, `on`, is not timed)
  },
  flags: {                                 // THE SWITCHES (card space-game-tuning-panel; the tuning panel's ON and OFF rows, src/camptune.js): each is a whole system, and false takes it out as if it were not in the mission. Systems read them through campFlag
    turnjets: true,                        // the main flame stays straight and a turn shows as small side jets at the nose and the tail (card space-game-steady-thrusters-side-jets, src/campturnjets.js)
    wingspots: false,                      // WING SPOTS (card orch-wingspots; Troy, 18 Dec 2026; src/wingspots.js): a pilot's place in a formation that would lie on the cruiser's drawn hull, or on another fighter's, is moved out beside her until half a fighter's length is clear. Positions only. false here (the plain Node tests and the bots fly the places they pin), ON on the page he plays (campLanePage); ?wingspots=0 is the places as they were
    fighters4: false,                      // THE FIGHTERS, ROUND 4 (card orch-fighters-r4; Troy, 17 Dec 2026; src/fighters4.js): each pilot has a ship of his or her own (Hale a long-nosed interceptor, Pim a flat wedge, Noor four blades in an X, purple) and any other fighter of the wing is plain grey plates; look only. Off in the table (Node tests, bots); src/fighters4.js turns it on where Troy plays; ?fighters4=0 is the old look, ?fighters4=1 the new anywhere
    pilotlooks: true,                      // NOOR'S AND PIM'S FIGHTERS LOOK A LITTLE DIFFERENT (card space-game-pim-gives-room-ships-differ, src/camppilotlooks.js): Noor's has a teal stripe down the spine, Pim's is orange across the wings (their uniforms' colours); Hale's is as it was; drawing only; ?pilotlooks=0 turns it off
    brakeflames: true,                     // BRAKE FLAMES AND REVERSE JETS on the fighter he flies (night card space-game-night-looks-12dec, src/campbrakeflames.js): two bright flames against the drift while the back arrow is held; drawing only; ?brakeflames=0 turns them off
    healthbars: true,                      // shield and hull on the HUD (the target at the bottom centre, my ship at the bottom left) and no ring round the ships (card space-game-hud-health-bars, src/camphealth.js); off: the rings as before
    hitring: false,                        // the thin ring that flashes round a hit ship (src/camphealth.js): off; the tint on the ship itself is hitflash
    circles: false,                        // every ring round a ship, pod, outpost or target (the picked ship's ring, the shield hit's ring, the torpedo and rival rings, the waypoint's foot ring): off (card space-game-hud-health-bars; Troy: "the circles are really distorting")
    hitmark: true,                   // YOUR SHOT LANDS (card space-game-night-feel-12dec, src/campjuicehit.js): each hit of the fighter he flies ticks, hits in a row climb a scale, and an X snaps in round the ship that was hit. Sound and picture only; off: the sparks alone, as before
    hitflash: true,                        // a thin ring flashes for a second round a ship that is hit or whose shield breaks (src/camphealth.js)
    alwaysring: false,                     // the old always-there rings (the quiet ring and the hull arcs) while the bars are on: off by default (src/camphealth.js)
    alljets: true,                         // EVERY FLYING SHIP SHOWS THE SIDE JETS OF A TURN (night card space-game-night-looks-12dec, src/campturnjets.js campTurnJetsList): the aliens, pirates, escorts, miners, patrols and convoys, by the same src/thrusters.js rule; drawing only; ?alljets=0 puts the old list back
    heading: true,                         // the heading triangle at the nose of the ship he flies and its quiet ring (card space-game-heading-pointer-quiet-ring, src/campheading.js): off, the old hull arc and bright ring
    wreckage: true,                  // A DEAD SHIP LEAVES WRECKAGE (card space-game-night-round4-12dec, src/campjuicewreck.js): a few pieces of hull are thrown along the shot that killed it, tumble, glow and fade in about two seconds. Picture only; off: the flash, the shards and the ring alone, as before; ?wreckage=0
    reticles: true,                        // corner boxes round the ships, the goal, a station or world and the fight ring when the view is out (card space-game-reticle-boxes, src/campreticle.js): off, only the quiet chevron of src/campshipmark.js
    dockfly: true,                         // the three second fly through the slot when the carrier docks at an outpost in a mission and when it undocks (card space-game-dock-undock-short-scenes, src/dockfly.js): off, the dock and the undock are instant
    enginehum: true,                 // THE ENGINE IS HEARD (card space-game-night-feel-12dec, src/campjuiceengine.js): the ship he flies hums with the burn, hisses while Down stops the drift and on a turn, the fighter pitched higher than the cruiser. Sound only; off: the flight is silent, as before
    walkin: true,                          // the walk-in: the scenes between the title and the cockpit (card space-game-walkin-spine; Troy, 1 Dec 2026: "just like X-Wing"; src/walkin.js, docs/WALKIN.md): ON for a player; ?walkin=0 and this row of the N panel turn it off, and the ready room and the briefing are what they were
    rearbay: true,                         // LAUNCH AND DOCKING FROM THE REAR, TOP-DOWN (card space-game-rear-dock-topdown, src/rearbay.js and src/rearbaydraw.js; Troy, 7 Dec 2026): with the walk-in on, a mission starts and ends in the flight's own view: the camera eases in on the cruiser's stern, her top goes see-through, the three pilots leave together out of the stern door and break away round her flanks; coming home is the same the other way, lined up astern with guide lights, a glide in and the clamps. Off (or the 3D look off): the walk-in's old pictures
    hurtcues: true,                  // EVERY HIT ON HIS FIGHTER IS FELT, AND A BADLY HURT ONE LOOKS IT (Troy, 21 Dec 2026: "need more visual cues that hale is sufferning damage"; src/camphurtcues.js the rule, src/camphurtcuesdraw.js the picture, CAMP.hurtcues the numbers): on a hull hit the fighter he flies flashes white then red with sparks on the side it came from, the whole edge of the window pulses red (more for a bigger hit, gently stacked under fire), the view shakes by the size of the hit and a small hull arc shows by the ship; under 30 percent of the hull the edge and the ship keep a slow red pulse. Picture only: nothing of the sim is written. ?hurtcues=0: the look as it was
    hurtedge: true,                  // A HULL HIT GLOWS RED AT THE SCREEN'S EDGE (card space-game-night-round4-12dec, src/campjuiceedge.js): a hit that gets through to the hull of the fighter he flies lights a soft red glow on the edge of the window on the side it came from; stronger and longer the less hull is left. Picture only, no sound; off: as before; ?hurtedge=0
    cruiserlaunch: true,                   // THE LAUNCH AND THE LANDING ARE THE CRUISER'S (card space-game-cruiser-from-intro, src/walkcruiser.js; Troy, 7 Dec 2026): the walk-in's launch and landing show Hale's fighter leaving, and coming home into, the cruiser's own side bay, the cruiser's hull where the station's was; off (or the battle not starting as Hale), the station's picture as before. Pictures only
    hangar: true,                          // THE HANGAR BEFORE THE LAUNCH (card space-game-undocking-polish; Troy, 11 Dec 2026; PLAY LANE ONLY): the bay from the side, the three fighters on their lifts from the first frame, the ceiling opens, Hale's lift takes him up and he goes; then the top-down launch (src/hangarplay.js). ?hangar=0 is the launch as it was
    shieldflash: true,               // A FIGHTER'S SHIELD SHOWS ITS HIT (card space-game-night-round4-12dec, src/campjuiceshield.js): a hit a fighter's small shield (or a rival's) takes whole draws a short arc on the side it came from, a ring of dashes flies off when a wing fighter's shield goes down, and a hit his own shield took whole sounds as the cruiser's shield does. Picture and that one sound only; off: as before; ?shieldflash=0
    opening: true,                         // THE OPENING (card space-game-amazing-opening; Troy, 11 Dec 2026; PLAY LANE ONLY): the title is the cruiser side-on with four doors, and the Campaign door is one shot through a viewport, down the corridor to the ready room and the briefing door (src/walkopening.js). ?opening=0 puts the old title and walk back
    pimroom: true,                   // PIM GIVES THEM ROOM (card space-game-pim-gives-room-ships-differ, src/m1room.js; play lane's story only): in mission 1.1, after Hale's "Give him room.", Pim's place in a formation is 130 px further out, and he keeps it; off: every place is the old one; ?pimroom=0
    pimtighten: true,                // PIM COMES BACK IN ON "TIGHTEN UP" (Troy, 12 Dec 2026 evening, src/m1room.js; play lane's story only): later in 1.1, on Hale's "Left is ours. Tighten up.", Pim eases back from the wider place to his own place in the formation and keeps it; off: he stays wide to the end; ?pimtighten=0
    withme3: true,                   // "3 WITH ME" (Troy, 18 Dec 2026: "should we add '3' on me?"; src/campfleetq.js campFleetQWithMe3): where With me is the W key the Q list has it again as row 3, "With me (or W)", doing exactly what W does; 0 Dock stays last. Every mission. The address ?withme3=0 is the rows as they were
    m1deploy: true,                  // MISSION 1 IS ABOUT DEPLOYING HIS FOUR PIECES (Troy, 18 Dec 2026, src/m1deploy.js; play lane's story only): the cruiser's job is the transport and an order takes her off it (exposed), Hale and the wing mend near her, the right click orders only who is picked, raids from two sides, a raider he must catch himself, a rock field, and key hints at the moment each key matters. The address ?m1deploy=0 is Mission 1 exactly as it was
    m1teeth: true,                   // MISSION 1 KEEPS ITS TEETH AT THE PLAYER'S PACE (night helper H, 19 Dec 2026, src/m1deploy.js m1deployTeeth; play lane's story only, under m1deploy): at the page's pace mode the hostiles did half the harm the mission was tuned for and a player who pressed nothing won every time; with this on, when the runner gets away, the mercenaries come warned: they skip the fight pace and the runner's friends (M1DEPLOY.teeth.more) come with them (it was a hidden x3 on the transport's hits until Troy asked for it to be made clear, 19 Dec). ?m1teeth=0 is off; a battle at pace 1 (the bots, the suites) never has it
    lullchat: true,                  // RADIO CHATTER IN THE DEAD AIR (Troy, 18 Dec 2026, src/camplull.js, src/camplulldata.js; play lane's story only): in the quiet stretches of a story mission the pilots, the cruiser, the escort and Deck Control talk, a few short lines in the radio strip: what just happened, and small character moments drawn from the corridor scenes. Text only, only in the calm, never over the story; it only reads the battle. ?lullchat=0 turns it off (and so do ?chatter=0 and Settings > Chatter: Off)
    m1longfights: true,              // THE AMBUSH AND THE MERCENARIES OF 1.1 LAST A BIT LONGER (Troy, 12 Dec 2026 evening, src/m1long.js; play lane's story only): each comes in two parts (the ambush: three skiffs more when one of its six is left; the mercenaries: the same nine, the front five charge and the back four when one of the five is down), and the torpedo of the cost waits for it; the miner's fight is untouched; off: both fights as before; ?m1longfights=0
    flowntop: true,                  // THE FIGHTER HE FLIES IS DRAWN OVER HIS SIDE'S SHIPS (card space-game-night-critic2-12dec, src/campflowntop.js): under Q 1 in mission 1.1 Hale holds the point of the V where the transport flies and was hidden under its picture; his picture now stands over it. Picture only; off: as before; ?flowntop=0
    victoryroll: false,              // PIM'S VICTORY ROLL (card orch-victory-roll, 15 Dec 2026, src/campvictoryroll.js): after a won battle, in the 1.8 s before the card, Pim's fighter peels off, rolls once past Hale's with a ribbon of light off each wing tip and settles back where he was. Picture only. OFF: Troy has not seen it; ?victoryroll=1 turns it on for a try
    openroom: true,                        // THE ROOM BEYOND THE BRIEFING DOOR (card space-game-title-briefing-one-shot, src/openroom.js; Troy, 8 Dec 2026; PLAY LANE ONLY): the opening's shot does not end in a wash of light at the briefing door: the camera goes through the door, over the table and on to the room's centre screen, which is the mission board. ?openroom=0 puts the light and the fade back
    opencruiser: true,                     // THE TITLE'S CRUISER, WORN IN (card space-game-title-briefing-one-shot, src/opencruiser.js; Troy, 8 Dec 2026: "a bit dull looking", and "not TOO expensive.. not a military grade ship"; PLAY LANE ONLY): the opening's side-on cruiser gets depth (ribs, shadow, her engines' light on her stern) and a working life (patches, a worn stripe, soot, a pipe run, a bolted-on gun, one odd engine bell). ?opencruiser=0 shows her as she was
    readyroom: true,                       // THE READY ROOM AFTER A MISSION, IN THE OPENING'S LOOK (card space-game-ready-room-new-look, src/readyroomlook.js; Troy, 12 Dec 2026: "change this view to fit the new look"; PLAY LANE ONLY): the room the walk opens is the opening's own picture at the briefing door (its wall, lamps, floor, crew and door), with one wall screen in the centre screen's frame that carries the mission board and the next-mission card. ?readyroom=0 puts the old room back
    corridor: true,                        // A CORRIDOR SCENE AT EVERY MISSION CHANGE (card space-game-corridor-scenes-every-mission, src/corrscene.js, src/corrscripts.js; Troy, 12 Dec 2026; PLAY LANE ONLY): after a won mission, on the way from the ready room to the next briefing, a few of the crew talk in the opening's corridor; each change has several versions (drafts for Troy to approve and record). ?corridor=0: straight to the briefing, as before
    briefroom: true,                       // THE ROOM AFTER THE BRIEFING (card space-game-roll-in-12dec-evening, src/briefroom.js; Troy, 12 Dec 2026: "zoom out to the room.. with just hale talking to arjun .. in that room"; PLAY LANE ONLY): Mission 1.1's two private lines are said in the briefing room, the camera pulled back from the map, only Hale and Arjun in it. ?briefroom=0: over the map with the note, as before
    sf19line: true,                        // STORY FIX OF 19 DEC 2026, CHANGE 7 (Troy's batch; under storyfix, play lane's story; src/storyfix.js STORYFIX.lines 'q26.gone' says what and why): the quiet line after the blast of Mission 1.1 has new words, text only until Troy records them. Off: the old words and their recording; ?sf19line=0
    talkbubble: true,                      // THE SPEECH BUBBLE (card space-game-play-tweaks-13dec, src/talkbubble.js; Troy, 13 Dec 2026: "its not obvious who is speaking.. the triangle for the speaker coming from his head not feet"; PLAY LANE ONLY): in the scenes where people stand in a room (the corridor scenes, the room after the briefing, the ready room) a line is in a bubble beside the speaker's head with its tail at the head, the speaker is lit and no name floats over a listener alone. ?talkbubble=0: the band at the foot, as before
    docksharp: true,                       // THE CLOSE VIEW OF THE DOCKING, SHARP AND TIDY (card orch-dock-sharp, src/docksharp.js and src/rearbay.js REARBAY.sharp; Troy, 17 Dec 2026: "zoomed in docking.. doesn't look great .. fix it"): while the launch or the docking plays close his ships are painted at the size they are shown; in the docking each fighter lands on its own berth's lift, comes down to its hatch's size, the clamps swing in, the lift lowers him and the hatch closes before the next one's opens; the caption is as wide as its words. ?docksharp=0: as it was
    launchac: true,                        // THE LAUNCH: YOUR OWN HATCH, A CATAPULT KICK, THREAD OUT AND FORM ON HALE (card orch-dock-sharp, src/launchac.js and src/rearbay.js REARBAY.ac; Troy, 17 Dec 2026: "love it"): each pilot leaves from his own hatch at the bow (Hale the front, Pim the middle, Noor the rear), its rim lit in his colour, 1.6 s apart: the hatch opens, the lift raises him, the catapult throws him, he threads out close past her hull and they form up ahead of the bow on Hale; about 8 s (it was 11, after 8 s of the hangar's side view, which is not played before it). ?launchac=0: as it was
    briefwide: true,                       // THE BRIEFING'S MAP OPENS ON THE WHOLE SYSTEM (src/briefwide.js; Troy, 17 Dec 2026: "the map in the mission briefing.. it would be good if it starts zoomed out.. with the united planets, inner worlds, rim republic, which includes the new and \"old\" rim"): the walk-in briefing's map opens far out on all of Sol with the regions named (the United Planets, the Inner Worlds, the Rim Republic and in it the "Old" Rim and the New Rim), then closes in on the first beat's own view in about two and a half seconds. A look only. Off: it opens close in, as before; ?briefwide=0
    tabterritories: true,                  // THE TERRITORIES ON THE TAB MAP (src/tabterritories.js; Troy, 17 Dec 2026: he saw the drawing of the territories of Sol and said "love it"): under everything else of the Tab map, soft tinted regions with borders and names, the briefing's own names and colours (the Inner Worlds, the belt as shared ground, the Rim Republic's Old Rim and New Rim, where the United Planets end); after Mission 4 is won the New Rim's red spreads to Uranus and Neptune. ?tabterritories=0: the Tab map as it was
    tidy12: true,                          // THE EVENING'S LAYOUT FIXES (card space-game-roll-in-12dec-evening, src/tidy12.js; Troy, 12 Dec 2026; PLAY LANE ONLY): the briefing's LAUNCH mark is off the place's name, the speaker's box over the flight is nearly solid and no canvas label sticks out from under it or the toast, the cinematic's hint sits in the lower bar and the page HUD is gone before the bars are in. ?tidy12=0: as before
    admiral: true,                         // HALE IS AN ADMIRAL ON THE SCREEN (card space-game-roll-in-12dec-evening, src/halerank.js; Troy, 12 Dec 2026; PLAY LANE ONLY): the opening's name plate says ADMIRAL HALE and the score ladder is worded as the wing's standing (no PROMOTED: Ensign). ?admiral=0: as before. No spoken line changes
    ceresfar: true,                        // CERES IS FAR FROM EARTH (src/ceresfar.js; Troy, 14 Dec 2026: "the distance between ceres and earth.. not far enough away physically"): in level 1 Ceres sits 120 degrees further back on its ring, so Earth to Ceres is 33,800 px (it was 16,600, nearer than Mars's 31,100) and the road from the Lunar Base is 2.05 times as long; the story's slip drive and the classic convoys' speeds make up for it. Read once, when the page loads. ?ceresfar=0: every place and number as it was
    norank: true,                          // NO RANK ON THE SCREEN (card space-game-play-tweaks-13dec, src/norank.js; Troy, 13 Dec 2026: "this is a private ship.. runs its own jobs", "that ranking from before... remove it"; PLAY LANE ONLY): the debrief's rank ring and rank line, the ready room's Rank row and page, the briefing's Rank line and the rank's name on the old mission list are not shown; the points, the ladder underneath and the saves are unchanged. ?norank=0 is every screen as it was
    storyfix: true,                        // THE STORY FIXES OF 13 DEC (card space-game-story-fixes-13dec, src/storyfix.js, which lists them; Troy marked twelve holes in missions 1.1 and 1.2 "fix it"; PLAY LANE ONLY): one switch for the whole batch. Every new line is an ORCH DRAFT for Troy to edit. ?storyfix=0: every old line and behaviour back
    sf19bye: true,                         // STORY FIX OF 19 DEC 2026, CHANGE 6 (Troy's batch; under storyfix, play lane's story; src/storyfix.js STORYFIX.nobye says what and why): a last line of Mission 1.1 that ran off the side of the screen is not said; a silent beat stands in its place. Off: the line as before; ?sf19bye=0
    openhook: true,                        // THE OPENING'S HOOK (card space-game-opening-hook, src/openhook.js; Troy, 12 Dec 2026: "can we move the hook.. the grab earlier?"; PLAY LANE ONLY): at the airlock the ship reads Hale's record and says "Welcome aboard, Admiral-", the player cuts it off with Enter ("Commander."), a held beat, "Record sealed.", then the old welcome; the plate over him has no rank; the camera holds on the corridor's window while the two escorts come alongside, warships in new grey paint over a crest; and the first time aboard after 1.1 is won the ship says "Welcome aboard, Admiral." once. New lines are text until Troy records them. ON (Troy, 13 Dec 2026: yes to the hook in the game); ?openhook=0 turns it off, and everything is as before.
    open13: true,                          // THE OPENING OF 13 DEC (card space-game-play-tweaks-13dec, src/open13.js; Troy, 13 Dec 2026, playing: "take out the battle ships.. dont move hale.. have just zoom out to see pim and noor.. welcome admiral.. dont say that out loud. have it on screen"; PLAY LANE ONLY): no stop at the corridor's window and no warships; the first close shot is on Hale where he stands by the ready room's frame and the camera only pulls back until Pim and Noor are in the picture; the ship's screen SHOWS the record with ADMIRAL on it (no voice), Hale says a line, and the screen shows him changing the word to COMMANDER. It needs the hook and the close shot on (openhook, airlockclose). ?open13=0: the opening as it was on 13 Dec in the morning
    openmap: true,                         // THE OPENING'S MAP INTRO (card space-game-map-intro, src/openmap.js; Troy, 12 Dec 2026: "a quick intro.. to help understand the universe.. solar system... without giving anything away"; PLAY LANE ONLY): before the opening's shot a new player sees a map of the solar system for about 15 s (the Inners, the Belt, the Rim) with four short lines, shown only; Enter next line, Esc skips it. ON (Troy, 13 Dec 2026: "yes"); ?openmap=0 turns it off, and the opening is exactly as before
    intro: true,                           // THE INTRO FILM (src/introfilm.js, docs/INTRO.md; Troy, 15 Dec 2026: "we need an intro movie that explains the timeline... things that took place to get where we are"; PLAY LANE ONLY): a new story campaign starts with a two-minute film before the opening's airlock scene: a wartime newsreel of the true timeline (2060 to 2200) in comic panels, then nineteen years later, a card for each of the four aboard and the cruiser's name (rebuilt 15 Dec after Troy's "its wrong"); while it is on it takes the place of the map intro. ?intro=0 turns it off (the start is then exactly as before); ?intro=1 plays it again
    introfast: true,                       // THE INTRO FILM'S QUICK CUT (src/introfilm.js INTROFILM.fast; Troy, 26 Dec 2026: "the goal is to speed up the intro. make sure its shorter as well"; PLAY LANE ONLY): each line follows the one before as soon as it has been said or read, short holds, a short dark before 2219; ?introfast=0: the film at the times it had
    intronight: true,                      // THE INTRO FILM'S NIGHT PASS (src/introfilm.js INTROFILM.night, docs/night/2026-12-17-intro.md; Troy, 17 Dec 2026, of "nineteen years later": "that crossover doesn't feel right.. too sudden perhaps?"; PLAY LANE ONLY): the crossing into 2219 goes through the dark and is held, the quiet picture moves, the music stays under the narrator between his lines; ?intronight=0: the film as it was that evening
    cardflavour: true,                     // THE CREW'S CARDS, WITH MORE FLAVOUR (src/cardflavour.js; Troy, 18 Dec 2026, of the intro film: "when showing the characters, have a little bit more character, more flavour... light, easy"; PLAY LANE ONLY): on Hale's, Pim's and Noor's cards one or two captions have new words (text only, drafts), and Pim and Noor have their own face. Nothing else of the film changes. ?cardflavour=0: the cards exactly as they were
    airlockclose: true,                    // THE OPENING STARTS CLOSE ON HALE AT THE AIRLOCK, AND THE SHIP SPEAKS FROM A PANEL (card space-game-roll-in-12dec-evening, src/openpanel.js; Troy, 12 Dec 2026; PLAY LANE ONLY): the camera comes through the window onto Hale, not onto an empty airlock; Pim and Noor are not drawn until the camera goes down the corridor; a comm panel beside him wakes while the ship's welcome is up. ?airlockclose=0: as before. No spoken line changes
    wallsides: true,                       // DARK SIDES BESIDE THE BRIEFING ROOM'S SCREEN (card space-game-wall-dark-sides, src/openroom.js; Troy, 12 Dec 2026; PLAY LANE ONLY): when the mission board is the whole frame, a window wider than 16:9 shows plain dark beside it instead of the room's brown wall and the screen's teal bezel. Picture only. ?wallsides=0 shows them as before
    wallpages: true,                       // THE MISSIONS, REFIT AND RANK PAGES ON THE WALL SCREEN (card space-game-pages-on-wall-screen, src/wallpages.js; Troy, 12 Dec 2026; PLAY LANE ONLY): in the ready room after a mission the camera goes into the wall screen and the page lies on its glass in the mission board's look, instead of a rounded panel over the dimmed room. Drawing and layout only. ?wallpages=0 puts the panels back
    shipbed: true,                         // THE SHIP'S BED (src/audio.js SHIPBED; Troy, 12 Dec 2026: "the agentboard sound effects for background.. that would be good to hear when we get into the ship"; PLAY LANE ONLY): in the walk's scenes aboard the cruiser (the ready room and its wall screen, a corridor scene, the briefing, the opening once inside) a quiet bed plays: an engine rumble, air, a slow throb and a far console blip now and then, the recipe of his board. Sound only. ?shipbed=0: those scenes have no bed, as before
    shipbedrise: true,                     // THE SHIP'S BED COMES UP AS YOU APPROACH (src/audio.js SHIPBED.rise; Troy, 13 Dec 2026, playing: "the ship sound .. it should slowly come up.. as we approach the ship", "from title"; PLAY LANE ONLY): the bed is there on the title already, far away (a tenth of its level), holds through the map intro and rises with the opening's push in, full at the moment the camera is inside. One pad, eased, never started again. Sound only; under shipbed. ?shipbedrise=0: the bed starts only once inside, as before
    cruisertitle: true,                    // THE TITLE IS THE CRUISER (card space-game-briefing-title-on-cruiser, src/titlecruiser.js; Troy, 6 Dec 2026): with the walk-in on, the title shows the cruiser over the planet and the approach pushes in to her bay, as the orbital station was; off puts the station back
    chatter: true,                         // the characters' exchanges, with the radio sound on their voices (src/campxchat.js, src/radiofx.js; cards space-game-chatter-engine and space-game-chatter-look3d-default-on, Troy, 29 Nov 2026: ON for everyone, no address needed): ?chatter=0 turns it off, and so does Off in the Settings row Chatter. Lines with no recording stay shown-only text, silent without a voice key
    cardsting: true,                 // THE WIN AND THE LOST CARD ARRIVE WITH A STING (card space-game-night-round4-12dec, src/campjuicesting.js): as the card of a mission that just ended comes up, the game's own bells (a win) or its falling tone (a loss) play at their own levels, and the card rises a few px into place. Off: the card is simply there, in silence, as before; ?cardsting=0
    look3d: true,                          // the 3D-from-above look for Troy's own ships (src/look3d.js, src/look3dpaint.js; cards space-game-look3d-build and space-game-chatter-look3d-default-on, Troy, 29 Nov 2026: ON for everyone, no address needed): ?look3d=0 turns it off, and so does Off in Settings, Flight, 3D look. Look only: it moves the Sloop's turret places and launch mouth, no other sim number
    targetbars: false,                     // THE TARGET'S BARS under his own at the bottom centre, in every battle (card space-game-target-bars-under-mine, src/camptbars.js): off until Troy says yes; labbars is the Flight Lab's own
    hurtguns: true,                  // A HURT FIGHTER'S GUN FAILS (Troy, 20 Dec 2026; src/camphurt.js, CAMP.hurt): the fighter he flies fires slower under 60 percent of its hull and in bursts under 30, and smokes (src/campjuicehurt.js), until the cruiser mends him. ?hurtguns=0: the gun never fails
    spares: true,                    // SPARE FIGHTERS (Troy, 20 Dec 2026: "lives? max # of times i can get killed?"; src/camphurt.js): CAMP.cockpit.spares fighters a mission; each pod uses one; with none left he flies the cruiser. ?spares=0: no limit, as before
    slowmend: true,                  // THE CRUISER'S MEND IS A SLOW TRICKLE, AND DOCKING IS THE REAL REPAIR (Troy, 21 Dec 2026: "the recharge of hales ship is too good.. when close to the cruiser. its easy to stay safe. have it charge a lot slower.. docking is the better option.. docking and repair takes time.. not so quick"; src/campcockpitmend.js, src/campdock0.js): beside her the fighter he flies mends a whole hull in CAMP.mend.flownSecs (60 s; it was 40) and not at all for CAMP.mend.flownDelay ms after a hit; docked hurt he is held in the hangar by the hull missing (CAMP.repair.dockSecs, 15 s for a whole hull with ore). ?slowmend=0: the mend and the dock as before
    toughpirates: true,              // THE PIRATES ARE HIS EQUALS (Troy, 21 Dec 2026: "im finding it too easy to kill the pirates. 2 things.. make them bigger.. so it looks like im fighting an equal.. and make them do more damage to me faster"; src/camptoughpirates.js, the numbers CAMP.toughpirates): the pirates' skiff is drawn as long as the fighter he flies (the cutter and the brute keep their share over it), and a pirate's shot takes more off the fighter HE FLIES and comes sooner. The cruiser, the wing, the haulers and the miners are hit as before. ?toughpirates=0: the sizes and the guns exactly as they were
    hardfight: true,                 // WINNING TAKES THE PLAYER (Troy, 21 Dec 2026, after the pirates were made his equals: "still easy to win"; src/camphardfight.js, CAMP.hardfight): the pirate fighters take more killing, and the cruiser's guns and the wing do less of it for him. ?hardfight=0: every hit exactly as it was
    restless: true,                  // THE PIRATES NEVER LOOK PARKED (Troy, 21 Dec 2026, of six mercenaries waiting on his screen in Mission 1: "these dont move for a bit"; src/camprestless.js, the numbers CAMP.restless): a group that waits its turn (src/m1groups.js, src/m2groups.js) flies a slow loop about its place, nose along its way, and turns its nose on a fighter of his that is near; it still does not shoot and comes on the cue it had. ?restless=0: a waiting ship is kept at its one point, nose on the transport, exactly as before
    wary: true,                      // THE PIRATES WEIGH THE CRUISER'S GUNS (Troy, 22 Dec 2026: "the enemies still fly into the cruiser's danger zone (her guns' reach) without thinking it through"; his rule, the same day: "small enemies stay outside her reach and try to draw him out, and dive in only as a group or when her guns are busy"; src/campwary.js, the numbers CAMP.wary): a pirate fighter whose prey is under her guns flies passes along the edge of her reach and fights the fighters that come out to it; the ones at the edge go in together, as one run, and come out again. ?wary=0: every pirate flies as before
    harderhits: true,                // THE PIRATES' SHOTS HURT MORE (Troy, 22 Dec 2026: "the fights are still too easy .. have the enemies do more damage"; src/campharderhits.js, the numbers CAMP.harderhits): a pirate fighter's shot takes more off the fighter he flies, off the wing's fighters and off the cruiser. The ship he guards, the escorts and the miners are hit as before. ?harderhits=0: every hit exactly as it was
    press: true,                     // THE PIRATES PRESS THE FIGHTER HE FLIES (Troy, 22 Dec 2026: "they arent engaging me sometimes, but just waiting"; src/camppress.js, the numbers CAMP.press): with his fighter near and away from the cruiser's guns a ship of a group that waits its turn flies a pass at him, two of the duel's fighters fight him at a time, and a pirate at the edge of her reach or on the transport turns on him from farther. Under her guns everything is as it was. ?press=0: every pirate waits and picks as before
    quickroad: true,                 // THE ROAD TO THE FIGHT IS QUICK (Troy, 22 Dec 2026: "the escorts and freighter.. waaay too slow. speed them up so the start doesn't take so long"; src/campquickroad.js, the numbers CAMP.quickroad): an escorted ship flies faster until the first hostile is near her, then her own speed for the rest of the battle; her escorts, the cruiser and the wing keep her pace as before. ?quickroad=0: her own speed all the way
    nicefoes: true,                  // THE PIRATES LOOK LIKE SHIPS (Troy, 21 Dec 2026: "the enemy ships look nicer"; src/campnicefoes.js): the skiff, the cutter and the brute are small solid ships of flat plates, lit and painted as Hale's own fighter is, in dark maroon with hot pink and orange; look only (no size, hit circle, speed or drawn number changes). Off, or the address ?nicefoes=0: the flat-cut pink pictures exactly as they were
    hullsmoke: true,                 // A BADLY HURT FIGHTER TRAILS SMOKE AND SPARKS (card space-game-night-critic2-12dec, src/campjuicesmoke.js): under a third of its hull a fighter (his, the wing's, a hostile's) leaves a thin grey trail with a spark now and then, thicker the less hull is left. Picture only, no sound; off: as before; ?hullsmoke=0
    labbars: true,                         // the target's shield and hull bars under his own, in the Flight Lab only
    foetell: true,                   // A HOSTILE IS ABOUT TO FIRE AT YOU (card space-game-night-feel-12dec, src/campjuicetell.js): a pink glint swells at the nose of a hostile whose gun is nearly ready and whose nose is on the fighter he flies. Picture only: no shot is delayed; off: shots come unannounced, as before
    wingtalk: false,                       // WINGMEN WHO TALK BACK in every battle and the ready room (card space-game-wingmen-talk-back, src/campbarks.js, docs/WINGMEN.md): Noor and Pim comment on the fight, shown only; off until Troy says yes; labwings is the Flight Lab's own; ?wingtalk=1 says it in the address
    labwings: true,                        // the same in the Flight Lab only
    shieldback: true,                // HIS SHIELD IS BACK (card space-game-night-critic2-12dec, src/campjuiceback.js): when the small shield of the fighter he flies has filled again after a hit, a pale-blue ring closes onto the ship once. Picture only, no sound; off: as before; ?shieldback=0
    weapontiers: false,                    // THE WEAPON LADDER in every battle (card space-game-weapon-ladder, src/campladder.js): off until Troy says yes; labtiers is the Flight Lab's own
    labtiers: false,                       // the weapon ladder in the Flight Lab: five gun tiers for the fighter he flies, unlocked by his own kills, each a different look and sound
    nearmiss: true,                  // A SHOT THAT JUST MISSES YOU (card space-game-night-feel-12dec, src/campjuicemiss.js): a hostile shot that passes the fighter he flies within a wing's width whooshes and leaves a pale streak beside him. Sound and picture only; off: a miss says nothing, as before
    starthale: true,                       // START AS HALE (card space-game-start-as-hale-launch-from-cruiser; Troy, 5 Dec 2026): a battle begins with Troy flying Hale, just launched from the cruiser (src/campcockpit.js campCockpitStartPilot, called by the scene); off: he starts in the cruiser as before. C still takes any craft
    aceflight: false,                // THE FIGHTERS THAT FLY THEMSELVES FLY LIKE ACES (card orch-ace-flight, src/aceflight.js, src/aceflightlook.js; Troy, 16 Dec 2026: "make the flying AMAZING.. especially when im not manuslly flying"): paths that follow the nose, real manoeuvres that are answered, rolls and loops seen from above. Off in the table (Node tests, bots); src/aceflight.js turns it on on the page Troy plays; ?aceflight=0 is the old flying
    fightmarks: false,               // QUIET MARKS IN A DOGFIGHT (card orch-fight-radio, src/campfightmarks.js): far out, a ship with a stream behind it has no corner box; off in the table, on where Troy plays, as ace flight is
    fightradio: false,               // THE FIGHT RADIO (card orch-fight-radio, src/campfightradio.js): quick calls of two to five words in a dogfight, off in the table, on where Troy plays, as ace flight is
    fightvoice: false,               // THE FIGHT RADIO, HEARD (card run-fight-voices, src/campfightvoice.js): the same calls in the pilots' recorded voices; a line with no recording is shown only; off in the table, on where Troy plays
    missionmusic: false,             // MUSIC IN A MISSION (card run-mission-music, src/missionmusic.js; Troy, 16 Dec 2026): one piece under the flying, one that comes up for a fight; off in the table, on where Troy plays
    oreshot: false,                        // ORE TAKEN FLIES TO THE CRUISER (card run-ore-shot, src/camporefly.js; Troy, 16 Dec 2026: "shoot" the ore over to the cruiser, "visually pleasing not too noisy"): a few gold motes curve home to her and the HUD's ore number counts them in. Picture only. Off in the table (Node tests, bots); src/camporefly.js turns it on on the page Troy plays; ?oreshot=0 is as it was
    dockslow: false,                       // THE CRUISER SLOWS FOR FIGHTERS HE CALLS HOME (Troy, 16 Dec 2026: "when asking the fighters to dock, slow the cruiser down or stop it"; src/campdockslow.js). Off in the table (Node tests, bots); that file turns it on on the page Troy plays. ?dockslow=0 or 1
    duel: true,                            // THE DUEL (card spacegame-m1-duel-test; Troy, 20 Dec 2026: "fewer fighters that i chase.. so im engaged on one fighter more"; src/campduel.js, CAMP.duel): a TEST: Mission 1's ambush is three fighters that fight the ship he flies one at a time, break when he is on their tail and come back at him. ?duel=0: the wave it was
    foedog: true,                          // THE HOSTILE FIGHTERS FLY LIKE FIGHTERS AT THE SHIP HE FLIES (card space-game-fluid-flight; Troy, 11 Dec 2026; src/campdogfight.js campDogFlown): attack runs, break-aways, loops back, jinks and extends at the flown fighter, with their momentum and turn limits, not the ring steer. OFF until Troy says; the N panel's Foes group has the switch
    nosegrip: true,                        // THE PATH FOLLOWS THE NOSE WHILE THE ENGINE BURNS (night of 17 Dec 2026, src/campnosegrip.js): with UP held the flown fighter's path swings round to where he points, so a turn is a turn and not a long slide; let go of UP and he drifts as before. Where the handling rules are on (CAMP.nosegrip.on). ?nosegrip=0 is today's flight
    boostkick: true,                       // THE BOOST KICKS (night of 17 Dec 2026, src/campboostkick.js): the moment Shift lights the boost the flown fighter is thrown forward at once, and while it burns the engine gives its whole push (no build-up, no turn penalty); a thump, a small shake and three streaks off the tail. Where the handling rules are on (CAMP.boostkick.on). ?boostkick=0 is today's boost
    flipburn: true,                        // FLIP AND BURN (Troy, 18 Dec 2026, src/campflipburn.js): DOWN held turns the flown fighter tail-first to the way he is going and the MAIN engine stops him; no forward braking jet is drawn on any ship; on where he plays (CAMP.flipburn.on, as the other handling rules); ?flipburn=0 is the brake of before, to the number
    camlead: true,                         // THE VIEW LEADS WHERE YOU FLY (night of 17 Dec 2026, src/campcamlead.js): the middle of the view sits ahead of the fighter he flies, a tenth of the screen at top speed along his flight and a little toward his nose, where it used to trail him unless he boosted. The picture only. ?camlead=0 is the view of before
    fluid: false,                          // FLUID FLIGHT (card space-game-fluid-flight; Troy, 11 Dec 2026): the flown fighter's turn and thrust ease in and out, a heavier nose at speed, a softer glide (src/campfluid.js; the knobs are CAMP.fluid, the N panel's feel group). OFF: the flight is exactly as it was
    matchspeed: false,                     // MATCH TARGET SPEED (card space-game-match-target-speed; Troy, 5 Dec 2026: "automatically match the speed of the enemy that im targeting"; src/campcockpit.js campCockpitMatch): the fighter he flies eases its velocity to the targeted hostile's while his nose is within CAMP.cockpit.matchAngle of the way it is going; towers and fixed targets never; DOWN and the brake win; the N panel's switch
    killconfirm: true,               // YOUR KILL IS CONFIRMED (card space-game-night-feel-12dec, src/campjuicekill.js): a hostile killed by the fighter he flies answers with two rising notes, a short kick of the view and ticks that fly off the wreck; kills in a row climb and show a row of pips. Sound and picture only; off: every kill is alike, as before
    punch: true,                     // SHOOTING AND KILLING HAVE WEIGHT (Troy, 21 Dec 2026, going to sleep: "make the dogfights really enjoyable while i sleep"; src/camppunch.js the rule, src/camppunchdraw.js the picture, CAMP.punch the numbers): his gun kicks the fighter back a pixel or two and throws a short tongue of light, his shots have a white core and a tail that fades; a hit on a hostile throws sparks back along the shot with a few chips of hull and holds the white a little longer; a hostile under half its hull smokes lightly and under a quarter burns; a hostile that dies breaks for a quarter of a second, then goes up (a bright core, a ring, a glow, the wreckage thrown out), bigger for a bigger ship and a little more when the kill was his; the hostiles' shots have a tail and a flash at the muzzle in their own pink. Picture only: nothing of the sim is written. ?punch=0: the look as it was
    hitbar: true,                    // HE SEES AN ENEMY GOING DOWN AS HE HITS IT (Troy, 22 Dec 2026: he "wants to SEE an enemy going down as he hits it (hull bar on hit, smoke, damage)"; src/camphitbar.js the rule, src/camphitbardraw.js the picture, CAMP.hitbar the numbers): a hit of the fighter he flies on a hostile puts a small thin hull bar just over that ship (green, amber, red by what is left; the piece the hit took is white and drains away; a second cool blue bar for a shield), which fades a few seconds after the last hit and empties and goes on the kill; a hit of his wing or the cruiser on his Tab target shows the same bar; and a hostile under a quarter of its hull rocks and shudders. Picture only: nothing of the sim is written. ?hitbar=0: the look as it was
    ownbars: true,                   // HIS OWN SHIELD AND HULL UNDER HIS SHIP WHILE HE IS UNDER FIRE (Troy, 22 Dec 2026: "show my shields/hull underneath my ship when they are under attack"; src/campownbars.js the rule, src/campownbarsdraw.js the picture, CAMP.ownbars the numbers): a hit on the fighter he flies puts two small thin bars just under it, the shield (cool blue) over the hull (green, amber, red by what is left; the piece the hit took is white and drains away), which stay a few seconds after the last hit and fade. A fighter with no shield shows the hull alone. Picture only: nothing of the sim is written. ?ownbars=0: the look as it was
    aimline: true,                   // THE AIM LINE (Troy, 22 Dec 2026; src/campaimline.js): a faint red dotted line from the fighter he flies to the enemy he last hit; nothing steers
    halelook: true,                  // HALE'S OWN LOOK (Troy, 22 Dec 2026; src/camphalelook.js): the fighter he flies is white (?hale=red for red, ?hale=0 as it was); picture only
    autotgt: true,                   // AUTO TARGET for the fighter he flies (Troy, 22 Dec 2026; src/campautotgt.js): with no target, the closest hostile in front is the Tab target (tests/autotgt.mjs)
    cockpitauto: true,                     // AUTO TARGET for the flown fighter (card space-game-fighter-auto-target; Troy, 4 Dec 2026: "it just auto targets. i still need to press space to fire"; src/campcockpitaim.js campCockpitAuto): with no target of his own held, the nearest hostile in CAMP.cockpit.autoRange is picked and shown with the target bracket; his own pick always wins. The N panel's row; off: no pick is made and the bracket is only what he picks
    radiofx: true,                         // the radio sound on the characters' voices (src/radiofx.js, card space-game-chatter-radio-fx): a squelch and static before a line, a radio band and a little hiss over it, a burst and a click after it; only under ?chatter=1
    speeddust: true,                       // SPEED DUST: two thin layers of faint motes nearer than the ships that slide past faster than the world and stretch into short streaks at speed (night card space-game-night-looks-12dec, src/campspeeddust.js); drawing only, no state; on in the night build and on a lane page only; ?speeddust=0 turns it off
    starsfade: true,                       // the stars thin and fade as the view zooms out so the ships and places read (src/campworldback.js, card space-game-stars-fade-zoomed-out; Troy, 3 Dec 2026): off, the sky is as it was
    ctlbanner: true,                       // a line at the top whenever the stick changes hands: 'Flying Wedge', 'Back in the cruiser', 'Fighter lost: back in the cruiser' (src/campcockpit.js, card space-game-control-changes-clear)
    hitshove: true,                  // A HIT ON YOU SHOVES THE VIEW (card space-game-night-polish-12dec, src/campjuiceshove.js): the view is pushed a few px away from the side a hit on the fighter he flies came from and comes back in under a fifth of a second. Picture only; off: the shake alone, the same from every side, as before
    waypoint: true,                        // a click on empty space (the flight view or the Tab map) drops a waypoint flag that is the target held: Q 2, Enter or the map's Fly flies the cruiser there (src/campwaypoint.js, card space-game-click-waypoint; Troy, 3 Dec 2026): off, a click on nothing does nothing
    distress: true,                        // the distress call of mission 1.1 (beat 2, src/campbeats.js): off, the pirates never fall on the miner and the miner gives no thanks
    tboats: true,                          // the enemy torpedo boats (src/camptorpedo.js): off, none is ever made
    mapstation: true,                      // THE TAB MAP SHOWS THE STATION'S PICTURE beside its planet, the one the flight view shows, where the plain dock mark was (night card space-game-night-looks-12dec, src/campmapstation.js); drawing only; ?mapstation=0 puts the mark back
    mapwrecks: true,                       // THE TAB MAP REMEMBERS WHERE SHIPS DIED (card space-game-critic3-12dec, src/campjuicemapwreck.js): each ship that dies leaves a small cross on the map in its side's colour, fading over 45 s, whether the map was open or not. Picture only, no sound; off: as before; ?mapwrecks=0
    rival: true,                           // the rival ship, the pirate leader (src/camprival.js): off, it never comes (and its bonus cannot be met)
    wingtrails: true,                      // EVERY FIGHTER LEAVES A THIN ENGINE TRAIL (card space-game-critic3-12dec, src/campjuicetrail.js): the pilots of the wing, the escorts and the hostile fighters draw the way they flew in the last 0.7 s, in their side's colour; not the ship he flies (its own ribbons), not the big ships. Picture only, no sound; off: as before; ?wingtrails=0
    repair: true,                          // a hurt fighter flies home to be mended (src/camprepair.js): off, it fights on
    orderdone: true,                       // A CLICK ORDER THAT IS DONE SAYS SO (card space-game-critic3-12dec, src/campjuicedone.js): when Hale's click order ends by itself (the hostile dead, the point reached) or the cruiser's clicked trip is over, a mint ring closes on the ship, a small tick shows over it and two quiet notes sound. Picture and sound only; off: as before; ?orderdone=0
    clickord: true,                        // CLICK ORDERS FOR YOUR OWN TWO SHIPS (card space-game-hale-click-orders, src/campclickord.js): on a page with the fleet orders (lab, lane) a click on Hale's fighter or on the cruiser picks it, and the next click is its order (a hostile: attack; a rock: mine; a ship of yours: guard; the cruiser, for Hale: dock; space: go there). Any flight key gives Hale's stick back. Off: every click is what it was; ?clickord=0
    rclick: true,                          // LEFT CLICK SELECTS, RIGHT CLICK ORDERS (card space-game-left-select-right-act, src/camprclick.js): where the click orders are on, a left click on Hale's fighter, the cruiser or a wing pilot selects it and the selection stays; a right click (or Control + left) gives the selected ship its order by what is under the pointer; the selection is named at the bottom left (src/campselpanel.js). Off: the two left clicks of clickord, exactly; ?rclick=0
    atkline: true,                         // THE ATTACK LINE (same card, src/campatkline.js): a thin red dotted line from each ship of yours that is under an attack order to its target, thinner and fainter than the guard line. Picture only; off: none; ?atkline=0
    winggo: true,                          // A WING PILOT GOES WHERE YOU RIGHT CLICK (Troy, 12 Dec 2026 evening, src/camprclick.js): with Noor or Pim selected (a left click, or the W who keys) a right click on empty space sends that pilot to the spot, where he holds until another order or a form-up; the dashed line and cross of Hale's go. Off: the old order key, as before; ?winggo=0
    rguard: true,                          // A WING PILOT GUARDS THE SHIP OF YOURS YOU RIGHT CLICK (Troy, 14 Dec 2026, src/camprclick.js): with Noor or Pim selected a right click on another pilot's fighter, Hale, the cruiser or a ship you protect orders that pilot to guard it (the pilots' own Guard), with the words and the dashed line of Hale's guard. Off: the old click, as before; ?rguard=0
    wemouse: true,                         // W AND E ORDER THE WING, THE MOUSE SAYS AT WHAT (Troy, 17 Dec 2026, src/campwemouse.js): where the fleet orders are on, W is Form on me and E is the order that fits what the mouse is on (attack, guard, mine, fly to); a left click on a fighter of yours narrows the next one to that pilot; the W and E picks, their pill and the Q list's With me are gone, and the Q orders stand at the top left. Off: the two picks, as before; ?wemouse=0
    crewcompact: true,                     // THE CREW TABS COMPACT, AT THE TOP LEFT (Troy, 25 Dec 2026; src/campcrewtabs.js CAMPCREWTABS.compact): right under the orders row, about half as wide and high; off (?crewcompact=0): the centre left, as they were
    crewtabs: true,                        // THE CREW TABS AT THE LEFT EDGE (Troy, 17 Dec 2026, src/campcrewtabs.js): where W and E order the wing, Hale, Pim, Noor and the cruiser are four slim tabs flush to the left edge (colour, face, thin shield and hull bars) that grow into full tiles when the mouse comes near; a click on Pim's or Noor's sends the next W or E to that pilot alone, Hale's is the whole wing, the cruiser's selects her. Off: no tabs; ?crewtabs=0
    tabcam: true,                          // A CLICK ON A CREW TAB SWINGS THE CAMERA TO THAT SHIP (Troy, 18 Dec 2026, src/camptabcam.js): Pim's, Noor's or the cruiser's tab glides the view to that ship and follows it while it stays picked (the F key's own glide and follow, src/campfocus.js); Hale's tab, the picked tab again, Esc, one of Hale's flight keys, the pick let go, or that ship lost brings the view back to Hale. He flies Hale the whole time. Off: a click on a tab moves no camera, as before; ?tabcam=0
    startout: true,                        // NO LAUNCH AT A MISSION'S START (Troy, 23 Dec 2026, src/startout.js: "the undocking.. its a waste of time.. i skip it. just load the mission with the ships beside the cruiser."): a mission's flight begins at once with Hale, Noor and Pim out beside the cruiser, each in its formation's own place, at her speed, and he has the stick: no bay, no launch, no flight status check, nothing to skip. Only the start: the docking after a win, key 0 and the launch after a repair, and the slip's docking are as they were. Off: the launch as before; ?startout=0
    keylaunch: true,                       // HE LAUNCHES AND DOCKS BY HIS OWN KEY (Troy, 18 Dec 2026, src/campkeylaunch.js): a mission starts held in the bay through deck control's flight status check, and the launch plays only when he presses the thrust key ("UP ARROW  undock"); beside the cruiser, with no hostile near, "DOWN ARROW  dock" stands and the brake key starts key 0's own way home. Off: the launch plays by itself and Down is only the brake, as before; ?keylaunch=0
    speechlow: true,                       // THE SPEECH BOX LOW, AND NO BARS OF HIS OWN IN THE MIDDLE (Troy, 18 Dec 2026, src/campspeechlow.js: "think we need to move the speech down.. and think we can remove the hale shield/hull.. since its on the left"): while the crew tabs are up the speaker's box over the flight stands at the foot of the window, just over the row of the edge pills and the key row, and the bars of the ship he flies are not drawn in the middle (his tab has them). Off: the box over his bars and his bars drawn, as on 17 Dec; ?speechlow=0
    qexpand: true,                         // Q EXPANDS THE CREW TABS (Troy, 18 Dec 2026, src/campcrewtabs.js: "i want q to not hide the left side.. but expand/collapse"): Q no longer hides the tabs at the left: they grow in place into full tiles with the fleet orders and their digits under them; Q again or Esc folds them. ?qexpand=0: Q hides the tabs as before
    hintchip: true,                        // THE HINT CHIPS (Troy, 18 Dec 2026, src/hintchip.js: "the helper text.. a long line that gets in the way of the gameplay"): Mission 1's key hints of the moment and the right click's "pick someone first" are small chips (a key cap and at most three words) in the bottom right corner above the key strip, for 3 s, at most twice a mission each; the sentences stay on the pause card. Off: the row across the middle and the toast; ?hintchip=0
    keysshort: true,                       // THE SHORT KEY ROW (Troy, 18 Dec 2026, src/campkeysshort.js: "the below keys.. too many. tab, and esc to get more options"): the bottom key row of the flight says Tab (the map) and Esc (more: the pause card, whose H is every key), and beside them only a chip that is his to act on now (a lit teaching chip, Enter while a target is picked). Off: the full row (fly, fire, boost, missile, Enter, C); ?keysshort=0
    halepick: true,                        // HALE IN THE W PICK (Troy, 15 Dec 2026: "add in hale.. so i can control him just like anyone else"; src/camphalepick.js): where left selects and right orders is on, W 3 is Hale (W 1 and W 2 stay Noor and Pim) and Enter gives him what it gives them, flown for him until a flight key; W on its own is all three, Hale too. Never pressed W: Noor and Pim only. Off: the pick is the other two, as before; ?halepick=0
    dock0: true,                           // KEY 0: HALE ASKS TO DOCK, AND RUNS HIS CHECKS BEFORE HE LAUNCHES (Troy, 14 Dec 2026, src/campdock0.js): in flight near the cruiser 0 asks to come aboard, Arjun clears him and the autopilot flies him into the bay with small gas jets (any flight key takes the stick back); it lands him on the FLIGHT DECK, a spot on her hull (nothing is drawn on her) (his shield fills fast there); 0 opens a menu and 0 confirms: Launch or Lower to hangar; in the HANGAR (the fleet's docked state) Refuel, Rearm and repair, Raise to flight deck, and a flight key no longer launches him. Off: no key 0, a flight key launches him, as before; ?dock0=0
    dockone: true,                         // ONE BUTTON DOCKING (Troy, 15 Dec 2026: "too many buttons to push"; src/campdock0.js): 0 docks him from anywhere, the crew refuels, rearms and mends him by itself, 0 or Up launches him; no menu. Off: dock0's menu (0, Up, Down, Enter), as before; ?dockone=0
    dockreload: true,                      // DOCKING RELOADS HIS MISSILES, FOR ORE, AND SAYS WHAT IT DID (Troy, 19 Dec 2026: "docking should reload my missles"; each one costs ore, and with too little ore it reloads what the ore pays for; src/campmissilebuild.js campDockReload, src/campdock0.js): a stop in the hangar with room in the rack always takes him below, loads as many missiles as the ore pays (CAMP.missile.cost each, R's own price, from the ore over the shield's reserve unless CAMP.missile.dockDeep), and the deck says the count and the ore ("3 missiles reloaded, -60 ore."), or that there was no ore to spare. Off: the rack still loads in the hangar when the ore pays one (as since 15 Dec), with no word of what it cost and no stop when it does not; ?dockreload=0
    slipdock: true,                        // THE FIGHTERS GO ABOARD BEFORE THE SLIP (Troy, 15 Dec 2026: "have the ships dock before the cruiser uses slip drive"; src/slipdock.js; play lane's story, 1.1 and 1.2): before the count Hale, Noor and Pim fly home and sink into the cruiser's hull (about five seconds), she makes the trip without them round her, and they come out again as she stops, hull, shield and pulses as they were. Off: the wing flies beside her through the slip, as before; ?slipdock=0
    haledefend: true,                      // HALE DEFENDS HIMSELF WHILE THE FLEET CODE FLIES HIM (Troy, 12 Dec 2026 evening, src/campfleetq.js): held in his place by a Q order (or by C or X), he turns to a hostile within his gun range and fires, as a pilot holding a point does, and does not leave the place; any flight key takes the stick. Lab and lane pages only. Off: he never fires, as before; ?haledefend=0
    q1guard: true,                         // UNDER ORDER 1 THE CRUISER STILL GUARDS THE TRANSPORT (found 12 Dec 2026 evening, src/m1story.js m1storyQ1Guard; play lane's story, mission 1.1): while Q 1 keeps the cruiser with the transport and a hostile is near her, the story's keeper puts the cruiser between them and her, as it does when no order was given. Off: under Q 1 she stays 300 px off the transport's side whatever comes (the mission was then lost on 7 seeds of 8 with no hand on the stick); ?q1guard=0
    m2wing: true,                          // IN 1.2 THE WING GOES TO THE RAID ON HALE'S ORDER (Troy, 12 Dec 2026 evening, src/m2story.js m2storyWing; play lane's story): on "Noor, left. Pim, with me." Noor guards the raid's left flank, Pim forms on Hale, and Hale, while a Q order is flying him, flies to the claim and attacks the raiders; they form up again when the raid is over. Off: the line is only words; ?m2wing=0
    orderping: true,                 // THE FLEET ANSWERS AN ORDER (card space-game-night-critic2-12dec, src/campjuiceping.js): as a fleet order is taken (Q 1 to 4 on a lab or lane page) a thin mint ring opens on each ship that obeys it, the nearest first. Picture only, no sound; off: as before; ?orderping=0
    convoyorders: true,                    // Tuck in, Run for it, Hold here, Carry on (src/campconvoy.js): off, the escorted ships fly their own way and the Convoy part is not in the list
    autofire: false,                       // true: the turrets fire by themselves at what is in reach (Space is not needed); false: they fire only while Space is held
    laser: true,                           // the turrets' charge (CAMP.tank): off, a shot costs nothing and the tank is always full
    hints: true,                           // the first-minute hints and the beats' tips (src/campnudge.js, src/campbeats.js): off, none shows
    pagehud: true,                         // the page HUD (card space-game-page-hud, src/camppagehud.js): the flight HUD as page elements over the canvas, in the look of the agent board. ON for every player since card space-game-page-hud-default-on (Troy, 25 Nov 2026: "no need to switch back"): no row of the N panel, nothing remembered. The canvas HUD is still in the code, for the tests and a comparison only: the address ?pagehud=0 (or this flag set false by a test) draws it; undo point: the tag pagehud-default-before
    pagedigit: true,                       // the page HUD's rings (card space-game-page-hud-3; Troy, 25 Nov 2026: the DIGIT inside the ring, for the pilots and the ships you protect, and the name under the ring only while its list is open): true; false puts the initial inside the ring and "1 Wedge" under it (a row of the N panel)
    onefight: true,                        // THE ONE-FIGHT FEEL TEST (card space-game-one-fight-feel-test, src/camponefight.js): the switches below act ONLY in a lab battle opened with ?lab=1&onefight=1 (C.onefight); in every other battle none of them is read. This one is the scene half's own piece (the strip, the keys' picture)
    ofwing: false,                         // one-fight test: Noor and Pim fly with him (key I)
    ofcruiser: false,                      // one-fight test: his cruiser is beside the fight as home base, her turrets reaching half as far (key O)
    ofyours: true,                         // one-fight test: the wingmen do not finish the raider he is on (they leave it at a fifth of its hull)
    ofgun: true,                           // one-fight test: his gun bites: each of his hits takes at least an eighth of a raider's hull (about 8 hits a kill; off: the game's own gun, 53 hits a raider with the aim help)
    ofcover: true,                         // one-fight test, round 2: the wingmen cover him: they fight only a raider that is on him, with a light gun, and it breaks away; they never kill (off: the first round's rule, ofyours)
    ofself: true,                          // one-fight test, round 2: the cruiser's turrets answer only a raider that hit her, at a quarter of their damage
    ofhurt: true,                          // one-fight test: enemy hits on the fighter he flies hurt (4 strip the shield, 10 more finish him), and being shot down is a 1.5 s beat
    ofmend: true,                          // one-fight test: his hull comes back only beside the cruiser (cruiser on), a whole one in 3.5 s
    ofmayday: true,                        // one-fight test: with the wingmen on, once a wave a raider gets on Noor or Pim and is marked: kill it or drive it off inside 10 s, or the wingman is hurt and pulls back
    ofbuild: true,                         // one-fight test: each wave is a little harder than the last, and from wave 2 one raider is an ace
    ofscore: true,                         // one-fight test: a score with a kill streak and his best; being shot down ends the run and the next begins at wave 1
    fightfeel: true,                       // THE ONE-FIGHT TEST'S KEEPERS IN EVERY MISSION (Troy, 25 Dec 2026; src/camponefight.js, the fold-in): while he flies a fighter. ?fightfeel=0 turns it off; a node suite that has no word of it runs with it off (tests/nodegame.mjs)
    ofvance: true,                         // one-fight test: the new fighter of Mission 2: the Z volley is his (key B); off: the fighter before it, the gun only
    ofzvkill: true,                        // one-fight test: the volley refills 2 pulses for each kill with the gun, not on the timer and not from ore (off: round 2's timed refill)
    ofraid: true,                          // one-fight test: with the cruiser on, one raider in three of a wave goes for her, so her guns have something to answer
    ofdrones: false,                       // one-fight test, round 3: the raiders are drones of controllers that hang back (key U)
    ofhit: true,                           // one-fight test: his hit flashes the raider white, shoves it and holds its gun a moment; the hit's note rises as the hull drops
    ofdamage: true,                        // one-fight test: a raider smokes under half its hull and burns under a quarter
    ofkill: true,                          // one-fight test: his kill freezes the fight a moment, pops bigger and kicks the view
    ofrun: true,                           // one-fight test: a raider under 30 percent of its hull breaks off and runs, once
    oftell: true,                          // one-fight test: a raider's gun waits 0.3 s after its nose comes onto him, so the glint is always seen first
    sparks: true,                          // SPARKS, THE MASTER (Troy, 26 Dec 2026; src/campsparks.js): the five rows below, on the test page and (under fightfeel) in every mission while he flies a fighter. ?sparks=0 turns it off; a node suite that has no word of it runs with it off (tests/nodegame.mjs)
    spcore: true,                          // sparks 1: a killed enemy fighter leaves 3 sparks; they fly to him only while his gun is quiet; shield first, then hull, then a small overcharge
    spmult: true,                          // sparks 2: each spark raises a multiplier; 5 s with no spark halves it
    spfeed: true,                          // sparks 3: the ship shows it: the stream, the ring on his hull, the shield's flash, the bars' highlight, the chime, the hint
    sparc: true,                           // sparks 4 (test page): seven waves that build, a rest between, the ace in the last, then the end with score and best
    spweak: true,                          // sparks 5: enemy fighters take half the hits and there are more of them (two more at once; in a mission each comes with a second)
    quiet: true,                           // THE QUIET SCREEN, THE MASTER (Troy, 26 Dec 2026; src/campquiet.js the rules, src/campquietdraw.js the view): the five rows below. The picture only: no rule of the sim reads it. ?quiet=0 turns it off; a node suite that has no word of it runs with it off (tests/nodegame.mjs)
    qkeys: true,                           // quiet 1: the order keys' line and the key rows at the foot show only for 5 s after a key of theirs is pressed
    qstart: true,                          // quiet 2: at the start of a mission one line, bottom centre: order 1's key and its name, until he presses it, reaches the goal or the first fight starts
    qnums: true,                           // quiet 3: the pick key (8, 9, 0) in the corner of each pilot's crew card
    qfight: true,                          // quiet 4: while the guns are busy only his bars, the crew cards, one radio line, the sparks chip and the warnings stay
    qgoal: true,                           // quiet 5: in the lean Missions 1.1 and 1.2 the goal box says what to do now, a short line for each part
    spbank: true,                          // the six 1: a spark he takes while whole charges the big shot (the Z volley), half a pulse each (src/campsix.js; all six stand under the sparks master)
    sproles: true,                         // the six 2: a leader (its wing scatters when it dies) and a bomber (it goes for the cruiser or the ship he guards, never for him)
    spbuild: true,                         // the six 3 (missions): the cap of enemy fighters steps up by one a beat, and the last wave of fighters brings one ace
    spgraze: true,                         // the six 4: an enemy shot that passes close and misses raises the multiplier a quarter and puts its clock back a second
    sppunch: true,                         // the six 5: his kill stops the fight a moment, shakes the view by the size of what died, kicks his gun harder, thumps deeper
    spshake: true,                         // the six 5: the screen shake of his kills (off: none; the page's reduced motion stops it too)
    spwing: true,                          // the six 6: a spark taken beside a wingman in trouble mends the wingman
    spteach: true,                         // TEACH SPARKS (Troy, 26 Dec 2026: "its not obvious that this will happen, what can we do to educate the user? pause the screen the first time> more animated"; src/campsparkteach.js): the first time, the fight holds and points; then a hint by the sparks until he has let go for some once; waiting sparks pulse with a dotted line to him; words pop off his ship on a collect. Picture only: the scene holds its own step, no rule reads it
    ofbigcar: true,                        // one-fight test: the cruiser is drawn 3.5 fighter lengths long (she was 1.84), her hit circle, turrets and dock with her
    ofpull: true,                          // one-fight test: the cruiser pulls out to recharge: her guns barely hurt raiders; shield gone and hull at half, she runs, stays away 30 s (no mending), comes back whole
    offlame: true,                         // one-fight test: Hale's engine flame reads: a long amber plume with a white core that grows with the thrust, blue-white on the boost, two retro jets at the nose on a brake
    ofbig: true,                           // one-fight test: the raiders are twice as big (drawn and hit circle), about the size of his fighter's wingmen
    ofends: true,                          // one-fight test: a raider's nose and tail read on the ship itself: an exhaust plume, a dark tail band, a bright nose tip; the tail lights up when he is on it
    oftail: true,                          // one-fight test: ON HIS TAIL (key G): a shot into a fighter's tail does 3 times, head-on 0.4; they break to protect their tails; one behind him hits harder and is called
    ofcam: true,                           // one-fight test: a tighter view on his fighter
    laneall: true,                         // THE NIGHT BUILD (ORCH 8 Dec 2026): every feature that is on only in the lab or on a lane address (?lab=1, ?preview=1) is on in the normal page too: the campEffortLane / campLanePage / campFleetQAddr gates read it. Browser only (no location in a node suite: the suites are unchanged)
    m2story: true,                         // MISSION 2 OF THE NEW STORY, THE ENVOY (card space-game-m2-envoy; Troy, 8 Dec 2026): it replaces mission 1.2 "Mine and defend" (src/m2story.js). PLAY LANE ONLY: not for main (the story is private); off, mission 1.2 is as shipped
    m2refuse: true,                        // HALE SAYS NO TO THE NEW SHIP (Troy, 17 Dec 2026; src/m2refuse.js): he turns it down in the corridor after 1.1, flies his old fighter (guns only) in 1.2 until the President is ambushed, takes the new ship in the hangar before the slip and flies it from the swoop on. Off: he has her from the start of 1.2, as before; ?m2refuse=0. PLAY LANE ONLY
    m3join: true,                          // Mission 3 follows Mission 2 by itself on the play link, ?preview=1 (src/m3story.js m3storyJoined; Troy, 16 Dec 2026). PLAY LANE ONLY
    theatre: true,                         // THE THEATRE (src/theatre.js; Troy, 17 Dec 2026: "how do i replay cutscenes? i want to see the new intro.. and in general, id like to see them again"; PLAY LANE ONLY): a fifth door on the opening's title, CUTSCENES, lists every film in story order (the ones not reached yet as "?") and plays one with its own player; nothing is saved. ?theatre=0: the title as it was; ?theatre=all: every row unlocked
    m4join: true,                          // Mission 4 follows Mission 3 by itself on the play link, where Mission 3 is joined on (src/storyjoin.js m4storyJoined; ORCH's job of 17 Dec 2026). ?mission4=0 takes it off. PLAY LANE ONLY
    m5join: true,                          // and Mission 5 follows Mission 4 (src/storyjoin.js m5storyJoined). ?mission5=0 takes it off. PLAY LANE ONLY
    m3story: false,                        // MISSION 3 OF THE NEW STORY, POOR NOOR (Troy, 16 Dec 2026: a try-out, to play the draft and judge it): it replaces 1.3 "Haulers home" (src/m3story.js). OFF. The address ?mission3=1 turns it on for the page and goes straight to it. PLAY LANE ONLY: not for main (the story is private)
    m4story: false,                        // MISSION 4 OF THE NEW STORY, THE HIDDEN MOON (Troy, 16 Dec 2026: a try-out of the draft): a fourth mission of level 1, only while it is on (src/m4story.js). OFF. The address ?mission4=1 turns it on for the page and goes straight to it (?mission4=ore: after the other end of Mission 3). PLAY LANE ONLY: not for main
    m5story: false,                        // MISSION 5 OF THE NEW STORY, THE DOOR (Troy, 17 Dec 2026: a try-out of the draft): one more mission of level 1, after its others, only while it is on (src/m5story.js). OFF. The address ?mission5=1 turns it on for the page and goes straight to it. PLAY LANE ONLY: not for main
    m2brief: true,                         // THE ENVOY'S BRIEFING (card space-game-12-briefing-in-walkin, src/m2brief.js; Troy, 12 Dec 2026; PLAY LANE ONLY): with the new story's Mission 2 on, the walk's briefing for 1.2 is a talk of the crew over a map of Ceres and the miners' east claim (a draft: Troy records the lines). ?m2brief=0: no briefing for 1.2, as before
    avatarbox: true,                       // THE AVATAR BOX (card space-game-meet-the-crew; Troy, 10 Dec 2026: "top-down is not enough, I want the crew seen"): a person who speaks in a radio scene or a briefing has a portrait, a name and a role beside the words (src/avatarbox.js, src/avatarboxdraw.js; the faces are src/crewlook.js, style D or F). PLAY LANE ONLY: not for main (the story is private); off, the old band of name and words
    meetcrew: true,                        // MEET THE CREW (the same card): one short moment before Mission 1's first briefing, a card for each of the four aboard (portrait, name, role, one line), once per save; Esc skips it. Needs avatarbox. PLAY LANE ONLY: not for main
    m1look: true,                          // THE FIRST PART OF 1.1 HAS SOMETHING TO LOOK AT (card space-game-m11-first-part-visuals, src/m1look.js; Troy, 13 Dec 2026: "fix it", "maybe just the first part of 1.1?"): the Moon's limb behind the launch and a far Earth, a small comm window with the ship a radio line is about, and the ambush lighting its drives. Picture only, from the launch to the end of the first ambush; ?m1look=0 is the old look exactly
    m1rocks: true,                         // THE AMBUSH OF 1.1 COMES OUT OF ROCKS (card space-game-play-tweaks-13dec, src/m1rocks.js; Troy, 13 Dec 2026: "have asteroids on the map.. that the come out from"): a strand of asteroids beside the road where the ambush waits, seen from the start on a far view and the Tab map; the wave's ships are drawn coming out of them as their drives light. Scenery only: no rule reads a rock. Off (or ?m1rocks=0): the game as it was
    m12lean: true,                         // MISSION 1.2, LEAN (Troy, 26 Dec 2026; src/m12lean.js, ?m12lean=0): no escort ships with the envoy (her bodyguard rides aboard), nothing said of the two who are not in 1.1
    rvb: true,                             // REVIEW, BATCH B, THE MASTER (Troy said yes to each, 26 Dec 2026; src/rvb.js, ?rvb=0): the seven rows below. Off: the game before the batch
    rvbmark: true,                         // review B1 (src/rvbmark.js): his own fighter wears one steady white-cyan bracket pair, never under 14 px on the screen. Picture only
    rvbfly: true,                          // review B2 (src/rvbfly.js): the empty road at the start of Mission 1.1 shows turn, thrust and boost, brake, one at a time, each cleared by doing it, once a save. Picture only
    rvbtext: true,                         // review B3 (src/rvbtext.js): no flight text under 11 px, and the Text size choice of Options. Picture only
    rvbhull: true,                         // review B4 (src/rvbhull.js): a hull and shield bar near the bottom centre while he is under fire or under 60 percent hull. Picture only
    aimcone: true,                         // review B5, THE SIM (src/rvbaim.js): his gun aims by itself only inside a forward cone (CAMP.rvb.aimCone degrees each side of the nose); outside it the shot flies straight ahead
    rvbview: true,                         // review B7 (src/rvbview.js): every zoom change is eased and a flown fighter's view is no further out than CAMP.rvb.viewFloor. The camera only
    rvbfix: true,                          // review B8 (src/rvbfix.js): small screen bugs (the hostiles' box, the edge pills, Spares and CRUISER AUTO, the key strip's word, the way back to the goal). Picture only
    m11easy: true,                         // MISSION 1.1, EASY KILLS (Troy, 26 Dec 2026: "the enemies are too hard to kill.. make it easier"; src/m11easy.js, ?m11easy=0): in the story's 1.1 every enemy fighter dies to 2 of his hits up the tail, 4 from the side, 8 head-on, and no leader or ace is made
    smallfix: true,                        // SMALL BUGS (review A11, 26 Dec 2026; src/rvsmall.js, ?smallfix=0): the browser's default for / and ' is stopped in flight (Firefox's quick find), and Options > Sound shows the spoken voice's three rows only when a key is set
    tuneshift: true,                       // THE TUNING PANEL OUT OF REACH (review A10, 26 Dec 2026; src/rvtunekey.js, ?tuneshift=0): Shift+N opens it on the plain page (bare N with ?lab=1, ?preview=1 or the one-fight page), and a tuned run shows a small 'TUNED · no score'
    tidywords: true,                       // TIDY THE WORDS (review A9, 26 Dec 2026; src/rvtidy.js, ?tidywords=0): the ship he guards in 1.1 is 'the transport' in every shown line (it was also 'the freighter'), and the map's legend and the ready line name the pilots Hale, Noor, Pim
    menumusic: true,                       // MUSIC ON THE TITLE AND THE MENUS, A STING FOR A WIN AND A LOSS (review A8, 26 Dec 2026; src/rvmusic.js, ?menumusic=0): the flying piece, quietly, on the Title and the menus; a short synthesized sting as a mission is won or lost
    stereopan: true,                       // SOUND FROM LEFT AND RIGHT (review A7, 26 Dec 2026; src/rvpan.js, ?stereopan=0): a sound of the world is panned by where it is on the screen; the interface, the voices and the music stay in the middle
    foesound: true,                        // HEAR THE ENEMY (review A6, 26 Dec 2026; src/rvsound.js, ?foesound=0): a hostile's gun is heard (louder when aimed at him), his shield going down and coming back, his own ship lost, a target picked, the pause, the objective done and the mission's start have sounds; the blasts go out through a compressor of their own and a stolen voice is faded
    radiolog: true,                        // READ BACK THE RADIO (review A5, 26 Dec 2026; src/rvlog.js, ?radiolog=0): the pause card lists the last ten radio and story lines of the battle, the speaker and the line
    autopause: true,                       // PAUSE BY ITSELF (review A4, 26 Dec 2026; src/rvpause.js, ?autopause=0): the battle pauses when the window loses the keyboard or the tab is hidden, the scene's timers stand still and the sound goes down in the pause, T asks once before it leaves
    keepstick: true,                       // KEEP THE STICK (review A3, 26 Dec 2026; src/rvstick.js, ?keepstick=0): a story cinematic plays in full once a save and is stepped over with one line of recap after that, and a radio scene waits for 1.5 calm seconds (8 at most) while he is being hit
    talkless: true,                        // LESS TALK BEFORE FLYING (review A2, 26 Dec 2026; src/rvtalk.js, ?talkless=0): the opening's shot is not replayed to a player who has won a mission or watched it, the talk hints name Esc, Enter held skips the talk on screen, the board does not take the second Esc of a skip
    rightwords: true,                      // THE RIGHT WORDS IN THE FIRST FIGHT (review A1, 26 Dec 2026; src/rvwords.js, ?rightwords=0): with the lean 1.1 and the duel both on, the ambush scene, three briefing lines, the Expect list and one bonus speak of three fighters, not of torpedo boats
    m11lean: true,                         // MISSION 1.1, LEAN (Troy, 26 Dec 2026: "time to reduce the noise"; src/m11lean.js, ?m11lean=0): no escort ships (the bodyguard rides aboard the transport), no miner, the lines about them not said, a quicker road to the rocks, the briefing to match
    m1story: true,                         // MISSION 1'S NEW STORY, STEP 1(card space-game-m1-bodyguards; Troy, 7 Dec 2026): the transport of 1.1 is escorted all the way by two big military bodyguards that cannot die yet, in place of the patrol that turns back (src/m1story.js). PLAY LANE ONLY: not for main (main is pushed to the public repository and the story is private); off, the mission is as shipped
    shiplook: true,                        // the new ship look, the flat cut (card space-game-ship-look-default-on; Troy played it on 25 Nov 2026: "no switch back"; the mock is docs/ship-look-mock.html, the table src/shiplook.js). ON for every player: no row of the N panel, nothing is remembered. ?shiplook=0 draws today's pictures (the tests' and the comparison's way, not shown to a player; the old drawing code stays for now)
    station3d: true,                       // every station of the Campaign is drawn from the 3D station model (src/orbstbake.js; card space-game-stations-are-the-3d-model, Troy, 2 Dec 2026: "make it look like the 3d model", for every station): needs the world look; ?station3d=0 gives the flat-cut steel ring or hexagon
    worldlook: true,                       // the new world look, direction 1, flat discs (card space-game-world-w1-backdrop, the first of its pieces; Troy approved it on 25 Nov 2026; the mock is docs/world-look-mock.html, the switch src/campworldlook.js): the backdrop (W1), then the planets, stations, mission objects and the shield hit as each piece lands. ON for every player: no row of the N panel, nothing is remembered. ?worldlook=0 draws today's world (the tests' and the comparison's way). The Campaign only: the Long Haul's pictures are never changed
    feel: true,                            // the cruiser flies with the Long Haul ship's feel (card space-game-cruiser-long-haul-feel; Troy, 26 Nov 2026; src/campfeel.js): ribbon trails from both engines, flickering layered flames, a soft camera that pulls ahead and zooms out a little while boosting. Pictures and the camera only, no rule of the flight. ON for every player; the address ?feel=0 is the way back to the steady streaks and the plain camera. It needs the new ship look's own switch on for the flames and ribbons
    cockpit: true,                         // take the stick of a pilot's fighter with the C key (card space-game-fly-fighter-l1; Troy, 26 Nov 2026; src/campcockpit.js, the numbers CAMP.cockpit): the fighter flies with the Long Haul Wren's feel while the cruiser keeps its last order and its turrets fire by themselves. ON for every player since card space-game-cockpit-default-on (Troy, 27 Nov 2026: yes): C is on the bottom key row and the keys page, its teaching chip lights at the first hostiles, no row of Settings, nothing remembered. ?cockpit=0 is the way back to a game with no C key (the tests' and the comparison's way, not shown to a player); the N panel's row (Fly a pilot's fighter with C) is still there for the tuning. The old off state: no C key, no cockpit, nothing changes
    pilotsguard: true,                     // card space-game-b12-c10-12-pilots-guard-miners (Troy, 27 Nov 2026: yes; src/campminerpilots.js): in a mission whose row says pilotsGuardMiners (1.2), taking the stick sends the other two pilots to guard a miner each, while the player has given no pilot an order. false: the take sends nobody, as it did (the bot table's before: --set flags.pilotsguard=0)
    supply: false,                         // the call-in supply ship, a mobile outpost in other systems (card space-game-campaign-supply-ship; src/campsupply.js, the numbers CAMP.supply): OFF until Troy has tried it (ORCH, 1 Dec 2026: "just merge all the good stuff in", behind its switch). The N panel's Supply ship row turns it on; off, the order, the words and the tender are not in the game at all
    gates: true,                           // card space-game-ancient-gates-quiet-zone (Troy, 30 Nov 2026; src/campgate.js): the way into a system is an ancient gate, and the space round it is QUIET: no weapon fires and no fast drive burns inside its ring, a shot from outside dies at the ring, the aliens break off and nothing spawns in it. false: no gate, nothing changes (the node tests start with it off, like the looks)
    fill: true,                            // fill the window (card space-game-fill-window-a-flight; Troy, 25 Nov 2026; src/fillwindow.js): the Campaign's flight takes the window's shape. ON for every player since card space-game-screens-fill-default-on (Troy, 26 Nov 2026): no row of Settings, nothing is remembered. ?fill=0 gives the game back at 1280 by 720 with bands (the tests' and the comparison's way, not shown to a player; the old drawing code stays for now)
    screens: true                          // the new screens around the flight (card space-game-screens-f-foundation; the mock is docs/screens-mock.html, the shared pieces src/screens.js, src/scrhost.js, src/screens.css). ON for every player since card space-game-screens-fill-default-on (Troy, 26 Nov 2026): no row of Settings, nothing is remembered. ?screens=0 draws the screens of before (the tests' and the comparison's way, not shown to a player; the old drawing code stays for now)
  },
  pirateHit: { raider: 6.1, drone: 7.9, gunship: 8.6 },   // the hit circles of the Campaign's raider, drone and gunship (the cruiser's proportion rule); src/enemies.js PIRATES is the Long Haul's too and keeps its own
  punch: {                                 // SHOOTING AND KILLING HAVE WEIGHT (Troy, 21 Dec 2026; src/camppunch.js, src/camppunchdraw.js; behind CAMP.flags.punch, ?punch=0). PICTURE ONLY: no rule of the sim reads these. Sizes are screen px, times ms. More or less of it all round: `gun.recoil`, `hit.sparks`, `kill.size`
    gun: { recoil: 1.6, recoilMs: 90, tongue: [13, 4], tongueMs: 60, tongueW: 2.2, a: 0.6 },   // HIS GUN: px the fighter's picture is kicked back along its nose at each shot (0: none) and the ms it takes to come back; the tongue of light ahead of the nose (its length from and to, its life, its width, its strength: Troy found a big muzzle flash distracting on 20 Dec, so it is short and dim)
    tracer: { core: 9, coreA: 0.95, coreW: 1.5, tail: 46, tailA: 0.42, tailW: 2.6, steps: 4, clear: 12, cap: 56 },   // HIS SHOTS: the white core's length, strength and width; the tail's length, its strength at the shot (it falls to nothing at its end, in `steps` pieces) and its width; it never reaches nearer than `clear` px to his ship; the most shots (his and theirs together) that are given a tail in one frame
    foe: { core: 6, coreA: 0.8, tail: 30, tailA: 0.55, tailW: 2.2, muzzleMs: 100, muzzleR: [6.5, 2], tongue: 14, a: 0.9, cap: 12 },   // THEIR SHOTS: the same for a hostile's shot, in the hostile pink; the flash at the muzzle of a hostile that fires (its life, the glow's radius from and to, the tongue's length, its strength, the most at once)
    hit: { sparks: [8, 5], shield: 4, ms: 280, far: [16, 52], spread: 0.85, w: 2, chips: [3, 2], chipMs: 620, chipFar: [18, 40], chipSize: [2.2, 4.2], flashMs: 75, glow: { ms: 120, r: 8, a: 0.85 }, hot: 0xfff0c2, ember: 0xffb060, cool: 0x9fdcff, chip: 0xc3ccd8, cap: 96, chipCap: 24, glowCap: 8 },   // A HIT ON A HOSTILE: how many sparks (his own shot, anybody else's), and for a hit a shield took whole (cool blue, no chips, no white); their life, how far they fly (from, to) back along the shot, the spread each side, their width; chips of hull (his, others'), their life, reach and size; ms the ship's white holds (the look's own is 34); the glow at the point of the hit; the colours; the most sparks, chips and glows at once
    hurt: { on: true, low: 0.5, bad: 0.25, every: [200, 95], ms: [1100, 1400], r: [[3.6, 11], [4.6, 16]], a: [0.56, 0.78], color: [0xa9b4c0, 0x9a8f88], flick: { ms: 70, r: 5, a: 0.95, color: 0xff9030 }, back: 0.4, carry: 0.5, side: 14, cap: 80 },   // A HURT HOSTILE SHOWS IT: under `low` of its hull a light smoke, under `bad` a heavy one and a fire that flickers on the hull. [light, heavy]: ms between puffs, a puff's life, its radius (from, to), its strength, its colour; the flicker's beat, size, strength and colour; where a puff leaves the hull, the share of the ship's speed it keeps, its sideways drift; the most puffs at once. `on: false`: none of it (the older trail under a third, src/campjuicesmoke.js, is not this file's)
    kill: {                                // A KILL IN TWO STAGES: the ship breaks, then goes up
      breakMs: 250, jolt: 2.6, drift: 34, breakSparks: 6,   // the break: its time (0: one stage, as before), px the breaking ship is thrown about, px/s it is carried on along the shot that killed it, the sparks it spits (twice)
      size: { skiff: 0.8, raider: 0.8, cutter: 1, drone: 1, tboat: 1.1, lancer: 1.1, brute: 1.5, gunship: 1.5, pirateleader: 1.5 }, other: 1,   // how big each kind goes up (a kind not named: `other`)
      mine: 1.25,                          // times all of it when the kill was the shot of the fighter he flies (and a second, mint ring: that one was his)
      debris: [6, 12], debrisSize: 0.55,   // pieces of wreckage, the smallest kind to the biggest (src/campjuicewreck.js draws them; with this off it makes 5), and times the size of each (1: as big as before)
      sparks: [10, 18], sparkFar: [34, 96], sparkMs: 420,   // the blast's sparks (smallest, biggest), how far they fly, their life
      core: { r: 0.85, ms: 210 }, ring: { r: 2.7, ms: 480, w: [5, 1] }, glow: { r: 2.3, ms: 1050, a: 0.34 },   // the bright core, the ring and the soft glow: radius as times the dead ship's half length (times its size), and their times
      least: 11,                           // the half length is never taken as less than this many screen px (the view far out)
      nudge: { px: 1.4, mine: 2.4, cap: 3, near: 620, ms: 110 },   // the view's small kick at the blast: px for a kill beside him (falling to none `near` px away on the screen), for his own kill, never more than `cap`; none with reduced motion
      colors: { core: 0xffffff, warm: 0xffd08a, glow: 0xff9440, ring: 0xfff1d6, mine: 0x7df0c0 }, cap: 6   // the most kills on the screen at once
    }
  },
  hitbar: {                                // HE SEES AN ENEMY GOING DOWN AS HE HITS IT (Troy, 22 Dec 2026; src/camphitbar.js, src/camphitbardraw.js; behind CAMP.flags.hitbar, ?hitbar=0). PICTURE ONLY: no rule of the sim reads these. Sizes are screen px, times ms. Up longer or shorter: `hold`. Bigger or smaller: `h` and `w.k`
    hold: 3000, fade: 300,                 // the bar stays this long after the last hit that shows it (Troy, 22 Dec: about 3 s), then fades over this
    drainHold: 90, drain: 350,             // the white piece a hit took: it stands this long, then drains away over this (with reduced motion there is none: the bar is the new length at once)
    killMs: 220,                           // on the kill the bar empties and is gone in this (under CAMP.punch.kill.breakMs, 250: it goes with the break, never over the blast)
    amber: 0.6, red: 0.3,                  // green over `amber` of the hull, amber down to `red`, red under it
    w: { k: 0.8, min: 24, max: 60 },       // the bar's width: this share of the ship's length on the screen, never under or over these
    h: 3, up: 0.42, gap: 7, back: 0.62,     // its thickness; it stands this share of the ship's length, plus `gap`, screen-up of the ship's middle; how dark the track behind it is
    shield: { h: 2, gap: 2 },              // a ship with a shield: the second bar's thickness, and its distance over the hull bar
    colors: { green: 0x6dff9c, amber: 0xffb454, red: 0xff4f4f, shield: 0x7fd0ff, bite: 0xffffff, back: 0x02060d },   // what is left (three bands), the shield, the piece a hit took, the track
    not: ['mother', 'tower', 'pirateleader'],   // the kinds that wear no bar (the mothership has its own at the top of the screen; a tower is a place; the pirate leader, the one hostile with a shield today, always wears its own two small bars, src/camprivaldraw.js: a second pair over them said the same thing twice. Any other hostile that is given a shield gets the cool blue bar)
    cap: 8,                                // the most bars up at once (8 is the hard top; the one hit longest ago gives way)
    fire: { on: true, a: 0.85, r: [0.09, 0.15], ms: 70, colors: { glow: 0xff8a2e, hot: 0xfff0c8 } },   // NEAR DEATH, on a pirate that wears its solid picture (src/campnicefoes.js: its own ember is a few px and src/camppunchdraw.js leaves its fires off it, so under a quarter it hardly showed): one small flame on that ember, under `wobble.under` of the hull; its strength, its radius as a share of the ship's length (from, to), the ms of a flicker's step. `on: false`: none
    wobble: { on: true, under: 0.25, deg: 4, ms: 620, kick: 1.3, shudderMs: 70, px: 0.9, not: ['mother', 'tower', 'carrier'] }   // NEAR DEATH (Troy, 22 Dec: "fire and wobble near death"): under this share of its hull a hostile's PICTURE rocks `deg` degrees each way about every `ms`, with a kick of up to `kick` degrees and a shudder of up to `px` px that change every `shudderMs`; harder the less it has left. Not with reduced motion
  },
  size: {                                  // how big your ships are: the one place for it (card space-game-campaign-look: another 30 percent smaller than the 140 x 100, 31 x 23 and 40 x 29 px they were drawn at). len: the drawn length in px (the scene scales the picture to it); hit: the hit circle's radius in px, about half of len over two, as it always was
    carrier: { len: 32, hit: 8 },         // it was 140 and 36
    fighter: { len: 22, hit: 6 },          // it was 31 and 8
    skiff: { len: 22.8, hit: 7.3 }, cutter: { len: 23.6, hit: 8.3 }, brute: { len: 25.2, hit: 9.3 }, // the pirates (card space-game-l1-pirates-traffic): about the hit circles of the raider, the drone and the gunship they fly like (10, 14, 19), a little smaller
    pirateleader: { len: 32, hit: 8 },    // a rival ship (card space-game-rival-duel): it was the cruiser's own size and is now the old one, the cruiser being shorter (card space-game-cruiser-shorter): a big enemy ship against a small command ship
    patrol: { len: 24.1, hit: 7.6 }, miner: { len: 23.8, hit: 9.3 },                         // the neutral ships
    tboat: { len: 24.9, hit: 9.1 }, lancer: { len: 24.9, hit: 9.1 }                          // the torpedo boats (card space-game-torpedo-boats): the pirates' and the aliens'
  },
  boost: {                                 // THE CRUISER'S BOOST (card space-game-cruiser-boost-flames; Troy, 26 Nov 2026: he loves the Long Haul ship's bursts of thrust, "take the feel, not the numbers" for a heavy ship; modelled on the Long Haul's src/boost.js BOOST: drain, pause, back). Hold Shift WITH thrust: the top speed and the thrust go up while an energy store drains; empty locks the boost until a quarter is back; the store refills after a pause. Plain thrust, turn and top speed are untouched when it is not held (src/campboost.js)
    on: true,                              // the boost exists (false: none, as before the card)
    max: 100,                              // the energy store, in units
    drain: 25,                             // units a second while boosting: four seconds from full (the Long Haul's own drain)
    pause: 1000,                           // ms after boosting before the store starts to refill (as the Long Haul's)
    regen: 14,                             // units a second refilling: about seven seconds from empty (the Long Haul's is quicker: a heavy ship takes longer)
    back: 0.25,                            // empty locks the boost until this share of the store is back (as the Long Haul's)
    speed: 1.57,                           // the top speed times this while boosting: 210 to about 330 px/s
    accel: 2.4,                            // the thrust times this while boosting: from the cruise at 210 the top, 330, is reached in about half a second, from rest in about a second (a burst, as the Long Haul's, on a heavy ship)
    fall: 150                              // px/s each second the top speed comes down after the boost (the Long Haul's is 900: a heavy ship takes about 0.8 s to settle), so letting go or running dry is a fade, not a wall
  },
  carrier: {
    hull: 600,                             // hit points of the flagship; zero and the level is lost
    speed: 210,                            // px/s, top speed: big, slow, heavy
    accel: 340,                            // px/s per s of thrust (W): 170 before card space-game-cruiser-quicker-handling (Troy, 26 Nov 2026: about twice as quick, still clearly heavier than the Long Haul's Wren: turn about 3.6 rad/s, accel 720). The top speed is unchanged (the boost is the surge)
    turn: 2.2,                             // rad/s the nose turns (A, D): 1.1 before card space-game-cruiser-quicker-handling
    drag: 0.55,                            // velocity kept after one second with no thrust (0.55 is the Wren's)
    brakeDrag: 0.12,                       // the same with S held
    mounts: [[9.8, -2.3], [9.8, 2.3], [0.7, -6.5], [0.7, 6.5], [-2, -6.5], [-2, 6.5], [-7.2, -6.5], [-7.2, 6.5]], // the turrets (there is no other gun): where each sits, px from the carrier's centre in its own frame (x along the nose), spread along the hull; the number of turrets is the number of rows // the two at the front sat at x 10 until card space-game-ship-look-default-on: the flat-cut hull is only 11 px wide forward of x 5, so they are at x 2, back on the pods (the bots' 32-seed table of missions 1.1 to 1.3, old numbers against these, is in docs/CAMPAIGN-TUNING.md)
    pd: 4,                                 // hit points one turret shot takes off an alien
    pdDelay: 700,                          // ms between the shots of one turret (eight of them: 46 hit points a second in all): they fire only while Space is held, each at the nearest alien in its reach, and never on their own
    pdRange: 500,                          // px a turret reaches (to the edge of the alien it aims at: about three and a half carrier lengths)
    pdSpeed: 800,                          // px/s of a turret shot
    lead: 1,                               // how far ahead a turret aims: 1 is where its shot and the alien meet (the alien's speed, the shot's, the carrier's drift), 0 is where the alien is now
    stagger: 1,                            // 1: each turret fires on a slot of its own, offset from the next by pdDelay over the number of turrets, so the fire is continuous; 0: all eight on the same beat (a volley, as it was)
    jitter: 12,                            // ms: how far a turret's slot is moved at random (a stream of its own), so the rattle is not a metronome; keep it under half of pdDelay over the number of turrets (44 ms)
    shield: 150                            // points of shield: they take damage before the hull and mend by themselves, at a rate the shield pips set (CAMP.power.shields.regen; card space-game-shield-auto: the ore recharge is gone)
  },
  power: {                                 // ship systems (card space-game-campaign-systems; docs/CAMPAIGN.md "Ship systems"): power to weapons, shields and engines, like X-Wing
    on: false,                             // THE SWITCH (card space-game-power-removed; Troy, 23 Nov 2026: "he never uses it"): false: the pilot cannot move a pip (no list, no J K L, no words: 'power' and 'balance' are refused) and every system runs at the balanced start below, saved settings ignored; true: the old power management, as it was, for the tests and for a mod. The factors below are 1 at 2 pips, so the shield is 150 and mends 3 a second after 3 s unhit, the turrets and the missile launcher and the engines at the table's own numbers
    budget: 6, max: 4, start: [2, 2, 2],   // the pips to share, the most in one system, and the default: weapons, shields, engines. Every factor is 1 at 2 pips (the shield mends at its base rate there)
    weapons: { delay: [1.6, 1.3, 1, 0.8, 0.65],   // x the turrets' pdDelay, by pips 0 to 4
               reload: [1.6, 1.3, 1, 0.75, 0.55] }, // x the missile reload
    shields: { cap: [0.5, 0.75, 1, 1.25, 1.5],    // x the carrier's shield points
               regen: [0, 1.5, 3, 6, 10],         // points a second the shield mends by itself, by pips 0 to 4 (none at 0, slow at 2, fast at 4: 10 a second of its 225), once regenDelay ms have passed with no hit (card space-game-shield-auto)
               regenDelay: 3000 },                 // ms with no hit before the shield starts to mend
    engines: { speed: [0.75, 0.88, 1, 1.12, 1.25],  // x the top speed (the Fast burn's too: it is this times CAMP.nav.fast)
               accel: [0.7, 0.85, 1, 1.15, 1.3],    // x the thrust
               turn: [0.8, 0.9, 1, 1.1, 1.2],       // x how fast the nose turns
               blink: [1.5, 1.25, 1, 0.8, 0.6] },   // x the warp blink's recharge
    low: { shield: 0.3, rearm: 0.6, engines: 1 }           // the computer says so when the shield is under 30 percent of its cap (and again after it has been over 60), or when the engines are set to 1 pip or less
  },
  emergency: {                             // EMERGENCY SHIELDS (card space-game-keys2-cruiser; Troy, 23 Nov 2026): a row of the cruiser list (S) that fills the shield at once. ORCH's numbers, both on the N panel (the `ship` group)
    ore: 50,                               // the ore it costs, paid from the store as a mend is (src/campmend.js campEmergency)
    cooldown: 20000                        // ms before it can be given again, counted from the order
  },
  ore: {                                   // ore: asteroid rocks and the wrecks of dead aliens; spent on new ships and the hull's mend (docs/CAMPAIGN.md, Ore)
    start: 600,                            // ore in the store at the start of a level, and of a new campaign (Troy, 19 Dec 2026: "think we should start with more ore in the cruiser", and asked how much: double it; it was 300 since 17 Dec 2026, "think we need some ore in the cruiser to start", and 30 before): a mission's normal fighting, with the reserve under it
    startFloor: true,                      // MISSION 1.1 NEVER STARTS UNDER THE START ORE (night of 19 Dec 2026, with the doubling above; campCarriedOre): a save made before the start ore was raised holds the old number, and Mission 1.1 flies with the save's ore (a replay of it too), so without this the raise would reach only a NEW campaign. Nothing comes before the campaign's first mission to carry ore from; every later mission flies with what the one before left, as ever. false: the save's ore as it is, as before
    reserve: 100,                          // THE SHIELD'S RESERVE (Troy, 17 Dec 2026: running out stings but never stops you): the last ore of the store is spent only by the shield's fast mend; the missiles' builds and a fighter's fast turn-round draw only on the ore above it (campOreSpare)
    shieldFast: 4,                         // THE SHIELD MENDS FAST ON ORE (Troy, 17 Dec 2026: "i want that to be a part of the shield generating"): times the free rate (CAMP.power.shields.regen, 3 a second: so 12) while there is ore; with none the free rate, always. 1: the ore does nothing for the shield, as before
    shieldPer: 3,                          // shield points one ore buys while it mends fast (the same decision): a whole shield of 150 is 50 ore, 4 ore a second while it mends
    warnBack: 20,                          // the computer's two lines ("Ore at reserve.", "Ore out."; campOreWarn) can be said again once the store has been this much over the line that set them off
    cap: 2500,                             // most ore the carrier's store holds (Troy, 16 Dec 2026, on raising it from 500: "yes - much more though.. 2500"; it was 200 until card space-game-ore-bay-bigger). A market pays 3 cash an ore, so a full bay sells for 7,500; 1.2's four fields hold 800, so one mission does not fill it
    fullAt: 0.9,                           // the computer says "Ore bay full." once when the store fills, and again after it has been under this share of the cap
    rock: 20,                              // ore in one rock of an asteroid field: a mining laser cuts the rock and it breaks into a chunk of this much ore
    rockHp: 100,                           // hit points of a rock: a laser takes them off, the rock glows and cracks, and at zero it breaks
    rockR: 22,                             // px, a rock's size (its hit circle, and how far from its middle a beam lands)
    reach: 70,                             // px: any ship of yours this close to a piece of ore takes it
    wreck: { raider: 4, drone: 6, gunship: 12, tower: 20, mother: 40 }, // ore a dead alien leaves where it died (a kind not listed leaves none)
    wreckLife: 30000,                      // ms a wreck's ore lies there before it is gone
    danger: 500                            // px: a mining ship keeps away from ore that has an alien this close to it
  },
  laser: {                                 // the mining lasers: the wing's (the drones), and the turrets' (Space held beside a rock, with no alien in reach)
    dps: 5,                                // hit points a second one mining ship takes off the rock it works (a rock is cut in 100 / 5 = 20 s by one, 4 s by five)
    range: 230,                            // px a mining ship's laser reaches (to the edge of the rock)
    hold: 150,                             // px from the rock a mining ship keeps while it works
    turret: 0.35                           // the share of a turret shot's damage that cuts a rock (the turrets are the same lasers: they do less to rock than to an alien)
  },
  mend: {                                  // repair in space with ore (card space-game-repair-with-ore, src/campmend.js; Troy, 22 Nov 2026: nothing builds ships any more, ore mends them)
    hullOre: 60,                           // ore for mending the whole hull from nothing (the dock's old price); a part costs its share
    min: 5,                                // the least a mend costs, a scratch included
    hullSecs: 8,                           // s a whole hull takes to mend (a part takes its share); the ore is paid when the order is given
    wardPoint: 0.1,                        // ore a hit point of a ship you protect (a transport, a hauler, a miner): half of a freighter's 200 is 10 ore
    wardSecs: 6,                           // s a whole hull of a ship you protect takes to mend
    range: 700,                            // px: the cruiser mends a ship you protect only when it is this near (a ship tucked in beside it always is)
    flownSecs: 60,                         // SLOW MEND (Troy, 21 Dec 2026; CAMP.flags.slowmend, src/campcockpitmend.js): s the cruiser takes to mend a whole hull of the fighter HE FLIES while he is within `range` of her, free (it was 40: CAMP.cockpit.mend 2.5 percent a second, which is the number again with the switch off; CAMP.cockpit.mend 0 still turns the mend off)
    flownDelay: 4000,                      // ms after any hit on him before that trickle runs again, by the battle clock C.t (as the shield's regenDelay): no mending under fire
    flownShield: 0,                        // Mission 1 only (src/m1deploy.js): points a second the cruiser adds to the small shield of the fighter he flies beside her, and it waits the shield's own delay after a hit; with the switch off it is M1DEPLOY.heal's 10 a second from 1.5 s after a hit. The pilots' (Noor, Pim) is as it was
    dockShare: 0.5                         // docked at an outpost the hull is mended at once for this share of the price
  },
  ranks: [                                 // the ranks (card space-game-campaign-ranks, src/campranks.js): the best scores of the missions flown, added up, are the points; a rank is held from `at` points; its extras are added to the bay. Card space-game-cut-escorts (Troy, 22 Nov 2026): the escort ship is gone, so a rank gives the same number of fighters in all that it gave in ships (fighters + escorts)
    { id: 'cadet', at: 0, fighters: 0 },           // the start: the wing of the bay, no more
    { id: 'ensign', at: 1000, fighters: 1 },        // one good mission (1,000 for the objectives)
    { id: 'lieutenant', at: 3500, fighters: 3 },    // about three missions at a good score (it was 2 fighters and 1 escort)
    { id: 'commander', at: 6500, fighters: 4 },     // about five (3 and 1)
    { id: 'captain', at: 10000, fighters: 6 },      // about seven: late in the second level (4 and 2)
    { id: 'commodore', at: 14000, fighters: 8 }     // the nine missions flown well (a mission is worth 1,000 to 1,900) (5 and 3)
  ],
  beamHum: {                               // the hum of a beam (card space-game-campaign-sounds): what src/audio.js beamHum is told
    rise: 2,                               // s of unbroken fire (Beam turrets tech, Space held, a turret on a target) until the hum has climbed all the way
    laserLevel: 0.8,                       // how loud the hum of a mining laser is (the same hum on any rock), against the beam turrets' 1
    alienLaser: 0                          // 1: a plain turret shot at an alien (a kind 'alien' beam in C.lasers) hums too, over its pew; 0: it keeps its pew only, and the hum is for rocks and the Beam turrets
  },
  missile: {                               // the missile launcher (F, or the order "missiles"): a homing missile for the mothership and the other big ships (card space-game-campaign-missiles)
    magazine: 6,                           // missiles you start with, and the full rack: the most R can queue is the empty slots of it
    max: 12,                               // the most the magazine can ever hold (C.missiles, a plain number: the ore code adds to it with campMissileAdd)
    auto: true,                            // MISSILES REBUILD BY THEMSELVES (Troy, 17 Dec 2026: "missiles rebuild automatically"): while the rack is not full and there is ore over the shield's reserve (CAMP.ore.reserve) the ship builds the next one, one at a time, `cost` ore and `reload` ms each; no spare ore and it stops, and the rack empties as he fires. false: only a rack at zero builds one by itself, as before (R queues the rest)
    reload: 10000,                         // ms a missile takes to BUILD (15000 until card space-game-missile-build-10s, Troy, 24 Nov 2026; the N panel's row Missile build time moves it; card space-game-missiles-cost-ore: the magazine no longer fills itself, src/campmissilebuild.js)
    cost: 20,                              // ore a missile costs to build, paid when its build starts (card space-game-missiles-cost-ore; Troy, 24 Nov 2026). The ship builds ONE by itself only at 0 missiles, each press of R queues one (card space-game-missile-queue); 0 makes them free again
    dockDeep: false,                       // MAY THE DOCK'S RELOAD SPEND THE SHIELD'S RESERVE (night of 19 Dec 2026, under CAMP.flags.dockreload): false, a stop in the hangar loads missiles only from the ore over CAMP.ore.reserve, as R and the ship's own builds do (Troy's rule of 17 Dec: the last ore is the shield's); true, it may spend the whole store down to nothing (his own stop, his own cost)
    delay: 700,                            // ms between two launches (the launcher cycles)
    lock: 2400,                            // px: a big ship this close to the carrier can be locked (the mothership first, else the nearest tower or gunship)
    bigKinds: ['mother', 'tower', 'gunship', 'pirateleader'], // the ships that count as big: the missile aims at them, its fuze goes off on them, they take `big`
    speed: 560,                            // px/s top speed
    launch: 120,                           // px/s it leaves the tube at
    accel: 800,                            // px/s per s: from there it gets up to speed
    turn: 3.4,                             // rad/s the missile turns toward its target
    life: 7000,                            // ms of fuel: out of it the missile dies with no bang
    fuze: 34,                              // px from the edge of a big ship at which the missile goes off
    blast: 80,                             // px: every alien this close to where it went off is hurt
    big: 100,                              // hit points a big ship loses (six missiles take 600 of the mothership's 700: the guns and the wing finish it)
    small: 10                              // hit points any other alien loses (a raider, a drone)
  },
  bay: {
    fighters: 3,                           // fighters in the bay at the start: THREE PILOTS, one for each squad (card space-game-three-pilots, Troy, 23 Nov 2026; CAMP.pilots). It was eight fighters in three squads of 3, 3 and 2: the pilot of a squad is as strong as the squad was (CAMP.pilotStrength)
    startOut: true,                        // true: the pilots are out beside the cruiser when a mission begins (card space-game-keys-orders; Troy, 23 Nov 2026); false: they start in the bay and leave on an order, as before (the node suites about the bay, and the launch queue, set it)
    launchEvery: 600,                      // ms between ships leaving the bay once Launch is ordered
    mouth: [2.9, 6.5],                        // px from the carrier's centre (x along the nose, y to the side): where a launched ship appears, one side and then the other: just in front of the launch tube of a hangar pod (CAMP_ART.cruiser.launch) // (was (21, 19.5) until card space-game-ship-look-default-on: the flat-cut hull is narrow forward of x 5, so a launched ship appears 3 px in front of the pod's front face, level with the launch tube)
    dockAt: 40                             // px: a recalled ship this close to the carrier lands (and is whole again when next launched)
  },
  pilots: [                                // THE THREE PILOTS (card space-game-three-pilots; Troy, 23 Nov 2026: "one fighter replaces each squad: Wedge (red, the leader), Kara (green), Apollo (yellow)"; src/campwing.js campPilots). A pilot is one fighter that flies for a squad: its ship has u.pilot (the id here) and u.squad, and the squad's group ('red', 'green', 'yellow') is that one ship. The order is the order the squads fill
    { id: 'wedge', name: 'Wedge', squad: 'red', lead: true },   // the name alone is shown (card space-game-page-hud-2, Troy, 25 Nov 2026: no Red 1, Red 2, Red 3 anywhere; the squads keep their colours); a `call` field, if a pilot has one, is still shown before the name (src/camptarget.js campSelLabel)
    { id: 'kara', name: 'Kara', squad: 'green' },
    { id: 'apollo', name: 'Apollo', squad: 'yellow' }
  ],
  pilotStrength: 8,                        // the wing's strength at the start, in fighters' worth: Wedge 3, Kara 3 and Apollo 2, the sizes of the squads they replace. A pilot's hull and gun are a lone fighter's times its share (campPilotStrengths). What a rank, the bay2 tech or the Earth refit used to add as fighters is added to this, one at a time to the pilot who has the least (Wedge first on a tie), so the wing stays three ships
  route: {                                 // the fork in an escort's road (card space-game-scout-route; src/camproute.js, docs/CAMPAIGN.md "Scouting the route"). DORMANT since card space-game-cut-lane-fork (Troy, 22 Nov 2026: "remove picking a lane"): no mission row has a `route` now; a row that writes one still gets a fork
    wait: 45,                              // s a convoy holds at the fork for the player's word when the mission's route says nothing; then it takes the route's default lane
    reach: 70,                             // px: a convoy is at a waypoint (the fork, a lane's middle, the join) when it is this near it
    panic: 1400                            // px: a convoy holding at the fork does not sit still with an enemy this close: she takes the default lane at once
  },
  hurt: {                                  // GETTING HURT MATTERS (Troy, 20 Dec 2026: "if im injured .. i need to be back near the cruiser to repair.. otherwise.. my guns may not work"; src/camphurt.js): only the fighter he flies, only its gun
    low: 0.6,                              // under this share of the hull the gun is slow, and a thin smoke trails him (src/campjuicehurt.js)
    bad: 0.3,                              // under this share the gun cuts out in bursts, and the smoke is thick with sparks
    slowK: 1.5,                            // times the gap between two shots while he is under `low` (a third fewer shots)
    burst: [1200, 800]                     // ms the gun fires, then ms it is dead, over and over while he is under `bad` (by the battle clock C.t: the same every run)
  },
  rvb: {                                   // REVIEW, BATCH B (Troy, 26 Dec 2026; src/rvb.js and its files; behind CAMP.flags.rvb and each row's own switch). Only aimCone is read by the sim
    textSize: 1,                           // B3: times the size of the flight's text (the N panel's row; 1 leaves it to the Options choice: Normal 1, Large 1.15, Larger 1.3)
    textFloor: 11,                         // B3: px: no flight text is smaller than this on the screen
    aimCone: 70,                           // B5: degrees each side of the nose inside which his gun aims by itself (the arc before was 157.5 each side)
    viewFloor: 0.9,                        // B7: while he flies a fighter the view is no further out than this zoom, unless the map, a scene or his own wheel asks
    viewEase: 0.6                          // B7: seconds a big zoom change takes
  },
  ownbars: {                               // HIS OWN SHIELD AND HULL UNDER HIS SHIP WHILE HE IS UNDER FIRE (Troy, 22 Dec 2026; src/campownbars.js, src/campownbarsdraw.js; behind CAMP.flags.ownbars, ?ownbars=0). PICTURE ONLY: no rule of the sim reads these. Sizes are screen px, times ms. The colours are the hostile bar's (CAMP.hitbar.colors). Up longer or shorter: `hold`
    hold: 3000, fade: 600,                 // the bars stay this long after the last hit on him, then fade over this
    drainHold: 90, drain: 350,             // the white piece a hit took: it stands this long, then drains away over this (with reduced motion there is none)
    amber: 0.6, red: 0.3,                  // the hull is green over `amber` of it, amber down to `red`, red under it (the hostile bar's bands)
    w: { k: 0.8, min: 28, max: 64 },       // the bars' width: this share of his ship's length on the screen, never under or over these
    h: 3, shield: { h: 3 }, between: 2,    // the hull bar's thickness, the shield bar's, and the gap between the two
    down: 0.42, gap: 8, back: 0.62         // the first bar stands this share of the ship's length, plus `gap`, screen-DOWN of the ship's middle; how dark the track behind a bar is
  },
  hurtcues: {                              // EVERY HIT ON HIS FIGHTER IS FELT (Troy, 21 Dec 2026; src/camphurtcues.js, src/camphurtcuesdraw.js; behind CAMP.flags.hurtcues, ?hurtcues=0). PICTURE ONLY: no rule reads these. Stronger or weaker all round: move `big` (smaller: every hit counts as bigger)
    low: 0.6, bad: 0.3,                    // the hull's shares: under `low` he is hurt (the arc is amber and stays), under `bad` badly hurt (red, and the slow pulse). The smoke at the same two marks is src/campjuicehurt.js (CAMP.hurt)
    big: 0.2,                              // a hit that takes this share of the whole hull is a BIG hit (full strength); a skiff's shot takes about 0.18, a duel hit 0.04
    floor: 0.3,                            // the strength of the smallest hull hit, 0 to 1 (so even a scratch is seen)
    shieldK: 0.35,                         // a hit the shield took whole: this share of the shake, and nothing red (the shield's own arc says it)
    flash: { ms: 120, a: 0.8, white: 0.4, r: 0.6, colorWhite: 0xffffff, colorRed: 0xff3048 },   // the ship's flash: its time, its strength, the share of the time it is white before it is red, its radius over the ship's drawn length
    sparks: { n: [4, 10], ms: 300, far: 34, spread: 1.0, w: 1.6, a: 0.95, color: 0xffc070, cap: 24 },   // the burst on the side the shot came from: how many (small hit, big hit), their life, how far they fly (screen px), the cone (rad each side), width, strength; the most up at once
    vig: { add: [0.2, 0.5], cap: 0.62, ms: 420, bias: 14, color: '255,40,66' },   // the red at the window's edge: what one hit adds (small, big), the most it ever is, its fade, how far its clear middle moves from the side of the shot (percent of the window)
    pulse: { a: [0.08, 0.26], ms: 1400 },  // badly hurt: the edge's slow red pulse, from and to, and one beat's time
    shake: { k: 1, px: [2.5, 8], ms: 150 },   // the view's shake: `k` TIMES ALL OF IT (0: no shake at all on a hit to his fighter), screen px for a small and a big hit, its time
    readout: { ms: 1500, flashMs: 220, a: 0.9, hold: [0, 0.22, 0.5], r: 0.95, min: 22, span: 1.3, w: 2.5, colors: [0x4fe0a6, 0xffb347, 0xff4d6d] },   // the hull arc under the ship: how long it shows after a hit, its white flash, its strength, the strength it KEEPS while whole / hurt / badly hurt (0: gone when calm), its radius over the ship's length and at least px, its length in rad at a whole hull, width, and the three colours
    glow: { a: 0.2, r: 0.75 }              // badly hurt: a red glow on the ship that beats with the edge's pulse: its strength and its radius over the ship's length
  },
  repair: {                                // a hurt fighter lands to be mended (card space-game-fighter-repair; src/camprepair.js, docs/CAMPAIGN.md "Repair"): the wing's fighters only, the enemy's never do
    kinds: ['fighter'],                    // who breaks off
    below: 0.25,                           // the share of its hull under which a fighter breaks off and flies home (card space-game-keys2-orders: a badly hurt pilot returns by itself; both numbers are on the N panel)
    within: 15,                            // s of flight (the way home over its top speed): a cruiser farther off than this and the fighter fights on
    time: 4,                               // s a landed fighter's turn-round takes WITH ORE, then it is whole again and goes out by itself (Troy, 17 Dec 2026: "ships when they recharge (fighters) take ore"; it was 20 and free)
    ore: 15,                               // ore the fast turn-round costs (the same decision; it was 0), taken only from the ore over the shield's reserve (CAMP.ore.reserve); with none to pay it is free and takes `slow` times as long, never refused
    slow: 4,                               // times as long a turn-round takes with no ore for it: 16 s, free, always (it was 2, and the free mend 20 s)
    dockSecs: 15,                        // DOCKING IS THE REAL REPAIR (Troy, 21 Dec 2026; CAMP.flags.slowmend, src/campdock0.js): s the hangar takes to mend a WHOLE hull of the fighter he flies, with ore; a part takes its share. He cannot launch until it is done
    dockMin: 2,                            // s: the least a repair in the hangar takes when any hull is missing (a scratch)
    dockMax: 30,                           // s: the most a stop in the hangar takes with no ore to spare (the share's time x `slow`, capped here so it is never absurd)
        pod: 20,                               // s the pilot of a shot-down flown fighter is away (the pod, src/campcockpit.js): as it was; no ore shortens it
    sayEvery: 5                            // s between two radio lines of the same kind (four fighters hurt together are one call)
  },
  tdisp: {                                 // the target display, in the corner the radar had (card space-game-target-display; Troy, 22 Nov 2026: "the bottom right mini map can go away, to make way to show the target selected"; src/camptdisp.js, src/camptdispscene.js)
    right: 18,                             // px from the right edge of the screen to the box
    beside: 12,                            // px between an open list and a display's box when the box steps out of its way (right of a left list for the FLEET corner, left of a right list for the target box; card space-game-w-list-covers-friend-box)
    line: 26,                              // px: the order-key line at the foot of the target box ("E  Attack" for an enemy, "E  Guard" for a friendly, lit or grey; cards space-game-keys-panels, space-game-keys2-panels): it is this much taller than the who box
    bottom: 64,                            // px from the bottom edge to the box (the key line's strip is under it)
    w: 320, h: 200,                        // px: the box (its width is the corner panel's, CAMP.corner.w; the target corners' room), about the radar's height
    every: 250,                            // ms between two readings of the ship: the numbers and the words are live four times a second (a new ship is read at once)
    pic: 76,                               // px: the picture's frame; the ship is drawn to fit it
    bar: { w: 86, h: 8 },                  // px: the hull bar and the shield bar
    color: { hostile: 0xff4d6d, friend: 0x7fe9ff }, // the frame: a hostile's red (the target's bracket), the cyan of a ship of yours or a neutral you are picking
    ink: { hostile: '#ff9aae', friend: '#9fe9ff' },  // the name and the line of what it is doing
    depth: 64                              // the draw order: over the edge arrows (62), under the lists (160)
  },
  sayhold: { ms: 5000, queue: 3, keep: ['camp.say.distress', 'camp.say.miner.short', 'camp.say.miner.all', 'camp.say.miner.bait', 'camp.say.stray', 'camp.say.l13.turrets', 'camp.say.l13.behind'] }, // the radio lines that stay up (card space-game-price-line-held): the miner's call, the price of answering it, the stray ship's warning stay for ms, and the lines that come in that time wait (at most queue) instead of replacing them. src/campsayhold.js
  l13: { turretsWait: 3, gapFar: 1100, gapGrace: 4, gapAgain: 25 },   // mission 1.3's two radio lines (card space-game-13-radio-lines, src/camp13lines.js): s after the first raid comes that the radio says to hold the turrets key; px the last hauler may be behind the next one (the haulers leave 12 s apart at 62 px/s: 744 px) before the radio says so, s of it before the first warning, s between two warnings
  card: { lock: 400 },                     // ms: after a card closes (the story, the briefing, a result, the pause) the missile key and a click on a ship do nothing for this long, and so does the first part of a new battle: the Enter that closed the card is not also a missile (card space-game-enter-card-fires-missile; missiles cost ore now). campPanelHold, src/camppanel.js
  corner: {                                // the four corner panels (card space-game-layout-fleet; Troy, 24 Nov 2026: "four corners, each a small title that never leaves, starting with its keys as plain key-cap chips; the details under a title open when its keys are used and fade after a few seconds; the current selection is written beside the title and never fades"): top left Q CRUISER, bottom left Q W FLEET, top right [ ] HOSTILES, bottom right O P FRIENDLIES. src/campcorner.js (the rule and the registry), src/campcornerscene.js (the drawing)
    edge: 18,                              // px: THE margin: from the screen's left and right edges to the corners' frames (the right ones end this far from the right edge: at.tr.x and at.br.x are W - edge - w), and where the glyphs of the bottom left texts start (the key line, the MISSILES count, the radio: x = edge - ink); card space-game-layout-align, Troy, 24 Nov 2026: the left corners and the bottom key strip shared no left edge
    ink: 2,                                // px: a text with a 3 or 4 px stroke draws its first letter this far right of its x (half the stroke and the letter's side)
    w: 320,                                // px: a panel's width (its title row and its details): room for the FLEET line (Q All pilots  W Guard Transport) and for FRIENDLIES and a name beside it (card space-game-fleet-sentence; it was 260, and 200 before card space-game-layout-align)
    depth: 64,                             // the draw order: over the edge arrows (62), under the lists (160)
    show: 4000,                            // ms the details stay open at full strength after the corner's keys are used (or campCornerOpen is called), then they fade
    hit: 4000,                             // ms they stay open after the corner says it was hit (FLEET: a pilot's hull went down)
    fade: 600,                             // ms the details take to fade out
    title: { h: 26, chipW: 22, chipH: 18, chipGap: 3, pad: 8, gap: 8, chips: 1 }, // the title row: its height, a key-cap chip's size and the space between two, the space at the left, and between the chips, the title and the selection; chips: the chip column is this many chips wide in EVERY corner (one each since card space-game-keys4-titles: S, Q, [ and ]), so every title starts at the same x
    gap: 4, pad: 8,                        // px between the title row and its details, and inside the details' frame
    radio: 70,                             // px from the screen's bottom to the bottom edge of the pilots' radio line (src/campchatter.js chatterSpot): the bottom left is the radio line's and the key line's now, above the key line (card space-game-keys5-corners)
    split: 114,                            // px: the row at 78 is two corners side by side (card space-game-keys6-layout): Q CRUISER in the first `split` px of the frame, and W with the pilots in the rest (less `splitGap`)
    splitGap: 4,                           // px between the two halves of that row
    stack: 6,                              // px between a title row and the one under it in the same stack (the left: Q CRUISER then W FLEET; the right: ] HOSTILES then [ FRIENDLIES); at.bl.y and at.br.y are the first row's y + its height + this
    item: { bar: 46, text: 20, key: 26, pic: 80 },  // px: the height of a detail line by its kind: a name with a number and a bar, a line of text, a key chip and its word, a picture row (src/camptcornerscene.js: the ship's picture, its type and its distance)
    bar: { dy: 22, h: 9 },                 // px: a bar's top below its item's top, and its height
    chip: 0x7fe9ff,                        // the key-cap chips' fill (the friend's cyan, as the order key's)
    at: {                                  // where each corner's title row sits (x: its left edge; y: the edge of the row at the screen's edge side, the bottom edge for a bottom corner; dir: 1 the details open downward, -1 upward). Left and right are what you command and everything else
      tl: { x: 18, y: 78, dir: 1 },        // Q CRUISER (card space-game-layout-cruiser; the key was S until card space-game-keys5-qwe): under its status (the SHIELD and HULL bars, src/campcruiserhud.js: they end 4 px above this row), at the top of the screen; the S list opens under the row. 78 since card space-game-missiles-cost-ore (it was 62: the fourth line)
      bl: { x: 18, y: 110, dir: 1 },       // E FRIENDLIES (card space-game-keys6-layout; Troy, 24 Nov 2026: the left corner is the bars, then Q CRUISER and W with the pilots on ONE row, then E FRIENDLIES): the second row of the left stack, under the row at 78 (78 + 26 + stack 6). Its details open downward; while the Q list or W's details above it are open this row slides down by their height (src/campcornerscene.js) and back when they fade
      tr: { x: 942, y: 78, dir: 1 }       // ] HOSTILES: its title row level with Q CRUISER's (it was 88 px lower: card space-game-layout-align); x is W - edge - w, the left margin mirrored; over it the ORE and MISSILES block (src/campcruiserhud.js, card space-game-ore-missiles-topright), ending 4 px above this row
    }
  },
  orderLine: {                             // THE ORDER AS A SENTENCE (card space-game-orders-f1-sentence; Troy, 27 Nov 2026: mock F; src/camporderline.js): the line under the left panel that reads WHO, the verb Enter will do and the target; the tip on the picked target
    check: 2500,                           // ms the check after Enter stays (an order was carried out)
    tip: true,                             // the small tip on the picked target in the world ("Wedge will attack"); false: the line only
    each: 1600,                            // ms each of the orders the pilots were sent on by themselves stays on the line, one after the other (card space-game-b12-c10-12-pilots-guard-miners: in 1.2 taking the stick sends the other two pilots to a miner each, "Kara  guard  Miner 1", src/campminerpilots.js)
    twice: 1000,                           // ms: a second Enter within this long of one that was taken switches the order just given to its secondary (card space-game-orders-f4-enter-twice): a ship you protect, guard then ESCORT; a rock field, mine then GUARD it; an enemy, the picked pilot attacks then THE WHOLE WING does
    row: true                              // card space-game-orders-f2-q-row (Troy, 27 Nov 2026: mock F): Q opens the cruiser's orders as ONE ROW at the top, to the right of the left panel, in place of the vertical list under it (a target sub-list still opens under the panel); false: the vertical list, as it was
  },
  drift: {                                 // THE DRIFT (card space-game-endless-drift; Troy, 4 Dec 2026: "i want the drift to be nearly infinite like space"): once the engines are off a ship keeps gliding; only the brake (DOWN, the autopilot's, a station-keeping ship's own) slows it
    loss: 0.01,                            // the share of its speed any ship loses each second with no thrust and no brake (was 0.45 for the cruiser and the flown fighter, 0.5 for the aliens, 0.38 for a dogfighter); the N panel's row 'Drift drag' (0.01: half the speed in about a minute; 0.45 is as it was)
    top: 1                                 // times every ship's top speed (the cruiser's, the flown fighter's, the AI's): 1 is today's, the cap thrust cannot build past; the N panel's row 'Top speed'
  },
  effort: {                                // BRAKING AND TURN-AND-BURN TAKE EFFORT (card space-game-heavier-brake-and-turn-effort; src/campeffort.js): on 1 is the lab and a preview or ?lab=1 page only, 2 every battle (the bots' measure)
    on: 1,                                 // 1: the lab and a lab or preview page; 2: every battle (the bots' measure); 0: off
    brake: 0.5,                            // the DOWN brake's jets, times this (0.5: a full-speed stop in 1.5 s)
    size: 0.5,                             // bigger hulls brake even weaker: divided by 1 + this * (weight - 1)
    penalty: 0.4,                          // the engine gives up to this share less while the nose is far from the way he goes, or he turns hard
    spool: 0.3,                            // s: the engine's return to full push after a hard turn
    minSpeed: 40,                          // px/s: under it the nose's angle to the drift counts for nothing
    weight: { fighter: 1, escort: 1.6, cruiser: 2.6 }, // how heavy a hull brakes, by kind
  },
  thrustBuild: {                                 // THRUST BUILDS WHILE UP IS HELD (card space-game-thrust-builds-speed-bar; src/campbuild.js): lab and lab or preview pages only
    time: 1.6,                             // s: UP takes this long to reach its full push (0: off)
    start: 0.2,                            // the share of the full push a tap starts at
  },
  fshield: {                               // FIGHTER SHIELDS (Troy, 7 Dec 2026; src/campfshield.js): the wing's fighters, lab and lab or preview pages only
    max: 15,                               // hit points the shield takes before the hull does (the fighter's hull is 36)
    delay: 4,                              // s without a hit before it fills again
    rate: 5,                               // hit points a second it fills at
    flownK: 3,                             // THE FIGHTER HE FLIES: its shield is this many times `max` (45), and fills that many times as fast, so empty to full takes as long (Troy, 23 Dec 2026, playing: "the sheild goes down to 0 way to fast"); the pilots' stay at `max` (1: his is the wing's; src/campfshield.js)
  },
  sharp: {                                 // A WIDER START VIEW (card space-game-sharp-wide-view; Troy, 7 Dec 2026: "zooming out by default 2 levels would be good but I dont want to lose the detail"; src/campsharp.js): lab and preview or ?lab=1 page only
    on: 1,                                 // 0 or 1: 1 = the flight starts `wide` zoom steps further out, ships still shrink with the zoom (0 = the old start view)
    wide: 2,                               // how many presses of - further out than the usual start (each is one step of 1.2)
    hires: 1,                              // 0 or 1: 1 = the canvas is drawn at `res` times the game's size (the screen's real pixels), the picture sharp when it is zoomed out; the HUD and the menus stay where they are (src/fillwindow.js)
    res: 2                                 // canvas px for a game px (2 on a 2x screen)
  },
  coast: {                                 // LONG HAUL'S COAST ON THE FIGHTER (card space-game-thrust-builds-speed-bar; src/handling.js classic drag 0.55): on 1 = letting go of UP, the flown fighter slows by itself (lab and preview or ?lab=1 page only); 0 = the endless drift
    on: 1,                                 // 0 or 1
    keep: 0.55                             // the share of its speed the ship keeps each second with the engine off (Long Haul classic 0.55; higher glides longer; DOWN still brakes)
  },
  grip: {                                  // TURNING GRIPS THE DRIFT (Troy, 7 Dec 2026; src/campbuild.js): lab and lab or preview pages only
    pull: 1.2,                             // per second at a full turn: the share of the angle between his path and his nose that is closed
    bleed: 0.25,                           // per second at a full turn: the share of his speed that is lost
  },
  nosegrip: {                              // THE PATH FOLLOWS THE NOSE WHILE THE ENGINE BURNS (night of 17 Dec 2026, src/campnosegrip.js; behind CAMP.flags.nosegrip): only the fighter he flies
    on: 1,                                 // 1: the lab and a lab or preview page or the night build; 2: every battle (the bots' measure); 0: off
    pull: 3.2,                             // per second with UP held: the share (as an exponent) of the angle between his path and his nose that is closed (the turn key's own grip, CAMP.grip.pull, is 1.2 and only while the key is down)
    min: 30                                // px/s: under it there is no path to turn
  },
  flipburn: {                              // FLIP AND BURN (Troy, 18 Dec 2026, src/campflipburn.js; behind CAMP.flags.flipburn): only the fighter he flies
    on: 1,                                 // 1: the lab and a lab or preview page or the night build; 2: every battle (the bots' measure); 0: off
    turn: 1.3,                             // times his own turn rate while he flips (a little quicker than his hand's)
    cone: 25,                              // degrees: the engine lights once the tail is within this of the way he is going
    time: 0.5,                             // s the main engine takes to stop his top cruise speed (the burn alone; the flip comes before it)
    min: 6                                 // px/s: under it he is stopped (the last of the speed is taken, the engine is out, the nose is his again)
  },
  boostkick: {                             // THE BOOST KICKS (night of 17 Dec 2026, src/campboostkick.js; behind CAMP.flags.boostkick): only the fighter he flies
    on: 1,                                 // 1: the lab and a lab or preview page or the night build; 2: every battle (the bots' measure); 0: off
    kick: 160,                             // px/s along the nose, at once, the moment the boost lights (the boost's top speed, 800, still holds)
    cool: 1.5                              // s before the next kick (a hammered Shift is one kick)
  },
  enemyFly: {                              // ENEMY FLIGHT (night card space-game-enemies-fly-like-me; src/campenemyfly.js): the pirates fly like the player; ON only on a lab or preview page (set there)
    on: 0,                                 // 1: the pirates fly like the player (a lab or preview page sets it)
    side: 0.12,                            // the share of the accel the small sideways jets have
    snap: 1.2,                             // their turn rate, times
  },
  slide: {                                 // A and D slide the cruiser and the fighter he flies sideways; the back arrow brakes and then backs up (card space-game-strafe-and-reverse; Troy, 4 Dec 2026; src/campstrafe.js). Campaign only; the AI's ships never do
    side: 0.6,                             // the sideways thrust, as a share of the forward thrust; the N panel's row 'Strafe thrust' (0: A and D do nothing)
    brake: 1,                              // THE BRAKE (card space-game-down-arrow-brake; Troy, 4 Dec 2026): DOWN held fires the jets that oppose the drift, any way, until the ship stops and holds; 1 is a full-speed stop in brakeTime; the N panel's row 'Brake strength' (0: DOWN is the plain drag brake, as before)
    brakeTime: 0.75,                       // s: a stop from the ship's own top speed at brake 1 (card space-game-brake-faster-launch-stop; Troy, 5 Dec 2026: "make the braking work faster": it was 1.5 s, now half; the N row 'Brake strength' still scales it)
    // (no reverse: Troy, 4 Dec 2026, via ORCH: "DOWN is the brake only. No backing up after the stop: he spins around instead"; the Reverse thrust row and its numbers are gone)
  },
  eme: { on: 1 },                          // card space-game-e1-is-me (Troy, 4 Dec 2026): 1 = E 1 is the ship he flies in every mission, the ships you protect are E 2 and up (src/camptarget.js campFriRegister); 0 = the old numbering (the ships first)
  turnjets: { size: 1 },                   // the side jets' size, a multiple (0 hides them; card space-game-steady-thrusters-side-jets)
  healthbars: { size: 1 },                              // the HUD health bars' size, a multiple of the base (src/camphealth.js)
  heading: { size: 1, ring: 1, marker: 1 },           // the heading triangle's size (a multiple, 0 hides it) and the shield ring: 0 off, 1 on a hit and under half (the default), 2 always (card space-game-heading-pointer-quiet-ring, src/campheading.js)
  reticle: {                               // the corner boxes round the ships (card space-game-reticles-only-when-tiny; Troy, 4 Dec 2026, with his own sizes: "the reticles.. at this zoom level its not needed": four friendly ships 20 to 30 px long, each in a box; src/campreticle.js): a ship wears a box only while it is SMALLER than this on the screen (its live length x the zoom, not the 2 Dec length)
    under: 14,                             // px: a ship this long or longer on the screen has no box; the N panel's row 'Reticle shows under (px)' (0: no ship box at all)
    fade: 4                                // px: the box fades in over this many px below `under` (14 to 10): full at under - fade or smaller
  },
  mark: {                                  // the squares come and go (cards space-game-pilot-squares-fade; Troy, 24 Nov 2026: "have the reticle squares disappear from the pilots after a few seconds", and the same for the selected targets; src/camptarget.js campMarkNow, src/camptargetdraw.js): the squares on the pilots WHO is show when WHO is picked, an order is given or the mission begins; the square on the target held (the enemy's or the friend's) shows when it is picked, and an order shows both; then they go
    show: 3000,                            // ms (the game's own clock, so a pause does not eat it) a square stays at full strength after it was brought back
    fade: 600,                             // ms it then takes to fade out (the target stays held and the corners' rows stay)
    verbs: ['launch', 'attack', 'escort', 'guard', 'recall', 'mine']   // the counters of C.orders that are the pilots' orders and bring both squares back (a missile, a power change and the convoy's orders do not)
  },
  radio: {                                 // THE RADIO SOUND on the characters' voices (card space-game-chatter-radio-fx; Troy, 29 Nov 2026; src/radiofx.js; only under ?chatter=1, behind CAMP.flags.radiofx): how much of it, 0 (none) to 1 (twice the tuned amount); 0.6 is the preview Troy listened to. On the N panel (the `systems` group)
    strength: 0.6                          // k of src/radiofx.js: the band, the crunch, the hiss and the bursts all scale with it
  },
  peek: {                                  // a pick that is off the screen glides the camera to it, holds, and glides back by itself (card space-game-pick-peek; Troy, 24 Nov 2026; src/campselzoom.js). All three are on the N panel (the `time` group)
    hold: 1500,                            // ms the camera stays on the picked ship once it is there
    glide: 400,                            // ms each way: out to the ship and back to the cruiser (eased, by time, so the same at any frame rate)
    zoom: 0.8,                             // the zoom a peek needs at least, so the ship is readable (a player already zoomed in farther keeps his); the zoom he had is given back after
    view: { left: 40, right: 40, top: 90, bottom: 80 } // px of the screen's edge a pick must be inside to count as ON the screen: clear of the edge, the status block above and the key line below
  },
  click: {                                 // the mouse on the flight view (card space-game-click-target; src/campclick.js)
    hit: 28                                // px on the SCREEN: the radius of the circle a click hits around a ship (a ship's own radius is never smaller), so it grows in the world as the view zooms out and a small far ship can be hit
  },
  target: {                                // the hostiles' key (card space-game-keys4-onekey; src/camptarget.js campTgtCycle)
    restart: 2000,                         // ms (the game's own clock) with no press of ] or \ after which the next ] starts again from the nearest hostile; a press within it steps on to the next one
    nose: 2.5                               // while a fighter is flown: ] and \ order the hostiles by distance times (1 + nose times the angle off the fighter's nose, in radians): 0 is the plain distance, 2.5 puts one dead ahead before one twice as near abeam (card space-game-chunk9-pick-from-nose). In the cruiser the plain distance, as it was
  },
  charge: {                                // the health bar on every ship you protect (cards space-game-protected-health and space-game-health-bar-quiet; Troy, 22 Nov 2026: bars on the transport, the haulers and the miners, a thin line until the ship is under attack; src/campcharge.js, src/campchargescene.js)
    amber: 0.6,                            // the hull share at or under which the bar turns from green to amber
    red: 0.3,                              // the hull share at or under which the bar turns red (a ship that is nearly lost)
    flash: 700,                            // ms a bar flashes white after its ship is hit (the hit's own tick; a ship tucked under the cruiser's shield takes the hit on the cruiser's, so its bar does not flash)
    color: { green: 0x6dff9c, amber: 0xffb454, red: 0xff4d6d }, // the bar's fill: the wing's mint green, the convoy's amber, the aliens' red (the map's own colours)
    loud: 4000,                            // ms the FULL bar (with its percentage) stays after the last hit: under attack and for this long after; with no hit, or this long after the last one, the bar is a thin line
    ease: 500,                             // ms the full bar then takes to shrink back to the thin line (a short ease, not a pop); a new hit makes it full again at once
    line: { h: 2, back: 0.3 },             // the THIN LINE (px on the screen, the same at every zoom): its height, and how faint the track is behind it that shows how much hull is gone (its length is the hull that is left, in the band's colour, no number)
    bar: { w: 38, h: 5, gap: 5, min: 14, back: 0.85 }, // px ON THE SCREEN, the same at every zoom: the full bar's width (the thin line's length too) and height, its distance over the ship's edge, the least the ship's half size counts for (a ship drawn at its minimum size, src/campzoom.js, is 10 px across), and how dark the frame behind the full bar is
    number: { font: 11, gap: 5, edge: 4 }, // the percentage at the right of the full bar: its size (px), its distance from the bar's end and the least it keeps from the screen's edge (card space-game-edge-percent-label-cut: it goes to the left of the bar when the right is cut off, and is not drawn at all when neither side fits or the ship is off the screen)
    mark: { w: 16, h: 3, gap: 5, line: 1 }, // px: the bar over a ship's mark on the Tab map (width, the full bar's height, distance over the mark; line: the thin line's height; no number on the map)
    list: { w: 46, h: 6 },                 // px: the bar at the right of a ship's row in an order's sub-list
    depth: 6                               // the flight view's draw order: over the ships (4 and 5), under the HUD
  },
  sensor: {                                // the carrier's sensors (card space-game-see-hostiles-earlier; Troy, 22 Nov 2026: "see hostiles earlier so I can send squads to meet them"; src/campsight.js)
    range: 9000,                           // px from the carrier: a hostile this near is SEEN: on the map, in the nav list and the target keys (A D S), in an edge arrow and in the radio's first call. 9000 is 21 s of the fastest raider's flight (430 px/s), 35 s of a drone's (260); a fighter that is out sees from its own circle too (`wing`)
    always: ['mother', 'tower'],           // the kinds that are always seen: the mothership and the towers are the mission's own marks, as they were before the sensors had a range
    group: 900,                            // px: hostiles this near each other are one group (one edge arrow, one radio call)
    delay: 2000,                           // ms from the first sight to the radio call: the wave's own line ("Wave 2 incoming.") is said first
    wing: 2600,                            // px: the sensor circle round each fighter that is out (the scouts' circle, now every fighter's: card space-game-cut-escorts): a hostile inside it is SEEN as one near the carrier is, and a cloaked anomaly inside it is noticed (src/campsight.js, src/campanomaly.js)
    idNear: 2600,                          // px: a fighter of yours this near a group, or the carrier itself this near it, tells what kind they are: the call names the kinds; with none near it says only how many
    mark: 6000,                            // ms a group that was just seen is marked: its edge arrow blinks
    arrows: 4,                             // the most edge arrows at once (the groups nearest the carrier first)
    friends: 2,                            // the most amber edge arrows at once for ships you protect that are in trouble and off the screen (the nearest first; card space-game-target-display: the radar is gone)
    sayEvery: 4                            // s between two calls (groups that come into sight in the same few seconds are one call)
  },
  fighter: {
    hp: 36,                                // hit points
    speed: 430,                            // px/s top speed
    accel: 520,                            // px/s per s
    turn: 4.2,                             // rad/s
    damage: 8,                             // hit points one shot takes off an alien
    delay: [450, 650],                     // ms between shots, from and to
    bullet: 700,                           // px/s of a shot
    range: 420,                            // px it shoots from
    aim: 0.3,                              // rad: how far off its target the nose may be and still fire
    hold: 240,                             // px: the ring it circles an alien at (pirateSteer's hold)
    beside: 150                            // px: how far from its convoy a fighter on the Escort order keeps station (it was the escort ship's)
  },
  ladder: { step: 1.6, kills: 5, set: 0, moment: 2000 }, // THE WEAPON LADDER (src/campladder.js): the damage each tier adds (times), the kills tier 2 needs (3, 6 and 10 times as many for tiers 3, 4, 5), a tier to be at whatever the kills say (0: by kills), and how long the unlock moment's banner stays (ms)
  fluid: { turnRise: 90, turnFall: 260, turnWeight: 0.3, thrustRise: 160, thrustFall: 320, glide: 0.5, reverse: 0, reverseTop: 0.6, reverseFrom: 45, reverseRise: 220 },   // the knobs of CAMP.flags.fluid (src/campfluid.js CAMP_FLUID_DEF says what each is)
  hale: {                                  // HALE'S NEW SHIP (card space-game-ship-handling-audit; Troy, 11 Dec 2026: "the new ship is not as nimble as the previous ones; it should be at least as nimble, maybe a little smaller"): the fighter Hale flies from mission 1.2 on and in the lab (src/m1story.js m1storyHaleShip). ONLY that ship reads this; every other fighter flies as CAMP.cockpit says
    turn: 4.9,                             // rad/s the nose turns (the plain fighter's is 3.6; the best hull in the game, the Talon, 1.35 times 3.6 = 4.86)
    accel: 900,                            // px/s per s of thrust (the plain fighter's is 720; the best hull, the Kite, is 900)
    size: 0.87,                            // times the drawn length (M1STORY.hale.k) and times the hit circle: 13 percent smaller, the picture and the hit circle together
  },
  cockpit: {                               // TAKING THE STICK OF A PILOT'S FIGHTER (card space-game-fly-fighter-l1; Troy, 26 Nov 2026: he loves how the Long Haul ship flies and wants it on a fighter, the cruiser left heavy; src/campcockpit.js; behind CAMP.flags.cockpit): the FLIGHT numbers are the Long Haul Wren's (src/data_ships.js, src/boost.js, src/handling.js classic), the COMBAT numbers are the pilot's fighter's own (CAMP.fighter)
    turnEase: 150,                         // ms: after the turn key is released the nose's turn rate eases out over about this long (card space-game-look3d-smooth-bank; the N panel's slider; 0 is today's dead stop). Only the flown fighter: the AI pilots keep their sim
    speed: 480,                            // px/s top speed (the Wren's)
    boost: 800,                            // px/s top speed while boosting (the Wren's)
    accel: 720,                            // px/s per s of thrust (the Wren's)
    boostAccel: 25 / 12,                   // the thrust times this while boosting: 1500 (the Wren's)
    turn: 3.6,                             // rad/s the nose turns (the Wren's 0.0036 a ms)
    drag: 0.55,                            // velocity kept after one second with no thrust (the Wren's)
    brakeDrag: 0.12,                       // the same with the brake held (the Wren's)
    matchRate: 1.5,                        // 1/s: how fast the flown fighter's velocity closes on the target's (a share of the gap each second, so a gap of 300 px/s is pulled by 450 px/s each second: his thrust, 720, wins for a moment and the matching takes over when he lets go); the N row 'Match target speed strength', 0 is off
    matchAngle: 70,                        // deg: the matching holds only while his nose is within this of the way the target is going (he flies WITH it); steering away lets go
    matchMin: 25,                          // px/s: a target slower than this is fixed (a tower, a station): no matching
    settleWithin: 10000,                   // ms: a fighter the pilot takes this soon after it left the bay does not carry the cruiser's glide (card space-game-brake-faster-launch-stop; Troy, 5 Dec 2026: "dont drift but come to a stop after launching"); 0 is off
    settleKeep: 0.02,                      // velocity kept after one second while it settles (about a second to a stop); his own thrust, slide or brake ends the settle
    fall: 900,                             // px/s each second the top speed comes down after the boost (the Wren's BOOST.fall): a fade, not a wall
    store: { max: 100, drain: 25, pause: 1000, regen: 17, back: 0.25 }, // the boost store (the Wren's src/boost.js BOOST and its first booster tier): units, units a second while boosting, ms before it refills, units a second refilling, the share that unlocks it after it ran dry
    towerK: 3,                             // times the damage the fighter's shots deal to a TOWER (card space-game-fighter-job-33, BRIEF 8 proposal C: the fighter clears the towers on one side so the cruiser comes in there; at 1 one tower took 30 s and 150 of its hull, so it could never)
    hpK: 2,                                // times the pilot's hit points while he flies it (Troy, 26 Nov 2026: double, 72, so he is not shot down in seconds while he learns; brief 8 asked for it to be lower so the fighter is shot down now and then: the bot is too evasive to show when a human is, so Troy judges it in play; 0.65 is where the ace bot starts to die in 3.2 and 3.3, 3 and 9 percent of the runs: docs/night/cockpit-sweep.md); the hull is scaled back by the same ratio when he hands it back, so taking and giving cannot heal or hurt
    damageK: 0.425,                        // times the pilot's shot damage (CAMP.fighter.damage): 0.425, with three times the rate (Troy, 26 Nov 2026, after flying it: the fire rate was too slow) the flown gun deals about 1.3 times a pilot's, not the Wren's 94 a second (which equals the whole wing). Was 0.5 until card space-game-player-damage-down (Troy, 27 Nov 2026: flying the fighter is a bit easy, less damage per shot): 15 percent less; 25 percent (0.375) broke the fighter's share of the kills in 1.1 and 3.1 and the cruiser's own cut cost the plain bot 1.1, see docs/CAMPAIGN-TUNING.md
    rateK: 3,                              // times the pilot's rate of fire (CAMP.fighter.delay: one shot every mean delay over this, steady, no random gap): 3 is a shot every 183 ms against the pilot's 550 (the Wren fires every 160); the pilots' own guns, CAMP.fighter, are unchanged
    assist: 1,                             // AIM ASSIST strength (card space-game-fighter-auto-target; Troy, 4 Dec 2026): the share of the lead correction applied to a shot sent inside the cone: 0 is straight shots (today's gun without help), 1 is the full lead (the shot and the ship meet); the N panel's 'Aim assist' row
    autoRange: 100000,                     // px: the auto target looks this far (edge of the hull) for the nearest seen hostile; 100000 is anywhere (card space-game-fighter-auto-target-2; Troy, 4 Dec 2026: "y nearest anywhere": it was 700); the N panel's 'Auto target range' row
    autoHold: 0.4,                         // s: after the auto target dies or leaves range the next pick waits this long, so the bracket never flickers between two ships
    turretArc: 315,                        // card space-game-fighter-guns-as-turrets (Troy, 6 Dec 2026): total degrees, centred on the nose, inside which a shot at the picked/auto target is a turret shot (always lands); outside it flies straight with no help. 0: off, the older aim rows rule. N row Gun arc
    quickBeat: 0,                          // card space-game-quick-mission-loop: the beat a quick Mission 1 (lab, ?lab=1&quick=1) restarts at: 0 launch, 1 probe, 2 distress, 3 ambush, 4 leader (src/campquick.js). N row Start at
    aimCone: 90,                           // AUTO-TARGET (card space-game-fly-fighter-aim-help; Troy, 26 Nov 2026 evening: "flying the small ship is fun, firing is tough"; src/campcockpitaim.js): degrees either side of the nose within which the flown gun finds a hostile (the one the ] key picked if it is in the cone, else the nearest) and sends each shot along the lead point to it. 0: no help, the nose is the aim as before (the N panel's slider, 0 to 30); outside the cone the shot goes straight
    aimReach: 0.85,                        // the share of a shot's flight (its speed times its 1.4 s of life: about 980 px) the guns look out to: past it a shot would not arrive
    aimSpeed: 1,                           // card space-game-fighter-turret-aim (Troy, 4 Dec 2026: "i want the SPEED AND CONNECTION to be like the cruiser"): a shot the help sent flies at this times the cruiser turrets' shot speed (CAMP.carrier.pdSpeed, 800 px/s; the plain shot keeps CAMP.fighter.bullet, 700), with the fighter's own shot upgrades; 0: the plain speed for helped shots too. The N panel's 'Aimed shot speed' row
    aimAhead: 1,                            // the share of the lead point the shot is sent to (campLead's own maths, with the fighter's own speed and shot): 1 is where shot and ship meet, 0 is where the ship is now
    aimK: 0.07,                            // times the damage of a shot the auto-target sent (card space-game-fighter-turret-aim, Troy, 4 Dec 2026: "aim damage being low is good"; the cone 90, the full lead and the turrets' shot speed make the ace bot hit 70 to 90 shots in a hundred, so each hit takes less: 0.07 holds its damage a second of fire to 1.0 to 1.2 of what it was with the cone 20, 6 seeds each of missions 1.1, 2.1 and 3.1, measured on main c2d75d74, PROJECT_STATUS.md; the old price, 0.32, belonged to 36 to 40 in a hundred and held the damage the ace deals a second while Space is held to 1.01 of what it was and over its time in the cockpit to 0.97, 32 seeds of every mission, measured on main with the card: PROJECT_STATUS.md); a shot with no help (the cone 0, nothing in the cone) is the table's plain damageK
    leadSize: 1.5,                         // card space-game-bigger-lead-circle (Troy, 5 Dec 2026: "make the circle target lead bigger so its easier to hit the enemy"): times the lead circle's drawn radius AND the angle the nose may be off the lead point and still light it (aimOn); 1 is the old size; N panel row Lead circle size
    boltSteer: 140,                        // card space-game-aim-assist-stronger (Troy, 5 Dec 2026: still too hard to hit): degrees a second his bolts may turn toward where the selected target will be (src/campaimassist.js); 0 is off. N row Aim help strength
    boltCone: 35,                          // degrees: a bolt steers only while its heading is within this of the intercept bearing. N row Aim help cone
    lockMode: 0, zvolley: 1, zvM1: 0, zvOre: 5, zvShip: 0, zvCap: 10, zvTrickle: 4, zvHeavyCost: 4, zvHeavyDmg: 4, zvDmg: 3, zvSpeed: 1.3, faceTarget: 0, fleetq: 1, fqShip: 0, fqTough: 0.25, fqRefill: 4, lockTime: 0.2, lockMax: 6, lockCone: 40, lockRange: 900, lockDmg: 3, lockHome: 360, lockGap: 0.07, lockCool: 1.2, lockSlow: 0.35, lockSlowTime: 0.3, // card space-game-night-lockon: lockMode 0 Manual / 1 Lock-on volley (src/camplockon.js); the rest are its N rows
    forgive: 0.6,                          // times the selected enemy's radius added to the radius his bolts hit at (0: off). N row Hit forgiveness
    aimOn: 4,                              // degrees: the lead marker is lit (bright) when the nose is within this of the lead point and the hostile is in the guns' reach
    aimMark: 30,                           // degrees: with the cone 0 the lead marker still shows the hostile it would track at this angle, so a player who aims himself has the lead point to aim at; no shot is sent anywhere
    spares: 3,                             // SPARE FIGHTERS a mission (Troy, 20 Dec 2026; src/camphurt.js): each pod uses one; shot down with none left, no fighter comes back for him and he flies the cruiser for the rest of the mission (the mission is not lost). The Flight Lab has no limit
    pod: true,                             // THE POD (card space-game-chunk5-pod-eject; Troy, 26 Nov 2026): the fighter he flies, shot down, loses no pilot: a pod leaves the wreck, the view goes back to the cruiser, the pilot is away CAMP.repair.pod (20 s) and C waits for him; nothing is charged (no kill, no ship lost). false: today's death (the pilot is lost for the mission)
    leadK: 1,                              // THE LEAD (card space-game-b10-c1-lead-shots; BRIEF 10 chunk 1, Troy, 27 Nov 2026: yes): the share of the full lead the hostile fighters (CAMP.break.kinds) aim at him with: 1 where he will be when the shot gets there, so he can really be hit; 0 where he is, as it was; between, a partial lead (src/campbreak.js campLeadAt). Aim only
    baitR: 500,                            // THE BAIT (card space-game-b10-c15-tune-11; BRIEF 10 chunk 15, Troy, 27 Nov 2026: yes): px: a pirate this near the fighter he flies shoots at it, not at the hauler its wave names (src/camppirates.js campPirateBait); 0: it does not (the pirates go for their haulers whatever is near). Choice only: no hit point, damage, rate or speed
    mend: 2.5,                             // THE SLOW MEND (card space-game-b12-c8-cruiser-mends-slow; BRIEF 12 chunk 8, Troy, 27 Nov 2026: yes, but slow so it is not overpowered; src/campcockpitmend.js): percent of the flown fighter's hull a second that the cruiser mends it while it is within CAMP.mend.range (700 px) of her: 2.5 is a whole hull in 40 s, so it is a trip back, not a heal in a fight. Free (no ore). 0: off, the fighter is as it was. The N panel's slider
    turrets: 'auto'                        // the cruiser's turrets while he is away: 'auto' fire by themselves at what threatens it (aliens and torpedoes, not rocks), 'off' fire only while Space is held (Space is the fighter's gun then, so none)
  },
  wing: {                                  // the wing's groups, verbs and targets (card space-game-campaign-wing-targets; src/campwing.js): campWingOrder(C, group, verb, target, how)
    groups: {                              // three built-in groups, as data (a list of kinds, or of ship ids): numbered groups drop in later as C.groups[id] = { name, ships: [ids] }
      fighters: { name: 'Fighters', kinds: ['fighter'] },
      all: { name: 'All ships', kinds: ['fighter'] },                // the same ships as Fighters now (card space-game-cut-escorts: there is no escort ship)
      red: { name: 'Wedge', kinds: ['fighter'], squad: 'red' },       // the fighters' three squads (card space-game-fighter-squads; Troy, 22 Nov 2026): a squad is the fighters whose u.squad is its id
      green: { name: 'Kara', kinds: ['fighter'], squad: 'green' },
      yellow: { name: 'Apollo', kinds: ['fighter'], squad: 'yellow' }
    },
    squads: ['red', 'green', 'yellow'],    // the squads in the order they fill: a fighter that leaves the bay joins the one with the fewest ships out (a tie goes to the first of these), so six are two and two and two and a seventh makes Red three; a ship lost or mended gives its place back
    squadColor: { red: 0xff5a4a, green: 0x3ee86a, yellow: 0xffd23a }, // a squad's colour: its dots on the map (src/campmapdraw.js), shown only for a squad in focus, and the picture of its fighter in the displays (src/camptdispscene.js); the ring it made in flight is gone (card space-game-friendly-display: the friend's square, src/camptargetdraw.js) (card space-game-squad-rings; the fighters themselves are all drawn alike): three hues apart, bright on the dark
    ringKeep: 8000,                        // ms: the mark (the friend's square on its fighters; it was a ring) of a squad stays on after an order was given from its list (the list closes), until another squad is in focus, X clears the target, or this long has passed (src/campwing.js campSquadsShown)
    verbs: {                               // kinds: what the verb takes as a target (enemy, friend, convoy, place, point, pickup, cache, anomaly, rock); group: who it addresses when none is named (today's orders); need: a target must be named
      attack: { kinds: ['enemy'], group: 'fighters' },
      escort: { kinds: ['friend', 'convoy'], group: 'fighters' },     // Escort the convoy: a SQUAD order (the fighters fly beside the convoy ship); there is no escort ship (card space-game-cut-escorts)
      guard: { kinds: ['place', 'point', 'friend', 'convoy', 'anomaly'], group: 'all' },     // an anomaly too: a squad that flies there is a ship in range of it, and the cloak shows (src/campanomaly.js)
      hold: { kinds: ['place', 'point'], group: 'all', need: true },                     // fly there and stay, firing at what comes into range
      fetch: { kinds: ['pickup', 'cache'], group: 'fighters' },                          // fly over it: a ship of yours takes ore and caches it touches
      mine: { kinds: ['rock', 'pickup'], group: 'all' },
      recall: { kinds: [], group: 'all' }
    },
    smart: { enemy: 'attack', friend: 'escort', convoy: 'escort', place: 'guard', point: 'guard', pickup: 'fetch', cache: 'fetch', anomaly: 'guard', rock: 'mine' }, // the verb a right-click does for a kind of target
    holdAt: 60                             // px: a ship ordered to hold at a point is there when it is this near it, and stops
  },
  break: {                                 // THE BREAK (card space-game-chunk6-enemy-break; Troy, 26 Nov 2026, brief 8 proposal A, docs/fly-and-fighter.html; src/campbreak.js): a hostile fighter with the fighter THE PLAYER FLIES on its tail turns hard across his nose for a moment, then goes on as it was. Steering only: no hit points, damage or speed. The wing's fighters have their own dogfight moves (CAMP.dog) and are not this
    on: true,                              // false: no ship breaks (the tests' and the bots' way back to the steering of before)
    kinds: ['skiff', 'cutter', 'raider', 'drone'], // the hostile fighters: the pirates' skiff and cutter and the aliens' raider and drone; not a torpedo boat, a gunship (the brute is one), a tower or the mothership
    range: 300,                            // px: the flown fighter is this near or nearer
    cone: 0.9,                             // rad: and within this of dead astern of the hostile ship (it is on its tail)
    nose: 0.7,                             // rad: and has its nose within this of the hostile ship (it is chasing it, not passing)
    turn: 1.5708,                          // rad: the heading it breaks to, off the line from the chaser to it (a right angle: across the chaser's nose)
    turnK: 1.6,                            // times its own turn rate, while it breaks (a hard turn)
    ms: 700,                               // how long it breaks
    cool: 3000,                            // ms after it, before it can break again (so it does not jitter)
    pair: {                                // THE PAIR (card space-game-chunk7-enemy-pair; brief 8 proposal A, second behaviour): when a hostile fighter breaks, the nearest other one comes round behind the chaser instead of going on as it was
      range: 500,                          // px: a hostile fighter this near the one that breaks is its partner
      ms: 2500,                            // how long the partner comes round (it gives up then, and goes on as it was)
      behind: 220,                         // px: the point it flies to, dead astern of the chaser (its six o'clock)
      reach: 140,                          // px: near this to the point, it has come round: it goes on as it was (and attacks)
      cool: 4000                           // ms after it, before it can be sent round again
    },
    extend: {                              // THE EXTEND (card space-game-chunk8-enemy-extend; brief 8 proposal A, third behaviour): a hurt hostile fighter runs out and comes back in
      below: 0.5,                          // share of its hull: under this it extends (once: a ship that has come back fights on)
      near: 900,                           // px: the flown fighter is this near or nearer (it is being fought, not far off)
      out: 600,                            // px: it runs straight away from the flown fighter until it is this far from it
      ms: 3500                             // the most time it runs (a fighter that cannot get away turns back after this)
    }
  },
  duel: {                                  // THE DUEL (card spacegame-m1-duel-test; Troy, 20 Dec 2026; src/campduel.js; behind CAMP.flags.duel): a few hostile fighters that fight the fighter he flies one at a time
    n: 3,                                  // how many fighters Mission 1's ambush is (skiffs), in place of its wave
    secs: 2.5,                             // TOUGH ENOUGH: each takes this many seconds of HIS gun held on it (his gun is not changed: the hull is worked out from the gun as it is when they come, src/campduel.js campDuelHp). On the page: his aimed shot takes 0.71, a shot every 183 ms, 3.9 a second, so a hull of 9.8
    hp: 10,                                // the hull when nobody flies a fighter as they come (no gun to measure)
    breakDist: 420,                        // px: his fighter this near, on its tail, and it breaks (his gun's own reach)
    cone: 0.9,                             // rad: he is within this of dead astern of it
    nose: 0.5,                             // rad: and has his nose within this of it (he is chasing it, not passing)
    turn: 1.9,                             // rad: how far off its heading it breaks, left or right (the side is drawn from the battle's seeded numbers)
    turnK: 2,                              // times its own turn rate while it breaks (the skiff's is 4.2 rad/s: 8.4 in a break; his fighter turns at 4.2)
    ms: 800,                               // how long it breaks
    cool: 1700,                            // ms after a break before it can break again
    jink: 0.4,                             // the share of the breaks that reverse half way (a jink)
    jinkTurn: 1.4,                         // rad: how far the other way a jink turns
    ring: 700,                             // px: the others circle him this far out, and do not shoot
    ringStep: 0.5,                         // rad: how far round the ring ahead of itself a circling one flies to
    his: true,                             // the cruiser's guns, the escorts and the pilots that fly themselves leave them alone while he flies a fighter (it is his fight); false: they join in
    pass: 140,                             // px: the lead, this near him on its run, is past: it flies on out
    outMs: 3500, out: 520,                 // ms, px: it flies out this long, or until it is this far from him, then turns and comes back
    veer: 0.35,                            // rad: how far off its heading it flies out (left or right, seeded): it does not fly the same line back
    lead: 1,                               // the share of the full lead it aims with (1: where he will be when the shot gets there)
    range: 620, aim: 0.22,                 // px, rad: it fires inside this range with its nose this near its aim, and the shot goes along the aim (so a fighter that flies straight is hit, and one that turns is not)
    shot: [140, 220],                      // ms between its shots on a run (a burst: about six shots a pass)
    hit: 0.03,                             // the share of his WHOLE hull a hit takes (216 on the page: 6.5 a hit; a fighter that sits still is shot down in about a minute, and his gun fails under 60 percent, src/camphurt.js)
    bullet: 600                            // px/s of its shot (the skiff's own is 540)
  },
  dog: {                                   // DOGFIGHTS (card space-game-fighter-dogfights; src/campdogfight.js): how the fighters (the wing's, and the aliens' raiders) fly a duel, as the Vipers do: the engine pushes along the nose, so a ship turns to where it means to go, swoops past, breaks, comes round again, and flips to fire back at one on its tail
    flown: { pull: 6, bleed: 0.5, snap: 1, maxLag: 0.5 },      // AT THE SHIP HE FLIES (CAMP.flags.foedog; Troy, 11 Dec 2026: "enemy flies BACKWARDS"): the hostile fighter never pushes against its own travel, and its path swings round to follow its nose, per second (6: a turn is a banked arc, not a slide), losing this share of its speed a second at a full reversal (0.5); maxLag: the most its path may be off its nose, rad (0.5: about 29 degrees; the hard rule that it never flies tail-first, Troy 11 Dec); snap: the turn rate times when it turns hard (1: the plain rate, the turn limit; the wing's duels use 1.7). Nose follows travel; it turns round to come back
    kinds: ['fighter', 'raider'],          // who flies it (and the pirates whose base is the raider: the skiff): they fight one another this way; against a drone, a gunship, an escort, the mothership or Earth they keep the pirates' own circle and pass
    retro: 0.45, side: 0.35,               // the share of its accel a ship has backwards and sideways (the nose is where the big engine points): to brake or to turn it has to bring the nose round first
    drag: 0.62,                            // the share of its speed a dogfighter keeps after a second (the game's own is 0.5): it carries some of it round a turn and drifts through a flip
    snap: 1.7,                             // times the table's turn rate while the nose comes round for a break, a flip or a jink
    hold: 330,                             // px: the gun range a ship tries to keep to its target (it slows to this on the way in, and follows a target that runs)
    pass: 150,                             // px/s: the least closing speed it flies in at: it drives in for a pass, it does not stop at the gun range
    cone: 0.6,                             // rad: the nose stays on the lead point while the push it wants is within this of it; further round, the nose goes to the push
    near: 120,                             // px: this close it is past, and breaks away
    far: 1100,                             // px: farther than this it just flies in, burning
    lead: { fighter: 0.8, raider: 0.55 },  // how much of the lead (where the target will be when the shot gets there) the ship aims with: 1 is the exact lead, 0 aims where the target is
    breakOff: { angle: 1.9, time: [0.5, 0.9], to: 330 }, // the break after a pass: rad off the line to the target, how long (s), and how far (px) it must be before it comes round again
    flip: { off: 2.2, range: 420, time: [0.9, 1.5], every: 4.5 }, // the flip and burn: when the target is this far (rad) off the nose, i.e. behind, and within range px, the ship turns on the spot and brakes with the main engine, firing as it comes round; for time s, at most once in every s
    jink: { aspect: 0.32, range: 520, rate: { fighter: 2, raider: 0.8 }, time: [0.45, 0.85], every: { fighter: 1.2, raider: 2.5 } }, // a ship with an enemy's nose on it (within aspect rad, range px) throws itself aside: a chance of rate a second (the wing's pilots do it more than the aliens'), once in every s, for time s
    circle: { limit: 4.5, decay: 0.12, extend: [0.7, 1.1], every: 3 }, // NO CIRCLING (card space-game-fighter-flight): a fighter that has turned the line to its target round by this much (rad, one way) without a pass breaks off and EXTENDS: flies straight away from it for a time (s), then comes back in head-on; the turn it has made fades by decay of its size a second, and it extends at most once in every s
    pair: { range: 1500, keep: 2400, every: 600 }, // the pairing: a fighter and a raider within range px of each other fight one on one, and the pair holds until a ship is lost or they are keep px apart; looked at every ms
    byOrder: true                          // WHILE AN ORDER FLIES HALE (a click order, a Q order, C or X) the hostile fighters fight him as they fight a wingman, not with the rules against the stick (card space-game-skiffs-treat-hale-as-wingman; Troy, 12 Dec 2026; src/campdogfight.js campDogOrdered). false: as it was
  },
  flight: {                                // FLIGHTS (card space-game-fighter-flight; src/campflight.js): a squad guards or escorts in a loose formation beside and behind what it protects, not in a circle round it
    beside: 150,                           // px: how far from the edge of the thing (its radius is added) the leader of a squad flies
    anchors: [                             // where each squad's leader flies, in the protected thing's own frame (back: forward is +, so - is behind; side: right is +), as a share of that distance: red, green, yellow in the order of CAMP.wing.squads
      { back: -0.6, side: -1 },            // red: the port quarter, a little behind
      { back: -0.6, side: 1 },             // green: the starboard quarter
      { back: -1.8, side: 0 }              // yellow: astern
    ],
    gap: 60,                               // px between the ships of a flight: a wingman is this far behind and this far (times vee.side) out from the one before
    vee: { back: 0.9, side: 0.8 },         // the vee: a row of two wingmen, left and right, is gap * back behind its leader and gap * side out from him; the next pair a row farther
    reach: 700,                            // px: an alien this near what a flight guards is a threat the flight breaks off to meet (as it was)
    self: 450,                             // px: or one this near the ship itself (as it was)
    leash: 3000,                           // px: THE CHASE LEASH (card space-game-pilot-chase-leash; Troy, 24 Nov 2026: a pilot chased a pirate that had broken off 10 to 17 km from Ceres and left the miners open to the next raid). A pilot that is guarding, and is further than this from what it guards (the ship, place or point it guards, else the cruiser), breaks off a chase of any foe it picked by itself; a pilot that is attacking breaks off a chase of a RUNNER (a pirate that has broken off) the same way; an attack order on a foe that is still fighting, named or picked, is kept however far. 0 is no leash (it was none). The N panel has the row
    cover: { range: 520, aspect: 0.5 },    // a WINGMAN covers its leader: an alien within range px of the leader with its nose within aspect rad of the leader (it is shooting at him) is the wingman's foe, before the one it would have picked
    catchUp: 220,                          // px: farther than this from its slot a ship points where it is flying; nearer, its nose goes the way of what it flies beside
    rest: -Math.PI / 2                     // rad: the heading a flight takes beside a place or a point, which has no nose (north)
  },
  strafe: {                                // STRAFING RUNS (card space-game-fighter-flight; src/campflight.js campStrafe): how the wing's fighters fly at a ship that is no dogfighter (a drone, a gunship, a tower, a torpedo boat, the mothership): in on a lane beside it, firing, peel away, out wide, and in again; no ring round it
    miss: 130,                             // px: the lane passes this far (past the target's radius) beside the middle of it: a run past it, not a ram
    near: 70,                              // px (past the target's radius): this close it has passed, and peels away
    peel: [0.5, 0.8],                      // s: how long the peel lasts (the nose where it flies, off the line to the target by peelAngle), before the ship flies on out
    peelAngle: 1.0,                        // rad: the peel's angle off the line away from the target (it breaks to one side)
    wide: 560,                             // px (past the target's radius): out this far it turns and comes in again, on the other side of the line
    passed: 45,                            // px: it has passed the target when it is this much farther off than the closest it has been on the run, and it peels away (the lane goes by the target, it does not hang round it)
    inMax: 4,                              // s: a run in that has been in gun range this long without reaching the target breaks off anyway and comes in again (the clock does not run while it is still closing)
    burst: 0.5,                            // times the fighter's own delay between shots while it is on a run in: a pass is short, so the guns fire in a burst; set so that a flight deals about what the old circling dealt to a ship that fights back (a gunship: 925 a 40 s against 962; the mothership 4,003 against 4,248)
    burstBy: { drone: 0.46, tboat: 0.45 }   // the same for the kinds the old circling hurt more: a quick drone (the pirates' cutter is one) is hard to line up on a lane, and a torpedo boat dodges (the base kind of a pirate is looked up: CAMP.pirate.kinds)
  },
  convoy: {
    hp: 200,                               // hit points of a freighter
    speed: 120,                            // px/s: the same as the MULE of the escort call
    speedScale: 1                          // times the speed of every convoy a mission row makes (the transport's 54, the haulers' 62): the tuning panel's one number for them
  },
  convoyOrders: {                          // orders for the escorted ships (card space-game-convoy-orders; src/campconvoy.js; docs/CAMPAIGN.md "Convoy orders"): Tuck in, Hold here, Run for it, Carry on; the page CONVOY of the FLEET panel, the strip and the voice
    kinds: ['freighter', 'miner'],         // the ships that take them: the convoys (the transport, the haulers) and the neutral miners
    bubble: 120,                           // px: Tuck in. A ship this close to the cruiser is under its shield: a hit on it is a hit on the cruiser's shield instead (then its hull). It flies to the cruiser, and goes on along its road only while it stays inside
    run: 1.6,                              // times its own top speed: Run for it, full speed to its goal (a miner goes home), and no cover
    accel: 160,                            // px/s per s: how fast a ship under an order gains or loses speed (a held ship stops in a second or so); without an order a convoy ship goes at its speed at once, as ever
    slots: [[-15, -14.4], [-15, 14.4], [-27.4, -14.4], [-27.4, 14.4], [-39.8, 0], [-3.3, -18.9]] // px, in the cruiser's frame (x along its nose, y to its right): where the tucked miners lie under the shield (a convoy ship holds its road and only keeps inside the bubble)
  },
  warp: {                                  // the warp cinematic at the start of a level that warps in (src/campwarp.js): times are seconds from its start, places are fractions of the screen, sizes are px
    total: 7.2,                            // s: the whole cinematic (6 to 8); any key skips it
    grace: 0.4,                            // s: a key in the first moments is ignored (the key that started the level may still be down)
    pull: [0, 2.2],                        // s: Earth and the Sun pull away behind the carrier and shrink
    stretch: [0.9, 3.0],                   // s: the stars stretch into streaks: the speed builds from nothing to full
    tunnel: [2.4, 5.7],                    // s: the bright tunnel (ribbons, gates, the light at the nose) comes up and runs at full speed
    flash: [5.3, 6.1],                     // s: the white flash that hides the change; it peaks halfway
    resolve: [5.8, 7.2],                   // s: the new star resolves ahead and the streaks slow to stars again
    skipFade: 0.4,                         // s: after a key the flash comes up and the cinematic ends in this long
    hold: 2.4, fade: 0.4,                  // s: a line of words stays this long, and fades in and out in this
    lines: [{ at: 0.5, key: 'camp.warp.l1' }, { at: 3.4, key: 'camp.warp.l2', hold: 1.9 }, { at: 5.9, key: 'camp.warp.l3', hold: 0.8 }], // s: when each line comes up and, when it is not the usual hold, how long it stays (one line at a time; the words are camp.warp.* in content/text/campwarp.md; the ship's voice says them too)
    cues: [{ at: 0.3, sfx: 'hyperCharge' }, { at: 2.5, sfx: 'hyperJump' }, { at: 5.6, sfx: 'hyperArrive' }], // s: the sounds of src/audio.js (the swell, the jump, the arrival), and when; the hum under them is Long Haul's own (src/hyperspace.js)
    ship: { x: 0.36, y: 0.5, scale: 1.25, flame: 0.7 }, // the carrier's place across the screen; its picture's scale (the cruiser of campShipTexture is 196 px long at 1: 245 px on the screen); the size of each of its four flames
    earth: { x: 0.22, y: 0.5, radius: 160, endX: -0.08, endScale: 0.04 }, // Earth behind the carrier: where it starts, its radius in px, where it ends, and its size then as a share of the start
    sun: { x: 0.1, y: 0.26, size: 150, endScale: 0.1 }, // the Sun far behind: its glow's size in px at the start, and as a share of that at the end
    star: { x: 0.8, y: 0.5, radius: 230, glow: 520 }, // the new star ahead once it has resolved: its disc's radius and its glow's size in px
    companions: [{ dx: -0.1, dy: -0.12, size: 70, color: 0xffa860 }, { dx: 0.09, dy: 0.2, size: 26, color: 0xff6a4a }], // Alpha Centauri B (orange, near) and Proxima (red, small, far) beside the star: offsets as fractions of the screen, glow size in px
    color: { tunnel: 0x9fe9ff, warm: 0xffe2a8, star: 0xffd98a, sun: 0xfff2c0, flash: 0xffffff }, // the tunnel's cool light, the warm light it ends in, Alpha Centauri A, the Sun, the flash
    shake: 0.0014,                         // the camera shake while the tunnel runs
    stars: 200, near: 24,                  // streaks across the screen, of which this many are long and close
    textY: 0.84                            // where the words sit, down the screen
  },
  world: {                                 // the worlds of Sol and of the other stars (src/campsol.js): the pack's bodies at the Campaign's scale, the rings round the star, the belts as rings of rocks
    scale: 0.25,                           // px of the Campaign per unit of a system file of the Sol pack: the game spreads a file's units 3 times (SYSTEM_SCALE) and the Campaign is 1 to 12 of that
    planetR: 0.55,                         // a body's radius in the Campaign: its radius in the pack times this (the Campaign's Earth, Mars, Luna and Eros are 0.5 to 0.8 of the pack's)
    starR: 0.55,                           // the star's radius: Long Haul's (900 px of a size 1 star, src/universe.js) times this
    farFrom: 9000,                         // px from where the level starts: a body this far is far (it is not in the level's own map view, the radar or the list of what to fight for)
    ringTol: 0.02,                         // bodies whose distances from the star differ by less than this share are on one ring
    bandJoin: 0.2,                         // belts of the pack whose rings differ by less than this share are one band of rocks (the main belt is three of them, 19 percent apart)
    clusterTol: 0.01,                      // a belt on the ring of a planet (the Trojan camps) is a cluster of rocks round its place, not a ring
    dots: 700,                             // rocks drawn in a band of the belt on the map
    clusterDots: 40,                       // rocks drawn in a cluster
    draw: 3600,                            // px: a far place is made in the world (a picture) only while the carrier is within this many px of its edge
    skip: ['sol-pluto']                    // pack bodies the Campaign does not take (the eight planets are the card's; Pluto is a dwarf)
  },
  tank: {                                  // the turrets' charge (card space-game-systems-gauges): every shot a turret fires, at an alien or a rock, spends `cost` of it; it mends by itself at refill[pips of the weapons] a second, so a starved weapon system runs dry and the turrets fire only as fast as it mends
    max: 100,                              // the most charge: a full tank is about nine seconds of all eight turrets at the default (they fire 11.4 shots a second)
    cost: 1,                               // charge a shot spends
    refill: [2, 5, 8, 11, 14],             // charge a second, by the weapons' pips 0 to 4 (a turret at 2 pips fires 11.4 shots a second, so the default tank runs down in about half a minute of steady fire and then the turrets fire at 8 a second)
    low: 0.2                               // the computer says so when the charge falls under this share of the tank (and again after it has been over twice this)
  },
  hud: {                                   // the HUD's places (src/camphud.js). The three round dials, the hull bar and the ore line at the top right are NOT drawn any more (card space-game-layout-hud, Troy, 24 Nov 2026: the cruiser's shield, hull and ore are written top left by src/campcruiserhud.js); their places below are what the power bars (CAMP.power.on, off in the game) still measure their bars by
    right: 8, y: 8, cell: 118, plain: 76,  // the dials' distance from the screen's right edge, their top, and the width of a cell (three of them) with the pips on (cell) or off (plain)
    r: 22, bar: { w: 10, h: 9, gap: 2 },   // the dial's radius and a power segment
    hullBar: { y: 78, h: 7 },              // the old hull bar under the shield dial: its top, relative to the cell's top, and its height (not drawn)
    ore: { y: 74 },                        // the old ore line's place (not drawn)
    text: { x: 640, y: 6, pitch: 18 },     // the lines of text at the TOP CENTRE, each centred on x (card space-game-layout-hud; they were a column at the top left): the wave, the goal, Earth's shield, the fighters being mended, the outpost hint: the first one's y, and the step to the next (a line that has nothing to say gives its place back). The mothership's name and bar and the rival's bars stand under the last of them
    plate: { w: 560, min: 40, pad: 4 },    // the dim plate under the column: its width (centred on text.x), its least height, and how far it reaches past the last line
    noWave: ['escort'],                    // the kinds of mission (C.L.kind) whose HUD has no WAVE n OF m line: in an escort the goal line says it all and a wave count tells nothing (card space-game-escort-no-wave-line; ORCH, 24 Nov 2026); the line gives its place back, so the goal stands first
    pageGap: 4,                            // px: with the page HUD on, the lines of the column that are still drawn (Earth's, the repair and the outpost line) start this far under its goal panel (card space-game-goal-panel-hides-text: the panel stood on the third line, which the wave and goal lines' empty places had pushed down to it)
    toastGap: 6                            // px: a toast starts this far under the last thing at the top centre (the column of lines, or the mothership's or the rival's bars under it), src/campaignscene.js toastTop; card space-game-toast-over-topcentre: the column ended at y 108 with Earth, repair and the outpost line showing, and a toast at 86 covered its last line
  },
  nav: {                                   // the carrier's autopilot, the map's list and picking, and the arrow at the screen edge (src/campnav.js); the rule is the Long Haul autopilot's (src/autopilot.js AUTO)
    stop: 100,                             // px: a place is flown to until the edge of it (its radius plus this) is this near
    stopShip: 450,                         // px: a ship (a convoy, the mothership, a tower) is flown to until it is this near: inside the main gun's reach
    stopPoint: 40,                         // px: a point (a cache, the relic ring, your wing) is flown to until it is this near
    stopEnemy: 400,                        // px: an alien ship (card space-game-campaign-map-targets) is followed to about turret range of it, and held there: not on top of it
    stopFriend: 130,                       // px: one of your own ships or a convoy is followed until it is alongside, this near
    stopRock: 200,                         // px: a rock is flown to until it is this near: inside the mining laser's reach (CAMP.laser.range 230) for the turrets
    leadMax: 8,                            // s: the most a moving target is led by (the carrier aims where it will be in this long at most, or in the time it takes to get there)
    stackSame: 6,                          // px: a second click this near the first is on the same stack of marks, and picks the next one in it (a second click on a lone mark flies there, as it did)
    arrive: 60,                            // px: this much past the stop distance still counts as arrived
    drop: 70,                              // px/s: under this speed, and arrived, the autopilot lets go
    floor: 40, brake: 1.2,                 // the speed limit is floor plus brake times the px left (the Long Haul autopilot's own rule), so it keeps moving to the end and brakes in time
    steer: 3,                              // turn input per radian off the line to the target (1 is full turn, so 3 is full beyond a third of a radian)
    align: 0.5,                            // rad: thrust only when the nose is within this of the line (the Long Haul autopilot's aligned)
    etaSlow: 1.1,                          // the flight time on the map is distance over the carrier's top speed times this (it speeds up and brakes)
    fast: 2.2,                             // the map's Fast button (card space-game-map-click-fly): the carrier's top speed and thrust, times this, while the autopilot flies it; steering takes it away. 462 px/s: above a fighter's 430 (and an escort's 300), so a ship of the wing cannot keep up on its own: a burn tows the wing (card space-game-burn-with-wing-out; it was "Fast needs the wing aboard")
    auto: { leg: 3000, near: 4000 },       // FLY TO THE GOAL BURNS BY ITSELF (card space-game-keys2-cruiser): the cruiser list's row burns when the leg is at least `leg` px and no hostile is within `near` px (the wing out or aboard), and drops to regular speed when one comes that near (src/campnav.js campNavAuto). ORCH's guesses
    tow: 1.3,                              // A BURN TAKES THE WING WITH IT (card space-game-burn-with-wing-out; a guess to tune): a ship of the wing towed by a burn may fly this times the cruiser's burn speed, to catch up with its slot; it falls in on the cruiser's formation (src/campaign.js campTowSet)
    farFrom: 8000,                         // px: a Fast trip longer than this (Earth to Mars is 4,100, Earth to Jupiter 40,000) burns at farFast instead of fast (card space-game-campaign-sol)
    farFast: 3.2,                          // times the carrier's speed on a far trip: 672 px/s, Long Haul's own cruise (8,000 px/s) at the Campaign's 1 to 12 scale, so Earth to Neptune (112,000 px) is about 3 minutes
    pick: 28,                              // px on the map around a mark that count as a click on it
    list: 9,                               // lines of the list on the map at once (a heading is a line)
    pill: { show: 8, hide: 36 },           // THE PAGE HUD'S EDGE PILLS (card space-game-edge-pills-position; Troy, 25 Nov 2026): a pill shows while its ship is off the screen, with this much play so it does not flicker at the edge: a ship within `show` px of the border, or beyond it, gets its pill; the pill goes when the ship is `hide` px inside (src/campedgespread.js campEdgeOffscreen); the canvas HUD's arrows keep `arrow` below
    arrow: {
      margin: 40, min: 600,                // the edge arrow: px in from the screen edge, and the distance in px under which there is none
      keep: [[0, 0, 360, 150], [908, 0, 1280, 150], [360, 0, 920, 152], [0, 656, 1220, 720], [0, 560, 440, 664]] // (the target corners, card space-game-layout-targets: O P FRIENDLIES, its title up from y 630 and its details above it, are inside the fifth one, where the radar was; the title row of [ ] HOSTILES is the sixth (its details open under it when the target held is a hostile: a label may sit on them for a few seconds, as on any list that opens); campTdispBox(false) in src/camptdispscene.js is the fifth's bottom part and the FLEET corner's room, campTdispBox(true), is inside the last) screen rectangles [x0, y0, x1, y1] it keeps out of: the gauges and the objective and autopilot lines (to 206), the radar, the message band, the key line, the panel tabs at the left (FLEET, SYSTEMS) and at the right (SHIP): tests/camplabels.mjs holds them to the tabs' own geometry
    }
  },
  alien: {
    count: 1,                              // times the aliens' fighters a wave brings (src/campenemyfly.js; 2 on a lab or preview page)
    pirateCount: 1,                        // the same for the pirates
    pirateToughness: 0,                    // the pirates' hull times; 0 is the same as the alien row (1.25 on a lab or preview page)
    countCap: 6,                           // at most this many more of one kind than main
    hpScale: 1.5,                          // times the hit points of EVERY hostile (pirates, aliens, towers, the mothership, boats; src/enemies.js: raider 20, drone 30, gunship 80); a level or a mission row may bring its own `hpScale` and `dmgScale`, which multiply these (card space-game-wrapup-difficulty). 1.5 since card space-game-enemies-too-easy (Troy, 28 Nov 2026: enemies die too easy, with the auto-target he keeps): the N panel's `enemyhull` row. 2 broke the bots' wins (1.1 to 50-75, 2.2 plain to 33-75); 1.5 adds 10 to 20 seconds to a win and half as much again of the cruiser's damage, see docs/CAMPAIGN-TUNING.md
    toughness: 1.25,                       // times the hull of the hostile FIGHTERS (CAMP.alien.foeKinds: the raider, drone, skiff and cutter), on top of hpScale (card space-game-enemies-tougher-nimbler; Troy, 5 Dec 2026: "a little harder to kill"); 1: as before. The N panel's row Enemy toughness (next battle)
    agility: 1.2,                          // times how fast those same fighters turn and how much of their push goes sideways (their strafe, CAMP.dog.side), on top of the pace (card space-game-enemies-tougher-nimbler: "a little more manoeuvrable"); 1: as before. The N panel's row Enemy agility (next battle)
    foeKinds: ['raider', 'drone', 'skiff', 'cutter'], // the hostile fighters the two rows above reach (not a gunship, a boat, a tower or the mothership; the Long Haul has its own table and is untouched)
    damageScale: 1,                        // times the PIRATES shot damage (raider 6, drone 8, gunship 10 a shot, three shots)
    earthDamage: 0.25,                     // a shot that hits Earth takes this share of its damage off Earth's shield (a big planet takes a pounding)
    distract: 4000,                        // ms an alien you hit fights the ship that hit it instead of its goal
    pursuit: {                             // a chase can be broken by a burn (card space-game-campaign-pursuit, Troy 20 Nov 2026): every alien's top speed is under the burn's (raider 430, drone 260, gunship 150 against 462; the mothership 55 and the towers do not chase). The raider is only 32 under it, so the leash is short
      leashOf: 1.25,                       // the leash, as a share of the kind's firing range (raider 650 px, drone 810, gunship 975): an alien that has been on the carrier and is farther than this from it is out of touch. A kind that fires from a distance is not out of touch while it does
      loseAfter: 1500,                     // ms out of touch (beyond the leash) before it gives up the chase: a short time, so a burn that opens the distance loses it, and a wobble does not
      sayEvery: 8000                       // ms between two "Lost them." lines (one line for a pack that drops away together)
    }
  },
  autoCollect: {                           // IDLE FIGHTERS FETCH WRECK ORE (card space-game-fighters-auto-collect-ore; src/campautocollect.js): a guarding fighter that is not under fire flies to ore a dead ship left, within range px of itself AND of what it guards (0: off), then goes back to its slot
    range: 900,                            // px of the trip (the N panel's row Auto-collect range; 0 turns it off)
    threat: 600,                           // px: a hostile this near the fighter (or the ore) is "under fire": no errand, and one that starts shooting ends it
    calm: 3                                // s a hit on the fighter keeps it from going on errands
  },
  toughpirates: {                          // THE PIRATES ARE HIS EQUALS (Troy, 21 Dec 2026; src/camptoughpirates.js; behind CAMP.flags.toughpirates, ?toughpirates=0): how big they are drawn and how hard they hit the fighter he flies
    kinds: ['skiff', 'cutter', 'brute'],   // the pirates it reaches; the FIRST is the one measured against his fighter. Not the torpedo boats, the pirate leader, the patrols, the miners or the aliens
    match: 1,                              // the first kind's drawn length as a share of his fighter's (CAMP.size.fighter.len: 50 px, so the skiff is 50; it was 17.1, a third of him). The others grow by the same times (2.92), so the cutter is 51.7 and the brute 55.3
    hitShare: 0.5,                         // the share of that growth the HIT CIRCLE takes (0.5: the picture is 2.92 times as long, the circle 1.96 times as wide: the skiff's 5.48 px is 10.74, against his own 13.64); 0: the circles as they were
    dmg: 1.3,                              // times the damage of a pirate's shot that hits the fighter HE FLIES (a skiff's 5 is 6.5; a duel hit's 3 percent of his hull is 3.9); any other ship takes the shot as before
    gap: 0.75                              // times the wait between a pirate's shots while the ship it shoots at is the fighter HE FLIES (a skiff's 550 to 950 ms is 412 to 712; the duel's 140 to 220 is 105 to 165). With `dmg`: 1.73 times the damage a second (1.3 / 0.75)
  },
  hardfight: {                             // WINNING TAKES THE PLAYER (Troy, 21 Dec 2026: "still easy to win"; src/camphardfight.js; behind CAMP.flags.hardfight, ?hardfight=0). A BIT EASIER or HARDER: move `alone` (up is easier; 1 with `with` at `hull` is the cruiser and the wing as they were)
    kinds: ['skiff', 'cutter', 'brute'],   // the pirate fighters it reaches. Not the torpedo boats, the pirate leader, the patrols, the miners or the aliens
    hull: 2,                               // times the hits a pirate fighter takes to kill, whoever shoots it (its hull number and its bar are not changed: each hit is worth 1 / hull). The duel's skiff: 28 of his shots, 5 s of his gun held on it (14 and 2.5)
    alone: 0.4,                            // the share of that a hit from a ship of his side that he does not fly is worth (the cruiser's guns, the wing's pilots, the bodyguards, a patrol) while he is NOT in the fight: a fifth of what it was (0.4 / 2)
    with: 2,                               // and while he IS in the fight: all of what it was (2 / 2). It was 1.5 until the waiting pirates were made restless (CAMP.flags.restless): with both on the good player won Mission 1 on 4 of 8 seeds and the one who only flies and shoots on none; at 2, 7 and 4
    withMs: 5000,                          // ms a hit of the fighter he flies on a pirate fighter keeps him "in the fight"
    dmg: 1                                 // times the damage of a pirate fighter's shot that hits the fighter HE FLIES, on top of CAMP.toughpirates.dmg (1: no more than that)
  },
  restless: {                              // THE PIRATES NEVER LOOK PARKED (Troy, 21 Dec 2026; src/camprestless.js; behind CAMP.flags.restless, ?restless=0): how a ship of a group that waits its turn flies while it waits
    r: 60,                                 // px: the loop it flies about its place (Mission 2's groups stand 426 px from her ship and come when he is within 300 px of them: the loop must not carry them into a flight at her)
    secs: 7,                               // s once round the loop (54 px a second on the loop; the ship follows it a little inside, at about 45)
    stagger: 0.9,                          // rad between one ship of a group and the next round the loop, so they do not turn as one picture
    look: 650                              // px: with a fighter of his (the one he flies, or a pilot's) this near, a waiting ship keeps its nose on it; 0: it never looks. More than the `near` of the groups (420 and 300 px), which is where they come
  },
  harderhits: {                            // THE PIRATES' SHOTS HURT MORE (Troy, 22 Dec 2026; src/campharderhits.js; behind CAMP.flags.harderhits, ?harderhits=0). HARDER or EASIER on him alone: move `hale`
    kinds: ['skiff', 'cutter', 'brute'],   // whose shots: the pirate fighters'. Not the torpedo boats, the pirate leader or the aliens
    hale: 1.25,                            // times the damage on the fighter HE flies, on top of CAMP.toughpirates.dmg (1.3) and CAMP.hardfight.dmg (1). MEASURED (the mission bots, seeds 1 to 8, the page's battle with the press and the quick road): the good player wins Mission 1 7 of 8 (6 of 8 before) and is shot down 22 times in the 8 flights (19 before), Mission 2 7 of 8 (7 before) with his hull down to 83% at its lowest on average (90% before); the careless one is shot down 3 or 4 times a flight and wins 4 of 8 and 0 of 8 (the wing, the escorts and the cruiser bring the transport in without him). At 1.5 the good player won Mission 1 only 5 of 8: too much
    wing: 1.5,                             // times the damage on a fighter of the wing that flies itself
    cruiser: 1.5                           // times the damage on the cruiser (her shield takes it first, as ever)
  },
  press: {                                 // THE PIRATES PRESS THE FIGHTER HE FLIES (Troy, 22 Dec 2026; src/camppress.js; behind CAMP.flags.press, ?press=0). All of it only while his fighter is outside the cruiser's danger zone (CAMP.wary.margin past her turrets' reach). MORE or LESS on him at once: `most` and `duel`
    kinds: ['skiff', 'cutter', 'brute'],   // the waiting ships that fly a pass. Not the torpedo boats, the leader, the ship with nobody in it
    wake: 650,                             // px: a ship of a group that waits its turn comes at him when he is this near it (the same 650 at which it turns its nose on him, CAMP.restless.look; the whole group still comes at 300 or 420 px, or when he hits it)
    keep: 900,                             // px: once on a pass it keeps at him while he is this near it
    leash: 1100,                           // px from its place in the group: farther than this it turns back, so a waiting group is not drawn off across the field
    most: 3,                               // how many waiting ships are on a pass at once
    duel: 2,                               // how many of the duel's fighters fight him at a time (1: one, as before; the rest circle)
    bite: 900,                             // px: a pirate that waits at the edge of her reach comes out to him from this far (CAMP.wary.bite, 600, for the wing's fighters)
    bait: 650                              // px: a pirate that goes for a named ship turns on him from this far (CAMP.cockpit.baitR, 500, under her guns)
  },
  quickroad: {                             // THE ROAD TO THE FIGHT IS QUICK (Troy, 22 Dec 2026; src/campquickroad.js; behind CAMP.flags.quickroad, ?quickroad=0)
    k: 2,                                  // times her own speed a convoy ship flies until first contact (the transport's 54 px a second is 108, the President's ship's 105 is 210)
    gap: 0.35,                             // the share of the wait between two scenes of the story that is kept until first contact (Mission 1: 12 s, 6 s and 5 s are 4.2, 2.1 and 1.75); the lines themselves are not touched
    near: 1500,                            // px: first contact is a hostile on the field this near a convoy ship (or a hit on one)
    slow: 3600,                            // px: a hostile this near her and she is back at her own speed (her escorts go for a hostile from about here: at twice her speed they were 700 px behind her when the ambush came)
    ease: 3                                // s over which she comes back to her own speed
  },
  wary: {                                  // THE PIRATES WEIGH THE CRUISER'S GUNS (Troy, 22 Dec 2026; src/campwary.js; behind CAMP.flags.wary, ?wary=0). BOLDER or MORE CAREFUL pirates: move `patience` (down: they dive sooner and wait less between runs; up: they hang back longer)
    kinds: ['skiff', 'cutter', 'brute'],   // the pirate fighters it flies. Not the torpedo boats, the pirate leader, the duel's fighters, the ship with nobody in it or the aliens
    margin: 80,                            // px past the turrets' reach (CAMP.carrier.pdRange, 500, measured from a turret to the ship's edge) that is still her danger zone: the zone is 580 px about her
    ring: 70,                              // px outside the zone at which a waiting pirate flies its passes along the edge
    clear: 40,                             // px outside the zone a pirate that is leaving it must be before it does anything else
    stride: 260, pace: 0.6, arc: 0.6,      // the pass: px ahead along the edge it steers for, the share of its top speed it flies it at, and rad either side of where the pack began to wait at which it turns back
    gather: 600,                           // px outside the zone within which a pirate is AT THE EDGE: it counts for a run and goes in with it (farther off it is still on its way)
    bite: 600,                             // px: a fighter of his that is outside the zone and this near a waiting pirate is fought there
    shy: 380,                              // px: a fighter of his this near that is still inside the zone: the pirate gives ground outward by as much as he is nearer
    numbers: 3,                            // how many fit pirates at the edge make a run (all that are left, when fewer are)
    patience: 7,                           // s they wait at the edge before they go in together, and again after every run. MEASURED (22 Dec 2026, the bots with `wary`, seeds 1 to 8, careless / middling / good): at 7 with `inside` 12, Mission 1 1, 5, 6 and Mission 2 0, 6, 7 of 8 (the rule off: 0, 4, 7 and 0, 7, 7); at 6, 0, 5, 6 and 0, 6, 7; at 9 with `inside` 10, 2, 5, 7 and 0, 6, 5; at 13 with 8, 5, 4, 7 and 0, 5, 7 (the player who presses nothing wins Mission 1: the transport is hit too seldom)
    inside: 12,                            // s a run lasts, from the tick they turn in to the tick they turn out
    lone: 24,                              // s after which the ones at the edge go in whatever their number or hull (nothing waits for ever)
    busy: 4,                               // of her eight turrets: this many aimed at something that is not one of them (a torpedo, a boat, the leader) and a pirate at the edge goes in
    hurt: 0.33                             // under this share of its hull a pirate leaves the zone and joins no run but the last
  },
  pirate: {                                // the PIRATES of Level 1 (card space-game-l1-pirates-traffic; src/camppirates.js): human raiders. They are on the hostile side (team 'alien', so the turrets, the wing, the kill objectives, the map marks and the wrecks all treat them as foes) but u.faction is 'pirate', and nothing in the words calls them aliens
    kinds: {                               // the kinds a wave row's `ships` may name. base: the PIRATES row (src/enemies.js) whose way of flying and shooting it takes; hp and dmg replace its numbers (the size and the hit circle are CAMP.size); ore: what its wreck holds; color: its mark on the radar and the map (the picture is CAMP_LOOK's); name: its words are camp.nav.k.<kind>
      skiff:  { base: 'raider',  hp: 16, dmg: 5, ore: 6,  color: 0xe8d24a },   // fast and light: it goes for the haulers and the miners
      cutter: { base: 'drone',   hp: 36, dmg: 7, ore: 10, color: 0xe8d24a },   // the medium raider
      brute:  { base: 'gunship', hp: 90, dmg: 9, ore: 18, color: 0xe8b84a }    // a slow heavy gun, a three-shot spread
    },
    prey: { freighter: 0.5, miner: 0.55, fighter: 1.1, patrol: 1.3, carrier: 1.6 }, // what a pirate weighs when it picks what to attack: the distance to it times this, the least wins (so a hauler 1,000 px off is wanted over the cruiser 500 px off). A wave row's `prey` ('haulers', 'miners', 'carrier') keeps to that kind when one is there; `goal: 'convoy:h1'` wins over it
    breakHp: 0.35,                         // a pirate breaks off and runs when its hull falls under this share (a wave row's `breakAt` is its own)
    run: 1.15,                             // times its top speed, while it runs
    runMin: 2500,                          // ms a runner runs at least before it can be gone
    gone: 2600,                            // px from the nearest ship of yours (and of the neutrals) at which a runner is gone for good: taken out of the battle (not killed: it counts in C.piratesEscaped, and for a `kill` objective of its wave it is cleared)
    distract: 4000                         // ms a pirate you hit fights the ship that hit it (the aliens' own is CAMP.alien.distract)
  },
  traffic: {                               // the neutral ships (team 'neutral': not your wing, not at war with you; the pirates and the aliens are at war with them): the patrols and the other miners. A row of a level or mission `traffic` names one
    kinds: {
      patrol: { name: 'Patrol', hp: 120, speed: 320, accel: 400, turn: 2.2, color: 0x5fd8c0, range: 720, dmg: 5, shot: [650, 950], bullet: 520, help: 2600, r: 500 }, // armed: it ranges round its post (r px), shoots a pirate or an alien within range of it, and goes to a hauler or miner under fire within `help` px of its post
      miner:  { name: 'Miner', hp: 70, speed: 130, accel: 170, turn: 1.4, color: 0xc9d4e8, fear: 900, work: [9, 15], dock: [3, 6], r: 400 }                                          // unarmed: it works the nearest rocks of the mission (or the row's `field`), goes home to its place and docks, and goes out again; it runs home when a hostile comes within `fear` px
    }
  },
  rival: {                                 // RIVAL ships (card space-game-rival-duel; src/camprival.js): an enemy the cruiser's size, with a hull and a shield of its own, that duels the cruiser. A mission row's `rivals` names them (the hook: src/camprival.js)
    comeFrom: 2600,                        // px from the carrier a rival comes from when its row gives no place
    kinds: {
      pirateleader: { name: 'Pirate leader', base: 'gunship', hull: 1900, shield: 600, dmg: 9, ore: 60, color: 0xe8b84a, say: 'camp.say.rival.leader', // the first: the pirate leader at the end of mission 1.1 (a small, forgiving one; hull 1500 until card space-game-tune-after-strafing: the strafing runs took the wing's kill time from 57 s to 44 s, 1900 makes it 54 s). base: the PIRATES row its guns and aim come from; ore: its wreck
        move: { speed: 190, accel: 150, turn: 1 },       // a cruiser's way of flying: a little slower than the carrier's 210 at the default power, a ship that has to turn to point its side
        phase: {                                           // stalk (circles at `hold` px and shoots a little) -> charge (stops, turns its side on you; `charge` s of warning) -> fires the broadside -> down (shield off `down` s) -> ram or run -> stalk again
          hold: 340, first: 10, stalk: 5,                 // the range it keeps (inside the turrets' 500 px and inside the screen: at 620 it was off the edge); seconds before the first charge, and between a ram or a run and the next charge
          charge: 4, down: 6, back: 0.6,               // seconds of warning; seconds the shield is off (every hit goes to the hull, `exposed` times over); the share of the shield that comes back
          exposed: 1.3,                                  // every hit on the hull while its shield is down does this much more
          ram: { secs: 4.5, speed: 1.5, accel: 1.4, turn: 0.55, dmg: 32, push: 160 },    // it turns to ram at 1.5 times its speed but 0.55 of its turn: a carrier that moves off its line is missed; a hit is `dmg` to the shield then the hull, and shoves both ships
          run: { secs: 6, speed: 1.2, min: 3 },          // it flees at 1.2 times its speed for `secs` and comes back; for good (below `runHp` of its hull) it flees until it is `gone` px off (CAMP.pirate.gone) and is gone
          runHp: 0.3, ramFirst: true                     // under this share of its hull it runs for good (a row's `leaves: false` fights to the death); the first turn is a ram, then run and ram by turns
        },
        gun: { dmg: 5, delay: [900, 1400], speed: 520, range: 760, aim: 0.22 },                 // the small gun it shoots while it circles
        broadside: { shots: 6, dmg: 15, spread: 0.05, speed: 620, life: 1500, reach: 1000 }     // the heavy hit: six shots in a fan (90 in all, 108 before card space-game-fleet-command-tune; the carrier's shield at the default is 150), fired where the carrier is when the charge ends
      }
    }
  },
  torpedo: {                               // torpedo boats and their torpedoes (card space-game-torpedo-boats; src/camptorpedo.js; docs/CAMPAIGN.md "Torpedo boats"): a slow hull that ignores the fighters and runs at the convoy, the miners or the cruiser and launches a heavy torpedo at close range. A wave row names a boat in `ships`
    boats: {                               // the kinds a wave row's `ships` may name. faction: 'pirate' (the pirates' words, breaks off like a pirate) or 'alien'. hp, speed (px/s), accel, turn (rad/s): the hull and the flying; color: its mark on the radar and the map; ore: what its wreck holds; the picture is CAMP_ART's
      tboat:  { faction: 'pirate', name: 'Torpedo boat', hp: 60, speed: 150, accel: 130, turn: 1.4, color: 0xe8b84a, ore: 14, // the pirates' boat: a slow hull, the pirates' amber
                prey: { freighter: 0.5, miner: 0.6, carrier: 1.1 },        // what it goes for, by distance times weight, the least wins: the haulers and the miners before the cruiser; fighters and escorts are not in it (it flies past them)
                tube: { n: 2, reload: 9000, range: 640, windup: 1200, aim: 0.5 } }, // n torpedoes in all; reload ms between two; range px it fires from; windup ms it holds still to arm (kill it then and it fires nothing); aim rad the nose may be off its prey
      lancer: { faction: 'alien',  name: 'Lancer',       hp: 75, speed: 160, accel: 140, turn: 1.3, color: 0xff8c3a, ore: 16, // the aliens' boat: a little tougher and quicker, the gunship's orange
                prey: { freighter: 0.5, miner: 0.6, carrier: 1.1 },        // the same prey
                tube: { n: 2, reload: 8000, range: 700, windup: 1000, aim: 0.5 } } // a longer reach and a quicker tube
    },
    torp: {                                // the torpedo
      hp: 14,                              // hit points: a turret shot takes off 4 (so four shots), a missile or its blast kills it
      speed: 250, launch: 90, accel: 200,  // px/s top speed, px/s it leaves the tube at, px/s per s (slower than the carrier's burn, faster than a hauler)
      turn: 1.3,                           // rad/s it turns toward its prey (it can be dodged by a fast ship, not by a hauler)
      life: 8000,                          // ms of fuel: out of it the torpedo goes out with no bang (a 'fizzle' event)
      dmg: 70,                             // hit points the ship it hits loses (the cruiser's shield first; a hauler has 200, a miner 70, a fighter 36)
      blast: 90, splash: 0.4,              // px: every other ship of yours or the neutrals this close takes splash (0.4) of the damage
      fuze: 6, r: 8,                       // px: how far from a ship's edge it goes off, and its own hit circle (a shot or a missile that touches it hurts it)
      bias: 200,                           // px: the turrets shoot a torpedo before an alien that is nearer by up to this much
      lock: 1400                           // px: F flies at a torpedo this close to the carrier when there is no mothership in reach; a torpedo with no prey takes the nearest ship inside this
    },
    sayEvery: { arming: 10000, launch: 6000, down: 5000, hit: 3000 } // ms: the radio says each kind of line at most this often
  },
  warn: [0.5, 0.25],                       // shares of Earth's shield and of the carrier's hull at which the ship's voice warns (each once, and again if it mends past the share and falls back)
  mother: {
    hp: 700,                               // hit points of the mothership (was 900)
    speed: 55,                             // px/s
    radius: 90,                            // px, the hit circle (kept: Troy, 2 Dec 2026, card space-game-cruiser-shorter: the mothership is the boss and stays huge)
    damage: 8,                             // per shot (was 12)
    shots: 3,                              // a spread of this many
    range: 1000,                           // px it shoots from
    delay: [1400, 2000],                   // ms between its volleys
    bullet: 380,                           // px/s of a shot
    holdAt: 1300,                          // px from Earth where it stops and stays (was 1600: out of reach of a carrier at the Moon)
    spawnEvery: 12000,                     // ms between the raiders it launches (was 8,000)
    spawnMax: 3                            // most raiders of its own alive at once (was 6)
  },
  earth: {
    shield: 600,                           // Earth's shield: zero and the level is lost (level 1 only: the later levels are far from home). It was 300: Troy lost level 1 twice at wave 3 with it running out
    radius: 160,                           // px, the planet's size (a shot inside it hits)
    regen: 3,                              // shield points a second Earth mends once it has not been hit for regenDelay ms (slow: a lull between waves mends it, a siege does not)
    regenDelay: 6000                       // ms without a hit before the shield starts to mend
  },
  tower: {                                 // an alien defence tower: a gun that does not move (level 3)
    hp: 200,                               // hit points (a level may give its own). 160 until card space-game-tune-after-strafing: the wing's strafing runs (src/campflight.js) kill a tower in about two thirds of the time, so a quarter more hull brings the fighters' kill time back to what it was (7 fighters: 6 s, strafing 4 s, now 5 s)
    radius: 26,                            // px, the hit circle (kept: ORCH, 2 Dec 2026, card space-game-cruiser-shorter: a tower is a fixed structure of the boss fight, not a ship; Troy can reverse it)
    damage: 10,                            // per shot
    delay: [1300, 1900],                   // ms between shots
    bullet: 440,                           // px/s of a shot
    range: 800,                            // px it shoots from
    turn: 3,                               // rad/s the gun turns
    flownTurn: 1.5,                        // times the turn against the fighter the player flies (card space-game-b7-level3, brief 7 decision 5: a tower could not track a fast fighter)
    flownSpeed: 1.3,                       // times the shot's speed against the fighter the player flies
    flownLead: 0,                          // the one number that sets how often a tower hits the fighter the player flies (card space-game-fighter-job-32): the share (0 to 1) of the lead a shot needs that the gun aims ahead of it. 0 aims where it is (a straight flyby takes no hit); 0.7 is the most it hits a flyby (about one pass in six)
    flownDelay: 1000                       // ms (card space-game-b12-c9-tower-delay; the cloud's BRIEF 12 chunk 9; Troy, 27 Nov 2026: yes): when a tower turns on the fighter the player flies (it was on nothing, or on another ship, a tick ago), its first shot comes this long after it began to turn on it, and a ring closes on the tower for that long so the player sees it coming: a warning, not a weaker tower (the shots after the first are as they were). 0 is no delay (a tower fires the moment its gun is on the fighter, as it did)
  },
  cache: {
    radius: 160                            // px: any of your ships this close to a resource cache collects it (level 2)
  },
  score: {                                 // a mission's score (the debrief; the rank is the ranks card's): base for a win, the bonus objectives, a share of the hull left, speed against the par time, a loss for each ship lost
    base: 1000,                            // points for completing the objectives
    bonus: 250,                            // points for each bonus objective met
    hull: 300,                             // points for a whole hull (in proportion to the hull left at the end)
    par: 120,                              // s: finish under it and each second saved is worth speed points (a mission has its own par, `par`, else this)
    speed: 5,                              // points a second under the par
    ship: 50,                              // points lost for each ship of the wing that was lost
    hauler: 100                            // points lost for each hauler or transport lost (a convoy ship: card space-game-l1-rim-missions; it is not a ship of the wing, and a mission can still be won with some of them lost)
  },
  mission: {                               // where a mission happens (docs/CAMPAIGN.md, Mission places)
    arrive: 3000,                          // px: the cruiser within this of the mission's place has arrived; the mission's clock (waves, haulers, par, the hold) starts then, not before
    idleTrip: 120                          // s: the idle threat's clock (level 3's missions 1 and 2) counts from arrival; a cruiser that never reaches the place is found this many seconds after the start, plus the same wait, so a player who stops playing meets it too
  },
  moons: [                                 // moons and small worlds a level may show (its row says which, `moons: [ids]`): id; of: the place of the level it goes round; name; at: where from it, px (the real offsets of docs/SOL.md at the Campaign's scale would put a moon on its planet, so they are lengthened); kind, seed, r: the picture; outpost: the dock the debrief returns you to
    { id: 'luna', of: 'earth', name: 'Luna', at: [1500, -900], kind: 'rock', seed: 3, r: 45, outpost: 'Imbrium Dock' },
    { id: 'phobos', of: 'mars', name: 'Phobos', at: [1700, 600], kind: 'rock', seed: 14, r: 22, outpost: 'Arsia High' },
    { id: 'deimos', of: 'mars', name: 'Deimos', at: [-2500, -900], kind: 'rock', seed: 15, r: 18, outpost: 'Arsia High' },
    { id: 'io', of: 'jupiter', name: 'Io', at: [1700, 700], kind: 'lava', seed: 16, r: 40, outpost: 'Perrine Station' },
    { id: 'europa', of: 'jupiter', name: 'Europa', at: [-2300, 1500], kind: 'ice', seed: 17, r: 40, outpost: 'Perrine Station' },
    { id: 'ganymede', of: 'jupiter', name: 'Ganymede', at: [900, -2700], kind: 'ice', seed: 18, r: 55, outpost: 'Perrine Station' },
    { id: 'callisto', of: 'jupiter', name: 'Callisto', at: [-1200, -3300], kind: 'rock', seed: 19, r: 50, outpost: 'Perrine Station' },
    { id: 'titan', of: 'saturn', name: 'Titan', at: [2000, -1700], kind: 'lava', seed: 20, r: 50, outpost: 'Kraken Shore' },
    { id: 'enceladus', of: 'saturn', name: 'Enceladus', at: [-1800, 1200], kind: 'ice', seed: 22, r: 28, outpost: 'Kraken Shore' },
    { id: 'ran', of: 'home', name: 'Ran', at: [2800, 1200], kind: 'ice', seed: 81, r: 70, outpost: 'the picket' },
    { id: 'kolga', of: 'home', name: 'Kolga', at: [-2600, -1900], kind: 'rock', seed: 82, r: 60, outpost: 'the picket' },
    { id: 'tyr', of: 'home', name: 'Tyr', at: [1500, 3000], kind: 'ice', seed: 83, r: 45, outpost: 'the picket' }
  ],
  pace: {                                  // BATTLE PACE (card space-game-campaign-pace; Troy: the small ships' fights are good but a bit fast). A multiplier on the SMALL ships (fighters, escorts, raiders, drones, gunships): top speed, acceleration and turn rate; their shots by the share `shots` of it. Hull, damage, fire intervals and range stay, so the fight changes only in how fast the ships close. The carrier, the mothership, the towers, the haulers, the turrets, the missiles, the Fast burn, the warp and the map trip are not scaled. campNew(level, techs, { pace }) takes an id or a number; with none it is 1 (Brisk: the numbers as they were)
    modes: [                               // the settings, in the order the key cycles them: id, name, the multiplier
      { id: 'calm', name: 'Calm', mult: 0.6 },   // slow enough to read every pass of the fight
      { id: 'normal', name: 'Normal', mult: 0.72 }, // the default for a player
      { id: 'brisk', name: 'Brisk', mult: 0.85 } // the quickest a player can have it. Card space-game-command-slowtime (Troy, 21 Nov 2026: fights slower) took the three values down by 15 percent (they were 0.7, 0.85, 1); that stays, but the battle itself never slows for a list, the map or a call (card space-game-no-command-slowdown, Troy, 22 Nov 2026). A battle made with no pace, or with the number 1, is still the table's own numbers: the sim's pins, the bots with --pace 1 and the tests use that
    ],
    start: 'normal',                       // the setting until the player picks one
    scale: 1,                              // times the setting's multiplier (the tuning panel's one pace number: 1 is Normal as the table has it, 1.2 a fifth quicker)
    fight: 0.5,                            // FIGHT PACE (card space-game-slower-fights; Troy, 22 Nov 2026: "slow the pace of the fights down so I can enjoy it", then "a lot more": 0.75 became 0.5): the share of its pace a small ship flies and fires at WHILE IT IS IN A FIGHT (not a torpedo boat, a slow hull, nor a runner, a ship that has broken off and flees), a foe within `engage[0]` px of it (a gun's reach and a dogfight's turns): top speed, acceleration, turn rate and the gaps between its shots, all times this, so a duel plays out the same and lasts twice as long (1 / 0.5). Away from every foe (beyond `engage[1]`) it flies at the pace above, as it did, so a trip, an approach, a scout's road and the missions' beat clocks are the same as before; between the two distances the share eases in, so no ship snaps. The tuning panel's row Fight pace (N). Only a battle made with a pace MODE has it (the tests' and the sims' number paces are the table's own numbers: 1 here)
    engage: [900, 1700],                   // px: a foe nearer than the first puts the ship at the fight pace in full; one farther than the second, not at all. Narrow on purpose: a wave comes in at the pace it always did and slows only for the last of the way, so it arrives about when it did (a mission's clock for a relic's hold or a wave's first contact does not move); the raiders' guns reach 520 px, the dogfight pairs at 1,500
    every: 200,                            // ms between the looks at who is near (campFightPace)
    shots: 0.5                             // the power of the multiplier a shot's speed takes (0.5 is its square root: a shot does not outrun the eye, a hit still lands). There is no key and no setting for the pace any more (card space-game-two-hands-keys): the Campaign flies at CAMP.pace.start, and campNew's opts.pace still takes a mode for the tests, the bots and the sims
  },
  refit: {                                 // the Earth refit screen after level 1: one tech, and ore buys extra ships for the next level (nothing builds them in a battle: the refit is where ore buys a bigger wing)
    most: 3,                               // most extra fighters one refit buys
    fighterCost: 25                        // ore for an extra fighter (it was the workshop's price, CAMP.build.fighterCost, until card space-game-repair-with-ore)
  },
  gate: {                                  // THE ANCIENT GATES (card space-game-ancient-gates-quiet-zone; src/campgate.js, src/campgatedraw.js; the rows are CAMP.levels[n].gates, behind CAMP.flags.gates)
    r: 900,                                // px: the quiet ring's radius round a gate (the cruiser is about 100 px across and a level about 8000): inside it nothing fires and nothing burns
    margin: 160,                           // px: a spawn that falls in a ring is put this far outside its edge
    name: 'Ancient gate',                  // what a gate is called when its row has no name
    line2: 6000,                           // ms: the second line of words comes this long after the first (what the gate does)
    noEvery: 4000,                         // ms: Space or Shift held in the ring says 'quiet zone' at most this often
    sparks: 40, sparkMs: 450,              // a shot or a missile that dies at the ring leaves a spark: how many at most, how long it shows (ms)
    breakOff: 500,                         // px: an alien within this of a ring that lost its target in it turns and goes (the ring's own edge is the rest)
    line3: 6000,                           // ms: the third line (how to jump back out) comes this long after the second
    jumpR: 160,                            // px: the cruiser this near a gate's centre is holding for the jump back out (a ring much smaller than the quiet one; it is slow there or it is gone)
    jumpHold: 3000,                        // ms the cruiser must stay within jumpR to jump: the way back out, a withdrawal that ends the mission (card space-game-gates-map-and-return)
    jumpSay: 8000                          // ms: the line 'holding for the jump' is said at most this often
  },
  anomaly: {                               // the cloaked enemy caches (card space-game-campaign-anomalies; src/campanomaly.js; the rows are CAMP.levels[n].anomalies)
    sense: 2400,                           // px: the carrier this near notices one: a mark on the map, 'Anomaly' in the nav list, one line from the ship (the lens tech doubles it)
    visit: 260,                            // px: the carrier this near, for `hold` seconds, decloaks it
    hold: 2,                               // seconds the carrier must stay within `visit` (it counts back down when the carrier leaves)
    stop: 160,                             // px: the autopilot flies to this near it (inside `visit`)
    haze: 1500,                            // px: the scene draws the shimmer from this far (the screen shows less; the map has the mark from `sense`)
    size: 220,                             // px: the radius of the haze and of the cache's ring (a row may have its own r)
    ring: 420,                             // px: the cloaked guards decloak on a ring this far round the cache and go for the carrier
    done: 600,                             // ms after the last guard has died before the reward comes (a beat)
    chunk: 25                              // ore a chunk of the reward holds (the ore reward is that many chunks lying on the cache, for any ship of yours to pick up)
  },
  outpost: {                               // friendly outposts (card space-game-campaign-outposts, src/campoutpost.js): an outpost buys the ore and sells the refit, and mends the hull at half price; a level lists its `outposts`
    range: 280,                            // px from the edge of an outpost within which the carrier can dock (the cruiser list's Dock row, "dock at Luna"): a place's own size is added
    clear: 900,                            // px: no alien within this of the carrier, or the outpost keeps its doors shut (docking stops the battle: it must not be a free breather in a fight)
    retreatHull: 0.35                      // below this share of the hull, with no ship of the wing left (in the bay, out, launching or being mended), the HUD says where to retreat
  },
  supply: {                                // the supply ship, a mobile outpost in other systems (card space-game-campaign-supply-ship, src/campsupply.js; a level with a `supply` row can call one; the row may override any of these)
    eta: 20,                               // seconds from the call to its warp-in
    arrive: 600,                           // px ahead of the carrier's nose where it warps in
    range: 280,                            // px from its edge within which the carrier can dock at it (the outposts' own dock)
    r: 22.9,                               // px: its size (the dock range and the shots count from its edge; it was 70: card space-game-cruiser-shorter)
    shield: 800, hull: 500,                // its protection; it never dies: the hull stays at 1 at least
    withdraw: 0.35,                        // its shield under this share and it withdraws (warps out, its guards with it)
    stay: 240,                             // seconds it stays after arriving, then it leaves
    repairCool: 90,                        // seconds after a withdrawal before a call is taken (it comes back whole)
    cool: 180,                             // seconds after it left before the next call is taken (so it cannot be camped)
    guards: 2, guardHull: 60,              // the small friendly ships that come with it, and their hull
    gunRange: 650, gunRate: 600, gunDmg: 6, // its two point-defence turrets (and the guards' lighter ones): px of reach, ms between volleys, hit points a shot takes
    hud: 2500                              // px: its shield is on the HUD while the carrier is this near (or the map is open)
  },
  tech: {                                  // what each tech does; names and words are in content/text/ui.md (camp.tech.<id>.name, .text)
    shield: { after: 1, taken: 0.6 },      // after level 1: the carrier takes this share of the damage it is dealt (0.6 = 40 percent less)
    beam: { after: 1, damage: 2, reach: 1.5 }, // after level 1: the turrets fire beams: this many times the damage, this many times the reach, and a shot goes through everything it hits
    blink: { after: 1, dist: 1500, cooldown: 20000 }, // after level 1: the blink row hops the carrier this far ahead, ready again after this many ms
    plating: { after: 2, hull: 1.5 },      // after level 2: the carrier's hull times this
    bay2: { after: 2, fighters: 4 },       // after level 2: this many more fighters in the bay
    repair: { after: 2, rate: 4, reach: 220 }, // after level 2: hit points a second the carrier and the ships within this many px of it heal
    overdrive: { after: 'find', speed: 1.25 }, // looted from a cloaked cache (an anomaly), offered at the refit as one more choice: the carrier's top speed and thrust times this
    lens: { after: 'find', sense: 2 }      // looted from a cloaked cache: the carrier notices an anomaly this many times as far
  },
  // the places of the home system at 1 to 12 of the Sol pack's distances (docs/SOL.md; Earth to Mars 4,100 px), Earth at the origin, y grows downward, north is up
  places: {
    // name; kind and seed: the world drawn (src/art_world.js planetTexture: rock, ice, gas, lava, ringed); r: its size in px; base: a station is drawn beside it; tint: a colour the picture is multiplied by (Mars is rock, rust-coloured)
    earth: { x: 0, y: 0, name: 'Earth', kind: 'ice', seed: 7, r: 160 },                         // the origin: everything else is placed from Earth
    luna: { x: 238, y: -137, name: 'Luna', kind: 'rock', seed: 3, r: 45, base: 'Lunar base', station: 'hex' },  // 275 px from Earth: the Lunar base, where the carrier starts (130 px east and 30 south of it, clear of the moon and the base ring: drawn 140 px long it lay across both at 90 px)
    mars: { x: 4064, y: 571, name: 'Mars', kind: 'rock', seed: 12, r: 110, tint: 0xe0825a },                   // 4,100 px from Earth
    eros: { x: -1705, y: -3206, name: 'Eros', kind: 'rock', seed: 21, r: 36 }                  // 3,630 px from Earth
  },
  // A level is data. Kinds the engine knows: win 'mother' (kill the mothership), 'relic' (collect the caches, then hold the carrier on the relic), 'towers' (break every tower);
  // places (else the table above), start (a place of its own, drawn or not) and startAt, convoys, waves (goal: 'earth', 'convoy:<id>' or 'carrier'), earth (false: no Earth),
  // guards (aliens that wait until you come close), towers (rings of them round a place), caches, relic, say (the words of the level, in content/text/ui.md)
  // a wave row may carry perAway: { <kind>: n }, n more of that kind for each pilot sent to the miner while his call was live, flown by the player or not, rounded (src/campminer.js campMinerSent; the 1.1 price wave, cards space-game-11-miner-real-price and space-game-b7-level1); a row with no say is silent
  // a mission row may carry torpReach (px): the torpedoes of the boats can be shot down only by a shooter within that many px of them (src/camptorpedo.js campTorpedoInReach; 1.1's row has it, card space-game-fighter-job-11: a job for a fighter, which gets that close, and not for the cruiser's turrets)
  // a mission row may carry minerGuard (px): the raiders leave a neutral miner alone while the fighter the player flies is within that many px of him (src/camppirates.js campPirateMinerGuarded; 1.2 has it, card space-game-b10-c11-12-miner-guard, BRIEF 10 chunk 11: 1.2's job for the fighter, the same idea as the 1.3 hauler guard below)
  // a wave row may carry guard (px), with along (a convoy's id): its pirates leave that hauler alone while one of your fighters, a pilot's or the one he flies, is within that many px of her (src/camppirates.js campPirateGuarded; 1.3's two rear raids have it, card space-game-fighter-job-13)
  levels: {                                // the levels; a wave or a convoy is one line
    1: {                                                          // THE RIM RUN (card space-game-l1-rim-missions; Troy, 21 Nov 2026): the cruiser leaves the Lunar Base with a transport for Ceres on the rim, mines and defends there, and brings the haulers home. It was the belt
      moons: ['luna'],                                            // the moons the level shows (CAMP.moons): the Lunar Base is Luna, where the run starts
      docks: { ceres: 'Occator Works', earth: 'Earth Orbital', luna: 'Lunar Base' },  // the dock names of the level's own bodies (a mission's `dock`; card space-game-campaign-mission-places). The friendly outposts of the level (building and mending) are `outposts`, below
      name: 'The rim run', start: 'luna', startAt: [130, 30],     // the base the cruiser leaves, and its offset from it
      outposts: { luna: { name: 'Lunar Base' }, ceres: { name: 'Occator Works', market: { rate: 3 } }, earth: {} }, // the friendly outposts: a place of this level, and what it is called (else the place's own name); the map marks them with a station and the carrier docks within CAMP.outpost.range of one. Ceres is a market: docking there sells the store for 3 cash an ore (campSell), more than the ore is worth anywhere else
      world: { system: 'sol', fit: { place: 'ceres', pack: 'sol-ceres' } }, // all of Sol round it (src/campsol.js): Ceres on its own ring of the Sol pack, 29,000 px from the Sun, which is placed from that; Vesta and Pallas are the level's own (same names), Earth, Mars and the rest are far bodies; Luna is Earth's moon, 16,500 px from Ceres (33,800 px with CAMP.flags.ceresfar, src/ceresfar.js: Ceres is put 120 degrees further back on its ring)
      earth: false, refit: true,                                  // no Earth to lose here; the store starts at CAMP.ore.start (300; Troy, 17 Dec 2026: "we need some ore in the cruiser to start". It was startOre: 0, an empty store, from when the level followed another); the level ends with the Earth refit screen
      places: {                                                   // Ceres, Vesta and Pallas (real; docs/SOL.md), with the belt between them (the distances are not true)
        ceres: { x: 0, y: 0, name: 'Ceres', kind: 'ice', seed: 31, r: 90, base: 'Occator Works' },  // the dwarf planet and the mining works at the rim
        vesta: { x: 2700, y: -1500, name: 'Vesta', kind: 'rock', seed: 41, r: 60 },                  // a large asteroid, north-east
        pallas: { x: -2400, y: 2000, name: 'Pallas', kind: 'rock', seed: 43, r: 60 }                 // another, south-west
      },
      rocks: [],                                                  // the missions have their own (the belt is at Ceres, 1.2)
      anomalies: [],                                              // none: no cloaked alien caches before first contact (1.3); the later levels have them
      missions: [                                                 // a mission is a row laid over this one: kind, objectives, bonus objectives (bonus), par (s), its own waves, convoys ... (docs/CAMPAIGN.md, Missions)
        { id: 'escort', kind: 'escort', par: 400, hpScale: 0.8, dmgScale: 1, torpReach: 400, place: 'luna', dock: 'ceres',  // 1.1 ESCORT in four beats (card space-game-l1-1-beats; docs/CAMPAIGN.md "Mission 1.1 in four beats"): from the Lunar Base one transport flies to Ceres, 16,500 px at 52 px/s; something happens about every minute and the player directs the fleet in each
          convoys: [{ id: 't1', name: 'Transport', say: 'camp.say.transport', at: 4, from: 'luna', to: 'ceres', speed: 54 }],  // the transport: when she leaves (s after arrival), from and to which place, her speed (54: the road is about 5 minutes; it was 52)
          objectives: [{ type: 'deliver', n: 1, word: 'transport' }],  // what the mission asks: the transport must arrive (the pirate leader is a bonus: kill it, or get her past)
          bonus: [{ id: 'swift', type: 'time', secs: 400 }, { id: 'hull', type: 'hull', pct: 60 }, { id: 'miner', type: 'neutrals', n: 0 }, { id: 'leader', type: 'rival', what: 'leader' }, { id: 'torp', type: 'torpedoes', n: 0 }],  // the debrief follows the beats: the miner saved, the leader killed, no torpedo hit
          traffic: [{ id: 'patrol', kind: 'patrol', place: 'luna', off: [160, -120], n: 2, name: 'Patrol', escort: { convoy: 't1', until: 0.12, say: 'camp.say.patrolleave' } },  // BEAT 1: a patrol of two flies with her to the edge of safe space (12 percent of the road) and turns back
                    { id: 'dm', kind: 'miner', at: [415, 5630], n: 1, name: 'Miner', home: 'luna', stay: true, hp: 24 }],  // BEAT 2: a miner works off the road, 2,600 px west of it at 30 percent of it (an offset from Luna)
          cues: [{ name: 'distress', on: { lane: 0.31 } }],  // BEAT 2: at 28 percent of the road the pirates fall on the miner and the radio says so, one plain line: the player sends help with the ordinary keys, or does not (src/campbeats.js, src/campminer.js)
          waves: [{ on: { lane: 0.31 }, beat: 'distress', victim: 'dm', thanks: 40, harry: 0.4, from: [-437, 6155], ships: { skiff: 2 }, prey: 'miners', say: 'camp.say.distress' },  // BEAT 2: two skiffs come out of the dark by the miner (an offset from Luna); they go for miners
                  { on: { lane: 0.52 }, ahead: 2000, ships: { skiff: 4, tboat: 2 }, goal: 'convoy:t1', ambush: true, say: 'camp.say.rimambush' },  // BEAT 3: the ambush on the road behind the rocks: skiffs tie up the wing while two torpedo boats go for the transport (it was the short lane's: the road forked here until card space-game-cut-lane-fork, Troy 22 Nov 2026: "remove picking a lane")
                  { on: { lane: 0.34 }, ahead: 1700, ships: { tboat: 3, skiff: 2 }, perAway: { tboat: 0.5 }, goal: 'convoy:t1', say: 'camp.say.miner.bait' },  // BEAT 2, THE PRICE (card l1-miner-choice; last in the row so the waves before it keep their numbers): ten seconds after the call three torpedo boats and two skiffs go for the transport. With the pilots at hand the boats are strafed before they fire; and half a boat more comes for each pilot SENT to the miner while his call was live, flown by the player or not (perAway, rounded: 3 boats, 4, 4, 5 for none, one, two, three sent; card space-game-b7-level1), so the more pilots go the more risk the transport runs: on 32 seeds a torpedo gets through on 9, 11 and 27 of them for ignore, one pilot and all three (docs/CAMPAIGN-TUNING.md "The miner's call", card space-game-11-miner-real-price)
                  { on: { lane: 0.12 }, ahead: 900, ships: { skiff: 2 }, goal: 'convoy:t1', stayUntilHit: true }],  // BEAT 1b, THE PROBE (card space-game-b7-level1, brief 7 decision 14; Troy said yes, 26 Nov 2026): when the patrol turns back (12 percent of the road) two skiffs go for the transport, so the first shot of the mission is fired by about 40 s, not 96 s (the first hostile used to be the miner's pirates at the call). Last in the row, so the waves before it keep their numbers; silent (no new voiced line). `stayUntilHit` (card space-game-b12-c4-11-skiffs-stay, BRIEF 12 chunk 4; Troy said yes, 27 Nov 2026): the two do not break off and run until the fighter the player flies has hit one of them, so the cruiser's turrets and the wing cannot send them away before the player's fighter arrives (src/camppirates.js campPirateStays)
          rivals: [{ id: 'leader', kind: 'pirateleader', on: { lane: 0.75 }, ahead: 3000, along: 't1', escorts: { skiff: 2 }, say: 'camp.say.rival.leader' }] },  // BEAT 4: the pirate leader (a rival ship: src/camprival.js) waits for her near Ceres: kill it, or get her past
        { id: 'mine', kind: 'defend', par: 270, hpScale: 1.35, dmgScale: 1.35, minerGuard: 300, pilotsGuardMiners: true, place: 'ceres', dock: 'ceres', start: 'ceres', startAt: [130, 30],  // 1.2 MINE AND DEFEND at Ceres: the ore is worth 3 cash at the Works but the rim is not safe: pirates go for the miners; the cruiser starts at Ceres
          rocks: [{ at: [900, 700], n: 10, spread: 330, hp: 200 }, { at: [-1100, -400], n: 10, spread: 330, hp: 200 }, { at: [300, -1600], n: 10, spread: 330, hp: 200 }, { at: [-2100, -1400], n: 10, spread: 330, hp: 200 }],  // FOUR rock fields, offsets from Ceres: 40 rocks (800 ore) of 200 hit points; the fourth is a little further out (2,520 px, to the north-west, away from every raid's side) and is card space-game-12-ore-enough (Troy, 24 Nov 2026: he could not finish: 30 rocks held 600 ore for a store goal of 450 held at once, and every missile (20 ore), Emergency shields (50) and hull repair (60) he paid for came out of it; 800 is 1.78 times the goal, was 1.33). It was three fields, 30 rocks (600 ore) of 200 hit points (the others' 100): the wing cuts one in 8 s, not 4 (card space-game-tune-l1-notes: with 20 rocks of 100 and a goal of 190 the goal was met in 36 s and the fields were empty by 110 s, with the first raid not due until 70 and the third at 270)
          objectives: [{ type: 'ore', n: 450 }, { type: 'kill', what: 'wave:4' }, { type: 'cashin', n: 160 }],  // mine a store of 450 (the bay held 500 when this was set, 2,500 since 16 Dec 2026; the ore the cruiser starts the mission with does not count since 17 Dec 2026: campObjectives), beat the last raid (the fifth wave), sell at the Works (the doors are shut with a pirate near, so the fight comes first). The wing mines about 2 ore a second at the table's rock, so the goal takes most of the mission and the raids land while it works
          traffic: [{ id: 'm1', kind: 'miner', place: 'ceres', off: [260, 120], n: 2, name: 'Miner' }],  // two other mining ships work the rocks round Ceres and dock at the Works (src/camppirates.js); the pirates go for them (prey 'miners'), and the bonus below asks for none lost
          bonus: [{ id: 'sold', type: 'sold', n: 400 }, { id: 'hull', type: 'hull', pct: 60 }, { id: 'miners', type: 'neutrals', n: 0 }, { id: 'swift', type: 'time', secs: 270 }],  // bonus objectives: each met earns CAMP.score.bonus. PAR AND SWIFT 300 s (card space-game-12-lose-no-miners, Troy, 24 Nov 2026; both were 380: a careful bot won at about 270 s, so the bonus was never at risk)
          lose: [{ type: 'nomore', kind: 'miner', why: 'miners' }],  // LOST when both miners are destroyed (card space-game-12-lose-no-miners; Troy, 24 Nov 2026: with no one to stop the pirates both died and the mission sat there with no win and no loss): when the last neutral ship of this kind falls, campNeutralLost (src/camppirates.js) ends the mission with the lose card's words camp.lose.miners. Only the two miner ships count: the pilots mine too
          waves: [  // FIVE BEATS, about a minute apart (card l1-pacing; Troy: "lots of flying, not much happens"): each is a question for the three squads. It was three raids at 70, 170 and 270 s with nothing alive for half the mission; the pirates' hulls in all are about what they were (docs/CAMPAIGN-TUNING.md "Missions 1.2 and 1.3 in beats")
            { at: 40, from: [4000, 2100], ships: { skiff: 3 }, prey: 'miners', say: 'camp.say.rim4' },  // 1 a probe from the east, at the east field: which squad stops mining?
            { at: 100, from: [-3700, 2500], ships: { skiff: 3, cutter: 1 }, prey: 'miners', say: 'camp.say.l1p.west' },  // 2 a raid from the south-west ...
            { at: 100, from: [3200, -3000], ships: { skiff: 2, cutter: 1 }, prey: 'miners', say: 'camp.say.l1p.second' },  // ... and AT THE SAME TIME a second group from the north-east, the far side (card space-game-b7-level1, brief 7 decision 3: it was twelve seconds later, at 112 s, and a fast fighter answered each raid alone): the two miners are hit from opposite sides at once, you take one and the pilots the other
            { at: 175, from: [-700, 4300], ships: { tboat: 2, skiff: 2 }, prey: 'miners', say: 'camp.say.l1p.boats' },  // 3 torpedo boats for the miners: tuck the miners in under the shield, or send a squad at the boats before they fire
            { at: 240, early: 55, needClear: true, from: [3000, -3300], ships: { skiff: 3, cutter: 3, brute: 2 }, prey: 'miners', say: 'camp.say.rim6' }] },  // 4 the heavy raid, when the others are dead: the whole wing, hurt squads home to be mended first; then the Works opens its doors and the ore is sold
        { id: 'haulers', kind: 'escort', par: 380, hpScale: 2.9, dmgScale: 1.55, place: 'ceres', dock: 'earth', start: 'ceres', startAt: [130, 30],  // 1.3 HAULERS HOME: three ore haulers fly from Ceres toward Earth; pirates raid and break off; then FIRST CONTACT: a small alien scout force
          convoys: [{ id: 'h1', name: 'Hauler 1', say: 'camp.say.hauler', at: 4, from: 'ceres', to: 'earth', speed: 62 }, { id: 'h2', name: 'Hauler 2', say: 'camp.say.hauler', at: 16, from: 'ceres', to: 'earth', speed: 62 }, { id: 'h3', name: 'Hauler 3', say: 'camp.say.hauler', at: 28, from: 'ceres', to: 'earth', speed: 62 }],  // the haulers: when they leave (s after arrival), from and to which place. Twelve seconds apart, so the convoy is strung out along 1,500 px of road: the cruiser's shield cannot cover the first and the last at once, which is what the beats below are about
          objectives: [{ type: 'deliver', n: 1 }, { type: 'kill', what: 'wave:5' }],  // one hauler must get home (only all lost fails it; each lost hauler costs CAMP.score.hauler), and the aliens of first contact must be beaten
          bonus: [{ id: 'all', type: 'delivered' }, { id: 'hull', type: 'hull', pct: 60 }, { id: 'clean', type: 'lost', n: 0 }],  // bonus objectives: each met earns CAMP.score.bonus
          waves: [  // SIX BEATS along the road, about 45 s apart (card l1-pacing): it was two raids and then a long quiet road. The pirates are about as many as they were; the aliens are the same eight
            { on: { lane: 0.08 }, ahead: 3200, ships: { skiff: 3 }, prey: 'haulers', breakOn: 'contact', say: 'camp.say.rim7' },  // 1 a probe at the lead hauler: one squad forward, or keep the wing close?
            { on: { lane: 0.24 }, ahead: 3400, ships: { tboat: 1, skiff: 2 }, prey: 'haulers', say: 'camp.say.l1p.haulboats' },  // 2 a torpedo boat on a strung-out convoy (one, not two: two cost a slow player a hauler more than the mission did before): tuck in (only the haulers near the cruiser are covered), hold the leader so they close up, or run for it
            { on: { lane: 0.40 }, along: 'h3', ahead: 2600, guard: 500, ships: { skiff: 3, cutter: 1 }, prey: 'haulers', breakOn: 'contact', say: 'camp.say.l1p.rear' },  // 3 a raid on the LAST hauler, the slow one at the back: a squad sent back to her, or the cruiser turned round
            { on: { lane: 0.40 }, ahead: 3200, ships: { skiff: 2, cutter: 2 }, prey: 'haulers', breakOn: 'contact', say: 'camp.say.rim8' },  // 4 they come once more at the front, NOW AT THE SAME TIME as the raid on the last hauler (card space-game-b7-level1, brief 7 decision 3; it was at 56 percent): both ends of the convoy are hit at once
            { on: { lane: 0.56 }, along: 'h3', ahead: 2400, guard: 500, ships: { skiff: 3 }, prey: 'haulers', breakOn: 'contact', say: 'camp.say.l1p.again' },  // 5 and once more at the back (it was at 72 percent; first contact moved to 70, so this comes before it): they are still on the convoy when ...
            { on: { cue: 'contact' }, ahead: 2400, ships: { raider: 4, drone: 1, gunship: 1 }, goal: 'carrier', ambush: true, secret: true, say: 'camp.say.contact' }],  // 6 FIRST CONTACT: the pirates break off and run and an unknown force (six ships: 4 raiders, 1 drone, 1 gunship; it was eight, with 2 drones and 2 gunships, and the lead hauler was lost to it in most runs: card space-game-13-all-haulers-savable, docs/CAMPAIGN-TUNING.md; the drones and gunships are rows of the N panel) falls on a wing that has just fought: hurt squads home to be mended, or all in?
          cues: [{ name: 'contact', on: { lane: 0.70 } }] }  // first contact (it was 0.52, then 0.82; brief 7 decision 3, card space-game-b7-level1: 0.70, so the road before it has the raids together): a haulers' lane share of 0.6 fires the cue (src/camppirates.js)
      ]
    },
    home: {                                                       // the Earth defence level: Earth's shield and the convoys. Not in the chain any more (Troy: they come out of level 1); kept as data, for the rules that need an Earth and for the tests
      world: { system: 'sol', fit: { place: 'earth', pack: 'sol-earth' }, star: [-17329, -2435] }, // the Sun (src/campsol.js): Earth on its ring of the Sol pack, Mars on the far side of Earth from the Sun (the level's own place, 4,100 px off), the other bodies where the pack puts them
      name: 'Home', start: 'luna', startAt: [130, 30],           // the base the carrier leaves, and its offset from it
      outposts: { earth: {}, luna: { name: 'Lunar base' }, mars: { name: 'Mars base' } }, // the friendly outposts (see level 1)
      win: 'mother',                                            // the level is won when the alien mothership is dead
      rocks: [                                                  // asteroid fields: n rocks of ore within spread px of at (each holds CAMP.ore.rock); the same in every level
        { at: [-1400, 900], n: 5, spread: 260 }, { at: [1500, -2100], n: 5, spread: 260 }, { at: [2400, 1000], n: 5, spread: 260 }  // one row of the list above: numbers as in its header
      ],
      convoys: [                                                // at: seconds into the level the freighter leaves Earth; to: the place it flies to
        { id: 'mars', at: 10, to: 'mars' },  // one row of the list above: numbers as in its header
        { id: 'eros', at: 55, to: 'eros' }  // one row of the list above: numbers as in its header
      ],
      waves: [                                                  // at: seconds into the level; early: seconds after the wave before is dead, if sooner
        { at: 20, early: 8, from: [2800, 1700], ships: { raider: 4, drone: 2 }, goal: 'convoy:mars', say: 'camp.say.wave1' },  // one row of the list above: numbers as in its header
        { at: 80, early: 10, from: [-4200, 3800], ships: { drone: 3, gunship: 2 }, goal: 'earth', say: 'camp.say.wave2' },  // one row of the list above: numbers as in its header
        { at: 140, early: 12, needClear: true, from: [3200, -4000], ships: { raider: 2, gunship: 1 }, goal: 'earth', mother: [3500, -4400], say: 'camp.say.wave3' }  // one row of the list above: numbers as in its header
      ]
    },
    2: {                                                          // Alpha Centauri: warp in, gather resources, break the relic's guards, hold the relic until it answers
      docks: { 'proxima-w': 'Toliman Waypoint' },  // the dock of the level: a waypoint on Proxima w (a mission's `dock`)
      name: 'Alpha Centauri', start: 'arrival', startAt: [0, 0], earth: false,
      supply: {},                                                 // another solar system: a supply ship can be called (src/campsupply.js)
      outposts: { proxima: { name: 'Proxima Gate' }, 'alpha-cen-b': { name: 'Alpha B relay' } }, // the friendly outposts: the gate at Proxima b, where the relic is, and a relay at Alpha Centauri B, far from the guards that sit round Proxima b (mission 2): while they live the gate's doors are shut, so the relay is the retreat (card space-game-outpost-hot-gate)
      world: { system: 'alpha-centauri', star: 'sun', fit: { place: 'proxima', pack: 'proxima-b' }, same: { proxima: 'proxima-b' } }, // the star is the place 'sun'; the pack's other bodies round it sit on their rings and angles, fitted to Proxima b
      warp: { dest: 'Alpha Centauri', ly: 4.4, star: 'sun' },  // the warp cinematic plays when this level starts (src/campwarp.js): where to, how far, and which of the places below is the star that resolves ahead
      gates: [{ id: 'in', place: 'arrival', name: 'Ancient gate' }], // the gate the cruiser comes through (card space-game-ancient-gates-quiet-zone): at the arrival place, with its quiet ring (src/campgate.js)
      places: {                                                 // the carrier warps in at arrival (not drawn); Proxima b holds the relic
        arrival: { x: -4800, y: 2400, name: 'Warp point', hidden: true },                           // where the carrier warps in, south-west of the relic (not drawn)
        sun: { x: -1800, y: -3600, name: 'Alpha Centauri', kind: 'lava', seed: 4371, r: 260 },       // the star of the level, drawn as a lava world, 260 px across its radius
        proxima: { x: 1200, y: 800, name: 'Proxima b', kind: 'rock', seed: 4244, r: 150 }           // the world with the relic on it
      },
      rocks: [{ at: [-3500, 1200], n: 5, spread: 260 }, { at: [-300, 2400], n: 5, spread: 260 }], // two asteroid fields on the way in
      anomalies: [                                              // the cloaked caches (src/campanomaly.js)
        { id: 'wreck', at: [-3300, -1100], hides: 'weapons', guards: { raider: 2, gunship: 1 }, reward: { ore: 80, missiles: 2 } },           // between the first two resource caches, off the Fast burn's line: the wreck of a warship, cloaked (it was at [-3600, -400], 293 px from where the burn to mission 1's place ends, so the cruiser decloaked it with the wing still in the bay: card space-game-night-hunt-l2-l3)
        { id: 'ghost', at: [3600, 2800], hides: 'tech', guards: { raider: 2, drone: 2, gunship: 1 }, reward: { ore: 100, turret: 0.15, tech: 'lens' } },      // south-east of the relic: a lab (it holds the Lens since level 1 lost its caches, card space-game-l1-rim-missions)
        { id: 'echo', at: [2800, -3300], hides: 'weapons', guards: { gunship: 2, drone: 3 }, reward: { ore: 120, missiles: 2, tech: 'overdrive' } } // north of Proxima: the best of them
      ],
      missions: [
        { id: 'resources', kind: 'recon', par: 100, hpScale: 1.5, dmgScale: 1.8, place: 'alpha-cen-b', dock: 'proxima-w',  // M1 at Alpha Centauri B's world (a trip of about 7 s by Fast)               // M1: gather two of the three resource caches, with the aliens that followed through the warp
          caches: [[-1500, 900], [800, 1600], [1600, -700]], rocks: [{ at: [-900, -1100], n: 5, spread: 260 }, { at: [1100, 600], n: 5, spread: 260 }], guards: [{ kind: 'gunship', at: [700, 1500] }, { kind: 'gunship', at: [1000, 1500] }, { kind: 'gunship', at: [800, 1800] }, { kind: 'raider', at: [950, 1700] }, { kind: 'raider', at: [650, 1750] }, { kind: 'raider', at: [820, 1350] }, { kind: 'drone', at: [500, 1600] }, { kind: 'drone', at: [1100, 1650] }], objectives: [{ type: 'caches', n: 2 }, { type: 'kill', what: 'wave:all' }],  // the second cache (the one the cruiser reaches second) has its guards from the start (card space-game-b10-c5-21-guarded-cache): they wait round it until a ship of yours comes within reach. The resource caches: two of the three (Troy, 26 Nov 2026: it keeps two), and the group the first one calls
          bonus: [{ id: 'find', type: 'anomaly', anomaly: 'wreck' }, { id: 'swift', type: 'time', secs: 100 }, { id: 'clean', type: 'lost', n: 0 }],  // bonus objectives: each met earns CAMP.score.bonus
          hunt: { every: 45, from: [-3000, 1200], ships: { raider: 3, drone: 2 }, more: { raider: 1, drone: 1 }, until: { caches: 1 }, say: 'camp.say.l2wave1' },  // the threat that comes to a player who takes no cache (campHunt): a party from the west every 45 s, each two ships larger, until the first cache is taken
          waves: [{ on: { caches: 1 }, at: 'cache', from: [-3000, 1200], ships: { raider: 4, drone: 3 }, goal: 'carrier', say: 'camp.say.l2wave1' }] },  // the wave comes on what the player does (card space-game-b7-level2; Troy, 26 Nov 2026): the first cache taken calls the group (the old wave's ships) to the nearest cache still to take, and it waits there (guards: they wake when a ship of yours comes within reach). It came at 20 s of the clock. at: 'cache' is where it comes out; `from` is kept for the Tab map's extent alone
        { id: 'guards', kind: 'attack', par: 100, hpScale: 2, dmgScale: 2.4, place: 'proxima-d', dock: 'proxima-w',  // M2 at Proxima d (a trip of about 11 s by Fast): the relic's guards                  // M2: five guards wait round the relic until your ships come within reach
          guards: [{ kind: 'gunship', at: [-400, 1050] }, { kind: 'drone', at: [-100, 1250] }, { kind: 'gunship', at: [-300, 1350] }, { kind: 'drone', at: [-100, 1000] }, { kind: 'gunship', at: [-1300, -100] }, { kind: 'drone', at: [-1050, 150] }, { kind: 'drone', at: [-1200, -150] }],  // the guards (kind, offset from Proxima d): seven in TWO groups 1,500 px apart, one each side of the gate at Proxima b, about 750 px from it and 1,200 from where the cruiser arrives (card space-game-b10-c6-22-two-guard-groups, BRIEF 10 chunk 6: one pass cannot kill them all): four (two gunships, two drones) south of the place and three (a gunship, two drones) west of it. Both stay within the gate's clear distance, so it is hot while either lives (tests/campoutpost.mjs). The fourth-guard call, the runner and the patrol count the guards of both
          objectives: [{ type: 'kill', what: 'guards' }, { type: 'kill', what: 'wave:all' }], bonus: [{ id: 'find', type: 'anomaly', anomaly: 'ghost' }, { id: 'swift', type: 'time', secs: 100 }, { id: 'hull', type: 'hull', pct: 70 }, { id: 'clean', type: 'lost', n: 1 }],  // what the mission asks (scan points: where, how close, how many seconds), all of it
          runner: { after: 6, far: 2400, rush: 3, within: 20 },  // the guard that runs to call the second group (campRunner): with six of the seven guards dead the last runs straight away from the cruiser and calls the group when it is 2,400 px from it, or has run for 20 s (a cruiser that keeps pace with it, as the plain bot's does at Calm, would never let it get 2,400 px off), at three times its speed (four until card space-game-b12-c6-22-runner-stake: with the fight pace off it, four was too quick for the flown fighter: it stopped the runner in 2 runs of 16, at three in 8 of 16, at two and a half in 13 of 16); killed first, by the fighter the player flies and no other ship (card space-game-b12-c6-22-runner-stake), no group comes
          hunt: { every: 40, from: [2600, -2200], ships: { drone: 2, gunship: 1 }, more: { drone: 1, gunship: 1 }, until: { guardsDead: 7 }, restart: 'guard', focus: 'carrier' },  // the threat that comes to a player who kills no guard (campHunt): a patrol from the north-east when no guard has died for 40 s, each two ships larger, until the guards are all dead
          waves: [{ on: { guardsDead: 4 }, from: [2600, -2200], around: 'carrier', ring: [2900, -2450], ships: { drone: 3, gunship: 3 }, goal: 'carrier', focus: 'carrier', say: 'camp.say.l2wave2' }, { on: { guardsDead: 4 }, from: [-2500, 2000], around: 'carrier', ring: [-2900, 2450], ships: { drone: 3, gunship: 2 }, goal: 'carrier', focus: 'carrier' }, { on: { runner: true }, from: [-2500, 2000], around: 'carrier', ring: [-3500, -1500], ships: { raider: 6, drone: 4 }, goal: 'carrier', focus: 'carrier', say: 'camp.say.l2wave2b' }] },  // the waves come on what the player does (card space-game-b7-level2): the reinforcements (the old first wave, split in two) when the fourth guard dies, from two sides at once; THEY COME OUT OF THE DARK ABOUT 3,800 PX FROM THE CRUISER (`around: 'carrier'` with `ring`, an offset from her: card space-game-b10-c2-22-reinforce-cruiser, BRIEF 10 chunk 2; 1,700 px until card space-game-22-farther-ring: Troy found 2.2 too short at 58 s, and farther out they take longer to arrive, which more ships did not do: docs/CAMPAIGN-TUNING.md 'Mission 2.2: farther out'), wherever the flown fighter is, and go for her; a second group (the old second wave) when the sixth dies: the last guard calls it. They came at 18 and 40 s of the clock
        { id: 'relic', kind: 'defend', par: 90, hpScale: 2.6, dmgScale: 3, win: 'relic', place: 'proxima', dock: 'proxima-w',  // M3 at Proxima b, the relic's world (the cruiser starts there)      // M3: hold the carrier on the relic's ring until it answers, with no alien near it
          start: 'proxima', startAt: [-600, 300], relic: { place: 'proxima', radius: 240, hold: 20, caches: 0, clear: 650, leash: 800, stand: 200, held: 450 }, objectives: [{ type: 'relic' }],  // where the cruiser starts, and the relic
          bonus: [{ id: 'find', type: 'anomaly', anomaly: 'echo' }, { id: 'swift', type: 'time', secs: 90 }, { id: 'hull', type: 'hull', pct: 70 }],  // bonus objectives: each met earns CAMP.score.bonus
          waves: [{ on: { held: 0 }, ring: [447, -1005], from: [2800, -2800], ships: { drone: 4, raider: 3 }, goal: 'relic', say: 'camp.say.l2wave3' }, { on: { held: 10 }, ring: [-1062, 287], from: [-2500, 1800], ships: { gunship: 3, raider: 3 }, goal: 'relic', say: 'camp.say.l2wave3' }, { on: { behind: 1, secs: 8 }, ring: [1062, -287], from: [2200, 2400], ships: { drone: 4, gunship: 2 }, goal: 'relic', say: 'camp.say.l2wave3' }] }  // the waves: on what (the hold), where they come out (ring: from the relic), how many of each kind. `from` is no longer where they come from (ring wins): it is kept so the Tab map's extent and its zoom limit are what they were (campMapBounds)
      ]
    },
    3: {                                                          // the alien home world: scan the approach, break the outer ring, break the inner ring
      moons: ['ran', 'kolga', 'tyr'],  // the home world's three moons (CAMP.moons): the missions go to Kolga, Ran and the world; the picket docks at Tyr
      name: 'The home world', start: 'arrival', startAt: [0, 0], earth: false,
      reveal: { star: 'Tau Ceti', name: 'The outpost', place: 'Alien outpost' }, // SPOILER: after the win the ending says this was an outpost and the data points to this star; once the ending has been seen (the saved flag revealed) a replay says the true names (campReveal)
      warp: { dest: 'Epsilon Eridani', ly: 9.3, star: { kind: 'lava', seed: 551, look: 'star' }, behind: { kind: 'lava', seed: 4371, look: 'sun:lava' }, companions: [], l1: 'camp.warp.l1b' }, // the warp cinematic (src/campwarp.js) from Alpha Centauri to Epsilon Eridani: the star ahead and the one behind as pictures (kind, seed) since neither is a place of this level, no companion stars, and its own first line
      gates: [{ id: 'in', place: 'arrival', name: 'Ancient gate' }], // the gate the cruiser comes through (card space-game-ancient-gates-quiet-zone): at the arrival place, with its quiet ring (src/campgate.js)
      // no outposts here: the alien home world is the only place, so nothing friendly to dock at: the hull is mended in space like anywhere (src/campmend.js)
      supply: {},                                                 // another solar system: a supply ship can be called (src/campsupply.js)
      world: { system: 'epsilon-eridani', fit: { place: 'home', pack: 'epsilon-eridani-b' }, same: { home: 'epsilon-eridani-b' }, k: 3 }, // Epsilon Eridani's star and belts round the alien home world, which is the pack's Aegir; k: the rings are this many times the pack's (so the star is not on top of the towers)
      places: {
        arrival: { x: -7000, y: 3500, name: 'Warp point', hidden: true },                          // where the carrier warps in: 7,800 px from the world (not drawn)
        home: { x: 0, y: 0, name: 'Alien home world', kind: 'gas', seed: 77, r: 330 }              // the world, 330 px across its radius
      },
      rocks: [{ at: [-4500, 2200], n: 5, spread: 260 }, { at: [-2500, -500], n: 5, spread: 260 }], // two asteroid fields on the approach
      anomalies: [                                              // the cloaked caches (card space-game-campaign-anomalies; src/campanomaly.js): at [x, y] or place + off; r the haze; hides the words; guards come out when it is decloaked; reward once
        { id: 'nest', at: [-4200, -2800], hides: 'tech', guards: { raider: 3, gunship: 1 }, reward: { ore: 100, missiles: 2 } },   // west of the approach: a lab of theirs (no tech in the reward: nothing after the last level could offer it, so the find counts as score)
        { id: 'vault', at: [3200, 4200], hides: 'weapons', guards: { raider: 3, gunship: 2 }, reward: { ore: 120, turret: 0.2 } },              // south-east of the home world: a store of heavy guns
        { id: 'core', at: [-1800, 4300], hides: 'weapons', guards: { gunship: 3, drone: 3 }, reward: { ore: 150, missiles: 3 } }               // south, well outside the inner ring and out of the sense range of the missions' starts (card space-game-wrapup-hunt-l3: it was noticed at second 0): the last of them
      ],
      missions: [
        { id: 'approach', kind: 'recon', par: 120, hpScale: 2.2, dmgScale: 2.6, place: 'kolga', dock: 'tyr',  // M1 at Kolga, a moon of the alien home world (a trip of about 10 s by Fast)                // M1: three points on the way in; defenders come when the first is scanned
          objectives: [{ type: 'scan', pause: 2, scout: 10, points: [{ at: [-1500, 800], r: 420, secs: 7 }, { at: [100, 1400], r: 420, secs: 7 }, { at: [1500, -500], r: 420, secs: 7 }] }, { type: 'clear' }],  // what the mission asks (scan points: where, how close, how many seconds; a scan stops while the cruiser is hit and goes on 2 s after, brief 7 decision 1), all of it: every wave comes and none is left
          bonus: [{ id: 'find', type: 'anomaly', anomaly: 'nest' }, { id: 'swift', type: 'time', secs: 120 }, { id: 'clean', type: 'lost', n: 0 }],  // bonus objectives: each met earns CAMP.score.bonus
          waves: [{ on: { arrived: 0 }, from: [-2500, 1800], ships: { raider: 2, drone: 0 }, goal: 'carrier', say: 'camp.say.l3wave1' },    // the FIRST ring's answer comes on ARRIVAL, not when the scan starts (card space-game-b14-c20-31-first-minute, the cloud's BRIEF 14 chunk 20; Troy, 27 Nov 2026: yes): a cruiser that arrives at 12 s met nothing until a ring was entered, 72 s in for a player who did not know to look; the other two rings' waves still come when their scans start (brief 7 decision 1; the numbers are a first try)
                  { on: { scanning: 1 }, from: [-700, 2900], ships: { raider: 2, drone: 1, gunship: 1 }, goal: 'carrier' },  // (a wave of level 3: card space-game-b7-level3)
                  { on: { scanning: 2 }, from: [2900, -1500], ships: { raider: 2, drone: 1, gunship: 1 }, goal: 'carrier', say: 'camp.say.l3wave3' },  // (a wave of level 3: card space-game-b7-level3)
                  // the picket finds an idle player (Troy's yes, 26 Nov): no scan begun 60 s after arrival and a patrol of 3 raiders and a gunship leaves the planet for the cruiser, another every 40 s until a scan begins, four at most; optional: a player who scans never meets it
                  { on: { idle: 60, until: 'scan' }, optional: true, nearCarrier: 1800, toward: 'home', ships: { raider: 3, gunship: 1 }, goal: 'carrier' }, { on: { idle: 100, until: 'scan' }, optional: true, nearCarrier: 1800, toward: 'home', ships: { raider: 3, gunship: 1 }, goal: 'carrier' },  // (a wave of level 3: card space-game-b7-level3)
                  { on: { idle: 140, until: 'scan' }, optional: true, nearCarrier: 1800, toward: 'home', ships: { raider: 3, gunship: 1 }, goal: 'carrier' }, { on: { idle: 180, until: 'scan' }, optional: true, nearCarrier: 1800, toward: 'home', ships: { raider: 3, gunship: 1 }, goal: 'carrier' }] },  // the waves: when, from where, how many of each kind
        { id: 'outer', kind: 'attack', par: 120, hpScale: 2.4, dmgScale: 3, win: 'towers', place: 'ran', dock: 'tyr',  // M2 at Ran, the second moon (a trip of about 8 s by Fast): the four tougher towers round it;   // M2: the four outer towers (they are the tougher ones)
          start: 'home', startAt: [-3300, 1900], towers: [{ place: 'ran', r: 1100, n: 4, phase: 0.7, hp: 260 }], objectives: [{ type: 'kill', what: 'towers' }, { type: 'clear' }],  // where the cruiser starts, and the relic
          bonus: [{ id: 'find', type: 'anomaly', anomaly: 'vault' }, { id: 'swift', type: 'time', secs: 120 }, { id: 'hull', type: 'hull', pct: 60 }],  // bonus objectives: each met earns CAMP.score.bonus
          waves: [{ on: { towers: 1 }, nearTower: 700, ships: { drone: 2 }, goal: 'carrier' },    // each tower that falls calls a group to the next one, out from behind it (brief 7 decision 1; a first try)
                  { on: { towers: 2 }, nearTower: 700, ships: { drone: 2, gunship: 1 }, goal: 'carrier' },  // (a wave of level 3: card space-game-b7-level3)
                  { on: { towers: 3 }, nearTower: 700, ships: { raider: 2, gunship: 1 }, goal: 'carrier' },  // (a wave of level 3: card space-game-b7-level3)
                  // the reserve finds an idle player (Troy's yes, 26 Nov): no tower fallen 45 s after arrival and 2 drones and 2 gunships leave the nearest tower for the cruiser, another every 40 s until one falls, four at most; optional
                  { on: { idle: 45, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { drone: 2, gunship: 2 }, goal: 'carrier' }, { on: { idle: 85, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { drone: 2, gunship: 2 }, goal: 'carrier' },  // (a wave of level 3: card space-game-b7-level3)
                  { on: { idle: 125, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { drone: 2, gunship: 2 }, goal: 'carrier' }, { on: { idle: 165, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { drone: 2, gunship: 2 }, goal: 'carrier' }] },  // the waves: when, from where, how many of each kind
        { id: 'inner', kind: 'attack', par: 180, hpScale: 2.4, dmgScale: 3, win: 'towers', place: 'home', dock: 'tyr',  // M3 at the alien world itself (the cruiser starts there): the eight inner towers, the last reserves;   // M3: the eight inner towers, with the last reserves
          start: 'home', startAt: [-2400, 1300], towers: [{ place: 'home', r: 1000, n: 8, phase: 0.2 }], objectives: [{ type: 'kill', what: 'towers' }, { type: 'clear' }],  // where the cruiser starts, and the relic
          bonus: [{ id: 'find', type: 'anomaly', anomaly: 'core' }, { id: 'swift', type: 'time', secs: 180 }, { id: 'hull', type: 'hull', pct: 50 }, { id: 'clean', type: 'lost', n: 2 }],  // bonus objectives: each met earns CAMP.score.bonus
          waves: [{ on: { towers: 4 }, from: [-3000, -2300], ships: { raider: 2, gunship: 2 }, goal: 'carrier', say: 'camp.say.l3wave2' },    // the two waves come together, from opposite sides of the world, when the fourth tower falls (brief 7 decision 3; par 180 s; a first try)
                  { on: { towers: 4 }, from: [3000, 2300], ships: { drone: 2, gunship: 2 }, goal: 'carrier', say: 'camp.say.l3wave3' },  // (the second of the two that come together)
                  // the reserve finds an idle player here too (Troy's standing yes, 26 Nov; card space-game-33-idle-threat): no tower fallen 45 s after arrival and 2 raiders and 2 gunships leave the nearest tower for the cruiser, another every 40 s until one falls, four at most; optional
                  { on: { idle: 45, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { raider: 2, gunship: 2 }, goal: 'carrier' }, { on: { idle: 85, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { raider: 2, gunship: 2 }, goal: 'carrier' },  // (idle groups 1 and 2)
                  { on: { idle: 125, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { raider: 2, gunship: 2 }, goal: 'carrier' }, { on: { idle: 165, until: 'tower' }, optional: true, nearCarrier: 1800, toward: 'tower', ships: { raider: 2, gunship: 2 }, goal: 'carrier' }] }  // (idle groups 3 and 4)  the waves: when, from where, how many of each kind
      ]
    }
  }
};
const campFlag = id => !!(CAMP.flags && CAMP.flags[id]); // a switch of CAMP.flags: is the system in the mission? (the tuning panel changes them live; the defaults are the table's)

// ---------- small helpers ----------
function campPlaces(level) { // the places of a level: its own (and the far bodies the Sol card adds), plus the moons of CAMP.moons the level lists whose planet it has (added once each, whenever the planet is there), and the outpost names of the level's `outposts`; else the home system's
  const row = CAMP.levels[level], pl = (row && row.places) || CAMP.places, st = row && pl[row.start], want = (row && row.moons) || [];
  if (row && row.docks) Object.keys(row.docks).forEach(id => { if (pl[id]) pl[id].outpost = row.docks[id]; }); // the dock name of a body of the level (a string: the debrief says "Docked at ...")
  CAMP.moons.forEach(m => { const par = pl[m.of]; if (!par || pl[m.id] || want.indexOf(m.id) < 0) return; const x = Math.round(par.x + m.at[0]), y = Math.round(par.y + m.at[1]); pl[m.id] = { x, y, name: m.name, kind: m.kind, seed: m.seed, r: m.r, far: Math.hypot(x - (st ? st.x : 0), y - (st ? st.y : 0)) > 9000, moon: m.of, outpost: m.outpost }; });
  return pl;
}
const campTry = (fn, fallback) => { try { const v = fn(); return v === undefined ? fallback : v; } catch (e) { return fallback; } };
function campRng(seed) { // mulberry32: the same seed gives the same flight
  let a = (seed | 0) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const campWrap = a => { a = a % (2 * Math.PI); return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
const campRot = (rot, want, max) => { const d = campWrap(want - rot); return Math.abs(d) <= max ? want : rot + Math.sign(d) * max; };
const campDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const campBetween = (C, a, b) => a + C.rng() * (b - a);
const campHas = (C, tech) => C.techs.indexOf(tech) >= 0;
function campSegHit(px, py, qx, qy, cx, cy, r) { // does the step (p to q) of a shot touch the circle (c, r)?
  const dx = qx - px, dy = qy - py, l2 = dx * dx + dy * dy, t = l2 > 0 ? Math.max(0, Math.min(1, ((cx - px) * dx + (cy - py) * dy) / l2)) : 0;
  return Math.hypot(px + dx * t - cx, py + dy * t - cy) <= r;
}
const campSay = (C, key, vars) => { if (C.m1 && typeof m1flowSilence === 'function' && m1flowSilence(C, key)) return 0; return C.events.push({ type: 'say', key, vars: vars || {} }); }; // (a one-line event the new story's scene replaces is not said: src/m1flow.js, play lane only)

// ---------- a new game ----------
// A level is a run of missions (docs/CAMPAIGN.md, Missions). CAMP.levels[n].missions is a list of rows; a row names its kind (recon, escort, attack, defend, waves), its objectives and bonus
// objectives, its briefing words, and may lay its own data over the level's (waves, convoys, rocks, guards, towers, caches, relic, defend ...). campMissionRow gives the level row with mission i
// laid over it: this is what a battle reads (C.L). A level with no missions is one mission of its own (kind 'waves'), so the old rows still work.
function campMissions(level) { const L = CAMP.levels[level]; const ms = !L ? [] : L.missions && L.missions.length ? L.missions : [{ id: 'level', kind: 'waves' }]; const m2 = typeof m2storyMissions === 'function' ? m2storyMissions(level, ms) : ms; const m3 = typeof m3storyMissions === 'function' ? m3storyMissions(level, m2) : m2; const m4 = typeof m4storyMissions === 'function' ? m4storyMissions(level, m3) : m3; return typeof m5storyMissions === 'function' ? m5storyMissions(level, m4) : m4; } // (the new story's Mission 2 stands where 1.2 stood: src/m2story.js, play lane only)
function campMissionRow(level, i) {
  const base = CAMP.levels[level]; if (!base) return null;
  const ms = campMissions(level), at = Math.max(0, Math.min(ms.length - 1, i | 0)), row = Object.assign({}, base, ms[at]);
  row.missions = ms.length; row.mission = at; row.mid = ms[at].id; row.kind = ms[at].kind || 'waves';
  row.waves = row.waves || []; row.convoys = row.convoys || []; // a mission with no waves or no haulers has none
  if (row.route && typeof campRouteRow === 'function') campRouteRow(row); // a fork in the road: the lanes' hidden waves join the row's waves, each with its lane's id (src/camproute.js)
  if (row.place && !campPlaces(level)[row.place]) { // the place is not there (a system pack is missing): the mission happens where the cruiser starts, and its haulers go between the first two places
    const pl = campPlaces(level), ids = Object.keys(pl).filter(id => !pl[id].hidden); row.place = ''; row.dock = '';
    row.convoys = row.convoys.map(c => pl[c.from] && pl[c.to] ? c : Object.assign({}, c, { from: ids[0], to: ids[1] || ids[0] }));
  }
  if (row.place) { // the mission happens at a place: the points of its rows (rocks, scan points, caches, guards, where the waves come from) are offsets from it, made absolute here (the level's own rows are not changed)
    const pl = campPlaces(level), p = pl[row.place], sh = a => [a[0] + p.x, a[1] + p.y];
    if (row.rocks) row.rocks = row.rocks.map(f => Object.assign({}, f, { at: sh(f.at) }));
    if (row.caches) row.caches = row.caches.map(sh);
    if (row.guards) row.guards = row.guards.map(g => Object.assign({}, g, { at: sh(g.at) }));
    if (row.traffic) row.traffic = row.traffic.map(t => Object.assign({}, t, t.at ? { at: sh(t.at) } : {}, Array.isArray(t.field) ? { field: sh(t.field) } : {})); // the neutral ships (src/camppirates.js): a row with `at` or `field` points is an offset from the mission's place; one with `place` + `off` is not
    row.waves = row.waves.map(w => Object.assign({}, w, w.from ? { from: sh(w.from) } : {}, w.mother ? { mother: sh(w.mother) } : {}));
    if (row.hunt) row.hunt = Object.assign({}, row.hunt, { from: sh(row.hunt.from) }); // (the hunting parties' side, as a wave's)
    if (row.objectives) row.objectives = row.objectives.map(o => o.type === 'scan' ? Object.assign({}, o, { points: o.points.map(q => Object.assign({}, q, { at: sh(q.at) })) }) : o);
  }
  const far = typeof ceresfarRow === 'function' ? ceresfarRow(level, at, row) : row; // (the longer road to Ceres: src/ceresfar.js; the row itself while its switch is off)
  return typeof storyfixRow === 'function' ? storyfixRow(level, at, far) : far; // (the story's 1.1 has no pirate leader: src/storyfix.js, play lane only)
}
// seconds since the mission began in earnest: since the cruiser arrived at the mission's place (a mission with no place begins at once)
const campMissionClock = C => C.arrivedAt == null ? 0 : Math.max(0, (C.t - C.arrivedAt) / 1000);
const campMissionPlace = C => C.L.place ? campPlaces(C.level)[C.L.place] || null : null;
// true when the cruiser starts within CAMP.mission.arrive of the mission's place (or the mission has none): it has arrived at once, no trip
const campHere = (level, L) => { const pl = campPlaces(level), p = L.place && pl[L.place], st = pl[L.start]; return !p || !st || Math.hypot(p.x - (st.x + L.startAt[0]), p.y - (st.y + L.startAt[1])) <= CAMP.mission.arrive; };
// the way to a mission's place, from where the cruiser starts: { place (the row), name, dist (px), secs (by Fast, the map's own rule), km } or null when it starts there. For the briefing and the map; pure
// the km a place is away, as every number of distance in the Campaign reads it (src/campnav.js campNavKm: a tenth of the px, to the CENTRE of the place); the briefing, the objective line and the map all use this one
const campKmText = d => typeof campNavKm === 'function' ? campNavKm(d) : String(Math.round(d / 10));
function campTravel(level, i) {
  const L = campMissionRow(level, i), pl = campPlaces(level), p = L && L.place && pl[L.place], st = L && pl[L.start]; if (!p || !st) return null;
  const centre = Math.hypot(p.x - (st.x + L.startAt[0]), p.y - (st.y + L.startAt[1])), dist = centre - CAMP.mission.arrive; if (dist <= 0) return null;
  const burn = dist > CAMP.nav.farFrom ? CAMP.nav.farFast : CAMP.nav.fast;
  return { place: p, id: L.place, name: p.name, dist: Math.round(dist), km: campKmText(centre), secs: Math.round(dist / (CAMP.carrier.speed * burn) * CAMP.nav.etaSlow), outpost: L.outpost || p.outpost || '' };
}
// the multiplier of a pace setting: an id of CAMP.pace.modes or a number; anything else (none given) is 1, the numbers as the table has them
function campPaceMult(p) {
  if (typeof p === 'number' && p > 0 && isFinite(p)) return p;
  const m = CAMP.pace.modes.find(x => x.id === p); return m ? m.mult * CAMP.pace.scale : 1;
}
const campSmall = kind => kind === 'fighter' || !!PIRATES[kind] || !!CAMP.pirate.kinds[kind] || !!CAMP.torpedo.boats[kind] || !!CAMP.rival.kinds[kind]; // a small ship: the ones the pace scales (the fighters of the wing, the aliens that are not the mothership or a tower)
// the pace is put on a ship from the numbers it was made with (u.base), so it can change in play and come back to Brisk exactly; u.tow is a ship of the wing towed by a burn (src/campaign.js campTowSet): its top speed and push times it
function campPaceShip(C, u) {
  if (!u.base) return;
  const P = C.pace * (u.fp || 1), R = u.running ? CAMP.pirate.run : 1, b = u.base; u.vmax = b.vmax * P * R * (u.tow || 1) * (u.rushK || 1); u.accel = b.accel * P * R * (u.tow || 1) * (u.rushK || 1); u.turn = b.turn * P; // R: a runner flies faster (src/camppirates.js campPirateBreakOne) and keeps it; u.fp: the share of the pace the ship flies at now, 1 away from every foe, CAMP.pace.fight in a fight (campFightPace)
  u.def = P === 1 ? b.def : Object.assign({}, b.def, { speed: b.def.speed * P, max: b.def.max * P }); // pirateSteer reads the shape: its ring and its lean use the speed and the acceleration
}
// A BURN TAKES THE WING WITH IT (card space-game-burn-with-wing-out; src/campnav.js has the rule and campTowTop): once a tick for each ship of the wing, is it towed? u.tow is the factor on its top speed and push (CAMP.nav.tow
// times the cruiser's burn speed over the ship's own top speed, at the battle's pace); 1 when it is not. A ship with a hostile within CAMP.flight.self px is not.
const campTowTop = C => { const N = C.nav, c = C.carrier; return N && N.on && N.fast && c && c.hp > 0 ? CAMP.carrier.speed * campPowerFx(C).speed * (N.burn || CAMP.nav.fast) * (campHas(C, 'overdrive') ? CAMP.tech.overdrive.speed : 1) : 0; };
function campTowSet(C, u, aliens) {
  const top = campTowTop(C); let T = 1;
  if (top && u.base && !campNearest(aliens, u, CAMP.flight.self)) T = Math.max(1, top * CAMP.nav.tow / (u.base.vmax * C.pace * (u.fp || 1)));
  if (T !== (u.tow || 1)) { u.tow = T; campPaceShip(C, u); }
  return T > 1;
}
// a new pace for the battle, from now on and for the ships already out (the quick key)
function campPaceSet(C, p) {
  C.pace = campPaceMult(p); C.shot = Math.pow(C.pace, CAMP.pace.shots); C.fightOn = campPaceIsMode(p);
  C.ships.forEach(u => campPaceShip(C, u));
  return C.pace;
}
const campPaceIsMode = p => typeof p !== 'number' && !!CAMP.pace.modes.find(x => x.id === p); // a pace MODE (an id of CAMP.pace.modes) has the fight pace; a number, or none, is the table's own numbers
const campFightGap = (u, ms) => ms / (u.fp || 1); // the gap between a small ship's shots, in a fight: longer by the same share that the ship flies slower
// FIGHT PACE (card space-game-slower-fights): every CAMP.pace.every ms each small ship looks for the nearest foe (the aliens against anything that is not an alien, the wing against the aliens) and takes its share of the pace by how near it is
function campFightPace(C) {
  if (C.t < (C.fightAt || 0)) return; C.fightAt = C.t + CAMP.pace.every;
  const F = C.fightOn ? Math.max(0.05, +CAMP.pace.fight || 1) : 1, r0 = CAMP.pace.engage[0], r1 = Math.max(r0 + 1, CAMP.pace.engage[1]), ships = C.ships;
  for (let i = 0; i < ships.length; i++) {
    const u = ships[i]; if (!u.base || u.hp <= 0 || u.boat || u.cockpit || u.keen) continue; // a torpedo boat is a slow hull, not a dogfighter: at half its speed the turrets kill it before it can launch, so it flies and arms as it always did
    let fp = 1;
    if (F !== 1 && !u.running && !u.runner) { // a runner (a pirate that has broken off, src/camppirates.js; the guard that runs to call a group, campRunner, too: card space-game-b12-c6-22-runner-stake) flees at its full run speed: slowed by the carrier at its heels, it could never get away
      let best = Infinity; const al = u.team === 'alien';
      for (let j = 0; j < ships.length; j++) { const o = ships[j]; if (o.hp <= 0 || (o.team === 'alien') === al || o.running) continue; const dx = o.x - u.x, dy = o.y - u.y, d2 = dx * dx + dy * dy; if (d2 < best) best = d2; } // a runner is not a foe to slow for: the wing chasing it must be quicker than it, as it was
      const t = best === Infinity ? 1 : Math.max(0, Math.min(1, (Math.sqrt(best) - r0) / (r1 - r0)));
      fp = F + (1 - F) * t;
    }
    if (Math.abs(fp - (u.fp || 1)) > 0.004) { u.fp = fp; campPaceShip(C, u); }
  }
}
function campNew(level, techs, opts) {
  opts = opts || {};
  const L = campMissionRow(level, opts.mission); if (!L) return null;
  const C = {
    level, mission: L.mission, L, flags: {}, arrivedAt: campHere(level, L) ? 0 : null, hpS: CAMP.alien.hpScale * (L.hpScale || 1), dmgS: CAMP.alien.damageScale * (L.dmgScale || 1), pace: campPaceMult(opts.pace), fightOn: campPaceIsMode(opts.pace), fightAt: 0, shot: Math.pow(campPaceMult(opts.pace), CAMP.pace.shots), via: opts.via || 'menu', t: 0, rng: campRng(opts.seed == null ? 1 : opts.seed), god: !!opts.god, nextId: 1, ships: [], by: {}, bullets: [], events: [],
    input: { turn: 0, thrust: 0, brake: false, fire: false, blink: false, boost: false },
    techs: (techs || []).filter(campIsTech),
    earth: L.defend ? campDefend(level, L.defend) : L.earth === false ? null : { x: 0, y: 0, r: CAMP.earth.radius, shield: CAMP.earth.shield, max: CAMP.earth.shield }, caches: (L.caches || []).map(c => ({ x: c[0], y: c[1], got: false })), cachesGot: 0,
    ore: Math.max(0, Math.min(CAMP.ore.cap, opts.ore != null ? opts.ore : (L.startOre != null ? L.startOre : CAMP.ore.start))), shield: CAMP.carrier.shield, pickups: [], mends: [],
    relic: L.relic ? { x: campPlaces(level)[L.relic.place].x, y: campPlaces(level)[L.relic.place].y, hold: 0, best: 0, entered: false } : null,
    bay: { fighters: CAMP.bay.fighters }, launchQ: [], nextLaunch: 0, tgt: '', sel: 'all', fsel: '', repairs: [], // repairs: the fighters landed and being mended, { kind, until, order, stay } (src/camprepair.js)
    waves: L.waves.map(() => ({ started: false, at: 0 })), convoys: L.convoys.map(() => ({ started: false })), delivered: 0, lost: 0, kills: 0, launched: 0, lostShips: 0, lane: {}, cash: Math.max(0, Math.floor(+opts.credits || 0)), sold: 0, oreBest: 0, oreIn: 0,
    orders: { launch: 0, attack: 0, escort: 0, guard: 0, recall: 0, mine: 0, repair: 0, mendship: 0, power: 0, balance: 0, emergency: 0, convoy: 0 }, blinkAt: -1e9, motherSpawn: 0, // (the turrets have no clock of their own here: they fire by the carrier's own turret code)
    result: null, why: '', docked: '' // docked: the id of the outpost the carrier is docked at ('' in flight; src/campoutpost.js)
  };
  C.strength = CAMP.pilotStrength; // the wing's strength in fighters' worth: three ships whatever it is (card space-game-three-pilots); campPilotStrengths shares it out
  if (campHas(C, 'bay2')) C.strength += CAMP.tech.bay2.fighters;
  if (opts.bonus) { C.strength += Math.max(0, opts.bonus.fighters | 0); } // the extras bought at the Earth refit
  C.rank = Math.max(0, Math.min(CAMP.ranks.length - 1, opts.rank | 0)); // the rank of the pilot (src/campranks.js: from the scores of the missions flown): its extras make the three pilots stronger
  { const rk = CAMP.ranks[C.rank]; C.strength += rk.fighters; }
  C.pilotStr = campPilotStrengths(C.strength);
  Object.assign(C, { missiles: CAMP.missile.magazine, magazine: CAMP.missile.magazine, turretMul: 1, rockets: [], rocketId: 0, nextRocket: 0, reloadAt: 0, queued: 0 }); C.orders.missiles = 0; // the launcher: the magazine (a plain number), the missiles in flight, its clocks; reloadAt: when the missile being built is done (0: none), queued: the missiles R has queued that wait for their build to start (src/campmissilebuild.js)
  if (typeof campBeatsNew === 'function') campBeatsNew(C); // the beats of the mission (src/campbeats.js)
  C.route = null; if (typeof campRouteNew === 'function') campRouteNew(C); // a fork in the road (src/camproute.js): C.route, and the lanes' caches in C.caches
  Object.assign(C, { cues: {}, piratesEscaped: 0, neutralsLost: 0, minersLost: 0 }); // (minersLost: the miners among the neutrals lost: what the bonus worded "No miner lost" counts) // the named cues a script has fired (campCue), the pirates that broke off and got away, the neutral ships lost (src/camppirates.js)
  const p = campPlaces(level)[L.start], c = campSpawn(C, 'carrier', p.x + L.startAt[0], p.y + L.startAt[1]);
  C.carrier = c; c.rot = 0;
  C.ore0 = C.ore; // the ore the mission starts with: it does not count toward a goal of ore (campObjectives)
  C.power = campPowerNew(opts.power); C.shield = campShieldMax(C); // the ship's systems: the saved setting (or 2 / 2 / 2), and a full shield for its cap (150 at the default)
  const scanO = (L.objectives || []).find(o => o.type === 'scan') || { points: [] }; C.scanPause = scanO.pause || 0; // a scan stops while the cruiser is hit and goes on this many seconds after (brief 7: 3.1, 2 s); 0 in every other mission
  C.scan = scanO.points.map(q => ({ x: q.at[0], y: q.at[1], r: q.r || 260, secs: q.secs || 5, t: 0, got: false, began: false })); // recon: the points to scan (began: a ship of yours has come into its ring, which is a wave's cue)
  C.turretRng = campRng((opts.seed == null ? 1 : opts.seed) * 4243 + 29); // the turrets' jitter has a stream of its own, so it never changes how a fight flies
  C.turrets = CAMP.carrier.mounts.map((m, i) => ({ x: 0, y: 0, aim: 0, target: '', slot: 0, at: 0, shotAt: -1e9 })); C.turrets.forEach((tu, i) => { tu.at = campTurretAt(C, i, 0); }); campTurretPlace(C); // the turrets: where each is, which way it aims, at whom, when it may fire next and when it last did (the scene draws them)
  C.charge = CAMP.tank.max; C.chargeLow = false; // the turrets' charge (campLaserStep, campLaserSpend), full at the start of a battle
  (L.towers || []).forEach(g => { // rings of towers round a place, facing outward
    const at = campPlaces(level)[g.place];
    for (let i = 0; i < g.n; i++) { const a = (g.phase || 0) + i / g.n * 2 * Math.PI, t = campSpawn(C, 'tower', at.x + Math.cos(a) * g.r, at.y + Math.sin(a) * g.r); t.rot = a; if (g.hp) t.hp = t.maxHp = g.hp; C.towerN = (C.towerN || 0) + 1; }
  });
  const rr = campRng((opts.seed == null ? 1 : opts.seed) * 7919 + 13); // the rocks have a stream of their own, so ore never changes how a fight flies
  C.rocks = []; C.lasers = []; C.laserNow = []; C.laserLog = {}; // C.lasers: the beams firing now, [{ from: the ship's id, to: the rock's or the alien's id, kind: 'rock' | 'alien', since: C.t when this beam began without a break }] (data for the beam hum, src/campaign.js campBeamState of card space-game-campaign-sounds)
  (L.rocks || []).forEach((f, fi) => { for (let i = 0; i < f.n; i++) { const a = rr() * 2 * Math.PI, d = Math.sqrt(rr()) * f.spread; C.rocks.push({ id: 'rock-' + (C.nextId++), x: f.at[0] + Math.cos(a) * d, y: f.at[1] + Math.sin(a) * d, hp: f.hp || CAMP.ore.rockHp, maxHp: f.hp || CAMP.ore.rockHp, r: CAMP.ore.rockR, ore: CAMP.ore.rock, cutAt: -1e9, field: fi }); } }); // asteroids: a laser cuts one, and it breaks into a chunk of ore (a field row may say `hp`: harder rock, so the same wing takes longer to cut it: card space-game-tune-l1-notes)
  (L.guards || []).forEach(g => { const a = campSpawn(C, g.kind, g.at[0], g.at[1]); if (a) { a.hold = true; a.guard = true; a.goal = 'carrier'; a.post = { x: g.at[0], y: g.at[1] }; } }); // guard: a kill objective 'guards' counts them; a guard's post: where it goes back to when it loses you
  if (typeof m2storyApply === 'function') m2storyApply(C); // the new story's Mission 2 (src/m2story.js, play lane only, behind CAMP.flags.m2story): its story state and the copy of the row it starts her road in
  if (typeof m1storyApply === 'function') m1storyApply(C); // the new story's overlay (src/m1story.js, play lane only, behind CAMP.flags.m1story): Mission 1.1's patrol becomes two bodyguards
  if (typeof m3storyApply === 'function') m3storyApply(C); // the new story's Mission 3 (src/m3story.js, play lane only, behind CAMP.flags.m3story or ?mission3=1)
  if (typeof m4storyApply === 'function') m4storyApply(C); // and its Mission 4 (src/m4story.js, play lane only, behind CAMP.flags.m4story or ?mission4=1)
  if (typeof m5storyApply === 'function') m5storyApply(C); // and its Mission 5 (src/m5story.js, play lane only, behind CAMP.flags.m5story or ?mission5=1)
  if (typeof campTrafficNew === 'function') campTrafficNew(C); // the neutral ships of the level: patrols and other miners (src/camppirates.js)
  if (typeof campTorpedoNew === 'function') campTorpedoNew(C); // the torpedoes in flight and their counts (src/camptorpedo.js)
  if (typeof campGateNew === 'function') campGateNew(C); // the ancient gates and their quiet rings (src/campgate.js), behind CAMP.flags.gates
  campAnomNew(C, opts.found); // the cloaked caches of the level (src/campanomaly.js); what was looted in earlier flights stays looted, and its weapons are yours
  campStartOut(C); // the three pilots are out beside the cruiser from the first second (card space-game-keys-orders)
  campSupplyNew(C); // the supply ship's state (src/campsupply.js): nothing is called yet
  if (typeof campOneFightBig === 'function') campOneFightBig(C); if (typeof campOneFightBigCar === 'function') campOneFightBigCar(C); // (the one-fight test's bigger raiders, src/camponefight.js: a battle that is not the test puts the enemies' size back before any ship is made; nothing to do when the test never ran)
  if (level === 'lab' && typeof campLabNew === 'function') { campLabNew(C); if (typeof campOneFightNew === 'function') campOneFightNew(C); /* the one-fight feel test, only when the address asks (src/camponefight.js) */ } // the Flight Lab (src/camplab.js): no goal, no score, nothing ends it
  else if (typeof campOneFightNew === 'function' && CAMP.flags.fightfeel !== undefined) campOneFightNew(C); // the test page's rules in every mission (CAMP.flags.fightfeel): makes C.onefight, and the bigger raiders and cruiser, only with the switch on
  if (typeof CAMPSCHOOL === 'object' && level === CAMPSCHOOL.level && typeof campSchoolNew === 'function') campSchoolNew(C); // Flight School's First Flight (src/campschool.js): a lab battle with the six steps on top
  return C;
}

// one ship into the game. kind: carrier, fighter, freighter, mother, or a PIRATES key (raider, drone, gunship)
// a kind of ship a switch has taken out of the game (CAMP.flags): campSpawn makes none, and every caller already asks whether it got one
const campKindOff = kind => ((kind === 'tboat' || kind === 'lancer' || !!(CAMP.torpedo.boats && CAMP.torpedo.boats[kind])) && !campFlag('tboats')) || (!!(CAMP.rival.kinds && CAMP.rival.kinds[kind]) && !campFlag('rival'));
function campSpawn(C, kind, x, y) {
  if (campKindOff(kind)) return null;
  const u = { id: kind + '-' + (C.nextId++), kind, x, y, vx: 0, vy: 0, rot: 0, move: null, moveUntil: 0, ran: false, side: C.rng() < 0.5 ? -1 : 1, nextShot: 0, order: null, goal: '', distractedUntil: 0 };
  if (kind === 'carrier') {
    const k = CAMP.carrier; Object.assign(u, { team: 'earth', hp: k.hull * (campHas(C, 'plating') ? CAMP.tech.plating.hull : 1), r: CAMP.size.carrier.hit, vmax: k.speed, accel: k.accel, turn: k.turn });
  } else if (kind === 'fighter') {
    const k = CAMP.fighter;
    Object.assign(u, { team: 'earth', hp: k.hp, r: CAMP.size.fighter.hit, vmax: k.speed, accel: k.accel, turn: k.turn,
      def: { key: 'raider', hold: k.hold, speed: k.accel, max: k.speed, hp: k.hp } }); // the shape pirateSteer reads
  } else if (kind === 'tender') { // the supply ship (src/campsupply.js, behind CAMP.flags.supply): still, heavy; the shield is set when it arrives
    Object.assign(u, { team: 'earth', hp: CAMP.supply.hull, r: CAMP.supply.r, vmax: 0, accel: 0, turn: 0, fixed: true, shield: CAMP.supply.shield });
  } else if (kind === 'guard') { // one of its guards: a small ship of the Earth side that is not the wing (it flies like a pilot's fighter)
    Object.assign(u, { team: 'earth', hp: CAMP.supply.guardHull, r: CAMP.size.fighter.hit, vmax: CAMP.fighter.speed, accel: CAMP.fighter.accel, turn: CAMP.fighter.turn });
  } else if (kind === 'freighter') {
    Object.assign(u, { team: 'earth', hp: CAMP.convoy.hp, r: CAMP.size.freighter ? CAMP.size.freighter.hit : 8.4, vmax: CAMP.convoy.speed, accel: 400, turn: 2 });
  } else if (kind === 'mother') {
    const k = CAMP.mother; Object.assign(u, { team: 'alien', hp: k.hp * C.hpS, r: k.radius, vmax: k.speed, accel: 200, turn: 0.5 });
  } else if (kind === 'tower') {
    const k = CAMP.tower; Object.assign(u, { team: 'alien', hp: k.hp * C.hpS, r: k.radius, vmax: 0, accel: 0, turn: k.turn, fixed: true });
  } else if (CAMP.rival.kinds[kind]) { campRivalMake(C, u, kind); // a rival ship (src/camprival.js): a pirate the cruiser's size, with a shield
  } else if (CAMP.pirate.kinds[kind]) { // a pirate: it flies and shoots like its base kind of PIRATES, with its own hull and damage; the hostile side, faction 'pirate'
    const k = CAMP.pirate.kinds[kind], d = Object.assign({}, PIRATES[k.base], { hp: k.hp, dmg: k.dmg, radar: k.color });
    Object.assign(u, { team: 'alien', faction: 'pirate', def: d, hp: k.hp * C.hpS, r: CAMP.size[kind].hit, vmax: d.max, accel: d.speed, turn: d.turn * 60 });
  } else if (CAMP.torpedo.boats[kind]) { // a torpedo boat: slow, no gun, a tube (src/camptorpedo.js); the hostile side, the pirates' or the aliens'
    const k = CAMP.torpedo.boats[kind];
    Object.assign(u, { team: 'alien', faction: k.faction, boat: true, def: { key: kind, speed: k.accel, max: k.speed, hp: k.hp }, hp: k.hp * C.hpS, r: CAMP.size[kind].hit, vmax: k.speed, accel: k.accel, turn: k.turn, tubes: k.tube.n, tubeAt: 0, arming: 0, tgt: '' });
  } else if (CAMP.traffic.kinds[kind]) { // a neutral ship: a patrol or a miner
    const k = CAMP.traffic.kinds[kind];
    Object.assign(u, { team: 'neutral', faction: 'neutral', hp: k.hp, r: CAMP.size[kind].hit, vmax: k.speed, accel: k.accel, turn: k.turn });
    Object.assign(u, { post: { x, y }, range: k.r, slot: 0, cname: k.name }); if (kind === 'miner') Object.assign(u, { home: { x, y, r: 0 }, field: null, phase: 'out', until: 0, beam: '', rockId: '' }); // a neutral made by hand stays where it was made (src/camppirates.js campTrafficNew gives a row's own post and home)
  } else if (PIRATES[kind]) {
    const d = PIRATES[kind];
    Object.assign(u, { team: 'alien', def: d, hp: d.hp * C.hpS, r: CAMP.pirateHit[kind] || d.body[0], vmax: d.max, accel: d.speed, turn: d.turn * 60 }); // (the Campaign's hit circle is its own table, CAMP.pirateHit: the PIRATES body is the Long Haul's, which keeps its size) the table's turn is a Phaser step per frame at 60 a second
  } else return null;
  if (u.team === 'alien' && CAMP.alien.foeKinds.indexOf(kind) >= 0) { u.hp *= typeof campFoeToughness === 'function' ? campFoeToughness(kind) : CAMP.alien.toughness; u.turn *= CAMP.alien.agility; u.agile = CAMP.alien.agility; } // the hostile fighters: harder to kill, quicker to turn and slide (card space-game-enemies-tougher-nimbler; before the base below, so the pace scales the new turn)
  if (campSmall(kind)) { u.base = { vmax: u.vmax, accel: u.accel, turn: u.turn, def: u.def }; campPaceShip(C, u); } // the small ships fly at the battle's pace
  u.faction = u.faction || (u.team === 'alien' ? 'alien' : u.team); // who it belongs to: 'earth', 'alien', 'pirate' or 'neutral'
  if (u.faction === 'alien') C.alienSeen = true; // the first alien of the battle: from here the ship computer's summary counts them (before it, on the rim, it does not name them: card space-game-night-hunt-l1-rim)
  u.maxHp = u.hp; u.nextShot = C.t + 600 + C.rng() * 900;
  if (kind === 'fighter' && u.team === 'earth' && typeof campSquadNext === 'function') { u.squad = campSquadNext(C); campPilotSet(C, u); } // the wing's fighter joins a squad (src/campwing.js) and is its pilot: its name, its hull and its gun (card space-game-three-pilots)
  if (u.team === 'alien' && C.gates && C.gates.length) { const q = campGateKeepOut(C, u.x, u.y); u.x = q.x; u.y = q.y; } // nothing hostile appears inside a gate's ring: no ambush at the arrival (src/campgate.js)
  C.ships.push(u); C.by[u.id] = u;
  return u;
}
// the money of the dock: the cash (what ore sold at a market came to) and the ore in the store; a price is paid from the cash first, then the ore
// ORE AND CREDITS (card space-game-credits-apart-from-ore; Troy, 22 Nov 2026). ORE is what the cruiser carries: C.ore in a battle, P.ore in the save, CAMP.ore.cap at the most, spent anywhere (a repair in flight spends
// ore only: src/campmend.js). CREDITS are what an outpost pays for ore (campSell): C.cash in a battle, P.credits in the save, no cap, spent only at a station (docked, the ready room's refit, the Earth refit), where they
// are spent FIRST. It was one number: a sale's cash was saved as ore and cut to the store at the next load (sold 464 ore for 1,392, began the next mission with 500).
//   campFunds(C), campPay(C, cost)      a battle, at a station: the cash and the ore together; the cash first
//   campCarryOut(P, C)                  what goes on from a mission into the save: the ore left in the store and all the credits
//   campWealth(P), campSpend(P, cost)   the save, at a station (the ready room, the Earth refit): credits and ore together; credits first; false and nothing taken when both are short
//   campRefund(P, n)                    money given back at a station: ore while the store has room (ore is what a repair in flight can spend), the rest credits; nothing is cut
const campCarriedOre = (P, level, mission) => { const o = Math.max(0, Math.floor((P && P.ore) || 0)); return +level === 1 && (mission | 0) === 0 && CAMP.ore.startFloor === true ? Math.max(o, Math.min(CAMP.ore.cap, CAMP.ore.start)) : o; }; // the ore a battle starts with when the pilot's own is carried in (src/campaignscene.js): his save's, and in the campaign's first mission (1.1, a replay of it too) never under the start ore (CAMP.ore.startFloor)
function campCarryOut(P, C) { P.ore = Math.max(0, Math.min(CAMP.ore.cap, Math.floor(C.ore))); P.credits = Math.max(0, Math.floor(C.cash || 0)); return P; }
const campWealth = P => Math.max(0, Math.floor(P.credits || 0)) + Math.max(0, P.ore | 0);
function campSpend(P, cost) { if (!(cost >= 0) || campWealth(P) < cost) return false; const c = Math.min(Math.max(0, Math.floor(P.credits || 0)), cost); P.credits = Math.max(0, Math.floor(P.credits || 0)) - c; P.ore = (P.ore | 0) - (cost - c); return true; }
function campRefund(P, n) { if (!(n > 0)) return P; n = Math.floor(n); const o = Math.min(n, Math.max(0, CAMP.ore.cap - (P.ore | 0))); P.ore = (P.ore | 0) + o; P.credits = Math.max(0, Math.floor(P.credits || 0)) + (n - o); return P; }
const campFunds = C => Math.floor(C.cash || 0) + Math.floor(C.ore);
function campPay(C, cost) { const c = Math.min(C.cash || 0, cost); C.cash = (C.cash || 0) - c; C.ore -= cost - c; }
const campAlive = C => C.ships.filter(u => u.hp > 0);
const campAliens = C => C.ships.filter(u => u.team === 'alien' && u.hp > 0);
// the aliens the cruiser's turrets and the AI pilots pick as a foe: every one but THE GUARD THAT RUNS while it runs (u.runner, campRunner; card space-game-b12-c6-22-runner-stake, BRIEF 12 chunk 6; Troy, 27 Nov 2026: yes). It is the flown fighter's to stop:
// the turrets let it go and no pilot chases it (campHurt takes no hit on it from any ship but the one the player flies, so a stray shot does nothing either). campAliens stays every alien: the win, the sight and the flown fighter's aim count it.
const campFoes = C => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.runner && !u.sfQuiet);   // (sfQuiet: a ship the story has taken out of the fight until its line, src/storyfix.js fix 10, play lane only)
const campWing = (C, kind) => C.ships.filter(u => u.team === 'earth' && u.hp > 0 && (kind ? u.kind === kind : u.kind === 'fighter'));
const campConvoys = C => C.ships.filter(u => u.kind === 'freighter' && u.hp > 0);
function campNearest(list, p, max) { let best = null, bd = max == null ? Infinity : max; list.forEach(u => { const d = campDist(u, p); if (d < bd) { bd = d; best = u; } }); return best; }

// ---------- damage and deaths ----------
// the angle a hit came from, for the shield's arc (the new world look, src/campshieldhit.js): the bearing from the ship hit to the shooter, in radians as the sim has them (0 east, y down); undefined when the shooter is not known. A caller that knows better (a shot's own direction) gives it as `ang`. Nothing in the sim reads it
function campHitAngle(C, u, byId) { const s = byId && C.by ? C.by[byId] : null; return s && s !== u ? Math.atan2(s.y - u.y, s.x - u.x) : undefined; }
function campHurt(C, u, dmg, byId, ang) {
  if (u.hp <= 0 || C.result) return;
  if (u.kind === 'tender') return campTenderHurt(C, u, dmg); // it never dies (src/campsupply.js)
  if (u.cord === 'tuck' && typeof campConvoyCover === 'function') { const c = campConvoyCover(C, u); if (c) u = c; } // a ship tucked in under the cruiser's shield: the hit is the cruiser's (src/campconvoy.js)
  if (u.kind === 'carrier') {
    if (typeof campFleetQHurt === 'function') dmg = campFleetQHurt(C, dmg); // fleet orders (lab): the cruiser takes a fraction of every hit
    if (campHas(C, 'shield')) dmg *= CAMP.tech.shield.taken; if (C.god) dmg = 0;
    if (C.shield > 0 && dmg > 0) { const take = Math.min(C.shield, dmg); C.shield -= take; dmg -= take; C.shieldHitAt = C.t; C.events.push({ type: 'shieldhit', x: u.x, y: u.y, a: ang !== undefined ? ang : campHitAngle(C, u, byId) }); } // the shield first
  }
  if (u.sfBoat && typeof storyfixBoatHit === 'function') dmg = storyfixBoatHit(C, u, dmg, byId); // a boat the story has marked (src/storyfix.js fix 4, play lane only): a hit counts only from the pilot sent for it or from the fighter the player flies
  if (u.runner && !(C.cockpit && byId && byId === C.cockpit.id)) dmg = 0; // the guard that runs (campRunner) takes a hit only from the fighter the player flies: the cruiser's turrets and the pilots' guns glance off it (card space-game-b12-c6-22-runner-stake)
  if (u.faction === 'pirate' && typeof campHardHurt === 'function') dmg = campHardHurt(C, u, dmg, byId); // WINNING TAKES THE PLAYER (src/camphardfight.js, CAMP.flags.hardfight): a pirate fighter takes more killing, and more still from the cruiser and the wing
  if (u.rival) dmg = campRivalHurt(C, u, dmg); // a rival's shield takes the hit first, as the carrier's does; with it down every hit goes through, and harder (src/camprival.js)
  if (C.onefight && typeof campOneFightHitMe === 'function') dmg = campOneFightHitMe(C, u, dmg, byId); // the one-fight feel test: a hostile shot on the fighter he flies hurts (src/camponefight.js)
  if (C.onefight && C.onefight.sp && typeof campSparksHitMe === 'function') dmg = campSparksHitMe(C, u, dmg); // SPARKS (src/campsparks.js, CAMP.flags.sparks): the overcharge over his shield takes the shot first
  if (typeof campFShieldHurt === 'function') dmg = campFShieldHurt(C, u, dmg); // the wing's fighters in the lab: a small shield takes it first (src/campfshield.js)
  if (C.onefight && typeof campOneFightHurt === 'function') dmg = campOneFightHurt(C, u, dmg, byId); // the one-fight feel test (src/camponefight.js): the wingmen leave his kill, his hit shoves the raider
  u.hp -= dmg; u.hurtAt = C.t; if (u.deathless && u.hp < 1) u.hp = 1; // a ship the story is not ready to lose (a bodyguard, src/m1story.js): it takes the hits, shows them, and stays at the last hit point
  const sh = byId && C.by ? C.by[byId] : null; // who fired, if the sim knows (the picture only: the hit's sparks are the firing side's colour, src/campmoments.js; nothing here reads it back)
  C.events.push({ type: 'hit', x: u.x, y: u.y, id: u.id, hull: dmg > 0, by: byId, side: sh ? (sh.team === 'earth' ? 'own' : 'foe') : (u.team === 'alien' ? 'own' : 'foe'), a: ang !== undefined ? ang : campHitAngle(C, u, byId) }); // hull: it got through to the hull (the carrier's shield takes the first of it); by: the shooter's id; side: 'own' or 'foe', the side that fired; a: the way the shot came from
  if (u.team === 'alien' && byId) { u.hitBy = byId; u.distractedUntil = C.t + CAMP.alien.distract; }
  if (u.team === 'alien' && u.wave != null && C.cockpit && C.cockpit.id === byId && C.waves && C.waves[u.wave]) C.waves[u.wave].flownHit = true; // the fighter the player flies hit one of this wave's ships: a row with `stayUntilHit` lets its pirates run now (src/camppirates.js campPirateStays)
  if (u.hp <= 0) { u.killer = byId; campKill(C, u); }
}
function campKill(C, u) {
  if (u.cockpit && typeof campCockpitEject === 'function' && campCockpitEject(C, u)) return; // the fighter he flies: a pod, no pilot lost (src/campcockpit.js)
  u.hp = 0;
  C.events.push({ type: 'boom', x: u.x, y: u.y, big: u.kind === 'carrier' || u.kind === 'mother', id: u.id, kind: u.kind, team: u.team, fac: u.faction, by: u.killer }); // team, fac, by: who died and who fired the last shot, for the kill's colour and the pilot's ring (the picture only, src/campmoments.js)
  if (u.team === 'alien') {
    if (C.onefight && typeof campSparksKill === 'function') campSparksKill(C, u); // SPARKS (src/campsparks.js, CAMP.flags.sparks): the kill leaves sparks; nothing with the switch off
    C.kills++;
    if (C.cockpit && u.killer && u.killer === C.cockpit.id) C.ownKills = (C.ownKills | 0) + 1; // a kill the player made himself, with the shot of the fighter he flies (card space-game-b10-c14-won-kills: the won card says how many)
    if (u.rival) campRivalDied(C, u);
    const ore = CAMP.ore.wreck[u.kind] || (CAMP.pirate.kinds[u.kind] || {}).ore || (CAMP.torpedo.boats[u.kind] || {}).ore || (CAMP.rival.kinds[u.kind] || {}).ore; if (ore) C.pickups.push({ id: 'wreck-' + (C.nextId++), kind: 'wreck', x: u.x, y: u.y, ore, born: C.t });
    if (u.kind === 'mother') campWin(C, 'mother');
    else if (u.kind === 'tower' && (C.L.win === 'towers' || C.L.objectives) && !C.ships.some(s => s.kind === 'tower' && s.hp > 0)) campWin(C, 'towers'); // the last tower of the level
  }
  else if (u.kind === 'carrier') campEnd(C, 'lost', 'carrier');
  else if (u.kind === 'freighter') { C.lost++; campSay(C, u.named ? 'camp.say.shiplost' : 'camp.say.convoylost', { name: campConvoyName(u) }); }
  else if (u.team === 'neutral') campNeutralLost(C, u); // a patrol or a miner: not one of your ships (src/camppirates.js)
  else if (u.kind !== 'guard') { C.lostShips++; } // (a guard of the supply ship is not one of your wing)
}
// the win rules call this: a mission with objectives is won when ALL of them are met (campObjectives); the old rows with none are won at once by the rule that fired
function campWin(C, why) { if (C.L.objectives) { C.flags[why] = true; return; } campEnd(C, 'won', why); }
function campEnd(C, result, why) { if (C.result || C.lab) return; C.result = result; C.why = why; if (typeof campCockpitGive === 'function') campCockpitGive(C, 'result'); if (result === 'won') C.score = campScore(C); C.events.push({ type: 'end', result, why, score: C.score || null }); }
const campConvoyName = u => u.cname || (CAMP.places[String(u.id).split('-')[1]] || {}).name || 'a';
// a defended place (a mission of kind defend): an Earth-like thing with a shield the aliens go for; the mission is won by holding it for hold seconds
function campDefend(level, d) { const p = campPlaces(level)[d.place]; return { x: p.x, y: p.y, r: d.r || p.r || 120, shield: d.shield, max: d.shield, name: d.name || p.name, loseWhy: 'base' }; }

// ---------- the five orders ----------
// the thing an order names: a convoy ('mars', 'the convoy'), a place ('earth', 'luna'), the carrier ('me', 'the carrier'), the mothership. null when nothing fits
function campFind(C, text) {
  const q = String(text == null ? '' : text).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|a|an|to|at|for|by|with|around|near|beside|of|our|my)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return null;
  if (/\b(mothership|mother|boss|flagship|big one)\b/.test(q)) return { kind: 'mother' };
  if (/\b(carrier|cruiser|me|us|ship|home)\b/.test(q) && !/\bconvoy\b/.test(q)) return { kind: 'carrier' };
  const cv = campConvoys(C);
  for (const u of cv) { const n = String(u.id).split('-')[1]; if (q.indexOf(n) >= 0 || q.indexOf(campConvoyName(u).toLowerCase()) >= 0) return { kind: 'convoy', id: u.id }; }
  if (/\b(convoy|convoys|freighter|freighters|cargo|supplies|hauler|haulers)\b/.test(q)) { const n = campNearest(cv, C.carrier); return n ? { kind: 'convoy', id: n.id } : null; }
  const pl = campPlaces(C.level);
  for (const id of Object.keys(pl)) if (!pl[id].hidden && (q.indexOf(id) >= 0 || q.indexOf(pl[id].name.toLowerCase()) >= 0)) return { kind: 'place', id };
  if (/\bmoon\b/.test(q)) return { kind: 'place', id: 'luna' };
  return null;
}
const campTarget = (C, t) => !t ? null : t.kind === 'mother' ? C.ships.find(u => u.kind === 'mother' && u.hp > 0) || null : t.kind === 'carrier' ? C.carrier : t.kind === 'convoy' ? C.by[t.id] : t.kind === 'place' ? campPlaces(C.level)[t.id] : null;
const campNo = (code, vars) => ({ ok: false, code, say: uiText('camp.no.' + code, vars) });
const campYes = (code, vars) => ({ ok: true, code, say: uiText('camp.say.' + code, vars) });

// campOrder is the one door every order goes through (the keys, the strip, the voice); how says which ('key', 'strip', 'voice', 'click'): the play log reads it
// from outside (src/playlog.js wraps this function by name), so nothing here uses it. campCheck answers an order with the same words and does nothing: the
// ship computer checks an order before it announces it, then runs it with campOrder.
function campOrder(C, name, arg, how) { return campDo(C, name, arg, false, how); }
function campCheck(C, name, arg) { return campDo(C, name, arg, true); }
function campDo(C, name, arg, dry, how) {
  if (!C || C.result) return campNo('over');
  if (typeof campFleetQBlocks === 'function' && campFleetQBlocks(C, name)) return campNo('what'); // fleet orders (lab): Repair, Emergency shields and Dock are gone; Dock is order 4 of Q
  if (name === 'emergency') return campEmergency(C, dry); // the shield filled at once for ore (src/campmend.js; card space-game-keys2-cruiser: it was a power setting that lasted ten seconds)
  if (name === 'power' || name === 'balance') return campPowerDo(C, name, arg, dry); // the ship's systems (below)
  if (arg === CAMP_TGT && (name === 'attack' || name === 'missiles')) return name === 'attack' ? campTgtAttack(C, how, dry) : campTgtMissile(C, dry); // the target A D S picked (src/camptarget.js): key 2 and Enter
  const t = campFind(C, arg), out = campWing(C);
  if (name === 'lane') return campRouteDo(C, arg, dry); // the pick at a fork in the road (src/camproute.js)
  if (name === 'convoy') return campConvoyOrder(C, arg, dry); // Tuck in, Hold here, Run for it, Carry on: the escorted ships (src/campconvoy.js)
  if (name === 'launch') {
    const n = C.bay.fighters - C.launchQ.length;
    if (n <= 0) return campNo(C.launchQ.length ? 'launching' : out.length ? 'baydry' : 'bay');
    if (dry) return campYes('launch');
    for (let i = 0; i < C.bay.fighters; i++) C.launchQ.push('fighter');
    C.bay.fighters = 0; C.orders.launch++; C.lastOrder = { group: 'all', verb: 'launch' }; (C.repairs || []).forEach(r => { r.stay = false; }); // a fighter still being mended goes out too when it is whole
    return campYes('launch');
  }
  // Attack, Escort, Guard and Recall are the wing orders of src/campwing.js (campWingOrder) with no group and no target named: today's groups and today's answers
  if (name === 'attack') {
    if (!campWingReach(C, 'fighters')) return campNo(C.launchQ.length ? 'launching' : 'nofighters'); // the pilots in the bay take the order by launching (card space-game-keys-orders)
    if (t && t.kind === 'mother' && !campTarget(C, t)) return campNo('nomother');
    return campWingOrder(C, null, 'attack', t && t.kind === 'mother' ? 'mother' : null, how, dry);
  }
  if (name === 'escort') {
    if (!campWingReach(C, 'fighters')) return campNo(C.launchQ.length ? 'launching' : 'nofighters');
    if (!C.L.convoys.length) return campWingOrder(C, null, 'escort', null, how, dry); // no convoys in this level: Escort keeps the fighters close to the carrier
    const cv = t && t.kind === 'convoy' ? C.by[t.id] : t ? null : campNearest(campConvoys(C), C.carrier);
    if (!cv || cv.hp <= 0) return campNo('noconvoy');
    return campWingOrder(C, null, 'escort', cv.id, how, dry);
  }
  if (name === 'guard') return campWingOrder(C, null, 'guard', t && t.kind === 'place' ? 'place:' + t.id : t && t.kind === 'convoy' ? t.id : null, how, dry);
  if (name === 'recall') return campWingOrder(C, null, 'recall', null, how, dry);
  if (name === 'wing') return campWingText(C, arg, dry); // a group, a verb and a target in words: "fighters at the mothership", "all guard Ceres"
  if (name === 'reload') return campReloadDo(C, dry); // R: queue one missile to build, for ore (src/campmissilebuild.js)
  if (name === 'missiles') { // the launcher: the mothership if you name it (or if it is in reach), else the nearest big ship in reach
    if (C.missiles <= 0) return campNo('nomissiles');
    if (C.t < C.nextRocket) return campNo('missilewait');
    const named = t && t.kind === 'mother', mother = named && campTarget(C, t);
    if (named && !mother) return campNo('nomother');
    if (named && campDist(mother, campEye(C)) > CAMP.missile.lock) return campNo('range');
    const tg = named ? mother : campMissileTarget(C); if (!tg) return campNo('nobig');
    if (dry) return campYes(tg.kind === 'mother' ? 'missilesmother' : 'missiles');
    campFire(C, tg); C.orders.missiles++; return campYes(tg.kind === 'mother' ? 'missilesmother' : 'missiles');
  }
  if (name === 'mine') {
    const ms = campMiners(C); if (!ms.length && campWingDocked(C, 'fighters').length) return campWingOrder(C, null, 'mine', null, how, dry); // the pilots in the bay go out to mine
    if (!ms.length) return campNo(C.launchQ.length ? 'launching' : 'nowing');
    if (!C.pickups.length && !C.rocks.some(r => r.hp > 0)) return campNo('noore');
    if (dry) return campYes('mine');
    ms.forEach(u => { u.order = { type: 'mine' }; u.move = null; });
    C.orders.mine++; C.lastOrder = { group: 'all', verb: 'mine' }; return campYes('mine');
  }
  if (name === 'recharge') return campNo('shieldauto'); // the old pay-ore recharge (card space-game-shield-auto): the shield mends by itself now, and "recharge shields" says so
  if (name === 'build') return campNo('nobuild'); // nothing builds ships any more (card space-game-repair-with-ore): the strip and the voice still understand the word, and say what to do instead
  if (name === 'dock') return campDock(C, arg, dry); // src/campoutpost.js
  if (name === 'supply' && campFlag('supply')) return campSupplyCall(C, dry); // src/campsupply.js, behind CAMP.flags.supply (off: an order it does not know)
  if (name === 'repair') return campMend(C, arg, dry); // the hull, anywhere (src/campmend.js)
  if (name === 'mendship') return campMendWard(C, arg, dry); // a ship you protect, when it is near
  return campNo('what');
}
// the ships that mine: the whole wing that is out. In the belt the fighters are the cruiser's mining drones; an attack order (key 2) turns them back to the fight
function campMiners(C) { return campWing(C, 'fighter'); }
// plain words as an order: { act: 'fleet_launch' | 'fleet_attack' | 'fleet_escort' | 'fleet_guard' | 'fleet_recall', arg } or null (the model reads it instead)
function campIntent(text) {
  const SC_FILLER = /^(?:(?:please|hey|ok|okay|computer|athena|can you|could you|would you|will you|i want to|i wanna|i need to|lets|let's|go ahead and|all|everyone)\s+)+/;
  let q = String(text == null ? '' : text).toLowerCase().replace(/[^a-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim().replace(SC_FILLER, '').replace(/\s+(please|now|right now|already)$/, '').trim();
  if (!q) return null;
  { // the convoy orders (card space-game-convoy-orders): "tuck in", "run for it", "carry on", and with a convoy word ("haulers hold", "hold the transport") hold: the plain "hold here" is not a convoy order. The words go to campConvoyOrder whole: it finds the verb and a ship's name
    const cw = /\b(?:convoys?|transport|haulers?|freighters?|cargo|miners?)\b/.test(q), wing = /\b(?:escort|attack|guard|mine|build|launch|recall|dock)\b/.test(q);
    if (/^(?:tuck|close up|snug up|take cover|get under (?:the |our )?(?:shield|cover))/.test(q) || (cw && !wing && /\btuck\b/.test(q))) return { act: 'fleet_convoy', arg: q };
    if (/^(?:run for it|make a run(?: for it)?)$/.test(q) || (cw && !wing && /\b(?:run for it|make a run|run|flee|full speed)\b/.test(q))) return { act: 'fleet_convoy', arg: q.indexOf('run') >= 0 || q.indexOf('flee') >= 0 || q.indexOf('full speed') >= 0 ? q : 'run for it' };
    if (/^(?:carry on|as you were|resume course|release the (?:convoy|haulers|transport))$/.test(q) || (cw && !wing && /\b(?:carry on|as you were|resume|release)\b/.test(q))) return { act: 'fleet_convoy', arg: q.indexOf('carry on') >= 0 ? q : 'carry on' };
    if (cw && !wing && (/^(?:convoys?|haulers?|transport|freighters?|miners?)\s+(?:hold|stop|halt|stay put|wait)\b/.test(q) || /^(?:hold|stop|halt)\s+(?:the |our )?(?:convoys?|haulers?|transport|freighters?|miners?)\b/.test(q))) return { act: 'fleet_convoy', arg: q };
  }
  { // a group named first, in words the old forms below would lose the group of: "all attack the mothership", "red squad guard the anomaly", "fighters hold at Ceres", "cancel the fighters" (src/campwing.js)
    const wp = typeof campWingParse === 'function' ? campWingParse(String(text).toLowerCase().replace(/^(?:(?:please|hey|ok|okay|computer|athena|can you|could you|would you|will you|go ahead and)\s+)+/, '')) : null;
    const same = wp && ((wp.group === 'fighters' && wp.verb === 'attack') || (wp.group === 'all' && (wp.verb === 'guard' || !wp.verb))); // the old forms mean the same: their own words and answers
    if (wp && (wp.verb || wp.target) && !same && !/^(?:launch|return|come|go|land|dock|retreat|fall|pull|stay|form|get them)\b/.test(wp.target) && !(wp.verb === '' && /^(?:cancel)$/.test(wp.target))) return { act: 'fleet_wing', arg: wp.verb === 'cancel' ? 'cancel ' + wp.group : (wp.group + ' ' + wp.verb + ' ' + wp.target).replace(/\s+/g, ' ').trim() };
  }
  q = q.replace(/^(?:the |our )?(?:fighters?|wing|squadron|ships)\s+(?=(?:attack|engage|guard|defend|protect|launch|recall|return|escort)\b)/, '');
  let m;
  if ((m = /^(?:(?:take|use|pick|choose|go|fly|run|send (?:her|it|them|the transport|the convoy|the haulers))\s+(?:by |along |down |via |on |through |over )?)?(?:the |our )?([a-z]+(?: [a-z]+)?)\s+(?:lane|route)$/.exec(q))) return { act: 'fleet_lane', arg: m[1] }; // "take the long lane", "go by the short lane", "long lane": the pick at a fork in the road (card space-game-scout-route)
  if (/^(?:reload|rearm|restock|rebuild|build|make)(?: (?:the|our|all|some|more|new))*(?: (?:missiles?|rockets?|rack|magazine|launcher|tubes?))?$/.test(q) && !/^(?:build|make|rebuild)$/.test(q)) return { act: 'fleet_reload', arg: '' }; // "reload", "reload missiles", "build more missiles": the rack is built up for ore (before the missiles line below: "reload missiles" fired one)
  if (/\b(?:missiles?|rockets?|torpedoe?s?)\b/.test(q)) return { act: 'fleet_missiles', arg: q.replace(/\b(?:fire|launch|shoot|send|loose|use|the|our|all|some|a|one|missiles?|rockets?|torpedoe?s?|with|at|on|to)\b/g, ' ').replace(/\s+/g, ' ').trim() }; // "fire missiles", "missiles at the mothership": before "launch", which is the bay
  if (/^(?:launch|scramble|deploy|open the bay|open the bay doors|bay doors|send out the (?:wing|fighters|ships|fleet)|launch the (?:wing|fighters|ships|fleet)|get them out)(?: now)?$/.test(q) || /^launch\b/.test(q)) return { act: 'fleet_launch', arg: '' };
  if (campFlag('supply') && (/^(?:call|request|summon|call in|order|get)\s+(?:in\s+)?(?:a |the |our |us a |me a )?(?:supply|tender)(?: ship)?$/.test(q) || /^(?:supply|tender)(?: ship)?$/.test(q))) return { act: 'fleet_supply', arg: '' }; // "call supply", "request supply ship": the supply ship (src/campsupply.js)
  if ((m = /^(?:dock|land|put in|moor|berth)\s+(?:at|in|on|with|to)\s+(.+)$/.exec(q)) && !/^(?:the )?(?:carrier|cruiser|ship|base|bay)$/.test(m[1])) return { act: 'fleet_dock', arg: m[1].replace(/^(?:the |an? )/, '').replace(/^(?:outpost|station)$/, '') }; // "dock at Luna", "land at the lunar base", "dock at an outpost": the CARRIER docks at an outpost (card space-game-campaign-outposts); a bare "dock" or "land" is the wing's, below
  if ((m = /^retreat to (?!the (?:carrier|cruiser|ship)\b|base\b)(.+)$/.exec(q))) return { act: 'fleet_fly', arg: m[1] }; // "retreat to Luna": the carrier flies there by itself (the HUD's retreat line says the words); a bare "retreat" is the wing's
  if ((m = /^(?:recall|come home|come back|return(?: home| to the carrier| to base)?|land|dock|rtb|fall back|retreat|pull back|bring them (?:home|back))\b\s*(.*)$/.exec(q))) return { act: 'fleet_recall', arg: '' };
  // "power to shields" and "balance the power": typed words for a pip, only while the pips are on (CAMP.power.on; off in the game since card space-game-power-removed: they parse to nothing, so they are not an order the strip or the voice gives)
  if (CAMP.power.on && (m = /^(?:(?:more|extra|give) )?(?:power|energy)\s+(?:to|into|for|on)\s+(?:the |our )?([a-z]+)(?:\s+(?:from|out of|off)\s+(?:the |our )?([a-z]+))?$/.exec(q)) && campPowerSys(m[1]) >= 0) return { act: 'fleet_power', arg: CAMP_POWER_NAMES[campPowerSys(m[1])] + (m[2] && campPowerSys(m[2]) >= 0 ? ':' + CAMP_POWER_NAMES[campPowerSys(m[2])] : '') }; // "power to shields": a pip to it, from the system with the most or the one named
  if (CAMP.power.on && (/^(?:balance|reset|even out|equali[sz]e|level)\s+(?:the |our )?(?:power|systems|energy)$/.test(q) || /^(?:power|energy) balance$/.test(q))) return { act: 'fleet_balance', arg: '' };
  if (/^emergency\s+(?:shields?|power)$/.test(q) || /^(?:all )?power to shields? now$/.test(q)) return { act: 'fleet_emergency', arg: '' };
  if (/^(?:recharge|refill|restore|top up|repair|charge|power up)\b.*\bshields?\b/.test(q) || /^shields?\s+(?:up|back up|on)$/.test(q) || /^(?:recharge|refill)\b/.test(q)) return { act: 'fleet_recharge', arg: /earth|planet|home/.test(q) ? 'earth' : /carrier|\bship\b|\bme\b/.test(q) ? 'carrier' : '' };
  if (/^(?:repair|mend|fix|patch)\b.*\b(?:hull|ship|carrier|cruiser|damage)\b/.test(q) || /^(?:repair|mend|fix)$/.test(q)) return { act: 'fleet_repair', arg: '' }; // the hull, docked
  if ((m = /^(?:build|make|construct|produce|buy|order|get us|get me|add)\s+(?:me |us )?(.*)$/.exec(q)) && !/\b(?:shield|shields)\b/.test(q)) return { act: 'fleet_build', arg: m[1] };
  if (/\b(?:mine|mining|harvest|harvesting|gather ore|collect ore|collect the ore|scavenge|scavenging|salvage)\b/.test(q) && !/^(?:how|what|why|where)\b/.test(q)) return { act: 'fleet_mine', arg: '' };
  if ((m = /^(?:send|move|put|take|set)\s+(?:the |our )?(?:wing|fighters?|squadron)\s*(?:to|with|beside|for|on)?\s*(.*)$/.exec(q)) && /escort/.test(q)) return { act: 'fleet_escort', arg: m[1] };
  if ((m = /^(?:escort|cover|screen|protect|defend|guard|watch)\s+(?:the )?(.*(?:convoy|convoys|freighter|freighters|cargo|supplies).*)$/.exec(q))) return { act: 'fleet_escort', arg: m[1] };
  if ((m = /^(?:escort|cover)\s+(?:the )?(.+)$/.exec(q))) return { act: 'fleet_escort', arg: m[1] };
  if ((m = /^(?:guard|defend|protect|screen|cover|hold|form up on|stay with|stay near)\s*(.*)$/.exec(q))) return { act: 'fleet_guard', arg: m[1] };
  if ((m = /^(?:attack|engage|fight|kill|destroy|go after|hit|strike|assault|charge|hunt)\s*(.*)$/.exec(q))) return { act: 'fleet_attack', arg: m[1] };
  return null;
}

// ---------- the step ----------
function campStep(C, sec) {
  if (!C || C.result) return;
  sec = Math.max(0, Math.min(sec, 1));
  while (sec > 1e-9 && !C.result) { const d = Math.min(sec, CAMP.step); campTick(C, d); sec -= d; }
}
function campTick(C, dt) {
  if (C.m1 && typeof m1storyStep === 'function') m1storyStep(C, dt); if (C.m1 && typeof rvstickStep === 'function') rvstickStep(C); /* (review A3, src/rvstick.js: a cinematic seen in an earlier flight of this save is stepped over) */ // the new story's hail (src/m1story.js, play lane only: C.m1 is set only when the overlay is on)
  if (C.lab && typeof campAceWatchTick === 'function') campAceWatchTick(C); // ?lab=1&watch=1: a dogfight to watch, nobody at the stick (src/aceflightwatch.js)
  if (C.lab && typeof campLabTick === 'function') campLabTick(C); // the Flight Lab keeps the cruiser whole and takes a fighter again (src/camplab.js)
  if (C.onefight && typeof campOneFightTick === 'function') { campOneFightTick(C, dt); if (typeof campSparksTick === 'function') campSparksTick(C, dt); } /* (SPARKS, src/campsparks.js: after the fight feel's own tick) */ // the one-fight feel test: its switches, its raiders, the cap (src/camponefight.js; C.onefight is made only by ?lab=1&onefight=1)
  if (C.clickord && C.clickord.word && typeof campNumHold === 'function') campNumHold(C); // an order of the number keys holds until the player's next one (src/campnumkeys.js)
  if (C.school && typeof campSchoolTick === 'function') campSchoolTick(C, dt); // First Flight's steps are ticked from what happened (src/campschool.js)
  C.t += dt * 1000; C.dt = dt; C.laserNow.length = 0;
  if (typeof campFShieldStep === 'function') campFShieldStep(C, dt);
  if (C.input.fire || (C.cockpit && C.cockpit.input && C.cockpit.input.fire)) (C.keysUsed || (C.keysUsed = {})).fire = true; // Space has been held (the cruiser's turrets or the flown fighter's gun): the key row's teaching chip for it goes quiet (src/campteach.js, card space-game-chunk13-teach-space-c)
  if (C.input.boost || (C.cockpit && C.cockpit.input && C.cockpit.input.boost)) (C.keysUsed || (C.keysUsed = {})).boost = true; // Shift has been held (the cruiser's or the flown fighter's): the key row's teaching chip for it goes quiet (src/campteach.js, card space-game-b10-c7-teach-shift)
  campSchedule(C);
  if (typeof campFleetQBefore === 'function') campFleetQBefore(C, dt); // fleet orders (lab): the cruiser is never hand-flown; a key while docked launches Hale (src/campfleetq.js)
  if (typeof campNavTick === 'function') campNavTick(C); // a burn that began by itself ends by itself when a hostile comes near (src/campnav.js)
  if (typeof m1storyKeep === 'function') m1storyKeep(C); // the story's station keeping (src/m1story.js, play lane only): the cruiser flies itself behind the transport
  if (typeof campNavDrive === 'function') campNavDrive(C, dt); // the autopilot (src/campnav.js), when it is on, sets the carrier's input
  if (typeof campFleetQDrive === 'function') campFleetQDrive(C, dt); // fleet orders (lab): a trip to a ship that moves is a smooth follow (src/campfleetq.js)
  if (typeof campClickOrdDrive === 'function') campClickOrdDrive(C, dt); // click orders (lab, lane): on a trip a click gave the cruiser her speed is eased, no key tapped (src/campclickord.js)
  if (typeof campDockSlow === 'function') campDockSlow(C, dt); // fighters he has called home: she eases down for them (src/campdockslow.js)
  campPowerStep(C, dt); // the ship's systems: the emergency's end, the shield's cap and its mending, the low lines
  campLaserStep(C, dt); // the turrets' charge mends at the rate of the weapons' power
  campCarrier(C, dt);
  if (typeof campFleetQStep === 'function') campFleetQStep(C, dt); // fleet orders (lab): the four Q orders' upkeep, Hale's way home, the dock's refill, the warning (src/campfleetq.js)
  if (typeof campDock0Step === 'function') campDock0Step(C, dt); // key 0: Hale's request to dock, the clearance, the checks before he launches (src/campdock0.js)
  if (typeof campCockpitStep === 'function') campCockpitStep(C, dt); // the fighter the player has taken, if one (src/campcockpit.js)
  if (typeof campDock0Glue === 'function') campDock0Glue(C); // key 0: on the flight deck's pad the cruiser carries him (src/campdock0.js)
  if (typeof campDogOrdered === 'function') campDogOrdered(C); // while an order flies the fighter he flies, the hostile fighters fight it as a wingman (src/campdogfight.js)
  if (!(C.m1 && C.m1.dock && typeof slipdockAction === 'function' && slipdockAction(C))) { // (nobody leaves the bay during a slip: src/slipdock.js)
    campLaunch(C);
    campRepairTick(C); // the fighters mended in the bay are whole again (src/camprepair.js)
  }
  if (typeof campAceTick === 'function') campAceTick(C); // ace flight: a ship in his own hand has no manoeuvre (src/aceflight.js)
  campDogPair(C); // the fighters and the raiders pair off, one on one (src/campdogfight.js)
  campFightPace(C); // a small ship near a foe flies and fires at the fight pace (card space-game-slower-fights)
  if (typeof campWingGuardStep === 'function') campWingGuardStep(C); // a squad guarding a ship that is lost or safe goes back to the cruiser, and says so (src/campwing.js)
  if (typeof campGateTick === 'function') campGateTick(C, dt); // the quiet rings: the first words, the key that does nothing, the hostiles in a ring flying out (src/campgate.js)
  C.ships.forEach(u => { if (u.hp > 0 && u.kind !== 'carrier' && !u.cockpit) campAI(C, u, dt); }); // (the fighter whose stick the player holds is flown by campCockpitStep, src/campcockpit.js)
  campBullets(C, dt);
  if (typeof campTorpedoes === 'function') campTorpedoes(C, dt); // the torpedoes fly, hit and go off (src/camptorpedo.js)
  campBeam(C, dt);
  campMissiles(C, dt);
  campCaches(C);
  campAnomalies(C, dt);
  if (typeof campRivals === 'function') campRivals(C, dt); // the rival ships of the mission row (src/camprival.js)
  if (typeof campBeats === 'function') campBeats(C); // a saved miner's thanks (src/campbeats.js)
  if (typeof camp13Tick === 'function') camp13Tick(C); // mission 1.3's two radio lines: the turrets' key at the first raid, the last hauler falling behind (src/camp13lines.js)
  if (typeof campPirates === 'function') campPirates(C, dt); // the cues, the pirates that break off and run, and the ones that got away (src/camppirates.js)
  campRelic(C, dt);
  campRepair(C, dt);
  campEarth(C, dt);
  campPickups(C);
  campOreFull(C); // the store has filled: "Ore bay full.", once
  campOreWarn(C); // the store is down to the shield's reserve, or empty: said once each (Troy, 17 Dec 2026)
  campMendTick(C, dt); // the hull and the ships you protect being mended (src/campmend.js)
  campLasers(C);
  campMissions_tick(C, dt);
  campWarn(C);
  if (typeof campSightStep === 'function') campSightStep(C); // the hostiles that come into sight for the first time are called on the radio (src/campsight.js)
  if (typeof campOutpostTick === 'function') campOutpostTick(C, dt); // the retreat line (src/campoutpost.js)
  if (typeof campFriRegister === 'function') campFriRegister(C); // every ship you protect has its number before the dead leave (card space-game-keys8-e-digit: a number is the ship's for the whole mission)
  campSupplyStep(C, dt); // the supply ship: its arrival, its stay, its guns (src/campsupply.js)
  if (C.m1 && C.m1.slip && typeof m1actsAfter === 'function') m1actsAfter(C, dt); // the new story's slip run: the party is carried along the road to Ceres once everything has moved (src/m1acts.js, play lane only: C.m1 is set only when the overlay is on)
  if (C.m1 && C.m1.m5 && typeof m5storyAfter === 'function') m5storyAfter(C, dt); // Mission 5's road home, which is steered: the cruiser is put where it says, from the slip's go on (src/m5story.js, play lane only)
  if (C.m1 && typeof m11slipAfter === 'function') m11slipAfter(C, dt); /* Mission 1.1 opens with a slip jump (src/m11slip.js, switch m11slip; off: nothing is made or written) */
  if (C.m1 && C.m1.dock && typeof slipdockStep === 'function') slipdockStep(C, dt); // the fighters on their way into the cruiser before a slip, aboard her, and out again (src/slipdock.js): after the run has moved her
  C.ships = C.ships.filter(u => u.hp > 0 || (delete C.by[u.id], false)); // the dead leave the list (the scene was told by the boom event)
}

// convoys leave Earth and waves arrive, by the level's own clock
function campAhead(C, w) { // where a wave with `ahead` comes from: that far in front of a convoy along its road; a convoy gone (or none flying) and it comes from its own `from`, so a wave never spawns nowhere
  const f = w.along ? C.by['freighter-' + w.along] : campConvoys(C)[0];
  if (!f || f.hp <= 0 || !f.dest) return w.from ? { x: w.from[0], y: w.from[1] } : null;
  if (f.rt) { const q = campRouteAhead(C, f, w.ahead); if (q) return q; } // a convoy on a route: ahead along the road it will fly, round the fork and the bend of its lane
  const dx = f.dest.x - f.x, dy = f.dest.y - f.y, d = Math.hypot(dx, dy) || 1, k = Math.min(w.ahead, Math.max(0, d - 400)) / d;
  return { x: f.x + dx * k, y: f.y + dy * k };
}
function campSchedule(C) {
  if (C.arrivedAt == null && !(C.L.waves || []).some(w => w.on && w.on.idle != null)) return; // nothing comes before the cruiser is at the mission's place (but the idle threat: a cruiser that never goes there is found, level 3's missions 1 and 2)
  const L = C.L, sec = campMissionClock(C);
  L.convoys.forEach((cv, i) => {
    if (C.convoys[i].started || sec < cv.at) return;
    C.convoys[i].started = true;
    const pl = campPlaces(C.level), to = pl[cv.to], from = cv.from ? pl[cv.from] : null;
    const a = from ? Math.atan2(to.y - from.y, to.x - from.x) : Math.atan2(to.y, to.x), sx = from ? from.x + Math.cos(a) * ((from.r || 60) + 50) : Math.cos(a) * (C.earth.r + 50), sy = from ? from.y + Math.sin(a) * ((from.r || 60) + 50) : Math.sin(a) * (C.earth.r + 50);
    const f = campSpawn(C, 'freighter', sx, sy); f.id = 'freighter-' + cv.id; C.by[f.id] = f; f.dest = { x: to.x, y: to.y }; f.rot = a; f.cname = cv.name || to.name; f.named = !!cv.name; // a convoy with a name of its own (Transport, Hauler 1) is a ship: its arrival and its loss read "Transport has arrived", not "The convoy has reached Transport" (the old lines name the place it flies to: Mars)
    f.cid = cv.id; f.from = { x: sx, y: sy }; f.lane = Math.hypot(to.x - sx, to.y - sy); f.vmax = (cv.speed || f.vmax) * CAMP.convoy.speedScale; // its own way: where it began and how long the road is (a wave can come by how far it has flown: on { lane }), and its own speed (a row's `speed`, else the table's)
    if (C.route) campRouteConvoy(C, f); // on a route the convoy flies the fork and the lane (src/camproute.js)
    campSay(C, cv.say || 'camp.say.convoy', { name: f.cname });
  });
  L.waves.forEach((w, i) => {
    const st = C.waves[i]; if (st.started) return;
    const prev = i > 0 ? C.waves[i - 1] : null, prevDead = !prev || (prev.started && !C.ships.some(u => u.team === 'alien' && u.hp > 0 && u.wave === i - 1));
    const T = CAMP.time.waves, due = (w.on ? campWaveOn(C, w.on) : sec >= w.at * T) && (!w.needClear || prevDead) && (!w.lane || campRouteWaveOk(C, w)); // a wave of a lane comes only to a convoy on that lane (src/camproute.js)
    const early = w.early != null && prev && prev.started && prevDead && sec - prev.at >= w.early * T && (!w.lane || campRouteWaveOk(C, w));
    if (!due && !early) return;
    st.started = true; st.at = sec;
    if (w.beat === 'distress' && !campFlag('distress')) return; // the distress call is switched off (the tuning panel): the wave is taken as passed and no pirate comes (src/campbeats.js)
    const nt = w.nearTower != null ? campNearest(C.ships.filter(u => u.kind === 'tower' && u.hp > 0), C.carrier) : null; // nearTower: the wave comes out this many px behind the tower the cruiser is nearest (the next one to break), seen from the cruiser: a group called to it (brief 7)
    const nc = w.nearCarrier != null ? (w.toward === 'tower' ? campNearest(C.ships.filter(u => u.kind === 'tower' && u.hp > 0), C.carrier) : campPlaces(C.level)[w.toward || C.L.place] || { x: 0, y: 0 }) : null; // nearCarrier: the wave is born that many px from the cruiser toward `toward` (a place of the level, or 'tower' for the nearest tower; the mission's place by default): the idle threat has to find a cruiser that is nowhere near its post (a leash: campPursuit)
    const goal = w.goal || 'earth', ahead = w.ahead != null ? campAhead(C, w) : null, next = w.at === 'cache' ? campNearest(C.caches.filter(k => !k.got && !k.carried), C.carrier) : null, org = ahead ? [ahead.x, ahead.y] : nc ? (a => [C.carrier.x + Math.cos(a) * w.nearCarrier, C.carrier.y + Math.sin(a) * w.nearCarrier])(Math.atan2(nc.y - C.carrier.y, nc.x - C.carrier.x)) : nt ? (a => [nt.x + Math.cos(a) * w.nearTower, nt.y + Math.sin(a) * w.nearTower])(Math.atan2(nt.y - C.carrier.y, nt.x - C.carrier.x)) : next ? [next.x, next.y] : w.around === 'carrier' && w.ring ? [C.carrier.x + w.ring[0], C.carrier.y + w.ring[1]] : w.ring && C.relic ? [C.relic.x + w.ring[0], C.relic.y + w.ring[1]] : (w.from || [C.carrier.x + 2500, C.carrier.y]); // ring: this far from the relic, wherever the relic is (mission 2.3: a wave comes out of the dark about 1,100 px from the ring and is on it in a few seconds) // ahead: the wave comes out of the dark this many px in front of a convoy (its heading), the one named (along) or the first flying
    const away = w.perAway && typeof campMinerSent === 'function' ? campMinerSent(C) : 0; // the miner's price (card space-game-11-miner-real-price): a wave row's perAway says how many more of a kind come for each pilot sent to the miner while his call was live, flown by the player or not (src/campminer.js campMinerSent; card space-game-b7-level1), so the more pilots go, the more of them come for the transport
    Object.keys(w.ships).forEach(kind => {
      for (let k = 0; k < campEnemyCount(kind, w.ships[kind]) + Math.round(away * ((w.perAway || {})[kind] || 0)); k++) { const a = campSpawn(C, kind, org[0] + campBetween(C, -300, 300), org[1] + campBetween(C, -300, 300)); if (a) { a.goal = goal; a.wave = i; if (w.focus) a.focus = w.focus; if (next) { a.hold = true; a.post = { x: next.x, y: next.y }; } a.rot = ahead ? Math.atan2(ahead.y - a.y, ahead.x - a.x) : Math.atan2(-a.y, -a.x); if (a.faction === 'pirate' || a.boat) { a.prey = w.prey || 'any'; if (w.breakAt != null && a.faction === 'pirate') a.breakAt = w.breakAt; } } }
    });
    if (w.mother) { const m = campSpawn(C, 'mother', w.mother[0], w.mother[1]); m.goal = 'earth'; m.wave = i; const hp = campMissionPlace(C) || { x: 0, y: 0 }; m.rot = Math.atan2(hp.y - m.y, hp.x - m.x); }
    if (w.ambush) C.events.push({ type: 'alarm' }); // the surprise: the scene sounds the alarm
    C.events.push({ type: 'wave', i, x: org[0], y: org[1] }); // a wave has come out of the dark at (x, y): the picture glows the edge it comes from (src/campmoments.js); no rule reads it
    if (w.say && !(w.guard > 0 && w.along)) campSay(C, w.say, { n: i + 1 }); // a wave with no line is silent (the 1.1 probe: no new voiced line); a raid on a hauler that a fighter may be guarding (guard, along) says its line when it really goes for her: src/camppirates.js, card space-game-13-alone-lines-guarded
  });
  L.waves.forEach((w, i) => { const st = C.waves[i]; if (w.say2 && st.started && !st.said2 && sec - st.at >= (w.say2At || 5)) { st.said2 = true; campSay(C, w.say2, { n: i + 1 }); } }); // a second line, some seconds after the wave came
  if (L.hunt) campHunt(C, sec);
  if (L.runner) campRunner(C);
}

// ---------- the ship's systems: power to weapons, shields and engines (card space-game-campaign-systems; docs/CAMPAIGN.md "Ship systems") ----------
// C.power = { p: [w, s, e] (the pips in use now), base: [w, s, e] (the setting: what the player chose, what is saved), lowS, lowE }. (The emergency shields are not a power setting any more: campEmergency, src/campmend.js.)
// The pips are a budget of CAMP.power.budget (6), each system 0 to 4; the table CAMP.power says what a pip does, and at 2 / 2 / 2 every factor is 1: the numbers of before, to the bit.
//   campPowerFx(C)             the factors now: { delay, reload, cap, regen, speed, accel, turn, blink }     campShieldMax(C)  the shield's cap in points    campBlinkCooldown(C)  ms     campReload(C)  ms
//   campOrder(C, 'power', 'shields' | 'shields:weapons')   a pip to shields, from the system with the most or the one named;  'balance' is 2 / 2 / 2
//   campPowerStep(C, dt)       each tick: the shield held to its cap and mended by the shields' power, the low lines;      campPowerLoad() / campPowerSave(p)  the setting in this browser
const campPowerOk = a => Array.isArray(a) && a.length === 3 && a.every(v => Number.isInteger(v) && v >= 0 && v <= CAMP.power.max) && a[0] + a[1] + a[2] === CAMP.power.budget;
function campPowerNew(pips) { const p = CAMP.power.on && campPowerOk(pips) ? pips.slice() : CAMP.power.start.slice(); return { p, base: p.slice(), lowS: false, lowE: false }; }
function campPowerFx(C) {
  const K = CAMP.power, p = C && C.power && C.power.p ? C.power.p : K.start;
  return { delay: K.weapons.delay[p[0]], reload: K.weapons.reload[p[0]], cap: K.shields.cap[p[1]], regen: K.shields.regen[p[1]], speed: K.engines.speed[p[2]], accel: K.engines.accel[p[2]], turn: K.engines.turn[p[2]], blink: K.engines.blink[p[2]] };
}
const campShieldMax = C => CAMP.carrier.shield * campPowerFx(C).cap;
const campBlinkCooldown = C => CAMP.tech.blink.cooldown * campPowerFx(C).blink;
// B with no blink to make: '' when it goes, else the words (no technology yet, or the seconds left)
const campBlinkWhy = C => !campHas(C, 'blink') ? uiText('camp.say.noblink') : (C.t - C.blinkAt >= campBlinkCooldown(C) ? '' : uiText('camp.say.blinkwait', { s: Math.ceil((campBlinkCooldown(C) - (C.t - C.blinkAt)) / 1000) }));
const campReload = C => CAMP.missile.reload * campPowerFx(C).reload;
const campPowerSys = w => /^(?:weapons?|guns?|turrets?)$/.test(w) ? 0 : /^shields?$/.test(w) ? 1 : /^(?:engines?|thrusters?|drives?)$/.test(w) ? 2 : -1;
const CAMP_POWER_NAMES = ['weapons', 'shields', 'engines'];
function campPowerDo(C, name, arg, dry) {
  const P = C.power, K = CAMP.power;
  if (!K.on) return campNo('powerwhat'); // the pips are off (CAMP.power.on): nothing moves them. (The emergency shields are not a power setting any more: campEmergency, src/campmend.js, card space-game-keys2-cruiser)
  if (name === 'balance') { if (!dry) { P.base = K.start.slice(); P.p = K.start.slice(); C.orders.balance++; C.events.push({ type: 'power', p: P.p.slice() }); } return campYes('balance'); }
  const m = /^([a-z]+)(?::([a-z]+))?$/.exec(String(arg == null ? '' : arg).toLowerCase().trim()), to = m ? campPowerSys(m[1]) : -1, chosen = m && m[2] ? campPowerSys(m[2]) : -1;
  if (to < 0 || (m[2] && chosen < 0) || chosen === to) return campNo('powerwhat');
  if (P.p[to] >= K.max) return campNo('powermax');
  let from = chosen;
  if (from < 0) { for (let i = 0; i < 3; i++) if (i !== to && P.p[i] > 0 && (from < 0 || P.p[i] > P.p[from])) from = i; } // the system with the most (a tie: weapons, shields, engines)
  if (from < 0 || P.p[from] <= 0) return campNo('powernone');
  if (!dry) { P.p[from]--; P.p[to]++; P.base = P.p.slice(); C.orders.power++; C.events.push({ type: 'power', p: P.p.slice() }); }
  return campYes('power' + CAMP_POWER_NAMES[to]);
}
function campPowerStep(C, dt) {
  const P = C.power, K = CAMP.power; if (!P) return;
  const fx = campPowerFx(C), max = CAMP.carrier.shield * fx.cap;
  if (C.shield > max) C.shield = max; // a smaller cap takes the shield down to it; a bigger one does not fill it
  if (fx.regen > 0 && C.shield < max && C.t - (C.shieldHitAt === undefined ? -1e9 : C.shieldHitAt) >= K.shields.regenDelay) campShieldMend(C, fx.regen, max, dt);
  const f = max > 0 ? C.shield / max : 1;
  if (!P.lowS && f < K.low.shield) { P.lowS = true; campSay(C, 'camp.say.shieldlow'); } else if (P.lowS && f > K.low.rearm) P.lowS = false;
  if (!P.lowE && P.base[2] <= K.low.engines) { P.lowE = true; campSay(C, 'camp.say.enginelow'); } else if (P.lowE && P.base[2] > K.low.engines) P.lowE = false; // the setting, not an emergency's 1 pip
}
function campPowerLoad() { let p = CAMP.power.start.slice(); if (!CAMP.power.on) return p; campTry(() => { const raw = JSON.parse(localStorage.getItem(CAMP.store + '.power') || 'null'); if (campPowerOk(raw)) p = raw.slice(); }, 0); return p; }
function campPowerSave(p) { if (campPowerOk(p)) campTry(() => localStorage.setItem(CAMP.store + '.power', JSON.stringify(p)), 0); }
// The turrets' charge (card space-game-systems-gauges): C.charge, 0 to CAMP.tank.max. campLaserSpend(C) is a shot: true and the cost is paid, or false when there is not that much (C.dryAt is the clock of the last refusal).
// campLaserStep(C, dt) mends it at CAMP.tank.refill[the weapons' pips] a second and says so once when it falls low; campLaserFrac(C) is its share of the tank, campLaserRate(C) the charge a second it mends at now.
const campFiring = C => !!C.input.fire || campFlag('autofire'); // the turrets fire while Space is held, or always when the tuning panel's switch has them fire by themselves
const campLaserRate = C => CAMP.tank.refill[C && C.power && C.power.p ? C.power.p[0] : CAMP.power.start[0]];
const campLaserFrac = C => Math.max(0, Math.min(1, (C.charge === undefined ? CAMP.tank.max : C.charge) / CAMP.tank.max));
function campLaserSpend(C) {
  const k = CAMP.tank; if (C.charge === undefined) C.charge = k.max;
  if (!campFlag('laser')) { C.charge = k.max; return true; } // the charge is switched off (the tuning panel): a shot costs nothing and the tank is always full
  if (C.charge + 1e-9 < k.cost) { C.dryAt = C.t; return false; }
  C.charge = Math.max(0, C.charge - k.cost); return true;
}
// ORE IS THE CRUISER'S LIFEBLOOD (Troy, 17 Dec 2026: "think we need some ore in the cruiser to start.. i want that to be a part of the shield generating.. and missiles rebuild automatically. ships when they recharge (fighters) take ore";
// and, asked whether he could get stuck: running out STINGS but never STOPS you). Everything mends for free at a slow rate, always; ore makes it fast:
//   the shield     free at its own rate (3 a second, after 3 s unhit); with ore CAMP.ore.shieldFast times that, one ore for CAMP.ore.shieldPer points (campShieldMend, here)
//   the missiles   build by themselves while the rack is not full, CAMP.missile.cost ore each (src/campmissilebuild.js)
//   a fighter      turns round in CAMP.repair.time s for CAMP.repair.ore ore, or free in `slow` times that (src/camprepair.js; Hale's stop in the hangar: src/campdock0.js)
// THE RESERVE: the last CAMP.ore.reserve ore is the shield's alone. campOreSpare(C) is the whole ore over it, what the missiles and the fighters may spend; the orders he gives himself (the hull's mend, a ship he protects, emergency shields,
// a sale) spend any of it, as before. campOreWarn(C) says it once as the store comes down to the reserve, and once as it runs out.
const campOreReserve = () => Math.max(0, +CAMP.ore.reserve || 0);
const campOreSpare = C => Math.max(0, Math.floor((C && C.ore) || 0) - campOreReserve());
function campShieldMend(C, rate, max, dt) { // one step of the shield's own mend: free at `rate`; fast, and paid, while there is ore. Returns the ore it spent
  const O = CAMP.ore, miss = max - C.shield, f = Math.max(1, +O.shieldFast || 1), per = +O.shieldPer || 0;
  if (!(f > 1) || !(per > 0) || !(C.ore > 1e-9)) { C.shield = Math.min(max, C.shield + rate * dt); return 0; }
  let give = Math.min(miss, rate * f * dt), cost = give / per;
  if (cost > C.ore) { cost = C.ore; give = Math.min(miss, Math.max(rate * dt, cost * per)); } // the last of the ore: what it buys, and never less than the free rate
  C.ore = Math.max(0, C.ore - cost); if (C.ore < 1e-9) C.ore = 0; C.shield = Math.min(max, C.shield + give); C.oreShield = (C.oreShield || 0) + cost;
  return cost;
}
function campOreWarn(C) {
  const O = CAMP.ore, res = campOreReserve(), back = Math.max(0, +O.warnBack || 0), W = C.oreWarn || (C.oreWarn = { low: C.ore <= res, out: !(C.ore >= 1) }); // (a store that starts under a line says nothing about it)
  if (res > 0) { if (!W.low && C.ore <= res) { W.low = true; if (C.ore >= 1) campSay(C, 'camp.say.orelow'); } else if (W.low && C.ore > res + back) W.low = false; }
  if (!W.out && C.ore < 1) { W.out = true; campSay(C, 'camp.say.oreout'); } else if (W.out && C.ore >= Math.max(1, back)) W.out = false;
}
// "Ore bay full." once when the store fills (card space-game-ore-bay-bigger); it can say it again after the store has been under CAMP.ore.fullAt of the cap
function campOreFull(C) {
  const k = CAMP.ore;
  if (!C.oreFull && C.ore >= k.cap - 1e-9) { C.oreFull = true; campSay(C, 'camp.say.orefull'); } else if (C.oreFull && C.ore < k.cap * k.fullAt) C.oreFull = false;
}
function campLaserStep(C, dt) {
  const k = CAMP.tank; if (C.charge === undefined) C.charge = k.max;
  if (!campFlag('laser')) { C.charge = k.max; C.chargeLow = false; return; }
  C.charge = Math.min(k.max, C.charge + campLaserRate(C) * dt);
  const f = C.charge / k.max;
  if (!C.chargeLow && f < k.low) { C.chargeLow = true; campSay(C, 'camp.say.lasersdry'); } else if (C.chargeLow && f > k.low * 2) C.chargeLow = false;
}

const campLane = (C, id) => id ? (C.lane[id] || 0) : Object.keys(C.lane).reduce((a, k) => Math.max(a, C.lane[k]), 0);
// when a wave that waits for an event starts: on { arrived: s } (s seconds after the cruiser arrived at the mission's place), { scanned: k } (k recon points scanned), { delivered: k } (k haulers arrived), { t: s } (s seconds in), { lane: f, convoy? } (a convoy has flown f of its road)
const campIdleClock = C => C.arrivedAt != null ? (C.t - C.arrivedAt) / 1000 : Math.max(0, C.t / 1000 - CAMP.mission.idleTrip); // seconds since arrival; a cruiser that never reaches the mission's place is found CAMP.mission.idleTrip s after the start plus the same clock
const campIdleStop = (C, until) => until === 'scan' ? C.scan.some(p => p.began) : until === 'tower' ? (C.towerN || 0) - C.ships.filter(u => u.kind === 'tower' && u.hp > 0).length >= 1 : false;
function campWaveOn(C, on) {
  if (on.scanned != null) return C.scan.filter(p => p.got).length >= on.scanned;
  if (on.idle != null) return campIdleClock(C) >= on.idle && !campIdleStop(C, on.until); // the idle threat (brief 7 decision 6, Troy's yes of 26 Nov): a group comes for the cruiser on.idle seconds in, unless the player has begun what the mission asks (until: 'scan', a scan has begun; 'tower', a tower has fallen)
  if (on.arrived != null) return C.arrivedAt != null && campMissionClock(C) >= on.arrived; // s seconds after the cruiser came to the mission's place (0: the moment it arrives; nothing before it has: card space-game-b14-c20-31-first-minute, 3.1's first answer)
  if (on.scanning != null) return !!(C.scan[on.scanning] && C.scan[on.scanning].began); // scan k (0 is the first) has begun: a ship of yours is in its ring (brief 7: a scan's wave arrives when it starts)
  if (on.towers != null) return C.towerN - C.ships.filter(u => u.kind === 'tower' && u.hp > 0).length >= on.towers; // k towers have fallen (brief 7: each tower that falls calls a group)
  if (on.delivered != null) return C.delivered >= on.delivered;
  if (on.t != null) return campMissionClock(C) >= on.t;
  if (on.lane != null) return campLane(C, on.convoy) >= on.lane; // the share (0 to 1) of its road a convoy has flown: the one named (on.convoy: its id), else the farthest of them; nothing while no convoy has left
  if (on.cue != null) return C.cues[on.cue] != null; // a named cue a script fired (campCue, src/camppirates.js)
  if (on.held != null) return !!(C.relic && C.relic.entered && C.relic.best >= on.held); // the relic has been held this many seconds (0: the cruiser has been inside its ring): a wave of 2.3 comes for what the player does, not at a second of the clock (card space-game-23-waves-on-entry; the cloud's brief 7: one on entering, one at 5 s held, one at 10 s held)
  if (on.caches != null) return C.cachesGot >= on.caches; // this many caches taken (2.1: each cache taken calls the aliens to the next one; card space-game-b7-level2, the cloud's brief 7)
  if (on.runner != null) return !!(C.runner && C.runner.called); // the guard that runs has reached its call point (campRunner): the group comes. Caught first, it never does
  if (on.guardsDead != null) return !!C.guardsStart && (C.L.guards || []).length - C.ships.filter(u => u.guard && u.hp > 0).length >= on.guardsDead; // this many of the mission's guards are dead (2.2: the fourth calls the reinforcements, the sixth, with one guard left, a second group)
  if (on.behind != null) { const st = C.waves[on.behind]; return !!st && st.started && campMissionClock(C) - st.at >= (on.secs || 0) * CAMP.time.waves; } // right behind another wave: this many seconds after wave `behind` came (2.3: the third wave, from the other side, while the second is still on the ring; card space-game-23-two-sides)
  if (on.cleared != null) { const w = /^wave:(\d+)$/.exec(on.cleared); return !!w && !!C.waves[+w[1]] && C.waves[+w[1]].started && !C.ships.some(u => u.team === 'alien' && u.hp > 0 && u.wave === +w[1]); } // a wave is cleared: it came and none of it is left (a pirate that ran away is gone, not left)
  return false;
}

// the carrier: your stick
function campCarrier(C, dt) {
  const c = C.carrier, k = CAMP.carrier, inp = C.input; if (c.hp <= 0) return;
  if (C.onefight && typeof campOneFightGameHeld === 'function' && campOneFightGameHeld(C)) return; // away recharging (src/camponefight.js, only with CAMP.flags.fightfeel): the pull-out alone flies her
  const fx = campPowerFx(C); // the engines' power: 1 at the default, so the numbers below are today's
  c.rot += (inp.turn || 0) * k.turn * fx.turn * dt;
  const th = Math.max(0, Math.min(1, inp.thrust || 0)), bst = typeof campBoostStep === 'function' ? campBoostStep(C, th, dt) : { top: 1, acc: 1 }; // the boost (src/campboost.js): both are 1 unless Shift is held with thrust and the store has energy
  const f = (C.nav && C.nav.on && C.nav.fast ? (C.nav.burn || CAMP.nav.fast) : 1) * (campHas(C, 'overdrive') ? CAMP.tech.overdrive.speed : 1); // the map's Fast: a burn, while the autopilot flies (campNavGo: N.burn, from campNavBurn)
  const fQ = C.gates && C.gates.length && campQuiet(C, c) ? 1 : f; // in a gate's ring no fast drive burns: the Fast burn and overdrive are plain thrust (src/campgate.js)
  c.vx += Math.cos(c.rot) * k.accel * fx.accel * fQ * bst.acc * th * dt; c.vy += Math.sin(c.rot) * k.accel * fx.accel * fQ * bst.acc * th * dt;
  const sr = typeof campStrafeStep === 'function' ? campStrafeStep(c, inp, k.accel * fx.accel, dt, k.speed * fx.speed) : { stop: false }; // A and D slide, the back arrow backs up once it has stopped the ship (src/campstrafe.js)
  const park = !!c.park && !th && !inp.strafe && !inp.reverse; if (c.park && !park) c.park = false; // the autopilot has just let go at its place: the jets settle the ship to a stop (card space-game-endless-drift); the pilot's thrust or strafe takes it back
  const keep = sr.stop ? 1 : (inp.brake || park ? Math.pow(k.brakeDrag, dt) : campDriftKeep(dt)); c.vx *= keep; c.vy *= keep; if (park && Math.hypot(c.vx, c.vy) < 2) { c.vx = 0; c.vy = 0; c.park = false; } // (sr.stop: DOWN held, the brake's jets stop the ship on their own, no drag: src/campstrafe.js)
  const top = k.speed * fx.speed * fQ * bst.top * campDriftTop(), sp = Math.hypot(c.vx, c.vy); if (sp > top) { c.vx *= top / sp; c.vy *= top / sp; }
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (inp.blink && campHas(C, 'blink') && !(C.gates && C.gates.length && campQuiet(C, c)) && C.t - C.blinkAt >= campBlinkCooldown(C)) { // (no blink in a gate's ring: src/campgate.js)
    C.blinkAt = C.t; c.x += Math.cos(c.rot) * CAMP.tech.blink.dist; c.y += Math.sin(c.rot) * CAMP.tech.blink.dist; C.events.push({ type: 'blink', x: c.x, y: c.y }); }
  inp.blink = false;
  campTurrets(C);
}
// the turrets: each one aims itself at the nearest alien in its reach (to the edge of it), always; it fires only while Space is held (C.input.fire), one shot every pdDelay ms
// where to point so the shot and a moving alien meet (card space-game-campaign-turret-lead): in the frame of the shot, which keeps campDrift of the carrier's own speed, the alien
// is at p and moves at v; the shot, at speed s, reaches it at the time t where |p + v t| = s t (the smaller positive root). No such time, or one too far for the shot's flight: aim where it is.
function campLead(C, tu, u) {
  const k = CAMP.carrier, c = C.carrier, px = u.x - tu.x, py = u.y - tu.y, direct = Math.atan2(py, px);
  if (!k.lead) return direct;
  const vx = (u.vx || 0) - (c.vx || 0) * campDrift, vy = (u.vy || 0) - (c.vy || 0) * campDrift, s = k.pdSpeed;
  const a = vx * vx + vy * vy - s * s, b = 2 * (px * vx + py * vy), cc = px * px + py * py;
  let t = -1;
  if (Math.abs(a) < 1e-6) t = b < 0 ? -cc / b : -1;
  else { const d = b * b - 4 * a * cc; if (d >= 0) { const q = Math.sqrt(d), t1 = (-b - q) / (2 * a), t2 = (-b + q) / (2 * a), lo = Math.min(t1, t2), hi = Math.max(t1, t2); t = lo > 0 ? lo : hi; } }
  if (!(t > 0) || t * s > campReach(C) + u.r + 200) return direct; // it is gone before the shot gets there (a shot flies 300 px past the reach): aim where it is
  t *= k.lead; return Math.atan2(py + vy * t, px + vx * t);
}
const campReach = C => CAMP.carrier.pdRange * (campHas(C, 'beam') ? CAMP.tech.beam.reach : 1) * (C.onefight && typeof campOneFightReach === 'function' ? campOneFightReach(C) : 1); // (the one-fight feel test's cruiser reaches half as far: src/camponefight.js) // // px a turret reaches: the beam tech reaches further
function campTurretPlace(C) { // each turret's place in the world, from the carrier's place and nose
  const c = C.carrier, cs = Math.cos(c.rot), sn = Math.sin(c.rot);
  const mt = typeof look3dOn === 'function' && look3dOn() ? look3dMounts() : CAMP.carrier.mounts; // ?look3d=1 (src/look3d.js): the eight turrets sit on the Sloop's slim hull, not out where the old pods were
  C.turrets.forEach((tu, i) => { const m = mt[i]; tu.x = c.x + cs * m[0] - sn * m[1]; tu.y = c.y + sn * m[0] + cs * m[1]; });
}
// when turret i's slot comes: its own grid (a cycle is pdDelay; turret i is i/n of a cycle behind the first, if CAMP.carrier.stagger) and a little jitter from a stream of its own
function campTurretAt(C, i, slot) {
  const k = CAMP.carrier, tu = C.turrets && C.turrets[i];
  let base = k.stagger ? i * k.pdDelay / k.mounts.length : 0;                    // the first slot: this turret's place on the grid
  if (slot > 0 && tu && tu.base !== undefined) base = tu.base + k.pdDelay * campPowerFx(C).delay; // the next: one interval after the last, at the interval of NOW (the weapons' power): a change bends the grid, it does not jump it. At the default it is slot * pdDelay, to the bit
  if (tu) tu.base = base;
  return base + (k.jitter ? (C.turretRng() * 2 - 1) * k.jitter : 0);
}
// A turret fires only at its own slot: when the slot comes it shoots if it has an alien in reach and Space is held, and goes on to the next slot either way (a slot it could not use is
// let go, so there is no catch-up burst when Space is pressed or an alien comes into reach). One shot per turret per cycle, whatever the stagger: the shots a second are the same.
function campTurrets(C) {
  const c = C.carrier, k = CAMP.carrier, beam = campHas(C, 'beam'), reach = campReach(C), dmg = k.pd * (beam ? CAMP.tech.beam.damage : 1) * (C.turretMul || 1), al = C.onefight && typeof campOneFightTurretFoes === 'function' ? campOneFightTurretFoes(C, campFoes(C)) : campFoes(C); // turretMul: the heavier turret of a looted cache (src/campanomaly.js)
  campTurretPlace(C);
  C.turrets.forEach((tu, i) => {
    if (C.gates && C.gates.length && campQuiet(C, tu)) { tu.target = ''; tu.rock = ''; return; } // in a gate's ring the turrets are quiet (src/campgate.js)
    let best = null, bd = reach; al.forEach(u => { const d = campDist(u, tu) - u.r; if (d <= bd) { bd = d; best = u; } });
    if (C.torpedoes && C.torpedoes.length) { const tp = campTorpedoPick(C, tu, reach); if (tp && (!best || tp.d <= bd + CAMP.torpedo.torp.bias)) best = tp.t; } // a torpedo in reach is shot before an alien that is nearer by less than torp.bias (src/camptorpedo.js)
    tu.target = best ? best.id : ''; if (best) tu.aim = campLead(C, tu, best);
    let rock = null; // no alien in reach: the same lasers cut the nearest rock (docs/CAMPAIGN.md, Mining)
    if (!best) { let rd = reach; C.rocks.forEach(r => { const d = campDist(r, tu) - r.r; if (r.hp > 0 && d <= rd) { rd = d; rock = r; } }); if (rock) tu.aim = Math.atan2(rock.y - tu.y, rock.x - tu.x); }
    tu.rock = rock ? rock.id : '';
    if (C.t < tu.at) return;
    const go = !!(best || rock) && (campFiring(C) || (!!best && typeof campCockpitAuto === 'function' && campCockpitAuto(C))) && campLaserSpend(C); // a shot at something in reach spends charge; with none left the slot is let go, so the turrets fire as fast as the charge mends
    if (rock && go) {
      tu.shotAt = C.t; campRockHit(C, rock, k.pd * k_laser_turret(C)); C.laserNow.push({ from: c.id, to: rock.id, kind: 'rock' }); C.events.push({ type: 'laser', src: 'turret', i, x: tu.x, y: tu.y, tx: rock.x - Math.cos(tu.aim) * rock.r * 0.6, ty: rock.y - Math.sin(tu.aim) * rock.r * 0.6, rock: rock.id }); // the beam of this turret lands on the rock's near side
    }
    if (best && go) {
      tu.shotAt = C.t; C.laserNow.push({ from: c.id, to: best.id, kind: 'alien' }); C.events.push({ type: 'turret', i, x: tu.x, y: tu.y, aim: tu.aim, tx: best.x, ty: best.y }); // one event for each shot: the scene flashes this muzzle and blips
      campBullet(C, { x: tu.x, y: tu.y, vx: c.vx, vy: c.vy, id: c.id }, tu.aim, k.pdSpeed, dmg, (reach + 300) / k.pdSpeed * 1000, 'earth', 0, { pd: true, beam }); // a shot flies 300 px past the reach, so one led ahead of an alien at the edge still arrives
    }
    tu.slot++; tu.at = campTurretAt(C, i, tu.slot);
  });
}
// The beam hum (card space-game-campaign-sounds). C.beamT is how long the beam turrets have fired without a break, in seconds (to CAMP.beamHum.rise); campBeamState is what the scene tells
// the audio each frame: { kind: 'turrets' | 'laser' | '', level 0 to 1, rise 0 to 1 }.
// The mining lasers (the belt card) say they fire through C.lasers, a list the sim keeps: [{ from: the ship's id, to: the rock's or the alien's id, kind: 'rock' | 'alien',
// since: the battle's clock (ms) when this beam began without a break }], empty when none fires. One hum for the beams on rocks (and, if CAMP.beamHum.alienLaser asks, those on aliens: a plain turret shot is one).
function campBeam(C, dt) {
  const on = campHas(C, 'beam') && campFiring(C) && C.carrier.hp > 0 && C.turrets.some(t => t.target);
  C.beamT = on ? Math.min(CAMP.beamHum.rise, (C.beamT || 0) + dt) : Math.max(0, (C.beamT || 0) - dt * 3);
}
function campBeamState(C) {
  const off = { kind: '', level: 0, rise: 0 }, k = CAMP.beamHum;
  if (!C || C.result || C.carrier.hp <= 0) return off;
  if (campHas(C, 'beam') && campFiring(C) && C.turrets.some(t => t.target)) return { kind: 'turrets', level: 1, rise: Math.min(1, (C.beamT || 0) / k.rise) };
  const ls = (C.lasers || []).filter(l => l && Number.isFinite(l.since) && (l.kind !== 'alien' || k.alienLaser)); // a turret shot at an alien is a pulse with a pew of its own, unless alienLaser asks for the hum on it too
  return ls.length ? { kind: 'laser', level: k.laserLevel, rise: Math.min(1, Math.max(0, (C.t - Math.min(...ls.map(l => l.since))) / 1000 / k.rise)) } : off;
}
const k_laser_turret = C => CAMP.laser.turret * (campHas(C, 'beam') ? CAMP.tech.beam.damage : 1); // what a turret shot does to a rock (the beam tech cuts faster too)
const campDriftKeep = dt => Math.pow(1 - Math.max(0, Math.min(0.95, +CAMP.drift.loss || 0)), dt); // the share of its speed a coasting ship keeps over dt s (CAMP.drift.loss)
const campDriftTop = () => Math.max(0.1, +CAMP.drift.top || 1); // the times every top speed is held to (CAMP.drift.top)
const campDrift = 0.3; // a shot keeps this share of its shooter's own speed (campLead reads it too)
function campBullet(C, from, rot, speed, dmg, lifeMs, team, ahead, extra) {
  if (C.ceasefire) return { dead: true, quiet: true, x: from.x, y: from.y, vx: 0, vy: 0, dmg: 0, life: 0, team, from: from.id, rot }; // fire is held on all sides (the new story's hail, src/m1story.js): no shot is made by anyone
  if (C.gates && C.gates.length && campQuiet(C, from)) return { dead: true, quiet: true, x: from.x, y: from.y, vx: 0, vy: 0, dmg: 0, life: 0, team, from: from.id, rot }; // inside a gate's ring nothing fires (src/campgate.js): the shot is not made
  const b = Object.assign({ x: from.x + Math.cos(rot) * (ahead || 0), y: from.y + Math.sin(rot) * (ahead || 0), vx: Math.cos(rot) * speed + (from.vx || 0) * campDrift, vy: Math.sin(rot) * speed + (from.vy || 0) * campDrift, dmg, life: lifeMs, team, from: from.id, rot }, extra || {});
  C.bullets.push(b); if (team === 'alien' && C.events && typeof rvsoundOn === 'function' && rvsoundOn()) C.events.push({ type: 'foeshot', x: b.x, y: b.y, rot, id: from.id }); /* (review A6, src/rvsound.js: a hostile's gun is heard: an event only, no number of the fight) */ return b;
}

// the bay: Launch queues the ships, one leaves every launchEvery ms
function campLaunch(C, again, order, squad) { // again: the kind of a fighter that was mended aboard (src/camprepair.js): it goes out at once, with the order it had and in the squad it was in
  if (!again && (!C.launchQ.length || C.t < C.nextLaunch || C.carrier.hp <= 0)) return;
  C.nextLaunch = C.t + CAMP.bay.launchEvery;
  const kind = again || C.launchQ.shift(), c = C.carrier, side = (C.launched % 2 ? 1 : -1), m = typeof look3dOn === 'function' && look3dOn() ? look3dMouth() : CAMP.bay.mouth, cs = Math.cos(c.rot), sn = Math.sin(c.rot); // out of the mouth of a hangar pod, one side and then the other
  const u = campSpawn(C, kind, c.x + cs * m[0] - sn * side * m[1], c.y + sn * m[0] + cs * side * m[1]); C.launched++;
  u.vx = c.vx + Math.cos(c.rot) * 140; u.vy = c.vy + Math.sin(c.rot) * 140; u.rot = c.rot; u.launchAt = C.t; // (launchAt: when it left the bay; a pilot who takes it soon after settles it, src/campcockpit.js)
  if (squad && kind === 'fighter') { u.squad = squad; campPilotSet(C, u); } // a pilot mended aboard flies again as itself, in its own squad
  u.order = order || { type: 'guard', at: { kind: 'carrier' } };
  C.events.push({ type: 'launch', id: u.id, kind });
  return u;
}
// THE PILOTS START OUT (card space-game-keys-orders; Troy, 23 Nov 2026: "pilots start each mission already out beside the cruiser"; there is no Launch key or row): the bay is emptied at the start of a mission, the three pilots leave it at once and guard the cruiser.
// A pilot that is recalled later lands and waits in the bay, and an order to it launches it (src/campwing.js campWingDocked). The Launch order itself (the strip, the voice) is still there for a bay that has ships.
function campStartOut(C) {
  if (!CAMP.bay.startOut) return; // the old start (the pilots in the bay): a test of the bay says so
  const n = C.bay.fighters; for (let i = 0; i < n; i++) campLaunch(C, 'fighter');
  C.bay.fighters = 0; C.nextLaunch = 0;
}

// resource caches (level 2): any ship of yours that comes close picks one up
function campCaches(C) {
  C.caches.forEach(k => {
    if (k.got || k.carried) return;
    if (!C.ships.some(u => u.team === 'earth' && u.hp > 0 && campNotTender(u) && Math.hypot(u.x - k.x, u.y - k.y) <= CAMP.cache.radius)) return;
    k.got = true; C.cachesGot++; if (k.ore) { C.oreIn = (C.oreIn || 0) + Math.min(k.ore, CAMP.ore.cap - C.ore); C.ore = Math.min(CAMP.ore.cap, C.ore + k.ore); } C.events.push({ type: 'cache', x: k.x, y: k.y }); // a cache on a lane holds ore (src/camproute.js)
    campSay(C, 'camp.say.cache', { n: C.cachesGot, total: C.caches.length });
  });
}
// the relic (level 2): with enough caches collected, the carrier holds within its ring, with no alien near it, until it answers; leave or let an alien close and it loses ground twice as fast
function campRelic(C, dt) {
  const L = C.L, r = L.relic; if (!r || !C.relic || C.carrier.hp <= 0) return;
  const R = C.relic, ready = C.cachesGot >= r.caches, near = campDist(C.carrier, R) <= r.radius, held = r.held ? campRelicHeld(C, R, r) : null, clear = !campAliens(C).some(u => campDist(u, R) <= r.clear && !(held && held.has(u.id)));
  if (near && !R.entered) R.entered = true; // the cruiser has been in the ring (a wave waiting for that comes now: campWaveOn, on.held)
  if (ready && near && clear) {
    if (R.hold === 0) campSay(C, 'camp.say.relicon');
    R.hold += dt; if (!(R.best >= R.hold)) R.best = R.hold; // best: the most it has been held so far (a wave that comes at 5 s held comes once, though the hold falls back while the aliens are near)
    if (R.hold >= r.hold) { R.hold = r.hold; campSay(C, 'camp.say.relicdone'); campWin(C, 'relic'); }
  } else if (R.hold > 0) R.hold = Math.max(0, R.hold - dt * 2);
}

// THE ALIEN THE FIGHTER HE FLIES HOLDS OFF THE RING (the relic row's `held`; card space-game-fighter-job-23, BRIEF 8 proposal C; Troy, 26 Nov 2026: yes): an alien that is OUTSIDE the ring and within `held` px of the fighter the player flies
// does not stop the hold: the nearest one, ONE alien. It is the player's job, not the wing's: the pilots' own fighters hold nothing off (a wing that did it by itself would win the mission for a cruiser that sits and never fires). It is not the
// old kite either: the wave holds the ring (campRelicAlien), so the aliens cannot be drawn off it, and one ship cannot hold off twelve. Returns the Set of the ids it frees.
function campRelicHeld(C, R, r) {
  const out = new Set(), f = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null; if (!f || f.kind !== 'fighter') return out;
  const a = campNearest(campAliens(C).filter(u => campDist(u, R) > r.radius), f, r.held); if (a) out.add(a.id);
  return out;
}
// C.lasers from this tick's beams: a beam stays on the list for 250 ms after its last pulse (a turret fires every 0.7 s, eight of them: it reads as one beam), and its since is when it began
function campLasers(C) {
  C.laserNow.forEach(b => { const key = b.from + '>' + b.to, old = C.laserLog[key]; C.laserLog[key] = { from: b.from, to: b.to, kind: b.kind, since: old && C.t - old.last <= 250 ? old.since : C.t, last: C.t }; });
  C.lasers = Object.keys(C.laserLog).map(k => C.laserLog[k]).filter(b => C.t - b.last <= 250).map(b => ({ from: b.from, to: b.to, kind: b.kind, since: b.since }));
  Object.keys(C.laserLog).forEach(k => { if (C.t - C.laserLog[k].last > 1000) delete C.laserLog[k]; });
}
// a laser on a rock: it takes hit points off; at zero the rock breaks into a chunk of ore where it was (any ship of yours that flies over it takes it). by: who cut it (the scene draws the beam)
function campRockHit(C, rock, dmg) {
  if (rock.hp <= 0) return;
  rock.hp -= dmg; rock.cutAt = C.t;
  if (rock.hp <= 0) { rock.hp = 0; C.pickups.push({ id: 'chunk-' + (C.nextId++), kind: 'chunk', x: rock.x, y: rock.y, ore: rock.ore, born: C.t }); C.events.push({ type: 'rockbreak', x: rock.x, y: rock.y, id: rock.id }); C.rocksBroken = (C.rocksBroken | 0) + 1; }
}
// ore: a ship of yours that comes close takes it (unless the store is full); a wreck's ore goes after wreckLife
function campPickups(C) {
  const k = CAMP.ore, mine = C.ships.filter(u => u.team === 'earth' && u.hp > 0 && campNotTender(u));
  C.rocks = C.rocks.filter(r => r.hp > 0); // a broken rock is gone (its chunk lies where it was)
  C.pickups = C.pickups.filter(p => {
    if (p.kind === 'wreck' && C.t - p.born > k.wreckLife) return false;
    if (C.ore >= k.cap) return true;
    const by = mine.find(u => Math.hypot(u.x - p.x, u.y - p.y) <= k.reach + u.r);
    if (!by) return true;
    const take = Math.min(p.ore, k.cap - C.ore); C.ore += take; C.oreIn = (C.oreIn || 0) + take; C.events.push({ type: 'ore', x: p.x, y: p.y, n: take, id: p.id });
    return false;
  });
}
// the ship's voice says when Earth's shield or the carrier's hull first falls to half and to a quarter: until now nothing but the bars said so, and a level was lost with no word before it
function campWarn(C) {
  if (C.result || !C.carrier || C.carrier.hp <= 0) return;
  const w = CAMP.warn, was = C.warned = C.warned || {};
  const check = (id, frac, keys) => {
    let at = -1;
    w.forEach((share, i) => { if (frac <= share) { if (!was[id + i]) { was[id + i] = true; at = i; } } else if (frac > share + 0.15) was[id + i] = false; }); // mended well past it: it may warn again
    if (at >= 0) campSay(C, keys[at]); // one line, the lowest share it has just fallen to (a big hit can cross both at once)
  };
  if (C.earth && C.earth.shield > 0) check('earth', C.earth.shield / C.earth.max, ['camp.say.earthhalf', 'camp.say.earthlow']);
  check('hull', C.carrier.hp / C.carrier.maxHp, ['camp.say.hullhalf', 'camp.say.hulllow']);
}
// Earth's shield mends slowly once it has been left alone for a while (level 1; a level with no Earth has none)
function campEarth(C, dt) {
  const e = C.earth, k = CAMP.earth; if (!e || !k.regen || e.shield <= 0 || e.shield >= e.max || C.t - (e.hitAt || 0) < k.regenDelay) return;
  e.shield = Math.min(e.max, e.shield + k.regen * dt);
}

// the repair field (a tech)
function campRepair(C, dt) {
  if (!campHas(C, 'repair') || C.carrier.hp <= 0) return;
  const t = CAMP.tech.repair;
  C.ships.forEach(u => { if (u.team === 'earth' && u.hp > 0 && u.hp < u.maxHp && campDist(u, C.carrier) <= t.reach && !(typeof campDock0OnPad === 'function' && campDock0OnPad(C, u))) u.hp = Math.min(u.maxHp, u.hp + t.rate * dt); }); // (Hale on the flight deck is mended in the hangar: src/campdock0.js)
}

// ---------- the ships fly ----------
// pirateSteer (src/enemies.js) is written against Math.random; here it takes the game's own seeded numbers, so a seed repeats a fight exactly
function campSteer(C, u, def, dist, target, vx, vy) {
  const r = Math.random; Math.random = C.rng;
  try { return pirateSteer(u, def, dist, target, C.t, vx, vy); } finally { Math.random = r; }
}
// a ship's own push: accelerate along `ang`, drag as the game's ships have (half the speed in a second), turn the nose toward `face`
function campMove(u, ang, face, dt, thrust) {
  const a = thrust == null ? u.accel : u.accel * thrust;
  u.vx += Math.cos(ang) * a * dt; u.vy += Math.sin(ang) * a * dt;
  const keep = campDriftKeep(dt); u.vx *= keep; u.vy *= keep; // (the drift: card space-game-endless-drift; a ship that means to stop does it by pushing against its speed, campSeek and campStation, or by its own station-keeping brake)
  const top = u.vmax * campDriftTop(), sp = Math.hypot(u.vx, u.vy); if (sp > top) { u.vx *= top / sp; u.vy *= top / sp; }
  u.rot = campRot(u.rot, face, u.turn * dt * (Math.abs(campWrap(face - ang)) < 0.05 ? 1 : 2));
  u.x += u.vx * dt; u.y += u.vy * dt;
}
// fly to a point and slow down on arrival (station keeping, orbits)
function campSeek(u, px, py, dt, face) {
  const dx = px - u.x, dy = py - u.y, d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), want = Math.min(u.vmax, d * 1.6);
  const vx = Math.cos(ang) * want, vy = Math.sin(ang) * want, ex = vx - u.vx, ey = vy - u.vy;
  campMove(u, Math.atan2(ey, ex), face == null ? (d > 40 ? ang : u.rot) : face, dt, Math.min(1, Math.hypot(ex, ey) / 120));
}
function campAI(C, u, dt) {
  if (u.slipin) return; // a fighter going aboard for a slip, or coming out of it (src/slipdock.js flies it)
  if (u.school && typeof campSchoolDroneAI === 'function' && campSchoolDroneAI(C, u, dt)) return; // a practice drone of Flight School holds or drifts and never fires (src/campschool.js)
  if (u.m3hold && typeof m3storyHold === 'function' && m3storyHold(C, u, dt)) return; // a ship Mission 3's story flies (src/m3story.js, play lane only)
  if (u.m2hold && typeof m2storyHold === 'function' && m2storyHold(C, u, dt)) return; // a ship Mission 2's story flies (the raiders that load ore and run, the runner: src/m2story.js, play lane only)
  if (u.duel && typeof campDuelAI === 'function' && campDuelAI(C, u, dt)) return; // a fighter of the duel, while he flies a fighter (src/campduel.js, CAMP.flags.duel)
  if (u.m1hold && typeof m1storyHold === 'function' && m1storyHold(C, u, dt)) return; // a ship that flies to the place the new story's hail gave it (src/m1story.js, play lane only)
  if (C.onefight && C.onefight.game && u.team === 'alien' && typeof campOneFightGameAI === 'function' && campOneFightGameAI(C, u, dt)) return; // the fold-in of the one-fight test (src/camponefight.js, CAMP.flags.fightfeel): an enemy fighter waiting off the field, or breaking off
  if (u.kind === 'tower') return campTowerAI(C, u, dt);
  if (u.kind === 'tender') return; // it holds still; its guns are campSupplyStep's
  if (u.kind === 'guard') return campGuardAI(C, u, dt);
  if (u.kind === 'freighter') return campConvoyAI(C, u, dt);
  if (u.kind === 'mother') return campMotherAI(C, u, dt);
  if (u.rival) return campRivalAI(C, u, dt); // a rival ship fights in phases (src/camprival.js)
  if (u.boat) return campTorpedoBoatAI(C, u, dt);
  if (u.faction === 'pirate') { campPirateAI(C, u, dt); if (!campAceFlew(C, u)) campFoeNose(u, dt); return; } // (foedog: the path follows the nose, src/campdogfight.js)
  if (u.team === 'neutral') return campTrafficAI(C, u, dt);
  if (u.team === 'alien') { campAlienAI(C, u, dt); if (!campAceFlew(C, u)) campFoeNose(u, dt); return; } // (ace flight, src/aceflight.js, has its own nose rule)
  return campWingAI(C, u, dt);
}
function campConvoyAI(C, u, dt) {
  if (u.rt) return campRouteFly(C, u, dt); // on a route (a fork in the road): src/camproute.js
  const d = campDist(u, u.dest), ang = Math.atan2(u.dest.y - u.y, u.dest.x - u.x);
  if (u.cid != null && u.lane > 0) C.lane[u.cid] = Math.max(C.lane[u.cid] || 0, Math.max(0, Math.min(1, 1 - (d - 90) / u.lane))); // how much of its road it has flown (the best it has done: the arrival removes the ship, the share stays)
  if (d < 90) { if (u.cid != null) C.lane[u.cid] = 1; C.delivered++; u.hp = 0; u.arrived = true; C.events.push({ type: 'arrive', x: u.x, y: u.y, id: u.id }); campSay(C, u.named ? 'camp.say.shiparrived' : 'camp.say.delivered', { name: campConvoyName(u) }); return; }
  if (u.cord && typeof campConvoyStep === 'function') return campConvoyStep(C, u, ang, dt); // under an order (Tuck in, Hold here, Run for it: src/campconvoy.js)
  const v = u.vmax * (typeof campQuickRoadK === 'function' ? campQuickRoadK(C, u) : 1);   // (THE ROAD TO THE FIGHT IS QUICK, src/campquickroad.js, CAMP.flags.quickroad: faster until the first hostile is near her; off: her own speed)
  u.rot = ang; u.vx = Math.cos(ang) * v; u.vy = Math.sin(ang) * v; u.x += u.vx * dt; u.y += u.vy * dt;
}

// an alien: goes for its goal (Earth, or a convoy), turns on whatever hits it for a few seconds, else on the nearest ship of yours that comes close
function campTowerAI(C, u, dt) { // a gun on a post: turns on the nearest of your ships inside its range and fires; the fighter the player flies, when it is inside the range, is the one it turns on, whatever is nearer (card space-game-fighter-job-32, BRIEF 8 proposal C; Troy, 26 Nov 2026: yes): a tower tracking it cannot fire at the cruiser
  const k = CAMP.tower, fl = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null, tgt = fl && campDist(fl, u) <= k.range ? fl : campNearest(C.ships.filter(s => s.team === 'earth' && s.hp > 0), u, k.range); if (!tgt) { u.onFlown = null; return; }
  const flown = !!C.cockpit && C.cockpit.id === tgt.id; // the ship the player flies: the gun turns and the shot flies faster (brief 7 decision 5), and aims ahead of it by `flownLead` of the lead the shot needs (card space-game-fighter-job-32: 0 aims where it is, as it always did)
  const lead = flown && k.flownLead ? campDist(tgt, u) / (k.bullet * k.flownSpeed) * k.flownLead : 0, aim = Math.atan2(tgt.y + (tgt.vy || 0) * lead - u.y, tgt.x + (tgt.vx || 0) * lead - u.x);
  u.rot = campRot(u.rot, aim, k.turn * (flown ? k.flownTurn : 1) * dt);
  if (!flown) u.onFlown = null; else if (u.onFlown !== tgt.id) { u.onFlown = tgt.id; if (k.flownDelay > 0) { u.armAt = C.t + k.flownDelay; C.events.push({ type: 'towertell', id: u.id, x: u.x, y: u.y, ms: k.flownDelay }); } } // it has just turned on the fighter you fly: the first shot is held back flownDelay ms, and the scene closes a ring on the tower for that long (card space-game-b12-c9-tower-delay)
  if (C.t > u.nextShot && !(flown && C.t < (u.armAt || 0)) && Math.abs(campWrap(aim - u.rot)) < 0.12) { u.nextShot = C.t + campBetween(C, k.delay[0], k.delay[1]); campBullet(C, u, u.rot, k.bullet * (flown ? k.flownSpeed : 1), k.damage * C.dmgS, 1900, 'alien', u.r); }
}
function campAlienAI(C, u, dt) {
  const def = u.def;
  if (C.onefight && typeof campOneFightRun === 'function' && campOneFightRun(C, u, dt)) return; // the one-fight feel test: a badly hurt raider runs (src/camponefight.js)
  if (u.runner && C.L.runner && C.carrier) { const dx = u.x - C.carrier.x, dy = u.y - C.carrier.y, d = Math.hypot(dx, dy) || 1; campSeek(u, u.x + dx / d * 1000, u.y + dy / d * 1000, dt); return; } // the guard that runs to call a group (campRunner): it flies straight away from the cruiser and does nothing else
  if (u.hold) { // a guard: it waits where it is until one of your ships comes within reach, then it is an ordinary alien
    if (!campNearest(C.ships.filter(s => s.team === 'earth' && s.hp > 0), u, def.engage * 0.9)) { const keep = Math.pow(0.5, dt); u.vx *= keep; u.vy *= keep; u.x += u.vx * dt; u.y += u.vy * dt; return; }
    u.hold = false;
  }
  let tgt = null;
  if (u.goal === 'relic' && C.relic && C.L.relic) return campRelicAlien(C, u, dt); // a wave sent at the relic holds the ring (below)
  if (u.hitBy && u.distractedUntil > C.t) { const h = C.by[u.hitBy]; if (h && h.hp > 0) tgt = h; }
  if (!tgt && u.goal && u.goal.indexOf('convoy:') === 0) { const f = C.by['freighter-' + u.goal.slice(7)]; if (f && f.hp > 0) tgt = f; }
  if (!tgt) { const near = campDogFoe(C, u, campNearest(C.ships.filter(s => s.team === 'earth' && s.hp > 0 && !campGateHides(C, s)), u, def.engage * 0.7)); if (near) { tgt = near; if (near !== C.carrier) u.lost = false; } } // one of your other ships in reach: it is on that ship (the carrier is the leash's: campPursuit)
  if (u.focus === 'carrier' && C.carrier && C.carrier.hp > 0) tgt = C.carrier; // a group a mission calls (a wave row's or a hunt's `focus`; card space-game-chunk16-22-fighter-gap, Troy: yes) goes for the cruiser itself: a ship of yours that flies past it, or hits it, does not draw it away (a flown fighter used to drag the called groups off the cruiser in 2.2)
  if (campPursuit(C, u, tgt)) { // it has lost you: it goes back to its post (a guard) or settles where it is and guards (the rest), and an Earth wave goes on to Earth
    if (!C.earth) { // no Earth here: a guard goes back to its post and holds there again; the rest come to rest where they are, out of it until the carrier comes within the leash again (campPursuit clears it)
      if (u.post && campDist(u, u.post) > 90) { campSeek(u, u.post.x, u.post.y, dt); return; }
      if (u.post) { u.hold = true; u.lost = false; return; }
      const gn = campGateNear(C, u, CAMP.gate.breakOff); if (gn) { const a = Math.atan2(u.y - gn.y, u.x - gn.x); campSeek(u, u.x + Math.cos(a) * 600, u.y + Math.sin(a) * 600, dt); return; } // it broke off at a gate's ring: it turns away from it, it does not sit at the edge (src/campgate.js)
      const keep = Math.pow(0.4, dt); u.vx *= keep; u.vy *= keep; u.x += u.vx * dt; u.y += u.vy * dt; return;
    }
    tgt = null; // Earth is its goal as it was
  }
  const isEarth = !tgt && !!C.earth; if (!tgt) tgt = C.earth || C.carrier; // nothing near and no Earth in this level: it comes for the carrier
  const dx = tgt.x - u.x, dy = tgt.y - u.y, dist = Math.hypot(dx, dy), target = Math.atan2(dy, dx), tv = isEarth ? { x: 0, y: 0 } : { x: tgt.vx || 0, y: tgt.vy || 0 };
  const ace = !isEarth && campAceTakes(C, u, tgt), dog = ace || (!isEarth && campDogOn(C, u, tgt)), m = ace ? campAceSteer(C, u, tgt, def.bullet * C.shot) : dog ? campDogSteer(C, u, tgt, def.bullet * C.shot) : campBreakSteer(C, u, campSteer(C, u, def, dist, target, u.vx - tv.x, u.vy - tv.y)); // a raider against a fighter is a dogfight (src/campdogfight.js); with the player's flown fighter on its tail it breaks (src/campbreak.js)
  const lead = !dog && !isEarth && m.fire && m.face === target ? campLeadAt(C, u, tgt, def.bullet * C.shot, target) : target; // at the fighter the player flies it aims where that fighter will be (src/campbreak.js campLeadAt); at the rest, where it is
  if (lead !== target) m.face = lead;
  if (ace) campAceMove(C, u, m, dt); else if (dog) campDogMove(C, u, m, dt); else if (campEnemyFlies(u)) campDogMove(C, u, { ang: m.ang, face: m.face, thrust: m.thrust == null ? 1 : m.thrust, snap: false }, dt); else campMove(u, m.ang, m.face, dt); // Enemy flight (src/campenemyfly.js): the hostile fighters fly with the engine along the nose, as the player's does
  if (m.fire && dist < def.range + (isEarth ? C.earth.r : 0) && C.t > u.nextShot && Math.abs(campWrap((dog ? m.aim : lead) - u.rot)) < def.aim) {
    u.nextShot = C.t + campFightGap(u, campBetween(C, def.shot[0], def.shot[1])) * (ace ? m.burst : 1);
    const n = def.spread || 1;
    for (let i = 0; i < n; i++) campBullet(C, u, u.rot + (i - (n - 1) / 2) * 0.17, def.bullet * C.shot, def.dmg * C.dmgS, 1800, 'alien', 14);
  }
}
// An alien of a wave sent at the RELIC (goal 'relic': mission 2.3; card space-game-23-waves-on-entry, Troy 26 Nov 2026). It flies to the relic's ring and holds it: it fights whatever of yours is within the relic row's `leash` px
// of the relic (the ship that hit it first, then the nearest, the cruiser among them) and nothing farther; with nothing of yours in the leash, or once it is itself outside it, it goes back to within `stand` px of the relic
// and waits there. So a fast ship cannot draw the wave off the ring (a fighter that kited the first wave 2 km away won the mission in 16 s while the cruiser sat on the ring): while one of them lives it is within the hold's
// clear radius or on its way back to it. It fires as every alien does.
function campRelicAlien(C, u, dt) {
  const def = u.def, R = C.relic, r = C.L.relic, leash = r.leash || 900, stand = r.stand || 260, mine = C.ships.filter(s => s.team === 'earth' && s.hp > 0 && campDist(s, R) <= leash);
  let tgt = null;
  if (campDist(u, R) <= leash) { // on the ring: the one that hit it, else the nearest of yours inside the leash
    if (u.hitBy && u.distractedUntil > C.t) { const h = C.by[u.hitBy]; if (h && h.hp > 0 && mine.indexOf(h) >= 0) tgt = h; }
    if (!tgt) tgt = campDogFoe(C, u, campNearest(mine, u, leash * 2)) || null;
    if (tgt && mine.indexOf(tgt) < 0) tgt = campNearest(mine, u, leash * 2) || null; // (a dogfight's partner that has left the leash is let go)
  }
  const out = campDist(u, R) > (tgt ? leash : stand); // not on the ring yet (it has just come, or a fight has carried it off): it flies in first, and fires on the way if its nose is on something
  let aim = u.rot;
  if (out) campSeek(u, R.x, R.y, dt);
  else if (!tgt) { const keep = Math.pow(0.4, dt); u.vx *= keep; u.vy *= keep; u.x += u.vx * dt; u.y += u.vy * dt; }
  if (!tgt) return;
  const dx = tgt.x - u.x, dy = tgt.y - u.y, dist = Math.hypot(dx, dy), target = Math.atan2(dy, dx), tv = { x: tgt.vx || 0, y: tgt.vy || 0 };
  let fire = true; aim = target;
  if (!out) { // on the ring: it fights as every alien does (a raider against a fighter is a dogfight)
    const ace = campAceIs(tgt) && campAceTakes(C, u, tgt), dog = ace || campDogOn(C, u, tgt), m = ace ? campAceSteer(C, u, tgt, def.bullet * C.shot) : dog ? campDogSteer(C, u, tgt, def.bullet * C.shot) : campSteer(C, u, def, dist, target, u.vx - tv.x, u.vy - tv.y);
    if (!dog && m.fire && m.face === target) { aim = campLeadAt(C, u, tgt, def.bullet * C.shot, target); m.face = aim; } // the flown fighter is led (src/campbreak.js campLeadAt)
    if (ace) campAceMove(C, u, m, dt); else if (dog) campDogMove(C, u, m, dt); else campMove(u, m.ang, m.face, dt);
    fire = !!m.fire; if (dog) aim = m.aim;
  }
  if (fire && dist < def.range && C.t > u.nextShot && Math.abs(campWrap(aim - u.rot)) < def.aim) {
    u.nextShot = C.t + campFightGap(u, campBetween(C, def.shot[0], def.shot[1]));
    const n = def.spread || 1;
    for (let i = 0; i < n; i++) campBullet(C, u, u.rot + (i - (n - 1) / 2) * 0.17, def.bullet * C.shot, def.dmg * C.dmgS, 1800, 'alien', 14);
  }
}
// THE GUARD THAT RUNS (a mission row's `runner`; card space-game-fighter-job-22, BRIEF 8 proposal C; Troy, 26 Nov 2026: yes). When `after` of the mission's guards are dead (2.2: six of seven) the last one runs: it flies for the call point
// away from the cruiser at its own speed and, when it is `far` px from the cruiser, has made its call, and the group of the wave row with `on: { runner: true }` comes (campWaveOn). ONLY THE FIGHTER THE PLAYER FLIES CAN STOP IT
// (card space-game-b12-c6-22-runner-stake, BRIEF 12 chunk 6; Troy, 27 Nov 2026: yes; before, the cruiser's turrets killed it in 24 of 24 median runs, at 140 to 570 px, and the group was never fought): while it runs the turrets and the pilots do not pick it (campFoes) and
// every hit but the flown fighter's does nothing (campHurt). Killed by that fighter first, the call is stopped for good: the group never comes, and 'wave:all' counts it as gone. Away, it makes the call and the group must be fought. If the guards are all dead before one could run, the call is not made either.
function campRunner(C) {
  const r = C.L.runner, R = C.runner || (C.runner = { id: '', called: false, off: false }); if (R.called || R.off || C.result) return;
  if (!R.id) {
    const live = C.ships.filter(u => u.guard && u.hp > 0);
    if (!live.length) { R.off = true; return; }
    if ((C.L.guards || []).length - live.length < r.after) return;
    const u = live[0]; R.id = u.id; R.at = C.t; u.runner = true; u.hold = false; u.rushK = r.rush || 1; u.fp = 1; campPaceShip(C, u); return; // (it runs at `rush` times its speed: out of the turrets' reach in a second or two, so only a ship close behind it can stop the call)
  }
  const u = C.by[R.id]; if (!u || u.hp <= 0) { R.off = true; return; }
  if (campDist(u, C.carrier) >= r.far || (r.within && C.t - R.at >= r.within * 1000)) { R.called = true; u.runner = false; u.rushK = 1; campPaceShip(C, u); } // the call is made: it is an ordinary guard again
}
// THE HUNTING PARTIES (a mission row's `hunt`; card space-game-b7-level2, the cloud's brief 7, decision 6; Troy, 26 Nov 2026: yes to the 2.1 party). A threat that comes to a player who does nothing: while the row's
// `until` (a wave's trigger: campWaveOn) is not true, a party comes for the cruiser from `from` every `every` seconds of the mission's clock, the first after `every`; party k has the row's `ships` and `more` of each kind
// k times over (2.1: 3 raiders and 2 drones, then 4 and 3, 5 and 4 ... no upper limit: a player who only sits is beaten in the end). Once `until` is true no more come, for good. A party's ships carry u.hunt (its number),
// not u.wave: the objective 'wave:all' counts them (they must be dead to win), a wave's own triggers do not, and they are not guards. `say` is said for the first party alone.
// 2.2 (Troy, 26 Nov 2026: yes): a patrol of 2 drones and a gunship from the north-east when no guard has died for 40 s, each two ships larger, `restart: 'guard'`, until every guard is dead.
function campHunt(C, sec) {
  const h = C.L.hunt, H = C.hunt || (C.hunt = { n: 0, last: 0, off: false }); if (H.off || C.result) return;
  if (campWaveOn(C, h.until)) { H.off = true; return; }
  if (h.restart === 'guard') { const alive = C.ships.filter(u => u.guard && u.hp > 0).length; if (H.alive != null && alive < H.alive) H.last = sec; H.alive = alive; } // each guard killed starts the wait again (2.2: the patrols come to a player who is not killing guards)
  if (sec - H.last < h.every * CAMP.time.waves) return;
  Object.keys(h.ships).forEach(kind => {
    for (let k = 0; k < h.ships[kind] + H.n * ((h.more || {})[kind] || 0); k++) { const a = campSpawn(C, kind, h.from[0] + campBetween(C, -300, 300), h.from[1] + campBetween(C, -300, 300)); if (a) { a.goal = 'carrier'; a.hunt = H.n; if (h.focus) a.focus = h.focus; a.rot = Math.atan2(C.carrier.y - a.y, C.carrier.x - a.x); } }
  });
  if (H.n === 0 && h.say) campSay(C, h.say, { n: 1 });
  H.n++; H.last = sec;
}
// pursuit: an alien that was on the carrier (it targeted it within the leash) and has been beyond the leash for loseAfter ms has lost it. Returns true while it has. A burn does it (every top speed is under the burn's,
// and the aliens' are all over the carrier's regular speed, so at regular speed nothing is lost); an alien that has never been near (it is coming from afar) is not lost, it has nothing to lose.
function campPursuit(C, u, tgt) {
  const K = CAMP.alien.pursuit, car = C.carrier; if (!K || !car || car.hp <= 0 || (tgt && tgt !== car)) return false;
  if (C.gates && C.gates.length && campQuiet(C, car) && (tgt === car || (!tgt && !C.earth))) { if (!u.lost) u.lostN = (u.lostN || 0) + 1; u.lost = true; u.seenAt = null; return true; } // the cruiser is in a gate's ring: a hostile that was after it has lost it, and breaks off (src/campgate.js); it hunts again when the cruiser leaves the ring (the leash rule below) // an alien fighting something else (a convoy, the ship that hit it, one of your ships in reach) is not chasing the carrier
  const d = campDist(u, car), onCar = tgt === car || (!tgt && !C.earth), leash = ((u.def && u.def.range) || 520) * K.leashOf; // with no Earth in the level an alien with nothing near comes for the carrier
  if (onCar && d <= leash) { u.seenAt = C.t; u.lost = false; return false; } // on the carrier and within the leash
  if (onCar && !u.lost && u.seenAt != null && u.ace && campAceOn() && C.t - u.ace.at < 200 && d <= leash * 1.6 && Math.hypot(car.vx, car.vy) < u.vmax * 0.75) { u.seenAt = C.t; return false; } // in ace flight it attacks in runs and swings wide between two of them: that is not a ship left behind (src/aceflight.js)
  if (u.lost) return true;
  if (u.seenAt == null || d <= leash || C.t - u.seenAt < K.loseAfter) return false;
  u.lost = true; u.seenAt = null; u.lostN = (u.lostN || 0) + 1; // lostN: how many times it has lost you
  if (C.t - (C.lostSayAt == null ? -1e9 : C.lostSayAt) >= K.sayEvery) { C.lostSayAt = C.t; campSay(C, 'camp.say.lost'); }
  return true;
}
// the mothership: it comes in toward Earth, stops at holdAt, fires volleys at your ships, and launches raiders
function campMotherAI(C, u, dt) {
  const k = CAMP.mother, home = campMissionPlace(C) || (C.earth ? C.earth : { x: 0, y: 0 }), toE = Math.atan2(home.y - u.y, home.x - u.x), dE = Math.hypot(u.x - home.x, u.y - home.y); // it comes in on the mission's place (Earth, else the origin)
  if (dE > k.holdAt) campMove(u, toE, toE, dt, 0.5); else { u.vx *= Math.pow(0.4, dt); u.vy *= Math.pow(0.4, dt); u.x += u.vx * dt; u.y += u.vy * dt; }
  const tgt = campNearest(C.ships.filter(s => s.team === 'earth' && s.hp > 0), u, k.range);
  if (tgt && C.t > u.nextShot) {
    u.nextShot = C.t + campBetween(C, k.delay[0], k.delay[1]);
    const aim = Math.atan2(tgt.y - u.y, tgt.x - u.x);
    for (let i = 0; i < k.shots; i++) campBullet(C, u, aim + (i - (k.shots - 1) / 2) * 0.14, k.bullet, k.damage * C.dmgS, 2400, 'alien', u.r);
  } else if (!tgt && dE < k.holdAt + 400 && C.t > u.nextShot && Math.hypot(u.x, u.y) < k.holdAt + 400) { // nothing of yours near: it shells Earth
    u.nextShot = C.t + campBetween(C, k.delay[0], k.delay[1]) * 1.5;
    for (let i = 0; i < k.shots; i++) campBullet(C, u, toE + (i - (k.shots - 1) / 2) * 0.1, k.bullet, k.damage * C.dmgS, 4000, 'alien', u.r);
  }
  if (C.t >= C.motherSpawn) {
    C.motherSpawn = C.t + k.spawnEvery;
    if (C.ships.filter(s => s.team === 'alien' && s.kind === 'raider' && s.fromMother && s.hp > 0).length < k.spawnMax) { const r = campSpawn(C, 'raider', u.x, u.y); if (r) { r.fromMother = true; r.goal = 'earth'; r.wave = u.wave; } }
  }
}

// a ship of yours, by its order (the fighters)
function campWingAI(C, u, dt) {
  if (typeof campAutoCollectWatch === 'function') campAutoCollectWatch(C, u); // (when this fighter's hull last fell: src/campautocollect.js)
  const k = CAMP[u.kind], c = C.carrier, o = u.order || { type: 'guard', at: { kind: 'carrier' } }, aliens = campFoes(C);
  let foe = null, home = null, anchor = c; // anchor: what the pilot guards (the leash is measured from it): the cruiser unless the guard order says another ship, a place or a point
  const towed = campTowSet(C, u, aliens); // a burn takes the wing with it (src/campnav.js has the rule): a ship with no hostile near is towed
  if (campRepairRun(C, u, dt)) return; // a fighter under 30 percent hull breaks off, flies home and lands to be mended, whatever its order (src/camprepair.js)
  if (o.type === 'recall') {
    if (campDist(u, c) < CAMP.bay.dockAt) { u.hp = 0; u.docked = true; C.bay.fighters++; C.events.push({ type: 'dock', id: u.id }); return; }
    return campWingHome(C, u, dt);
  }
  if (towed) { const s = campFlightSlot(C, u, c); return campStation(u, s, dt, campDist(u, s) > CAMP.flight.catchUp ? null : s.face); } // under a burn: in formation on the cruiser, at its speed, whatever the order (it is kept)
  if (o.type === 'attack') {
    foe = o.target && C.by[o.target] && C.by[o.target].hp > 0 ? C.by[o.target] : campFlightCover(C, u) || campDogFoe(C, u, campNearest(aliens, u)); // (a wingman covers its leader first: src/campflight.js) // a named alien is the order's; with none named, a fighter flies at its partner (src/campdogfight.js)
    if (!foe) home = typeof campFleetQOn === 'function' && campFleetQOn(C) ? campFlightSlot(C, u, c) : c; // nothing left to hit: back to the carrier's side (where the fleet orders are on, to his place beside her: they flew to her very middle and stood on her there, as if docked; Troy, 16 Dec 2026)
  } else if (o.type === 'escort') {
    const cv = C.by[o.target];
    if (!cv || cv.hp <= 0) { u.order = { type: 'guard', at: { kind: 'carrier' } }; return; }
    foe = campNearest(aliens, cv, 650); if (!foe) home = campFlightSlot(C, u, cv); // beside the convoy ship, in the squad's formation (src/campflight.js), not round it
  } else if (o.type === 'hold') { // (src/campwing.js) fly to the point and stay there: brake, turn to what is in range and fire
    const hp = o.at || c; if (campDist(u, hp) > CAMP.wing.holdAt) { const hw = typeof campRockSteerTo === 'function' ? campRockSteerTo(C, u, hp) : hp; return campSeek(u, hw.x, hw.y, dt); } // (round a rock on the way: src/camprocksteer.js)
    const fo = campNearest(aliens, u, k.range + 40), keep = Math.pow(0.04, dt); u.vx *= keep; u.vy *= keep; u.x += u.vx * dt; u.y += u.vy * dt;
    if (fo) { const face = Math.atan2(fo.y - u.y, fo.x - u.x); u.rot = campRot(u.rot, face, u.turn * dt * 2); campWingFire(C, u, k, fo, campDist(u, fo), face, true); }
    return;
  } else if (o.type === 'fetch') { // (src/campwing.js) fly over the ore or the cache (a ship of ours takes what it touches), fighting what comes within 320 px; when it is gone, back to guarding the carrier
    const ft = campWingLive(C, o.tg); if (!ft || (ft.kind === 'cache' && C.caches[+String(ft.id).slice(6)] && C.caches[+String(ft.id).slice(6)].got)) { u.order = { type: 'guard', at: { kind: 'carrier' } }; return; }
    foe = campNearest(aliens, u, 320); if (!foe) home = ft;
  } else if (o.type === 'mine') { // fight what comes within 320 px; else take a chunk or a wreck lying about, or cut the nearest rock (a laser from the ship); with none, wait beside the carrier in formation for more
    foe = campNearest(aliens, u, 320);
    const safe = r => !aliens.some(a => campDist(a, r) < CAMP.ore.danger), want = o.target ? C.rocks.find(r => r.id === o.target && r.hp > 0) || C.pickups.find(q => q.id === o.target) : null; // a rock or ore named by the order, while it is there
    const pk = want ? (C.pickups.indexOf(want) >= 0 ? want : null) : campNearest(C.pickups.filter(safe), u), rk = want ? (C.pickups.indexOf(want) >= 0 ? null : want) : campNearest(C.rocks.filter(r => r.hp > 0 && safe(r)), u);
    if (!foe) {
      if (pk && (!rk || campDist(pk, u) <= campDist(rk, u) + 150)) home = pk; // ore lying about first: fly over it
      else if (rk) { // a rock: go to the laser's hold distance from it and cut it
        const dx = u.x - rk.x, dy = u.y - rk.y, d = Math.hypot(dx, dy) || 1, L = CAMP.laser;
        home = { x: rk.x + dx / d * L.hold, y: rk.y + dy / d * L.hold, vx: 0, vy: 0 };
        if (d - rk.r <= L.range) { campRockHit(C, rk, L.dps * (u.str || 1) * (C.dt || CAMP.step)); C.laserNow.push({ from: u.id, to: rk.id, kind: 'rock' }); u.rot = campRot(u.rot, Math.atan2(rk.y - u.y, rk.x - u.x), 0.4); C.events.push({ type: 'laser', src: 'drone', id: u.id, x: u.x, y: u.y, tx: rk.x + dx / d * rk.r * 0.6, ty: rk.y + dy / d * rk.r * 0.6, rock: rk.id }); }
      } else home = campFlightSlot(C, u, c); // nothing to mine: beside the cruiser, in formation (it was a circle round it)
    }
  } else { // guard: a flight holds its slots beside a point (the carrier, a place, a convoy; src/campflight.js); an alien that comes within reach of it, or of this ship, is fought, and the flight flies back to its slots when it is gone
    const at = o.at || { kind: 'carrier' }, p = at.kind === 'carrier' ? c : at.kind === 'place' ? campPlaces(C.level)[at.id] : at.kind === 'point' ? at : at.kind === 'anomaly' ? (C.anoms || []).find(a => 'anom:' + a.id === at.id) || c : C.by[at.id] || c; // an anomaly: the squad flies to it (src/campanomaly.js)
    anchor = p;
    foe = campNearest(aliens, p, CAMP.flight.reach) || campNearest(aliens, u, CAMP.flight.self); if (foe) foe = campDogFoe(C, u, foe, 1000); foe = campFlightCover(C, u) || foe; // a wingman covers its leader first (src/campflight.js) // a partner within reach is the one it fights
    if (o.word && foe && typeof campNumWordFoe === 'function') foe = campNumWordFoe(C, u, p, foe); // an order of the number keys is the player's word: he fights what is at what he guards, and does not stay out in a fight of his own (src/campnumkeys.js)
    if (!foe) home = (typeof campAutoCollect === 'function' && campAutoCollect(C, u, aliens, p)) || campFlightSlot(C, u, p); // no threat: ore a dead ship left, if it is near and no one is shooting (src/campautocollect.js), else hold the slot beside what is guarded, at its speed and heading (src/campflight.js); it was a circle round it
  }
  if (foe && CAMP.flight.leash > 0 && (o.type === 'guard' || (o.type === 'attack' && foe.running)) && campDist(u, anchor) > CAMP.flight.leash) { // THE LEASH (CAMP.flight.leash): too far from what it guards, after a runner (any order that attacks) or a foe a guarding pilot picked itself: break off and fly back to the place. A pilot ordered to attack keeps after any foe that is still fighting, named or picked, however far (it is sent at the pirates at a miner 3,000 px from the cruiser)
    foe = null; home = campFlightSlot(C, u, anchor);
    if (o.type === 'attack') u.order = { type: 'guard', at: { kind: 'carrier' } }; // the attack order was on a runner: it is over, or it would send the pilot out again the next frame
  }
  if (C.onefight && typeof campOneFightWingFoe === 'function') { foe = campOneFightWingFoe(C, u, foe, anchor); if (!foe && !home) home = campFlightSlot(C, u, anchor); } // the one-fight feel test: with the cover on a wingman fights only a raider that is on him (src/camponefight.js)
  if (foe && (o.type === 'attack' || o.type === 'guard' || o.type === 'escort')) foe = o.word && o.type === 'guard' ? foe : campAceCover(C, u, foe); // a hostile on a friend's tail goes first, when the order names no target (src/aceflight.js)
  if (foe) {
    const dx = foe.x - u.x, dy = foe.y - u.y, dist = Math.hypot(dx, dy), target = Math.atan2(dy, dx);
    const ace = campAceTakes(C, u, foe), dog = ace || campDogOn(C, u, foe), m = ace ? campAceSteer(C, u, foe, k.bullet * C.shot) : dog ? campDogSteer(C, u, foe, k.bullet * C.shot) : campStrafe(C, u, foe, dist, target); // a duel is flown as a dogfight (src/campdogfight.js), a bigger ship is strafed in runs (src/campflight.js), neither goes round it
    if (ace) campAceMove(C, u, m, dt); else if (dog) campDogMove(C, u, m, dt); else campMove(u, m.ang, m.face, dt, m.thrust);
    if (campWingFire(C, u, k, foe, dist, dog ? m.aim : target, m.fire) && m.burst) u.nextShot = C.t + (u.nextShot - C.t) * m.burst; // the guns fire in a burst on a run in
    u.move = u.move || null;
  } else if (home) { if (typeof campRockSteerTo === 'function') home = campRockSteerTo(C, u, home); /* (round a rock on the way: src/camprocksteer.js) */ if (campAceHome(C, u, home, dt)) return; if (home.fly) campStation(u, home, dt, campDist(u, home) > CAMP.flight.catchUp ? null : home.face); else campSeek(u, home.x + (home.vx || 0) * 0.2, home.y + (home.vy || 0) * 0.2, dt); } // a slot of a flight is flown to at its own speed, the nose its way
}

// one shot of a fighter, if it may fire, the gun is on the target and in range
function campWingFire(C, u, k, foe, dist, target, may) {
  if (!(may && dist < k.range + (foe.r || 0) && C.t > u.nextShot && Math.abs(campWrap(target - u.rot)) < k.aim)) return false;
  const hg = typeof campHurtGunK === 'function' ? campHurtGunK(C, u) : 1; if (hg > 1 && campHurtGunDead(C, u)) return false; // the fighter he flies, hurt, while a click order flies it (src/camphurt.js): the same slow and failing gun; nobody else's (1)
  u.nextShot = C.t + campFightGap(u, campBetween(C, k.delay[0], k.delay[1])) * hg;
  campBullet(C, u, u.rot, k.bullet * C.shot, k.damage * (u.str || 1), 1400, 'earth', 14); C.events.push({ type: 'wingshot', x: u.x, y: u.y, kind: u.kind, id: u.id }); // the wing's gun has a sound of its own (the scene scales it by the distance)
  return true;
}

// home to the cruiser: the way to a point (a ship on its way to land), and under a burn, to the cruiser's own velocity too, so that it can land on it (src/campaign.js campTowSet)
function campWingHome(C, u, dt) { const c = C.carrier, w = u.tow > 1 || typeof campRockSteerTo !== 'function' ? c : campRockSteerTo(C, u, c); return u.tow > 1 ? campStation(u, { x: c.x, y: c.y, vx: c.vx, vy: c.vy }, dt) : campSeek(u, w.x, w.y, dt); } // (round a rock on the way home: src/camprocksteer.js)
// fly to a place and take its velocity (the formation): the ship's wish is the place's own velocity plus the way to it
function campStation(u, p, dt, face) {
  const dx = p.x - u.x, dy = p.y - u.y, d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), want = Math.min(u.vmax, d * 1.6);
  const vx = (p.vx || 0) + Math.cos(ang) * want, vy = (p.vy || 0) + Math.sin(ang) * want, ex = vx - u.vx, ey = vy - u.vy;
  campMove(u, Math.atan2(ey, ex), face == null ? (d > 40 ? ang : u.rot) : face, dt, Math.min(1, Math.hypot(ex, ey) / 120));
}

// shots fly and hit: a step of a shot is tested against the circle it crosses, so a fast shot cannot skip a small ship
function campBullets(C, dt) {
  const alive = C.ships.filter(u => u.hp > 0), el = alive.filter(u => u.team === 'earth' || u.team === 'neutral'), al = alive.filter(u => u.team === 'alien'); // el: what the hostile side's shots can hit (yours and the neutrals); a neutral's own shots, like yours, hit the hostile side
  C.bullets.forEach(b => {
    if (b.dead) return;
    if (typeof campAimSteer === 'function') campAimSteer(C, b, dt); // his bolts curve gently to the selected target (src/campaimassist.js; off at 0)
    const px = b.x, py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 1000;
    if (b.life <= 0) { b.dead = true; return; }
    if (C.gates && C.gates.length && campQuietCross(C, px, py, b.x, b.y)) { b.dead = true; campGateSpark(C, b.x, b.y); return; } // a shot from outside dies at the ring (src/campgate.js)
    const targets = b.team === 'earth' || b.team === 'neutral' ? al : el;
    for (const u of targets) {
      if (u.hp <= 0) continue;
      if (campSegHit(px, py, b.x, b.y, u.x, u.y, u.r + 2 + (typeof campAimForgive === 'function' ? campAimForgive(C, b, u) : 0))) { // (his bolts hit the selected enemy a little wide: src/campaimassist.js)
        if (b.beam) { b.hit = b.hit || {}; if (b.hit[u.id]) continue; b.hit[u.id] = true; } // a beam goes through every ship in its line, but hurts each one once (it hurt a big one every step it was inside: 21 times as much on the mothership)
        if (b.tier > 1) C.events.push({ type: 'ladderhit', x: b.x, y: b.y, tier: b.tier }); // a ladder shot's hit spark (src/campladderdraw.js)
        campHurt(C, u, (u.kind === 'tower' && C.cockpit && b.from === C.cockpit.id && CAMP.cockpit.towerK ? b.dmg * CAMP.cockpit.towerK : b.dmg) * (C.onefight ? (C.onefight.shot = b, 1) : 1) * (b.fac === 'pirate' && typeof campToughDmg === 'function' ? campToughDmg(C, b, u) : 1) * (b.fac === 'pirate' && typeof campHardDmg === 'function' ? campHardDmg(C, b, u) : 1) * (b.fac === 'pirate' && typeof campHarderDmg === 'function' ? campHarderDmg(C, b, u) : 1), b.from, Math.atan2(-b.vy, -b.vx)); if (!b.beam) { b.dead = true; return; } // (the angle: the way the shot came from, for the shield's arc) // (the fighter the player flies cuts a tower down `towerK` times as fast: card space-game-fighter-job-33)
      }
    }
    if (C.torpedoes && C.torpedoes.length && (b.team === 'earth' || b.team === 'neutral') && campTorpedoShot(C, b, px, py)) return; // a torpedo in the way (src/camptorpedo.js)
    if (C.earth && b.team === 'alien' && campSegHit(px, py, b.x, b.y, C.earth.x, C.earth.y, C.earth.r)) { // Earth is hit (a level with no Earth has none to hit)
      b.dead = true; if (!C.god) C.earth.shield -= b.dmg * CAMP.alien.earthDamage; C.earth.hitAt = C.t; C.events.push({ type: 'earthhit', x: b.x, y: b.y }); // god mode (a debug key, src/campdebug.js): Earth's shield does not fall either
      if (C.earth.shield <= 0) { C.earth.shield = 0; if (C.earth.loseWhy === 'base') campEnd(C, 'lost', 'base'); else campEnd(C, 'lost', 'earth'); }
    }
  });
  C.bullets = C.bullets.filter(b => !b.dead);
}

// ---------- the missile launcher (card space-game-campaign-missiles; the numbers are CAMP.missile) ----------
// C.missiles is the magazine: a plain number. It does NOT fill itself: a missile is built for CAMP.missile.cost ore, by itself at 0 and one more for each press of R (src/campmissilebuild.js); campMissileAdd (the loot) can fill it up to `max`.
// A missile goes for its target, turning at most `turn` rad/s; when the target is gone it takes the mothership or the nearest big ship in reach, else it flies on until its fuel is out.
// Its fuze goes off near a big ship (never a raider or a drone on the way) OR near the ship it was fired at, whatever its size (card space-game-missiles-miss: a missile fired at a raider or a skiff flew through it and never went off: 0 hits in 10), and every alien within `blast` is hurt: a big ship `big`, any other `small`.
const campBig = u => CAMP.missile.bigKinds.indexOf(u.kind) >= 0;
function campMissileTarget(C, from) { // the mothership if it is in reach, else the nearest big alien in reach (of `from`: the ship he flies, the cruiser unless he holds a fighter's stick: card space-game-fly-fighter-l4; a missile in flight asks from itself)
  const p = from || campEye(C), big = campAliens(C).filter(u => campBig(u) && campDist(u, p) <= CAMP.missile.lock);
  return big.find(u => u.kind === 'mother') || (typeof campTorpedoLock === 'function' && campTorpedoLock(C, p)) || campNearest(big, p) || null; // a torpedo inside torp.lock goes before the nearest big ship (src/camptorpedo.js)
}
function campFire(C, tg) { // one missile out of the tube: the magazine is a missile less, the launcher cycles (it leaves the ship he flies: the cruiser, or the fighter whose stick he holds, card space-game-fly-fighter-l4)
  const k = CAMP.missile, c = C.fqFire ? C.carrier : campEye(C); // (C.fqFire: the fleet orders' cruiser fires its own missile, from the cruiser even while he flies Hale; src/campfleetq.js)
  if (C.gates && C.gates.length && campQuiet(C, c)) { campGateNo(C); return null; } // nothing fires in a gate's ring, a missile either (src/campgate.js)
  (C.keysUsed || (C.keysUsed = {})).missile = true; // a missile has been fired: the key row's teaching chip for Z goes quiet (src/campteach.js, card space-game-b10-c8-teach-z)
  C.missiles--; C.nextRocket = C.t + k.delay; // (the magazine does not fill itself any more: at 0 the ship builds one for ore, R builds the rack; src/campmissilebuild.js)
  const m = { id: 'missile-' + (++C.rocketId), x: c.x + Math.cos(c.rot) * c.r, y: c.y + Math.sin(c.rot) * c.r, rot: c.rot, sp: k.launch, vx: 0, vy: 0, life: k.life, target: tg ? tg.id : '' };
  C.rockets.push(m); C.events.push({ type: 'missile', x: m.x, y: m.y, id: m.id });
  return m;
}
function campMissileAdd(C, n) { // the ore code: n more missiles into the magazine, up to `max`; how many went in
  const k = CAMP.missile, was = C.missiles; C.missiles = Math.max(0, Math.min(k.max, was + Math.floor(n || 0)));
  return C.missiles - was; // (a build already paid for goes on and lands in the rack: campMissileStep)
}
function campMissiles(C, dt) {
  const k = CAMP.missile;
  campMissileStep(C); // the build and the rack: a missile costs ore, and the magazine does not fill itself (card space-game-missiles-cost-ore; src/campmissilebuild.js)
  C.rockets.forEach(m => {
    if (m.dead) return;
    m.life -= dt * 1000;
    let tg = m.target ? C.by[m.target] : null;
    if (!tg || tg.hp <= 0) { tg = campMissileTarget(C, m); m.target = tg ? tg.id : ''; }
    if (tg) m.rot = campRot(m.rot, Math.atan2(tg.y - m.y, tg.x - m.x), k.turn * dt);
    m.sp = Math.min(k.speed, m.sp + k.accel * dt); m.vx = Math.cos(m.rot) * m.sp; m.vy = Math.sin(m.rot) * m.sp;
    const px = m.x, py = m.y; m.x += m.vx * dt; m.y += m.vy * dt;
    if (C.gates && C.gates.length && campQuietCross(C, px, py, m.x, m.y)) { m.dead = true; campGateSpark(C, m.x, m.y); C.events.push({ type: 'mfizzle', x: m.x, y: m.y, id: m.id }); return; } // its fuze fails at the ring (src/campgate.js)
    const hit = C.ships.find(u => u.team === 'alien' && u.hp > 0 && (campBig(u) || u.id === m.target) && campSegHit(px, py, m.x, m.y, u.x, u.y, u.r + k.fuze)) || (C.torpedoes && C.torpedoes.length ? campTorpedoFuze(C, px, py, m) : null); // a torpedo sets the fuze off too
    if (hit) { // it goes off: everything near it is hurt, a big ship most
      m.dead = true; C.events.push({ type: 'mboom', x: m.x, y: m.y, r: k.blast });
      campAliens(C).forEach(u => { if (campDist(u, m) <= k.blast + u.r) campHurt(C, u, campBig(u) ? k.big : k.small, C.carrier.id); });
      if (C.torpedoes && C.torpedoes.length) campTorpedoBlast(C, m, k.blast, k.big); // a torpedo in the blast is gone
    } else if (m.life <= 0) { m.dead = true; C.events.push({ type: 'mfizzle', x: m.x, y: m.y, id: m.id }); }
  });
  C.rockets = C.rockets.filter(m => !m.dead);
}

// ---------- tech, story and the save ----------
function campTechChoices(level, P) { return Object.keys(CAMP.tech).filter(id => CAMP.tech[id].after === level && (id !== 'blink' || (typeof CAMP_BLINK === 'undefined' || CAMP_BLINK.on))).concat(P ? campAnomTechs(P.found, P.techs) : []); } // the level's own, then the items looted from the cloaked caches that are not picked yet (src/campanomaly.js)
function campPick(P, id) {
  if (!campIsTech(id) || P.techs.indexOf(id) >= 0) return false;
  P.techs.push(id); return true;
}
// the story lines of a level, before or after it. revealed: the ending has been seen (the saved flag), so a level that has lines of its own for it (camp.lN.when.r.n) says those instead
function campStory(level, when, revealed) {
  const out = [], has = k => Object.prototype.hasOwnProperty.call(UI_TEXT, k), base = 'camp.l' + level + '.' + when + '.', pre = revealed && has(base + 'r.1') ? base + 'r.' : base;
  for (let n = 1; n <= 6; n++) if (has(pre + n)) out.push(uiText(pre + n));
  return out;
}
// SPOILER (card space-game-campaign-outpost-reveal): level 3 is an outpost, not their home world, and the player finds out only after winning. campReveal(true) gives the level and its place their
// true names (CAMP.levels[3].reveal), campReveal(false) the old ones; the scene calls it from the saved flag when it starts and when the ending shows. Nothing before the flag says outpost.
function campReveal(on) {
  const L = CAMP.levels[3], R = L && L.reveal; if (!R || !L.places || !L.places.home) return false;
  if (!R.was) R.was = { name: L.name, place: L.places.home.name };
  L.name = on ? R.name : R.was.name; L.places.home.name = on ? R.place : R.was.place;
  return !!on;
}
// the ending's lines (content/text/campaign-reveal.md): this is not their home, the war is not over, the star the data points to
function campEnding() {
  const R = (CAMP.levels[3] && CAMP.levels[3].reveal) || {};
  return [uiText('camp.end.1'), uiText('camp.end.2'), uiText('camp.end.3', { star: R.star || '' })];
}
function campProgressNew() { return { level: 1, mission: 0, levelDone: 0, techs: [], found: [], ore: CAMP.ore.start, credits: 0, bonus: { fighters: 0 }, results: {}, revealed: false }; } // level and mission: the next one to fly; ore: carried into the next level; bonus: the extra ships the Earth refit bought for it; results: { '<level>.<mission>': { score, bonuses: [ids], t, hull, lost, tries } }, one for each mission flown (the best score is kept)
const campResultKey = (level, i) => level + '.' + ((i | 0) + 1);
// THE MISSION JUST FLOWN (Troy, 18 Dec 2026: he flew 1.1 again with 1.1 to 1.3 done, and the ready room praised a "clean run" and pointed at 2.1): which mission was won last IN THIS VISIT to the page, its result key ('1.1'), or ''. Kept in memory only, never in the save:
// a page opened cold has none (the room and the board are then as the save says). Set where a result is kept (campMissionDone, campReplayDone), forgotten when the title's Campaign door is taken (campaignStart, walkGo 'start').
// The ready room's line (src/storyfix.js) and the mission it offers next (src/camphub.js campHubNext) ask it.
const CAMPFLOWN = { key: '' };
const campFlownKey = () => CAMPFLOWN.key;
function campFlownSet(level, i) { CAMPFLOWN.key = level > 0 && i >= 0 ? campResultKey(level, i) : ''; return CAMPFLOWN.key; }
function campFlownClear() { CAMPFLOWN.key = ''; }
// a tech id: a key of the CAMP.tech table itself (a bare CAMP.tech[id] also answers for constructor, toString, __proto__: names a hand-edited save or an address can carry)
const campIsTech = t => typeof t === 'string' && Object.prototype.hasOwnProperty.call(CAMP.tech, t);
function campProgressLoad() {
  const P = campProgressNew();
  campTry(() => {
    const raw = JSON.parse(localStorage.getItem(CAMP.store) || 'null'); if (!raw || typeof raw !== 'object') return;
    if (Number.isInteger(raw.level) && raw.level >= 1 && raw.level <= 9) P.level = raw.level;
    if (Number.isInteger(raw.mission) && raw.mission >= 0 && raw.mission < 9) P.mission = raw.mission;
    if (Number.isInteger(raw.levelDone) && raw.levelDone >= 0 && raw.levelDone < 9) P.levelDone = raw.levelDone; // the level whose last mission is won and whose story and pick are not done yet (a tab closed at the pick)
    if (Array.isArray(raw.techs)) raw.techs.forEach(t => { if (campIsTech(t) && P.techs.indexOf(t) < 0) P.techs.push(t); });
    if (Array.isArray(raw.found)) raw.found.slice(0, 99).forEach(k => { if (typeof k === 'string' && /^[1-9]\.[a-z0-9]{1,16}$/.test(k) && P.found.indexOf(k) < 0) P.found.push(k); }); // the cloaked caches looted: '<level>.<id>'
    if (Number.isFinite(raw.credits) && raw.credits > 0) P.credits = Math.floor(raw.credits); // credits: what the outposts paid for ore, no cap (card space-game-credits-apart-from-ore)
    if (Number.isFinite(raw.ore)) { const ore = Math.max(0, Math.floor(raw.ore)); P.ore = Math.min(CAMP.ore.cap, ore); P.credits += ore - P.ore; } // the store holds CAMP.ore.cap; what an OLD save has over it was the cash of a sale (saved as ore, and cut here until this card): it becomes credits, nothing is lost
    P.revealed = raw.revealed === true; // the ending has been seen (SPOILER: campReveal)
    if (raw.bonus && typeof raw.bonus === 'object') { const b = x => Number.isInteger(x) ? Math.max(0, Math.min(CAMP.refit.most, x)) : 0; P.bonus = { fighters: Math.min(CAMP.refit.most, b(raw.bonus.fighters) + b(raw.bonus.escorts)) }; } // an escort bought before card space-game-cut-escorts is a fighter now
    if (raw.results && typeof raw.results === 'object') Object.keys(raw.results).slice(0, 40).forEach(k => { const r = raw.results[k]; if (/^[1-9]\.[1-9]$/.test(k) && r && Number.isFinite(r.score)) P.results[k] = { score: Math.max(0, Math.min(99999, Math.floor(r.score))), bonuses: Array.isArray(r.bonuses) ? r.bonuses.filter(x => typeof x === 'string').slice(0, 6).map(x => x.slice(0, 24)) : [], t: Math.max(0, r.t | 0), hull: Math.max(0, r.hull | 0), lost: Math.max(0, r.lost | 0), tries: Math.max(1, Math.min(99, r.tries | 0 || 1)), replays: Math.max(0, Math.min(999, r.replays | 0)) }; if (Number.isInteger(r.rank) && r.rank >= 0 && r.rank < 12) P.results[k].rank = r.rank; }); // replays: how many times it was flown again (card space-game-campaign-replay); rank: the rank the best run gave, an index (the ranks card)
  }, 0);
  if (P.mission >= campMissions(P.level).length) P.mission = 0;
  if (typeof storyjoinResume === 'function') storyjoinResume(P); // the new story, joined past Mission 3: a save that stood at its old end goes on to the next mission (src/storyjoin.js, play lane only)
  if (typeof campFeatureOn === 'function' && campFeatureOn('onenext')) campProgressFirst(P); // (below: the save never stands past a mission that has not been flown; the switch is src/feat_onenext.js)
  return P;
}
// THE NEXT MISSION IS THE FIRST ONE NEVER FLOWN (Troy, 27 Dec 2026, after 1.2 on a save that stood at level 2: "i cant get to 1.3 using the mission board ... not sure if its the right one").
// A save can stand PAST a mission that has no result: missions were joined on under it (1.4 and 1.5 came into level 1 on 17 Dec, under saves that had left level 1 when it had three), a level
// was won when it was shorter (levelDone on a level that has more missions now), or the tune kit skipped a level. The board then showed those missions as SKIPPED behind a later level's NEXT.
// The rule, at every load: the save stands on the FIRST mission in story order, up to where it stood, that has no result. Nothing is taken away: every result, the ore, the techs and the
// credits stay, and a mission flown further on is still on the board to fly again. A save with nothing unflown behind it is not touched. true when the save moved.
// SWITCH  CAMP.flags.onenext (src/feat_onenext.js: on for a player, ?onenext=0 for the save as it stands; off in a node suite that does not ask, so the suites' hand-made saves load as they were written).
function campProgressFirst(P) {
  if (!P || !P.results || typeof P.results !== 'object') return false;
  const here = P.level | 0, won = (P.levelDone | 0) === here, rows = l => (CAMP.levels[l] && CAMP.levels[l].missions && CAMP.levels[l].missions.length ? campMissions(l).length : 0); // (a level with no mission rows keeps no results: never looked at)
  for (let l = 1; l <= here; l++) {
    const n = l < here || won ? rows(l) : Math.min(rows(l), P.mission | 0);
    for (let i = 0; i < n; i++) if (!P.results[campResultKey(l, i)]) { P.level = l; P.mission = i; P.levelDone = 0; return true; }
  }
  return false;
}
function campProgressSave(P) { if (typeof CAMPQUICK === 'object' && CAMPQUICK.noSave) return; /* a quick Mission 1 (src/campquick.js) writes nothing */ campTry(() => localStorage.setItem(CAMP.store, JSON.stringify({ level: P.level, mission: P.mission | 0, levelDone: P.levelDone | 0, techs: P.techs, found: P.found || [], ore: P.ore | 0, credits: Math.max(0, Math.floor(P.credits || 0)), bonus: P.bonus, results: P.results || {}, revealed: P.revealed === undefined ? campProgressLoad().revealed : P.revealed === true })), 0); } // revealed: the ending has been seen (SPOILER: campReveal)
// a mission won: its result is kept (the best score, how many tries), and the mission to fly next moves on. Answers { levelDone }: true when it was the last mission of its level (the caller goes to the level's story and refit, then the next level)
function campMissionDone(P, level, i, sc) {
  const k = campResultKey(level, i), old = P.results[k], res = { score: sc.score, bonuses: sc.bonuses.filter(b => b.ok).map(b => b.id), t: sc.t, hull: sc.hullLeft, lost: sc.shipsLost, tries: (old ? old.tries : 0) + 1 };
  if (old && old.score > res.score) { res.score = old.score; res.bonuses = old.bonuses; res.t = old.t; res.hull = old.hull; res.lost = old.lost; if (old.rank != null) res.rank = old.rank; }
  if (old && old.replays) res.replays = old.replays;
  P.results[k] = res; campFlownSet(level, i); if (res.rank == null && typeof campRank === 'function') res.rank = campRank(P).i; // the rank this mission's best run gave (the ranks card: the points are the sum of the best scores)
  const last = i + 1 >= campMissions(level).length;
  if (!last) { P.level = level; P.mission = i + 1; } else { P.mission = 0; P.levelDone = level; } // the level's last mission: the next launch shows its story and the pick (until the scene's next() moves the level on)
  return { levelDone: last };
}
// a mission flown AGAIN (card space-game-campaign-replay; Troy: "it would be nice to be able to replay the missions completed"). The result keeps the BEST of the runs, the bonus objectives found are every one any run met,
// and the progress does not move: the level and the mission to fly next stay where they are, the story is not told again. The ranks' points are the sum of the best scores, so a replay raises them only by what it beat the old
// best by. Answers { old: the best before, now: this run's score, best, improved, found: bonus ids new to the mission }.
function campReplayDone(P, level, i, sc) {
  const k = campResultKey(level, i), old = P.results[k], oldBest = old ? old.score : 0, met = sc.bonuses.filter(b => b.ok).map(b => b.id), had = old ? old.bonuses : [];
  const order = (campMissionRow(level, i).bonus || []).map(b => b.id), all = had.concat(met.filter(x => had.indexOf(x) < 0)), bonuses = order.filter(id => all.indexOf(id) >= 0).concat(all.filter(id => order.indexOf(id) < 0)).slice(0, 6);
  const improved = !old || sc.score > old.score, res = improved ? { score: sc.score, bonuses, t: sc.t, hull: sc.hullLeft, lost: sc.shipsLost, tries: old ? old.tries : 1, replays: (old ? old.replays | 0 : 0) + 1 }
    : { score: old.score, bonuses, t: old.t, hull: old.hull, lost: old.lost, tries: old.tries, replays: (old.replays | 0) + 1 };
  if (old && old.rank != null && !improved) res.rank = old.rank;
  P.results[k] = res; campFlownSet(level, i); if (improved && typeof campRank === 'function') res.rank = campRank(P).i;
  return { old: oldBest, now: sc.score, best: res.score, improved: !!old && improved, first: !old, found: met.filter(x => had.indexOf(x) < 0) };
}
// a mission tried and lost: the tries count (the mission is flown again; the level is not lost)
function campMissionTried(P, level, i) { const k = campResultKey(level, i); if (P.results[k]) P.results[k].tries++; }

// ---------- missions: objectives, bonus objectives, score ----------
// Objectives are data (a mission row's `objectives`): { type: 'scan', points: [{ at, r, secs }], scout } (any ship of yours within r of each point for secs, in all; scout: seconds, a fighter of yours within a ring's r plus that many seconds of its top speed REVEALS the wave the ring will call, src/campscout.js), { type: 'deliver', n } (n haulers reach their place),
// { type: 'kill', what: 'mother' | 'towers' | 'guards' | 'wave:<i>' }, { type: 'hold', secs } (the defended place stands that long), { type: 'relic' } (the relic ring held), { type: 'caches', n }, { type: 'clear' }
// (every wave has come and no alien is alive). All met: the mission is won. campObjectives(C) is each one's state; a mission with none is won by the old rule (docs/CAMPAIGN.md, Missions).
function campObjectives(C) {
  return (C.L.objectives || []).map((o, i) => {
    let got = 0, need = 1, aboard = 0; // aboard: the ore in the store toward a sale (card space-game-12-goal-sold-aboard: the HUD's meter shows it as a faint fill after the ore sold; the count stays the ore SOLD, and the rule is on `got`)
    if (o.type === 'scan') { need = C.scan.length; got = C.scan.filter(p => p.got).length; }
    else if (o.type === 'deliver') { need = o.n; got = C.delivered >= o.n && !campConvoys(C).length && C.L.convoys.every((cv, k) => C.convoys[k].started) ? o.n : Math.min(C.delivered, o.n - 1); } // done when n have arrived and no hauler is still flying or waiting to leave (so a bonus for delivering them all can be earned)
    else if (o.type === 'kill') {
      if (o.what === 'mother') got = C.flags.mother ? 1 : 0;
      else if (o.what === 'towers') got = C.flags.towers ? 1 : 0;
      else if (o.what === 'guards') got = C.guardsStart && !C.ships.some(u => u.guard && u.hp > 0) ? 1 : 0;
      else if (/^rival:/.test(o.what)) got = campRivalDone(C, o.what.slice(6)) ? 1 : 0; // the rival is dead or has got away (src/camprival.js)
      else if (o.what === 'wave:all') got = C.waves.length && C.waves.every((w, k) => w.started || (C.runner && C.runner.off && C.L.waves[k].on && C.L.waves[k].on.runner != null)) && !C.ships.some(u => u.team === 'alien' && u.hp > 0 && (u.wave != null || u.hunt != null)) ? 1 : 0; // every wave of the mission has come and none of them is left, nor any of a hunting party (campHunt) (2.1 and 2.2: the groups the player's own deeds call; its words are the one wave's, "Destroy the attackers.")
      else if (/^wave:/.test(o.what)) { const w = parseInt(o.what.slice(5), 10); got = C.waves[w] && C.waves[w].started && !C.ships.some(u => u.team === 'alien' && u.hp > 0 && u.wave === w) ? 1 : 0; }
    } else if (o.type === 'hold') { need = o.secs; got = Math.min(o.secs, Math.floor(campMissionClock(C))); }
    else if (o.type === 'ore') { need = o.n; got = Math.min(o.n, Math.floor(Math.max(C.oreIn || 0, C.oreBest - (C.ore0 || 0)))); } // THIS MISSION'S ORE: what came aboard in it (C.oreIn: rocks, wrecks, caches, a miner's thanks), or how far the store rose over what it started the mission with (C.ore0); selling or spending it afterwards does not undo it. The ore the cruiser STARTS with does not count (Troy, 17 Dec 2026: she starts with 300, and 1.2's goal of 450 would have begun two thirds done; until then the store carried in counted, and was small)
    else if (o.type === 'cashin') { need = o.n || 1; got = Math.min(need, Math.floor(C.sold)); aboard = campOreSpare(C); } // got: this much ore SOLD at a market outpost (campSell); aboard: the ore a dock would sell, all at once: the store over the shield's reserve, which is kept (17 Dec 2026)
    else if (o.type === 'relic') got = C.flags.relic ? 1 : 0;
    else if (o.type === 'caches') { need = o.n; got = Math.min(o.n, C.cachesGot); }
    else if (o.type === 'clear') got = C.waves.length && C.waves.every((w, k) => w.started || (C.L.waves[k] && C.L.waves[k].optional)) && !campAliens(C).length ? 1 : 0; // (a wave marked optional, the idle threat's, need not have come: a player who is not idle never meets it)
    return { i, type: o.type, what: o.what, word: o.word, got, need, aboard, done: got >= need };
  });
}
// every tick: the recon points fill up while a ship of yours is near them; a mission whose objectives are all met is won; one that can no longer be met is lost (haulers)
function campMissions_tick(C, dt) {
  if (C.result) return;
  if (C.ore > C.oreBest) C.oreBest = C.ore;
  if (C.arrivedAt == null) { const p = campMissionPlace(C); if (!p || Math.hypot(C.carrier.x - p.x, C.carrier.y - p.y) <= CAMP.mission.arrive) { C.arrivedAt = C.t; if (C.nav && p && C.nav.id === 'place:' + C.L.place && typeof campNavClear === 'function') campNavClear(C, 'mission'); C.events.push({ type: 'arrived', place: p ? p.name : '' }); campSay(C, 'camp.say.arrived', { name: p ? p.name : '' }); } return; } // the mission begins when the cruiser is there (the autopilot lets go without a line of its own: the ship's "Arrived at X." says it once)
  if (!C.L.objectives) return;
  const mine = C.ships.filter(u => u.team === 'earth' && u.hp > 0 && u.kind !== 'freighter' && campNotTender(u));
  const scanHit = C.scanPause > 0 && C.t - (C.carrier.hurtAt === undefined ? -1e9 : C.carrier.hurtAt) < C.scanPause * 1000; // the cruiser was hit lately: the scans stand still
  C.scan.forEach(p => {
    if (p.got) return;
    if (!mine.some(u => Math.hypot(u.x - p.x, u.y - p.y) <= p.r)) return;
    p.began = true;
    if (scanHit) return;
    p.t += dt;
    if (p.t >= p.secs) { p.got = true; C.events.push({ type: 'scanned', x: p.x, y: p.y, n: C.scan.filter(q => q.got).length, of: C.scan.length }); campSay(C, 'camp.say.scanned', { n: C.scan.filter(q => q.got).length, of: C.scan.length }); }
  });
  if (C.guardsStart == null) C.guardsStart = C.ships.some(u => u.guard);
  const st = campObjectives(C);
  st.forEach(o => { if (o.type === 'deliver' && C.delivered + campConvoys(C).length + C.L.convoys.filter((cv, i) => !C.convoys[i].started).length < o.need) campEnd(C, 'lost', 'convoy'); }); // too many haulers lost
  if (!C.result && st.length && st.every(o => o.done)) campEnd(C, 'won', C.L.win || (st[st.length - 1].what || st[st.length - 1].type));
  if (!C.result && campOreGone(C, st)) campEnd(C, 'lost', 'noore'); // an ore goal that nothing can meet any more: lost, with words, as a hauler mission with too few haulers is (bug day, 1 Dec 2026)
}
// An ore goal (this mission has brought `n` aboard; until 17 Dec 2026: the store held `n` at some time) or a cash-in goal (`n` sold at a market) that is not met, with ALL the ore the mission can still give not enough for it: the ore aboard, in the rocks and lying about.
// It is judged only when nothing else can still leave ore: no alien alive and no wave still to come (their wrecks do). A dock sells everything aboard at once, so selling early twice left mission 1.2
// (800 ore in its rocks, 450 to hold) on "Mine ore: 280 of 450" for ever: no win, no lose, no word.
function campOreGone(C, st) {
  const goals = (st || []).filter(o => (o.type === 'ore' || o.type === 'cashin') && !o.done);
  if (!goals.length || campAliens(C).length || C.waves.some((w, k) => !w.started && !(C.L.waves[k] && C.L.waves[k].optional))) return false;
  const have = (C.ore || 0) + C.rocks.reduce((a, r) => a + (r.hp > 0 ? r.ore | 0 : 0), 0) + C.pickups.reduce((a, p) => a + (p.ore | 0), 0);
  return goals.some(o => (o.type === 'cashin' ? (C.sold || 0) + have - Math.min(C.ore || 0, campOreReserve()) : (o.got || 0) + have - (C.ore || 0)) < o.need); // a sale: what is sold, aboard over the shield's reserve (which is never sold) and still out there; a goal of ore: what the mission has brought aboard so far and what is still out there (the store itself is not on it: 17 Dec 2026)
}
// the bonus objectives of a mission row (`bonus`): { id, type: 'time' (secs) | 'lost' (n: at most this many ships lost) | 'hull' (pct: at least) | 'ore' (n) | 'sold' (n: at least this much ore sold at a market) | 'delivered' (all of the haulers), text }
function campBonuses(C) {
  return (C.L.bonus || []).map(b => {
    let ok = false;
    if (b.type === 'time') ok = campMissionClock(C) <= b.secs; else if (b.type === 'lost') ok = C.lostShips <= b.n; else if (b.type === 'hull') ok = C.carrier.hp >= C.carrier.maxHp * b.pct / 100;
    else if (b.type === 'ore') ok = C.ore >= b.n; else if (b.type === 'sold') ok = C.sold >= b.n; else if (b.type === 'anomaly') ok = campAnomFound(C, b.anomaly); else if (b.type === 'delivered') ok = C.delivered >= C.L.convoys.length; else if (b.type === 'neutrals') ok = (C.minersLost != null ? C.minersLost : C.neutralsLost) <= (b.n | 0); /* ONLY MINERS COUNT (Troy's watch of 1.1, 13 Dec 2026): the bonus is worded "No miner lost" on every screen, but any neutral's death voided it, so the scripted death of an escort in the story's 1.1 (a bodyguard is team neutral) made it impossible to earn; a patrol's death voided it the same way */ else if (b.type === 'torpedoes') ok = ((C.torpStat || {}).hit | 0) <= (b.n | 0); else if (b.type === 'rival') ok = !!C.rivalEnd && C.rivalEnd[b.what] === 'dead'; // the rival is destroyed, not only chased off (src/camprival.js)
    return { id: b.id, type: b.type, text: b.text, secs: b.secs, n: b.n, pct: b.pct, anomaly: b.anomaly, ok, points: ok ? CAMP.score.bonus : 0 };
  });
}
// the score of a won mission: { score, base, bonuses, hull, speed, lost, t, hullLeft, shipsLost }
function campScore(C) {
  const K = CAMP.score, bonuses = campBonuses(C), t = Math.round(campMissionClock(C)), par = C.L.par || K.par, hullShare = C.carrier.hp / C.carrier.maxHp;
  const hull = Math.round(K.hull * Math.max(0, hullShare)), speed = Math.max(0, par - t) * K.speed, lost = C.lostShips * K.ship, haulerLost = C.lost * K.hauler, bonus = bonuses.reduce((a, b) => a + b.points, 0);
  return { score: Math.max(0, K.base + bonus + hull + speed - lost - haulerLost), base: K.base, bonuses, bonus, hull, speed, lost, haulerLost, haulersLost: C.lost, t, hullLeft: Math.round(C.carrier.hp), shipsLost: C.lostShips, flown: !!C.cockpitTaken, ownKills: C.ownKills | 0 };
}

// the key of an objective's words: its type, then what is killed (a kill) or an optional word for what is delivered (a deliver row says `word: 'transport'` when it is one ship and not haulers: card space-game-hunt-l1-fleet)
const campObjKey = (o, flying) => 'camp.o.' + o.type + (o.type === 'kill' ? '.' + String(o.what).replace(/:.*/, '') : o.type === 'deliver' && o.word ? '.' + o.word : '') + (o.type === 'deliver' && !o.word && flying > (o.need != null ? o.need : o.n) ? '.of' : ''); // flying: how many haulers the mission sends; more than it needs and the goal says both ("0 of 3, need 1": card space-game-b3-d-panel-cap-pill-goal; how the goal is written, not the rule)
// what the level asks of you, in the words of content/text/ui.md (camp.obj.<win>): the HUD shows it, the ship computer is told it
function campObjective(C) {
  const L = C.L, win = L.win;
  if (L.place && C.arrivedAt == null) { const p = campMissionPlace(C); return uiText('camp.o.travel', { name: p ? p.name : '', km: p ? campKmText(Math.hypot(C.carrier.x - p.x, C.carrier.y - p.y)) : '0' }); } // the trip first
  if (C.m1 && C.m1.m5) { const w = m5storyWords(C); if (w) return w; } // (Mission 5: src/m5story.js)
  if (C.m1 && C.m1.m4) { const w = m4storyWords(C); if (w) return w; } // (Mission 4: src/m4story.js)
  if (C.m1 && C.m1.m3 && typeof m3storyWords === 'function') { const w = m3storyWords(C); if (w) return w; } // (Mission 3 of the story says what to do next, part by part: src/m3story.js)
  if (L.objectives) { // a mission: the first objective that is not done yet
    const o = campObjectives(C).find(x => !x.done); if (!o) return uiText('camp.o.done');
    if (o.type === 'deliver' && C.delivered >= o.need) return uiText('camp.o.deliverleft', { n: C.delivered, left: campConvoys(C).length + C.L.convoys.filter((cv, k) => !C.convoys[k].started).length }); // the haulers needed are home but the mission waits for the rest of them: say so (it read "0 of 1" with two haulers home; card space-game-night-hunt-l1-rim)
    return uiText(campObjKey(o, C.L.convoys.length), { got: o.got, need: o.need, total: C.L.convoys.length, secs: o.need });
  }
  if (win === 'mother') return uiText(C.ships.some(u => u.kind === 'mother' && u.hp > 0) ? 'camp.obj.mother' : 'camp.obj.motherwait'); // the mothership comes with the last wave: until then the goal is to hold
  if (win === 'towers') return uiText('camp.obj.towers', { n: C.ships.filter(u => u.kind === 'tower' && u.hp > 0).length });
  if (win === 'relic') {
    if (C.cachesGot < L.relic.caches) return uiText('camp.obj.caches', { n: C.cachesGot, need: L.relic.caches });
    return uiText('camp.obj.relic', { pct: Math.round(C.relic.hold / L.relic.hold * 100) });
  }
  return '';
}

// what the ship computer is told about a battle in progress (STATE in src/shipcomputer.js)
function campSummary(C) {
  if (!C) return 'Campaign: not in a battle.';
  const L = C.L, c = C.carrier, m = C.ships.find(u => u.kind === 'mother' && u.hp > 0);
  const out = campWing(C, 'fighter').length, al = campAliens(C).filter(u => u.faction !== 'pirate').length, pi = campAliens(C).length - al, cv = campConvoys(C).map(u => campConvoyName(u));
  return 'Campaign level ' + C.level + ', ' + L.name + '. Goal: ' + campObjective(C) + ' Cruiser hull ' + Math.round(c.hp) + ' of ' + Math.round(c.maxHp) + ', shield ' + Math.round(C.shield) + ' of ' + CAMP.carrier.shield + '. Ore in the store: ' + Math.floor(C.ore) + ' of ' + CAMP.ore.cap + (C.mends.length ? ', mending ' + C.mends.length + ' ship' + (C.mends.length === 1 ? '' : 's') : '') + '.'
    + (C.earth ? ' Earth shield ' + Math.round(C.earth.shield / C.earth.max * 100) + ' percent.' : '') + ' In the bay: ' + C.bay.fighters + ' fighters' + (campRepairing(C) ? ', ' + campRepairing(C) + ' being mended' : '') + '. Out: '
    + out + ' fighters. Missiles in the magazine: ' + C.missiles + ' of ' + C.magazine + ' (' + campKeyVar('keymissile') + ' fires one at the target, or with none picked at ' + (L.win === 'mother' || m ? 'the mothership or ' : '') + 'the nearest big ship).' + (al || C.alienSeen ? ' Aliens alive: ' + al + '.' : '') + (pi ? ' Pirates alive: ' + pi + '.' : '') + campAnomLine(C) + (L.convoys.length ? ' Convoys flying: ' + cv.join(', ') + (cv.length ? '' : 'none') + '.' : '')
    + (L.win === 'mother' ? (m ? ' The alien mothership is ' + Math.round(campDist(m, c) / 10) + ' km away.' : ' The mothership has not come yet.') : '');
}
