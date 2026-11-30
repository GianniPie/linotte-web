// The Spring pieces: a ladybird, a tulip and an egg (make-pieces.py draws the last two). Each is a file of the manifest with its
// own movement (themes/README.md, "piece"): this file gives the list, in the order of the manifest.
//
// The ladybird: the lids come over the drawing and it blinks twice, quickly.
// The tulip: the two side petals open, the one in front rises a little, and they close again.
// The egg: the cap lifts and a chick looks out, wobbling, then the cap comes back and the chick goes down.

const ladybird = {
  file: "ladybird.svg",
  fx: {
    every: 16, over: true, layers: [["sp-lids", "ladybug-lids.svg"]],
    play: ([lids]) => lids.animate([{ opacity: 0 }, { opacity: 1, offset: 0.07 }, { opacity: 1, offset: 0.24 }, { opacity: 0, offset: 0.31 }, { opacity: 0, offset: 0.55 }, { opacity: 1, offset: 0.62 }, { opacity: 1, offset: 0.79 }, { opacity: 0 }], { duration: 750 }),
  },
};

// Where a point of a piece's drawing is, in % of its frame: the frame is the viewBox of the piece's files (VB in make-pieces.py: the
// same numbers), set so that the piece fills it as every piece of the game does.
const where = ([x, y, w, h]) => (px, py) => `${(((px - x) / w) * 100).toFixed(2)}% ${(((py - y) / h) * 100).toFixed(2)}%`;
const TULIP = where([16.74, 30.74, 152.53, 152.53]);
const EGG = where([13.72, 18.72, 156.57, 156.57]);

const open = (deg) => [
  { transform: "rotate(0deg)", offset: 0, easing: "ease-out" }, { transform: `rotate(${deg}deg)`, offset: 0.3, easing: "ease-in-out" },
  { transform: `rotate(${deg * 0.8}deg)`, offset: 0.42, easing: "ease-in-out" }, { transform: `rotate(${deg}deg)`, offset: 0.58, easing: "ease-in-out" }, { transform: "rotate(0deg)", offset: 0.88 }, { transform: "rotate(0deg)" },
];
const tulip = {
  file: "tulip.svg",
  fx: {
    every: 15,
    layers: [["sp-tulip-stem", "tulip-stem.svg"], ["sp-tulip-l", "tulip-petal-l.svg"], ["sp-tulip-r", "tulip-petal-r.svg"], ["sp-tulip-c", "tulip-petal-c.svg"]],
    play: ([, left, right, front]) => {
      left.style.transformOrigin = right.style.transformOrigin = TULIP(92, 106); // the foot of the flower
      front.style.transformOrigin = TULIP(92, 108);
      left.animate(open(-22), { duration: 2600 });
      right.animate(open(22), { duration: 2600 });
      front.animate([
        { transform: "translateY(0) scaleY(1)", offset: 0, easing: "ease-out" }, { transform: "translateY(-3%) scaleY(1.05)", offset: 0.3, easing: "ease-in-out" },
        { transform: "translateY(-3%) scaleY(1.05)", offset: 0.58, easing: "ease-in-out" }, { transform: "translateY(0) scaleY(1)", offset: 0.88 }, { transform: "translateY(0) scaleY(1)" },
      ], { duration: 2600 });
    },
  },
};

const egg = {
  file: "egg.svg",
  fx: {
    every: 17,
    layers: [["sp-egg-chick", "egg-chick.svg"], ["sp-egg-bottom", "egg-bottom.svg"], ["sp-egg-cap", "egg-cap.svg"]],
    play: ([chick, , cap]) => {
      cap.style.transformOrigin = EGG(40, 110); // its left edge
      chick.style.transformOrigin = EGG(92, 125); // its feet
      cap.animate([
        { transform: "translateY(0) rotate(0deg)", offset: 0, easing: "ease-out" }, { transform: "translateY(-2%) rotate(-8deg)", offset: 0.14, easing: "ease-in-out" },
        { transform: "translateY(-7%) rotate(-34deg)", offset: 0.3, easing: "ease-in-out" }, { transform: "translateY(-7%) rotate(-34deg)", offset: 0.72, easing: "ease-in-out" },
        { transform: "translateY(0) rotate(0deg)", offset: 0.88 }, { transform: "translateY(0) rotate(0deg)" },
      ], { duration: 2800 });
      chick.animate([
        { transform: "translateY(0) rotate(0deg)", offset: 0.2, easing: "ease-out" }, { transform: "translateY(-9%) rotate(-5deg)", offset: 0.38, easing: "ease-in-out" },
        { transform: "translateY(-9%) rotate(5deg)", offset: 0.5, easing: "ease-in-out" }, { transform: "translateY(-9%) rotate(-4deg)", offset: 0.6, easing: "ease-in-out" },
        { transform: "translateY(-9%) rotate(0deg)", offset: 0.68, easing: "ease-in" }, { transform: "translateY(0) rotate(0deg)", offset: 0.84 },
      ], { duration: 2800 });
    },
  },
};

export default [ladybird, tulip, egg];
