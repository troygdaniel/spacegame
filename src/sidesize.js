// ---------- Side sizes: Troy's ships are drawn a bit bigger, the enemies a bit smaller (card ship-sizes-ours-bigger; Troy, 28 Dec 2026, after Mission 1.1) ----------
// Troy: "the ship sizes.. my ships should be a bit bigger .. the enemies smaller".
// TWO NUMBERS, one a side. Ask for more or less by changing them here:
const SIDESIZE = {
  ours: 1.15,                                            // how many times longer his side's small craft are DRAWN (1 = as they were)
  enemy: 0.85,                                           // and the enemy's small craft
  kinds: {                                               // which kinds each number covers. A ship is on a side by its KIND, since every table that draws a ship is by kind
    ours: ['fighter', 'freighter', 'miner', 'patrol'],   // the fighter he flies (Hale's), Noor's and Pim's, the transport and the haulers, the miners, Luna's patrol boats
    enemy: ['skiff', 'cutter', 'brute', 'tboat', 'lancer', 'raider', 'drone', 'gunship'], // the pirates' and the aliens' fighters, torpedo boats and gunships
  },                                                     // on neither list, so left as they are: the cruiser (carrier), the pirate leader's cruiser, the mothership, the towers and the stations
  mem: {},                                               // what this file last wrote where, so that a second pass starts from the game's own number and never multiplies twice
  applied: '',                                           // the numbers the tables hold now ('' = the game's own)
  armed: false                                           // true once a scene has asked (sideSizeWatch): only something that DRAWS turns the numbers on. A node suite or a bot that only steps the rules, and the page while it loads, keep the game's own tables
};
// THE DRAWN SIZE ONLY. A ship's drawn length and its hit circle are two numbers of one row (CAMP.size[kind]: len and hit), and src/campsizes.js campSizeApply is the one place that works
// both out, and with them the pictures' scales (CAMP_LOOK), the flat look's lengths (SLOOK.K px, SLOOKDRAW.len). This file is called at the end of it and multiplies the DRAWN numbers
// of the kinds above; the hit circles (CAMP.size[kind].hit, CAMP.pirateHit, a ship's r), the speeds, the ranges and every number the rules read stay. Everything drawn on or from a ship
// reads the same drawn length (the flames, the ribbons, the shields, the marks, the wreckage), so it goes with the hull.
//   sideSizeK(kind)    the factor of a kind: SIDESIZE.ours, SIDESIZE.enemy, or 1 (a capital ship, a kind on no list, the switch off)
//   sideSizeApply()    campSizeApply's last step: the drawn numbers times the factor
//   sideSizeWatch()    the scene asks every frame: when the switch or a number moved, the tables are worked out again (as an N-panel size row does)
const sideSizeOn = () => typeof campFeatureOn === 'function' && campFeatureOn('sidesize');
const sideSizeSide = kind => (SIDESIZE.kinds.ours.indexOf(kind) >= 0 ? 'ours' : SIDESIZE.kinds.enemy.indexOf(kind) >= 0 ? 'enemy' : '');
function sideSizeK(kind) { const s = sideSizeSide(kind), k = s ? SIDESIZE[s] : 1; return sideSizeOn() && k > 0 ? k : 1; }
const sideSizeKey = () => (SIDESIZE.armed && sideSizeOn() ? SIDESIZE.ours + ':' + SIDESIZE.enemy : '');
function sideSizePut(name, o, field, f) { // one drawn number: from the game's own (what is there now, unless it is what this file wrote last time) times f
  if (!o || !(o[field] > 0)) return;
  const m = SIDESIZE.mem[name], base = m && m.out === o[field] ? m.base : o[field], out = f === 1 ? base : base * f;
  SIDESIZE.mem[name] = { base, out }; o[field] = out;
}
function sideSizeApply() {
  SIDESIZE.kinds.ours.concat(SIDESIZE.kinds.enemy).forEach(kind => {
    const f = SIDESIZE.armed ? sideSizeK(kind) : 1;
    if (typeof CAMP === 'object' && CAMP && CAMP.size) sideSizePut('size.' + kind, CAMP.size[kind], 'len', f);
    if (typeof SLOOK === 'object' && SLOOK && SLOOK.K) sideSizePut('px.' + kind, SLOOK.K[kind], 'px', f);
    if (typeof SLOOKDRAW === 'object' && SLOOKDRAW && SLOOKDRAW.len) sideSizePut('len.' + kind, SLOOKDRAW.len, kind, f);
    if (typeof CAMP_LOOK === 'object' && CAMP_LOOK) sideSizePut('look.' + kind, CAMP_LOOK[kind], 'scale', f);
  });
  SIDESIZE.applied = sideSizeKey();
}
function sideSizeWatch() { SIDESIZE.armed = true; if (SIDESIZE.applied === sideSizeKey() || typeof campSizeApply !== 'function') return false; campSizeApply(); return true; }
