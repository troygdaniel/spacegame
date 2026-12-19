// ---------- Your bests are kept: the won card says the time to beat, and when you beat it (Troy, 19 Dec 2026, before a nap: "even if it was repetition, I would love to be able to play it over and over") ----------
// Before: a mission's best SCORE was kept for a replay (src/campaign.js campReplayDone), and nothing else: the fastest he ever flew it, the most kills, his best shooting were gone when the card closed.
// Now each win keeps, for that mission, on this computer (localStorage, CAMP.store + '.runbest'; nothing leaves the page): the fastest time, the most kills of his own, and his best share of shots on
// target (a run of CAMPRUNBEST.shots shots or more). The won card gets a row of pills: after the first win "Time to beat 3:12"; after that "Best time 2:58", or, when this run beat it, "New best time 2:51"
// in the card's green, with "Most kills yet" and "Best shooting yet" beside it when those were beaten too. The kills and the shooting come from the run's own count (src/camprunstats.js: with that
// switch off only the time is kept). A tuned run (the tuning panel) keeps and says nothing.
// Read only: the battle's time and the run's count are read; nothing is written to the sim, the score, the rank or the campaign's save. Asked once a win (src/campwonextra.js), so a card drawn again says
// the same. Switch: CAMP.flags.runbest (ON; set here, so the sim's table is not touched), ?runbest=0 in the address. Off: nothing is kept and the card is as it was.
//   campRunBestMerge(old, now)        PURE: old { t, kills, acc } or null, now { t (s), kills, acc (percent or null) } -> { best, first, news: { t, kills, acc } }
//   campRunBestLoad() / campRunBestSave(all)   every mission's bests { 'level.mission': { t, kills, acc } }; a broken or missing store is {}
//   campRunBestCard(res)              PURE: the row of pills for a merge's result
//   campRunBestDone(scene, sc)        a win: merged with what was kept, kept, and the card's row; once a battle (asked again it answers the same and keeps nothing more)
const CAMPRUNBEST = { shots: 30 }; // the shots a run must have fired before its share on target can be a best
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.runbest === undefined) CAMP.flags.runbest = true;
const campRunBestOn = () => typeof campFlag === 'function' && campFlag('runbest') && !campWonAddrOff('runbest');
function campRunBestMerge(old, now) {
  const num = v => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : null), o = old && typeof old === 'object' ? { t: num(old.t), kills: num(old.kills), acc: num(old.acc) } : null, n = { t: num(now && now.t), kills: num(now && now.kills), acc: num(now && now.acc) };
  if (!o || o.t === null) return { best: { t: n.t, kills: n.kills, acc: n.acc }, first: true, news: { t: false, kills: false, acc: false } };
  const news = { t: n.t !== null && n.t < o.t, kills: n.kills !== null && o.kills !== null && n.kills > o.kills, acc: n.acc !== null && o.acc !== null && n.acc > o.acc };
  return { best: { t: news.t ? n.t : o.t, kills: n.kills !== null && (o.kills === null || n.kills > o.kills) ? n.kills : o.kills, acc: n.acc !== null && (o.acc === null || n.acc > o.acc) ? n.acc : o.acc }, first: false, news };
}
function campRunBestLoad() { try { const v = JSON.parse(localStorage.getItem(CAMP.store + '.runbest') || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
function campRunBestSave(all) { try { localStorage.setItem(CAMP.store + '.runbest', JSON.stringify(all)); return true; } catch (e) { return false; } }
function campRunBestCard(res) {
  if (!res || !res.best || res.best.t === null) return null;
  const time = scrClock(res.best.t), pills = [res.first ? scrPillN(uiText('scr.card.run.tobeat', { time }), null) : res.news.t ? scrPillN(uiText('scr.card.run.newtime', { time }), true) : scrPillN(uiText('scr.card.run.besttime', { time }), null)];
  if (res.news.kills) pills.push(scrPillN(uiText('scr.card.run.newkills'), true));
  if (res.news.acc) pills.push(scrPillN(uiText('scr.card.run.newhits'), true));
  return { rows: [scrRowN(pills, { wrap: true, gap: 0.5 })], lines: [pills.map(p => p.text).join('. ') + '.'] };
}
function campRunBestDone(scene, sc) {
  if (!scene || !scene.camp || scene.tuned === true) return null;
  if (scene.runBest && scene.runBest.camp === scene.camp) return scene.runBest.out; // asked again for the same win
  const R = typeof campRunOf === 'function' ? campRunOf(scene) : null, acc = R && R.shots >= CAMPRUNBEST.shots && typeof campRunAccuracy === 'function' ? campRunAccuracy(R) : null;
  const now = { t: Math.max(0, Math.round(sc && typeof sc.t === 'number' ? sc.t : scene.camp.t / 1000)), kills: R ? R.kills : null, acc };
  const key = (scene.level | 0) + '.' + (scene.mi | 0), all = campRunBestLoad(), res = campRunBestMerge(all[key], now);
  all[key] = res.best; campRunBestSave(all);
  const out = campRunBestCard(res); scene.runBest = { camp: scene.camp, out, res };
  return out;
}
campWonExtraPart({ id: 'runbest', on: campRunBestOn, card: (scene, sc) => campRunBestDone(scene, sc) });
