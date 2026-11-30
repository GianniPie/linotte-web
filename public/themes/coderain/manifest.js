// The Code Rain theme as plain data (the server reads it too: nothing here may touch the page). A theme has a list of options for
// each of its four elements (one each, for now); every option has its `index`, the number saved in the player's options
// and sent to the server (see themes/classic/manifest.js).
export default {
  id: "coderain",
  prefix: "cr", // the start of every CSS class and animation name this theme makes up (themes/README.md, rule 7)
  styles: ["background/background.css", "board/board.css", "piece/piece.css", "dice/dice.css"], // its CSS, in its folder: added to the page by core/styles.js
  name: "Code Rain",
  background: [
    { index: 12, title: "Code Rain", src: "themes/coderain/background/background.svg", preview: "themes/coderain/background/preview.png", ink: "coderain" },
  ],
  board: [
    { index: 4, skin: "coderain", name: "Code Rain", preview: "themes/coderain/board/preview.png" },
  ],
  dice: [
    { index: 11, name: "CODE RAIN", sprite: "themes/coderain/dice/sprite.svg", preview: "themes/coderain/dice/preview.png", radius: 17.3 },
  ],
  piece: [
    { index: 48, file: "p049_e0242fff.svg" },
    { index: 49, file: "p050_e0242fff.svg" },
    { index: 50, file: "p051_7b8896ff.svg" },
  ],
};
