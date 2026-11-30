// The Ice theme as plain data (the server reads it too: nothing here may touch the page). A theme has a list of options for
// each of its four elements (one each, for now); every option has its `index`, the number saved in the player's options
// and sent to the server (see themes/classic/manifest.js).
export default {
  id: "ice",
  prefix: "ic", // the start of every CSS class and animation name this theme makes up (themes/README.md, rule 7)
  styles: ["background/background.css", "board/board.css", "piece/piece.css", "dice/dice.css"], // its CSS, in its folder: added to the page by core/styles.js
  texts: ["it", "fr", "es", "pt", "zh"], // the languages it translates its names into: lang/<code>.js in its folder (read by i18n.js)
  name: "Ice",
  background: [
    { index: 11, title: "Ice Glacier", src: "themes/ice/background/background.svg", preview: "themes/ice/background/preview.png", ink: "ice" },
  ],
  board: [
    { index: 3, skin: "ice", name: "Ice", preview: "themes/ice/board/preview.png" },
  ],
  dice: [
    { index: 10, name: "ICE", sprite: "themes/ice/dice/sprite.webp", preview: "themes/ice/dice/preview.webp", radius: 10.5 },
  ],
  piece: [
    { index: 47, file: "p048_1b1d26ff.svg" },
  ],
};
