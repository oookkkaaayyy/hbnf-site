#!/bin/sh
# swm.sh "<kernels>" : music-mode fps sweep (silent replay rp.bin + rfake), then all off
C=192.168.77.10; P(){ curl -s -m4 -X POST -H "Content-Type: text/plain" -d "$1" http://$C/json/state >/dev/null; }
cd /tmp; (lua oplay.lua rp.bin /tmp/rpS1.log >/dev/null 2>&1; lua oplay.lua rp.bin /tmp/rpS2.log >/dev/null 2>&1) </dev/null >/dev/null 2>&1 &
sleep 1; P '{"HBNF":{"allOff":false,"rfake":true,"lay":1,"ldbg":0}}'; sleep 3
for k in $1; do P "{\"HBNF\":{\"pin\":$k}}"; sleep 3.6; printf "%s:%s " $k $(curl -s -m3 http://$C/json/info | grep -o '"fps":[0-9]*' | cut -d: -f2); done; echo
curl -s -m3 http://$C/json/state | grep -o '"virt":[a-z]*\|"hmin":[0-9]*\|"pu":[0-9]*' | tr "\n" " "; P '{"HBNF":{"pin":null,"rfake":false}}'; P '{"HBNF":{"allOff":true}}'; curl -s -m3 http://$C/json/info | grep -o '"freeheap":[0-9]*'
