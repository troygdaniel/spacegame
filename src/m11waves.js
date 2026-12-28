// ---------- MISSION 1.1: THE MERCENARIES COME IN WAVES (Troy, 28 Dec 2026, after playing it). PRIVATE: PLAY LANE ONLY, like the story it belongs to (src/m1story.js) ----------
// Troy: "the enemies.. there aren't waves. its all at once. the 1.1 is too quick"
// HOW IT WAS: when the hail ended, eighteen mercenaries were on the field at once in three groups (src/m1groups.js: six charging, six on the flank, six at the back of the wedge), and a group that waited
// came as soon as he flew near it or shot at it, so in play all eighteen were on him inside a few seconds, and with the easy kills (src/m11easy.js) they were dead in under a minute.
// WHAT IS DIFFERENT while the switch is on (the feature m11waves, on; ?m11waves=0 is the mission as it was, to the letter), IN THE LEAN MISSION 1.1 ONLY, where the three groups were on:
//   FOUR WAVES       the rows of M11WAVES.waves: five, six, seven and eight (26 in all; it was 18). Wave 1 is the wedge that stands at the hail and charges when the talking ends: nobody else is on
//                    the field. Each later wave comes out of the dark, as a wedge, from its own side of the transport (wave 1 off one bow; wave 2 abaft the other beam; wave 3 astern on wave 1's side;
//                    wave 4 off the other bow), one ship bigger than the one before and of tougher kinds (skiffs, then cutters, then brutes).
//   A BREATH         the next wave is CALLED when `left` or fewer hostiles are alive, or `cap` s after the wave before came, whichever is first. The radio says so at once (a ship's line the game already
//                    had), the goal box counts "Wave 2 of 4", and the wave itself appears `gap` s later, `from` px away: it is some seconds more before it is on him.
//   NEVER MORE       than `most` hostiles alive at once (today's eighteen): a wave that would pass it waits until there is room.
//   THE ENDING       is the story's own (src/m1long.js m1longCost, src/m1acts.js): the slip to Ceres comes a lull after the last hostile is down, but not before the LAST wave has come; a breath
//                    with nothing alive is not the end. Its two latest ends (`costAt`, `capT`) are later, for a fight that is meant to last.
// Nothing else is written: no hull, gun or speed of any ship, the ambush before the hail, the hail's lines but Arjun's count (src/m1hailcount.js counts what stands there), every other mission.
// Pure: no Phaser. tests/feat-m11waves.mjs.
//   m11wavesApply(C)        at campNew (m1storyApply): is it on for this battle; the story's two latest ends          m11wavesIs(C)           it is on for this battle
//   m11wavesFleet(C, fleet) the kinds that stand at the hail (wave 1)                                               m11wavesHailCount(C)    how many that is (0: not on)
//   m11wavesStep(C, L)      each tick of the fight (m1longStep), in place of the three groups: true when on         m11wavesState(C)        PURE, for a picture or a test: null, or { n, total, alive, calling, came, ids }
//   m11wavesLine(C, L)      the goal box's line in the fight: the wave's number in its small line
const M11WAVES = {
  waves: [   // one row a wave. ships: its kinds, the leader first (it flies as a wedge behind him). from: [degrees off the transport's bow, px from her], where its leader appears; the degrees are toward the side wave 1 came from, minus is the other side. say: the ship's line when it is called
    { ships: ['brute', 'skiff', 'skiff', 'skiff', 'cutter'] },                                                                         // wave 1: five, the front of the story's wedge (it stands at the hail, about 55 degrees off one bow; no `from`, no line: the hail is its herald)
    { ships: ['cutter', 'skiff', 'cutter', 'skiff', 'skiff', 'skiff'], from: [-110, 2000], say: 'camp.say.l2wave2' },                 // wave 2: six, abaft the OTHER beam ("A second group, coming in from the far side.")
    { ships: ['cutter', 'cutter', 'cutter', 'skiff', 'cutter', 'skiff', 'skiff'], from: [150, 2000], say: 'camp.say.l2wave2b' },      // wave 3: seven, four cutters, ASTERN on wave 1's side ("A third group, from the other side.")
    { ships: ['brute', 'cutter', 'brute', 'cutter', 'cutter', 'brute', 'skiff', 'skiff'], from: [-30, 2000], say: 'camp.say.l3wave3' } // wave 4: eight, three brutes, off the OTHER bow ("Their last reserves are coming.")
  ],
  left: 1,          // the next wave is called when this few hostiles are alive
  cap: 75,          // s after a wave came: the next is called then at the latest
  gap: 12,          // s of quiet between the call and the wave's appearing
  most: 18,         // hostiles alive at once, at the most (today's opening rush): a wave that would pass it waits
  clear: 1300,      // px: a wave never appears nearer than this to the fighter he flies (it is put further out along its own line, `step` px at a time)
  step: 300, tries: 8,
  costAt: 360,      // s into the fight: the slip to Ceres at the latest (170 with the three groups)
  capT: 520         // s into the fight: the story's own way out (330 with the three groups)
};
const m11wavesIs = C => !!(C && C.m1 && C.m1.waves11);
function m11wavesApply(C) {
  const on = !!C && !!C.m1 && typeof campFeatureOn === 'function' && campFeatureOn('m11waves') && typeof m11leanIs === 'function' && m11leanIs(C) && typeof m1groupsOn === 'function' && m1groupsOn(C);
  if (!on) return false;
  C.m1.waves11 = { n: 0, came: [], ids: [], dueAt: null, called: [], side: 1 };
  if (typeof M1LONG === 'object') M1LONG.mercs.costAt = M11WAVES.costAt;   // (m1groupsApply writes both again at every battle's start, so they do not outlive this one)
  if (typeof M1STORY === 'object' && M1STORY.night) M1STORY.night.capT = M11WAVES.capT;
  return true;
}
const m11wavesFleet = (C, fleet) => (m11wavesIs(C) ? M11WAVES.waves[0].ships : fleet);
const m11wavesHailCount = C => (m11wavesIs(C) ? M11WAVES.waves[0].ships.length : 0);
const m11wavesFoes = C => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact);
function m11wavesAt(C, f, side, from) {   // where a wave's leader appears: on its own line from the transport, put further out along that line while the fighter he flies is near it
  const K = M11WAVES, me = C.cockpit ? C.by[C.cockpit.id] : null, a = (f.rot || 0) + side * from[0] * Math.PI / 180;
  for (let k = 0; ; k++) {
    const d = from[1] + k * K.step, p = { x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d };
    if (k >= K.tries || !me || !(me.hp > 0) || campDist(me, p) >= K.clear) return p;
  }
}
function m11wavesSpawn(C, f, i) {   // wave i (0 is the first) appears: a wedge behind its leader, noses on the transport, as tough as every mercenary of the story, charging her as the hail's wedge does
  const M = C.m1, K = M11WAVES, row = K.waves[i];
  const p = m11wavesAt(C, f, M.waves11.side || 1, row.from), face = Math.atan2(f.y - p.y, f.x - p.x), b = face + Math.PI, F = M1STORY.night.form, tough = M1STORY.night.tough, out = [];
  row.ships.forEach((kind, k) => {
    const r = k ? 1 + Math.floor((k - 1) / 2) : 0, side = k ? ((k - 1) % 2 ? 1 : -1) : 0;
    const u = campSpawn(C, kind, p.x + Math.cos(b) * F.back * r - Math.sin(b) * F.wide * r * side, p.y + Math.sin(b) * F.back * r + Math.cos(b) * F.wide * r * side); if (!u) return;
    u.rot = face; u.hp = u.maxHp = (u.maxHp || u.hp) * tough; u.goal = M1STORY.hail.goal; u.dep = true; u.grp = true; u.wave11 = i + 1; if (u.faction === 'pirate' || u.boat) u.prey = 'any';
    (M.fleet || (M.fleet = [])).push(u.id); out.push(u);
  });
  m1storyFormSet(C, out, M1STORY.night.mercBreak, 'freighter-t1');
  if (out.length) C.events.push({ type: 'wave', i: -1, x: out[0].x, y: out[0].y });   // (the picture glows the edge they come from; no rule reads it)
  return out.map(u => u.id);
}
function m11wavesStep(C, L) {
  const M = C && C.m1, W = M && M.waves11; if (!W) return false;
  const K = M11WAVES, f = C.by['freighter-t1'], total = K.waves.length; if (!f) return true;
  if (!W.n) {   // the tick after the scene let them go (m1storyRelease): the wedge of the hail is wave 1, and all of it charges
    const fl = (M.fleet || []).map(id => C.by[id]).filter(u => u && u.hp > 0); fl.forEach(u => { u.wave11 = 1; });
    W.n = 1; W.ids = [fl.map(u => u.id)]; W.came = [C.t];
    { const g = f.rot || 0, cross = fl.reduce((s, u) => s - Math.sin(g) * (u.x - f.x) + Math.cos(g) * (u.y - f.y), 0); W.side = cross < 0 ? -1 : 1; }   /* (the side of her bow wave 1 stands off: the later waves' sides are told from it) */
    L.split = { front: W.ids[0].slice(), back: [] }; L.front0 = fl.length;
  }
  const alive = m11wavesFoes(C).length;
  if (W.n < total) {
    if (W.dueAt == null && (alive <= K.left || (C.t - W.came[W.n - 1]) / 1000 >= K.cap)) {   // the next wave is called: the radio says so, and it appears after the quiet
      W.dueAt = C.t + K.gap * 1000; W.called[W.n] = C.t;
      const say = K.waves[W.n].say; if (say && typeof campSay === 'function') campSay(C, say);
    }
    if (W.dueAt != null && C.t >= W.dueAt && alive + K.waves[W.n].ships.length <= K.most) { W.ids.push(m11wavesSpawn(C, f, W.n)); W.came.push(C.t); W.n++; W.dueAt = null; }
  }
  if (L.merc == null && W.n >= total) L.merc = C.t;   // (the story's ending waits for the last wave: src/m1long.js m1longCost)
  if (C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact)) L.clearAt = null; else if (L.clearAt == null) L.clearAt = C.t;   // since when no hostile is alive
  return true;
}
function m11wavesState(C) {
  const W = C && C.m1 && C.m1.waves11; if (!W) return null;
  return { n: W.n, total: M11WAVES.waves.length, side: W.side, alive: m11wavesFoes(C).length, calling: W.dueAt != null, came: W.came.slice(), called: W.called.slice(), ids: W.ids.map(a => a.slice()) };
}
function m11wavesLine(C, L) {   // the goal box in the fight: "Guard the transport" and, small, "Wave 2 of 4, 5 left" (in a breath the wave that is coming; when the last wave is down, the box's own line)
  const S = L && C && C.m1 && C.m1.hail === 'fight' && !C.m1.act && !C.result && (L.id === 'm11.fight' || L.id === 'm11.slip') ? m11wavesState(C) : null; if (!S || !S.n || typeof uiText !== 'function') return L;
  if (!S.alive && S.n >= S.total) return L;
  const T = (key, vars, plain) => { const t = uiText(key, vars); return t && t !== key ? t : plain; }, n = Math.min(S.total, S.n + (S.calling ? 1 : 0));
  const wave = T('camp.of.spwave', { n, of: S.total }, 'Wave ' + n + ' of ' + S.total), left = S.alive > 0 ? T('camp.quiet.left', { n: S.alive }, S.alive + ' left') : '';
  return { id: 'm11.fight', text: T('camp.quiet.line.m11.fight', null, typeof CAMPQUIET_LINES === 'object' ? CAMPQUIET_LINES['m11.fight'] : L.text), sub: left ? wave + ', ' + left : wave };
}
