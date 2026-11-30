// The CSS of the themes: each theme lists its own in its manifest (`styles`, paths inside its folder), and they are all added to
// the page here, at the place the page keeps for them (<template id="theme-styles"> in index.html: after the game's own CSS, as
// the themes' <link>s always were). The page waits for them, so nothing is shown before a theme's rules are there.
import { ALL_THEMES } from "../manifests.js";

export function loadThemeStyles() {
  const slot = document.getElementById("theme-styles");
  const loads = ALL_THEMES.flatMap((theme) => (theme.styles || []).map((path) => new Promise((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL(`../${theme.id}/${path}`, import.meta.url).href;
    link.onload = link.onerror = resolve; // a missing file must not keep the app from starting
    slot ? slot.before(link) : document.head.append(link);
  })));
  return Promise.all(loads);
}
