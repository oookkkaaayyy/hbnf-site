#!/bin/bash
# Equivalence test: JS original vs C++ port over random scenarios. Usage: run.sh [seeds]
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
g++ -O1 -std=c++17 -o "$T/c" cpp_ref.cpp
fail=0; for s in ${@:-1 2 3}; do python3 gen.py $s > "$T/s"; node js_ref.cjs "$T/s" > "$T/j"; "$T/c" "$T/s" > "$T/k"
 n=$(wc -l < "$T/s"); cmds=$(tr ',' '\n' < "$T/j" | grep -c . || true)
 if cmp -s "$T/j" "$T/k"; then echo "seed $s: $n frames, $cmds commands, identical"; else echo "seed $s: MISMATCH"; diff <(paste -d'|' "$T/s" "$T/j" "$T/k") /dev/null | head -0; paste -d'|' "$T/j" "$T/k" | awk -F'|' '$1!=$2{print NR": js="$1" c="$2; if(++k>8)exit}'; fail=1; fi; done
exit $fail
