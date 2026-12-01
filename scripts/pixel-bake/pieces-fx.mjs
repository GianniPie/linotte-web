// Two effects of our own for the pieces, made of the parts of pixelfx's gem and coin (MIT, Patch and Hugo Duprez: the licence is in the theme's
// folder): a gem that stands still with its sparkles winking round it, and a coin that turns in its place with nothing round it. They are
// functions of the time like the library's effects (draw(p, t, o)), so bake.mjs bakes them the same way.
import { fit, rand, TAU, WHITE } from "./pixelfx/core/index.js";
import { Layer, brilliant, drawGem, glint, coin3d } from "./pixelfx/fx/pickups/_lib.js";

const palette = ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"];

// the gem of gem-spin.js, at rest (a facet turned a little towards the light) and in its place: no bob, no turn; its sparkles are the library's
const GEM = brilliant({ r: 7.5, crown: 3.2, table: 0.5, pavilion: 9.5, girdle: 0.9 });
const LG = new Layer(32, 32), HOVER_GEM = 19;
export const gemMagic = {
  meta: { name: "Gem, still, with sparkles", duration: 2.4, loop: true, fps: 30, options: { palette, seed: 6 } },
  draw(p, t, o) {
    const C = fit(o.palette, 8), T = this.meta.duration, y = -HOVER_GEM;
    drawGem(LG, p, GEM, 0, y, 0.45, C, { tilt: 0.22 });
    if (o.rest) return; // at rest: the gem alone, not a sparkle (the owner: no little sparkle on the gem while it stands still)
    for (let i = 0; i < 8; i++) { // (the sparkles of gem-spin.js: eight, one after another, each for 0.4 s)
      const life = 0.4, age = (((t - (i / 8) * T - rand(i, o.seed, 3) * 0.1) % T) + T) % T;
      if (age > life) continue;
      const a = rand(i, o.seed, 1) * TAU + i * 2.4, d = 10 + rand(i, o.seed, 2) * 7, k = Math.sin((age / life) * Math.PI);
      glint(p, Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - age * 6, Math.round(2.4 * k * (0.6 + 0.4 * rand(i, 9))), i % 3 ? C[6] : WHITE, 0.4 * k);
    }
  },
};

// the coin of coin-spin.js, turning on its edge in its place: no bob, no glints, no sparkles (its own shine on its face stays)
const LC = new Layer(32, 32), R = 7, TH = 3, HOVER_COIN = 17;
export const coinPlain = {
  meta: { name: "Coin, in place", duration: 1.6, loop: true, fps: 30, options: { palette, seed: 3 } },
  draw(p, t, o) {
    const C = fit(o.palette, 8), th = (t / this.meta.duration) * TAU;
    coin3d(LC, p, 0, -HOVER_COIN, R, TH, th, C);
  },
};
