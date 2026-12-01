#!/bin/bash
# THE STANDARD PHONE TEST of a look (owner's rules, 2026-12-01): no game is ever played, every run starts from the same frozen page, the same for every theme.
#   scripts/phone-bench/lab-run.sh <background id> <board id> <piece id> <dice id> <theme id> [conditions...]
#   e.g.  lab-run.sh pixel:camp pixel:board pixel:gem pixel:dice pixel          (the looks of every theme: lab/looks.mjs, or lab-all.sh)
# What it does, for each condition (a set of the factors glow, pieces, sky, board, sparks joined by "+", "base" = none, "all" = the five):
#   - a measure pass, REPS times (default 3) in a mixed order, each run on a freshly loaded page (no drift of memory, nothing left over): CPU of Chrome
#     (top), graphics memory, the pace of the frames measured in the page (fps, 95th/99th percentile, late frames), the battery temperature before
#     and after and the battery current (indicative only: the phone is charging). NOTHING is recorded on screen in this pass, so the recorder does not
#     add its own cost to the CPU.
#   - a video pass, once, only for the conditions without sparks (with sparks the dropout finder sees the sparks): the screen is recorded and the
#     dropouts counted (detect.py).
# Environment: SECS (30, the length of each run), REPS (3; 1 is a quick look), PERIOD (6000 ms, the rhythm of each of the 12 pieces), VIDEO (1; 0 skips the
# video pass), ADB, PY (see README.md). About 1 minute per run: 11 conditions x 3 reps + 6 video runs is about 40 minutes. The table comes out in out/lab_<time>.md.
cd "$(dirname "$0")"
BG=$1; BS=$2; PC=$3; DF=$4; THEME=$5; shift 5
CONDS=("$@"); [ ${#CONDS[@]} -eq 0 ] && CONDS=(base glow pieces sky board sparks sky+sparks pieces+sparks sky+pieces sky+pieces+sparks all)
SECS=${SECS:-30}; REPS=${REPS:-3}; PERIOD=${PERIOD:-6000}; VIDEO=${VIDEO:-1}; A=${ADB:-adb}; PY=${PY:-.venv/bin/python}
mkdir -p out; STAMP=$(date +%H%M%S); J=out/lab_$STAMP.jsonl; MD=out/lab_$STAMP.md
FF=$($PY -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())")
$A shell input keyevent KEYCODE_WAKEUP; $A shell svc power stayon usb
$A reverse tcp:3000 tcp:3000 >/dev/null
$A shell am force-stop com.android.chrome; sleep 1
$A shell am start -a android.intent.action.VIEW -d "http://localhost:3000/" com.android.chrome >/dev/null; sleep 5
$A forward tcp:9333 localabstract:chrome_devtools_remote >/dev/null
sed "s#__BG__#$BG#; s#__BS__#$BS#; s#__PC__#$PC#; s#__DF__#$DF#; s#__THEME__#$THEME#; s#__PERIOD__#$PERIOD#" lab/lab-setup.js > out/lab-setup_run.js
sed "s#__MS__#$((SECS*1000))#" lab/lab-frames.js > out/lab-frames_run.js

temp() { $A shell dumpsys battery 2>/dev/null | awk '/temperature/{printf "%.1f", $2/10}'; }
current() { $A shell cat /sys/class/power_supply/battery/current_now 2>/dev/null | tr -d '\r\n '; }

# a freshly loaded page, a bot game opened and paused, the lab on it, then the factors of the condition: prints what is moving
prepare() { # $1 = condition
  node cdp.mjs out/lab-setup_run.js >/dev/null 2>&1
  local F=""; for k in glow pieces sky board sparks; do
    if [[ "$1" == all ]] || [[ "+$1+" == *"+$k+"* ]]; then F="$F$k:true,"; else F="$F$k:false,"; fi; done
  sed "s#__FACTORS__#{${F%,}}#" lab/lab-set.js > out/lab-set_run.js
  node cdp.mjs out/lab-set_run.js 2>&1 | tr -d '\n ' > out/lab-snap.json
}

measure() { # $1 condition, $2 rep
  local C=$1 R=$2 TAG=lab_${STAMP}_m_${1//+/_}_$2
  prepare "$C"
  local T0=$(temp) C0=$(current)
  ( $A shell top -b -n 4 -d $((SECS/3)) -m 12 > out/top_$TAG.txt ) &
  node cdp.mjs out/lab-frames_run.js > out/frames_$TAG.json 2>&1
  wait
  local T1=$(temp) C1=$(current)
  $A shell dumpsys meminfo com.android.chrome 2>/dev/null | grep -m1 "GL mtrack" | awk '{gsub(/[^0-9]/,"",$1); print $1}' > out/mem_$TAG.txt
  local CPU=$(awk '/PID USER/{n++} n>=2 && /com.android.chrome/ {c+=$9} END{printf "%.0f", c/(n-1)}' out/top_$TAG.txt)
  local GL=$(awk '{printf "%.0f", $1/1000}' out/mem_$TAG.txt)
  $PY lab/record.py $J measure "$C" "$R" cpu=$CPU gl=$GL temp0=$T0 temp1=$T1 cur0=$C0 cur1=$C1 frames=out/frames_$TAG.json snap=out/lab-snap.json
  echo "measure $C rep $R: cpu $CPU% | gl $GL MB | $(tr -d '\n ' < out/frames_$TAG.json | cut -c1-110) | temp $T0->$T1"
}

video() { # $1 condition
  local C=$1 TAG=lab_${STAMP}_v_${1//+/_}
  prepare "$C"
  $A shell rm -f /sdcard/bench.mp4
  $A shell screenrecord --bit-rate 8000000 --time-limit $SECS /sdcard/bench.mp4
  $A pull /sdcard/bench.mp4 out/$TAG.mp4 >/dev/null 2>&1
  $PY detect.py $FF out/$TAG.mp4 out/ev_$TAG.json >/dev/null 2>&1
  local S=$(python3 -c "import json;d=json.load(open('out/ev_$TAG.json'))['events'];print(sum(1 for e in d if e[5]>100), len(d))")
  $PY lab/record.py $J video "$C" 1 strong=${S% *} all=${S#* }
  echo "video $C: strong/all ${S% *}/${S#* }"
}

for R in $(seq 1 $REPS); do
  ORDER=$(python3 -c "import random,sys;l=sys.argv[1:];random.Random($R).shuffle(l);print(' '.join(l))" "${CONDS[@]}")
  for C in $ORDER; do measure "$C" $R; done
done
if [ "$VIDEO" = 1 ]; then for C in "${CONDS[@]}"; do [[ "$C" == *sparks* ]] || video "$C"; done; fi
python3 lab/summarize.py $J $MD
echo "DONE -> $MD (and $J)"
