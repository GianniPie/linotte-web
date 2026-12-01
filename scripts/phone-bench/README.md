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

## The standard test (use this one): `lab-run.sh`

```bash
scripts/phone-bench/lab-run.sh <background id> <board id> <piece id> <dice id> <theme id> [conditions...]
scripts/phone-bench/lab-all.sh [theme...]      # the same test for every theme in turn (the looks come from lab/looks.mjs)
# e.g. lab-run.sh pixel:camp pixel:board pixel:gem pixel:dice pixel       (REPS=1 for a quick look, about 12 minutes; the default is about 40)
```

The owner's rules (2026-12-01): **never play games** to set a test up, and **every look is measured in the same frozen conditions, the same for every
theme** (a theme with no movement in a factor simply measures like the base: no theme-specific cases). The page is the same every time:
`lab/lab.js` is injected over DevTools into a bot game that is opened and paused (the game's own pause stops the clock and the bot); nothing is added to the
app and no server is involved. It freezes the clock, the bot, ROLL and DONE, the dice, the pause icon and the glow of the player on turn; puts 12 pieces
of the theme on the board by hand (`#p<r><c>`); and then lets factors move: **glow**, **pieces** (each of the 12 replays every `PERIOD` = 6 s, staggered:
about five move at once, a busier board than a real one, on purpose), **sky**, **board**, **sparks** (a line's sparks every 4 s). Conditions: base, each
factor alone, the useful pairs, and `all`.

How it measures (after the owner's review, the same day):
- **Measure pass** (`REPS` = 3, each run on a freshly loaded page, in a mixed order, so that nothing drifts or is left over): Chrome's CPU (`top`), graphics
  memory, the **pace of the frames measured in the page** (`__lab.frames`: fps, the time between frames at the 95th and 99th percentile, frames later than
  25 ms), and the battery temperature before and after. **Nothing is recorded on screen in this pass**, so the recorder's own cost (video encoding, which grows
  with how much the screen changes) is not in the CPU. The battery current is saved too but only means something unplugged (the phone is charging).
- **Video pass** (once, only the conditions without sparks): the screen is recorded and the dropouts counted (`detect.py`). With sparks on the finder
  counts the sparks themselves, so those conditions get the frame pace instead.
- The table (medians of the repetitions, the rise over the base, temperatures) is written to `out/lab_<time>.md`, the raw runs to `.jsonl`.
- A change of condition inside one page (the first version of the lab) was given up: the core plays again, when the sparks end, what it paused for them,
  even a movement the CSS had cancelled, and the memory drifted. A fresh page per run avoids both. (`lab.js` still waits for the sparks to end and
  cancels what is not wanted, for the moment after the page is set.)

First numbers of Pixel Camp (the first version of the lab: one recording per row, the screen being recorded during the CPU measure, one page for all the
conditions; **to be redone with the standard above**), Xiaomi 14T Pro, 30 s each:

| condition | CPU % | graphics MB |
|---|---|---|
| base (all frozen) | 6 | 792 |
| glow of the player on turn | 51 | 813 |
| 12 pieces playing | 68 | 801 |
| sky (with the fire) | 47 | 837 |
| board (Pixel Camp's has no movement) | 4 | 774 |
| sparks | 68 | 830 |
| sky + sparks | 82 | 848 |
| pieces + sparks | 98 | 854 |
| sky + pieces | 79 | 891 |
| sky + pieces + sparks | 101 | 894 |
| all five | 107 | 901 |
| base again | 3 | 829 |

As soon as one thing moved the CPU went to about 45 %, and the rest added less than its own cost: perhaps the recorder (see above), not tested.

## Older tests (play a game to eight pieces; noisier)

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

## Pixel Camp with sparks (2026-12-01)

One game, eight pieces put by hand (`document.getElementById('p<r><c>')` gets the piece's picture, as the game does: no moves to play), the sparks of a line
crossing the board every 4 s, 30 s with the effects on (the fire burning during the sparks) and 30 s with them off: CPU 98 % / 94 %, graphics memory
1065 / 1070 MB, strong dropout events 6 / 6 (all on the board, where the sparks pass). One run each. The old rule (fire still during the sparks) was not measured.
`sparks.js` plays the sparks in `bench.sh` (`SPARKS=1`, `HOLD=1` for the old rule) after a real game of eight pieces, which takes minutes to reach.

## Files

`bench.sh` one measurement; `matrix.sh` several; `setup.js` puts the page in the state to measure (cookies with the ids, then the screen;
the `__NAMES__` are filled in by `bench.sh`); `tap.js` the taps; `cdp.mjs` a tiny DevTools client for the phone's Chrome tab (only a tab
on `localhost:3000`, port 9333 through `adb forward`); `detect.py` the dropout finder.

Notes: the service worker and caches are cleared by `setup.js`, so every run loads fresh files; `sed -i` on macOS needs a suffix, which is
why the scripts write their changed copies into `out/` instead.
