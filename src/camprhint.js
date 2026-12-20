// ---------- THE HINT BY THE MOUSE: what a right click will do here, for who is picked (Troy, 18 Dec 2026) ----------
// Troy's rule: the right click orders ONLY whoever is picked (a pilot, the cruiser, or Hale himself), never the whole wing (src/camprclick.js). So that he need not guess, while someone is picked a small chip beside
// the pointer says what a right click will do on what is under it: attack (a hostile), guard (a ship of his), fly here (empty space, a place), mine (a rock), dock (Hale on the cruiser with no fight near),
// or "on a job" for a pilot the story is flying. With nobody picked there is no chip (a right click gives no order then). Nothing is forked: the thing under the pointer is found by the click orders' own
// campClickOrdHit, who is picked by campRClickSel, so the chip says what the click will really do.
// In EVERY mission where the right click orders (campRClickOn: the game's page, the lab, a lane). Switch: CAMP.flags.m1deploy, ?m1deploy=0 (the one switch of that day's batch: src/m1deploy.js). The picture only.
// Pure (no Phaser): tests/m1deploy-rclick.mjs. The chip itself is src/camprhintdraw.js. Words: content/text/m1deploy.md (camp.dep.rhint.*), shown, never said.
//   campRHintOn(C)                  is it on for this battle
//   campRHint(C, wx, wy, zoom)      the hint for a world point: { verb: 'attack' | 'guard' | 'go' | 'mine' | 'dock' | 'busy', word, who (the name of who is picked), name (of the thing; '' for empty space) } or null
// THE CHIP GOES AWAY (Troy, 19 Dec 2026, playing: "selecting the target.. shows the 'right click to ...' but doesnt go away"). A selection never lets go by itself (src/camprclick.js), so the chip followed the
// pointer for the rest of the mission. Now it is up for CAMPRHINTCLEAR.ms after it first says something NEW (another ship picked, or the pointer on another thing, so another word), and it goes at once when an order
// is given (the right click itself, E, Enter: the click orders' own count, C.clickord.n). It comes back the next time it has something new to say. The picture only.
// Switch: CAMP.flags.rhintclear (ON; set here, so the sim's table is not touched), ?rhintclear=0 in the address: the chip stays up as it did.
//   campRHintClearOn()              the switch
//   campRHintFresh(V, H, now, n)    PURE: may the chip show now. V: the memory kept by the caller ({}), H: the hint (or null), now: ms of any steady clock, n: the count of orders and picks (C.clickord.n)
const campRHintOn = C => typeof m1deployFlag === 'function' && m1deployFlag() && typeof campRClickOn === 'function' && campRClickOn(C);
function campRHint(C, wx, wy, zoom) {
  if (!campRHintOn(C) || C.result || typeof campClickOrdHit !== 'function' || typeof campRClickSel !== 'function') return null;
  if (typeof campWeStory === 'function' && campWeStory(C, null)) return null; // a cinematic or an act of the story: nobody is his to order
  const sel = campRClickSel(C); if (!sel || !sel.unit || !(sel.unit.hp > 0)) return null;
  const hit = campClickOrdHit(C, wx, wy, zoom); if (!hit || (hit.unit && hit.unit === sel.unit)) return null; // on himself: no order fits
  if (sel.who === 'hale' && C.fq && C.fq.docked) return null;
  let verb = hit.kind === 'hostile' ? 'attack' : hit.kind === 'rock' ? 'mine' : hit.kind === 'friend' || hit.kind === 'hale' ? 'guard' : 'go';
  if (hit.kind === 'cruiser') verb = sel.who === 'hale' && !(typeof campClickOrdFight === 'function' && campClickOrdFight(C, sel.unit)) ? 'dock' : 'guard'; // (Hale on her: in a fight he guards her, else he docks)
  if (hit.kind === 'place' && sel.who === 'pilot') verb = 'guard';
  if (sel.who === 'pilot' && typeof campWeStory === 'function' && campWeStory(C, sel.unit)) verb = 'busy';
  return { verb, word: typeof uiText === 'function' ? uiText('camp.dep.rhint.' + verb) : verb, who: sel.name, name: hit.kind === 'point' ? '' : hit.name || '' };
}
const CAMPRHINTCLEAR = { ms: 4000 }; // how long the chip stays up after it last had something new to say
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.rhintclear === undefined) CAMP.flags.rhintclear = true;
function campRHintClearOn() { let on = typeof campFlag === 'function' && campFlag('rhintclear'); try { if (on && typeof location !== 'undefined' && location && /[?&]rhintclear=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ } return on; }
function campRHintFresh(V, H, now, n) {
  if (!V || !H) { if (V) V.key = ''; return false; }
  if (!campRHintClearOn()) return true;
  const key = [H.who, H.verb, H.name].join('|');
  if (key !== V.key) { V.key = key; V.at = now; V.n = n; V.done = false; } // something new to say: who is picked, or what the pointer is on
  else if (n !== V.n) { V.n = n; V.done = true; }                           // an order was given since: it has been said
  return !V.done && now - V.at >= 0 && now - V.at < CAMPRHINTCLEAR.ms;
}
