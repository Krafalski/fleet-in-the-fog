#!/bin/bash
# computed-style diff, old build (/tmp/rb/outHEAD) vs new (/tmp/rb/out), in many states and both looks.
# For the CSS refactor, /tmp/rb/outHEAD is the css-baseline build (git tag css-baseline).
# ANIM=1 bash style-diff-all.sh: motion on, comparing only how things animate.
cd /tmp/rb
for st in ${STATES:-opensea win options log fleet help halfrow lost repair fleetall}; do for lk in light dark; do for w in 390 1280; do
  out=$(ANIM=$ANIM OLD_DARK=${OLD_DARK:-dark} STATE=$st LOOK=$lk W=$w timeout 150 node stylediff.js 2>&1) || { echo "$st $lk $w: FAILED TO RUN"; continue; }
  n=$(echo "$out" | grep -v "transform :" | grep -v "differences$" | grep -c "|")
  echo "$st $lk $w: $n"
done; done; done
