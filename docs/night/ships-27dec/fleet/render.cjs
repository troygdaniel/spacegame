// contact sheets of the fleet painters: node render.cjs <out.png> <kind,kind,...> [big]
const fs = require('fs'), vm = require('vm');
const NC = require(process.env.CANVAS)   /* the folder of @napi-rs/canvas on this machine */;
const ROOT = process.env.ROOT || require('path').resolve(__dirname, '../../../..');
globalThis.PAINTSHIPS = { kinds: {}, add(k, p) { this.kinds[k] = p; } };
for (const f of ['paintships_fleet.js', 'paintships_pirates.js', 'paintships_aliens.js']) vm.runInThisContext(fs.readFileSync(ROOT + '/src/' + f, 'utf8') + (f === 'paintships_fleet.js' ? '\nglobalThis.PAINTFLEET = PAINTFLEET;' : ''), { filename: f });
const LIVE = { skiff: 50, cutter: 51.7, brute: 55.3, skiff0: 50, cutter0: 51.7, brute0: 55.3 };
const SUN = [-0.75, -0.66];
function ship(ctx, kind, x, y, L, a, o) {
  const p = PAINTSHIPS.kinds[kind], unit = L / p.len, ca = Math.cos(-a), sa = Math.sin(-a), n = Math.hypot(SUN[0], SUN[1]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(unit, unit);
  p.draw(ctx, Object.assign({ kind, unit, side: 'foe', pilot: null, leader: false, ace: false, roll: 0, light: [(SUN[0] * ca - SUN[1] * sa) / n, (SUN[0] * sa + SUN[1] * ca) / n], dmg: 0, t: 1.3, px: 1 / unit }, o || {}));
  ctx.restore();
}
const out = process.argv[2], kinds = (process.argv[3] || Object.keys(PAINTSHIPS.kinds).join(',')).split(','), mode = process.argv[4] || 'sheet';
if (mode === 'sheet') {
  const RH = 230, W = 1500, cv = NC.createCanvas(W, RH * kinds.length), ctx = cv.getContext('2d');
  ctx.fillStyle = '#0c2a30'; ctx.fillRect(0, 0, W, cv.height);
  kinds.forEach((k, i) => { const p = PAINTSHIPS.kinds[k], y = i * RH + RH / 2, play = LIVE[k] || p.len * 25, big = Math.min(330, Math.max(play * 4, 200)), bigL = k === 'mother' ? 250 : big;
    ctx.fillStyle = '#bfe'; ctx.font = '13px sans-serif'; ctx.fillText(k + '  len ' + p.len + '  play ' + play + 'px', 8, i * RH + 16);
    ctx.fillStyle = '#2468e0'; ctx.fillRect(20, y + 60, 50, 18);                       // a pilot's fighter, for scale
    const pl = Math.min(play, 250), sc = k === 'mother' ? 0.5 : 1;
    ship(ctx, k, 110, y - 20, play * sc, 0); ship(ctx, k, 110 + Math.max(80, play * sc * 0.9), y + 50, play * sc, 2.3, { roll: 0.5 });
    ship(ctx, k, 520, y, bigL, -0.25);
    ship(ctx, k, 860, y, bigL * 0.8, 0.5, { roll: 0.7, dmg: 1 });
    ship(ctx, k, 1120, y, bigL * 0.7, Math.PI, { roll: -0.5, dmg: 2, leader: true });
    ship(ctx, k, 1360, y, bigL * 0.7, -1.9, { dmg: 3, ace: true });
  });
  fs.writeFileSync(out, cv.toBuffer('image/png'));
} else if (mode === 'line') { // the whole fleet at play size, one picture: hostiles beside a blue block
  const cv = NC.createCanvas(1500, 760), ctx = cv.getContext('2d'); ctx.fillStyle = '#0c2a30'; ctx.fillRect(0, 0, 1500, 760);
  let x = 30, y = 90; kinds.forEach(k => { const p = PAINTSHIPS.kinds[k], play = LIVE[k] || p.len * 25, w = Math.max(play, 60) + 40; if (x + w > 1480) { x = 30; y += k === 'mother' ? 0 : 150; }
    if (k === 'mother') { ship(ctx, k, 1180, 520, 250, -0.2); ctx.fillStyle = '#bfe'; ctx.fillText(k, 1160, 740); return; }
    ship(ctx, k, x + w / 2, y, play, -0.2); ship(ctx, k, x + w / 2, y + 70, play, 0.9, { roll: 0.5 }); ctx.fillStyle = '#bfe'; ctx.font = '12px sans-serif'; ctx.fillText(k, x + 4, y - 60); x += w; });
  ctx.fillStyle = '#2468e0'; ctx.fillRect(30, 700, 50, 18); ctx.fillStyle = '#ff8420'; ctx.fillRect(90, 700, 50, 18); ctx.fillStyle = '#7e48c8'; ctx.fillRect(150, 700, 50, 18);
  fs.writeFileSync(out, cv.toBuffer('image/png'));
}
console.log('wrote', out, kinds.length);
