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

// An option is known by its `id` ("<theme>:<name>", written by its theme, unique by construction: no counter shared between themes).
// That is what is saved and sent to the server. Here, for its lists, this page (or this server) gives each option a number of its own,
// its handle `index`: from 0, in the order of the themes and of their manifests. It is never saved or sent (lookToWire / lookFromWire
// below turn it into the id and back), so it may be different on another device or after a theme comes or goes.
const raw = await Promise.all((await readJson("themes.json")).map(async (id) => {
  const manifest = (await import(`./${id}/manifest.js`)).default;
  if (manifest.id !== id) throw new Error(`themes/${id}/manifest.js says its id is "${manifest.id}": the folder and the id must be the same`);
  return manifest;
}));
for (const kind of KINDS) {
  const ids = new Set();
  let next = 0;
  for (const theme of raw) for (const option of theme[kind]) {
    if (typeof option.id !== "string" || !option.id.startsWith(theme.id + ":")) throw new Error(`themes/${theme.id}: a ${kind} option needs an id that starts with "${theme.id}:" (it has ${JSON.stringify(option.id)})`);
    if (ids.has(option.id)) throw new Error(`themes: the ${kind} id "${option.id}" is used twice`);
    ids.add(option.id);
    option.index = next++; // (a copy of the option is made below: the manifests are not touched)
  }
}
const manifests = raw.map((theme) => withLooks(Object.fromEntries(Object.entries(theme).map(([key, value]) => [key, KINDS.includes(key) ? value.map((option) => ({ ...option })) : value]))));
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

const LISTS = Object.fromEntries(KINDS.map((kind) => [kind, optionsOf(kind)]));
const BY_ID = Object.fromEntries(KINDS.map((kind) => [kind, new Map(LISTS[kind].filter(Boolean).map((o) => [o.id, o.index]))]));

/** What is saved and sent for an option of this page (its number here): its id; -1 stays -1 (no choice). */
export function lookToWire(kind, handle) {
  if (handle === -1) return -1;
  return LISTS[kind][handle]?.id ?? null;
}
/** The option (its number here) that a saved or received value means: an id, or -1 for no choice. Null: none we know (a number from an old version too). */
export function lookFromWire(kind, value) {
  if (value === -1 || value === "-1") return -1;
  return typeof value === "string" ? BY_ID[kind].get(value) ?? null : null;
}
