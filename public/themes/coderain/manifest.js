// The Code Rain theme as plain data (the server reads it too: nothing here may touch the page). A theme has a list of options for
// each of its four elements (one each, for now); every option has its `id` ("<theme>:<name>"), what is saved in the player's options
// and sent to the server, never to be changed.
export default {
  id: "coderain",
  prefix: "cr", // the start of every CSS class and animation name this theme makes up (themes/README.md, rule 7)
  styles: ["background/background.css", "board/board.css", "piece/piece.css", "dice/dice.css"], // its CSS, in its folder: added to the page by core/styles.js
  name: "Code Rain",
  background: [
    { id: "coderain:rain", title: "Code Rain", src: "themes/coderain/background/background.svg", preview: "themes/coderain/background/preview.png", ink: "coderain" },
  ],
  board: [
    { id: "coderain:board", skin: "coderain", name: "Code Rain", preview: "themes/coderain/board/preview.png" },
  ],
  dice: [
    { id: "coderain:dice", name: "CODE RAIN", sprite: "themes/coderain/dice/sprite.svg", preview: "themes/coderain/dice/preview.png", radius: 17.3 },
  ],
  piece: [
    { id: "coderain:pill", file: "pill.svg", color: "#e0242f" },
    { id: "coderain:terminal", file: "terminal.svg", color: "#245edb" },
    { id: "coderain:spoon", file: "spoon.svg", color: "#7b8896" },
  ],
};
