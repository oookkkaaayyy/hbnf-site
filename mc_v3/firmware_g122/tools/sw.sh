#!/bin/sh
# sw.sh "<kernels>" : lights on, pin each kernel 3.5 s and print fps, then unpin and all off
C=192.168.77.10; P(){ curl -s -m4 -X POST -H "Content-Type: text/plain" -d "$1" http://$C/json/state >/dev/null; }
P '{"HBNF":{"allOff":false}}'; sleep 3; for k in $1; do P "{\"HBNF\":{\"pin\":$k}}"; sleep 3.5; printf "%s:%s " $k $(curl -s -m3 http://$C/json/info | grep -o '"fps":[0-9]*' | cut -d: -f2); done; echo
P '{"HBNF":{"pin":null}}'; P '{"HBNF":{"allOff":true}}'; curl -s -m4 http://$C/json/info | grep -o '"freeheap":[0-9]*'
