# Phone bench

Measures how a look (a sky, board, dice and piece) behaves on a real phone, the way every theme was checked: **CPU**, **graphics
memory** and **dropouts** (a block of the screen that vanishes for one frame; see `detect.py`). It was made on a Xiaomi 14T Pro with
Chrome; the numbers below are only comparable on that phone.

## Set up (once)

- Android phone with USB debugging, plugged in; Chrome on it. `adb` (Android platform-tools; `ADB=/path/to/adb` if it is not on `PATH`).
- A Python with numpy and an ffmpeg: from this folder
  ```bash
  python3 -m venv .venv && .venv/bin/pip install numpy imageio-ffmpeg
  ```
  (`PY=` overrides the interpreter). Node with the repository's `node_modules` (`ws`).
- The game running on this Mac: `npm start` (port 3000). The scripts reach it from the phone with `adb reverse`.

## Run

```bash
scripts/phone-bench/bench.sh <background id> <board id> <piece id> <dice id> <home|menu|game> <tag>
# e.g.
scripts/phone-bench/bench.sh coderain:rain coderain:board coderain:pill coderain:dice game cr_game
scripts/phone-bench/matrix.sh      # Code Rain, Ice and Storm on the home, the menu and a game (45 s each) -> out/results.txt
```

`SECS` (default 45), `FX=false` (the effects switch off), `NOTAP=1` (no taps on the dice in a game). One line comes out:
`tag | strong: N strong of M | chrome cpu% | gl mem | setup | by area`.

- **What the scenes are**: `home` and `menu` are left alone; `game` is a game against the bot that plays until eight pieces are on the
  board, then taps a die every second and rolls every sixth (`tap.js`): the moments where dropouts were seen.
- **cpu**: the sum of Chrome's processes in `top`, averaged. **gl mem**: `dumpsys meminfo` "GL mtrack" (KB).
- **dropouts**: from a screen recording (`screenrecord`) a block of 6 x 6 px of the frame shrunk to 305 x 678 counts when it differs
  by more than 14 grey levels from both neighbours and they are alike. "Strong" is a difference above 100. A few trivial events (2 to 5
  blocks) are noise; a whole block of the screen is a real dropout. The area (y of the centre) says what vanished.
- The files of each run are in `out/` (ignored by git): the video, `top`, memory, the events.

## Reference numbers (Code Rain after the loader refactor, Xiaomi 14T Pro, 45 s each)

| | home | menu | game |
|---|---|---|---|
| CPU % Code Rain / Ice / Storm | 52 / 58 / 51 | 59 / 67 / 52 | 86 / 79 / 89 |
| GL memory MB Code Rain / Ice / Storm | 581 / 534 / 597 | 608 / 575 / 585 | 683 / 630 / 661 |
| whole-block dropouts | 0 / 0 / 0 | 0 / 0 / 0 | 1 / 0 / 0 |

A new theme should be in that company; what is above it should be explained. The phone is noisy (start-up time varied by more than
the differences measured): repeat a doubtful run, interleave the themes, and compare with a theme measured the same day.

## Pixel Camp (2026-12-01, the same phone, interleaved with the others on the same day)

| | home | menu | game (eight pieces) |
|---|---|---|---|
| CPU % Pixel Camp | 56 | 52 | 75 to 89 (nine runs, the gem, the potion, the coin, a sky only, no sky, a classic piece), 82 in a 120 s game |
| CPU % the others the same day | 52 / 48 / 42 (Code Rain / Ice / Storm) | 54 / 60 / 49 | 87 / 84 / 95; the classic look 93 |
| GL memory MB Pixel Camp | 712 | 740 | 729 to 792 (a 120 s game 790: no growth) |
| GL memory MB the others | 699 / 681 / 730 | 749 / 684 / 782 | 800 / 727 / 793; the classic look 672 |
| strong dropout events | 0 | 0 | 0 to 2 a run (0 in four of nine), the others 1 |

The first game run of the day gave 125 % and 941 MB and was not repeated in eight more: a start-up artefact (see "The phone is noisy").
Runs whose `setup` line shows `pieces: 0` or very few frames (about 30) did not start the game: throw them away (`FX=false` games did
not, here). Nothing of the theme alone is heavy: the sky only, the board and dice and pieces without the sky and the classic piece
all fall in the same range. Measured with the fire as an animated GIF and the pieces as two layers each.

## Files

`bench.sh` one measurement; `matrix.sh` several; `setup.js` puts the page in the state to measure (cookies with the ids, then the screen;
the `__NAMES__` are filled in by `bench.sh`); `tap.js` the taps; `cdp.mjs` a tiny DevTools client for the phone's Chrome tab (only a tab
on `localhost:3000`, port 9333 through `adb forward`); `detect.py` the dropout finder.

Notes: the service worker and caches are cleared by `setup.js`, so every run loads fresh files; `sed -i` on macOS needs a suffix, which is
why the scripts write their changed copies into `out/` instead.
