# Creating a theme: the way of working and the traps

`README.md` (next to this file) is the rulebook: what a theme is made of and the global rules. This file is the **procedure**, the
**checks** and the **traps** that were met while the five themes were made (the main one, Storm, Spring, Ice, Code Rain). Read both
before starting. Code Rain (`coderain/`) is the most recent and complete example; copy it, not an old one.

## 0. Who decides what

- **The owner decides the look.** Show every graphic change and wait for the verdict before going on (a picture, the page in the
  browser pane, a short recording of an animation). Never say "it is done" about something nobody has looked at, and never pick between
  two designs when the owner's own references disagree: ask which wins. Anything timed (an animation) is started only when the owner is
  looking.
- **Nothing is published until the owner says so** ("pubblica"). Do not ask "shall I publish?". Note every change under
  *Unreleased* in `CHANGELOG.md` as it lands; the version is bumped by `npm run release` at publish time, never by hand.
- **No trademarked names or third-party items** in a theme: the green code theme is "Code Rain" (`coderain`), never "Matrix", not in
  a folder either. No characters, logos or marks that belong to someone else.
- **A theme is a block** (README, "What goes where"): everything of it is in its folder, one line in `themes.json`, and nothing outside
  names it. If a detail of the theme seems to need a change in `core/`, `linotte.js`, `index.html`, `sw.js` or a language file, stop:
  the rule is that it does not. Whatever two themes have in common is still written twice, once in each; `core/` only holds what
  concerns every theme, present or future.

## 1. Steps, in this order

1. **Idea and name.** Pick the id (lowercase letters, digits or hyphens; it is the folder name and the start of every look's id), a prefix of two or three lowercase letters for its CSS
   (`cr` Code Rain; it must be free: `test/check-themes.js` fails on a repeated one) and a display name. Check the name against
   trademarks.
2. **Skeleton.** Copy `coderain/` to `<id>/`, empty what is Code Rain's, keep the files' roles. Write `manifest.js` (README, "Adding a
   theme"): `id`, `prefix`, `styles`, `texts`, `name`, and one option per element with its `id` (`"<id>:<name>"`) and, for a piece, its
   `color` (`"#rrggbb"`). No numbers anywhere: the code gives each option a handle at start-up, nothing saved or sent contains it.
3. **Background** (`background/`): the still picture (`background.svg`), the moving layers (`layers` in `index.js`, their CSS in
   `background.css`, all with the theme's prefix, all `will-change: transform`), what happens now and then through `ctx.every()`, and the
   **ink**: a block `body.ink-<id>` with every variable of README's table (a dark sky needs light texts), plus `--pill-bg` and the
   `--guest-*` ones when the home's pill or a player's "Guest" pastille would be hard to read over the sky. If a script draws the pictures,
   it lives in the folder (`make-<id>.py`): change the script and run it, never edit the numbers in a picture by hand.
4. **Board** (`board/`): `board.css` (the frame, the tiles, `body.board-<id>`), `index.js` if it moves. The tile signs are the game's
   drawings in `resources/images`: a theme only recolours them (Code Rain paints them with a mask in `board.css`).
5. **Dice** (`dice/`): the sprite of the faces and its preview. Look at all six faces and the blank one on the real page.
6. **Pieces** (`piece/`): see "Pieces" below.
7. **Previews**: see "Previews" below.
8. **Texts**: the display names go in `lang/<code>.js` for each language in `texts` (`it`, `fr`, `es`, `pt`, `zh`; the English text is the key).
9. **List it**: `npm run themes:files` (writes the theme's `files.json`, the offline list), then add the folder to `themes.json`.
10. **Test**: `npm test` (smoke tests, demos, `check-themes`, `check-looks`, file lists).
11. **Look at it** (below), **measure it on the phone** (below), then write the CHANGELOG entry.

## 2. Pieces

- **Present every piece with the piece card** (the standard, the owner's decision of 2026-12-01): `npm run piece-card`, then open
  `http://localhost:3120/piece-card/?theme=<id>` (the pane's `preview_start` "piece-card" does the same). It uses the app's own modules, so a piece is shown
  with its real drawing, its real layers and its real movement: in a tile, inside the dashed square that is 80% of it (what the game gives a piece), big and
  small, after the three plain classic pieces, with the **measured size** of its drawing against theirs (the classic ones fill the square: about 100%) and a
  ▶ button for its movement (an animation starts only when asked). A piece of any theme, classic included, can be added at the bottom to be put next to
  another (`?piece=<id>,<id>` too). Show the card in the pane, with the new pieces on it, before saying a piece is done; if the card says a piece is smaller
  than the classic ones by more than 5 points, fix its frame (rule 10).
- **A theme has three pieces** (the main theme, which is the free one with the plain pieces, is the only exception). Every theme has exactly three, with
  three different colours so that two players can tell them apart; `npm test` (`test/check-looks.js`) fails a theme that has another number. Make three
  that go well together and have each its own small movement or none.
- **Keep a moving piece to two layers** (its still and one more): `core/core.css` counts on "two small layers per piece, a few MB in all" and a game has up
  to twenty pieces on the board. A piece that turns or plays a short animation puts its pictures side by side in one sheet and moves along it
  (`pixel/piece/index.js`); one layer per picture is 13 layers a piece and too many.
- A piece is a file in `piece/` with **any name** and a colour in the manifest. The colour tells two players' pieces apart and
  paints the player's box and its glow. A game saved before a colour was changed ("Continue your game") still showed the old
  colour in the pane (seen, not investigated), so check a *new* game.
- **Every piece fills its frame** (README rule 10): the still drawing and all its layers share one `viewBox`, a square centred on the
  drawing and touching it on its longer side (side = box / 0.99, or the box itself for pixel art drawn on whole numbers, as in `pixel/`). After any change to a drawing: render it, measure its box, put the new
  `VB` in **both** `piece/make-pieces.py` and `piece/index.js` (the same numbers), regenerate all the layer files. Renderers: macOS's own
  (`qlmanage -t -s 920 file.svg -o dir`) draws the picture on a white page at its own size (the 184 px canvas shows as about 560 of
  920 px); measure the non-white box against that, not against the whole picture.
- Anything that is a place or a distance in an animation (a `transform-origin`, how far a cursor walks) is written in the drawing's
  units and turned into % of the frame with `where()` / `pct()`; it must follow when the frame changes. If the drawing inside moves
  (the prompt of the terminal moved down), update those numbers too.
- Layers of one piece draw the whole piece (`over: false`) and are cut from one drawing, so they line up. To check the alignment of
  the start and end of an animation, stack the layers on a throw-away page at the two end states and look: that caught nothing this time,
  but a wrong `VB` or origin shows at once.
- Animations are keyed by the piece's **path**, so two themes may use the same file name.
- A piece must read on the board's tiles: a very thin piece (the spoon) was feared lost on the board; look at it small, on a tile.

## 3. Previews (what the options screen shows)

- **Background**: 205 x 205, rounded corner 14.4%. **Board**: 205 x 205, the board's corner (20 px); draw it like the live board (the
  tiles as they are, the same frame, and the theme's own effect if it is its look: Code Rain's glitch bands). Look at a real game
  first and copy it: a preview drawn from memory goes stale. **Dice**: 220 x 220, the face with one pip, from `dice/preview.svg`.
- They are made by a script in the theme (`make-previews.py` in Code Rain). `qlmanage` (macOS only) rasterises an SVG: it puts it
  on a white page, so cut the drawing out by its edge and mask the corners. Pillow draws the rest. Regenerate **only** the preview
  that changed: the others are seeded and would come out the same, but there is no reason to touch them.
- Compare the new preview with the old one side by side before keeping it.

## 4. Looking at it (the browser pane)

- `npm start` serves the game on `http://localhost:3000` (the pane's "linotte-web" preview). Set the looks with cookies (ids), e.g.
  `document.cookie = "background=coderain:rain; path=/"` and likewise `boardSkin`, `diceFaces`, `piece`; reload. A cookie with an old
  number (`piece=47`) means nothing now and gives the free look.
- The pane resets its viewport sometimes: set it with `resize_window mobile` (375 x 812) and take a **fresh screenshot** before clicking
  by coordinates. To see a game: Vs Bot, Points, wait a few seconds.
- The service worker serves the **old copy of drawings first** and refreshes them for the next load (art is stale-while-revalidate;
  scripts and CSS are network-first). After changing a drawing, reload twice, or add `?v=N` to a throw-away page's image URLs. A
  `fetch()` in the page also goes through it.
- The console may show a 404: it is `/favicon.ico`, harmless. Other 404s are real.
- Dev "pro" access for testing locked looks: `localStorage` `linotte-role` = `admin`, `linotte-dev-pro` = `dev-admin`.

## 5. Measuring it on the phone

Before a new sky, board, dice or piece is accepted (README rule 6), run `scripts/phone-bench/` (see its README): CPU, graphics
memory and *dropouts* (a block of the screen vanishing for one frame) on the home, in the menu and in a game with eight pieces, next to
Ice and Storm. Code Rain's numbers on the owner's phone (Xiaomi 14T Pro): CPU 52 / 59 / 86 % (home / menu / game), graphics memory
about 35 to 55 MB above Ice, no whole-block dropouts. A new theme should be in that company. A theme must not make the phone's graphics
slower while the sparks, the shake and the confetti play: that is rule 9, and it is done in `core/`; the theme does nothing for it.

## 6. Traps (all of these happened)

- **Shared class names**: Code Rain's `.fx-top` restyled Storm's sky. Every name a theme makes starts with its prefix; the test checks.
- **Putting a theme's thing in `core/`** because two themes have it (the cloud layer, `twinkle`): wrong. Write it in each theme.
- **Frozen animations** (rule 9): a finite animation that is *paused* leaves the sky half way (a bolt keeps it white). The core
  finishes finite animations and pauses infinite ones. A tile or element that a theme moves by itself and is not a layer carries
  `data-fx-live` while it moves; a `setTimeout` that starts a movement asks `motionAllowed()` first.
- **Layers that are not there all the time** make the dice, pieces or the whole home blink for a frame (rule 6): every element that
  moves or fades by itself has `will-change: transform`; do not put it on everything (each is a texture).
- **Pieces of different sizes** (rule 10) and **pieces whose animation points are in percent of the wrong frame**.
- **Ids**: `"<theme>:<name>"`, unique and never changed once released; a look's id is saved in cookies and the account. Options saved by versions
  before the ids (numbers) are ignored on purpose (the owner decided: no back-compatibility).
- **An effect that looks fake**: the first digital glitch of Code Rain (analog-looking interference) was rejected ("molto finta"); the
  accepted one is a veil of snow plus a few bands (green, magenta, cyan) with the tiles under each slipped sideways, now and then. Show
  an effect to the owner before refining it, and keep it light: a theme's effects must not hurt the phone.
- **Falling text on the board** was refused; text falls on the sky, not the board.
- **Visual rules of the app** (see the owner's notes): borders are black at low opacity, brown only on the board; menus and panels are
  translucent white over the chosen background, never opaque panels.
- **Fonts**: the board's numbers are outlines of a proprietary font (Matura MT Script Capitals); a theme does not ship a font it may not
  redistribute (a free fallback that was judged fine: Changa One).
- **macOS shell**: `sed -i` needs a suffix (`sed -i ''`); in zsh an unquoted `--include=*.js` fails with "no matches found".
- **Do not leave junk in the repository**: previews for comparison, throw-away pages and test pictures go in a scratch folder, not in the
  theme (`themes:files --check` and the offline list would pick them up).

## 7. What to say when done

Show the pieces on the piece card (section 2) and the rest live in the pane while you work, never only a picture.


State what changed and what was **not** verified (the phone, an online game, the animation as a whole). Do not list files left out or
"the next version to publish". The version reached is a number the owner reads from the app.

## 8. Pixel art (Pixel Camp, `pixel/`)

How a theme made of big pixels fits the system (what was learned making `pixel/`):

- **One script draws it all** (`make-pixel.py`, Pillow): change the numbers, run it, never edit a picture. Two things come from pixelfx (MIT, Patch and
  Hugo Duprez: keep `LICENSE-pixelfx.txt` in the theme) **baked** by `scripts/pixel-bake/bake.mjs` (run it first): its camp fire (45 pictures, 15 a second, of the 3 s
  loop, into `scripts/pixel-bake/out/`, which is not kept; `make-pixel.py` turns them into `fire.gif`) and its three pieces (a gem in the `leaf` palette, a potion in `arcane`, a coin in `gold`: 24 pictures of one turn each, side by side in a PNG sheet, with the still as an SVG). The effects are loops that are a pure function of the time, so a picture is just "draw at t"; the library
  stays in `scripts/`, not in the theme (it would be listed for the offline copy). pixelfx drawn live costs the CPU every frame: do not.
- **The sky is 180 x 390 "big pixels"** (a phone at 375 x 812 shows each as about 2 px). `background.svg` is an SVG with no size of its own that holds
  the PNG in a nested `<svg preserveAspectRatio="xMidYMin slice">`: `background-size: cover` stretches the outer one over the box, and the inner one covers
  it **keeping its top**. That is how every copy of the sky (the page, the menus, the options) keeps the top without a rule per copy.
- **Anchor by the edge, size by the width.** The sky's layers (stars, clouds) hang from the top, the scenery, the fireflies and the fire stand on the
  bottom, all `width: 100%` with an `aspect-ratio` (`180 / 390`, `180 / 120`): a window of another shape then moves neither the pale top (which the dark
  icons need) nor the fire. A single `cover` picture with the fire at its edge lost the fire when the window got shorter. Test by resizing the pane
  (375 x 560, 700 x 760, 330 x 800), not only 375 x 812. Layers are transparent PNGs shown with `image-rendering: pixelated` (small textures).
- **The fire is an animated GIF**, one small layer (103 x 93 big pixels), by the owner's choice of 2026-12-01: a deliberate exception to rule 6 (only
  transform and opacity move). The first version made the 16 pictures 16 layers shown one at a time by `opacity` (`steps(1)`), which kept rule 6 but gave
  only about 5 pictures a second (the effect's own 30 would have been 90 layers); a GIF of 45 pictures (15 a second) is 123 KB, one element, and the
  glow, which a GIF cannot hold as half-transparent, is a dither (pixel art's own way; the pixels that stay take the colour they would have over the sky).
  An animated WebP (the soft glow kept) was tried too: 411 KB for the same pictures, the owner liked both. **A picture that moves by itself cannot be paused
  from CSS**, so the core handles it (`core/core.css`): put the class `fx-anim` on the layer (in `layers`) and `--fx-still: url("/themes/<id>/...")` (an absolute
  path) on its rule, and the core shows that still while the effects are off (rule 4) and while a game is over (rule 9; it keeps going during the sparks); the test fails a
  theme that has `fx-anim` and no `--fx-still`. Still to do: measure it on the phone (CPU, graphics memory, dropouts). A drifting layer (clouds) is twice the
  screen wide with `background-size: 50% 100%` and slides by half of itself in `steps(<pixels>)`.
- **A piece with an effect hides its own drawing** (`pfx-on`) and its layers draw the whole piece: give it a still layer too, and only list the pieces
  that move in `piece/index.js` (an empty effect would make a piece vanish). The first version of the gem had one layer per picture of its turn (13 a piece): over
  the core's budget of two. The sheet of 24 pictures moves by `background-position` in steps for two seconds in twenty, a small exception to rule 6 (the layer is
  small); a transform-only strip needs a clip and a texture 24 pieces wide.
- **The top of the screen is pale.** The game's menu button and the "vs" are dark: a sky that is dark at the top hides them. A dark theme gives its top
  a light haze (Code Rain's green glow, Pixel Camp's pale morning) and a dark ink for what sits on it.
- **The signs of the tiles stay the game's drawings, recoloured** (a mask, as Code Rain does): the rulebook says a theme only recolours them. A
  version with pixel signs, set tile by tile through `#t00 { --tile-img }`, got past the check (it reads class names, not ids) but read badly and tied
  the theme to the board's layout: it was dropped. Another set of signs would be a decision for `core/` (a `signs` set in the board's manifest).
- **Square corners**: the corner tiles read `--corner-r`; set `--corner-r: 0px` on `.tile` (the class names `tlc`, `trc` are not allowed in a theme's CSS).
- **Pieces**: 16 x 16 sprites as SVG `<rect>`s with `shape-rendering="crispEdges"`, a shadow under, and the `viewBox` of rule 10.
- **The dev server must be running** (`npm start`, or the pane's `preview_start`): when it is not, the browser shows the offline copy of an older
  version and a new theme seems not to exist. Unregister the service worker and clear its caches if in doubt.
- **Testing a piece's effect**: put a piece on the board by playing (Vs Bot, roll, tap a lit tile); setting a piece's `style.backgroundImage` by hand with
  a path without the leading `/` is not seen by the table of effects (its keys are `/themes/<id>/piece/<file>`).
