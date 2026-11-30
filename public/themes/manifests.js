// The themes as plain data. Read by the app and by the game server (no page in here).
//
// Which themes there are is not written in any code: it is the list `themes.json` (the one file to touch when a theme comes or
// goes), and each name in it is a folder next to it with a `manifest.js`. A theme is a block that is listed and runs, nothing
// else in the app names it (themes/README.md, "Adding a theme").
const here = new URL("./", import.meta.url);

// themes.json, in the page (fetch) and in the server (the file)
async function readJson(name) {
  if (globalThis.process?.versions?.node && typeof window === "undefined") {
    const { readFile } = await import("node:fs/promises");
    return JSON.parse(await readFile(new URL(name, here), "utf8"));
  }
  return (await fetch(new URL(name, here))).json();
}

const KINDS = ["background", "board", "dice", "piece"];
// the looks a theme brings when it is picked: the first option of each element
// (and its card in the options: the preview of its first background)
const withLooks = (theme) => ({ ...theme, preview: theme.background[0].preview, looks: Object.fromEntries(KINDS.map((kind) => [kind, theme[kind][0].index])) });

const manifests = await Promise.all((await readJson("themes.json")).map(async (id) => {
  const manifest = (await import(`./${id}/manifest.js`)).default;
  if (manifest.id !== id) throw new Error(`themes/${id}/manifest.js says its id is "${manifest.id}": the folder and the id must be the same`);
  return withLooks(manifest);
}));

/** The main theme: the free one, with several options of each element. It is a theme like the others. */
export const CLASSIC = manifests.find((theme) => theme.free);
/** The themes sold apart, in the order of the list. */
export const THEMES = manifests.filter((theme) => theme !== CLASSIC);
/** All of them, the main theme first. */
export const ALL_THEMES = [CLASSIC, ...THEMES];
export const themeById = (id) => THEMES.find((t) => t.id === id) || null;

/** Every option of an element across all themes, by its index: `optionsOf("dice")[8]` is the Storm dice. Each carries `theme` (the theme's id). */
export function optionsOf(kind) {
  const list = [];
  for (const theme of ALL_THEMES) for (const option of theme[kind]) list[option.index] = { ...option, theme: theme.id, free: Boolean(theme.free) };
  return list;
}
