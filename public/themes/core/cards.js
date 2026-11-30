// The cards of the options (the dice, the backgrounds and the board skins) are made from the themes' manifests: each option of
// each theme is one card, in the order of its `index` (the number saved in the player's options). Nothing in the page names
// a theme. The cards of a theme that is not free start hidden: the app shows them to whoever has the theme (applyThemeAccess).
import { optionsOf } from "../manifests.js";

function fill(listId, kind, make) {
  const list = document.getElementById(listId);
  if (!list) return;
  optionsOf(kind).forEach((option, index) => { if (option) list.append(make(option, index)); });
}

const picture = (src) => {
  const img = document.createElement("img");
  img.src = src;
  return img;
};

// a card of a carousel with the cards in <li>s (dice, backgrounds)
const itemCard = (contentClass, prefix) => (option, index) => {
  const li = document.createElement("li");
  li.className = "car-item";
  li.hidden = !option.free;
  const content = document.createElement("div");
  content.className = "car-item-content " + contentClass;
  content.id = prefix + index;
  content.append(picture(option.preview));
  li.append(content);
  return li;
};

/** Makes the cards of the dice, the backgrounds and the board skins. Called once, before anything looks for them. */
export function buildOptionCards() {
  fill("dice-list", "dice", itemCard("die-options", "do"));
  fill("bg-list", "background", itemCard("bg-options", "bg"));
  fill("boardskin-list", "board", (option, index) => {
    const card = document.createElement("div");
    card.className = "car-item skin-options";
    card.id = "bs" + index;
    card.hidden = !option.free;
    card.append(picture(option.preview));
    return card;
  });
}
