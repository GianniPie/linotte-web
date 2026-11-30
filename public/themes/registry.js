// The themes with their code (the page only: the server reads manifests.js, which has no code in it). The code of a theme is its
// own `index.js`; which themes there are comes from the list (themes.json, through manifests.js).
import { ALL_THEMES, optionsOf } from "./manifests.js";
import { loadThemeStyles } from "./core/styles.js";

const THEME_DEFS = await Promise.all(ALL_THEMES.map(async (theme) => (await import(`./${theme.id}/index.js`)).default));
await loadThemeStyles(); // the CSS of every theme is there before the app first shows anything
const BACKGROUNDS = optionsOf("background");
const codeOf = (kind) => Object.assign({}, ...THEME_DEFS.map((t) => t.code[kind]));
const BACKGROUND_CODE = codeOf("background"), BOARD_CODE = codeOf("board");

/** Background option `index`: what the manifest says of it (`ink`, `title`, ...) and, when it moves, its code (`layers`, `start`). */
export const backgroundOf = (index) => (BACKGROUNDS[index] ? { ...BACKGROUNDS[index], ...BACKGROUND_CODE[index] } : null);
/** The code of the board that has this skin (null: a board that does not move, like the classic one). */
export const boardOf = (skin) => BOARD_CODE[skin] ?? null;
/** Every text colour set a background can ask for (body.ink-<name>). */
export const INKS = [...new Set(BACKGROUNDS.map((b) => b?.ink).filter(Boolean))];
/** What every theme's pieces do now and then, by the piece's path (see core/piece-fx.js): a file name alone could be another theme's. */
export const PIECE_FX = Object.fromEntries(THEME_DEFS.flatMap((theme) => Object.entries(theme.code.piece).map(([file, fx]) => ["/" + fx.dir + file, fx])));
