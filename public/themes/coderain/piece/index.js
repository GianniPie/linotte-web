// The Code Rain pieces: a red pill, a terminal and a spoon (make-pieces.py draws the last two). Each is a file of the manifest with
// its own movement (themes/README.md, "piece"): this file gives the list, in the order of the manifest.
//
// The pill: a glint slides along it now and then.
//
// The terminal types a line of code, a dot at a time (a patch of the colour of the screen shrinks away and the characters
// show, the cursor, an underscore, stepping with it), the cursor blinks at the end, then the line fades and the cursor
// goes back to the prompt.
//
// The spoon bends: it is drawn in four pieces (handle, two pieces of neck, bowl), and the neck and the bowl turn about hinges,
// each hinge adding to the one before, so the spoon curves instead of folding. It springs back past straight and settles.

// The frame of each piece (the viewBox of its files: VB in make-pieces.py, the same numbers; the pill is by hand): set so that the piece
// fills it as every piece of the game does. Everything below that is a place or a distance in the drawing is turned into % of it here.
const VB = { pill: [28.87, 28.65, 130.77, 130.77], terminal: [31.87, 27.45, 123.1, 123.1], spoon: [30.11, 26.16, 131.68, 131.68] };
const pct = (units, vb) => (units / vb[2]) * 100; // a length of the drawing, in % of its frame
const where = ([x, y, w, h]) => (px, py) => `${(((px - x) / w) * 100).toFixed(2)}% ${(((py - y) / h) * 100).toFixed(2)}%`;

// ----- the pill -----
const pill = {
  file: "pill.svg",
  fx: {
    every: 20, over: true, layers: [["cr-glint", "pill-glint.svg"]],
    play: ([glint]) => glint.animate([
      { transform: `translate(-${pct(39.84, VB.pill).toFixed(2)}%, ${pct(30.71, VB.pill).toFixed(2)}%)`, opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { opacity: 1, offset: 0.8 },
      { transform: `translate(${pct(39.84, VB.pill).toFixed(2)}%, -${pct(30.71, VB.pill).toFixed(2)}%)`, opacity: 0 },
    ], { duration: 1400, easing: "ease-in-out" }),
  },
};

// ----- the terminal -----
const STEPS = 3;                                          // the dots of the line: at each step the cover shrinks and one more dot shows, and the cursor walks one dot on
const TRAVEL = pct(STEPS * 9.5 * 1.26, VB.terminal).toFixed(2) + "%"; // the cursor's walk, in % of the piece: 3 steps of 9.5 units of the drawing, at SCALE (1.26)
const COVER_END = ((50.25 - STEPS * 9.5) / 50.25).toFixed(4); // the cover is 50.25 wide (terminal-cover.svg); after the last dot it is what is left of it
const terminal = {
  file: "terminal.svg",
  fx: {
    every: 16,
    layers: [["cr-still", "terminal-still.svg"], ["cr-type", "terminal-type.svg"], ["cr-cover", "terminal-cover.svg"], ["cr-cursor", "terminal-cursor.svg"]],
    play: ([, type, cover, cursor]) => {
      cover.style.transformOrigin = where(VB.terminal)(141.77, 118.46); // the cover shrinks towards its right edge (x 39.5 of the screen), on the baseline (y 21 of the screen, at SCALE)
      const step = `steps(${STEPS})`;
      const end = { transform: `translateX(${TRAVEL})` };
      const blink = (offset, on) => ({ offset, opacity: on ? 1 : 0, easing: "steps(1)", ...end });
      // the line is there from the start, under the cover; it fades at the end
      type.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.82 }, { opacity: 0, offset: 0.92 }, { opacity: 0 }], { duration: 3000 });
      // the cover (a flat patch of the screen's colour, so shrinking it shows nothing stretched) shrinks from the left, a character
      // in steps, its right edge staying where it is (piece.css), and snaps back when the line is gone
      const shrunk = { transform: `scaleX(${COVER_END})` };
      cover.animate([
        { transform: "scaleX(1)", offset: 0, easing: step },
        { ...shrunk, offset: 0.36, easing: "steps(1)" },
        { ...shrunk, offset: 0.93 },
        { transform: "scaleX(1)" },
      ], { duration: 3000 });
      // the cursor walks with it, blinks at the end of the line, and goes back
      cursor.animate([
        { transform: "translateX(0)", opacity: 1, offset: 0, easing: step },
        { ...end, opacity: 1, offset: 0.36, easing: "steps(1)" },
        blink(0.42, false), blink(0.5, true), blink(0.58, false), blink(0.66, true), blink(0.74, false), blink(0.82, true),
        { transform: "translateX(0)", opacity: 1, offset: 0.93 },
        { transform: "translateX(0)", opacity: 1 },
      ], { duration: 3000 });
    },
  },
};

// ----- the spoon -----
// The hinges, along the spoon's axis (x = 0 is the middle of the piece; the same numbers as HINGES in make-pieces.py). The axis
// runs on the diagonal, the bowl up and to the right. A point of the axis, in % of the piece's frame:
const K = Math.SQRT1_2;
const at = (x) => ({ x: ((92 + x * K - VB.spoon[0]) / VB.spoon[2]) * 100, y: ((92 - x * K - VB.spoon[1]) / VB.spoon[3]) * 100 });
const [H1, H2, H3] = [at(-26), at(-12), at(2)];
const d12 = { x: H2.x - H1.x, y: H2.y - H1.y }, d23 = { x: H3.x - H2.x, y: H3.y - H2.y }, d13 = { x: H3.x - H1.x, y: H3.y - H1.y };
const T = (p, s = 1) => `translate(${(p.x * s).toFixed(3)}%, ${(p.y * s).toFixed(3)}%)`;
// The three moving pieces, for a bend of `a` degrees at each hinge. They all turn about the first hinge (their transform-origin):
// the first piece by a; the second by a about the first hinge and by a more about the second; and so on.
const bend = (a) => [
  `rotate(${a}deg)`,
  `rotate(${a}deg) ${T(d12)} rotate(${a}deg) ${T(d12, -1)}`,
  `rotate(${a}deg) ${T(d12)} rotate(${a}deg) ${T(d23)} rotate(${a}deg) ${T(d13, -1)}`,
];
const spoon = {
  file: "spoon.svg",
  fx: {
    every: 20,
    layers: [["cr-sp0", "spoon-0.svg"], ["cr-sp1", "spoon-1.svg"], ["cr-sp2", "spoon-2.svg"], ["cr-sp3", "spoon-3.svg"]],
    play: ([, ...pieces]) => {
      const A = (Math.random() < 0.5 ? -1 : 1) * 17; // the way it bends (and how far: 51 degrees at the bowl)
      const keys = [[0, 0], [0.2, A], [0.27, A * 1.06], [0.34, A * 0.97], [0.48, A], [0.62, -A * 0.28], [0.74, A * 0.1], [0.85, -A * 0.04], [1, 0]];
      pieces.forEach((el, i) => {
        el.style.transformOrigin = `${H1.x.toFixed(2)}% ${H1.y.toFixed(2)}%`;
        el.animate(keys.map(([offset, a]) => ({ offset, transform: bend(a)[i], easing: "ease-in-out" })), { duration: 2600 });
      });
    },
  },
};

export default [pill, terminal, spoon];
