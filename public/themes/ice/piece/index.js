// The Ice pieces: a penguin, a snowman and a polar bear (make-pieces.py draws the last two). Each is a file of the manifest with its
// own movement (themes/README.md, "piece"): this file gives the list, in the order of the manifest.
//
// The penguin: the flippers flap twice now and then.
// The snowman: the right arm waves and the end of the scarf sways.
// The polar bear: it blinks twice and its ears twitch, one after the other.

// Where a point of a piece's drawing is, in % of its frame: the frame is the viewBox of the piece's files (VB in make-pieces.py: the
// same numbers), set so that the piece fills it as every piece of the game does.
const where = ([x, y, w, h]) => (px, py) => `${(((px - x) / w) * 100).toFixed(2)}% ${(((py - y) / h) * 100).toFixed(2)}%`;
const SNOWMAN = where([17.76, 14.76, 148.48, 148.48]);
const BEAR = where([21.55, 39.8, 140.91, 140.91]);

const flapKeys = (deg) => [{ transform: "rotate(0deg)" }, { transform: `rotate(${deg}deg)`, offset: 0.25 }, { transform: "rotate(0deg)", offset: 0.5 }, { transform: `rotate(${deg * 0.8}deg)`, offset: 0.78 }, { transform: "rotate(0deg)" }];
const penguin = {
  file: "penguin.svg",
  fx: {
    every: 22, layers: [["ic-flip-l", "penguin-flipper-l.svg"], ["ic-flip-r", "penguin-flipper-r.svg"], ["ic-still", "penguin-body.svg"]],
    play: ([left, right]) => { left.animate(flapKeys(22), { duration: 1100, easing: "ease-in-out" }); right.animate(flapKeys(-22), { duration: 1100, easing: "ease-in-out" }); },
  },
};

const snowman = {
  file: "snowman.svg",
  fx: {
    every: 18,
    layers: [["ic-snowman-arm", "snowman-arm.svg"], ["ic-snowman-body", "snowman-body.svg"], ["ic-snowman-scarf", "snowman-scarf.svg"]],
    play: ([arm, , scarf]) => {
      arm.style.transformOrigin = SNOWMAN(120, 112); // the shoulder
      scarf.style.transformOrigin = SNOWMAN(106, 100); // the knot
      const wave = [0, -26, 8, -26, 8, -22, 0].map((deg, i, all) => ({ transform: `rotate(${deg}deg)`, offset: i / (all.length - 1), easing: "ease-in-out" }));
      arm.animate(wave, { duration: 2200 });
      scarf.animate([0, 9, -7, 8, -6, 4, 0].map((deg, i, all) => ({ transform: `rotate(${deg}deg)`, offset: i / (all.length - 1), easing: "ease-in-out" })), { duration: 2200 });
    },
  },
};

const bear = {
  file: "bear.svg",
  fx: {
    every: 14,
    layers: [["ic-bear-ear-l", "bear-ear-l.svg"], ["ic-bear-ear-r", "bear-ear-r.svg"], ["ic-bear-head", "bear-head.svg"], ["ic-bear-lids", "bear-lids.svg"]],
    play: ([earLeft, earRight, , lids]) => {
      earLeft.style.transformOrigin = BEAR(58, 70); // where the ears meet the head
      earRight.style.transformOrigin = BEAR(126, 70);
      lids.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.2 }, { opacity: 0, offset: 0.27 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.58 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1800 });
      const twitch = (deg) => [0, deg, 0, deg * 0.7, 0].map((d, i, all) => ({ transform: `rotate(${d}deg)`, offset: i / (all.length - 1), easing: "ease-in-out" }));
      earLeft.animate(twitch(-16), { duration: 900, delay: 300 });
      earRight.animate(twitch(16), { duration: 900, delay: 900 });
    },
  },
};

export default [penguin, snowman, bear];
