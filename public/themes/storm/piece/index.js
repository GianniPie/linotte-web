// The Storm pieces: an umbrella, a thundercloud and a rain boot (make-pieces.py draws the last two). Each is a file of the
// manifest with its own movement (themes/README.md, "piece"): this file gives the list, in the order of the manifest.
//
// The umbrella: the canopy twirls once now and then (the shine stays).
// The thundercloud: the bolt flashes twice and lights the cloud, which shudders, and three drops fall.
// The boot: it hops twice into its puddle, a ring spreads and drops fly up.

const umbrella = {
  file: "umbrella.svg",
  fx: {
    every: 26, layers: [["st-spin", "umbrella-canopy.svg"], ["st-still", "umbrella-shine.svg"]],
    play: ([canopy]) => canopy.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 1500, easing: "cubic-bezier(.45, 0, .25, 1)" }),
  },
};

// Where a point of a piece's drawing is, in % of its frame: the frame is the viewBox of the piece's files (VB in make-pieces.py: the
// same numbers), set so that the piece fills it as every piece of the game does.
const where = ([x, y, w, h]) => (px, py) => `${(((px - x) / w) * 100).toFixed(2)}% ${(((py - y) / h) * 100).toFixed(2)}%`;
const BOOT = where([13.97, 18.72, 156.06, 156.06]);

// a movement that jumps from one value to the next instead of sliding: the easing is on each keyframe
const hold = (frames) => frames.map((f) => ({ easing: "steps(1)", ...f }));

const nimbus = {
  file: "nimbus.svg",
  fx: {
    every: 18,
    layers: [["st-nimbus-cloud", "nimbus-cloud.svg"], ["st-nimbus-glow", "nimbus-glow.svg"], ["st-nimbus-bolt", "nimbus-bolt.svg"], ["st-nimbus-drops", "nimbus-drops.svg"]],
    play: ([cloud, glow, bolt, drops]) => {
      const shudder = hold([
        { transform: "translateX(0)", offset: 0 }, { transform: "translateX(-1.6%)", offset: 0.1 }, { transform: "translateX(1.6%)", offset: 0.14 },
        { transform: "translateX(-1.2%)", offset: 0.3 }, { transform: "translateX(1.2%)", offset: 0.34 }, { transform: "translateX(0)", offset: 0.42 }, { transform: "translateX(0)" },
      ]);
      cloud.animate(shudder, { duration: 2400 });
      bolt.animate(hold([
        { transform: "translateX(0)", opacity: 1, offset: 0 }, { transform: "translateX(-1.6%)", opacity: 0.1, offset: 0.1 }, { transform: "translateX(1.6%)", opacity: 1, offset: 0.14 },
        { transform: "translateX(-1.2%)", opacity: 0.1, offset: 0.3 }, { transform: "translateX(1.2%)", opacity: 1, offset: 0.34 }, { transform: "translateX(0)", opacity: 1, offset: 0.42 }, { transform: "translateX(0)", opacity: 1 },
      ]), { duration: 2400 });
      glow.animate(hold([
        { opacity: 0, transform: "translateX(0)", offset: 0 }, { opacity: 0.85, transform: "translateX(-1.6%)", offset: 0.1 }, { opacity: 0.1, transform: "translateX(1.6%)", offset: 0.14 },
        { opacity: 0.7, transform: "translateX(-1.2%)", offset: 0.3 }, { opacity: 0, transform: "translateX(1.2%)", offset: 0.34 }, { opacity: 0, transform: "translateX(0)" },
      ]), { duration: 2400 });
      drops.animate([
        { opacity: 0, transform: "translateY(-6%)", offset: 0.18 }, { opacity: 1, transform: "translateY(-2%)", offset: 0.26 },
        { opacity: 1, transform: "translateY(7%)", offset: 0.8 }, { opacity: 0, transform: "translateY(10%)", offset: 1 },
      ], { duration: 2400, easing: "ease-in" });
    },
  },
};

const boot = {
  file: "boot.svg",
  fx: {
    every: 17,
    layers: [["st-boot-puddle", "boot-puddle.svg"], ["st-boot", "boot-shoe.svg"], ["st-boot-ripple", "boot-ripple.svg"], ["st-boot-splash", "boot-splash.svg"]],
    play: ([, foot, ripple, splash]) => {
      foot.style.transformOrigin = BOOT(92, 157.6); // the heel, on the puddle
      ripple.style.transformOrigin = BOOT(92, 160); // the middle of the puddle
      foot.animate([
        { transform: "translateY(0) rotate(0deg)", offset: 0, easing: "ease-out" }, { transform: "translateY(-15%) rotate(-5deg)", offset: 0.22, easing: "ease-in" },
        { transform: "translateY(0) rotate(0deg)", offset: 0.42, easing: "ease-out" }, { transform: "translateY(-6%) rotate(2deg)", offset: 0.56, easing: "ease-in" },
        { transform: "translateY(0) rotate(0deg)", offset: 0.7 }, { transform: "translateY(0) rotate(0deg)" },
      ], { duration: 1800 });
      // a ring and drops each time it lands
      ripple.animate([
        { opacity: 0, transform: "scale(.4)", offset: 0 }, { opacity: 0.95, transform: "scale(.4)", offset: 0.42 }, { opacity: 0, transform: "scale(1.5)", offset: 0.78 },
        { opacity: 0.8, transform: "scale(.4)", offset: 0.7001 }, { opacity: 0, transform: "scale(1.2)", offset: 1 },
      ].sort((a, b) => a.offset - b.offset), { duration: 1800, easing: "ease-out" });
      splash.animate([
        { opacity: 0, transform: "translateY(0) scale(.6)", offset: 0.4 }, { opacity: 1, transform: "translateY(-14%) scale(1)", offset: 0.5, easing: "ease-in" },
        { opacity: 0, transform: "translateY(3%) scale(1)", offset: 0.68 },
      ], { duration: 1800, easing: "ease-out" });
    },
  },
};

export default [umbrella, nimbus, boot];
