// The Pixel Camp pieces, three of them like every theme's: a gem (leaf), a potion (arcane) and a coin (gold), pixelfx pickups (MIT, Patch and Hugo Duprez:
// LICENSE-pixelfx.txt) baked by scripts/pixel-bake/bake.mjs. Each stands still and, now and then, plays once: the gem's sparkles wink round it, the coin turns in its place, the potion's
// brew sloshes and bubbles. <name>.svg is the piece at rest and <name>-sheet.png its play, 24 pictures side by side. Two layers per piece (themes/core/core.css counts on that, a few MB in all): the still, and the
// sheet, which shows one picture at a time as its background moves along the strip in steps; the still steps aside while it plays. (That moves a
// background-position, not a transform: the layer is a small one and it moves for two seconds in twenty. The strip as a long layer sliding under a clip would
// keep to the rule, but its texture would be twenty-four pieces wide.)
const N = 24;
const spin = (still, sheet, turn) => {
  still.animate([{ opacity: 0 }, { opacity: 0 }], { duration: turn });
  sheet.animate([
    ...Array.from({ length: N }, (_, k) => ({ offset: k / N, opacity: 1, backgroundPosition: `${(k / (N - 1)) * 100}% 0`, easing: "steps(1)" })),
    { offset: 1, opacity: 1, backgroundPosition: "100% 0" },
  ], { duration: turn });
};
const piece = (name, turn) => ({
  file: `${name}.svg`,
  fx: { every: 20, layers: [["px-still", `${name}.svg`], [`px-sheet px-sheet-${name}`, `${name}-sheet.png`]], play: ([still, sheet]) => spin(still, sheet, turn) },
});

export default [piece("gem", 2400), piece("potion", 2400), piece("coin", 1600)];
