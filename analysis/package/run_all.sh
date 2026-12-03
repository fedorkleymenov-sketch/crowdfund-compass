#!/bin/bash
cd /home/claude/package/Group11_Crowdfund_Compass/code
for nb in "$@"; do
  s=$(date +%s)
  echo "START $nb $(date +%T)" >> /home/claude/package/run.log
  python3 -m jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=-1 --ExecutePreprocessor.kernel_name=python3 "$nb" >> /home/claude/package/run.log 2>&1 || { echo "FAIL $nb" >> /home/claude/package/run.log; exit 1; }
  echo "DONE $nb $(( $(date +%s) - s ))s" >> /home/claude/package/run.log
done
