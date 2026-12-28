// not in the smoke: what a PLAYER sees on the Title and the Settings screen, read the same way whichever look the page has (the Chrome suites chat.mjs, settings.mjs and contentui.mjs import it)
// chrome: starts a headless Chrome. Run it only when nobody is at the Mac, and with the word --chrome (the suite runner refuses it otherwise)
// Card space-game-tests-old-screens (1 Dec 2026). The new screens (src/scrsettings.js, src/scrhost.js) put the Title's cards and the Settings tabs on PAGE panels, so the words are in the page, not in the
// canvas's Text objects the old suites walked. This reads what is on the screen: the page text of the Settings panel when it has one (the new look), the canvas texts when it has not (the old look, ?screens=0,
// the second pass of the batch). Words are compared without case: the page sets some labels in capitals with CSS (innerText gives them in capitals), the old canvas wrote them in capitals itself.
import { sleep } from './cdp.mjs';

export const SE = "game.scene.getScene('Settings')";
// is the new look of the screens on in this page (what a player has: CAMP.flags.screens)
export const newScreens = t => t.ev("typeof scrOn === 'function' && scrOn()");
const canvasOf = scene => `(() => { const out = []; const walk = o => { if (o.type === 'Text') out.push(o.text); if (o.list) o.list.forEach(walk); }; game.scene.getScene('${scene}').children.list.forEach(walk); return out.join('|'); })()`;
// the words on the Settings screen (or the Title's: scene 'Title'), one line. The new look draws a hundred milliseconds after the model changes (SCRSET.tick), so it waits a moment first
export async function shown(t, scene = 'Settings') {
  if (await newScreens(t)) {
    await sleep(260);
    return t.ev(`(() => { const s = game.scene.getScene('${scene}'); const root = s && s.scrHost && s.scrHost.root && s.scrHost.root.isConnected ? s.scrHost.root : null; return (root ? root.innerText : document.body.innerText).replace(/\\s+/g, ' '); })()`);
  }
  return t.ev(canvasOf(scene));
}
// the words of the whole page (everything a player can read), canvas texts of the scene added in the old look
export const pageText = t => t.ev("document.body.innerText.replace(/\\s+/g, ' ')");
export const has = (text, word) => (word instanceof RegExp ? word.test(text) : String(text).toLowerCase().includes(String(word).toLowerCase()));
export const count = (text, re) => (String(text).match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) || []).length;
// the controls that are switched ON on the new Settings screen (a pill or a tab), by their words
export const pillsOn = t => t.ev(`[...${SE}.scrHost.root.querySelectorAll('.sc-pill.on, .sc-tab.on')].map(e => e.textContent.trim().replace(/\\s+/g, ' '))`);
// the screen position, in the page's pixels, of a point of the scene's own coordinates (the fill camera shifts and zooms the picture: a click at game x * scale misses by the shift)
export const screenPoint = (t, scene, gx, gy) => t.ev(`(() => { const cam = game.scene.getScene('${scene}').cameras.main, r = game.canvas.getBoundingClientRect(), k = r.width / game.scale.width; return { x: r.left + (${gx} - cam.worldView.x) * cam.zoom * k, y: r.top + (${gy} - cam.worldView.y) * cam.zoom * k }; })()`);
// text that runs past the edge of its own box on the new screen (a word cut off): the words of those elements, an empty list when nothing is cut off
export const cutOff = t => t.ev(`(() => { const root = ${SE}.scrHost && ${SE}.scrHost.root; if (!root) return []; return [...root.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map(e => e.textContent.trim().slice(0, 40)); })()`);
// the same words as separate lines (one per piece of text on the Settings screen): the new look's leaf elements, the old look's canvas Text objects
export async function lines(t, scene = 'Settings') {
  if (await newScreens(t)) {
    await sleep(260);
    return t.ev(`(() => { const s = game.scene.getScene('${scene}'); const root = s && s.scrHost && s.scrHost.root && s.scrHost.root.isConnected ? s.scrHost.root : null; if (!root) return []; return [...root.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => e.textContent.trim().replace(/\\s+/g, ' ')); })()`);
  }
  return t.ev(`(() => { const out = []; const walk = o => { if (o.type === 'Text') out.push(o.text); if (o.list) o.list.forEach(walk); }; game.scene.getScene('${scene}').children.list.forEach(walk); return out; })()`);
}
