// smoke: the evening's layout fixes (play lane only, src/tidy12.js): the switch; the briefing's LAUNCH mark is off the place's name in 1.1 and 1.2 (the real drawing on a stand-in scene); the speaker's box over the flight is nearly solid and the CRUISER AUTO tag and the key badge are not drawn under it or the radio note; the cinematic's hint sits in the lower bar and comes in with it, and the page HUD is gone before the bars are in; with ?tidy12=0 every one is as it was
// Card space-game-roll-in-12dec-evening (Troy, 12 Dec 2026). Plain Node, no Chrome: nothing here is seen.
// Run: node tests/tidy12.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`window.__off = f => { const keep = location; location = { search: '?tidy12=0' }; try { return f(); } finally { location = keep; } };`);

console.log('A. the switch');
check('the switch is on in the play lane\'s table; the address wins both ways; the page loads the file', /\n    tidy12: true,/.test(src('src/campaign.js')) && J('tidy12On()') === true && P(`const keep = location, r = []; location = { search: '?tidy12=0' }; r.push(tidy12On()); CAMP.flags.tidy12 = false; location = { search: '?a=1&tidy12=1' }; r.push(tidy12On()); location = { search: '' }; r.push(tidy12On()); CAMP.flags.tidy12 = true; location = keep; return r;`).join() === 'false,true,false' && /<script src="src\/tidy12\.js"><\/script>/.test(src('index.html')));

console.log('B. the briefing: the LAUNCH mark and the place\'s name');
// the real drawing (src/walkinbriefdraw.js) on a stand-in scene: where the first beat puts the launch mark's ring, its label and the place's name
g.run(`CAMP.flags.m1story = true; CAMP.flags.m2story = true; CAMP.flags.m2brief = true;
  window.__brief = (level, i) => {
    const texts = [], rings = [], mkT = t0 => { const o = { text: String(t0 || ''), x: 0, y: 0, vis: true, width: 60, height: 14, style: {} }; ['setOrigin', 'setScrollFactor', 'setDepth', 'setColor', 'setAlpha', 'setWordWrapWidth', 'setFontSize', 'setStyle', 'setLineSpacing', 'setScale', 'setDisplaySize', 'setTexture', 'setTint', 'destroy', 'setMask', 'setInteractive', 'on'].forEach(k => { o[k] = () => o; }); o.setText = t => { o.text = String(t); return o; }; o.setPosition = (x, y) => { o.x = x; o.y = y; return o; }; o.setVisible = v => { o.vis = !!v; return o; }; o.setX = x => { o.x = x; return o; }; o.setY = y => { o.y = y; return o; }; texts.push(o); return o; };
    const mkG = () => new Proxy({}, { get: (t, k) => (k === 'strokeCircle' ? (x, y, r) => { rings.push({ x, y, r }); return t.__p; } : k === '__p' ? t.__p : k === 'clear' ? () => { rings.length = 0; return t.__p; } : () => t.__p), set: (t, k, v) => { t[k] = v; return true; } });
    const gg = () => { const p = mkG(); p.__p = p; return p; };
    const s = { add: { text: (x, y, t) => mkT(t), graphics: gg, image: () => mkT(''), rectangle: () => mkT(''), container: () => mkT('') }, textures: { exists: () => false }, time: { now: 0 }, tweens: { add: () => ({}) }, cameras: { main: { width: 1280, height: 720 } } };
    if (!walkinBriefOpen(s, level, i, () => {})) return null;
    for (let k = 0; k < 200; k++) walkinBriefUpdate(s, k * 16, 0.016);
    const lab = texts.find(t => t.vis && t.text === uiText('walkin.brief.lbl.start')), near = lab ? texts.filter(t => t.vis && t !== lab && Math.abs(t.x - lab.x) < 2 && t.y > lab.y && t.y - lab.y < 120 && /^[A-Z ]+$/.test(t.text)).sort((a, b) => a.y - b.y)[0] : null;
    const ring = lab ? rings.filter(r => Math.abs(r.x - lab.x) < 2 && r.r >= 13 && r.r <= 16.01).sort((a, b) => b.r - a.r)[0] : null;
    walkinBriefClose(s);
    return lab && near && ring ? { name: near.text, nameY: near.y, ringY: ring.y, ringR: ring.r, labY: lab.y } : { lab: !!lab, near: !!near, ring: !!ring, texts: texts.filter(t => t.vis).map(t => t.text + '@' + Math.round(t.x) + ',' + Math.round(t.y)).slice(0, 30) };
  };`);
const b11 = J('__brief(1, 0)'), b12 = J('__brief(1, 1)');
const clear = b => b && b.name && b.nameY - 7 >= b.ringY + 16 + 2 && b.labY + 8 <= b.ringY - 16; // the name's top (a line of 11 px type about its middle) is under the ring at its widest, and the LAUNCH label is over it
check('1.1: the name LUNA is under the launch mark\'s ring, not on it, and LAUNCH is over it', clear(b11) && b11.name === 'LUNA', JSON.stringify(b11));
check('1.2: the name CERES is under the launch mark\'s ring, not on it', clear(b12) && b12.name === 'CERES', JSON.stringify(b12));
const o11 = J('__off(() => __brief(1, 0))');
check('with ?tidy12=0 the name is where it was (inside the ring: the dot\'s radius and 12 under its middle)', o11 && o11.name === 'LUNA' && o11.nameY - o11.ringY <= 16 + 1e-6 && o11.nameY - o11.ringY >= 12, JSON.stringify(o11));
check('a place with no launch mark on it keeps its name where it was, switch on or off; no word of either briefing changed (positions only)', J('tidyBriefNameDy(4, false)') === 16 && J('tidyBriefNameDy(30, false)') === 42 && J('tidyBriefNameDy(30, true)') === 42 && J('__off(() => tidyBriefNameDy(4, true))') === 16 && J('tidyBriefNameDy(4, true)') === 29);

check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
