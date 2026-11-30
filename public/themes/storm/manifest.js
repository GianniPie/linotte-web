// The Storm theme as plain data (the server reads it too: nothing here may touch the page). A theme has a list of options for
// each of its four elements (one each, for now); every option has its `id` ("<theme>:<name>"), what is saved in the player's options
// and sent to the server, never to be changed.
export default {
  id: "storm",
  prefix: "st", // the start of every CSS class and animation name this theme makes up (themes/README.md, rule 7)
  styles: ["background/background.css", "board/board.css", "piece/piece.css"], // its CSS, in its folder: added to the page by core/styles.js
  texts: ["it", "fr", "es", "pt", "zh"], // the languages it translates its names into: lang/<code>.js in its folder (read by i18n.js)
  name: "Storm",
  background: [
    { id: "storm:clouds", title: "Storm Clouds", src: "themes/storm/background/background.svg", preview: "themes/storm/background/preview.png", ink: "storm" },
  ],
  board: [
    { id: "storm:board", skin: "storm", name: "Storm", preview: "themes/storm/board/preview.png" },
  ],
  dice: [
    { id: "storm:dice", name: "STORM", sprite: "themes/storm/dice/sprite.svg", preview: "themes/storm/dice/preview.png", radius: 19.5 },
  ],
  piece: [
    { id: "storm:umbrella", file: "umbrella.svg", color: "#3d6df0" },
    { id: "storm:nimbus", file: "nimbus.svg", color: "#6b7d99" },
    { id: "storm:boot", file: "boot.svg", color: "#f2c230" },
  ],
};
