# Changelog

Every version of Linotte and what changed in it, newest first. The number
shown in the app comes from `public/version.js`.

- **patch** (2.8.0 → 2.8.1): fixes only
- **minor** (2.8.0 → 2.9.0): new features
- **major** (2.8.0 → 3.0.0): big or breaking changes

New work is noted under **Unreleased** as it lands; `npm run release -- patch|minor|major`
then turns it into a numbered, dated version and bumps the number everywhere.

## [Unreleased]

## [2.36.5] - 2026-12-04

### Changed

- **The Android app id is `com.playlinotte.app`** (it was the placeholder `com.linotte.game`), matching the domain. Changed in `capacitor.config.json`, the Android project (`applicationId`, package, `MainActivity`, `strings.xml`), `public/.well-known/assetlinks.json` and `docs/PUSH.md`; `npm run android:sync` was run. Do it before the first upload to Google Play: afterwards the id can't change. The Firebase Android app (push) must be created with this package name. The app also opens invite and friend links of `https://playlinotte.com` (`/j/`, `/f/`), besides the Vercel address.
- **The game server asks for Node 24 and installs from the lockfile.** `package.json` said only `>=20`, so Render picked Node 26 and one deploy never opened its port; it now says `24.x`, and `render.yaml` installs with `npm ci --omit=dev` (the lockfile's exact versions) instead of resolving them again. On the hand-made Render service the build command is set in Settings.

## [2.36.4] - 2026-12-03

### Changed

- **Pixel Camp in a wide window keeps the camp's proportions.** In a window wider than tall (a phone on its side, a desktop) the scenery's width follows the height, not the width, so the camp no longer swells to fill the window and bury the pale top the dark icons need; the picture layers keep the proportions they have in a tall window, as a centred stage, and the sides are sky (`themes/pixel/background/background.css`). The fire, its light, the fireflies and the embers follow the same stage.
- **The standard phone test reads its list of themes correctly** (`scripts/phone-bench/lab-all.sh`: `adb` swallowed the standard input after the first theme). Not part of the app.

## [2.36.3] - 2026-12-01

### Added

- **The standard phone test** (`scripts/phone-bench/lab-run.sh` and `lab-all.sh`, `lab/`, not part of the app): no game is ever played; a paused bot game, the same frozen page every time (clock, bot, ROLL, DONE, dice, glow), 12 pieces put on by hand, and the factors glow, pieces, sky, board and sparks given back alone and together, the same for every theme. Measures CPU and memory without recording the screen, the frame pace in the page, temperature, three repetitions on freshly loaded pages in a mixed order, and a video pass for the dropouts. Method in `scripts/phone-bench/README.md`; the first numbers of Pixel Camp there are from an earlier version of it and to be redone.

### Changed

- **Pixel Camp's sky has a second picture for wide windows.** In a landscape window (or a resized one wider than tall) the tall sky showed only its pale pink top, so the sky between the trees was pink. `background.svg` now holds two pictures and chooses by the shape of the box it paints (a media query inside the SVG): the tall one for portrait, and for landscape a 180 x 120 picture with a thin pale top (the dark icons of the header sit on its first rows) and the night by row 30. Portrait is unchanged.
- **Pixel Camp's fire is the animated WebP on trial** (`fire.webp`, the one made earlier: lossless, 45 pictures at 15 a second, true transparency, 421 KB, against the GIF's 126 KB; `fire-still.png` is now its first picture with its true transparency). `fire.gif` stays in the folder for the comparison; to go back, `background.css` names `fire.gif` again and `fire-still.png` is made again from the GIF by `make-pixel.py` (it does that when there is no `fire.webp`). Not measured on the phone.
- **Pixel Camp's scene is the owner's picture of a night camp in the woods, copied and adapted to the theme.** The picture (`scripts/pixel-bake/reference/camp.jpg`, not shipped) is brought down to the theme's grid (180 pixels across) and a palette of 72 colours by `make-pixel.py`; its sky is made transparent, so the theme's own sky shows between the trees, and the moon and stars of the picture stay; its own fire is painted out, and the fire GIF stands on the spot (`background.css` sinks the picture a little under the screen and widens it to 108% so that the two fires coincide). Tall pines, the tent, the firewood under its tarp, the mossy rocks, the log and the lit grass are the picture's, as they are. The fire's light on the things round it is already in the picture (the pines it lights are brown, the tent's canvas is yellow on that side, the rocks and the logs have lit faces): the glow (`glow-a.png`, `glow-b.png`) is made of exactly those shapes, the warm lit pixels of the picture, brightened (more the nearer the fire, the lit pines and logs more than the canvas and the grass), in two layers, the things near the fire and the farther ones, which act together over the picture: the near one (a) wavers all the time and widely, from nearly dark to full (a slow drift with quicker ripples on it, a sum of sines that does not repeat within 13.8 s), and the far one (b) is dark and flares up like a crackle (up, a dip, up again, out) at the two highest peaks of (a), the highest one full and the second at 60%; the keyframes are made by `scripts/pixel-bake/glow-keyframes.py` as a keyframe every 100 ms with linear steps between (an ease at each keyframe made it stop and start, which showed as jerks); opacity only), so those lit parts breathe with the flames and nothing else is lit: no haze, no radial glow, no blinking. The star layers are gone (the stars stand still, in the sky picture). Now and then a pair of embers rises from the fire past the middle of the screen, smoothly (a slowing rise, a sway, a fade, with a faint tail of two smaller sparks; made and thrown away by the theme's `start`, through `ctx.every`, transform and opacity only). The top of the sky is a pale pink-lilac, no cream or yellow (the pills that were cream follow it). The gem stands without its little sparkle when it is still (it comes in as the gem plays). Not measured on the phone yet.
- **Pixel Camp's fire keeps burning during the sparks of a line.** Its stop (the still picture, long and noticeable) now happens only when the effects are off or the game is over: the core marks that with a new `body.fx-over` and `.fx-anim` layers follow it instead of `body.fx-held` (`core/core.css`, `core/theme-core.js`). The other moving layers still stand still during the sparks. Measured on the phone (one game, eight pieces put by hand, the sparks of a line every 4 s, 30 s each): effects on 98 % CPU, 1065 MB graphics memory, 6 strong dropout events; effects off 94 %, 1070 MB, 6 strong (the same in both).

## [2.36.2] - 2026-12-01

### Changed

- **The contact address is `support@playlinotte.com`** (the Support page, and the credits in How to play, which now show it). The mail is forwarded by Cloudflare Email Routing to the developer's own inbox, so the private Gmail address is no longer public. Reports sent from the app still reach the old address.
- **The project's package is named `playlinotte`** and the GitHub repository is `GianniPie/playlinotte` (`package.json`, `package-lock.json`, a comment in `index.html`). Only a name inside the repository: nothing the players see changes. The app stays Linotte.
- **The game server deploys from `main`.** `render.yaml` named the branch `server-node`, which is no longer used; it says `main` now (on the hand-made Render service the branch is set in its Settings, to be switched there too).

## [2.36.1] - 2026-12-01

### Changed

- **The official address is `playlinotte.com`.** `SITE_URL` (`public/config.js`), what the invite and friend links of the app start with, is now `https://playlinotte.com`, and the game server (`server/config.js`, `render.yaml`) accepts it, `www.playlinotte.com` and the Vercel address `linotte-web.vercel.app`, which stays as the test copy (a test checks the list). The name of the app, the Vercel project, the Render service and the repository stay as they are.

## [2.36.0] - 2026-12-01

### Added

- **The piece card, a page to present pieces** (`npm run piece-card`, `scripts/piece-card/`, not part of the app): a piece of any theme in a tile with the dashed square that is 80% of it, big and small, beside the plain classic pieces, with its drawing's size measured against theirs and a play button for its movement; any piece can be added to check it. It is now how every piece is presented (`public/themes/CREATING-A-THEME.md`).
- **New theme: Pixel Camp, all in pixel art.** A pale morning sky at the top (the game's dark icons and the "vs" read on it) dithered down to a deep violet night, with
  stars that twinkle, drifting pixel clouds, fireflies, ridges and pines, and a camp fire between the ROLL and DONE buttons: the fire of pixelfx (MIT, Patch and Hugo Duprez,
  licence in the theme's folder), baked into an animated GIF of 45 pictures (15 a second; the glow is a dither), which stands still when the effects are off or the game is over. The board is a wooden frame with blue stone tiles and the game's signs in cream, the dice are cream
  blocks with dark pips, and there are three pieces, all pixelfx pickups: a green gem, a purple potion and a gold coin, each standing still in its place and playing now and then (the gem's sparkles wink round it, the coin turns on itself, the potion sloshes and bubbles), in two layers (the still and a strip of 24 pictures). The sky keeps its top
  and the scenery and the fire keep the bottom whatever the shape of the window. The pictures are drawn by `public/themes/pixel/make-pixel.py` and baked by
  `scripts/pixel-bake/bake.mjs`. A theme must have three pieces (written in the README and the guide, and checked by `npm test`). Nothing outside the theme's folder names it (`themes.json` has one new line). The core now knows animated pictures (a GIF or WebP as a layer of a theme): a layer marked `fx-anim` with a `--fx-still` shows that still while the effects are off or a game is over, which a picture cannot be paused to do from CSS (`core/core.css`, and a check in `test/check-themes.js`). Not measured on the phone yet.

## [2.35.19] - 2026-11-30

### Fixed

- **A Carré can be called over a Carré on the dice, unless the locked dice already hold it.** The rule was "never a Carré call with a Carré on the dice", even when it could still be rolled away. It is now blocked only when four of the locked dice are the same (a Carré kept: 3,3,3,3 locked), and with all five locked no call is possible, as before. With the Carré on the dice but not kept (three of its dice locked, or 3,3,3,6 locked) it can be called. A Carré called with three locked is dropped when its fourth die is locked. The same rule for the bot (`botAI.js`) and the server (they share the engine's `callBlockedBy`); tests updated in `server/smoke-test.js`. The rules page says it too ("A carré locked on the dice can't be called.", in all six languages).
- **The sparks of a line and the confetti no longer slow down when the phone eases its screen down.** Both moved a fixed amount per frame, so at 30 fps instead of 60 they played in slow motion (and the sparks at 120 fps flew twice as fast). They now move by the time since the last frame (capped after a pause), so they keep the same speed on any refresh rate: at a low rate they only move in bigger jumps. Sparks in `shared/fairyTrail.js`, confetti in the vendored `vendor/confetti.browser.js` (marked "Linotte" where changed; at 60 fps every line is the original). Checked in the browser with the main thread loaded to about 38 fps: a confetti of 120 ticks lasts 2.0 s at 60 fps and 2.0 s at 38 fps, and the sparks reach the same spread.

## [2.35.18] - 2026-11-30

### Fixed
- **The first tap on a tile sometimes did nothing.** A piece that has landed leaves `opacity: 1` on its wrapper, and the next game (a new game, RESTART, a rematch) did not clear it: a tile that had held a piece in the game before read as occupied, so the first tap on it "removed" a piece that was not there (nothing to see) and only the second tap placed one. A new game now clears what the pieces of the last one left on the board (`clearBoardVisuals`: the wrapper's opacity and its jump classes, the tentative piece, the selected tile, and a landing wait that is over).
- **A game against the bot left for the home no longer plays the next one.** The bot's turn (its pauses between rolling, keeping and placing) and the end of a turn (waiting for the animations) belonged to no game in particular: leaving a game for the home paused them, and starting another game released the pause, so the old bot woke up and rolled and placed in the player's place, or the new game began already under way. Every game now has a number (`gameEpoch` in `linotte.js`, raised when a game is started, resumed or joined); a turn carries the number it began under and stops by itself, touching nothing, when it is no longer the game on the table.
- **The options carousels now glide with the phone's own momentum.** Even `scroll-snap-type: proximity` took the swipe over as soon as the finger was up (the items are close, so every stop is "near" one); there is no CSS snap now, and the list settles on the nearest item with a short slide when the movement ends (`settleList`).
- **Spring: no more blinks at the gust of wind, and the flowers no longer jump upright.** The grass layers had no `will-change: transform`, so each gust made them become a layer of their own and cease to be one (and the new slices were drawn only when they appeared): the screen blinked. They now keep their layer, the slices stand over the grass for a moment before it gives way, and the sizes are exact instead of rounded. The gust is also no longer brought to its end at once when the sparks of a line play or a game ends (which snapped the flowers upright): a movement with the animation `id` `"fx-hold"` is paused where it is and goes on afterwards (`core/theme-core.js`, README rule 9).

## [2.35.17] - 2026-11-30

### Added
- **Two new animated pieces for each of Storm, Spring and Ice.** Storm: a thundercloud (the bolt flashes and lights the cloud, drops fall) and a yellow rain boot (it hops into its puddle, a ring spreads, drops fly up). Spring: a tulip (the petals open and close) and an egg (the cap lifts and a chick looks out). Ice: a snowman (the arm waves, the scarf sways) and a polar bear (it blinks and its ears twitch). Each theme draws them with its own `piece/make-pieces.py`, in the theme's own folder.
- **All the theme pieces now look the same size.** The new ones and the pieces of Code Rain, the umbrella and the ladybird were drawn smaller than the classic ones, which fill their frame. The frame of every one of them is now set to its drawing (it touches the frame on its longer side and is centred), and the places and distances in their animations are worked out from it. README rule 10.
- **A guide for making a theme, and the phone bench in the repository.** `public/themes/CREATING-A-THEME.md` is the procedure (who decides what, the steps in order, how pieces and previews are made and measured, how to look at it in the browser pane) with the traps met so far; `scripts/phone-bench/` (its README) holds the scripts that measure a look on a real phone (CPU, graphics memory, dropouts), which were only in a temporary folder before.

### Changed
- **The Code Rain terminal is now a window in the style of Windows XP**: a blue title bar (a gradient, the title on the left, the three buttons, minimise, maximise and close, as white signs on the bar on the right) over a pale frame with thin sides, in place of the red frame and its three dots. The black screen is as it was, but the prompt, the typed dots and the cursor sit a little lower so they no longer overlap the made-up lines of code, which are a little brighter. Its colour in the manifest is now `#245edb` (it was red). Its frame (`VB` in `piece/make-pieces.py` and `piece/index.js`) was measured again so it still fills it like the other pieces.
- **Every look is known by a text id, not by a number given by hand** (`"storm:umbrella"`, `"coderain:rain"`: the theme's id and a name), for the dice, the backgrounds, the board skins and the pieces. The id is what is saved (cookies, account options) and what the app and the server say to each other (`lookToWire` / `lookFromWire` in `themes/manifests.js`; the server decodes them in `server/server.js` and encodes the table's look in `server/room.js`); the number the code works with is a handle made when the app starts, never saved. So there is no number to choose and no cap of 1000 pieces. **Nothing is kept for the old numbers**: options saved by earlier versions (a cookie or account option such as `piece=47`) are no longer read and the player gets the free looks, and an app older than this one does not understand the server's looks. A piece's colour is in its manifest (`color: "#rrggbb"`, `pieceColor()`), no longer in its file name, and the files of the theme pieces have free names (`umbrella.svg`, `nimbus.svg`, `boot.svg`, `ladybird.svg`, `tulip.svg`, `egg.svg`, `penguin.svg`, `snowman.svg`, `bear.svg`, `pill.svg`, `terminal.svg`, `spoon.svg`, with their layers renamed to match; the 45 classic ones keep theirs). A new test, `test/check-looks.js`, checks that ids are unique and start with their theme, that every look survives the round trip to the wire, that old numbers mean nothing and that colours are well formed. Rules in `themes/README.md`.
- **The pieces in the menu are in the order of the themes, not of their numbers.** The pieces of a theme now stand together (Storm's three, then Spring's, Ice's and Code Rain's) instead of alternating, in the order of `themes.json` and then of each theme's manifest (`pieceOrder` in `shared/assets.js`). The number of a piece is still what says which it is.
- **The Code Rain dice are small CRT monitors**: a case of grey-green plastic, a sunk surround, a screen of curved glass with scan lines and a pixel pattern, a chin with two knobs, speaker slots and a power light, and pips made of blocks of pixels that glow like the code, each with a red and a blue ghost beside it, like a worn screen. The blank face is a screen with a little noise and a pale band of flicker lies at a different height on each face. Drawn once like the other dice (`dice/make-dice.py`, the preview by `make-previews.py`), nothing moves.

### Fixed
- **The Code Rain board's preview in the options matches the board.** It still showed the first design: tiles apart, empty, with two columns of falling code that the board no longer has. It is now drawn like the live board: the tiles meet inside the glowing frame, with no signs (like the other themes' previews), a faint sheen, the scan lines and the board's glitch (a veil of snow and three bands, green, magenta and cyan, with the tiles under each slipped sideways; `board_preview` in `coderain/make-previews.py`).
- **The carousels of the options (pieces, dice, backgrounds, boards, themes) glide on a swipe.** Their snap was `mandatory`, which cuts a swipe short and carries the list to a snap point at once, with no momentum. It is now `proximity`, so the swipe runs on with the phone's own momentum, and where it stops (or after a press on an arrow) the list settles with a short slide on the item nearest to its centre (`settleList` in `linotte.js`: on `scrollend`, or, where the browser has none, 180 ms after the finger is up and the list is still). Checked in the browser pane that the list settles on an item and stays there; the feel of the glide itself is not measured yet: it needs a swipe on the phone.
- **At the end of a game, and while the sparks of a line play, everything that moves in a theme now stands still**, so the sparks, the shake of the board and the confetti of the end card are no longer slow or jerky: the phone's graphics have only those to draw. During a game the pause lasts as long as the sparks are on screen (about two seconds for a line of three, with a short wait before letting go so two in a row do not freeze and thaw in between, and a limit of eight seconds). At the end, from the moment the game ends until a new one starts (or the home opens over it) what never ends (the clouds, the rain) is paused where it is and what comes and goes (a bolt, a glint, a petal, a flipper) is brought to its end at once, so a bolt never holds the sky white; no timer starts anything, and what a stray timer makes meanwhile is treated the same as it appears. Done once, in the global rules (`core/theme-core.js`, README rule 9), so every theme, present or future, gets it with nothing in its folder.

## [2.35.16] - 2026-11-30

### Added
- **A new theme, Code Rain** (`themes/coderain`, index 12 for the background, 4 for the board, 11 for the dice, 48, 49 and 50 for the pieces). All dark: a near-black sky with falling green code (three layers at three speeds, one row of signs at a step, the signs drawn as strokes: digits, a few symbols and katakana, mirrored, so they look the same on every phone, and a still picture of the same code in three sizes, thickest at the top), a green glow centred on the top edge that keeps the dark menu icons and the players' boxes readable, a bright column of code that streaks across now and then and a flicker of the nearest rain. The board is black glass in a dark green frame that glows, the signs in the green of the code, with a glitch now and then (a flickering veil of snow and a few bands, green, magenta and cyan, that jump sideways for half a second, while the tiles under each band slip a little to the right or to the left with it; the signs and the pieces stay clear). The dice are black glass with a green rim and pips that glow. Three pieces: a red pill (a glint slides along it), a red terminal window (it types three dots on its prompt, one at a time, the underscore cursor stepping along and blinking) and a silver spoon that bends (drawn in four pieces turning about the neck, then springs back). Like the other themes it comes as a theme (looks sold apart). The pictures are made by `make-coderain.py`, `make-dice.py`, `make-pieces.py` and `make-previews.py`. Its profile pill on the home and the "Guest" pastille on a player's box are made readable over the code with new, optional ink variables (`--pill-bg`, `--guest-bg`, `--guest-ink`, `--guest-line`, themes/README.md: "The ink"): the other themes keep the look they had.

### Fixed
- **Dice, pieces and the ROLL and DONE buttons no longer drop out for a frame.** Seen in a recording of a real online game on a phone: right after a tap on a die, the opponent's move or a press on ROLL, every die (or every piece, or the button) vanished for one frame. When one of them started its animation it became a new layer among the others and the browser painted them all again. Now `.wrapDie`, `.wrapPiece`, `.button.roll` and `.button.done` are layers of their own all the time (`will-change: transform`). Measured on the phone with a Storm game and a tap on a die every second: 15 dropouts of the dice in 38 s before, none after (with 12 and with 18 pieces); the ROLL button's dropout is gone too. The dice stay sharp.
- **The home and the menu no longer blink.** Recorded on the phone with the Storm sky, doing nothing: every 5–10 seconds the whole home (logo, buttons, header) vanished for one frame, and in the menu the tab icons did the same, because a sky's effects come and go as layers and the browser painted again what lay over them. The home's blocks (`.home-top`, `.home-header`, `.home-main`, `.home-ad`) and the menu's header are now layers of their own all the time. Measured over 60 s: the home went from 10 full-screen dropouts to none (only trivial 2–5 block changes), the menu from 10 to 0.

### Changed
- **Themes are blocks that are listed and run: a folder with everything of the theme in it, nothing outside names it.** The list of the themes is one file, `themes/themes.json`; each theme's manifest declares its CSS (`styles`) and its translated names (`texts`, with `lang/<code>.js` in its folder, no longer in the game's language files), and a `files.json` in its folder (written by `npm run themes:files`) lists its files for offline play. The cards of the dice, backgrounds and board skins in the options are made from the manifests (`core/cards.js`), the themes' CSS is added by `core/styles.js`, the service worker reads the list instead of naming each file, and the game's default pieces and background come from the main theme's data instead of its paths. Piece movements are found by the piece's path, so two themes may use the same file name. Adding a theme is: its folder, its `files.json`, one line in `themes.json`; I tried it with a copy of Code Rain under another name and it appeared with all its looks and no other edit. `npm test` fails if a theme is not listed or lacks a file its manifest names, or if anything outside the themes' folders names a theme.
- **Every theme has a prefix of its own for the CSS classes and animations it makes up** (`prefix` in its manifest: `st` Storm, `sp` Spring, `ic` Ice, `cr` Code Rain, `cl` the main theme). Class names are global, and a name two themes shared (`.fx-top`) made one sky restyle the other's. The classes and animations of the existing themes were renamed with their prefix (`fx-bolt` is now `st-bolt`, `fxAurora` is `ic-aurora-move`, `pfx-flip-l` is `ic-flip-l`...), and a new test, `test/check-themes.js`, part of `npm test`, reads every theme's CSS and code and fails on a name that is not the theme's own, with the same short list of exceptions for everyone (the looks by the theme's id and the game's and the core's own classes). The rule is README rule 7. In the same spirit, what belonged to one look moved out of `core/` into the themes: the layer of clouds and its drift (`.fx-cloud`, `fxDrift`, used by Storm and Spring) are now written in each of them (`st-cloud`/`st-drift`, `sp-cloud`/`sp-drift`), and the glint animation `twinkle` (only Ice used it) is `ice/effects.js`. The core keeps only what concerns every theme.
- **The moving layers of a theme are layers of their own all the time.** Every layer made with `ctx.layer()` (marked `data-fx`: the board's rain, drops, flowers, glints, the sky's host) now has `will-change: transform` from `core/core.css`, so a new theme gets it without doing anything. The rule is written in `themes/README.md` (rule 6): every element that moves or fades by itself needs `will-change: transform`, and one made some other way writes it in its own CSS.

## [2.35.15] - 2026-11-28

### Changed
- **When something outside the game holds off the vibration or the animated effects, the switch says so.** With a low battery (20% or less, not charging) the effects pause by themselves and the phone's battery saver usually turns vibration off, and the player could not tell why. Now the two switches in the options are not lit (no yellow ring) while the cause lasts, a tap on one explains it in a message (in the six languages) instead of changing it, and the light comes back by itself when the cause is gone, if the player had it on: their own choice is never changed. The phone's "reduce motion" setting is handled the same way for the effects, and it now takes effect the moment it is turned on or off.
- **The board is a layer of its own all the time** (`will-change: transform` on `.div-table`), to stop the one-frame dropouts seen on a phone: a lit tile's ring or a piece vanishing for a moment, mostly around a lightning of the Storm sky, when the effects' layers come and go. The lines of the board stay sharp. To be checked with a recording while playing.
- **The moving layers of the pieces stay layers of their own** (`.pfx`, `will-change: transform`), where they were made and dropped at every movement: late in a game, with twenty pieces, that was about one change of the browser's layers every second, four times the traffic of the first turns, and the moment the blinks of a piece, of a lit tile's ring or of the dice were seen to grow. Measured on a phone: the layers of the pieces no longer come and go. Two small layers per piece.
- **The gust of wind over the Spring meadow costs about as little as the rest of the sky.** Its slices are plain boxes, each drawing the same picture in the same place, instead of copies cut through a mask: measured in a Chromium on Android during three gusts in 19 seconds, the mask made the browser redraw the slices at every frame (about 2100 redraws, against 119 with no gust, and the layers born and dropped more than 1500 times); now there are 153 redraws and almost no layer is born or dropped. The wave looks the same. A gust that starts while another is still going on is skipped, and the first one of a session sways the layer whole until the size of its picture is known.

## [2.35.14] - 2026-11-26

### Changed
- **The TRADITIONAL dice are new:** warmer wooden dice (a new sprite and preview, as webp; each face is cut to the die and fills its frame like the other dice, and the corners are measured again, so the shadow and the selection ring fit). The shadow and the yellow ring of every die are drawn by a square a few px smaller, concentric and behind the picture, so whatever the picture leaves uncovered at a corner is filled instead of showing the table; the selection bounce is played by the die's wrapper (`scale`), so the ring never jumps in front of the picture while it plays.
- **Six pieces that were well-known characters are replaced by new drawings of the same colour**, so the app can be sold without using anyone else's characters: the blue ghost is a smooth little ghost with blushing cheeks, the dark red crewmate an astronaut, the green one-eyed monster a frog, the orange-tan cub a lion cub with a mane, the yellow chomper a rubber duck, the blue robot cat an octopus. Same files and same colours, so nobody's choice changes.
- **A support page** (`legal/support.html`, in English like the Terms and the Privacy Policy): how to reach us, how to report a problem from the app, restore a purchase, delete an account, report a player. It is the address the stores ask for as the support URL; it is at `/legal/support.html` on the site for now and moves with the domain.
- **The gust of wind over the Spring meadow is a wave, and a stronger one:** the grass and the flowers lean up to 5.5 and 8 degrees (it was 2.4 and 3.6), every 16 to 36 seconds. While a gust lasts, each layer is cut into six slices that lean one after another, from the side the wind comes from, and swing with less and less force; the force, the speed, the rhythm and the side change every time, and the back layer follows the front one a little later and slower. The slices have hard edges that overlap by a hair: a soft cross-fade drew the flowers in it twice, half see-through, so the back ones went pale and ghosted for the length of the gust.
- **For testing, the app and the server agree on the points of a developer device.** With the developer token (`dev-admin`, only outside production) the server answers with the points of the top level (50) when it is asked for the account's points and on the game connection, so every dice and background is open in the options and accepted by the server, whatever the signed-in account really has. Before, the app showed the account's own level (the points put in the page by hand were overwritten at once) and the looks stayed locked. Nothing is written to the account: only what is read changes. In production the token does nothing.

### Fixed
- **The symbols of the combinations were missing in the how-to videos** (How to play > the play buttons): since the symbols became one drawing painted by a mask, the videos still built the boxes the old way, as a picture copied from the game's own boxes. They now build the same box, with the symbol inside, so they follow the background's colours like the game.
- **The glow of the player on turn could show another colour** (a red glow around a black box): it took its colour from a separate variable that a game left behind on the box. It is the box's own colour now, the one of its piece, always.

## [2.35.13] - 2026-11-25

### Changed
- **A dark player box (a black or navy piece) has soft colours:** the texts, the little icons and the ring around the box are one tone of translucent white (66%) instead of a pure white that shouted on a black piece. The red box keeps its black text and the translucent black ring.
- **The glow of the player on turn no longer redraws the box at every frame.** The ring around the box is a plain block of the piece's colour behind it that swells and shrinks (a scale, which the graphics chip does) from .25em to .5em outside the box, where it was `box-shadow` animated all game long, redrawn by the CPU at every frame. Same size and colour; it waits under the home and while the table turns. Measured on a phone, with nothing else moving: the old glow made the page's main thread produce about 145 frames a second more, now about 13 more (the work itself was small: under 1% of a core).
- **The level badge is back on the top edge of the player's box, and the box as it was** (name on top, pieces and points below), as before 2.35.12; the badge inside the box under the name did not stay. The online guest's "Guest" pastille (the quiet one) hangs in the same place.
- **The themes are packages now (`public/themes`, see the README there).** Storm, Spring and Ice each have a folder with four finished elements: background, board, dice and piece, each with its own drawings, previews, CSS and code (before, drawings were all in `resources/images`, the code in `linotte.js` and the rules in `linotte.css`). The app handles every theme the same way through the theme's manifest, and the rules about when anything may move are global (`themes/core`): effects off, battery low, page in the background, the home or the options over the game, the table turning. Nothing changes for the player. The main theme is a theme like the others (`themes/classic`: its nine backgrounds, eight dice, the plain board and the 45 plain pieces are in its folder), with several options for each element and the level that opens each. The tables the app and the server share (dice, backgrounds, boards, pieces, unlock levels, which look belongs to which theme) are built from the manifests, nothing is listed twice. Thirteen unused images were removed. The symbols of the combinations are one set of drawings painted by CSS (a mask and `--result-icon`, like the symbols of the tiles) instead of three sets of the same drawings in different colours: sixteen files fewer, and a background only says its colour. Every background declares the whole set of its colours (its "ink": texts, panels, the symbols of the combinations), even what it keeps as the default, and the main theme's nine backgrounds have each their own block to tune (a pale one and a dark one do not read the same). For the team: `linotte.js` lost about 750 lines, `linotte.css` about 600; adding a theme is copying a folder.
- **The turn of the table (FLIP, same-table games) is lighter with the animated themes.** While the table turns, the moving parts step aside: the sky's clouds, rain and aurora, the board's drops, flowers, glints and flies hide (they keep turning unseen) and fade back in after the turn, and the glow under the player's box and the DONE/ROLL nudge wait. The still sky no longer turns smoothly: half way through the turn it steps over in one go (a full-screen layer turning with the table was a big part of the cost). The drops on the Storm board and the Ice board's frame no longer turn with the table (they stay as they are). The in-game banner is a layer of its own (a turning table next to it no longer repaints it). The 25 symbols of the tiles no longer spin one by one (on the themed boards each is drawn through a mask): mid-turn they step over in one go. Before, a turning layer full of clouds and drops was drawn into a surface of its own at every frame, the glow was repainted at every frame, and 25 masked symbols turned on top of it. Measured on a phone (a Redmi with a 120 Hz screen, Storm sky and board): the frames drawn during a turn went from about 35 to about 100-110 and the longest stall from 215 ms to about 80 ms.

## [2.35.12] - 2026-11-24

### Changed
- **The previews of the Ice board and of the Storm sky are redone.** The Ice board's ice (lip, icicles, corner mounds) and frame are cut to the same rounded square as the other board previews, so the outline follows the corner; the Storm sky shows its clouds, a lightning with its glow and rain.
- **The Ice preview in the lists (`ice-glacier-prev.png`) shows the new sky** (aurora behind the mountains, bigger peaks), with its corners cut as an exact, smoothed rounded square (14.4% of the side, like the others), so the selection ring follows them.
- **The glow of the Storm's lightning is feathered:** the glow in the sky falls off as a bell instead of a straight line, and the halo of the bolt, which was one wide solid stroke with a hard edge, is now a stack of ever wider and fainter strokes, so no rim shows where the light ends.
- **The Storm's flashes are no longer all the same double flicker:** a single stroke, a quick double, a stutter of three, the slow double there always was, and a distant sheet of light with no bolt; one is picked at random (never the same twice in a row), and now and then a second one follows within a second or two.
- **The Storm sky is no longer one flat blue when its clouds don't move** (effects off, low battery, "reduce motion"): the still picture now has a pale glow at the top and five soft clouds, which also sit under the moving ones when they are on.
- **Sound, Vibration and Animations are one island, "Sound and effects",** with one button for each (an icon and a word under it) instead of an ON and an OFF each; the button is lit in yellow while the function is on, and a tap turns it on or off. Vibration still isn't there where the browser can't vibrate. The island's title and "Animations" are translated in the five languages ("Animated effects" is gone).
- **An online guest wears a "Guest" pastille** in the player's box, where there is no level to show (a guest keeps no account), so every box under the name has one; it is the quiet kind (no fill, a thin line, a softer ink) so it doesn't weigh like a level. Against the bot and at the same table nothing changes.
- **The level badge sits inside the player's box, right under the name** (it hung on the top edge): the name goes up a little, the game info (pieces left, points) down, and the badge takes the row between them. A player without a level (a guest, a bot opponent) keeps the name at the top and the info at the bottom.
- **The Ice sky is redrawn, richer and livelier, with little white at the bottom.** Faceted mountains (a lit and a shadow side to every peak, snow caps, mist between two ranges, the middle one taller and sharper, the one in front broad and low, at a soft contrast), lower so they show under the board, ice shards and crevasses in front, a deeper sky with stars, and an aurora of tall thin rays (some hang from the top of the sky, some rise from behind the peaks: the mountains are drawn again as a layer over it, `ice-fx-range.svg`). Now and then the aurora swells and a shooting star crosses the sky (GPU movements started by a timer; nothing runs between them). The glints land on the mountains and the snow. The pictures come from a script, so they can be changed as a whole.

### Fixed
- The yellow ring of the PAUSE button (lit while the game is paused) was cut off on its left by the list that holds the three Game buttons; there is room for it now.
- Spring clouds are smooth again: halving their steps made them jerky (they move slowly, so a step every fifth of a second shows); they are back at ten a second. The storm and the ice sky keep the lower rate.

## [2.35.11] - 2026-11-23

### Fixed
- **Lighter on the CPU, the graphics memory and the battery (a check of everything that moves).** The pieces of the themes no longer run an endless animation: a timer starts a one-second movement now and then and nothing runs between (before, every themed piece on the board kept the graphics chip busy all the time). The game under the home or the options stands still (the glow of the player on turn was repainted at every frame behind them). The layers of the boards (drops, flowers, glints, insects, water) and of the skies no longer keep a graphics layer each while idle (about 150 of them). The clouds of the skies move at half the number of steps. The blur behind the combinations is off under a moving sky. The game's housekeeping timers (names, buttons, ROLL label) stop while the home is on or the app is in the background.
- **A switch for it all: Options > Animated effects.** Off, the skies stand still and the boards and pieces don't move. They also turn off by themselves while the battery is low (20% or less, not charging) where the phone tells it, and with the phone's "reduce motion".
- Moving backgrounds (the Storm sky above all): the home, the options and the sheets each carry a copy of the sky, and every copy was drawn and animated at once (about five of three big cloud layers), which on a phone took the graphics memory: the menu stuttered and texts and islands disappeared. Now only the copy on top is drawn.

## [2.35.10] - 2026-11-23

### Added
- **A ledger of what each game paid.** Until now an account's level was recomputed from counts of rows, so a game's row said won / points / abandoned but never what it paid (a 0 - 0 win at +4 looked like "points 0"). Each online game now has its points written with it, once, and never recomputed (`game_results.xp_delta`: +4 / +2 / -3 or the Ruthless margin, with `xp_detail` = reason, flat rate and what Ruthless added), how this player's game ended (`exit`: played, abandoned, **excused** = left a game whose opponent was gone or idle, **opponent_gone** = stayed and the opponent left or idled out; `exit_reason`: left / idle / disconnect) and an id shared by both players' rows (`game_ref`); the daily bonus (`xp_bonuses.game_ref`) names the game that paid it, also when it waits for the video. The app's own bot games get their `xp_delta` from a trigger in the database (the app can't write it) and it can't be changed once set. A view `xp_ledger` lists every point an account earned or lost, one line each. **The level is still counted as before** (`accountStats`): nobody's points change. To compare the two: `xp_ledger_report(uid)` (used by `ledgerReport` in `server/results.js`), `SUPABASE_SECRET_KEY=... node server/ledger-check.js <user-id>` (the account and its latest lines) or `--all` (every account where the ledger and the level disagree, from `xp_ledger_audit()`). Run `supabase/xp_ledger.sql` first (the server still records games and bonuses without the new columns until then); `supabase/xp_ledger_backfill.sql` is optional and writes the points of the games from before, marked `backfilled`. Smoke test 19.

### Fixed
- Leaving an online game whose opponent had stopped playing (gone, or letting turns run out) now says so ("you left without losing points"); before, nothing was shown after leaving, and nothing told why no points went.
- Online: a theme's piece (the umbrella, the ladybird, the penguin) is played by whoever has the theme (admin for now); the server took it for a Pro's favourite and gave a random one instead.

## [2.35.9] - 2026-11-23

### Added
- The pieces of the themes come alive: the ladybird blinks now and then (two quick blinks), the penguin flaps its flippers a little, the umbrella twirls. Each piece starts the moment it is put on the board, moves for the first time a few seconds later and then rarely (every 15 to 30 seconds or so), at a pace a little different from the next one, so they never move together. They are layers moved by the GPU (the parts are in `resources/images/pieces/fx/`); with reduced motion they stay still.
- Spring sky: the grass and flowers at the foot are no longer stretched (the strip keeps the proportions of its drawing; on a narrow screen its ends are cropped) and no longer sway all the time: they are still, and a gust of wind leans them now and then (a few seconds every half minute or so).
- Spring board: the flowers are no longer stretched (each is a drawing of its own, not part of a picture stretched over the board) and a gust of wind runs over the board now and then, from one side, making them lean, shiver and settle back (the leaves and the clover more). Nothing runs between two gusts. `board-spring-flowers.svg` is replaced by `board-spring-blooms.svg`.
- The text on the winner card follows the theme (the ink of what sits straight on the background): light on the storm sky, deep blue on the ice, as before on the others.
- Options: the Board and Themes fields have the left and right arrows like the others, and the Board field stays hidden until the account has at least one theme. The first (and last) item of a list with arrows has room, so it is not under an arrow: a centred list that overflowed was also cut at its start, out of reach of the scrolling.
- FLIP (same table, portrait): the whole background turns with the game, so for the player on the other side the sky is above and the clouds, the lightning, the drops, the petals and the glow move the right way up (the picture is drawn again on a layer of its own, which turns).
- Storm board: the drops are alive. When a piece lands on a tile, the drops on it slide down slowly (2 to 4 seconds, with a thin trail) and fade; one that meets another on its way merges into it, which swells a little. The order on the board is now: tiles, drops (and the water that slides now and then), pieces, and over them the ring of a lit tile (the ring is a layer of its own, so the drops stay visible on a lit tile and a piece is never cut by it). A new game, or a redraw of the board, puts back the drops of the empty tiles; with reduced motion they just disappear. The drops are now small elements on a layer of their own (the runs of water stay in `board-storm-streaks.svg`, which replaces `board-storm-drops.svg`).
- Chat: two new reactions, the pig ("porrc") and the peach ("checü"), only for the special roles (special, collaborator, admin): the fan shows them to those roles only and the server refuses them from anyone else.
- **Ice theme (admin only for now), a full one.** The background is a pale polar day (a low sun, three ranges of icy mountains, a field of snow), still, with on top, drawn once and moved by the GPU: an aurora (in the zone of the results and the calls, where it is seen through their tiles) that breathes and drifts, a single snowflake that falls, swaying, now and then (a snow falling all the time was too heavy to draw), and glints that twinkle now and then (a timer; nothing runs between two). The board has clean frosted tiles in a glacier-blue frame with symbols in deep blue, and the ice is on the frame (`board-ice-frame.svg`, a layer over the frame: a lip of ice along the top with icicles hanging from it, in two ranks and some with a drop, a pool of ice along the bottom, thin rims down the sides, and in each corner a mound of ice with crystals growing out of it); a glint twinkles on the tiles now and then. The dice are real cubes of ice (`ice3_sprite.webp`, ICE: translucent cubes with an irregular outline, dimpled pips). The piece is a plump penguin (`p048`: a black dome with a shine, white eye patches with big round eyes, a small orange beak, a big white belly), and the shadow of the dice is a soft cold blue, as seen through ice on a blue ground (`body.dice-ice`). Texts take a deep blue ink, the combinations' symbols an icy blue (`g1-ice.svg` to `g8-ice.svg`), and the combination the dice make lights up in a cold blue; a lit call keeps a deeper icy-blue border.
- **Push notifications (Android first, Firebase Cloud Messaging; iOS later through the same server).** A phone that is locked, or an app that was closed, is alerted when a friend tries to come into its owner's waiting private room (a friend with the link or the code, or one who accepts an invitation: it ends in the same join) and the owner's app doesn't answer "are you there?" or has been away too long. The notification says only the friend's display name ("Anna wants to play with you. Open Linotte to start the game.") in the language of the device, with nothing else in it but a `type: join`; a tap opens the app on the waiting room, which tells who tried to come in. The friend who came is told "We sent them a notification: try again in a moment". Opt-in, per account: the waiting sheet asks once ("NOTIFY ME", the system's own permission follows, Android 13+) and a new **Notifications** ON/OFF in the options changes it; nothing is asked or sent in a browser or to a guest, and signing out (or OFF) takes the device back from the server. At most one push for the same visitor a minute and ten an hour for an account; a token FCM says is dead is forgotten. Server: `server/push.js` (device tokens per account in the new `push_tokens` table, `supabase/push_tokens.sql`; FCM HTTP v1 with the service account in `FCM_SERVICE_ACCOUNT`, signed with `jose`: no new dependency), `push_register` / `push_unregister` in `server.js`, `Lobby#joinByCode` (also saves who tried when the owner was away for long). App: `public/push.js` and `@capacitor/push-notifications`; Android: permission, status-bar icon and default channel in the manifest (`android/`), `cap sync` done. **To switch it on:** `docs/PUSH.md` (Firebase project, `google-services.json`, `FCM_SERVICE_ACCOUNT` on Render, run the SQL, rebuild the app). Smoke test 18. To do: the privacy page must name the device token and Google (Firebase) as a provider, which means bumping `CONSENT_VERSION`; not done here.

### Fixed
- **Friend rooms: a waiting room no longer ties you to the sheet.** The waiting sheet has a HOME button: the room stays, the home shows a "Waiting for your friend" card (OPEN to go back, ✕ to cancel the room) and you can play a game against the bot meanwhile. When the friend joins, the game starts with a bell, a buzz and a toast saying who joined; a game against the bot you were playing is put on hold ("Continue your game").
- **A friend can't join a phone that isn't there any more.** Joining a room, the owner's app is asked "are you there?" and must answer within a moment: a phone just locked still looks connected for a while, and the game started with nobody there was forfeited. Now the one who comes in is told the owner isn't here, and the owner, back, is told who tried.
- **A theme is seen by the opponent.** In an online game a theme (background, board and dice) is imposed on the table, over any level; two themes: the points decide; the piece stays each one's own. The server takes the theme only from accounts that own it (admin for now). Before, it fell back to the free green background for both, while the dice and the board stayed each one's own.
- **The table's looks stay while the game is on.** A change of background, board or dice in the options during an online game is saved but shows from the next game (before: the screen changed, and the opponent kept seeing the old one), and a reconnection no longer puts the table back.
- Dev: the token "dev-admin" (outside production) gives the admin's access, to try the themes and the special things.
- **The info of a player is readable on a dark piece (one rule for every piece).** The box of a player takes the colour of their piece, and its texts and little icons were always black: black on the penguin's near-black box. Now a box of a dark colour (`lightnessOf` under 0.36 in `linotte.js`: the penguin, a black or a navy piece, whichever) gets light texts, inverted icons and a pale edge (`.player.dark-box`, `applyPlayerVisuals`); the pulsing border of the turn keeps the piece's own colour; a light box keeps black texts.
- **The yellow ring of a selected die was gone on the ice dice** (their blue shadow, `body.dice-ice`, took the place of it). The shadow now applies only to a die that is not selected.
- **A tenth dice look (and beyond) could not be chosen:** the option's number was read from one character of its id (`do10` gave 1). It is read whole now.

## [2.35.8] - 2026-11-23

### Added
- **Spring theme (admin only for now): a fine spring day.** A bright sky with a soft sun and hills as the still background; on top, drawn once and moved by the GPU, two layers of soft clouds that drift, two layers of grass and little flowers (daisies, buttercups, poppies, pink ones) that sway in a light breeze, and now and then a petal or a small leaf that drifts across on the breeze (a timer plays it; nothing runs between two). Its piece is a ladybird seen from above (`p047`, a theme piece like the umbrella). Its board is a lawn (a hedge-green frame, tiles of mown grass in two greens in a chequer with faint blades, symbols in deep green, daisies, buttercups, little pink flowers, clover and leaves in the margins, `board-spring-flowers.svg`), and its dice are cream with a fresh green rim and green pips (`spring_sprite.svg`, SPRING); both to be retouched. Now and then (every 7-17 seconds, sometimes two) a butterfly (orange or blue) or a bee flies across the lawn: the butterfly slowly, in wide curves, bobbing and gliding with each beat, banking a little and fluttering its wings smoothly; the bee fast (about 3 seconds across), almost straight, with a quick buzzing tremble (`board-fly-*.svg`, `flyOnce` in `linotte.js`; drawn by the GPU on its own layer, nothing runs between two of them). (`spring-meadow.svg`, `spring-fx-*.svg`, `p047_e63946ff.svg`, `themes.js`, `syncBgFx` and `petalOnce` in `linotte.js`.)

### Changed
- **The combinations and the calls under them follow the background too** (`--zone-bg`, `--zone-border`): the tiles stay semi-transparent white, a theme gives its own colour to the blue of a combination the dice make (`--result-on`: a leaf green on the spring sky, where the symbols go back to white) and a call that lights up yellow keeps a dark border of the theme (`--call-on-border`). On the bright spring sky they are light tiles with a soft green border, and the symbols are drawn in the border's soft green (`g1-ink.svg` to `g8-ink.svg`, the same drawings) instead of white on a veil, which got lost.
- **The texts follow the background.** The brown ink of the texts is now a variable (`--ink` for the panels, `--ink-bg` for what sits straight on the background: the title, "BOT turn / ROLL n"), and a background can have its own (`body.ink-*`, `syncInk` in `linotte.js`): the Storm sky gets light texts on it and a slate ink on the panels, the Spring meadow a deep green. The level road's line takes a light colour on a dark background (a dark one on a light background), instead of always a dark tint of the background.
- **CANDY dice: a simpler background.** The cloud texture in rainbow colours behind the numbers (too sugary) is replaced by a soft gradient, the same recipe for the six faces (a very light top and a pastel of the face's own colour at the bottom, as the 1 and the 2 have), with a little light in the middle. The numbers, the little drawings (hearts, butterflies, flowers, stars, gems), the colours, the rim and the sparkles are kept (the sparkles redrawn clean); the shine on the 3 and the 4 is smoothed away; then retouched by hand (the blank face grey, a few more touches). (`candy2_sprite.webp`, `candy02.webp`)
- **Storm background: more contrast, and a lighter band behind the menu icons.** The sky is deeper blue-grey from top to bottom (the far clouds a little lighter, the near ones darker) so the flashes stand out, with a lighter band only at the very top, where the menu icons and the players' boxes are. The flashes are stronger (a bigger glow, a thicker bolt with a stronger halo, more light over the sky), so the lightning stands out. A few more drops: the one that falls across the screen comes every 5-12 seconds (sometimes two or three in a row), the ones that slide down the board every 25-55 seconds, and the board has about 44 still drops instead of 30.
- **Storm background and board: much lighter on the CPU and the battery.** The background was one animated SVG picture, which the browser redraws entirely by the CPU at every frame (clouds, rain, flashes: it took a core to 100%). Now the background picture is still (the sky) and the moving parts are layers drawn once and moved by the GPU (`transform` and `opacity` only): the three cloud layers slide with CSS (they step at a lower rate, which looks the same), and the lightning (the glow, the bolt that flickers twice and the light over the whole sky, as before), a drop that falls across the screen now and then, and the drops that slide down the board are played by a timer, so nothing runs between two of them. The rain is gone. The layers exist only while the Storm background (or board) is chosen. (`storm-fx-*.svg`, `.bg-fx` and `.board-rain` in `linotte.css`, `syncBgFx`, `flashOnce`, `dropOnce` and `syncBoardRain` in `linotte.js`.)

### Added
- **Themes (admin only for now), and Storm Clouds, the first animated background.** A theme is a package of looks sold apart from the levels: a new "Themes" section after Background in the options (shown only to an account that has a theme; for now, the admin). Picking a theme puts all its looks on at once, and each look also appears as a new item in its own field (Background...), where it can be changed alone. Storm Clouds is an animated SVG in grey-blues: clouds drifting in three layers (a seamless loop), rain, and two lightning bolts with flashes that also light the whole sky (the board covers the middle, so the clouds and bolts sit in the top and bottom bands); only gradients, transforms and opacity are animated (11 KB). A new "Board" field in the options holds the look of the board: Classic, and the ones that come with a theme. The storm theme brings the Storm board: a light, wet stone (pale cool tiles in a slate frame, symbols in dark slate, a sheen across it and a few light drops and runs of water in the margins of the tiles, `board-storm-drops.svg`), drawn by CSS on `body.board-storm`. The theme brings its piece too: a colourful umbrella seen from above (`p046`, eight panels with a scalloped edge), the first of the "theme pieces" (`themePieces` in `assets.js`): never drawn at random, no profile picture, and the server does not accept it as a favorite until themes are sold. The theme brings its dice too (`storm_sprite.svg`, STORM): a light stone die (pale cool body, slate rim, a sheen) with pips in the slate of the storm board's symbols, softly shaded (not flat, not bubbles), the seventh dice look, after the others in the list. The server does not accept theme looks for the table yet (`THEME_LOOKS` in `shared/level.js`). (`shared/themes.js`, `online.js` keeps the role.)

### Changed
- **Options: "Board" comes right after "Background"**, and its previews are drawn like those of "Table style": the same thin black outline, a 3x3 grid, and the same corner radius (the picture's outline and the selection ring follow it exactly).

### Changed
- **A theme's piece is open to whoever has the theme, with no Pro needed** (the umbrella shows no "PRO" tag and can be chosen and played without Pro; the other pieces stay Pro's). A theme is bought apart from Pro.
- **Storm board: bigger drops, drawn like those of its preview in "Board"** (a shadow, a clear body with a thin dark rim, a bright glint), still light and kept off the symbols; the preview has a few, bigger too.

### Added
- **Storm board: now and then a drop slides down it.** Three drops, each on its own timing and only every minute or two (90, 140 and 200 seconds), swell, slide down a margin of the tiles leaving a thin trail, slow down while they shrink, stop, and fade away. A CSS animation inside the overlay picture (only transform and opacity, off under reduced motion). When the table is turned for the player on the other side (FLIP, same table), the water layer turns with the symbols, so the drops run down for whoever it is turned to.

### Fixed
- **A highlighted tile is on top of everything on the board** (the pieces, a skin's sheen and drops), not under a neighbour's piece.
- **The texts that sit on the background are black with some transparency, not brown:** the "BOT turn / ROLL n" line and the title on the home screen.
- **Background previews: the same corners for all.** The previews have their own rounded corners, but an unlocked one was also clipped by a wider curve while a locked one was not, so the corners differed along the row. None is clipped now, and the selection ring follows the picture's corners (also for the theme card).
- **Friends list: the names are aligned also when some have no flag.** The flag now has a slot of its own (empty when the friend has no country), so every name starts at the same place.

## [2.35.7] - 2026-11-23

### Changed
- **The points bot weighs closing a five instead of always holding it back.** It still builds on while there is a long way to go, but it closes early (and stops rolling) when it wins and (a) it has 3 pieces or fewer left and is clearly ahead (a lead of 3 or more), or (b) the opponent has 4 pieces or fewer left, enough to overturn the lead (the lead is no more than about a point per piece of theirs, plus one). A draw is never closed on early, and a lead the opponent's few pieces cannot reach is kept building. The thresholds are in `POINTS_CLOSING` (`public/shared/botAI.js`).
- **Friends: a feedback when the list is being refreshed.** Opening the sheet again showed the old list with nothing to say it was being asked again. A small spinner with "Updating..." now sits under the title while the answer comes (at least 0.7 seconds, so a quick answer is still seen).
- **The wait text when the game server is waking up is just "Getting the game ready..."** (the explanation about a minute is gone).

### Fixed
- **The speed bot kept rolling with a winning placement in hand.** With a brelan on the first roll that closed a five of its own (and won the game), the bot still rolled all three times for carré, full or yam, because the "roll for an upgrade" rule only protected placements that were at risk, not winning ones. Now, whenever the best placement in hand wins the game, it stops at once, before any chase for a block, the sec tile or an upgrade (and no taught stop model can overrule it).
- **A win against the bot in speed mode (and any game of a signed-in account) could open the points screen with a 0 and then drop the badges (+1, +9...) from above it.** The badges waited for the server's answer, which can be slow, and the screen opened after 3.5 seconds without them. The badges of a game are now queued at once from the rules (a win against the bot: +1 and the speed bonus; online: +4 / +2 / -3, or the Ruthless margin), and the server's answer is only for the level bar. A badge or the bar that still comes late joins the open screen (the stack and the total in the level box), replacing the grey placeholder 0, and the title follows.

## [2.35.6] - 2026-11-23

### Changed
- **The humanized bot slips less as the player's level rises.** An inaccuracy index (1 at level 0 or below, 0.5 at level 10, 0.3 at 20, a floor of 0.15; 0.8 for a guest, whose level the server does not see) multiplies every slip of the bot, the old ones too (a worse placement, stopping early, a throw that is no use, a forgotten call, a wrong tap), so a beginner meets a bot that errs and a strong player one that is nearly perfect. It is kept with the bot's character, so it survives a server restart.
- **New slips for the new rules**, all limited: a call that is no use (a combo whose two tiles are taken), losing the focus on a block or on the sec tile for a turn (the bot goes back to the plain rules for it), and a piece put elsewhere when it should block (rarer when the cell would give the opponent the win). Each has a ceiling (12% for a lost focus or a missed block, 20% for a useless call, which harms no one, 8% for missing a block that would lose the game), and never more than one of these bigger slips in a turn.
- **The humanized bot can change its mind about a piece more than once** (the old single change stays the usual case): after the first it changes again 25-45% of the time, a third time half as often, wandering over several tiles or going back and forth between the same two; the chance of changing its mind at all is as it was, and it does not go on when the clock is low.

### Changed
- **The wish to block grows with the opponent's line.** The bot plays for its own points first. An opponent's three in a line (one that has none of the bot's pieces) starts to be worth blocking: half a point to the points bot (a whole one when the cell also builds its own lines), a place in the speed bot's ladder after its own points. A four is a priority for both: a point and a half to the points bot's ranking (a five that wins them the game still two), and the rolls go to reaching that cell (the blocking plan now holds for any line of four, not only for the speed bot). In between, a cell that would score the opponent 2 points or more by crossing two of their lines (0.9 points, 1.2 when it builds its own lines; the points bot keeps such a cell alive even with nothing in it for itself). A point of its own beats a block of a three or of a crossing (unless it builds its own lines); a four beats a point of its own.

### Changed
- **The sec tile, tried again and again**: when sec is what blocks the opponent or what scores points at once, the bot rolls all five dice again (nothing kept, as sec asks), with every roll it has left, and stops as soon as something that scores at once can be placed (a brelan, say). The chance of a combo raw on one roll is taken as about 10%. It cannot loop: a turn has three rolls at most.
- **The bot puts blocking first.** When the opponent could take a cell that wins them the game (above all when they are ahead) or, for the speed bot, any cell that completes four of their row to five, and the dice as they are cannot place there but a combo that reaches it can still come up with the rolls left, the bot keeps rolling for that combo and does not settle for another good combination, however good (it did, whenever the chance of the blocking combo was lower than what it held). Only a placement that wins the game outright is worth more. A block it can place now is taken by the placement ranking as before. The chance of reaching the blocking combo is worked out with every die free (the bot sets its locks anew for each roll), so even with four useless dice kept it lets them go and rolls them all again, keeping at most what the blocking combo needs.

### Changed
- The bot keeps rolling for a combo (carré, full, petit, suite, yam, a brelan, also through the Appel tiles) with something already placeable only if its tile is free **and** it pays: it scores points at once, or blocks a line of the opponent's four short of five, or leaves the promise of points later (a line through the tile not blocked by the opponent; for the yam, nearly always free, a piece of its own on it, and only from a carré: from a brelan it must pay at once or block). A free tile alone is no reason, and the chance of getting the combo does not matter. A placement on the tile of the combo it keeps (the carré's) no longer counts as "too good to risk" when it decides to roll for something that is available.
- The bot follows the same call rule: it may call a Carré with four dice kept (before it never did). And holding a brelan it rolls the free dice again only for what can still be placed: a carré or a full whose tile is free (a full did not count before).

### Fixed
- A Carré can be called with four dice locked (the fifth die is the gamble), as the help page says ("at least one die must be rolled again"). It was refused. It is still refused when a Carré is already on the dice, and now says so ("There is already a Carré on the dice."); with all five locked no call is possible. The server and the engine follow the same rule (`callBlockedBy`). The bot's own choice is unchanged (it never calls a Carré with four kept).

## [2.35.5] - 2026-11-21

### Changed
- A Ruthless game abandoned (three turns left to run out) shows two badges, the 6 of leaving and the margin the opponent had, as it is made of two things; it showed the margin only. The rule everywhere: one badge for each thing the points are made of, whatever it is worth (0, negative, positive), but the day's +2 bonus, which only appears when it was earned.
- The points screen of a win against the bot always shows the badge of what the win was for: "Speed bonus" even when it is a grey 0 (too slow for a bonus), and "Winning margin" in points mode even when the margin is 1. (Every other kind of game already shows its badges: a 0 as a grey badge, a loss as a red one.)
- The sound of a badge that loses points is two sounds, the thump and one falling note (it was the thump and two notes), like the two notes of a badge that earns points.

### Changed
- The wait for a slow server says "Getting the game ready. After a quiet spell this can take up to a minute." instead of "Waking up the game server...", which sounded like nobody was there.

### Fixed
- A random search that dragged on (the server's bot comes in after 7-15 seconds) could be stuck for good: a connection that dropped, or an offer of the other way nobody answered, left the app saying "This usually takes a few seconds" with no place in the queue. The app now asks for its place again every 22 seconds while it searches, and an offer nobody answered sends the player back to the search screen (new `offer_over` event from the server).

### Fixed
- Android: a friend or invite link that started the app (it was closed) made the page reload over and over, flashing an empty background and the search window, because each reload asked for the launch link again. A link is now acted on once.

## [2.35.4] - 2026-11-21

### Fixed
- "Can't add friends right now" when the app's connection to the game server had dropped while it sat idle (the friend actions answered "offline" at once). Friend requests, codes and answers now wait for the connection (up to 25 seconds, a sleeping server wakes), and when something still fails the message says why (no connection, too many tries, not signed in).
- The web app's manifest asks to be the one that opens the site's links (`handle_links`, `launch_handler`), so an installed web app takes an invite or friend link instead of a browser tab. Only a hint: whether the phone does it is Android's choice.
- Friend and invite links made inside the Android app started with https://localhost, which opens nowhere; they now start with the public site.

### Added
- **Android: invite and friend links open the app** (`https://linotte-web.vercel.app/j/ABCD` and `/f/ABCDEF`), where the player is signed in, instead of a web page where they are not. Needs the site's `/.well-known/assetlinks.json` (new, with this build's signing certificate) and a new APK; the release signing key's fingerprint has to be added to that file when the app is signed for the store.

### Changed
- **Ruthless pays the margin alone**: a win pays the points you are ahead by (at least 1), a loss costs the points you are behind by, a draw pays 0. The flat +4 / +2 are gone from Ruthless games (Normal is as ever); leaving still costs 6 plus the margin. The points screen has one badge ("Point margin", a grey 0 for a draw), and the rules texts (the two differences lists, level help, help page, offers) say so in the five languages.
- The margin is explained where the Ruthless rule is told: "Margin: the points you are ahead or behind by. 9 to 6 is a margin of 3." under the two ways in "Ready to play?", "Play a friend", the invite and the friend sheet, and with the same example in "How levels work".
- **Before publishing: run `supabase/online_margin.sql` again** (it replaces both functions; safe to run twice). Until then the server counts the old flat +4 / +2 for Ruthless games.

### Added
- In a Ruthless game against another account, the points screen says what the opponent gained or lost ("Anna lost -3 pt", "Anna gained +6 pt"), under the badges. Not when they left, nor against a guest.

### Fixed
- LEVEL ROAD on the level-up (or level-down) screen opened the level road for a moment and then the home covered it. What follows the points screens (the home on EXIT, the rematch on REMATCH) now waits until the menu is closed.

### Changed
- The help page's "Online games" section is down to the minimum (who chooses the way, play a game to the end, nothing lost against the bot) with a link that opens "How levels work" for every point value, so the scores are told in one place only.

## [2.35.3] - 2026-11-20

### Changed
- Inviting a friend asks the way to play every time (Normal or Ruthless), then sends the invite. The invite says "in Normal / Ruthless mode" on a line of its own, then "What's the difference?" and the leaving rule, and PLAY on it is the yes: no second question when joining. "Play a friend" and the invite sheet describe the two ways exactly as "Ready to play?" does.

## [2.35.2] - 2026-11-20

### Changed
- A drawn Ruthless game shows the margin badge too, a grey 0, so every reason is always on the points screen.

## [2.35.1] - 2026-11-20

### Fixed
- A Ruthless game that ends with the reasons cancelling out (played +2, margin -2) showed one grey "0" badge. It now shows every badge, always, and the title says "No points this time" when the total is zero, "Points lost" when it is negative.

### Changed
- The two devil drawings are redrawn: the face for buttons and texts (`public/resources/images/devil-2.svg`) and the face over its VS for a Ruthless game (`public/resources/images/devil-vs-3.svg`), in purple and magenta. New file names, so that no copy kept by a phone or by the app for offline play can be shown in their place.

## [2.35.0] - 2026-11-20

### Changed
- "How levels work" is rewritten short, with the Ruthless rules in it, and every value in bold followed by pt ("**+4 pt**"; "分" in Chinese): online win, loss or draw, Ruthless, leaving, the bot, the day's first game, ads, the level steps. The bold now comes with the translated text instead of from a script that bolded every signed number.

### Added
- **Ruthless** (with a little devil, `public/resources/images/devil.svg`), a second way to play online (the first is Normal, as ever). Whoever opens the game (the random queue, or a friend's room) chooses, in the "Ready to play?" window (two buttons, the chosen one saturated blue and the other pale, the choice is kept, and the two are as wide as each other unless RUTHLESS needs more room in a language (IMPITOYABLE, IMPLACÁVEL: then NORMAL gets narrower, never two lines); "What's the difference?" says it in two short lines, and under it the rule and what leaving costs, each on a line of its own). In a Ruthless game the points the game is decided by count too (`onlinePayout` in `public/shared/level.js`): a win pays +4 and the points you were ahead by; a game played to the end and lost pays +2 minus the points you were behind by (so it can cost points: 2 - 7 = -5; a draw stays +2); leaving, a disconnection that doesn't come back or 3 idle turns cost -6 and the points the opponent was ahead by at that moment, always more than losing from the same position, so staying beats leaving. A Normal game pays +4 / +2 / -3 whatever the score. Against the bot nothing is ever lost. The queue (`server/lobby.js`): someone who asked for the same way is played at once; someone who asked for the other is offered to the one who arrived second (the one waiting keeps what they asked for): "X chose Ruthless ... Play it?" with ACCEPT or SEARCH AGAIN (no answer in 15 seconds is a no, and the same person isn't offered again for a minute). The bot that takes the other seat asks for the same as the player 85 times in 100; otherwise it is offered like a person. A friend's room is opened one way too: whoever comes in to a Ruthless room says yes first, and an invitation to one shows the devil. A rematch keeps the way. In the game, a Ruthless one replaces the VS with one drawing, the devil over its own VS (`public/resources/images/devil-vs-2.svg`), 1.15 times as wide as the VS cell (so its own VS is as wide as the old one) and it grows and shrinks with it; a Normal game, and every game that is not online, keeps the old VS; the same devil is in the button, the offer and the rules. The points screen shows the flat part and the margin as two badges (\"Victory\" or \"Game played\", and \"Point margin\"), the leave window and the missed-turns messages say the real cost of that game, and the rules (level help, help page, the choice window) say it in all six languages. The server marks each recorded game `ruthless` and sums the margin in the database (`online_margin_xp`, and the leaderboard, in `supabase/online_margin.sql`, **to be run once in Supabase's SQL editor before publishing**; until then the margin is left out and the rest of the level is unchanged); a guest's phone counts it itself. No date to set: only games marked ruthless count the margin, and there are none before this version.

## [2.34.2] - 2026-11-20

### Added
- A name reported as offensive by 3 different signed-in players within 24 hours is taken away by itself (`autoRemoveName` in `server/reports.js`): the player plays as a random animal name and is asked for a new one at the next visit (a change is limited to once a day). Only accounts count, and the same player reporting again counts once; guests don't count. The reports that counted are marked as dealt with, so a new name starts from zero. The owner is mailed (subject "NAME REMOVED automatically") with the old name and the query that puts it back. Reactions and "something else" reports still only come by mail. The player is told why: the server keeps the date (`profiles.name_removed_at`, added by `supabase/profiles_name_limit.sql`, which has to be run again: it is safe to) and the profile sheet shows "Your name was taken away because several players reported it as offensive. Please choose another one." until they choose a new name. Without the new column the name is still taken away, only without the explanation.
- Every player report (offensive name, annoying reactions, something else) is now also mailed to the project's address, through Resend like the problem reports: the reason, the time and the game, both players (what the game showed, the name stored in the profile, account or device, e-mail, country, level) and what to do about it: a link that opens Supabase's SQL editor with the query already written (press Run), the same query to paste (it takes the name away, so the player plays as a random animal name, and marks the report as dealt with), and the terminal command. A guest has no profile: the mail says so. The mail is sent in the background and a failure never touches the game (`server/reports.js`).
- `scripts/moderate.mjs`: the same from a terminal, with `SUPABASE_SECRET_KEY` set: `reports` lists the open ones, `find <name>` finds a player, `rename <user id> [new name] [--handled <report id>]` takes the name away or sets one (it has to pass the name check; the once-a-day limit doesn't apply), `handled <report id>` closes a report.

### Fixed
- In an online game, on the opponent's turn, the name that takes the place of ROLL and DONE ("Bob12 turn") sat 27 px to the left of the middle of the screen: it was centered between the two buttons' columns, which leave out the chat button's. It now spans the whole row and keeps the same room on both sides, so it is on the middle of the screen (`public/linotte.css`).
- The chat button is now exactly as tall as ROLL and DONE. It was a fixed 44 px circle (since 2.8.0) while ROLL and DONE are 3 em tall, so on phones where they are smaller it stuck out above and below them (and on larger ones it was smaller than them). Its look is unchanged: only its size follows the buttons now (the slot beside DONE is 3 em square, `placeChatFab` in `public/linotte.js` takes the size from it).

### Changed
- A name can be changed once a day. The rule is in the database (`supabase/profiles_name_limit.sql`, to be run once in Supabase's SQL editor **before** publishing this version, so a changed copy of the app can't get round it): choosing the first name is free and so is the first change after it; then the next change has to wait 24 hours. The profile sheet shuts the name field and says how many hours are left (the picture and the country can still be changed); if the database refuses, the sheet says to try tomorrow. Until the SQL is run the app works as before.
- The player-name check is much harder to get round (`public/shared/playerNames.js`, used by the app and again by the server before any name is shown). Joined words are split at capitals ("BruttoDio", "BigDick"), blasphemy is caught as a holy name plus an insult in either order, glued or not ("DioBrutto", "porcodio"), numbers added to a bad word don't hide it ("Dick69"), an ambiguous digit is tried both ways ("Ca77o"), and k/c and ph/f spellings count ("Kazzo", "Phuck"). The lists now cover English, Italian, French, Spanish, Portuguese, German and Chinese. Names may only use Latin letters (with accents) and Chinese: Cyrillic, Greek and other look-alike letters used to slip through, because the check ignored every letter it didn't know ("Cаzzo" with a Cyrillic а passed). A name that no longer passes is replaced by the random animal name wherever other players see it. The smoke test now holds the names that must be refused and a list of honest names (Claudio, Sussex, Dickens, Monique, Luca2008...) that must stay fine.

### Added
- Sign-in in the Android app: Google's (and the email link's) sign-in opens in the phone's browser in front of the app and comes back through `linotte://auth` (declared in `AndroidManifest.xml`, handled in `public/auth.js` with the `@capacitor/app` and `@capacitor/browser` plugins). Before, the app sent the player to the website (its own address, `https://localhost`, isn't in Supabase's Redirect URLs, so Supabase fell back to the Site URL) and signed in there. **`linotte://auth` must be added to Supabase's Authentication > URL Configuration > Redirect URLs.** The return link and its error case were tried in the emulator with a fake code; a real sign-in still has to be tried on a phone.
- The screen stays on during a game (not on the home, not after the game ends): the page asks for a screen wake lock while a game is on the screen, so the phone doesn't dim in the middle of a 30-second turn. It works wherever the browser or the app's WebView supports it. Tried in the Android app: the window holds the screen during a game and lets go on the home.
- The Android app is locked to portrait and has the vibration permission (the page's little buzzes need it; it is a normal permission, nothing is asked).

## [2.34.1] - 2026-11-19

### Added
- GIVE UP against the bot: in the Game tab, only when the board alone says the game can't be won any more (the player's pieces left, put on the empty cells in the best way, still can't pass the points the bot already has: `public/shared/giveUp.js`, checked over 800 simulated games with no wrong verdict). It asks first, then the game ends as a loss, with no points and no penalty. A short message ("This game is lost. You can give up from the menu.") tells the player once per game that it can be given up. Online is unchanged.
- The Android app's project (Capacitor 7, in `android/`, config in `capacitor.config.json`): the web app wrapped as it is (`webDir` is `public`), the launcher icon and the splash screen made from the app's own artwork. The app id `com.linotte.game` is a placeholder, to be changed before the first upload to Google Play (it can't be after). `npm run android:sync` copies the web files into the project; `npm run android:open` opens it in Android Studio. Built (debug APK, with Java 21: Gradle 8 doesn't run on the Java 25 that comes with Android Studio) and tried in the emulator: the consent screen, the home, a random-opponent game against the hosted server all work.

### Changed
- The app icon on Android (the "maskable" one, which the phone crops to the middle two thirds): the black frame was cut off and only the bird showed. The frame is now inside the visible part, on an opaque white background (it had transparent corners), at the same size as the Android app's icon. The other icons are unchanged.
- The black messages (toasts) stay half as long again, can be swiped away to the left, right or down, are as wide as their text instead of being squeezed into half the screen, and may have a line break (the one that says a game can be given up has two lines). They also fade and slide in again in portrait, as `online.css` had meant (the turn's `rotate` transition had replaced it).
- The turn clock, in the last 5 seconds of the player's own turn (not during the opponent's): the digits turn red and it beats once a second, swelling with a red glow a little more each time, with a tiny dry click (the same each second) and a soft heartbeat on the phone (lub-dub: two short taps, 28 ms, a pause of 100 ms, 22 ms; a phone's motor can't be softer than short).
- ROLL shakes like DONE does: at the start of the player's turn, when nothing has been rolled and nothing was touched for 10 seconds (DONE does it after 5 seconds once a piece is placed), until anything is touched.
- The window shown when leaving an online game said "you lose 2 level points"; leaving costs 3 (as the rules and the missed-turns message already said). Fixed in the five languages.
- A phone coming back from the background (or the network coming back) now asks the server a quick question and reconnects when it isn't answered within 3 seconds, instead of only when the page knows the socket dropped: in the store apps the system closes the socket and the page may still believe it is connected. The fairy playground page loads the bundled fonts instead of Google Fonts.

## [2.34.0] - 2026-11-19

### Changed
- A newcomer's first two finished games have no video at all (the points come at once, the screen after the game goes straight on): counted on the device (the first two games it ever finishes, any mode that ends in a result). For an online game of an account the app tells the server there is no video (`claim_points` with `adFree`, logged as `ad_free` instead of `watched`), because the server holds an online game's points until the video is watched.
- The video that ends a game that pays no points (a loss against the bot, a game at the same table) now waits for at least two minutes since the last full-screen video, and is dropped if it would come sooner. Games last longer than that, so it only matters for very short ones. The video of a game that pays points still always plays, and leaving a game midway to change mode shows none (as before: a game owes its video only when it ends).
- Speed mode against the bot pays much more for a fast win: 12 points for a win in 5 turns (the least a five in a row takes), one less for every extra turn, down to the win's own 1 point from 16 turns on (it used to be 1 + up to 4 for 14 turns or fewer, so more than half of the wins paid just 1). In games between equal players this makes speed pay about 1.75 points a game, as much as points mode (about 1.7) and still under online (about 3). The rules text (How to play and How levels work) says it in the five languages; the database already took bonuses up to 40.

### Added
- The end of the How to play page (version, credits, piece designs, legal, problems) is now set apart from the instructions: a short thick line, more room, and an island of its own titled "About Linotte".
- Report a problem and contact the developer, one form inside the app: two plain links at the end of How to play (Contact the developer under Piece designs, and Report a problem in a section of its own after Legal) open a sheet with a box to write in and a button to add a screenshot (made smaller before it goes). "Report a problem" and "Contact the developer" are the same form with another title and words; the mail says which in its subject ([Linotte problem] or [Linotte contact]), and someone who isn't signed in can leave an e-mail to be answered at (only for a message to the developer). What the player doesn't have to see goes with it: who they are (account, name, e-mail to reply to, role, level, country, language), their device and the app's version, the connection, the game open on the screen (mode, turn, points, pieces left and the whole position) and, for an online game, the server's own view of the room, plus the last errors the page logged. The server keeps it in the new `feedback` table (`supabase/feedback.sql`, to be run in the SQL Editor) and mails it to linotte.cloud@gmail.com through Resend when `RESEND_API_KEY` is set on Render (with the details as an attached file and the screenshot). A few an hour per person. Without the key it is only kept (and logged on a local run).

### Added
- Accessibility pass. The game's buttons are mostly `<div class="button">`, which a finger can press but a screen reader can't see and a keyboard can't reach: a new `public/a11y.js` gives the 100 or so of them a role, a place in the tab order and Enter and Space, names to the ones that only have a picture (the options and the tabs, the < > arrows, the dice and backgrounds, the reactions), on/off and not-usable states from the classes the app already toggles, and empty text for decorative pictures. A visible ring shows what the keyboard is on. The grey "Report this player" link is darker, for contrast. Checked in the browser: no clickable thing without a role or a place in the tab order left, and Enter and Space press a focused button.
- The keep-awake job on GitHub is now also the alarm: it fails (and GitHub emails you) when the server doesn't answer, or says anything but ok, or its account side (/api/me, which reads the database) doesn't answer.

### Added
- The player's picture on the player's card: the gallery picture they chose, or the generic buddy when they chose none, in a round frame above the name. On the cards opened from the ranking and the friends it is grey and shimmering until the data arrives, like the rest; in a game the opponent's picture comes with the game (the server now puts it in the game's state; only a picture of the game's gallery can be there). A player who has chosen no picture gets one of the first eight pieces, always the same for the same account (the server and the app work it out the same way); in the profile it shows as the picture it is. The photo of a Google or Apple account is gone: it is no longer kept or shown anywhere, not even in your own profile button, so the game's own pictures are the only ones.

### Added
- Report an opponent: a small quiet link, "Report this player", under the opponent's card in an online game (not a button), asks what went wrong (an offensive name, annoying reactions, something else: the name is the only free text, and the server plays the rules, so there is no cheating to report) and keeps it for you to read in the new `reports` table (`supabase/reports.sql`, to be run in the SQL Editor; the query to read them is in the file). One report per player per game and six an hour; the server's own players that pass for people are answered like a person and nothing is kept for them.

### Fixed
- A private room whose owner has closed the app can no longer be joined after a minute and a half: whoever uses the link is told the owner isn't there and to ask for a new one, instead of a game starting with nobody on the other side (which cost the owner 3 points when they never came back). And the same account can take its room (or its game) back from another device, such as the phone after the browser, as long as the first device is gone; a device still connected is never taken over.

## [2.33.1] - 2026-11-18

### Changed
- A player's card opened from the ranking or the friends is there at once: the name and the country are shown straight away, and where the level badge, the points and the record will go there are grey placeholders with a light passing over them, replaced by the data when the server has answered. Before, those parts only appeared (and moved the card) once the data was in.

## [2.33.0] - 2026-11-18

### Added
- Every player you see has a card. A tap on a row of the ranking (this week, all time and the friends tab) or on a friend or request in the Friends sheet opens the same card as a tap on a player's box in a game: name, country, level badge (with the star if they are Pro), points and the online record (played, won, win rate). In the ranking the card offers ADD FRIEND; from the Friends sheet it offers FRIEND OPTIONS (remove, block). OK goes back to where you were. The server gives out only what a game already shows an opponent, by account id (`/api/player/:id`, remembered a minute), and the ranking now carries the ids.

## [2.32.2] - 2026-11-18

### Changed
- The profile button on the home: the country's flag now stands before the name (first row), and the second row is only the level and the points.

### Changed
- The star is Pro, and the word "Pro" goes with it. The collaborators and the admin are Pro (they have the star); a tester or a special account has Pro's things (no ads, rooms, pieces, looks) but is not Pro: no star and no word "Pro" under the badge, and the GET PRO button stays, since buying it is what makes them Pro (with the star). There is no word "Pro" under the badge any more, on anyone's card: the star says it. Under it: Guest or Free, or nothing for Pro and for the gifted accounts, followed by the points.

## [2.32.1] - 2026-11-18

### Fixed
- 2.32.0 broke the app for anyone already signed in: the points beside the level were written by a helper that was declared after the code that runs first when the page opens with a saved session, so the page stopped there ("Cannot access 'pointsText' before initialization") and neither the profile nor the buttons after it worked. Sign-in itself was fine (the sign-in service logged every login). The helper is now declared where it is available from the start.

## [2.32.0] - 2026-11-18

### Changed
- Your points are shown wherever your level is: on the home, in the profile button next to the level badge and the flag ("83 pt"); on your account sheet and your own player card, after Pro/Free ("Pro · 83 pt"); and in the Stats, the total comes first and then the way through the level ("83 pt · 33 / 50"). Before, only the progress inside the level was shown, so the total was nowhere. Below zero it shows a minus. Guests keep "Tap to sign in" in the profile button.

### Added
- Roles above a player, none of them for sale (docs/ROLES.md): from the bottom guest, member (signed in), pro (bought, with the star), tester (given Pro: no ads and everything Pro has, but no star, so opponents don't see it), special (the close circle), collaborator and admin. The last four are given by hand in the new `account_roles` table (`supabase/roles.sql`, to be run in the SQL Editor); whoever was in `pro_grants` becomes a tester, so their Pro stays, without the star. The server tells the app the role's parts apart: Pro's things (`pro`) and the star (`star`), and the star is what the badge and the opponents show. No exclusive things for special, collaborators or the admin yet: the places to hang them are in place.

## [2.31.3] - 2026-11-18

### Changed
- A new friend no longer goes unnoticed: when someone accepts your request or uses your friend code, a red "NEW" tag, the shape of the gold "+2" on ONLINE, appears on the FRIEND button and stays, and in the Friends sheet the new friend carries a NEW tag, until you have seen the list (it stays for requests waiting for your answer). A friend you accept yourself from the list is not flagged as new. The message "X is now your friend" lasts 5 seconds instead of 3.5, but it only reaches an app that is open, so the badge and the tag are what you can count on.

## [2.31.2] - 2026-11-18

### Fixed
- A friend code shared as a link (`/f/CODE`) gave "This page doesn't exist" on the Vercel site: only the room links (`/j/CODE`) were redirected there, the friend links existed only on the game server. Now both redirect, so the link opens the app asking "Add …?".

## [2.31.1] - 2026-11-18

### Changed
- The < > buttons of the carousels in the options (pieces, dice, backgrounds) now look like the other round buttons: the same 3 px border at 50% black, translucent white and a dark chevron, instead of the flat grey disc. A little larger too (36 px, with a wider area to tap).

## [2.31.0] - 2026-11-18

### Changed
- Two new dice, CANDY and SPACE, to unlock: CANDY at level 10 and SPACE at level 15, in the places CHINESE and PERSIAN had, which are now free for everyone (like FLAT). Anyone who had already unlocked those keeps them, and so do the saved choices. The new dice have the classic's soft shadow, and the art is kept small: 220 px a face like the others, as WebP (58 and 48 KB each instead of 750; the originals are in `art/dice-sources/`).
- Every die now has its own corner radius, measured on its drawing: the shadow and the yellow selection ring, on the board, in the options tiles and in the how-to videos, follow the die's corners instead of one shared curve (they were 20% for all, the drawings go from 10% to 19.5%).
- A limit on reactions (emoji): two in a row are allowed (the second can correct the first), then a wait: at most two in any 12 seconds per player, the bell included. The server decides, so it holds for everyone, and the computer opponent that plays like a person goes through the same rule. In the app, the reactions in the fan dim and a message says to wait a few seconds, instead of sending.
- The computer opponent that plays like a person (random online games with few players) is slower and less ready to react: the pauses before the first roll, after seeing the dice and before placing grew by about 40% (a turn takes about 19 s at the median instead of 15, and never more than the clock allows), the reply to a reaction you send takes 3.5 to 9 s (it was 1.5 to 6), a reaction after a move 2.4 to 6 s (it was 1.2 to 4), after the end of the game 2.5 to 6.5 s, and two reactions are at least 6 s apart (it was 4).
- The first screen ("Before you play") now has the six languages at the top, to pick another one than the phone's: it is translated as a whole, and the choice is kept. It used to follow the phone's language only, so a phone set to English could only read it in English.

### Added
- Friends you choose. The FRIEND button on the home opens the new Friends sheet: requests waiting for your answer (a red dot on the button tells), your friends with what each is doing (online, busy in a game against the bot or at the same table, in an online game, offline) and PLAY to invite those who can be asked, ADD FRIEND and PRIVATE ROOM (the old room code, as before). Tap a name to remove or block. ADD FRIEND shows your own 6-character code with a link to share (`/f/CODE`) and takes a friend's: it asks "Add Anna?" before making you friends. After an online game, ADD FRIEND on the opponent's card sends them a request. A friend who invites you while you play against the bot or at the same table reaches you as a quiet banner (accepting puts that game on hold, the home offers it back), never a window over an online game; the invitation lasts a minute. Everyone signed in is now online for friends (it was Pro only) and the list is free: only opening the room to invite stays Pro. Playing in a private room no longer makes friends by itself; the ones you already had stay. The data is in `supabase/friendships.sql`, to be run in the SQL Editor (it also fixes the friends' weekly points, which still counted the old online rates). Design in `docs/FRIENDS.md`.

## [2.30.0] - 2026-11-17

### Changed
- Online games pay twice as much, to be worth at least as much as the bot (a game between equals: 3 points online, 1.7 against the bot in points mode): +4 a win (was +2), +2 a game lost or drawn and played to the end (was +1), and −3 for abandoning (was −2). The level thresholds are unchanged, and so is everyone's history: games played before 2026-11-17 04:33 UTC keep what they paid (the server counts them by date, a guest's phone keeps its old counters apart), and only the games since pay the new amounts. The rules text, the abandon warnings and the ranking (`supabase/leaderboard_everyone.sql`, to be run again in the SQL Editor) say the new numbers. The bot's points and the bonuses don't change.
- CONTINUE (and LEVEL ROAD) on the points, level-up and level-down screens are the same buttons as everywhere else in the app: the same border, corner, height and colours (green, and blue for LEVEL ROAD), the same press, and no golden outline.
- The winner card's second button says EXIT, not NEW GAME: it goes back to the home, it doesn't start a game (ESCI, SORTIR, SALIR, SAIR, 退出).
- All the app's own buttons now share one look (the border, corner and colours of the sheets' buttons): the ones that had their own, thinner borders and rounder corners, the small PLAY in the friends list, GET PRO in the ranking, USE on the level screen, the ad button and LEVEL ROAD in the account (now blue, as on the level screens), and the "Close the video?" dialog's two buttons (green and the sheets' brown). The round icon buttons, the option chips, the ranking tabs and the ads' own buttons keep their style.
- The ▶ circle on the "Watch an ad" button (in the stats) was squeezed into an oval when its text was long enough to wrap, as in Italian; it now keeps its round shape at any width.
- The buttons of the in-game options (Game: pause, FLIP, RESTART) now size to their word: RICOMINCIA came out of its 80 px pill. They keep 80 px as the least, as the sound and vibration ones, and grow when the word needs it.
- Vs Bot: the sheet now says "Choose a game mode." (it said how the bot plays, but it is the way you play), POINTS and SPEED no longer light up yellow once picked (the glow made no sense on a choice that starts a game), and a folded "What's the difference?" under them tells the two modes apart: points, a longer game for the most points, a win paying the points you finish ahead by (win 12 to 9 and you earn 3); speed, a race to five in a row that ends the game at once, a win in 14 turns or fewer paying up to +4 bonus points.
- The green DONE at the end of a game now skips what comes before the winner card (the trail of lines, the points flying to the counters, the shake) and opens the card at once, with the scores already in place.
- Every finished game now ends with the points screen, even when it earned nothing: a lost game against the bot, a tie, or a points video closed early. It shows a quiet grey "0" badge ("Game lost", "Draw", "Video closed"), the title "No points this time" and the level bar where it stays. Before, such games went straight on without one. (Not for "Same table", which has no points at all.)
- ROLL and DONE in online games now use all the width the chat button leaves. They were squeezed by an empty column kept on the left only to center them, so ROLL broke onto two lines in Italian; the buttons are about 20% wider on a phone, and the "Opponent's turn" label centres over the same room.

## [2.29.6] - 2026-11-16

### Fixed
- The dice were gone from the how-to videos (on a portrait phone; landscape was fine). Since 2.27.1 the game's dice are sized off `--board-w`, which only the game's own column defines: the videos reuse the dice's classes without that column, so each die came out 0 by 0. The videos now give their dice a size of their own, 17% of their board's width, as in the game.

### Fixed
- The ranking started with an empty column: the place was right-aligned in a column wider than its number, leaving about 26 px of blank before the first digit; and the flag was part of the name, so a player without a country started further left than the others. Now the place is on the left, the flag has its own column (empty without a country) and every name starts at the same place.
- The ranking's notes said "Online points and bonuses", from when only online games counted. They now say what the lists show: the points earned since Monday, and everyone's points (their level) since the beginning.

## [2.29.5] - 2026-11-16

### Changed
- A new account has to choose a nickname before going on. The first sign-in (and any account with no nickname) opens the profile sheet by itself, titled "Choose your nickname", with no CANCEL and no way out with the phone's back gesture until a valid one (3 to 12 characters, nothing offensive) is saved; the picture and the country stay optional, and "Delete account" is still there for who would rather not. The game no longer shows the Google (or email) name anywhere: the home button, the account sheet and the games use the nickname, and "Player" until it's chosen. This replaces the 2.29.4 rule of taking Google's first name, which published real names without asking.

### Fixed
- The account sheet kept the old name after the name was changed in "Edit profile": it was filled in when opened, and saving went back to it without filling it in again.

### Added
- The server writes down what becomes of every points video, to find out why some players' points never arrive (two players had all of their 13 online games without points): when it is shown, and then `watched` (after how long), `closed`, `claim_failed` (the database refused the claim), `nothing_waiting` (a claim or a close with nothing waiting: late, or the server restarted) or `no_answer` (the next game's video came with this one never answered). It goes to the server's log at once (Render's) and to a `video_events` table when it exists: run `supabase/video_events.sql` in Supabase. Without the table nothing breaks, the server just says so in its log (at most every 10 minutes).

## [2.29.4] - 2026-11-16

### Fixed
- The ranking lists every registered player, by their level points. It listed only accounts with a positive total from online games, so a player who had signed in but not played online (or not this week), or had played the bot, wasn't there, while the weekly list showed a random-animal name nobody knew. Now every account is listed (with 0 points, at the bottom, tied), and the points are the account's level points counted as the game server counts them: online games, wins against the bot with their bonus, and the daily and ad bonuses. Run `supabase/leaderboard_everyone.sql` in Supabase (SQL editor); the server needs no change.
- A player who signs in with Google now gets the Google name's first word as the profile's name at the first sign-in (3 to 12 characters, nothing offensive, else the whole name if it fits), so they are in the ranking and in games by a name people know and not by a random animal (they can change it in the profile). Email accounts have no name to take: the player picks one. Accounts already made without a name need the one-off SQL given with this release.

## [2.29.3] - 2026-11-16

### Changed
- The points badges on the points screen are flat, as the rest of the app: two bands of colour (light on top, gold below) instead of a gradient, a small flat drop and two flat rings stepping out instead of the blurred glow, and the shine that sweeps over the badge is a flat light band instead of a gradient.

### Fixed
- The dice sound was too loud: it now plays at 35% of its volume (about 9 dB less), for the player's rolls, the bot's and an online opponent's. It goes through the audio context instead of an `<audio>` element, because the volume of that one is ignored on iOS (it would have played at full there whatever was set); the sound is fetched at the first touch, and until it's loaded the element is used, with the volume set.

### Added
- Points lost now have their own badge, a red one (same flat pill): it falls fast, hits with a thud, shakes itself still, with a heavy buzz and a sound that small speakers can play (a thump with its octave, a dull click, then two falling notes: the low note of a level lost was too deep for a phone to make), and no confetti. The points screen opens for it too (before, it opened only for points earned), titled "Points lost", with the level bar going down. It shows for an abandoned game by turns let run out (−2, "Game abandoned") and, in the stack at the top, for leaving an online game before its end, ahead of the level screen when a level goes with it. The two new texts are in all six languages.

## [2.29.2] - 2026-11-15

### Fixed
- A tap on a tile that takes a piece needed to be firmer than one on ROLL. The piece was placed on the `click` a phone makes up after the touch, and a phone drops that click when the finger moves a little or lifts very fast; ROLL and the other buttons only seemed better because they sink at once. The tap is now taken from the finger's own down and up (it can wander up to 14 px and still be a tap, as before a slide off the tile cancels it), and a tap that arrives while the piece before it is still landing or leaving (half a second) is no longer thrown away: it waits for it and lands. A quick double tap on the same tile still doesn't put the piece down and take it off again. `click` stays for a keyboard or a mouse.

### Changed
- The points bot plays for its own points, not to get in the way: it no longer blocks the opponent's lines to stop them, it only stops a five that would win them the game on the spot (as much as two points of its own) or takes away 2 or more points at once (0.4 of each, so one point of its own always counts more); one point denied, a four that would not win them the game and "block pressure" don't matter any more, nor does a call to block. It uses all its pieces: it puts one down even where nothing scores (before, it passed on such a turn), and it no longer closes the game early: it holds a winning five back until its last piece (before, from 4 pieces left or with a lead of 4), or until five turns running without a piece down. From 1000-game simulations against the speed bot: its choice differs from the pure-points one in about 5% of its decisions (7% before), games it closes itself 4% (17% before), it scores more (3.7 points a game against 3.5) and wins a little less (36% against 40%).

## [2.29.1] - 2026-11-15

### Fixed
- The top row of the game (menu button, players, VS, countdown) is back as it looked before 2.27.1: the menu button and the countdown each in a side column of the same width (12% of the row), so the VS is in the middle of the row and the countdown is the narrow one it was (18.8 px digits on a 355 px phone, not 28); the players' boxes are a tenth of the screen's height again. Measured against the old rules on the same game, every box matches to the tenth of a pixel. Kept from 2.27.1: the row as wide as the board, the 32 px menu button in landscape, and, on short portrait screens only (under 700 px), a little room above the level badge.
- The vertical spaces of the game are as they were before 2.27.1: the room left over in the column is shared in equal parts below each row again (2.27.1 had given some rows fixed gaps, so the gaps between info, board, calls, dice and buttons came out at random: 38 and 40 px around the board, 8 px between the calls and the dice). The dice tray is taller than the die again (37% of it), but only while the screen has room: it goes down to nothing on short screens, so everything still fits above the banner. Checked on portrait 320×568, 360×640, 375×667, 360×780, 390×844, 430×932, 768×1024 and landscape 568×320, 667×375, 740×360, 844×390, 932×430, 1024×768, 1366×1024.
- ROLL and DONE are centered again. In online games they sat to the left of the chat button's column (about 27 px off center): there is now an empty column of the same width on the left too, so the two buttons are centered on the screen (a little narrower while the chat button is there). They are also centered in height between the dice and the banner, in portrait and in landscape: the room above and below them is measured and the row is only nudged by half the difference (`centerButtons`), without touching the layout, so the options button, player boxes, VS and clock stay where they were.

## [2.29.0] - 2026-11-15

### Added
- The POINTS mode against the bot is on (it wore the SOON tag). The bot plays for points: it no longer closes the game with a five the moment it is winning; it holds the five back while there are more than 4 pieces left and its lead is under 4 (and never two turns running without a piece down, so a game can't stall), and plays on to add points. Against the speed bot it is as strong (win 42% against 44% when it always closes, 1000 games) but only 48% of its games end on a five against 50%, and when two points bots meet 41% against 48%, with games a turn and a half longer. A win in points mode pays the pure winning margin (the difference in points, at least 1), a loss or a draw nothing; its badge on the points screen is "Winning margin". To keep the two modes balanced the speed bonus goes up: 9 to 11 turns +3, 12 to 14 +2, 8 or fewer +4 (15 or more still nothing), so a player as good as the bot makes about 1.15 a game in speed mode and about 1.65 in points mode, which has the risk of the margin and a loss pays nothing. The app saves each game's mode and turns to set both from real games. For accounts the bonus is now summed by the database (`bot_bonus_xp`): run `supabase/game_results_points.sql` in Supabase BEFORE deploying.

## [2.28.0] - 2026-11-15

### Added
- A speed bonus for wins against the bot in speed mode: the faster you win, the more it pays on top of the win's 1 point, counted in your own turns: up to 8 turns +3, 9 to 11 +2, 12 to 14 +1, 15 or more nothing (the bot's own games last about 15 turns a side; measured on 600 bot-vs-bot games). It comes as its own "Speed bonus" badge on the points screen, in every language, and "How levels work" says so. Not paid if the video was closed. The app saves each game's turns (`game_results.turns`) so the steps can be set again from real games; the bonus is saved with the game (`game_results.bonus_xp`) and counted in the level by the server: run `supabase/game_results_bonus.sql` in Supabase BEFORE deploying.

### Changed
- A win against the bot is worth 1 level point (it was 1 point for every 5 wins, so a win never seemed to move anything). The points screen now shows "+1 Victory" after each win, the level road and "How levels work" say so in every language, and an account's or guest's bot wins already played count one point each (so some levels may rise on their own).

### Fixed
- A bad connection in an online game no longer leaves the dice tumbling and the clock running until it comes back. With no connection, ROLL says so and does nothing (before, the dice tumbled for a roll that had never left). If the server's dice don't come back within 3.5 seconds the dice stop tumbling and show what they showed, and after 9 seconds the connection is made again, which redraws the game from the server's (a roll that never arrived is simply not counted). While the connection is down the countdown stops, with the pause symbol over it, and goes on when it is back; the server holds the clock of the player on turn who disconnects too (at most 20 seconds a time, so a game can't be stalled), and tells the opponent, whose countdown stops and resumes the same way. Games against the bot and on the same phone roll their dice on the phone, so they were never affected.

## [2.27.1] - 2026-11-15

### Fixed
- On a short screen (a phone with the browser's bars, like 375x624) the in-game banner covered ROLL and DONE and the players' boxes were squashed. The player row, the strip, the dice and their gaps are now sized off the game's height (the screen minus the banner's place), not the whole screen's; the board, the players' row, the strip, the dice and ROLL/DONE all have the same width (the board's), the dice are a little lower, and the player row has room for its boxes and for the level badge above them, which no longer touches the screen's edge. Everything ends above the banner with about 11 px to spare on every portrait size I tried (375x553 to 390x844); the menu button sits flush with the board's left edge and the countdown flush with its right edge (the countdown stuck out of the row by 14 px on a narrow board: the sides were 12% each, too narrow for it); the dice are centered between the strip's little bars and ROLL/DONE (the same 7 px above and below: the dice tray was shorter than the dice and they ran into ROLL, and the strip's empty bottom counted as space above them), the row of dice staying a little narrower than the board on purpose; in landscape the menu button is smaller (32 px, not the 44 px of a touch target, which made it as tall as a player's box) and it is centered in height on the players' boxes, as the countdown is; the Pro layout (no banner) is as before.

## [2.27.0] - 2026-11-14

### Changed
- What a game was worth now has a screen of its own, after the winner card. The card shows only its result and its confetti. Tapping REMATCH or NEW GAME (or leaving the game any other way) opens the points screen: the badges one under the other (the game's own points, the day's first-game bonus), each with its chime and cascade, and under them the level bar filling (it used to sit on the winner card). If the points bring a new level, its screen with the rewards comes right after, and only then the rematch, the new game or the home. In order: the winner card, the points screen, the level screen. Nothing is shown when the game earned nothing.

### Fixed
- The 🤣 reaction is drawn as big as the other faces (its drawing has the tears outside the face, so the face came out about 10% smaller), in the fan and when tossed.
- The chat fan on a screen on its side (landscape): the twelve reactions go in columns, each label right by its own icon, instead of the arc whose labels fell on the neighbouring icons (and half of it ran off the top of the screen).
- On the opponent's turn the label that replaces ROLL and DONE ("{name} turn") is centered on the screen (in online games it was centered on two columns, off to the left of the chat button) and shows which roll they are on, as the count they have left, like ROLL does.
- The players' names in the info boxes take the biggest size that fits (down to half), instead of two fixed sizes: a short name stays big, a wide or longer one shrinks to stay whole; before, a name of up to 5 letters could stay at the big size and end in "...".

### Changed
- The online bot talks a bit less (at most 6 reactions a game, at least 4 seconds apart) and rings the bell only for a player who has already let a turn run out, never for one who is taking their turns. The "roll" nudge stays, a little rarer. It doesn't start a reaction of its own before the other player has put a piece on the board (only the hello at the start), nor after a turn in which they placed nothing.

## [2.26.0] - 2026-11-14

### Changed
- The online bot plays and talks more like a person (server only; `server/humanBot.js`, `botChat.js`, `botSense.js`, `humanize.js`).
  - Pace: it moves quickly when the dice are close to making a combination and slowly when they are far from one; with two placements about as good as each other it takes its time, and it places quickly right after making a combination. Locking the dice and then rolling is one quick movement.
  - Dice and call: the dice are tapped left to right, right to left or in any order, and the call is made before, between or after the taps.
  - It notices the board: a line it closes, a line closed on it, a point the opponent could have blocked and didn't, a big score (2 or more points, or a Yam), its own mistakes.
  - Chat, by situation: hey at the start (and now and then by mistake); ok when it scores or isn't blocked; heart and hahah when it closes a line; grrr, nooo, mhhh or wow when blocked, when a useful cell is taken or after a slip; wow for a big score; thanks as a thank-you (a point left standing) or as a sorry (after a slip); roll and then the bell when the opponent keeps it waiting too long; wait when it steps away for a moment.
  - It sometimes taps the wrong reaction and corrects it a moment later, answers to the point, is quieter at first and livelier when it is talked to (it cools off with time). Up to 9 reactions a game, never back to back.

### Changed
- Vibration has its own switch in Options (ON / OFF, on by default), apart from the sound: with the sound off the phone used to stay silent and still. The section is hidden where the browser can't vibrate (iOS).

## [2.25.0] - 2026-11-14

### Changed
- VS BOT: the POINTS bot is not ready, so its button wears the SOON tag and only says so (the bot starts as SPEED).
- ONLINE: before looking for an opponent a sheet says that a game started has to be played to the end, or you lose 2 points, with PLAY and BACK.
- Rematch is always with the same player (and the same bot), and the one who is asked now gets a sheet to ACCEPT or DECLINE (declining tells the other player). The server's bot answers through the humanizer: its persona decides (usually yes, more eager after a loss and when chatty, sometimes no), after a human-like pause.

## [2.24.0] - 2026-11-14

### Changed
- The DONE button nudges you: when the next thing to do is DONE (a piece is placed, or the third roll is done) and nothing has been touched for 5 seconds, it shakes a little in a loop, with a small buzz each time, until you touch anything (not while a menu, the home or the winner card covers it).
- The how-to videos use dice values that can't be mistaken for a count: the Brelan is made of 4s (not 3s), the Full of three 5s and a pair of 6s (not 2s), the Appel of 6s (not 3s). The captions are translated in every language.

## [2.23.3] - 2026-11-14

### Fixed
- Ranking and Stats are the same kind of island as Options, How to play and the Level road: same border (thin, black at low opacity), same corners (.9em), same background and padding. They had the thicker border and rounder corners of the dialogs' sheet.

## [2.23.2] - 2026-11-14

### Fixed
- The app opens on one clean page. Until the app has run and filled the home in, the page stays hidden (it already was for the languages other than English): before, the first paint showed the SOON tags on ONLINE, FRIEND and the profile, no level badge and no banner, and a moment later all of that changed. The home's level badge is right at once, also after a game (the badge of an account is asked of the server as soon as the game's points count, not when the celebration ends).
- The menu's islands: the first island of every page starts at the same height (the Level road's started 10 px lower and narrower), and the space between two islands is the same everywhere (11 px): the title island of Options and the Level road had a different space to the next one.
- The sign-in sentence is shorter and clearer: "Keep everything you've earned, even on a new phone." (the NOT NOW button already says you can play as a guest).

## [2.23.1] - 2026-11-14

### Changed
- A game's points now come after a video. Right after the board's shake at the end of a game that can earn points (an online game played to the end, or a win against the bot), a video starts by itself, before the winner card (none for Pro: the points come at once). It closes only with its ✕, which asks first ("You won't get the points"). Watched to the end, the card then shows its own confetti and, about 3 seconds later (so the two don't pile up), the stack of points badges and the level bar; closed early, the game is still in the record but earns nothing, for guests and accounts alike. For an account it is enforced by the server: a new column `earns_xp` on `game_results` (run `supabase/game_results_xp.sql` in Supabase BEFORE deploying), written false for a non-Pro player's online game and set true when the app says the video was watched (`claim_points`; the day's first-game bonus comes with it); abandoned games always count (they cost points), and an app that doesn't announce `claims` gets its points at once. The weekly leaderboard counts only games that earn. The video at the next step out is gone for those games.
- Losing a level now buzzes the phone for much longer and more tragically: a heavy blow, then a heart giving out (beats shorter and further apart), only when the sound is on.
- The phone buzzes during a game too (when the sound is on, Android only): a light tick for every hop of the piece along a line, fine ticks that quicken while the trail flies to the points counter, a firm one (two for 8 points or more) the exact moment the number changes, a build-up with the board's shake at the end of the game, a heavy one as the winner popup lands, and ticks while the points advance on the winner card (one heavy one when points are lost). The ticks are firm enough to be felt (a pulse under about 30 ms hardly is), and placing a piece gives a thud.
- In the account sheet (tap your name on the home), tapping the level badge takes you to Your stats.

## [2.23.0] - 2026-11-14

### Changed
- The points celebration is bolder and now a stack: every source of points gets its own gold badge, one below the other as they come, each with its own chime (a tone higher each time, now as loud as the fanfare) and cascade. The badge is bigger, with a spreading ring and a shine (no star: the star means Pro), and the confetti cascade is much fuller: a fountain from under each badge, a cannon at each side and a rain from the top of the screen, all gold and behind the badges. The game's own points ("+2 Victory", "+1 Game played", for a bot win too) now have a badge, before the day's first-game bonus ("+2 Daily bonus") or an ad's point ("+1 Ad reward"). The stack leaves together a moment after the last badge, and a level reached waits for it to be gone. The phone gives a short buzz with each badge's chime and a longer one with the level-up fanfare (when the sound is on; Android only, iOS browsers have no vibration). Developers can replay it by opening the app with `?pointsdemo=1` and tapping.

## [2.22.0] - 2026-11-14

### Added
- The bot lab, a developer tool (`public/botlab.html`, `server/botlab.js`, `public/botlab-client.js`): a page for the computer that shows, live, every turn of the "speed" bot played on a phone, with the list of turns on the left and the board on the right (click a turn to see the board as it was). For each turn: V validates it, ? explains why the bot chose that cell (which rule decided, every legal cell with its signals and rank), and "place the piece" lets you click the cell where it should have gone (the board wears the game's own tile pictures). The header shows the address to open on the phone (the computer's current one on the Wi-Fi, looked up again as the network changes; click to copy). The dice rolled, kept and called are shown too. Those reviews teach the bot: they are turned into weights for the speed placement (`public/shared/botLearning.js`) and the phone plays with them at once; a review the signals can't explain, or that the bot's filters rule out, is reported instead of forced. Off in production unless `BOTLAB_KEY` is set; on the phone it needs the app opened once with `?botlab=1`. Each roll can be reviewed too: click a roll (or press 1, 2, 3; 0 goes back to the piece) and say what the bot should have aimed at, whether it should have called something (or nothing), whether it should have stopped or rolled again, and which dice it should have kept (click the dice, then "teach this keep"); V validates the roll as the bot played it. Those three decisions are learned like the placement (the bot starts from its built-in rules and a correction mostly becomes "here I prefer this combo / this call / stopping"), the phone plays with them at once, and the lab shows what the bot would do now next to what it did. Appel is not a combo you throw, you reach its tiles by calling a combo and landing it, so "going for appel" is: aim at a combo and call that same combo (the "· appel" chip, something the bot never does by itself and the lab can now teach). Choices the bot's own rules rule out are reported, not forced. "Clear history" empties the list of turns. When the bot stops on a roll, the lab still records what it would have called and kept had it rolled again, so you can answer "roll again" and say what to call and keep next. The dice the bot keeps follow from the combo it chases, so a keep is learned as an aim: it works when some combo keeps exactly the dice you picked (several combos may keep the same ones), otherwise the lab reports that it can't learn it.

### Changed
- The daily bonus (+2) goes to the first online game of the day played to the end, whether it is won or lost (it used to need a win), for guests too; whoever leaves a game before its end doesn't get it. The texts that said "first online win" say "first online game" in every language.
- Points earned away from a game (the daily bonus, a rewarded ad) are celebrated by a small gold pill at the top ("+2 Daily bonus", "+1 Ad reward") that drops in with a shine, a few sparkles and a soft chime, instead of a plain message. It is meant to be quieter than reaching a level: no full screen, it goes by itself, and a level reached right after waits for it to finish.

## [2.21.0] - 2026-11-12

### Added
- The phone's back gesture or button closes what is open instead of leaving the app, one layer at a time: a level screen, a sheet (as its BACK / CANCEL / NOT NOW would), then the menu. With nothing open it leaves, as before. (Consent, the game itself and the winner screen are not closed by it.)

### Changed
- The Pro sheet says only what Pro really gives: "See which Pro friends are online and invite them with a tap" (it works between two Pro friends, as the ranking's hint now says too), and the line "Exclusive pieces, dice and backgrounds" is gone (dice and backgrounds are level rewards for everyone; the pieces are covered by "Choose the piece you play with").
- Pro is just the star: the gold frame around a Pro player's level badge is gone, everywhere. The Pro sheet lists the badge line first ("A star on your badge"), then "No ads". In "How levels work" the summary under the title is shorter and correct ("Everyone sees your level. Pro adds a star."), sits close to the title and is set apart from the rules by a line.

### Fixed
- SAME TABLE with FLIP (portrait): the page's <body> is no longer the thing that turns. The game and the panels that belong to the player whose turn it is (menu, winner screen, sheets, messages) turn in place instead, so the banner, fixed to the screen, is never touched by the turn: it no longer disappears mid-turn on phones. The banner is back in the page and under the menus; the menu, turned, now covers the whole screen.

## [2.20.1] - 2026-11-12

### Fixed
- The menu swipe works anywhere on the page, on the sideways-scrolling lists too: there the list scrolls first, and the page only changes when the list was already at its end.
- SAME TABLE with FLIP: the turn is smooth again. Making room for the notch no longer swaps the page's top and bottom padding (which made the content jump as the turn began); the page is moved by the difference of the two insets instead, with nothing to lay out again. The banner is above the turning page (the page's corners swing over its place mid-turn and covered it: the blink) and on its own layer, still under every menu.

## [2.20.0] - 2026-11-12

### Added
- Swipe left or right on the menu to go to the next or the previous page, in the order of the icons in its top bar (the page slides in from the side it came from). It ignores the sideways-scrolling lists (dice, backgrounds, pieces), form fields, short or mostly vertical swipes.

### Changed
- SAME TABLE with FLIP, not Pro: the banner stays exactly where it is, upright, while the game turns (it is outside the page that turns, so it no longer jumps or swings during the turn, and is still under every menu).
- The level road has a discreet "How levels work" link inside its title's island, opening the same modal as the (?) in the stats.
- Your stats opens with the last stats saved on the phone (the same idea as the home) and replaces them with the fresh ones when they arrive; an error then no longer replaces the page with a message.
- The ranking shows grey placeholder lines that shimmer while it loads, instead of the word "Loading...".

## [2.19.2] - 2026-11-12

### Changed
- The home's profile pill and GET PRO (also in the account sheet): 2px taller than the icons beside it (a pill looks smaller than a circle of the same height; the three stay centred on each other), its border is as thick as the options icon's ring, and once you are signed in the "Signed in" text is gone (the badge and the flag are what is under the name).
- Level road: only "You are here" pulses (the next level keeps a still gold frame); the way from "You are here" to the next level is dashed, not solid; and the road takes the colour of your table background (a tint of its average colour for the done part and the dashes) instead of always green.
- The app starts from what the last visit left, then updates from the server: if you were signed in it opens as that account at once (the saved session's user, and the last name, picture, country, level, Pro, and today's bonuses) instead of showing a guest and correcting itself seconds later; your table background is applied before the first paint (no flash of the default one); the server's answer replaces the saved data when it arrives. A server that can't check the account just then no longer clears the saved level, Pro or record, and the account's options are only applied again when they changed on another device. The sign-in library starts downloading with the page.

## [2.19.1] - 2026-11-11

### Changed
- The day for the first-win bonus and the 5 rewarded ads changes at midnight on the player's device, not at UTC's: the app sends its time zone with `/api/me`, `/api/ad-reward` and the game connection, and the server counts the day from it (guests: the device's date). The weekly ranking still runs Monday 00:00 UTC. No SQL change.
- Options: one island per option (Table style, Piece, Dice style, Background, Sound, Language), like the help's sections, under an "Options" heading island.
- Level road: the stops are pastilles in the colour their level's badge gets (bronze from 5, silver from 10...), with a green frame once reached, a gold pulsing one for the next, and the padlock for those still to come.
- The stat tiles (Played, Won, Win rate, Win streak, Best streak, Best score) say what they count in the black message when touched (on the player card only for your own).
- The level badge is the same pastille everywhere, written "Lv N" ("★ Lv N" with a gold frame for Pro) in the tier's colour (`.lv-pill`): on the home, on the player boxes, on the player and account cards, in the Pro sheet, in the level-up and level-down screens (a big pastille instead of a round medal, with "Lv" and the number counting separately), on the level road's stops (pastilles instead of circles) and in the stats and the winner card's points strip.
- On the home, the level badge sits under your name (on the line with the flag and "Signed in"), with the gold frame for Pro.

### Fixed
- Changing the language no longer flashes the game's green background with the combination pills while the page reloads: nothing shows until the options are open again.
- The home in landscape for Pro players is centred: it no longer keeps room for the banner they don't have.
- "No more ads today" no longer shows when the server simply couldn't read today's bonuses: it now says "unknown", the app keeps what it knew (the button stays available) and a tap that can't be counted says "Can't add the point right now. Please try again." instead of "come back tomorrow".
- SAME TABLE with FLIP (portrait): the banner no longer covers ROLL and DONE, and the page no longer runs under the notch. The banner stays at the bottom of the screen, the right way up, and the room the page keeps clear for the notch and the home indicator follows the flip.
- The level on the home (and everywhere it shows) now follows the server's points: they are read again whenever the home shows and when the app comes back to the front, and again as soon as the server says the game just played is saved (a new "recorded" message), so a game's points no longer show up late or not at all. The server keeps each player's connection up to date after a game too (opponents and matching saw the old level), and when it can't read its database it now says "unknown" instead of 0, so the app keeps the level it had instead of dropping to level 0.

## [2.19.0] - 2026-11-10

### Added
- Levels are celebrated. Reaching one opens a full-screen celebration (`showLevelUp`, `public/levels.css`): the badge in its tier's colour spins in with light rays, confetti and a rising fanfare (made on the spot, off with the sound), the new level counted up, every reward it brought -- a background or dice you can put on right there ("USE IT"), a badge colour -- and the next reward; several in a row wait their turn. It replaces the toast. It opens when the points are known: after a game, from an ad, at start-up.
- The winner card shows what the game was worth: "+2", the level and a bar filling toward the next one (a late bonus, the first online win of the day, adds to it); a level reached then opens the celebration after a moment. A lost game against the bot earns nothing and shows nothing.
- The level road (a tab of the menu; also from the account and the celebration): every level that brings something, in order, with what it brings (a picture of each background, dice and badge colour), the ones reached (✓), where you are (your badge, the points, a bar and how many are left) and the next one highlighted with the points to go; it opens on where you are. Levels not reached yet carry a padlock, on the level and on each reward.

### Changed
- The level is visible to everyone, not only Pro: every signed-in player shows it on their box in online games (a guest has none the server can trust; against the bot you show your own); the badge takes its tier's colour. Pro adds a star and a gold frame. The Pro sheet and "How levels work" say so.
- Losing a level (abandoning a game, online or as a guest) shows a "LEVEL DOWN" screen, no confetti but not shy: the badge, in the colour it had, cracks and shakes (with a low thud and a short vibration, a red flush on the screen), the old number drops out and the new one falls in (a single beat, a red ▼N chip for how many levels), the badge sinks pale and sheds bits of its colour; then what is locked again and how many points it takes to get back. CONTINUE or LEVEL ROAD. Shown only when the level goes down (`showLevelDown`); the Chinese font was regenerated for the new texts.
- Ranking, Stats and the Level road are now pages of the app menu, with their icons in its top bar next to Options and Help (a trophy, bars, a winding road with a flag), in the same style; the home's bottom icons are shortcuts that open the menu on that page. They are in the menu in a game too. The level-up's LEVEL ROAD opens the menu on its page, above the winner screen. The Stats page no longer has a RANKING button (the tab is one tap away); the road no longer has its own screen.
- Game, Options and Help use the same look as the new pages: one translucent white card with Changa One headings (no outlined pills) and thin lines between the sections; the combination tiles in Help sit on a dark tile so their white icons still show. The combination videos match: their title, replay and close buttons and the caption box take the same translucent white and low-opacity frame.
- Menu pages, round two: Options and Level road now have a title; the Options section titles no longer change with the selection (Table style, Piece, Dice style, Background, Sound, Language): what is chosen now is a small line under each title; How to play is one card per section on the background, like the level road's cards; the LEVEL ROAD button under the stats is gone (the road is a tab).
- The level badge now says "Lv N" (in the game's player boxes and on the home), and the Pro sheet leads with the gold star and frame, shown as a sample badge on a gold line.
- The account sheet now looks like the player card: your name and country, the level badge with Pro / Free in small under it, the online record, then LEVEL ROAD and the buttons. GET PRO (for free accounts) is the home's gold pill, the same, right under the badge; "Delete account" moved inside EDIT PROFILE (under CANCEL / SAVE), and SIGN OUT asks once more (Sign out? STAY / SIGN OUT).
- The player card leads with the level, as the badge worn in the game (tier colour; Pro adds a star and a gold frame), with just "Pro", "Free" or "Guest" in small under it instead of a big plan pill. It also shows the level of every signed-in player and their online record: games played, won and the share won (`record` in `/api/me` and on each seat; abandoned games count as played, as losses). Guests have none.

### Fixed
- Labels that wrapped or spilled in some languages. Every button and label of every screen (home, sheets, options, consent, game, winner card) was measured in the 6 languages at 3 screen sizes (320x568, 375x812 and 812x375): French "Touchez pour vous connecter" and Spanish "Toca para iniciar sesión" in the profile pill, Portuguese "Melhor sequência", French "Meilleure série" and Italian "Serie migliore" in the stats tiles, and the French sign-in buttons ("SE CONNECTER AVEC …") now fit on one line ("Se connecter", "Iniciar sesión", "Melhor série", "Série max", "Serie max", "CONNEXION AVEC …").

### Changed
- Chat reactions, redone: the new icon set (`public/resources/images/chat/`, one list for the app and the server in `public/shared/chat.js`: ok (the thumb), hahah, wow (the surprised face), mwah (the heart), roll (the dice), grrr, mhhh, nooo (the puppy eyes: a plea or a "why??"), thanks, hey, wait (the hourglass) and the bell). The dial is replaced by a fan like the Dock's stacks: the icons leave the button along a curve, each with a short label that only the sender reads ("hahah", "roll", "wait"...; translated); the receiver sees just the icon tossed to the middle of the screen. The fan's axis tilts as the room needs (diagonal on a phone turned sideways). It opens in about a quarter of a second and closes a little faster.
- The chat button and the fan only exist in online games being played (before, in every game, throwing the icon only for oneself). The button is a round translucent one with a thin bubble icon, beside DONE at the end of the ROLL/DONE row (ROLL and DONE give it room, only in online games): the same place on the opponent's turn too, when the turn label replaces them.
- The bell is a nudge, like MSN's: the board shakes, a trill rings (made on the spot, nothing to download) and the phone buzzes, for the one who rang and the one rung. Limited: one every 10 seconds, 5 a game (the server enforces it).
- Fixed along the way: the scripted player of the smoke tests could lock all five dice and roll again, which the rules now refuse (a test, not the game).

### Changed
- The first-run screen no longer promises that you can change how ads are personalised (there is no such setting yet; the ads are samples): it says "Linotte is free to play, with ads. Linotte Pro removes them." The personalisation choice (Google UMP, asked at first launch where the law requires it, with a button in the options to change it) comes with the real ads. The consent version is unchanged: the new text promises less, so nobody has to accept again.

### Fixed
- Game rules, enforced alike by the app, the bots and the server (`canRoll` / `callBlockedBy` in `public/shared/gameEngine.js`):
  - no ROLL with all five dice locked: ROLL greys out and says to unlock one;
  - no call with all five dice locked, and no Carré call with four locked; a call the locks make impossible is cancelled, and said;
  - a call can change before each roll, never while the dice roll (the app ignores taps mid-roll, the server refuses them).
  The app's own checks for the Carré never fired (it compared an element with a text, and a text index with a number); the server only checked the five-locked call.

## [2.18.0] - 2026-11-09

### Changed
- Testing: `?devpro=0` switches the test Pro off again on that device (`?devpro=1` switched it on for good, until the site's data was cleared).
- The in-game banner shows in landscape too (phones turned sideways, tablets, computers): the board and the rail shrink a little to leave it its place at the bottom, clear of the game.
- "How levels work": every +n and −n is in bold, and the badge colours have their own line (they're a reward too, but not a look you choose).
- Online, one table: each player always rolls their own dice (a style they know how to read), and the background is that of the player with more points -- the exact points, so whoever is nearer the next level wins a tie of levels; with equal points each sees their own. A bought background (none for sale yet) wins over any level; two bought, each their own. Only a background the account has unlocked counts (guests have no points the server can trust: 0). Said once at the start ("… has more points: you play at their table"); back to your own after the game. `tableSeat` in `public/shared/level.js`, the "look" event.
- Matching: a player below zero (who leaves games) only meets others below zero, or the humanized bot, and is told why in the search sheet; everyone else meets players within 10 levels, so looks are seen by many. `canMeet` in `public/shared/level.js`. "How levels work" says both.
- The level scale is 5 times steeper, now that points come faster (wins +2, games played to the end, daily bonus, ads): each level takes 5 points more than the one before up to level 10 (level 1 at 5, 2 at 15, 3 at 30, 10 at 275), then 50 points a level (20 at 775, 30 at 1275). Below zero the same steps: -1 at -5, three abandoned games. A regular player (about 10 points a day) reaches level 1 in the first session or two, level 10 in about a month. "How levels work" says so.
- The "+2" on ONLINE is explained where a game starts: ONLINE's and FRIEND's sheets say "Today's first online win: +2 bonus points." (with the same gift) while the bonus is still to win today.
- Ending a game against the bot or at the same table (END on the paused game, RESTART) says, in green, that no level points are lost.
- Leaving an online game says what it costs: "Your opponent wins, and you lose 2 level points.", or, when the opponent has stopped playing or disconnected, that you can leave without losing points.

## [2.17.0] - 2026-11-09

### Added
- Ads, with sample stand-ins until the networks are connected (`public/ads.js`, `public/ads.css`: one place to swap in AdMob and a web network). The home banner (sized for an adaptive anchored banner, about 60px tall on a phone, which earns more than a fixed 320x50) shows a sample ad from made-up advertisers, labelled "Ad", rotating every 30 seconds; its ✕ opens Pro (remove ads). A full-screen video (15 s, skippable after 5) after every finished game, in any mode: it plays at the player's first step out of the game -- REMATCH, NEW GAME, or HOME / RESTART from the menu -- never over the celebration; not for Pro. Pro players see no banner (its place stays, empty).
- In-game banner: a 50px banner under the game, in portrait, not for Pro. The game leaves it its place (`--ad-h` / `--game-h` in linotte.css: it shrinks a little instead of running under it), at least 10px clear of ROLL/DONE; the chat button and the toasts move up with it. No ✕ on it (it would sit under the chat button); the home banner keeps its own. Under every overlay. Not in landscape, where the board and the rail take the whole height.
- Rewarded ads: in the stats, "Watch an ad: +1 point", up to 5 a day, for everyone, Pro included (it's their choice); the point only comes once the video is watched to the end (closing early asks first). The server adds it to the account (`POST /api/ad-reward`), the phone to a guest's level.
- Daily bonus: the first online win of the day (UTC) is worth +2 extra points. ONLINE wears a gold "+2" tag with a little drawn gift box until it's won; the app says so when it happens (a "bonus" event from the server; on the phone for a guest).
- Level rewards: only the FLAT dice and Linotte's green background (Sun Tornado) are free; every other look is earned. A new background at levels 1, 3, 5, 7, 9, 12, 16 and 20, new dice at 2, 4, 6, 10 and 15, locked with a "🔒 Lv N" tag in the options until then and listed in the order they're earned. The badge turns bronze at level 5, silver at 10, gold at 20, ruby at 30, diamond at 50 (home, in games, stats). Level-ups say what they bring; the stats show the next reward. A saved look that is locked at the current level falls back to the free one; an account's look on a new device is put on once its level is known.
- Ranking section, on the home's Ranking tile (in the Shop's place until the shop opens; also from the stats), with three tabs. This week and All time: online points and bonuses (Monday to Sunday UTC, or since the start), the top 50 with flags, and your own place (`GET /api/leaderboard?range=week|all`); guests are asked to sign in to appear. Friends: the people you've played in a private room, both signed in (an account is the only way to know it's the same person again), with games together and this week's points (`GET /api/friends`, `supabase/friends.sql`).
- Pro friends: when both are Pro, each sees whether the other is online (a green dot; Pro players keep the app connected on the home screen) and PLAY invites them with a tap, no link: the server opens a private room and the friend's app asks "… invites you to play" (PLAY / NOT NOW; busy in a game is a no). Without Pro the friends tab says what Pro adds, with GET PRO. The Pro sheet lists it, and "Exclusive pieces, dice and backgrounds" (art to come).
- "How levels work" lists the daily bonus, the ads and the rewards.

### Database
- New: `supabase/xp_bonuses.sql` (the `xp_bonuses` table and the `weekly_leaderboard` function), then `supabase/friends.sql` (the `friends` table, `note_friends` and `friends_of`). Run both in Supabase, in this order, before publishing.

### Changed
- Levels, made to keep players coming back: every online game played to the end moves the player on. A win is +2, a loss or draw played to the end +1 (abandoned games still −2, bot wins still +1 for every 5). And the steps stop growing at level 10: one point more each up to 10 (level 10 at 55), then 10 points per level (20 at 155, 30 at 255, 50 at 455) instead of ever steeper ones (level 30 was at 465, 50 at 1275). Same for a guest's level on the phone. "How levels work" says so. `public/shared/level.js`.
- Turns last 30 seconds instead of 60, in every mode (the server's backstop clock too; How to play says so).
- Inactive players: a player who lets 3 turns in a row end without a single roll loses the online game as if they had left (−2 level points, `abandoned` in `game_results`); the winner reads "Your opponent stopped playing. You win!". One turn before, both are warned: the inactive player that one more missed turn loses the game and 2 points, the other that they'll win then, or may leave now. Leaving a game whose opponent is idle or disconnected costs nothing (on the server, and for a guest's level on the phone). "How levels work" lists both rules. `IDLE_TURNS_LIMIT` in `server/config.js`.
- Two Pro players who chose the same piece (or two too alike to tell apart on the board): the higher level keeps theirs, a tie is drawn at random. Before, seat 1 always kept it, so in a friend room the host always won. The other plays a clearly different piece that game and is told why, after the coin flip ("Same piece as your opponent: the higher level keeps it..."). `assignPieces` in `public/shared/pieces.js`.
- Stats: the level's explanation moved out of the box into a small, thin (?) next to "Level", which opens "How levels work": a short line under the title (with Pro every opponent sees your level), then every way to earn or lose points, the level steps, below zero, and the guest's level.
- Stats, latest games: a draw (same points, nobody left) says Draw instead of Lost, and the words are singular ("Vinta", not "Vinte" as on the tile).
- Options: Sound and Language moved to the bottom, under the backgrounds; the looks (table, piece, dice, background) come first.

### Fixed
- The winner screen's points stayed at 0 and broke what follows it (since 2.15.0): a local variable named `t` hid the translation function in the points count-up. Early-end messages ("Your opponent left. You win!") were skipped with it.

## [2.16.0] - 2026-11-08

### Changed
- In games, a tap on a player's box opens their card: name, country with its flag, Linotte Pro or the free version, and the level (an opponent's only if they're Pro; your own always). The flag is no longer stuck on the name: the box keeps only the Pro level badge.
- Levels start at 0 (level 1 at 1 point, 2 at 3, 3 at 6, 10 at 55) and can go below zero.
- Leaving an online game before its end (or being gone for good after a disconnection) costs 2 level points. The server marks the game as abandoned in `game_results`.
- A guest has its own level, kept on the phone only: it's never moved to an account (nobody can check it). Signing in starts the account's own level at 0; signing out goes back to the guest's. The guest games moved into the account at sign-in still count in its stats, not in its level. The stats show the level to guests too, with a note.
- The stats explain that leaving an online game costs 2 points.

### Fixed
- `supabase/pro_grants.sql` grants the server (service_role) the right to read the table: without it, a grant was never seen.

### Database
- `game_results` gets two columns, `abandoned` and `from_guest` (see `supabase/game_results.sql`). Run the `alter table` lines in Supabase before publishing.

## [2.15.0] - 2026-11-08

### Changed
- Choosing your piece is now part of Linotte Pro (also listed in the Pro sheet). In the options every piece sits on a tile like the board's, 20% smaller than the tile; "random" is a flat-coloured 3D die. Without Pro the pieces keep their colours and carry a gold "🔒 PRO" tag on their bottom edge, and say "Pro version only" when tapped, and "random" is played (a choice made earlier is kept for if the player becomes Pro again). The server only honours a favourite piece for Pro players.
- The Pro star became a badge with the account's level. Experience points: 1 per online win (random or friend; only games recorded by the server) and 1 for every 5 wins against the bot; draws and losses don't count. Each level takes one point more than the one before (level 2 at 1 point, 5 at 10, 10 at 45; `public/shared/level.js`). Pro players show it gold, with a star, by their name on the home screen and hung on their box in online games, where the opponent sees it. Signed-in players without Pro see their own level on the home screen only; guests have none. It updates after each win, and a toast celebrates every new level. The stats show the level with a bar to the next one and how points are earned. The Pro sheet lists it: "Your level on your badge, seen by every opponent".
- Stats: a guest gets a SIGN IN button under "Saved on this device".
- "Continue your game" has a ✕ in its corner: after asking, it ends the paused game (also one saved by an earlier launch), which doesn't count in the stats. PLAY moved to the card's left, away from the ✕.
- The options icon is on the left on the home screen too, as in games: always in the same place.
- The player's flag is no longer a character in front of the name: on the home screen it comes before "Signed in"; in games it's a little tilted sticker laid over the box just after the name, so the name stays centred (online for both players, against the bot for this phone's player).
- The online bots show a country flag too, about 3 in 10 (from the game's likely countries), and keep it after a server restart or a rematch.
- The "🔒 PRO" tag on the locked pieces is no longer cut in half: the tile itself was clipping it.
- Creating a friend room now needs Pro, as the Pro sheet already said: CREATE ROOM carries the gold "🔒 PRO" tag and opens the Pro sheet (FRIEND itself has no tag: joining is free). Joining a friend's room (link or code) stays free for everyone. One switch, `ROOMS_NEED_PRO` in `public/shared/accounts.js`, drives both the app and the server (it was an environment variable, off).
- The pill at the top right of the home says GET PRO without Pro (gold); with Pro it's a dark brown card with a gold star and PRO.
- The account sheet says whether the account has Linotte Pro or the free version, with its level; the free version gets a GET PRO button.
- How to play ends with a Legal section linking the Terms of Service and the Privacy Policy.
- The options menu's back arrow lined up with the home's options icon only when opened from code: a real tap shrinks the icon while it's measured. Now aligned by centres, exact either way.
- ONLINE's subtitle is just "Random opponent" (no more "free").
- Sign in says, before the buttons, that no new password is needed.
- Pro sheet: "No ads" (no longer "when they arrive").
- Home top bar: the PRO button is now the same height, with the same border, as the profile and the options icon (it was a little taller).
- Changing the language no longer goes through the home screen: the page reloads hidden and comes back on the options, scrolled where it was, already translated. Opening the app in a language other than English no longer shows the English text for a moment.
- Opened from the home screen, the options menu's back arrow sits exactly where the options icon was, same size, and the icon's gear turns into the arrow (and back into the gear on closing). The menu's tabs are centred over the content.
- Chinese: full-width punctuation no longer pushes centred text off centre ("你赢了！" on the winner card, titles, buttons); the rules' paragraphs keep normal spacing.
- The winner card's score ("12 points") is translated.

### Added
- Pro grants: an account listed in Supabase's `pro_grants` table (`supabase/pro_grants.sql`) is Pro without a purchase (the developer's own account, testers, prizes). The server reads it with the secret key; the app can't read or change it.
- Six languages: English, Italian, French, Spanish, Portuguese (Brazil) and Chinese (Simplified). The whole interface (home, sheets, game, options, how to play and its animations, messages) follows the phone's language, and the options have a Language choice. The combination names (Brelan, Full, Carré...) stay the French game's own. The Terms and Privacy Policy stay in English. Translations live in `public/lang/` (one file per language, keyed by the English sentence, only the player's own is loaded), so anything not yet translated shows in English. In Chinese, headings and buttons use Noto Sans SC Black (bundled, cut down to the interface's characters, 60 KB), the nearest in weight to Changa One; Latin letters and digits keep Changa One. The Language choice lists the languages in alphabetical order, in an even grid of three columns. Chinese headings sit centred in their bars and buttons (the Chinese font takes line measurements close to Changa One's) and the font loads at once instead of after a flash of the phone's own.

## [2.14.0] - 2026-11-08

### Fixed
- Opening an old invite link (the game over, the room closed) left the player stuck on an empty board after BACK. It now says the invite has expired, the home stays behind, and closing any sheet with no game running goes back to the home (also after cancelling a waiting room).
- Browsers that darken pages by themselves (Samsung Internet's dark mode for websites, Chrome's auto dark mode) no longer repaint the game: the page declares `color-scheme: only light`.

### Added
- REMATCH on the winner screen, next to NEW GAME: against the bot or at the same table a new game starts at once; online the opponent is asked (the button pulses with "REMATCH?" on their side) and the game starts when both say yes, in the same kind of room. The server's bot usually accepts after a moment. If the opponent went home or left the game, the button disappears.
- An off-line game (vs bot or same table) survives closing the app: it's saved at every turn and "Continue your game" offers it on the next launch, from the start of the turn that was being played.

### Changed
- Fonts (Changa One, Atkinson Hyperlegible) and the confetti library are part of the app instead of loading from Google Fonts and jsDelivr: they work offline and in the store apps, and no outside site sees the player's address. Licences in `public/fonts` and `public/vendor`.
- The offline cache no longer stores anything from other sites.
- Inside the store apps (Capacitor) the offline service worker is not registered: the app's files are already on the phone.
- `node_modules` is no longer kept in the repository (it was listed in .gitignore but tracked); Render installs the libraries itself.

## [2.13.0] - 2026-11-08

### Added
- Linotte Pro, one purchase for life (€3.30), tied to the account: the PRO button on the home screen opens it. It's sold in the store apps (coming soon); on the web the sheet says so, and a player who bought it there signs in to have it here too.
- A gold star by a Pro player's name, on the home screen and in online games (both players see it).
- The game server knows who is Pro from the verified account (RevenueCat, entitlement `pro`), with `/api/me` for the home screen.
- Edit profile (account sheet > EDIT PROFILE): a name of your own (3–12 characters, checked against insults in English and Italian, by the app and again by the server), a picture from the game's pieces, and a country flag. Opponents see the name and flag in online games; without a name you keep the random animal one.
- Favorite piece: a new "Your piece" choice in the options (or random, as before). You play with it offline and online; the opponent always gets a piece that looks clearly different, and when both chose the same one, the first player keeps it.
- Dice, background, board and favorite piece follow the account to every device (saved in the profile; the first sign-in keeps this device's choices).
- Stats (the Stats button on the home screen): games played and won, win rate, win streak and best streak, best and average score, by kind of game (online, friends, vs bot), and the last 10 games. Online games are recorded by the game server (with `SUPABASE_SECRET_KEY`), games against the bot by the app; a guest's stats stay on the device and move to the account at the first sign-in. "Same table" games don't count.
- `supabase/game_results.sql`: one row per finished game of a signed-in player.
- `supabase/profiles.sql`: the profiles table (each player reads and edits only their own; stats are written by the server only).

### Changed
- Creating a private room without Pro (once that rule is switched on) opens the Pro sheet.
- The server no longer trusts a purchase id sent by the app: only the signed-in account counts.
- Privacy Policy: RevenueCat receives the account ID.

## [2.12.0] - 2026-11-07

### Added
- Accounts (optional, with Supabase): sign in with Apple, Google or a code by email from the profile button on the home screen; the account sheet shows who is signed in, signs out and deletes the account for good (as Apple requires). Switched on with the "Linotte" Supabase project (Frankfurt); the sign-in sheet only shows the methods enabled there, and until our own mail service is connected the email carries a sign-in link (no code).
- The game server checks a signed-in player's token and knows their account (the base for Pro and purchases on every device); a signed-in player keeps the same animal name on every phone.
- `supabase/delete_account.sql`: the database function the in-app account deletion uses.

- Sign in with Google is switched on (Google Cloud project "Linotte", published for everyone).

### Changed
- Privacy Policy and Terms cover accounts, and saved games in progress.
- Email sign-in that Supabase refuses (its built-in mailer only writes to the project's team) now says so plainly instead of "Something went wrong".

### Fixed
- The offline cache only keeps fonts and libraries from other sites: it no longer freezes live answers from the sign-in service (which methods are on, who is signed in).

## [2.11.1] - 2026-11-06

### Fixed
- The winner card's headline no longer runs off the card: a long name shrinks to fit, and the longest messages ("Your opponent disconnected. You win!") go onto two balanced lines.

### Changed
- Online players and bots get animal names that can't be mistaken for a person's (Otter, Panda, Badger... instead of Robin, Jay, Raven).
- `render.yaml` describes the server that is actually running (`linotte-web`, Virginia) and puts its game store in the same region; the move to Frankfurt is postponed.

## [2.11.0] - 2026-11-06

### Added
- Online games survive a game server restart (every deploy restarts it): each game is saved in a store (Render Key Value) after every move, and players who reconnect get their game back where it was, dice in the air included. Friend rooms waiting for a guest keep their code.
- The server shuts down cleanly when Render stops it: it saves every game first.
- A player searching for an opponent is put back in the queue by themselves if the connection drops.

### Changed
- `render.yaml` describes a new server in Frankfurt (`linotte-server`) together with its game store (`linotte-kv`), and restarts the server only when the server's own files change.

## [2.10.2] - 2026-11-06

### Added
- A GitHub job pings the game server every 10 minutes, so Render's free plan doesn't put it to sleep and players don't wait a minute for it to wake.

## [2.10.1] - 2026-11-06

### Added
- Online play for everyone: the published site and the store apps talk to the game server on Render (https://linotte-web.onrender.com). Online and Friend are on, without their SOON badge.

### Changed
- The game server switches to production mode by itself on Render and always accepts the published site, with nothing to set in Render's dashboard.

## [2.10.0] - 2026-11-06

### Added
- The online game server can run on Render (render.yaml): free to start, Frankfurt region, redeployed on every release.
- While the game server is starting up (the free plan can sleep), Online and Friend show "Waking up the game server..." and wait up to 75 seconds, instead of giving up after 6.
- Online and Friend switch on by themselves wherever there is a game server to talk to; ?online=1 / ?online=0 still force them on or off on one device.

### Fixed
- Invite links (/j/CODE) work on the published site too; they gave a "not found" page there.

## [2.9.1] - 2026-11-05

### Fixed
- Winner screen in landscape: the card's corners have the same roundness as in portrait (they measured the screen instead of the card and came out far too round).
- A new game no longer starts with the dice and combinations half transparent when the previous game ended on the bot's or the online opponent's turn.

## [2.9.0] - 2026-11-05

### Added
- A new home screen: a top bar with the profile (guest for now, with a sign-in panel for Apple and Google), Linotte Pro and settings; the logo; "Continue your game" when a game was left in progress; the four modes as equal buttons (Online, Friend, Vs Bot, Same table) with a line on what each is; shortcuts to How to play, Shop and Stats (the last two marked SOON); and the place for a banner ad at the bottom, which promotes Pro until ads come with the native apps.
- The home can be reached from a game: HOME in the Game tab. An off-line game is kept, paused, and continues from the home; leaving an online game asks first, since the opponent wins.
- The Pro panel (monthly, for life, restore purchases) and the sign-in panel, as graphics: purchases and accounts come with the native apps, and their buttons say so.
- A temporary Stats icon drawn in the style of the menu icons.

### Changed
- Home: ONLINE and FRIEND carry a SOON badge (online play needs a game server, which the published site doesn't have yet), and the four mode buttons have more room under them (about twice the gap between their rows).
- Everything marked SOON on the home (sign-in, Pro, the banner, Online, Friend, Shop, Stats) only shows a short "... is coming soon" message instead of opening a panel that can't do anything yet. For local tests, opening the page once with ?online=1 switches Online and Friend back on for that device (?online=0 turns them off).
- Anyone can create a private room for a friend: it was locked behind Linotte Pro, which can't be bought yet. The PRO labels on Friend and CREATE ROOM are gone, and the Pro offer no longer lists private rooms. The server keeps a switch (ROOMS_NEED_PRO=1) to put it behind Pro again once purchases are live.
- The guest's avatar on the home is a generic buddy (head and shoulders, in the menu icons' style) instead of a red piece.
- Everything shown but not working yet carries a SOON badge: sign-in (the profile and the Apple/Google buttons), Linotte Pro (the PRO button, the banner, and the Monthly, For life and Restore purchases buttons), Shop and Stats. One badge style everywhere, in proportion with what it sits on.
- The home logo is the vector one (favicon.svg), sharp at any size; it was a 192px picture that looked soft on high-resolution screens.
- The 2.7.0 animations are back for selecting a die (0.3s: in, out, settle), lighting a call (0.3s, it swells), placing a piece (0.5s, it pops in with a few bounces) and removing one (0.2s, it swells and fades). 2.8.0 had made them shorter and flatter. The die and call animations no longer stay applied once finished (as they did in 2.7.0), so their edges stay sharp.
- The highlight on the board's free tiles is 10px on a phone, half inside the tile and half outside (it was 11px, mostly outside), growing with the board on larger screens.
- The board's corner tiles curve exactly with the board's frame (their corners were slightly tighter), and so does the highlight on a corner tile.
- RESTART in the Game tab asks "Restart?" before ending the game in progress.
- The combination tiles blur the background behind them, so its shapes don't mix with the symbols.
- Options: the sound section's title says "Sound" or "No sound", following the selected button.
- The dice and background carousels scroll to the current choice again whenever the Options tab opens, and when a new one is picked (only sideways; the page doesn't jump).
- Home: the logo and its title fill the room between the top bar and the modes, centred in it (up to 190px, with the title a quarter of the logo's height); the modes sit just above the banner.
- FLIP waits for the menu: toggling it (or a turn handed over) while the menu is open turns the game only once the menu closes, never the menu under the player's finger. The home screen is never shown upside down.
- Nothing from the game shows over an open menu: the "-1" pieces tick and the "+N" points popup now sit below every menu (they used to float on top when the bot played), and an opponent's thrown emoji waits until the menu is closed.
- The Game tab only holds what belongs to the game in progress: pause, FLIP (same table only), RESTART (same mode, off-line) and HOME. The modes moved to the home screen. Opened from the home, the settings menu shows only Options and How to play.
- Vs Bot asks how the bot plays (POINTS or SPEED) in a panel, like Friend.
- NEW GAME on the winner screen goes back to the home screen instead of reloading the page.
- Landscape home screen: the logo stays square on taller screens (it was stretched to 190x240 on a 1024x768 tablet).
- Every button (ROLL, DONE, home modes, online screens, NEW GAME, chat, the help page's play button, the demos' restart, close and ROLL/DONE) has the same border: black at 50% over the button's own colour, 3px on a phone (4px for ROLL and DONE), growing in proportion with the game, the demos and the winner screen on a tablet. They used to range from 2 to 8px with hand-picked dark colours of different strength.
- The options and back icons are drawn with one line thickness, 13 units like the other menu icons: the back icon's circle was thinner than its arrow, and the options icon's lines were thinner than the menu icons.
- The demos' restart and close buttons are as tall as the title next to them, and their symbols are single shapes with the same line as the border (the arrow's head is part of the arc, so nothing shows darker where they meet), turning counterclockwise.
- In the combination demos, ROLL/DONE's border is in proportion with the demo (a smaller copy of the game), and the demo's board, dice and ROLL/DONE can't be tapped (they used to react to a press).
- Opening or closing a combination demo with a tap no longer leaves a black focus ring around the close button or the play button (the focus still moves into the demo for keyboard users).
- Touching a placed piece makes it wobble like a soft jelly (840ms, from its base) as soon as the finger lands, instead of a small hop when the finger lifts. Placing and removing a piece still happen on release.
- Every button sinks and darkens while it's pressed, also on iPhone, on quick taps, on the help page's buttons and on the taps the demos show.
- DONE is greyed out and does nothing until the turn's first roll (it used to pass the turn without rolling); ROLL is greyed out once the rolls are used up. The consent screen's CONTINUE uses the same greyed-out look. The turn clock running out still ends the turn as before.
- Tablets in portrait show the phone's layout scaled up: board, player boxes, combinations, dice, ROLL/DONE and the countdown all grow by the same factor. Before, the board and the combination strip grew with the width while everything else was held back by the height, so ROLL/DONE were flat, the player boxes squarer, the countdown squashed, borders and corners thinner than on the phone, and DONE touched the bottom edge.
- Tablets and desktops in landscape keep the landscape phone's balance between board and side column (the column about 1.1 to 1.2 times the board): on a 1024x768 tablet the column was the size of a phone's next to a much larger board.
- The player boxes', buttons' and combination tiles' corners, the countdown tiles and the gaps in the combination strip scale with the game instead of being fixed pixels.
- Every line thickness keeps its proportion when its element is scaled: borders of buttons, player boxes, combination tiles and calls, the board's frame and the lines between tiles, the tile highlight, the selection rings, the current player's pulsing glow, the dice shadows, the countdown's split line, the combination tooltip, the winner card's piece frame, the online screens' card and code field, the demos' frame and finger. They keep the phone's values on the phone. The lines between board tiles grow with the board again (2px on a phone, 2.5px on a tablet), instead of staying 2px everywhere.
- The combination demos scale as one piece on tablets: title, restart/close buttons, captions and frame grow with the board instead of staying phone-sized.
- "Before you play" opens with the age requirement (16 or older) and explains it: the game suits any age, but it has ads and online play, and under GDPR younger players may need a parent's consent. The Terms of Service give the same reason. The line about computer-controlled opponents in random games is plain text instead of bold. The Terms of Service still describe it in section 3.

### Fixed
- Online: rolling again after placing a piece now takes the piece back and the dice roll as usual. Before, the app sent the roll before taking the piece back, the server refused the take-back while the dice were rolling, and the screen was redrawn with the piece still on the board and no dice animation (and the piece could stay at the end of the turn). The app now takes the piece back first, and the server accepts a take-back at any time.

## [2.8.1] - 2026-11-04

### Fixed
- Landscape: the side column is the phone's column at the same size relative to the board (it had grown oversized and didn't fit with the browser bars), with square combination tiles, unsquashed player boxes, the four rows (players, combinations, dice, ROLL/DONE) at one width on one centre line, and rows lined up with the top and bottom of the board.
- Landscape: no more zoomed-in page after rotating the phone (the height is re-measured once the rotation settles, and the page can't be auto-zoomed or double-tap zoomed).
- The lines between board tiles are as thin on tablets and desktops as on phones (they had grown to 8 and 12 px).
- Landscape home screen: the four mode buttons are the same size with every label on one line ("SAME TABLE" used to wrap and grow taller), the buttons are larger, and the logo is bigger.
- Landscape, same table with FLIP: the board stays exactly where it is; only the game column (players, combinations, dice, ROLL/DONE), the options panel and the winner screen turn upside down, in place. Before, the whole page turned and the board jumped to the other side.
- Landscape: the player boxes, combinations and dice are about 20% larger, using some of the space between the rows; ROLL/DONE keep their size. The combination tiles are square again.
- Landscape: the yellow "+N" points popup is sized off the game column (it was more than twice its portrait size), and the call pills keep their portrait proportions.
- Winner screen: the card scales as one piece, so on every screen and after rotating it keeps the portrait phone's layout (back arrow in the corner, piece, title, points, NEW GAME). Before, its parts had fixed pixel sizes and offsets and drifted apart or off the card in landscape and on tablets. It stops growing at 480px.
- Winner screen: tapping the dimmed backdrop throws confetti too, not only the card.
- Landscape winner screen: the confetti is aimed further toward the middle instead of nearly straight up along the edges.

## [2.8.0] - 2026-11-04

### Added
- Online play: a server that runs the game (dice, rules, turn clock), random opponents, private rooms for friends with a 4-letter code or a link, reconnecting to a game after a drop, and forfeit when a player leaves.
- Every tap of the player whose turn it is now plays live on the opponent's screen.
- A bot that fills random games when nobody else is online, with human pacing, small mistakes and emoji replies.
- First-run consent screen (terms, privacy, age, notice about computer-controlled opponents) and draft legal pages.
- Help page: short animated demos of every combination, played with the game's own board, dice and buttons.
- Help page: credits (confetti, backgrounds, emoji, font) and a notice about piece designs.
- Version tracking: this changelog and `npm run release`.

### Changed
- Help page rewritten and restyled to match the rest of the options menu.
- Landscape layout: the side column fills the board's height, ROLL/DONE sit where the right thumb is, touch targets are at least 44 px.
- Tap feedback (dice, buttons, calls, pieces) is shorter and quieter: 150 ms.
- Layout scales properly on tablets and desktops; safe areas for notches and home indicators.
- Chat emoji redrawn for Linotte: flat colours with a solid outline like the coin and buttons, built into the app (no download, work offline, no licence to credit).
- Carré demo uses 2s instead of 4s, so "four of a kind" isn't confused with the dice value.
- Appel demo: the call is Full, the second roll makes a Carré (Appel stays off), the third makes the Full (Appel lights up).
- Demo captions can be scrolled by hand to reread, with room above the first line so it is clear of the top fade; a new line only scrolls the box when you are already at the bottom.
- Help page: rules, demo captions and credits use Atkinson Hyperlegible, a typeface designed for legibility, slightly larger and on a slightly more opaque background.
- Help page: credits sit further apart from the rules.

### Fixed
- Uneven, blurry borders on buttons and dice (especially on iPhone and iPad).
- Tile highlights and dice selection rings looked thin and square on tablets.
- The options menu could not be reopened after tapping outside it.
- The tab indicator stayed under the wrong tab after rotating the screen.
- Since 2.7.0 (already committed): animations finish before the turn passes or the page flips; tap a placed piece to make it bounce; end-game shake and line sweep; same-table polish; service worker no longer pins old app code.
- Help page credits spell the developer's name GianniPie.

### Removed
- An old, unused confetti script.
- Twemoji: the chat emoji are now drawn for Linotte (see Changed).

## [2.7.0] - 2026-10-13

### Added
- Pause, same-table FLIP and a reworked options menu.

## Earlier

2.6.1 and 2.6.0 (2026-08-12), 2.5.8 (2026-08-12), 1.77 to 1.83 (2026-07-11 to 2026-08-11): see the git history.
