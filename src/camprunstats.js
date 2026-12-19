// ---------- How you flew: the won card says your shooting and your best streak (Troy, 19 Dec 2026, before a nap: "even if it was repetition, I would love to be able to play it over and over") ----------
// Before: the won card said the time, the cruiser's hull, the ships lost and (when he flew) his kills. Nothing said how WELL he shot, so two runs with the same kills read the same and there was nothing of
// his own flying to beat next time.
// Now the run keeps, for the fighter he flies: the shots he fired, the shots that landed on a hostile, his kills, his longest streak (kills within CAMPRUN.streak ms of each other, the kill confirm's own
// streak) and the torpedoes he shot down. The won card gets one more row of numbers: Shots on target (a percent, once he has fired CAMPRUN.least shots), Best streak (from 2), Torpedoes shot down (from 1).
// A run flown from the cruiser alone adds no row.
// Read only (src/campjuice.js: it is one of the feel pieces, with no picture and no sound): the sim's 'wingshot', 'hit', 'boom' and 'torpedo' events are counted; nothing is written to the sim and the score
// is not touched. Switch: CAMP.flags.runstats (ON; set here, so the sim's table is not touched), ?runstats=0 in the address, and ?juice=0 with the rest of the feel pieces. Off: the card as it was.
//   campRunNew()                       a run's count at its start
//   campRunHear(R, e, meId, t)         PURE but for R: one sim event heard for the fighter he flies (meId; null in the cruiser: nothing is counted), t the battle clock in ms
//   campRunAccuracy(R)                 PURE: the percent of his shots that landed (0 to 100, whole), or null before he has fired CAMPRUN.least shots
//   campRunOf(scene)                   the run's count of this battle, or null (the switch is off, or no flight)
//   campRunCard(R)                     PURE: what the won card adds: { rows, lines } or null (nothing worth saying)
const CAMPRUN = { streak: 5000, least: 10 }; // ms between kills of one streak (CAMPJKILL.streak); the shots before a percent means something
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.runstats === undefined) CAMP.flags.runstats = true;
const campRunNew = () => ({ shots: 0, hits: 0, kills: 0, streak: 0, best: 0, torps: 0, killAt: -1e9, hitId: null, hitAt: -1e9, flown: false });
function campRunHear(R, e, meId, t) {
  if (!R || !e || !meId) return R;
  if (e.type === 'wingshot' && e.id === meId) { R.shots++; R.flown = true; }
  else if (e.type === 'hit' && e.by === meId && e.side === 'own' && e.id !== meId) { R.hits++; R.hitId = e.id; R.hitAt = t; }
  else if (e.type === 'boom' && e.by === meId && e.team === 'alien' && !e.pod && e.kind !== 'torpedo') { R.kills++; R.streak = t - R.killAt >= 0 && t - R.killAt < CAMPRUN.streak ? R.streak + 1 : 1; R.killAt = t; if (R.streak > R.best) R.best = R.streak; }
  else if (e.type === 'torpedo' && e.stage === 'shot' && e.id === R.hitId && t - R.hitAt >= 0 && t - R.hitAt <= 50) { R.torps++; R.hitId = null; } // (his hit on it and its end come in one tick: src/campjuicetorp.js)
  return R;
}
const campRunAccuracy = R => (R && R.shots >= CAMPRUN.least ? Math.max(0, Math.min(100, Math.round(100 * R.hits / R.shots))) : null);
const campRunOn = () => typeof campJuiceOn === 'function' && campJuiceOn('runstats') && !campWonAddrOff('runstats');
const campRunOf = scene => (campRunOn() && scene && scene.juice && scene.juice.run && scene.juice.run.flown ? scene.juice.run : null);
function campRunCard(R) {
  if (!R || !R.flown) return null;
  const acc = campRunAccuracy(R), stats = [], words = [];
  if (acc !== null) { stats.push(scrStatN(uiText('scr.card.run.hits'), acc + '%')); words.push(uiText('scr.card.run.hits') + ' ' + acc + '%'); }
  if (R.best >= 2) { stats.push(scrStatN(uiText('scr.card.run.streak'), R.best)); words.push(uiText('scr.card.run.streak') + ' ' + R.best); }
  if (R.torps >= 1) { stats.push(scrStatN(uiText('scr.card.run.torps'), R.torps)); words.push(uiText('scr.card.run.torps') + ' ' + R.torps); }
  return stats.length ? { rows: [scrRowN(stats, { gap: 1.6 })], lines: [words.join(', ') + '.'] } : null;
}
campJuicePart({
  id: 'runstats', flag: 'runstats',
  reset(s) { s.juice.run = campRunNew(); },
  event(s, e, me) { if (s.juice.run && me && !campWonAddrOff('runstats')) campRunHear(s.juice.run, e, me.id, s.camp.t); }
});
campWonExtraPart({ id: 'runstats', on: campRunOn, card: scene => campRunCard(campRunOf(scene)) });
