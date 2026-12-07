#!/bin/bash
# computed-style diff, old build (/tmp/rb/outHEAD) vs new (/tmp/rb/out), in many states and both looks
cd /tmp/rb
for st in opensea win options log fleet help; do for lk in light dark; do for w in 390 1280; do
  n=$(OLD_DARK=${OLD_DARK:-dark} STATE=$st LOOK=$lk W=$w timeout 100 node stylediff.js | grep -v "transform :" | grep -v "differences$" | grep -c "|")
  echo "$st $lk $w: $n"
done; done; done
