// The Pixel Camp theme, wired: the manifest (plain data) and the code of its moving parts, by the option they belong to (the
// background by its index, the pieces by their file). The board and the dice do not move. What the app asks of each element: ../README.md.
import manifest from "./manifest.js";
import background from "./background/index.js";
import pieces from "./piece/index.js";

export default {
  ...manifest,
  code: {
    background: { [manifest.background[0].index]: background },
    board: {},
    piece: Object.fromEntries(pieces.map((p) => [p.file, { dir: "themes/pixel/piece/", ...p.fx }])),
  },
};
