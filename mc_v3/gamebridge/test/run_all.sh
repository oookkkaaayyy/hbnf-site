#!/bin/bash
# All GameBridge host tests. Needs node, g++, python3. About 25 s.
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); P=${PORT:-18080}
trap 'kill $SIM 2>/dev/null; rm -rf "$T"' EXIT
./run.sh 1 2 3
g++ -O1 -std=c++17 -o "$T/l" logic_test.cpp && "$T/l"
g++ -O1 -std=c++17 -o "$T/s" seats_test.cpp && "$T/s"
g++ -O1 -std=c++17 -o "$T/r" rumble_test.cpp && "$T/r"
g++ -O1 -std=c++17 -o "$T/m" menu_test.cpp && "$T/m"
g++ -O1 -std=c++17 -o "$T/b" bridge_sim.cpp
node elite_sim.cjs $P > "$T/sim.log" & SIM=$!; sleep 1.5
"$T/b" $P; python3 check_log.py $P
if [ -n "${NODE_PATH:-}" ]; then node page_test.mjs $P; else echo "page_test skipped (set NODE_PATH to a folder with playwright)"; fi
echo ALL_GAMEBRIDGE_TESTS_PASS
