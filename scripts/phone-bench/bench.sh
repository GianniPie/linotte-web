#!/bin/bash
# Measures a look on the phone: CPU, graphics memory and dropouts (frames where a block of the screen vanishes for one frame).
#   scripts/phone-bench/bench.sh <background id> <board id> <piece id> <dice id> <home|menu|game> <tag>
# e.g.  bench.sh coderain:rain coderain:board coderain:pill coderain:dice game cr_game
# Environment: ADB (default: adb), PY (a Python with numpy and imageio-ffmpeg: see README.md), SECS (default 45), FX (true|false: the
# effects switch), NOTAP (set it to skip the taps on the dice in a game), SPARKS (set it: the sparks of a line every 4 s instead of the taps; HOLD=1 adds
# the old rule, the fire standing still during them). Needs `npm run dev` running on this Mac.
# It prints one line: "<tag> | strong: N strong of M | chrome cpu% | gl mem | by area".
cd "$(dirname "$0")"
BG=$1; BS=$2; PC=$3; DF=$4; SCREEN=$5; TAG=$6
FX=${FX:-true}; SECS=${SECS:-45}; A=${ADB:-adb}; PY=${PY:-.venv/bin/python}
mkdir -p out
FF=$($PY -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())")
$A shell input keyevent KEYCODE_WAKEUP; $A shell svc power stayon usb
$A reverse tcp:3000 tcp:3000 >/dev/null
$A shell am force-stop com.android.chrome; sleep 1
$A shell am start -a android.intent.action.VIEW -d "http://localhost:3000/" com.android.chrome >/dev/null; sleep 5
$A forward tcp:9333 localabstract:chrome_devtools_remote >/dev/null
sed "s/__BG__/$BG/; s/__BS__/$BS/; s/__PC__/$PC/; s/__DF__/$DF/; s/__SCREEN__/$SCREEN/; s/__N__/8/; s/__FX__/$FX/" setup.js > out/setup_run.js
SETUP=$(node cdp.mjs out/setup_run.js 2>&1 | tr -d '\n ')
$A shell rm -f /sdcard/bench.mp4
$A shell screenrecord --bit-rate 8000000 --time-limit $SECS /sdcard/bench.mp4 &
( $A shell top -b -n 4 -d $((SECS/3)) -m 12 > out/top_$TAG.txt ) &
sleep 2
if [ "$SCREEN" = game ] && [ -n "$SPARKS" ]; then sed "s/__MS__/$((SECS*1000-8000))/; s/__HOLD__/${HOLD:-0}/" sparks.js > out/sparks_run.js; node cdp.mjs out/sparks_run.js >/dev/null 2>&1
elif [ "$SCREEN" = game ] && [ -z "$NOTAP" ]; then sed "s/__MS__/$((SECS*1000-8000))/" tap.js > out/tap_run.js; node cdp.mjs out/tap_run.js >/dev/null 2>&1; fi
wait
$A shell dumpsys meminfo com.android.chrome 2>/dev/null | grep -E "Graphics|GL mtrack|Gfx|TOTAL PSS|TOTAL:" | head -6 > out/mem_$TAG.txt
$A pull /sdcard/bench.mp4 out/$TAG.mp4 >/dev/null 2>&1
RES=$($PY detect.py $FF out/$TAG.mp4 out/ev_$TAG.json 2>&1 | tail -1)
CPU=$(awk '/PID USER/{n++} n>=2 && /com.android.chrome/ {c+=$9} END{printf "%.0f", c/(n-1)}' out/top_$TAG.txt)
STRONG=$(python3 -c "import json;d=json.load(open('out/ev_$TAG.json'))['events'];print(sum(1 for e in d if e[5]>100), 'strong of', len(d))")
MEM=$(grep -m1 "GL mtrack" out/mem_$TAG.txt | awk '{print $1}')
echo "$TAG | strong: $STRONG | chrome cpu% (sum of its processes): $CPU | gl mem: $MEM | setup: $SETUP | $RES"
