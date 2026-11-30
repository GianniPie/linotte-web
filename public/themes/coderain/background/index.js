// The Code Rain sky: three tiles of code falling at three speeds, a green haze at the top behind the icons, a single bright column
// that streaks across the screen now and then, and a flicker of the nearest rain. The drawings and the CSS of these layers
// (.cr-*) are in this folder (make-coderain.py makes the drawings); the rules about when anything may move are global.
import { fxHosts } from "../../core/background.js";

// A column of code falls across the whole screen, fast and straight (sometimes two or three, one after the other).
function streakOne(x) {
    const H = window.innerHeight, fall = H + 320;
    fxHosts().forEach((fx) => {
        const el = document.createElement("i");
        el.className = "cr-streak";
        el.style.left = x + "%";
        fx.append(el);
        el.animate([
            { opacity: 0, transform: "translateY(-290px)", offset: 0 },
            { opacity: 0.95, offset: 0.1 },
            { opacity: 0.95, offset: 0.85 },
            { opacity: 0, transform: `translateY(${H}px)`, offset: 1 },
        ], { duration: fall / 0.55, easing: "linear" }).onfinish = () => el.remove();
    });
}
function streakOnce() {
    const count = Math.random() < 0.3 ? 2 + Math.floor(Math.random() * 2) : 1;
    for (let i = 0; i < count; i++) setTimeout(() => streakOne(3 + Math.random() * 94), i * (300 + Math.random() * 500));
}

// The picture stutters for an instant: the nearest rain dips and comes back, twice.
function flickerOnce() {
    document.querySelectorAll(".cr-rain-near").forEach((el) => {
        if (!el.getClientRects().length) return;
        el.animate([
            { opacity: 1, offset: 0 }, { opacity: 0.2, offset: 0.12 }, { opacity: 1, offset: 0.26 },
            { opacity: 0.45, offset: 0.5 }, { opacity: 1, offset: 0.64 }, { opacity: 1, offset: 1 },
        ], { duration: 900 });
    });
}

export default {
    ink: "coderain",
    // bottom to top: the haze at the top, then the rain from far to near over it
    layers: ["cr-top", "cr-rain cr-rain-far", "cr-rain cr-rain-mid", "cr-rain cr-rain-near"],
    start(ctx) {
        ctx.every(2500, 7000, streakOnce, { first: 1500 + Math.random() * 2500 });
        ctx.every(14000, 32000, flickerOnce, { first: 8000 + Math.random() * 8000 });
    },
};
