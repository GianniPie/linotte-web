// The Spring theme as plain data (the server reads it too: nothing here may touch the page). A theme has a list of options for
// each of its four elements (one each, for now); every option has its `id` ("<theme>:<name>"), what is saved in the player's options
// and sent to the server, never to be changed.
export default {
  id: "spring",
  prefix: "sp", // the start of every CSS class and animation name this theme makes up (themes/README.md, rule 7)
  styles: ["background/background.css", "board/board.css", "piece/piece.css"], // its CSS, in its folder: added to the page by core/styles.js
  texts: ["it", "fr", "es", "pt", "zh"], // the languages it translates its names into: lang/<code>.js in its folder (read by i18n.js)
  name: "Spring",
  background: [
    { id: "spring:meadow", title: "Spring Meadow", src: "themes/spring/background/background.svg", preview: "themes/spring/background/preview.png", ink: "spring" },
  ],
  board: [
    { id: "spring:board", skin: "spring", name: "Spring", preview: "themes/spring/board/preview.png" },
  ],
  dice: [
    { id: "spring:dice", name: "SPRING", sprite: "themes/spring/dice/sprite.svg", preview: "themes/spring/dice/preview.png", radius: 19.5 },
  ],
  piece: [
    { id: "spring:ladybird", file: "ladybird.svg", color: "#e63946" },
    { id: "spring:tulip", file: "tulip.svg", color: "#e8457a" },
    { id: "spring:egg", file: "egg.svg", color: "#f7c93e" },
  ],
};
