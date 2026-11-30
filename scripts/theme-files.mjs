// Writes `files.json` in each theme's folder: the list of the files the theme needs to run (its code, CSS, drawings, previews),
// as paths inside its folder. The service worker reads it to keep the theme for offline play, so a theme brings its own list and
// the worker names no theme. The scripts that make drawings (*.py) and the notes (*.md) are not in it.
//   npm run themes:files          writes the lists
//   node scripts/theme-files.mjs --check   fails if a list is out of date (npm test runs it)
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../public/themes/", import.meta.url).pathname;
const SKIP = /(^|\/)(\.|__pycache__)|\.(py|md)$|(^|\/)files\.json$/;

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

export function listOf(id) {
  const dir = join(ROOT, id);
  return walk(dir).map((path) => relative(dir, path)).filter((path) => !SKIP.test(path)).sort();
}

export const themeIds = () => JSON.parse(readFileSync(join(ROOT, "themes.json"), "utf8"));

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const id of themeIds()) {
    const file = join(ROOT, id, "files.json");
    const text = JSON.stringify(listOf(id), null, 2) + "\n";
    if (check) {
      if (!existsSync(file) || readFileSync(file, "utf8") !== text) { console.error(`themes/${id}/files.json is out of date: run npm run themes:files`); stale++; }
    } else {
      writeFileSync(file, text);
      console.log(`themes/${id}/files.json: ${listOf(id).length} files`);
    }
  }
  if (stale) process.exit(1);
  if (check) console.log("ok: the file lists of the themes are up to date");
}
