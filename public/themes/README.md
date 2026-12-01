# Themes

> To **make** a theme, read `CREATING-A-THEME.md` too: the steps, the checks and the traps. This file is the rulebook.

A theme is a **block**: a folder with everything of the theme inside it, that is listed and runs. Nothing outside it names it:
the app does not know which themes there are, it reads the list. To bring a theme in (a download from the in-app market, say) is
to drop its folder next to the others and add its name to `themes.json`; to take it out is the opposite. Nothing else is edited.

A theme is a package of four finished elements, each in its own folder with everything that belongs to it
(drawings, previews, CSS, code, the script that makes a drawing if there is one):

```
public/themes/
  README.md            this file: the rules
  themes.json          the list of the themes (their folder names): the one file a theme is added to
  core/                what is the same for every theme, present or future, whatever it looks like (the global rules)
    theme-core.js        state of the screen (flipping, covered, reduced), timers and layers for the elements
    core.css             the rules written in CSS (what hides, pauses or fades while the table turns, ...)
    cards.js             makes the cards of the options (dice, backgrounds, board skins) from the manifests
    styles.js            adds every theme's CSS (its manifest's `styles`) to the page
  registry.js          the themes with their code, loaded from the list (browser only)
  manifests.js         the themes as plain data, loaded from the list (the server reads it too: no DOM in there)
  <id>/                one folder per theme: classic (the main one, free), storm, spring, ice, coderain, pixel
    manifest.js          plain data: id, prefix, styles, texts, and the options of each element (id, drawings, name, colour, level that opens it)
    index.js             the manifest plus the code of what moves, by the option it belongs to
    files.json           the list of the theme's files (written by `npm run themes:files`): the service worker keeps them for offline play
    lang/<code>.js       the theme's names in each language it has (`texts` in the manifest lists them)
    background/          the sky: drawings, background.css, index.js (what moves on it)
    board/               the board: drawings, board.css, index.js (what moves on it)
    dice/                the dice: sprite and their look
    piece/               the pieces of the theme and their animation
```

**What goes where.** Whatever concerns one theme's look, even a detail, is in that theme's folder, even if another theme has the same
thing: it is written again in each. `core/` holds only what concerns every theme, default or animated, present or future. A change
to a theme is a change in its folder only. `test/check-themes.js` (part of `npm test`) fails if a theme is not listed, is missing a
file its manifest names, shares a CSS name with another, or if anything outside the themes' folders names a theme.

The app handles all themes the same way; it only knows the four elements. Anything that changes for every
theme is changed in `core/`; the fine tuning of one element is changed in that element's folder.

## The four elements

Each element lives in its own folder, with its drawings, its CSS and (when it moves) its `index.js`. What the app asks of
it is a small plain object; what the theme only says (file names, option ids, a piece's colour, the dice's corner) is in `manifest.js`.

| element | folder | what the app asks of it |
|---|---|---|
| **background** | `background/` | `ink` (the text colour set, CSS `body.ink-<id>`), `layers` (the moving layers over the still picture, bottom to top, classes whose CSS is in `background.css`), `start(ctx)` (what is played now and then on it; `ctx.every(min, max, fn)`), `stop()`. The still picture is `background.svg`, its preview `preview.png` |
| **board** | `board/` | `skin` (the board's name, CSS `body.board-<id>`), `mount(ctx)` (builds its layers over the tiles: `ctx.grid`, `ctx.layer()`, `ctx.every()`, `ctx.table()`), `unmount()`, `onPlace(row, col)` (a piece landed), `onRedraw()` (the board was drawn again). Its CSS is `board.css` |
| **dice** | `dice/` | `sprite` (the picture of the faces), `preview`, `radius` (the corner, in % of the side), all in `manifest.js`; `dice.css` for what the dice change around them (the Ice shadow) |
| **piece** | `piece/` | `file` (the drawing of a piece of the theme, in this folder; any name, it need not say the colour or a number), `color` (`"#rrggbb"`, the piece's colour, read by the server and the players' boxes), `fx` (what it does now and then: `layers`, `every` seconds, `play(layers)`). **A theme has three pieces** (the main theme, the free one, is the only exception: `test/check-looks.js` checks), one option each in `manifest.js`, each with its own `fx` if it moves (Code Rain's `piece/index.js` gives the list); a piece that moves keeps to two layers (its still and one more: `core/core.css`). Its CSS is `piece.css` |

## The ink

A background says how the game's own colours (texts, panels, the symbols of the combinations) read over it: a dark sky wants
light texts, a pale one dark texts. That is its **ink**: a block `body.ink-<id>` in its `background.css`, switched on when
the background is chosen. The ink belongs to each background, not to the theme: the main theme has nine backgrounds and nine
blocks (`ink-classic-sun-tornado`...), because a pale one and a dark one do not read the same. **Every theme declares all of these, even the ones it leaves as the default** (the defaults are the
main theme's), so the day one changes nothing has to be remembered:

| variable | what it colours |
|---|---|
| `--ink` | the text on the panels |
| `--ink-bg` | the text written straight on the background (titles, names) |
| `--ink-bg-soft` | the same, a little fainter |
| `--ink-bg-shadow` | the shadow under that text |
| `--zone-bg` | the fill of the boxes of the combinations and the calls |
| `--zone-border` | their border |
| `--result-on` | the fill of a combination the dice make |
| `--result-icon` | the symbols of the combinations (one drawing for all, cut out by a mask) |
| `--result-icon-on` | the symbol of the combination the dice make |
| `--call-on-border` | the border of a call that lights up |
| `--pill-bg` | the fill of the profile pill on the home (optional: white at 50% when a background does not say) |
| `--guest-bg`, `--guest-ink`, `--guest-line` | the fill, the text and the line of the "Guest" pastille on a player's box (optional: the game's own quiet look, no fill, when a background does not say) |

## The global rules (they live in `core/`, an element does not repeat them)

1. **Moving parts are layers marked `data-fx`.** Whatever moves by itself (a layer, a drop, a glint, a flipper) is
   inside an element that `ctx.layer()` made, so the rules below reach it without the element knowing.
2. **Everything that happens now and then goes through `ctx.every()`.** A timer made that way fires only when
   the screen is visible, the effects are on (the switch, the battery, the phone's "reduce motion"), the game is
   not under the home or the options, and the table is not turning. It never runs between two movements.
3. **While the table turns** (`body.flipping`) every `data-fx` layer is hidden and fades back in after the turn; the
   glow under the player on turn and the DONE/ROLL nudge wait. The still sky and the board turn as they always did.
   What turns at the table is decided here, not by the theme: the sky steps over in one go half way through the
   turn, the tile symbols turn smoothly with the page, the board and its frame never turn.
4. **Effects off** (`body.fx-off`): `ctx.every()` never fires and the CSS animations stop; the still drawings stay.
5. **One copy of the sky is drawn**: the one on top (`.bg-fx.live`).
6. **Only transform and opacity** are animated. Layers are small.
   *(One accepted exception, the owner's, 2026-12-01: a picture that animates by itself, an animated GIF or WebP, as one small layer when the smoothness is worth it
   (Pixel Camp's camp fire). It cannot be paused from CSS, so the core handles it: the layer carries the class `fx-anim` and gives `--fx-still` (the picture to show
   instead) on its rule; `core/core.css` shows that still while the effects are off (rule 4) and while a game is over (rule 9: `body.fx-over`; it keeps going during the sparks, the owner's choice). `test/check-themes.js`
   fails a theme that marks a layer `fx-anim` without `--fx-still`. Measure it on the phone first: the layer is painted again at every picture.)*
   **What the player sees above a sky is always a layer of its own** (`will-change: transform`, idle too): the dice, the
   pieces, ROLL and DONE, the board, the home's blocks, the menu's header. The effects of a sky (a bolt, a petal, a glint)
   come and go as layers, and each time the page's layers change the browser may paint again what lies over them: on a phone
   the dice, the pieces, the whole home were seen to vanish for one frame. A layer that is there all the time does not change
   when a movement starts. A new element that sits over a moving sky and is not drawn once and left alone (it changes, or
   something animates it) gets the same. Do not put it on everything: each layer is a texture in graphics memory.
   **For a new sky, board, dice or piece: every element that moves or fades by itself needs `will-change: transform`.** The layers
   made with `ctx.layer()` (marked `data-fx`) get it from `core/core.css`, so make them that way. An animated element made some other
   way (a child of the sky in `layers`, a piece's layer) writes `will-change: transform` in its own CSS (the Storm and Spring clouds, the
   Ice aurora and mountains and the pieces' `.pfx` already do). Without it the layer is made when the movement starts and dropped when
   it ends, and the dice, the pieces or the home blink for a frame.
   **Before a new sky is accepted**, record the phone for 60 s on the home, in the menu and in a game with eight pieces, and
   look for frames where something vanishes for one (the tools: a screen recording and a frame-to-frame difference; a
   dropout shows as a whole block of the screen that differs from the frame before and the frame after, which are alike).
7. **CSS class names and animation names are global, so every theme has a prefix of its own** (`prefix` in its `manifest.js`: `st` Storm,
   `sp` Spring, `ic` Ice, `cr` Code Rain, `px` Pixel Camp, `cl` the main theme). A plain name such as `.fx-top` that two themes both use made the one
   loaded last restyle the other's sky (Code Rain's glow once showed over the Storm sky). Two things can happen to a name in a theme:
   - **the theme makes it** (a layer of its sky, board or pieces, an element it creates in code, an animation): it starts with the
     theme's prefix (`st-glow`, `sp-grass`, `ic-flip-l`, `cr-rain`, `sp-fly-flap`);
   - **the theme only refers to it** (to style it or look for it, as in `body.board-storm .tile`): it must be the theme's own, or a
     class that the game (`tile`, `grid`, `result`, `die`...) or the core (`bg-fx`, `pfx`) owns. The two lists are in
     `test/check-themes.js`, the same for every theme.
   The classes named after the theme's id (`ink-<id>`, `board-<id>`, `dice-<id>`) count as the theme's own. `test/check-themes.js` (part
   of `npm test`) reads every theme's CSS and code and fails, saying which of the two it is, on a name that breaks this.
8. **Previews are 205 x 205 with a rounded corner of 14.4% (backgrounds) or the board's radius (boards).**
9. **While a game is over, or while the sparks of a line play, everything that moves in a theme stands still.** From the moment a
   game ends (`setGameOver` in `core/theme-core.js`, called by the game wherever it ends or starts one) until a new one starts or the
   home opens over it, and for as long as the sparks of a line are on screen (`setGameEffects`, told by `shared/fairyTrail.js`), the
   moving layers of the sky, the board and the pieces stop: what never ends (clouds drifting, rain falling) is paused where it is, and
   what comes and goes (a bolt, a glint, a petal, a flipper) is brought to its end at once, so that nothing stays half way (a bolt
   would hold the sky white; a movement that must not snap, such as the Spring gust that leans the grass, is given the animation `id` `"fx-hold"` and is paused where it is instead). The timers start nothing (`ctx.every`, `motionAllowed`), and a layer a stray timer makes meanwhile is
   treated the same as it appears. What is not a layer the theme made but is still moved by it (a board tile that slips) carries
   `data-fx-live` while it moves, so that the rule reaches it; a delayed call that starts a movement on its own (`setTimeout`) asks
   `motionAllowed()` from `core/theme-core.js` first. The sparks, the shake of the board and the
   confetti of the end card are the game's own and are not touched: they have all of the phone's graphics. A theme does nothing for
   this; `body.fx-held` is there for CSS that wants it.
10. **Every piece fills its frame, so that they all look the same size.** A piece's files (its still drawing and its layers) share one
   `viewBox`, and it is set so that the drawing touches the frame on its longer side and is centred in it, as the 45 classic pieces
   do. The size of a piece is therefore its frame, not what it is drawn at: after drawing or changing a piece, render it, measure the
   box that its pixels cover (alpha above a threshold) and set its `viewBox` to a square, centred on that box, of side box / 0.99
   (`VB` in the theme's `piece/make-pieces.py`). Everything that is a place or a distance in a piece's animation (a `transform-origin`,
   a walk of the cursor) is written in the drawing's own units in `index.js` and turned into % of the frame there (`where`, `pct`), so
   that it follows the frame when the frame changes.

## The main theme is a theme like the others

`classic/` has the same four folders: nine backgrounds, eight dice, the plain board and the 45 plain pieces. The only
differences are in its manifest: it is `free: true`, it has several options for each element (the others, one for now), and
some options say which level opens them (`unlock`) and which one a new player has (`default`). Everything the app and the
server share (the names of the dice, the unlock levels, which look belongs to which theme, the files) is built from the
manifests in `shared/assets.js` and `shared/level.js`: nothing is listed twice. An option is known by its `id`, a text
`"<theme>:<name>"` (`storm:umbrella`, `coderain:rain`): it is unique, starts with the theme's id and is never changed. That is what
the player's options (cookies, account) and the server keep and send. There is no number to write and no cap on the number of
options. For its lists the code gives each option a number of its own, its handle (`option.index`), when the app starts: from 0, in
the order of `themes.json` and then of the manifest. It is never saved or sent (`lookToWire` / `lookFromWire` in `themes/manifests.js`
turn one into the id and back), so it may differ from one device to another and when a theme comes or goes. Nothing saved with the
numbers of the old versions is read any more: it counts as no choice and the player has the free look.

## Adding a theme

1. Make the folder `public/themes/<id>/` with the four elements (copy an existing theme) and its `manifest.js`: the `id` (the folder's
   name), a `prefix` of its own for its CSS names (rule 7), `styles` (its CSS files), `texts` (the languages it translates its names
   into, with `lang/<code>.js`), and the options of each element, each with its `id` (`"<id>:<name>"`, unique), and, for a piece, its `color`. No number. `npm test` (`test/check-looks.js`) checks the ids.
2. Write `npm run themes:files` (it makes the theme's `files.json`).
3. Add the folder's name to `themes.json`.

That is all: the theme is listed, its CSS and cards and code are made from its manifest, the server knows its looks, and the
service worker keeps its files. `npm test` checks that nothing is missing.

## Where things are

Everything of a theme is in its folder (the first line of each folder is the one to read):

- `classic/`, `storm/`, `spring/`, `ice/`, `coderain/`: background, board, dice, piece, all moved. The Ice pictures are made by
  `ice/background/make-ice.py` (change the script, run it, never edit the numbers in the pictures). The same for Code Rain:
  `coderain/background/make-coderain.py` (the falling code and its glyphs), `coderain/dice/make-dice.py` (the dice), `coderain/piece/make-pieces.py` (the terminal and the spoon; the pill is by hand) and
  `coderain/make-previews.py` (the three previews).
- `pixel/` (Pixel Camp, all pixel art): drawn by `pixel/make-pixel.py` (the sky and its layers, the dice, the previews); its camp fire and its three pieces (a gem, a
  potion and a coin)
  are pixelfx effects (MIT) baked by `scripts/pixel-bake/bake.mjs` (the fire ends as an animated GIF), with `pixel/LICENSE-pixelfx.txt`. The sky is a picture of 180 x 390 big pixels that keeps its
  top; its layers hang from the top or stand on the bottom, sized by the screen's width (see CREATING-A-THEME.md, "Pixel art").
- `scripts/piece-card/` (not part of the app): the page that presents pieces, with their size measured against the classic ones and a play button (`npm run piece-card`, CREATING-A-THEME.md, "Pieces").
- `core/theme-core.js`: the state (reduced, covered, flipping), `scope()` (timers, layers, animations), `startFlip()`.
- `core/motion.js`: whether things may move at all (the player's switch, a low battery, the phone's "reduce motion").
- `core/theme-host.js`: what the app asks of the themes (show this background, show this board, a piece landed).
- `core/background.js`: mounts a background's layers on every place that shows it, keeps one copy drawn.
- `core/cards.js`, `core/styles.js`: the cards of the options and the themes' CSS, made from the manifests.
- `core/piece-fx.js`: the engine of the pieces' movements.
- `core/core.css`: the global rules written in CSS (what hides, pauses and fades while the table turns, what turns and how).

What reads the manifests (so that nothing names a theme): the lists of options the server shares (`shared/assets.js`,
`shared/level.js`), the options screen (`index.html` holds empty lists, `core/cards.js` fills them), the texts (`i18n.js` adds each
theme's `lang/`), and the service worker (`sw.js` reads `themes.json` and each `files.json`).
