// ---------- The voice pack: the lines that repeat, recorded once (card space-game-voice-pack; Troy, 20 Nov 2026) ----------
// "Should we record the voice lines that repeat to reduce costs? Yes." The ship's voice (Deepgram Aura, the player's own key) used to call Deepgram for every line it had not said this session. A fixed line (the ship computer's,
// the wing's radio, the story, the briefings) says the same words every time, so tools/voicepack.mjs renders each once into an mp3 under voicepack/ and src/voice.js plays it from there: a repeated line costs nothing,
// the game speaks its fixed lines with NO key (whoever takes the game needs no key for them), and only a line that is not in the pack (free text, a character's reply, a line with a number or a name in it) is a Deepgram call.
// This file is the PURE half: the hash that names a line, the index, the lookup, and the CATALOGUE, the list of every fixed line the game can speak. No Phaser, no page, no network: tests/voicepack.mjs runs it in Node
// and the tool imports the same functions through tests/nodegame.mjs, so the game and the tool can never disagree about a name.
//   voicePackId(text, voice)           the name of a line: <voice>-<hash of voice and text>; the file is <name>.mp3 in voicepack/, the entry of the index has the same name
//   voicePackSetIndex(index)           the index (voicepack/index.json) as read: { v: 1, lines: { <name>: { text, voice, bytes, source } } }; false for anything else (a bad file is no pack)
//   voicePackFind(text, voice)         { id, voice, entry } when that exact line (text and voice) is in the pack, else null
//   voicePackPick(text, voice)         what the game plays for a line: the pack's, or null; a ship line the player has no key for falls back to the pack's own voice (athena)
//   voicePackLoad(fetchFn)             read voicepack/index.json once (the game does it at start; a missing or bad file is "no pack" and the game is as before)
//   voicePackStatus()                  'none' | 'loading' | 'empty' (an index with no line) | 'ready' (at least one recorded line)
//   voicePackCatalogue(opts)           { lines: [{ id, text, voice, source, key }], skipped: [{ source, key, text, why }], live: [{ where, why }], silent: [{ key, why }], unclassified: [key] }: the fixed lines to record, the
//                                       spoken lines that are NOT (with the reason), the places that speak free text, the keys the game only shows (with why), and the keys no rule has classified (a test fails on those);
//                                       opts.voices: the ship voices to record (default the ship's own, athena)
//   voicePackFamily(key)               the rule of VOICEPACK_FAMILIES a key matches: spoken (a source and a voice) or silent (a reason), or null: the catalogue is DERIVED from every key of the content tables
//   voicePackSource(src)               a card adds its own source: { id, voice: 'ship' | 'pilots' | an Aura name, lines: () => [text] } or { ..., keys: () => [UI_TEXT keys] }; the text is read when the tool runs, so a changed line is a new name
const VOICEPACK = { dir: 'voicepack', index: null, state: 'none', cache: new Map(), cacheMax: 64, version: 1, max: 6000, ship: 'aura-athena-en' }; // cache: decoded lines kept for the session (the pack's own, apart from the ship's 40); ship: the voice a player with no key and another choice hears

// the name of a line. A hash of the voice and the exact words (cyrb53: 53 bits, the same in the browser and in Node, no crypto needed), behind the voice's short name so the folder reads
function voicePackHash(s, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}
const voicePackShort = voice => String(voice).replace(/^aura-(?:2-)?/, '').replace(/-en$/, '');
const voicePackId = (text, voice) => voicePackShort(voice) + '-' + voicePackHash(String(voice) + '|' + String(text));
const voicePackFile = id => id + '.mp3';

// ---- the index ----
function voicePackSetIndex(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== VOICEPACK.version || !raw.lines || typeof raw.lines !== 'object') return false;
  const ids = Object.keys(raw.lines); if (ids.length > VOICEPACK.max) return false;
  const m = new Map();
  ids.forEach(id => { const e = raw.lines[id]; if (/^[a-z0-9-]{3,60}$/.test(id) && e && typeof e.text === 'string' && typeof e.voice === 'string' && voicePackId(e.text, e.voice) === id) m.set(id, { text: e.text, voice: e.voice, bytes: e.bytes | 0, source: String(e.source || '') }); }); // an entry whose name is not its own hash is dropped: a hand edit cannot make a line say another
  VOICEPACK.index = m; VOICEPACK.state = m.size ? 'ready' : 'empty'; return true; // an index with no line in it is a pack with nothing recorded yet: the game is exactly as before
}
function voicePackFind(text, voice) {
  if (!VOICEPACK.index || typeof text !== 'string' || typeof voice !== 'string') return null;
  const id = voicePackId(text, voice), entry = VOICEPACK.index.get(id);
  return entry && entry.text === text && entry.voice === voice ? { id, voice, entry } : null;
}
// what the game plays: the line in the voice it is asked in; a ship line (the voice is the ship's) without a key falls back to the pack's own ship voice, so a player who has no key and picked another voice still hears the recorded lines
function voicePackPick(text, voice, shipVoice, hasKey) {
  const hit = voicePackFind(text, voice);
  if (hit) return hit;
  if (!hasKey && shipVoice && voice === shipVoice && voice !== VOICEPACK.ship) return voicePackFind(text, VOICEPACK.ship);
  return null;
}
const voicePackStatus = () => VOICEPACK.state;
async function voicePackLoad(fetchFn) {
  if (VOICEPACK.state !== 'none') return VOICEPACK.state === 'ready';
  const f = fetchFn || (typeof fetch === 'function' ? fetch : null); if (!f) return false;
  VOICEPACK.state = 'loading';
  try {
    const res = await f(VOICEPACK.dir + '/index.json');
    if (!res || !res.ok) { if (VOICEPACK.state === 'loading') VOICEPACK.state = 'none'; return false; }
    const raw = await res.json();
    if (VOICEPACK.state !== 'loading') return VOICEPACK.state === 'ready'; // an index was set meanwhile (a test's, a reload): the later word stands
    const ok = voicePackSetIndex(raw);
    if (!ok) VOICEPACK.state = 'none';
    return ok;
  } catch (e) { VOICEPACK.state = 'none'; return false; }
}

// ---- the catalogue: every fixed line the game can speak ----
// A line is FIXED when it has no {placeholder}: the same words every time. The tool records those. A line with a number or a name in it is either EXPANDED (a finite set of values the game's own data names: the outposts, the warp
// destinations) or kept LIVE (spoken through Deepgram when the player has a key), and the catalogue says which and why. Where the game speaks free text (a model's answer, a character's reply) there is nothing to record: `live`.
const vpHasVar = t => /\{[a-z0-9_]+\}/i.test(t);
const vpKeys = re => (typeof UI_TEXT === 'object' ? Object.keys(UI_TEXT) : []).filter(k => re.test(k)).sort();
const vpText = k => String(UI_TEXT[k]);
// the places of the game's own data that give a name or a number to a line: finite, so the line can be recorded for each
function vpOutposts() { const names = [], places = []; if (typeof campOutposts === 'function' && typeof CAMP === 'object') Object.keys(CAMP.levels).forEach(lv => campOutposts(lv).forEach(o => { if (names.indexOf(o.name) < 0) names.push(o.name); if (places.indexOf(o.place) < 0) places.push(o.place); })); return { names, places }; }
function vpWarps() { const out = []; if (typeof CAMP === 'object') Object.keys(CAMP.levels).forEach(lv => { const w = CAMP.levels[lv].warp; if (w && w.dest) out.push({ dest: w.dest || '', ly: w.ly || '' }); }); return out; }
// the convoys' names (a level's own and its missions': the haulers, Mars, Eros ...), the most caches of a level, and the scan points of each mission: what the sim says in the words of camp.say.convoy, .cache, .scanned
// which: 'named' = the convoys with a name of their own (Transport, Hauler 1: the lines "Transport has arrived" and "Transport is lost"), 'placed' = the others, named for the place they fly to (Mars: "The convoy has reached Mars"); none = both and the destinations (the escort lines)
function vpConvoyNames(which) {
  const out = []; if (typeof CAMP !== 'object') return out;
  const add = (L, cv) => { if (which === 'named' && !cv.name) return; if (which === 'placed' && cv.name) return; const pl = (L.places || CAMP.places || {}), n = cv.name || (pl[cv.to] && pl[cv.to].name); if (n && out.indexOf(String(n)) < 0) out.push(String(n)); const d = !which && pl[cv.to] && pl[cv.to].name; if (d && out.indexOf(String(d)) < 0) out.push(String(d)); };
  Object.keys(CAMP.levels).forEach(lv => { const L = CAMP.levels[lv]; (L.convoys || []).forEach(cv => add(L, cv)); (L.missions || []).forEach(m => (m.convoys || []).forEach(cv => add(L, cv))); });
  return out;
}
const vpRange = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
function vpCaches() { let max = 0; if (typeof CAMP === 'object') Object.keys(CAMP.levels).forEach(lv => { const L = CAMP.levels[lv]; max = Math.max(max, (L.caches || []).length); (L.missions || []).forEach(m => { max = Math.max(max, (m.caches || []).length); }); }); return max; }
function vpScans() { const out = []; if (typeof CAMP === 'object') Object.keys(CAMP.levels).forEach(lv => (CAMP.levels[lv].missions || []).forEach(m => (m.objectives || []).forEach(o => { if (o.type === 'scan') vpRange(1, o.points.length).forEach(n => { if (!out.some(x => x.n === n && x.of === o.points.length)) out.push({ n, of: o.points.length }); }); }))); return out; }
// lines with a name or a number that the game's own tables enumerate: key -> the sets of values (each a { var: value } object) to fill them with
const VOICEPACK_EXPAND = {
  'camp.say.dock': () => vpOutposts().names.map(name => ({ name })),
  'camp.say.retreatnear': () => vpOutposts().places.map(name => ({ name })),
  'camp.no.hotdock': () => vpOutposts().names.map(name => ({ name })),
  'camp.say.convoy': () => vpConvoyNames('placed').map(name => ({ name })), 'camp.say.convoylost': () => vpConvoyNames('placed').map(name => ({ name })), 'camp.say.delivered': () => vpConvoyNames('placed').map(name => ({ name })),
  'camp.say.shiparrived': () => vpConvoyNames('named').map(name => ({ name })), 'camp.say.shiplost': () => vpConvoyNames('named').map(name => ({ name })),
  'camp.say.escort': () => vpConvoyNames().map(name => ({ name })), 'camp.say.hauler': () => vpConvoyNames().map(name => ({ name })),
  'camp.say.cache': () => vpRange(1, vpCaches()).map(n => ({ n })),
  'camp.say.scanned': () => vpScans(),
  'camp.warp.l2': () => vpWarps(),
  'camp.warp.l3': () => vpWarps()
};
// the three pilots' names: what the lines of a pilot taken off one order by another (camp.say.replaced.*, card space-game-order-replaced-line) are said with
const vpPilotNames = () => (typeof CAMP === 'object' && CAMP.pilots ? CAMP.pilots.map(p => ({ name: p.name })) : []);
['attack', 'escort', 'guard', 'hold', 'fetch', 'mine', 'recall'].forEach(v => { VOICEPACK_EXPAND['camp.say.replaced.' + v] = vpPilotNames; });
const vpFill = (t, vars) => String(t).replace(/\{([a-z0-9_]+)\}/gi, (m, k) => (vars && vars[k] !== undefined ? String(vars[k]) : m));
const VOICEPACK_SOURCES = [];
function voicePackSource(src) { if (src && src.id && (typeof src.lines === 'function' || typeof src.keys === 'function')) { const i = VOICEPACK_SOURCES.findIndex(s => s.id === src.id); if (i >= 0) VOICEPACK_SOURCES[i] = src; else VOICEPACK_SOURCES.push(src); } return VOICEPACK_SOURCES.length; }
// the sources the game has: where each one is spoken (the call that says it) and what its lines are. A key list is read from UI_TEXT at run time, so a new line in a content file is in the catalogue the next time the tool runs
voicePackSource({ id: 'events', voice: 'ship', lines: () => { const out = []; const walk = o => Object.keys(o).forEach(k => typeof o[k] === 'string' ? out.push(o[k]) : walk(o[k])); if (typeof VOICE_LINES === 'object') walk(VOICE_LINES); return out; } }); // src/voice.js VOICE_LINES: launch, hull, hostile, docked, touchdown, the four accepted calls, failed, lost, ending, fuel, the test line
// THE FAMILIES (card space-game-voice-pack-derive): the catalogue is DERIVED from the content tables, not listed by hand. Every key of UI_TEXT (the defaults of every content/text/*.md) is matched, first rule first, against this
// table: SPOKEN (the game says it: its source and voice) or SILENT (the game only shows it, and why). A key that matches no rule is `unclassified`, and tests/voicepack.mjs FAILS on it: whoever adds a new family of lines says here
// whether the game speaks it. A spoken key is recorded when it is fixed, expanded when the tables list its values, and skipped with the reason when it has a number or a name the tables do not list. More specific rules come first.
const VOICEPACK_FAMILIES = [
  // ---- spoken ----
  { re: /^camp\.say\./, spoken: 'campaign.say', voice: 'ship' },                                   // the computer's line on a sim event (campSay) and an order's answer
  { re: /^camp\.no\./, spoken: 'campaign.no', voice: 'ship' },                                     // the refusals the strip and the voice answer with
  { re: /^camp\.nav\.(say|stopping|there|no\..+)$/, spoken: 'campaign.nav', voice: 'ship' },       // the autopilot's answers to the strip ("Flying to X", "I do not see that on the map")
  { re: /^camp\.help\./, spoken: 'campaign.help', voice: 'ship' },                                  // the computer's answers to "what do I do", "which keys", "status"
  { re: /^camp\.lose\.(carrier|earth|debug|other|convoy(\.transport)?|base|miners|noore|withdraw|tip\..+)$/, spoken: 'campaign.lose', voice: 'ship' }, // the lose card: the cause and the tip are said, the numbers line is not
  { re: /^camp\.l\d+\.(before|after)\.(r\.)?\d+$/, spoken: 'campaign.story', voice: 'ship' },    // the story before and after each level (r.: level 3 once the reveal has been seen, campStory)
  { re: /^walkin\.launch\.(l\d|short)$/, spoken: 'walkin.launch', voice: 'ship' },                  // the deck control's lines in the launch scene (src/walklaunch.js): fixed words, said by the ship's voice once Troy records them; text only until then
  { re: /^camp\.bf\.\d+\.\d+\.w1$/, spoken: 'campaign.walk', voice: 'ship' },                     // the first step of a mission's walkthrough: the ship reads it once when the big briefing opens (src/campbriefdraw.js, card space-game-campaign-briefing)
  { re: /^camp\.m\.\d+\.\d+\.b[12]$/, spoken: 'campaign.brief', voice: 'ship' },                  // a mission's briefing
  { re: /^walkin\.brief\.\d+\.\d+\.b\d+$/, spoken: 'walkin.brief', voice: 'ship' },       // the commander's beats in the walk-in briefing (card space-game-walkin-briefing-map): one line a beat, text only until Troy records them
  { re: /^scr\.m\.\d+\.\d+\.goal$/, spoken: 'campaign.brief', voice: 'ship' },                  // the goal line of a mission, in the new briefing: the ship says it once when the briefing opens (one voiced sentence a mission; Troy records scr.m.1.1.goal and scr.m.1.2.goal)
  { re: /^walk\.land\.tc\./, spoken: 'walk.land', voice: 'ship' },                                  // the landing's four radio lines (src/walkland.js; card space-game-walkin-landing-and-loss): said in the ship's voice until a tower voice is recorded; text only until Troy records them
  { re: /^open\.hook\.back1$/, spoken: 'opening.ship', voice: 'ship' },                          // and its "Welcome aboard, Admiral." after 1.1 (Troy, 16 Dec 2026)
  { re: /^open\.airlock\./, spoken: 'opening.ship', voice: 'ship' },                                // the opening's welcome at the airlock (src/opentalk.js; card space-game-opening-voices-and-esc): the ship's own voice; text only until Troy records it
  { re: /^camp\.warp\./, spoken: 'campaign.warp', voice: 'ship' },                                  // the warp cinematic's lines
  { re: /^camp\.chat\./, spoken: 'campaign.chatter', voice: 'pilots' },                             // the wing's radio: any pilot may say any line
  { re: /^camp\.end\./, spoken: 'campaign.end', voice: 'ship' },                                    // the reveal's ending (card space-game-campaign-reveal)
  { re: /^camp\.(rank|sys|scout|anom|reveal)\./, spoken: 'campaign.cards', voice: 'ship' },  // the cards that follow: ranks, systems, scouts, anomalies: spoken until a card says a key of them is only shown (a silent rule above this line)
  { re: /^camp\.ui\.score$/, spoken: 'campaign.debrief', voice: 'ship' },                          // the debrief says the score (a number: kept live)
  // ---- silent: shown, never said ----
  { re: /^camp\.bf\.\d+\.\d+\.w\d$/, why: 'the other steps of a mission\'s walkthrough: on the big briefing, for the eyes (only the first is read, once, when it opens)' },
  { re: /^camp\.bf\./, why: 'the big briefing\'s headings, its enemies, readiness and warning lines, the route, the keys it lists, its key line and the ship\'s own line over a screen of mission 1.1: on the screen, and a key line or a number is not a fixed spoken line' },
  { re: /^walkin\.launch\.(tower|skip)$/, why: 'the launch scene\'s label for who is speaking and its skip hint: drawn on the screen, never said' },
  { re: /^tabterr\.lbl\./, why: 'the territories on the Tab map (src/tabterritories.js): the words on the belt, on the ring where the United Planets end and past Saturn: drawn on the map, never said' },
  { re: /^walkin\.brief\.(who|head|lbl\..+|hint\..+)$/, why: 'the walk-in briefing\'s speaker name, heading, map labels and key hints: drawn on the screen, not said' },
  { re: /^camp\.bw\./, why: 'the names of the ships and the marks on the briefing\'s walking map (WING, PATROL, PIRATES?): drawn on the map, not said' },
  { re: /^walk\.land\./, why: 'the landing\'s own words (the tower, the call and the cruiser\'s names, the picture\'s captions, the skip key\'s word): drawn on the landing, never said; only the four radio lines (walk.land.tc.) are spoken' },
  { re: /^walk\./, why: 'the walk-in scenes (src/walkin.js, card space-game-walkin-spine): the skip hint, the step count and the names of the scenes: drawn as text; the commander\'s and the pilots\' lines have their own families when their scenes land' },
  { re: /^nr\./, why: 'three shown sentences read without the rank (card space-game-play-tweaks-13dec, src/norank.js, play lane only): the tuned run\'s line, the Settings\' reset hint and the keys page\'s line for the ready room\'s chips: drawn on their screens, never said' },
  { re: /^rv\./, why: 'the review fixes of 26 Dec 2026 (docs/night/review-a-26dec.md): the lean 1.1 briefing lines for the duel (src/rvwords.js) and the short words the fixes draw (the skip hints, the pause card, the tuned mark): on the screen; a line among them that is also said is text only until Troy records it' },
  { re: /^sf\./, why: 'the story fixes of 13 Dec 2026 (card space-game-story-fixes-13dec, src/storyfix.js, play lane only): the won card\'s exchange and the ready room\'s line after missions 1.1 and 1.2 of the new story, the board\'s line for 1.1 and its end-of-story card: ORCH drafts for Troy to edit, shown on their screens, never recorded and never in the pack\'s list; but for sf.room12.pim, Pim\'s line in the ready room after 1.2 (Troy\'s words), which is SPOKEN through its own source (storyfix.room, src/storyfix.js: his ElevenLabs voice, text only until Troy records it); Noor\'s sf.room12.noor is her silence ("..."), shown only' },
  { re: /^intro\.\d+\.[abc]$/, why: 'THE NARRATOR\'S LINES of the intro film (src/introfilm.js INTROFILM.narr, docs/INTRO.md; Troy, 15 Dec 2026; play lane only): a wartime newsreel read over the pictures, shown in their caption boxes; they are SPOKEN through their own source (intro.narr, src/introvoice.js: one ElevenLabs narrator, eleven-daniel, recorded by Troy with tools/voicepack.mjs --only intro.narr), so this rule lists them as shown and the source lists them as recorded; until they are recorded the film shows them and keeps its written times' },
  { re: /^intro\./, why: 'the intro film\'s other words (src/introfilm.js): the years, the headings, the names on its map and banner and the key hint: drawn on the picture, never said' },
  { re: /^open\./, why: 'the opening\'s script (card space-game-amazing-opening, src/opentalk.js): the five beats of Hale, Noor, Pim, Arjun and the ship\'s welcome in the ready room before the briefing, with the speaker\'s name beside each line: shown in the box; the ship\'s welcome (open.airlock.) is said in the ship\'s voice (a rule above), and the characters\' lines are SPOKEN through their own source (opening.talk, src/opentalk.js: ElevenLabs, Brian, Jessica, Liam and Adam, recorded by Troy); the speaker\'s label and the key hint are drawn only' },
  { re: /^scr\.room\./, why:'the walk-in\'s ready room (card space-game-walkin-ready-room, src/walkinroom.js): the line a pilot says as you come in or after a win, with the speaker\'s name beside it, and the board\'s and the door\'s few words: drawn on the screen; the pilots\' lines are SPOKEN through their own source (walkin.room, src/openvoice.js: ElevenLabs, recorded by Troy)' },
  { re: /^cardflavour\./, why: 'the crew\'s cards with more flavour (src/cardflavour.js; Troy, 18 Dec 2026; play lane only): the new captions of Hale\'s, Pim\'s and Noor\'s cards in the intro film: DRAFTS for Troy to pick from, shown in their caption boxes, never recorded and never in the pack\'s list until he approves the words (then they join the narrator\'s source, intro.narr)' },
  { re: /^baycount\./, why: 'the bay\'s countdown (Troy, 22 Dec 2026; src/campbaycount.js): the docking panel\'s one line with the seconds left while he is aboard: drawn on the screen, never said' },
  { re: /^school\./, why: 'Flight School (Troy, 22 Dec 2026; src/campschool.js, src/schoolmenu.js): the title\'s door, the three entries, First Flight\'s step card with Noor\'s one-line instructions, its tasks, the words of the key strip and the end card. Text only: Noor\'s lines there are shown in the speech colour and never said or recorded' },
  { re: /^scr\.theatre\./, why: 'the theatre (src/theatre.js; Troy, 17 Dec 2026; play lane only): the CUTSCENES door of the title, the list\'s heading, each film\'s name, the mission it belongs to, the locked row\'s mark and the key hint: drawn on the screen, never said' },
  { re: /^scr\./, why: 'the words of the new screens around the flight (src/screens.js, the mock docs/screens-mock.html): the Settings row that turns them on and, in the pieces after landing F, each screen\'s own few words; drawn on the screens, never said (the ship speaks through the camp.* lines)' },
  { re: /^lh\./, why: 'the new Long Haul\'s own words (src/lhpagehud.js: the key row\'s chips Dock, Places and Keys): drawn on the key row beside their key caps, never said' },
  { re: /^camp\.xc\./, why: 'the characters\' exchanges (card space-game-chatter-engine): the names and the lines of Hale, Noor, Pim and the cruiser\'s voice, shown in the radio strip at the top centre behind ?chatter=1: shown in the strip; the exchange lines are SPOKEN through their own source (campaign.chatterx, src/campxchatvoice.js: ElevenLabs, recorded by Troy), and the camp.xc.say. rows are direction tags that are never shown or spoken as they are' },
  { re: /^camp\.fr\./, why: 'the fight radio (card orch-fight-radio, src/campfightradio.js): the quick calls of two to five words Hale, Noor and Pim make in a dogfight, shown at the top centre; they are SPOKEN through their own source (campaign.fightradio, src/campfightvoice.js: the pilots\' ElevenLabs voices, recorded by Troy); a line with no recording is shown only (draft words: Troy has the last word on them)' },
  { re: /^camp\.bark\./, why: 'wingman chatter (card space-game-wingmen-talk-back, src/campbarks.js): the single lines Noor, Pim and Hale say about the fight and the ready room\'s banter, shown in the radio strip at the top centre; SHOWN ONLY, never recorded, never spoken (a recording is a later card, once Troy has read them)' },
  { re: /^dock0\./, why: 'key 0, Hale\'s menu for the cruiser, the flight deck and the hangar (Troy, 14 Dec 2026, src/campdock0.js): his request, Arjun\'s clearance, the deck\'s word at each step, the menu\'s rows and the small panel\'s headings and hints: shown as text until the lines are recorded' },
  { re: /^keylaunch\./, why: 'he launches and docks by his own key (Troy, 18 Dec 2026, src/campkeylaunch.js): deck control\'s flight status check in the bay and the two key prompts: shown in the launch\'s caption, never said (no new recording)' },
  { re: /^camp\.hurt\./, why: 'getting hurt matters (Troy, 20 Dec 2026, src/camphurt.js, src/camphurthud.js): the spare fighters, the hurt gun\'s word, the wait for a new fighter and the no-fighters line, over his own bars; shown, never said' },
  { re: /^camp\.of\./, why: 'the one-fight feel test (Troy, 24 Dec 2026, src/camponefight.js): the three short lines a lab test fight shows (a wingman leaves him the kill, a raider runs, he was shot down); shown, never said' },
  { re: /^rvb\./, why: 'review batch B of 26 Dec 2026 (docs/night/review-b-26dec.md, src/rvb.js): the flying prompts of the first road, the Text size choice, the hull bar\'s two words and the line that flies him back to the goal; shown, never said' },
  { re: /^camp\.quiet\./, why: 'the quiet screen (Troy, 26 Dec 2026, src/campquiet.js): the short line the goal box shows for each part of the lean Missions 1.1 and 1.2, the count under it and the numbers as words; shown, never said' },
  { re: /^camp\.bomber\./, why: 'the bombers are plain to see (Troy, 20 Dec 2026, src/campbombermark.js): the BOMBER tag over a torpedo boat on its way; shown, never said' },
  { re: /^camp\.ks\./, why: 'the key strip at the foot of the screen in the first missions (Troy, 19 Dec 2026, src/campkeystrip.js): one word beside each group of key caps (order, who, friendly, enemy, guard, attack); shown, never said' },
  { re: /^camp\.dep\./, why: 'Mission 1 is about deploying his four pieces (Troy, 18 Dec 2026, src/m1deploy.js): what the cruiser\'s crew tab says of her job, the hint by the mouse (attack, guard, fly here, mine), the key hints of the moment and the list of keys on the pause card; shown, never said' },
  { re: /^camp\.lull\./, why: 'radio chatter in the dead air of a story mission (Troy, 18 Dec 2026, src/camplull.js, play lane only): the short lines Hale, Noor, Pim, the cruiser, the escort lead and Deck Control say in the quiet stretches, with the two names the strip shows; drafts, shown in the radio strip at the top centre as a wingman\'s bark is; SHOWN ONLY, never recorded, never spoken' },
  { re: /^camp\.nk\./, why: 'the number keys (Troy, 19 Dec 2026, src/campnumkeys.js): the short toast that says who took order 1, 2 or 3, who the orders go to, and why a key did nothing; shown, never said' },
  { re: /^camp\.mk\./, why: 'Q W E fly the fighter he flies (Troy, 22 Dec 2026, src/campmekeys.js): the short toast that says where his fighter is flying itself, and why a key did nothing; shown, never said' },
  { re: /^camp\.crewtabs\./, why: 'the crew tabs at the left edge of the flight screen (Troy, 17 Dec 2026, src/campcrewtabs.js): who the orders go to, a tab\'s state (under fire, hull low), the ore reserve\'s line and the bars\' letters; shown, never said' },
  { re: /^camp\.fk\./, why: 'the friendly keys (Troy, 19 Dec 2026, src/campfrikeys.js): the short toast that says who guards whom after Enter, and why a key did nothing; shown, never said' },
  { re: /^camp\.sel\./, why: 'the friend selection\'s words ("All pilots", Q): the friend display\'s title; shown, never said' },
  { re: /^camp\.tdisp\./, why: 'the target display\'s words: the box\'s names (hull, shield), a ship\'s type, how far, and the line of what it is doing; shown, never said (a line of the radio would crowd the pilots)' },
  { re: /^camp\.ctl\./, why: 'the banner at the top when the stick changes hands (Flying Wedge, Back in the cruiser, Fighter lost): a line he reads, never said (card space-game-control-changes-clear)' },
  { re: /^camp\.corner\./, why: 'the four corner panels\' titles (CRUISER, FLEET, HOSTILES, FRIENDLIES) and the word for a pilot in the bay: drawn in the corners beside their key chips, never said (the radio and the ship speak through camp.say)' },
  { re: /^camp\.sight\./, why: 'the sensors\' fragments: the edge arrow\'s label and the words (a count, a kind, a compass point) that fill the radio\'s call, camp.say.sight; shown, never said alone' },
  { re: /^camp\.cruiser\./, why: 'the cruiser corner\'s status words (SHIELD, HULL, ORE, CREDITS, MISSILES, building, no ore): drawn above the S CRUISER title at the top left, not said' },
  { re: /^camp\.gauge\./, why: 'the three gauges\' words (SHIELDS, SPEED, LASERS, HULL): drawn inside the dials at the top left of the HUD, not said' },
  { re: /^camp\.pow\./, why: 'the power setting\'s three labels on the ship panel: shown (the ship answers the setting itself with camp.say lines)' },
  { re: /^camp\.pace\./, why: 'the battle pace setting\'s line, toast, key hint and notes: on the card and the pause screen, not said' },
  { re: /^camp\.m\.\d+\.\d+\.title$/, why: 'a mission\'s title: the title of its briefing and debrief cards' },
  { re: /^camp\.lose\.reached(\.nowave)?$/, why: 'the lose card\'s numbers line (with no wave count in an escort): shown, and not said (the cause and the tip are)' },
  { re: /^camp\.hint\./, why: 'the first-minute hints of mission 1.1 (the scout, the lane, the Fast burn): toasts, with the keys of the key table in them' },
  { re: /^camp\.route\./, why: 'the words a scout\'s report is made of ("ambush, 3 pirates", "quiet") and the list\'s mark of the chosen lane: they are put into the line camp.say.lanefound, which is said' },
  { re: /^camp\.nav\./, why: 'the autopilot\'s toasts, the HUD line, the edge arrow and the names in the map\'s list: on the screen' },
  { re: /^camp\.(b|o|obj)\./, why: 'the objectives and bonus objectives: the HUD, the briefing and debrief cards (the briefing\'s two lines are said, these are the list)' },
  { re: /^camp\.nudge\./, why: 'the first-minute hints: a toast' },
  { re: /^camp\.tbars\./, why: 'the target\'s bars under his own (card space-game-target-bars-under-mine): the words "no hull" for an outpost, on the screen, never said' },
  { re: /^camp\.ladder\./, why: 'the weapon ladder (card space-game-weapon-ladder): the gun tiers\' names, the NEXT UNLOCK bar and the unlock banner: on the screen, never said' },
  { re: /^camp\.price\./, why: 'the price of taking a pilot\'s stick (mission 1.2, brief 8 decision 10): one toast on the radio panel, once a mission, shown only and never said' },
  { re: /^camp\.win\./, why: 'the won card\'s result line: shown under the story, which is what is said' },
  { re: /^camp\.(hub|keys|map|hud|tech|ui|room)\./, why: 'the words of a screen: the ready room and its overlays, the key page, the map, the HUD, the tech cards and every card\'s title and hint' },
  { re: /^(chatter|hint|keys|listen|music|spoken|title|toast)\./, why: 'Settings, the title screen, Long Haul\'s hints and toasts: shown (the ship\'s voice speaks its own event lines, VOICE_LINES, not these)' }
];
function voicePackFamily(key) { return VOICEPACK_FAMILIES.find(f => f.re.test(key)) || null; }
// the keys of UI_TEXT by what the table says of them: { spoken: { source -> { voice, keys } }, silent: [{ key, why }], unclassified: [key] }
function voicePackKeys() {
  const out = { spoken: {}, silent: [], unclassified: [] };
  vpKeys(/./).forEach(k => {
    const f = voicePackFamily(k);
    if (!f) out.unclassified.push(k);
    else if (f.spoken) { (out.spoken[f.spoken] = out.spoken[f.spoken] || { voice: f.voice, keys: [] }).keys.push(k); }
    else out.silent.push({ key: k, why: f.why });
  });
  return out;
}
// the places that speak free or computed words: nothing to record, and why (the catalogue lists them so the reason is written down, and a test checks the list against the code)
const VOICEPACK_LIVE = [
  { where: 'the ship computer\'s answers (src/shipcomputer.js, src/cmdstrip.js)', why: 'free text from the model: it is never the same twice' },
  { where: 'a bar character\'s reply (src/chat.js)', why: 'free text, in the character\'s own voice' },
  { where: 'credits received (src/voice.js voicePoll)', why: 'a number in the line: "Mission complete. 400 credits received."' },
  { where: 'a call accepted (src/voice.js voicePoll)', why: 'a mission\'s title in the line: "Call accepted: <title>."' },
  { where: 'the debrief score (src/campaignscene.js showDebrief)', why: 'the score is a number' },
  { where: 'a line with a distance, a count or an amount (camp.say, camp.no with {km}, {n}, {pts}, {ore}, {s}, {need}, {have})', why: 'a number in the line: kept live unless the game\'s tables enumerate it (VOICEPACK_EXPAND)' }
];

function voicePackCatalogue(opts) {
  opts = opts || {};
  const ship = (Array.isArray(opts.voices) && opts.voices.length ? opts.voices : [VOICEPACK.ship]), pilots = typeof CHATTER === 'object' ? CHATTER.pilots.map(p => p[1]) : [];
  const lines = [], skipped = [], seen = new Set();
  const put = (source, key, text, voice, extra) => { const t = String(text); if (!t.trim()) return; const id = voicePackId(t, voice); if (seen.has(id)) return; seen.add(id); lines.push(Object.assign({ id, text: t, voice, source, key }, extra || {})); }; // extra: a line that carries its own recording (an ElevenLabs voice: { eleven: { id, model, say } })
  const kk = voicePackKeys(), derived = Object.keys(kk.spoken).sort().map(id => ({ id, voice: kk.spoken[id].voice, keys: () => kk.spoken[id].keys }));
  VOICEPACK_SOURCES.concat(derived).forEach(src => {
    const voices = src.voice === 'pilots' ? pilots : src.voice === 'ship' ? ship : src.voice === 'cast' ? [''] : [src.voice]; // 'cast': each line names its own voice (the characters' exchanges)
    const items = src.lines ? src.lines().map(t => (typeof t === 'string' ? { key: '', text: t } : t)) : src.keys().map(k => ({ key: k, text: vpText(k) }));
    items.forEach(it => {
      if (!vpHasVar(it.text)) { voices.forEach(v => put(src.id, it.key, it.text, it.voice || v, it.eleven ? { eleven: it.eleven } : null)); return; }
      const ex = it.key && VOICEPACK_EXPAND[it.key] ? VOICEPACK_EXPAND[it.key]() : null;
      if (ex && ex.length) { ex.forEach(vars => { const filled = vpFill(it.text, vars); if (!vpHasVar(filled)) voices.forEach(v => put(src.id, it.key, filled, v)); }); return; }
      skipped.push({ source: src.id, key: it.key, text: it.text, why: 'has ' + (it.text.match(/\{[a-z0-9_]+\}/gi) || []).join(' ') + ' in it (a number or a name the game\'s tables do not list): kept live' });
    });
  });
  lines.sort((a, b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : a.id < b.id ? -1 : 1));
  return { lines, skipped, live: VOICEPACK_LIVE.slice(), silent: kk.silent, unclassified: kk.unclassified };
}
// the plan against an index (the tool's and the test's): what is recorded, what is to record, and what in the index is no line of the catalogue any more
function voicePackPlan(cat, rawIndex) {
  const have = rawIndex && rawIndex.lines && typeof rawIndex.lines === 'object' ? rawIndex.lines : {}, ids = new Set(cat.lines.map(l => l.id));
  const todo = cat.lines.filter(l => !(have[l.id] && have[l.id].text === l.text && have[l.id].voice === l.voice)), done = cat.lines.length - todo.length;
  const stale = Object.keys(have).filter(id => !ids.has(id));
  return { total: cat.lines.length, done, todo, stale, chars: todo.reduce((a, l) => a + l.text.length, 0), allChars: cat.lines.reduce((a, l) => a + l.text.length, 0) };
}
