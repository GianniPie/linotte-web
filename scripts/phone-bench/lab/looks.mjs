// Prints, for every theme (or the ones named), the look to measure: "<background> <board> <piece> <dice> <theme>" (the first of each kind).
// node lab/looks.mjs [theme...]   ->  used by lab-all.sh, so every theme goes through the same test
const { ALL_THEMES } = await import(new URL("../../../public/themes/manifests.js", import.meta.url));
const want = process.argv.slice(2);
for (const t of ALL_THEMES) {
  if (want.length && !want.includes(t.id)) continue;
  const first = (k) => (t[k] || []).find(Boolean)?.id;
  console.log([first("background"), first("board"), first("piece"), first("dice"), t.id].join(" "));
}
