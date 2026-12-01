// Checks that the themes are blocks that can be dropped in: listed in themes/themes.json and run, with nothing else in the app
// naming them, and that no theme can restyle another one. CSS class names and animation names are global, so every theme has a prefix of its
// own (`prefix` in its manifest.js, e.g. "st" for Storm) and what it makes up starts with it (themes/README.md, rule 7).
//
// Two different things happen to a class name in a theme, and the check treats them differently:
//   1. The theme MAKES a class or an animation: a layer of its sky or board, a piece's layer, an element it creates in code, a
//      keyframes name. It must start with the theme's prefix. (It may also put the core's classes on what it makes.)
//   2. The theme only REFERS to a class that already exists, to style it or to look for it (`body.board-storm .tile`, a
//      querySelector). That class must be the theme's own, or one the game or the core owns (the lists below, the same for every theme).
// The classes named after the theme's id (ink-<id>, ink-<id>-..., board-<id>, dice-<id>) count as the theme's own: they are unique
// by construction.
//
// The CSS is read selector by selector. In the code, the classes it makes are read from `layers`, `ctx.layer`, `className`,
// `setAttribute("class")` and `classList.add/toggle`; the ones it refers to from `querySelector` and `classList.contains/remove`.
//   node test/check-themes.js
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import assert from "node:assert/strict";
import { ALL_THEMES } from "../public/themes/manifests.js";

const ROOT = new URL("../public/themes/", import.meta.url).pathname;

// owned by the game: a theme styles them (always under one of its own looks), it never makes one
const GAME_CLASSES = new Set(["tile", "grid", "div-table", "result", "table-flipped", "die", "selected", "black-shadow", "piece"]);
// owned by the core (themes/core): the sky's host, the pieces' layers and fx-anim (a layer that is an animated picture: core.css shows its --fx-still
// while the effects are off or a game is over). Only what concerns every theme, default, animated, present
// or future, is in the core: whatever belongs to one theme's look, even if another theme has the same, is written again in each theme.
const CORE_CLASSES = new Set(["bg-fx", "pfx", "fx-anim"]);

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : [path];
});

const prefixes = new Map();
const problems = [];

for (const theme of ALL_THEMES) {
  assert.match(String(theme.prefix), /^[a-z]{2,3}$/, `${theme.id}: its manifest needs a prefix of two or three lowercase letters`);
  assert.ok(!prefixes.has(theme.prefix), `${theme.id}: the prefix "${theme.prefix}" is already ${prefixes.get(theme.prefix)}'s`);
  prefixes.set(theme.prefix, theme.id);

  // the theme's own: its prefix, or a look named after its id
  const own = (name) => name.startsWith(theme.prefix + "-")
    || name === `ink-${theme.id}` || name.startsWith(`ink-${theme.id}-`) || name === `board-${theme.id}` || name === `dice-${theme.id}`;
  const made = (file, name) => { if (!own(name) && !CORE_CLASSES.has(name)) problems.push(`${theme.id} (${relative(ROOT, file)}): makes the class "${name}", which must start with "${theme.prefix}-"`); };
  const referred = (file, name) => { if (!own(name) && !GAME_CLASSES.has(name) && !CORE_CLASSES.has(name)) problems.push(`${theme.id} (${relative(ROOT, file)}): uses the class "${name}", which is neither the theme's own ("${theme.prefix}-...") nor the game's or the core's`); };
  const madeIn = (file, text) => { for (const name of text.split(/\s+/).filter(Boolean)) made(file, name); };

  let usesAnim = false, givesStill = false; // a layer marked fx-anim needs its still (--fx-still), or it would be empty while the effects are off
  for (const file of files(join(ROOT, theme.id))) {
    const source = readFileSync(file, "utf8");
    if (file.endsWith(".js") && source.includes("fx-anim")) usesAnim = true;
    if (file.endsWith(".css") && source.includes("--fx-still")) givesStill = true;
    if (file.endsWith(".css")) {
      const css = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\([^)]*\)|"[^"]*"|'[^']*'/g, "");
      for (const [, name] of css.matchAll(/@keyframes\s+([\w-]+)/g)) if (!name.startsWith(theme.prefix + "-")) problems.push(`${theme.id} (${relative(ROOT, file)}): makes the animation "${name}", which must start with "${theme.prefix}-"`);
      for (const [, prelude] of css.matchAll(/([^{}]+)\{/g)) {
        if (prelude.trim().startsWith("@")) continue;
        for (const [, name] of prelude.matchAll(/\.([A-Za-z_][\w-]*)/g)) referred(file, name);
      }
    } else if (file.endsWith(".js")) {
      const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
      const literals = (text) => [...text.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].map((m) => m[1] ?? m[2] ?? m[3]);
      // makes: layers: ["a b", ...] (a sky) or layers: [["cls", "file.svg"], ...] (a piece; its pictures may be svg, png, gif or webp)
      for (const [, list] of code.matchAll(/layers\s*:\s*(\[[^;]*?\])\s*[,}]/g)) for (const text of literals(list)) if (!/\.(svg|png|gif|webp)$/.test(text)) madeIn(file, text);
      for (const [, name] of code.matchAll(/\.layer\([^,()]+,[^,()]+,\s*["']([^"']+)["']/g)) madeIn(file, name);
      for (const [, expr] of code.matchAll(/className\s*=\s*([^;]+);/g)) for (const text of literals(expr)) madeIn(file, text);
      for (const [, name] of code.matchAll(/setAttribute\(\s*["']class["']\s*,\s*["']([^"']+)["']/g)) madeIn(file, name);
      for (const [, name] of code.matchAll(/classList\.(?:add|toggle)\(\s*["']([^"']+)["']/g)) madeIn(file, name);
      // refers to: what it looks for
      for (const [, name] of code.matchAll(/classList\.(?:contains|remove)\(\s*["']([^"']+)["']/g)) referred(file, name);
      for (const [, sel] of code.matchAll(/querySelector(?:All)?\(\s*["'`]([^"'`]+)["'`]/g)) for (const [, name] of sel.matchAll(/\.([A-Za-z_][\w-]*)/g)) referred(file, name);
    }
  }
  if (usesAnim && !givesStill) problems.push(`${theme.id}: a layer is marked fx-anim but no CSS of the theme gives its still (--fx-still)`);
}

// ---------------------------------------------------------------------------------------------------------------------------
// A theme is a block: a folder, listed in themes.json, with everything of it inside (its code, CSS, drawings, previews, texts).
// ---------------------------------------------------------------------------------------------------------------------------
const listed = JSON.parse(readFileSync(join(ROOT, "themes.json"), "utf8"));
for (const name of readdirSync(ROOT)) {
  if (name === "core" || !statSync(join(ROOT, name)).isDirectory()) continue;
  if (!listed.includes(name)) problems.push(`themes/${name} is a folder but is not in themes.json: it would never run`);
}
for (const theme of ALL_THEMES) {
  const dir = join(ROOT, theme.id);
  const exists = (path) => { try { return statSync(join(dir, path)).isFile(); } catch { return false; } };
  const need = (what, path) => { if (!exists(path)) problems.push(`${theme.id}: ${what} "${path}" is not in its folder`); };
  need("its code", "index.js");
  for (const path of theme.styles || []) need("its stylesheet", path);
  for (const lang of theme.texts || []) need(`its ${lang} texts`, `lang/${lang}.js`);
  // what its options point at (paths from the site's root, inside its own folder)
  const inside = (what, path) => {
    if (!path) return;
    if (!path.startsWith(`themes/${theme.id}/`)) problems.push(`${theme.id}: ${what} "${path}" must be inside themes/${theme.id}/`);
    else need(what, path.slice(`themes/${theme.id}/`.length));
  };
  for (const o of theme.background) { inside("a background's picture", o.src); inside("a background's preview", o.preview); }
  for (const o of theme.board) inside("a board's preview", o.preview);
  for (const o of theme.dice) { inside("a dice's sprite", o.sprite); inside("a dice's preview", o.preview); }
  for (const o of theme.piece) need("a piece's drawing", `piece/${o.file}`);
}

// Nothing outside the themes' folders names a theme: no path into a theme's folder, in the app's code, CSS or pages.
const APP = join(ROOT, "..");
const outside = files(APP).filter((file) => /\.(js|mjs|css|html)$/.test(file) && !file.startsWith(ROOT) && !/\/(node_modules|vendor)\//.test(file));
for (const file of outside) {
  const text = readFileSync(file, "utf8");
  for (const id of listed) {
    if (new RegExp(`themes/${id}/`).test(text)) problems.push(`${relative(APP, file)}: names the theme "${id}" (a path into themes/${id}/); only the theme's own folder may`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} name(s) in the themes would be shared with another theme (themes/README.md, rule 7)`);
  process.exit(1);
}
console.log(`ok: ${ALL_THEMES.length} themes, each with its own prefix (${[...prefixes.keys()].join(", ")}), no class or animation name shared, everything of each inside its folder`);
