#!/bin/bash
# The standard test for every theme, one after the other (the same test, the same conditions): lab-all.sh [theme...]. Results: out/lab_<time>.md for each.
cd "$(dirname "$0")"
node lab/looks.mjs "$@" | while read BG BS PC DF TH; do echo "=== $TH"; ./lab-run.sh $BG $BS $PC $DF $TH; done
