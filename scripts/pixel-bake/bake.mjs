// Bakes two pixelfx effects (MIT, Patch and Hugo Duprez: see pixelfx/LICENSE and pixelfx/NOTICE.md, copied with the theme as
// public/themes/pixel/LICENSE-pixelfx.txt) into the pictures the Pixel Camp theme shows:
//   the camp fire  -> public/themes/pixel/background/fire-00.png ... fire-15.png  (180 x 120, the scene box, transparent)
//   the pieces     -> public/themes/pixel/piece/<name>.svg (at rest) and <name>-sheet.png (24 pictures side by side, one turn): the gem (leaf), the
//                    potion (arcane) and the coin (gold), three pixelfx pickups
// Both effects are loops that are a pure function of the time, so a frame is just "draw at time t": no simulation to run.
// Run:  node scripts/pixel-bake/bake.mjs     (the theme's other pictures come from public/themes/pixel/make-pixel.py)
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { createFrame, createFx, composite } from "./pixelfx/core/index.js";
import * as camp from "./pixelfx/fx/fire/campfire.js";
import { PAL } from "./pixelfx/core/index.js";
import { gemMagic, coinPlain } from "./pieces-fx.mjs";
import * as potion from "./pixelfx/fx/pickups/potion.js";

const THEME = new URL("../../public/themes/pixel/", import.meta.url).pathname;

// ---- a PNG writer (no dependency): 8-bit RGBA, no filter
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0); out.write(type, 4, "latin1"); data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// ---- the camp fire: 45 pictures (15 a second) of its 3 second loop, drawn in the scene box 180 x 120 (the logs' base at (90, 110)) and cut to the
// area the fire ever covers, BOX, which is where the theme puts it
const CAMP = { frames: 45, w: 180, h: 120, x: 90, y: 110, height: 14, light: 0.7, minAlpha: 3, box: [39, 27, 142, 120] };
const OUT = new URL("./out/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
for (let k = 0; k < CAMP.frames; k++) {
  const frame = createFrame(CAMP.w, CAMP.h);
  const fx = createFx(camp, { x: CAMP.x, y: CAMP.y, height: CAMP.height, light: CAMP.light });
  fx.update((k / CAMP.frames) * camp.meta.duration);
  fx.draw(frame);
  const rgba = new Uint8ClampedArray(CAMP.w * CAMP.h * 4);
  composite(frame, rgba, null);
  const [bx0, by0, bx1, by1] = CAMP.box, bw = bx1 - bx0, bh = by1 - by0, cut = new Uint8ClampedArray(bw * bh * 4);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const from = ((by0 + y) * CAMP.w + bx0 + x) * 4, to = (y * bw + x) * 4;
    if (rgba[from + 3] >= CAMP.minAlpha) for (let c = 0; c < 4; c++) cut[to + c] = rgba[from + c]; // the faintest glow is dropped
  }
  writeFileSync(`${OUT}fire-${String(k).padStart(2, "0")}.png`, png(bw, bh, cut));
}

// ---- the pieces: one turn of an effect (its loop) in N pictures side by side in one sheet, and the first picture as a still SVG. The effect is drawn
// without its floor shadow and halo (a piece has none: it must fill its frame) and with its bob cancelled (a piece does not move about in its tile:
// the effect is drawn at the height that makes up for it). Only the pixels that are nearly opaque and inside `inside` are kept.
const N = 24, hex2 = (n) => n.toString(16).padStart(2, "0");
function bakePiece({ name, mod, palette, size, x, y, bob = 0, inside, margin = 0, rest = false }) {
  const picture = (k, o = {}) => {
    const frame = createFrame(size[0], size[1]);
    const fx = createFx(mod, { x, y: y + bob * Math.sin((k / N) * 2 * Math.PI), palette: PAL[palette], ...o });
    fx.update((k / N) * mod.meta.duration);
    fx.draw(frame, "front");
    const rgba = new Uint8ClampedArray(size[0] * size[1] * 4);
    composite(frame, rgba, null);
    const px = [];
    for (let py = 0; py < size[1]; py++) for (let pxx = 0; pxx < size[0]; pxx++) {
      const i = (py * size[0] + pxx) * 4, a = rgba[i + 3];
      if (a < 140 || !inside(pxx + 0.5, py + 0.5)) continue;
      px.push({ x: pxx, y: py, r: rgba[i], g: rgba[i + 1], b: rgba[i + 2], a: a >= 250 ? 255 : a });
    }
    return px;
  };
  const all = Array.from({ length: N }, (_, k) => picture(k));
  // the body: what stays of the opaque pixels when the thin parts (the sparkles' arms) are taken off (an opening with a 3 x 3 square), grown back
  // by a pixel where there were pixels (a gem's sharp tip is thin too), and the largest piece of that
  const bodyOf = (px) => {
    const K = (x, y) => y * 1000 + x, around = (k) => { const out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out.push(k + dy * 1000 + dx); return out; };
    const opaque = new Set(px.filter((p) => p.a === 255).map((p) => K(p.x, p.y)));
    const erode = (set) => new Set([...set].filter((k) => around(k).every((n) => set.has(n))));
    const dilate = (set) => new Set([...set].flatMap(around));
    const grown = new Set([...dilate(dilate(erode(opaque)))].filter((k) => opaque.has(k)));
    const done = new Set();
    let best = [];
    for (const k of grown) {
      if (done.has(k)) continue;
      const stack = [k], comp = []; done.add(k);
      while (stack.length) { const q = stack.pop(); comp.push(q); for (const n of around(q)) if (grown.has(n) && !done.has(n)) { done.add(n); stack.push(n); } }
      if (comp.length > best.length) best = comp;
    }
    const xs = best.map((k) => k % 1000), ys = best.map((k) => (k - (k % 1000)) / 1000);
    return { x0: Math.min(...xs), x1: Math.max(...xs) + 1, y0: Math.min(...ys), y1: Math.max(...ys) + 1, keys: new Set(best) };
  };
  // the loop starts at the picture where the body's longer side is biggest (a turning coin is widest face-on): that is the piece at rest, and it fills
  // the frame; that first picture has no sparkles (the still must not show half a glint), the others keep theirs
  // (among the pictures with that longer side, the one with the fewest white pixels: the flash that sweeps a coin's face would be a white crescent at rest)
  const long = all.map((px) => { const b = bodyOf(px); return Math.max(b.x1 - b.x0, b.y1 - b.y0); });
  const white = all.map((px) => px.filter((p) => p.r > 235 && p.g > 235 && p.b > 235).length);
  const first = all.map((_, k) => k).filter((k) => long[k] === Math.max(...long)).sort((m, n) => white[m] - white[n])[0];
  all.push(...all.splice(0, first));
  if (rest) all[0] = picture(0, { rest: true }); // the piece at rest (the still and the first picture of the sheet) has no sparkle: they come in as it plays
  const bodies = all.map(bodyOf);
  all[0] = all[0].filter((p) => bodies[0].keys.has(p.y * 1000 + p.x) || (p.a < 255 && [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => bodies[0].keys.has((p.y + dy) * 1000 + p.x + dx)))));
  // the frame every picture of the piece shares (themes/README.md, rule 10): a square, a whole number of pixels, centred on the piece's body (its place
  // is the same in every picture, so nothing shifts) and as small as holds it: the piece fills it, as the classic pieces do (the piece card,
  // scripts/piece-card, measures this against them). `margin` more pixels round it in the sheet (not in the still) are room for the sparkles.
  const x0 = Math.min(...bodies.map((b) => b.x0)), x1 = Math.max(...bodies.map((b) => b.x1)), y0 = Math.min(...bodies.map((b) => b.y0)), y1 = Math.max(...bodies.map((b) => b.y1));
  const S = Math.max(x1 - x0, y1 - y0), vx = Math.round((x0 + x1) / 2 - S / 2), vy = Math.round((y0 + y1) / 2 - S / 2), C = S + 2 * margin;
  const cell = (px, m) => px.filter((p) => p.x >= vx - m && p.x < vx + S + m && p.y >= vy - m && p.y < vy + S + m);
  // the sheet: N cells of C x C pixels
  const sheet = new Uint8ClampedArray(N * C * C * 4);
  all.forEach((px, k) => { for (const p of cell(px, margin)) { const i = ((p.y - vy + margin) * N * C + k * C + p.x - vx + margin) * 4; sheet[i] = p.r; sheet[i + 1] = p.g; sheet[i + 2] = p.b; sheet[i + 3] = p.a; } });
  writeFileSync(`${THEME}piece/${name}-sheet.png`, png(N * C, C, sheet));
  // the still: the first picture as rects of one row each, runs of one colour
  const rows = new Map();
  for (const p of cell(all[0], 0)) { const key = `${p.y}|#${hex2(p.r)}${hex2(p.g)}${hex2(p.b)}|${p.a}`; (rows.get(key) ?? rows.set(key, []).get(key)).push(p.x); }
  let body = "";
  for (const [key, xs] of rows) {
    const [py, color, a] = key.split("|"); xs.sort((m, n) => m - n);
    for (let i = 0; i < xs.length;) { let j = i; while (xs[j + 1] === xs[j] + 1) j++; body += `<rect x="${xs[i]}" y="${py}" width="${xs[j] - xs[i] + 1}" height="1" fill="${color}"${a === "255" ? "" : ` fill-opacity="${(a / 255).toFixed(2)}"`}/>`; i = j + 1; }
  }
  writeFileSync(`${THEME}piece/${name}.svg`, `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Pixel Camp piece "${name}", from a pixelfx pickup (MIT, Patch and Hugo Duprez: LICENSE-pixelfx.txt) baked by scripts/pixel-bake/bake.mjs; ${name}-sheet.png is its turn, ${N} pictures of ${C} x ${C} side by side (the piece ${S} x ${S} in the middle, ${margin} pixels of room round it). The viewBox is the square frame it fills (themes/README.md, rule 10). -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${S} ${S}" shape-rendering="crispEdges">${body}</svg>\n`);
  console.log(`${name}: ${N} pictures, frame ${S} x ${S}, sheet cell ${C} x ${C}${margin ? ` (inset: calc(10% - 80% * ${margin} / ${S}) in piece.css)` : ""}`);
}
const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) <= r;
bakePiece({ name: "gem", mod: gemMagic, palette: "leaf", size: [64, 64], x: 32, y: 56, inside: circle(32, 37, 17), margin: 5, rest: true });
bakePiece({ name: "coin", mod: coinPlain, palette: "gold", size: [56, 56], x: 28, y: 48, inside: circle(28, 31, 11) });
bakePiece({ name: "potion", mod: potion, palette: "arcane", size: [56, 72], x: 28, y: 64, bob: 1.4, inside: (x, y) => x >= 17 && x < 39 && y >= 29 && y < 56 });
