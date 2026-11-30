#!/bin/bash
# Compares themes on the home, the menu and a game (45 s each): the way a new theme is measured against the others.
#   scripts/phone-bench/matrix.sh        -> out/results.txt (one line per run)
# Edit the three lines below for the looks to compare (ids: "<theme>:<name>", the first of each element of a theme is its default).
cd "$(dirname "$0")"; mkdir -p out; : > out/results.txt
for sc in home menu game; do
  ./bench.sh coderain:rain coderain:board coderain:pill coderain:dice $sc cr_$sc 2>&1 | tail -1 >> out/results.txt
  ./bench.sh ice:glacier ice:board classic:p001 ice:dice $sc ice_$sc 2>&1 | tail -1 >> out/results.txt
  ./bench.sh storm:clouds storm:board classic:p001 storm:dice $sc storm_$sc 2>&1 | tail -1 >> out/results.txt
done
echo done >> out/results.txt
