// The Pixel Camp theme as plain data (the server reads it too: nothing here may touch the page). A theme has a list of options for
// each of its four elements; every option has its `id` ("<theme>:<name>"), what is saved in the player's options and sent to the
// server, never to be changed. Everything is pixel art on a grid of "big pixels" (make-pixel.py draws it; the camp fire and the gem
// are pixelfx effects baked by scripts/pixel-bake/bake.mjs, MIT: LICENSE-pixelfx.txt).
export default {
  id: "pixel",
  prefix: "px", // the start of every CSS class and animation name this theme makes up (themes/README.md, rule 7)
  styles: ["background/background.css", "board/board.css", "piece/piece.css", "dice/dice.css"], // its CSS, in its folder: added to the page by core/styles.js
  name: "Pixel Camp",
  background: [
    { id: "pixel:camp", title: "Pixel Camp", src: "themes/pixel/background/background.svg", preview: "themes/pixel/background/preview.png", ink: "pixel" },
  ],
  board: [
    { id: "pixel:board", skin: "pixel", name: "Pixel", preview: "themes/pixel/board/preview.png" },
  ],
  dice: [
    { id: "pixel:dice", name: "PIXEL", sprite: "themes/pixel/dice/sprite.svg", preview: "themes/pixel/dice/preview.png", radius: 4.5 },
  ],
  piece: [
    { id: "pixel:gem", file: "gem.svg", color: "#4f9a3a" },       // the pixelfx palettes: leaf,
    { id: "pixel:potion", file: "potion.svg", color: "#9a48ec" }, // arcane
    { id: "pixel:coin", file: "coin.svg", color: "#f0b424" },     // and gold
  ],
};
