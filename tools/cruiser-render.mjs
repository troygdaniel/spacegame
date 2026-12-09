// The title's cruiser (src/cruiser3d.js): the designs as pictures and as geometry for Blender.
//   node tools/cruiser-render.mjs png OUT.png [design] [w] [h] [ss]   one design (spear, hammer, wedge, twin) to a PNG on a preview sky
//   node tools/cruiser-render.mjs sheet OUT.png                       the four designs side by side on one sheet (2 by 2)
//   node tools/cruiser-render.mjs json OUT.json [design|all]          the blocks as JSON for tools/blender_cruiser.py: { design, hatch, quads: [{ p: [[x,y,z] x4], c: [r,g,b], e (lit), id }] }
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
vm.runInThisContext(readFileSync(join(ROOT, 'src/cruiser3d.js'), 'utf8') + '\n;globalThis.cr3Model = cr3Model; globalThis.cr3Render = cr3Render; globalThis.CR3 = CR3;');
const [mode, out, a3, a4, a5, a6] = process.argv.slice(2), DESIGNS = Object.keys(CR3.build);
const crc = (() => { const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }); return b => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const png = (file, W, H, data) => { const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; Buffer.from(data.buffer, data.byteOffset + y * W * 4, W * 4).copy(raw, y * (W * 4 + 1) + 1); } const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); };
const sky = (d, W, H, ox, oy, TW, TH) => { const hs = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }; // a preview sky: a dark teal glow and stars behind her (the game has its own)
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = ((y + oy) * W + x + ox) * 4, a = d[i + 3] / 255, gx = (x / TW - 0.55) * 2, gy = (y / TH - 0.5) * 2, g = Math.max(0, 1 - Math.hypot(gx, gy) * 0.8), st = hs(x + ox, y + oy) > 0.9985 ? 200 + hs(y, x) * 55 : 0, bg = [4 + g * 10 + st, 10 + g * 26 + st, 18 + g * 34 + st]; for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * a + bg[c] * (1 - a); d[i + 3] = 255; } };
if (mode === 'json') { const names = a3 && a3 !== 'all' ? [a3] : DESIGNS; const res = names.map(n => { const m = cr3Model({ design: n }); return { design: n, hatch: m.hatch, quads: m.quads.map(q => ({ p: q.p.map(v => v.map(x => +x.toFixed(3))), c: q.c.map(x => +x.toFixed(3)), e: q.e, id: q.id, pl: q.pl ? 1 : 0, sm: q.sm ? 1 : 0, np: q.np ? 1 : 0, plate: q.plate ? 1 : 0 })) }; });
  writeFileSync(out, JSON.stringify(names.length === 1 ? res[0] : res)); console.log(names.join(',') + ' -> ' + out); }
else if (mode === 'sheet') { const TW = 800, TH = 450, W = TW * 2, H = TH * 2, d = new Uint8ClampedArray(W * H * 4);
  DESIGNS.forEach((n, i) => { const t0 = Date.now(), img = cr3Render(cr3Model({ design: n }), { w: TW, h: TH, ss: 2 }), ox = (i % 2) * TW, oy = Math.floor(i / 2) * TH; for (let y = 0; y < TH; y++) d.set(img.data.subarray(y * TW * 4, (y + 1) * TW * 4), ((y + oy) * W + ox) * 4); sky(d, W, H, ox, oy, TW, TH); console.log(n + ' ' + (Date.now() - t0) + ' ms'); });
  png(out, W, H, d); console.log('sheet -> ' + out); }
else { const n = a3 || 'spear', W = +a4 || 1600, H = +a5 || 900, SS = +a6 || 2, m = cr3Model({ design: n }), t0 = Date.now(), img = cr3Render(m, { w: W, h: H, ss: SS }); sky(img.data, W, H, 0, 0, W, H); png(out, W, H, img.data); console.log(`${n}: quads ${m.quads.length}  render ${Date.now() - t0} ms -> ${out}`); }
