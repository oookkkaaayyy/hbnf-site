#!/bin/sh
# fl.sh <bin> : OTA flash the Elite with AudioReactive paused (frees heap for the upload), then restore AR and restart
C=192.168.77.10; P(){ curl -s -m5 -X POST -H "Content-Type: text/plain" -d "$1" http://$C/json/$2 >/dev/null; }
md5sum $1; P '{"HBNF":{"allOff":true}}' state; P '{"um":{"AudioReactive":{"enabled":false}}}' cfg; sleep 4
curl -s -m120 -o /tmp/ur -w "upd %{http_code} %{size_upload}\n" -H "Expect:" -F update=@$1 http://$C/update; sleep 30
for i in $(seq 1 8); do c=$(curl -s -m4 -o /tmp/b -w %{http_code} http://$C/json/info); [ "$c" = 200 ] && break; sleep 5; done
curl -s -m5 -X POST -H "Content-Type: text/plain" --data-binary @/tmp/ar.json http://$C/json/cfg; echo
lua -e 'local s=require("socket"); local u=s.udp(); u:setpeername("192.168.77.10",21324); u:send([[{"rb":true}]])'; sleep 25
for i in $(seq 1 8); do c=$(curl -s -m4 -o /tmp/b -w %{http_code} http://$C/json/info); [ "$c" = 200 ] && break; sleep 5; done
grep -o '"uptime":[0-9]*\|"freeheap":[0-9]*\|"matrix":{[^}]*}' /tmp/b | tr "\n" " "; curl -s -m4 http://$C/json/state | grep -o '"fw":"[^"]*"\|"allOff":[a-z]*\|"seq":[0-9]*' | tr "\n" " "; echo
