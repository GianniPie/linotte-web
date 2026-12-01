// The Pixel Camp sky: the still sky is a picture of 180 x 390 big pixels and everything that moves is another picture of the same pixels
// (make-pixel.py, and the camp fire baked from pixelfx), moved by the GPU, in steps of one pixel or by blinking: the stars twinkle (two
// sets, one dims while the other shines), a few clouds drift across the pale morning top, the fireflies blink and wander, and the camp
// fire burns (one animated picture, fire.gif). Nothing is played now and then.
export default {
    ink: "pixel",
    // bottom to top: the stars, the clouds, the scenery, the fireflies, the fire (their CSS and pictures are in this folder)
    layers: [
        "px-img px-top px-stars px-stars-a", "px-img px-top px-stars px-stars-b", "px-img px-clouds",
        "px-img px-bottom px-scenery",
        "px-img px-bottom px-flies px-flies-a", "px-img px-bottom px-flies px-flies-b",
        "px-img px-bottom px-fire fx-anim",
    ],
    start() {},
};
