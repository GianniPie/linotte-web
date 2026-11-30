// The Code Rain board: black glass tiles in a glowing green frame (board.css). Now and then the picture glitches, as a bad signal does:
// a veil of snow flickers and a few bands of interference (green, magenta, cyan) jump sideways for half a second, and the tiles
// under each band slip a little to the right or to the left with it (the signs and the pieces on them go along).
// The bands are made once and only lit when it happens (each one a layer of its own, hidden, so nothing is made or dropped
// while the game goes on); they sit over the tiles and under the pieces.
import { motionAllowed } from "../../core/theme-core.js";

let ctx = null;

const BANDS = 6; // the first is the veil over the whole board, the others are the bands
const rnd = (a, b) => a + Math.random() * (b - a);
// each keyframe holds its value until the next one (a jump, not a slide): the easing has to be on the keyframes, not on the animation
const hold = (frames) => frames.map((f) => ({ ...f, easing: "steps(1)" }));

// The tiles whose row is under a band slip sideways by the same steps as the band (a fraction of the band's own jumps)
function slipTiles(tiles, gridRect, top, height, shifts, d, delay) {
    const centre = top + height / 2; // in % of the board's height
    tiles.forEach((tile) => {
        const r = tile.getBoundingClientRect();
        const mid = ((r.top + r.height / 2 - gridRect.top) / gridRect.height) * 100;
        if (Math.abs(mid - centre) > ((r.height / gridRect.height) * 100) / 2) return; // the band is not over this row
        const at = (k) => `translateX(${shifts[k] * 0.7}%)`; // % of the tile's own width
        // a tile is not a layer of ours: it says that it is moving (data-fx-live), so that the global rules reach it when a game is over
        // or the sparks play (themes/core/theme-core.js)
        tile.dataset.fxLive = "";
        const slip = tile.animate(hold([
            { transform: at(0) }, { transform: at(1), offset: 0.1 }, { transform: at(2), offset: 0.3 }, { transform: at(0), offset: 0.45 },
            { transform: at(3), offset: 0.6 }, { transform: at(0), offset: 0.8 }, { transform: at(0) },
        ]), { duration: d, delay });
        slip.onfinish = slip.oncancel = () => { delete tile.dataset.fxLive; };
    });
}

function glitchOnce() {
    const layer = document.querySelector(".cr-glitch");
    if (!layer || !motionAllowed()) return; // (the second burst of a pair comes from a timer of its own)
    const tiles = ctx.grid.querySelectorAll(".tile"), gridRect = ctx.grid.getBoundingClientRect();
    const dur = rnd(380, 760);
    layer.querySelectorAll("i").forEach((el, i) => {
        if (i === 0) { // the veil of snow: flickers on and off, in steps
            el.animate(hold([
                { opacity: 0 }, { opacity: 0.5, offset: 0.06 }, { opacity: 0.08, offset: 0.2 }, { opacity: 0.35, offset: 0.34 },
                { opacity: 0, offset: 0.5 }, { opacity: 0.25, offset: 0.7 }, { opacity: 0, offset: 0.82 }, { opacity: 0 },
            ]), { duration: dur });
            return;
        }
        const s = Math.random() < 0.5 ? -1 : 1, d = dur * rnd(0.55, 0.85), delay = rnd(0, dur - d);
        const top = rnd(0, 90), height = rnd(2.5, 14);
        const shifts = [0, s * rnd(2, 9), -s * rnd(2, 9), s * rnd(1, 6)]; // in % of the band's width
        el.style.top = top + "%";
        el.style.height = height + "%";
        el.animate(hold([
            { opacity: 0, transform: "translateX(0)" },
            { opacity: 0.8, transform: `translateX(${shifts[1]}%)`, offset: 0.1 },
            { opacity: 0.8, transform: `translateX(${shifts[2]}%)`, offset: 0.3 },
            { opacity: 0, transform: "translateX(0)", offset: 0.45 },
            { opacity: 0.8, transform: `translateX(${shifts[3]}%)`, offset: 0.6 },
            { opacity: 0, transform: "translateX(0)", offset: 0.8 },
            { opacity: 0, transform: "translateX(0)" },
        ]), { duration: d, delay });
        slipTiles(tiles, gridRect, top, height, shifts, d, delay);
    });
}

// now and then, and sometimes twice in a row
function glitchBurst() {
    glitchOnce();
    if (Math.random() < 0.2) setTimeout(glitchOnce, 520 + Math.random() * 300);
}

export default {
    skin: "coderain",
    mount(c) {
        ctx = c;
        const layer = ctx.layer(ctx.grid, "div", "cr-glitch");
        for (let i = 0; i < BANDS; i++) layer.append(document.createElement("i"));
        ctx.every(12000, 26000, glitchBurst, { first: 4000 + Math.random() * 5000 });
    },
    unmount() {
        ctx?.stop();
        document.querySelectorAll(".cr-glitch").forEach((el) => el.remove());
        ctx = null;
    },
};
