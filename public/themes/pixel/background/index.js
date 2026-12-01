// The Pixel Camp sky: the still sky is a picture of 180 x 390 big pixels and everything that moves is another picture of the same pixels
// (make-pixel.py, and the camp fire baked from pixelfx), moved by the GPU, in steps of one pixel or by blinking: the stars stand still (they are in the sky picture), a few clouds drift across the pale morning top, the fireflies blink and wander, and the camp
// fire burns (one animated picture, fire.gif), and the camp round it is the owner's picture, lit by a layer that flickers with the flames. Now and then
// a pair of embers rises from the fire high into the night sky.
import { fxHosts } from "../../core/background.js";

// Two embers leave the flames and climb past the middle of the screen, smoothly: each rises with a slowing pace, sways from side to side, shrinks and goes
// out, with a faint tail of two smaller sparks a moment behind it. They are small elements made for the occasion and thrown away at the end (nothing runs
// between two pairs; themes/README.md rule 2); they move by transform and opacity only (the GPU's). Their size is the scene's pixel (the screen's width over 180).
function embersOnce() {
    const W = window.innerWidth, H = window.innerHeight, px = W / 180;
    const bottom = 58 * px; // from the bottom of the screen to the flames (the scene box is 180 x 120 pixels wide, the fire's tip about 58 up)
    const travel = Math.max(px * 40, H * 0.58 - bottom); // up to a little past the middle of the screen
    fxHosts().forEach((fx) => {
        [0, 1].forEach((n) => {
            const a = (3 + Math.random() * 5) * px * (Math.random() < 0.5 ? -1 : 1), rise = travel * (0.85 + Math.random() * 0.2);
            const duration = 5500 + Math.random() * 2500, delay = n * (500 + Math.random() * 700) + Math.random() * 300;
            const x0 = W * 0.5 + (n ? 1 : -1) * px * (1 + Math.random() * 3);
            [[0, 1, 1], [110, 0.7, 0.55], [230, 0.5, 0.3]].forEach(([lag, size, glow]) => { // the spark, then its tail
                const el = document.createElement("i"), dot = document.createElement("i");
                el.className = "px-ember";
                el.style.left = `${x0}px`;
                el.style.bottom = `${bottom}px`;
                dot.style.transform = `scale(${size})`;
                dot.style.opacity = String(glow);
                el.append(dot);
                fx.append(el);
                const timing = { duration, delay: delay + lag, fill: "both" };
                el.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(0, ${-rise}px, 0)` }], { ...timing, easing: "cubic-bezier(.2, .6, .4, 1)" }); // up, slowing
                dot.animate([ // sways, flickers a little, then fades out
                    { transform: `translate3d(0, 0, 0) scale(${size})`, opacity: 0, offset: 0 },
                    { transform: `translate3d(${a * 0.6}px, 0, 0) scale(${size})`, opacity: glow, offset: 0.08, easing: "ease-in-out" },
                    { transform: `translate3d(${-a * 0.7}px, 0, 0) scale(${size * 0.95})`, opacity: glow * 0.8, offset: 0.35, easing: "ease-in-out" },
                    { transform: `translate3d(${a * 0.9}px, 0, 0) scale(${size * 0.8})`, opacity: glow * 0.95, offset: 0.6, easing: "ease-in-out" },
                    { transform: `translate3d(${-a * 0.4}px, 0, 0) scale(${size * 0.55})`, opacity: 0, offset: 1 },
                ], { ...timing, easing: "linear" }).onfinish = () => el.remove();
            });
        });
    });
}

export default {
    ink: "pixel",
    // bottom to top: the clouds, the scenery (the owner's picture of the camp), the fire's light wavering on it (two layers), the fireflies, the fire (their CSS and pictures are in this folder)
    layers: [
        "px-img px-clouds",
        "px-img px-bottom px-scenery", "px-img px-bottom px-glow px-glow-a", "px-img px-bottom px-glow px-glow-b",
        "px-img px-bottom px-flies px-flies-a", "px-img px-bottom px-flies px-flies-b",
        "px-img px-bottom px-fire fx-anim",
    ],
    start(ctx) {
        ctx.every(14000, 30000, embersOnce, { first: 5000 + Math.random() * 4000 });
    },
};
