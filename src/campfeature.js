// ---------- FEATURE FILES: a new switch brings its own flag, panel row, words and voice rule in ONE file of its own (docs/CHANGING.md) ----------
// Before this, every new switch added a line to the same five lists (CAMP.flags in src/campaign.js, CAMP_TUNE.rows in src/camptune.js, UI_TEXT in src/contenttables.js,
// VOICEPACK_FAMILIES in src/voicepack.js, the harness list in tests/nodegame.mjs), at the same place as every other branch: a merge conflict each time.
// A feature file is src/feat_<id>.js, made by `node tools/new-feature.mjs <id> "<label>"`. It holds one table written one key a line, and hands it over:
//
//   const FEAT_DEMO = {
//     id: 'demo',                            // the master switch: CAMP.flags.demo, the row 'demo' of the N panel, ?demo=0 in the address
//     group: 'view',                         // the N panel's heading the rows stand under (CAMP_TUNE.groups)
//     master: null,                          // or the id of a switch that must be on too (a row under another feature's master)
//     harness: 'off',                        // 'off': a node suite that has no word of it runs with the master off (nodeGame({ demo: 'table' }) asks for the table's); 'table': as written
//     flags: {
//       demo: true,                          // what it does, in a line
//     },
//     rows: [{ id: 'demo' }],                // each: a switch row (kind 'flag', flag = id, when 'now', this group) unless it says otherwise; its label is camp.ui.tune.row.<id>
//     text: {
//       'camp.ui.tune.row.demo': 'Demo',     // the same words as content/text/feat-demo.md (tests/features.mjs checks they agree)
//     },
//     families: [],                          // voice rules for keys no rule of src/voicepack.js covers: { re: /^camp\.demo\./, why: 'shown, never said' }
//   };
//   campFeature(FEAT_DEMO);
//
// The lists are only ADDED to, after they were made, and nothing already there is changed: a name that is already taken is refused and listed in
// CAMP_FEATURES_BAD (tests/features.mjs fails on it), so a feature can never silently replace a switch, a row or a line of the game.
// The switches that were in the game before this file stay where they are (moving them would break every open branch); new ones come this way.
//   campFeature(F)        hand a feature's table over (at load, after the game's own tables)
//   campFeatureOn(id)     is the switch on: the flag, the address over it (?id=0, ?id=1), and its feature's master if it has one. The one reading for every new switch.
//   campFeatureOf(id)     the feature a switch belongs to, or null
const CAMP_FEATURES = [];                    // every feature's table, in load order
const CAMP_FEATURES_BAD = [];                // 'demo: flag quiet is already taken' ...
function campFeature(F) {
  if (!F || typeof F.id !== 'string' || !/^[a-z][a-z0-9]*$/.test(F.id)) { CAMP_FEATURES_BAD.push('a feature with no plain id'); return null; }
  const bad = w => { CAMP_FEATURES_BAD.push(F.id + ': ' + w); }, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (CAMP_FEATURES.some(x => x.id === F.id)) { bad('handed over twice'); return null; }
  CAMP_FEATURES.push(F);
  const table = 'FEAT_' + F.id.toUpperCase();
  if (typeof CAMP === 'object' && CAMP && CAMP.flags) Object.keys(F.flags || {}).forEach(k => { if (has(CAMP.flags, k)) bad('flag ' + k + ' is already taken'); else CAMP.flags[k] = F.flags[k]; });
  if (typeof CAMP_TUNE === 'object' && CAMP_TUNE && Array.isArray(CAMP_TUNE.rows)) (F.rows || []).forEach(r => {
    if (!r || !r.id) return bad('a row with no id');
    if (CAMP_TUNE.rows.some(x => x.id === r.id)) return bad('row ' + r.id + ' is already taken');
    const row = Object.assign({ kind: 'flag', group: F.group, flag: r.id, when: 'now' }, r); if (row.kind === 'flag') row.table = table;   // table: where its default is written (tools/apply-tuning.mjs)
    if (CAMP_TUNE.groups.indexOf(row.group) < 0) return bad('row ' + r.id + ' names no group of the panel');
    CAMP_TUNE.rows.push(row);
  });
  if (typeof UI_TEXT === 'object' && UI_TEXT) Object.keys(F.text || {}).forEach(k => { if (!has(UI_TEXT, k)) UI_TEXT[k] = F.text[k]; });   // (a key the content pack has already put there keeps the pack's words; tests/features.mjs fails on a key that is also the game's own)
  if (typeof VOICEPACK_FAMILIES === 'object' && VOICEPACK_FAMILIES) (F.families || []).forEach(f => { if (f && f.re instanceof RegExp) VOICEPACK_FAMILIES.push(f); else bad('a voice rule with no pattern'); });
  return F;
}
function campFeatureOf(id) { return CAMP_FEATURES.find(F => F.id === id || (F.flags && Object.prototype.hasOwnProperty.call(F.flags, id))) || null; }
function campFeatureAddr(id) { // ?id=0 (off, no, false) or ?id=1 (on, yes, true): false or true; null when the address says nothing
  try { const m = typeof location === 'object' && !!location && new RegExp('[?&]' + id + '(?:=([^&#]*))?(?:&|#|$)', 'i').exec(String(location.search || '')); return m ? addrSwitch(m[1] === undefined ? '' : m[1]) : null; } catch (e) { return null; }
}
function campFeatureOn(id) {
  const F = campFeatureOf(id), a = campFeatureAddr(id), on = a === null ? !!(typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags[id]) : a;
  if (!on) return false;
  if (F && id !== F.id && !campFeatureOn(F.id)) return false;                 // a row of a feature needs the feature's own master
  return !(F && id === F.id && F.master) || campFeatureOn(F.master);           // and the feature's master needs the master it stands under
}
