#!/bin/sh
# Posts the score snapshot to the Elite whenever it changes, and again whenever the Elite has dropped it
# (reboot or lease expiry). No page needs to be open.
FEED="https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_matrix_feed_v2"
KEY="sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"
ELITE="192.168.77.10"
LAST=/tmp/hbnf_feed_last
while true; do
  P=$(curl -s -m 8 -X POST -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d '{}' "$FEED")
  case "$P" in *hbnf-live-v1*)
    CK=$(echo "$P" | sed 's/"revision": *"[^"]*",\?//' | md5sum | cut -d' ' -f1)
    WANT=0
    [ "$CK" != "$(cat $LAST 2>/dev/null)" ] && WANT=1
    if [ $WANT -eq 0 ]; then
      S=$(curl -s -m 4 "http://$ELITE/json/state")
      case "$S" in *liveActive*)
        case "$P" in *'"active": true'*|*'"active":true'*) case "$S" in *'"liveActive":true'*) ;; *) WANT=1;; esac;; esac
        FP=$(echo "$P" | sed -n 's/.*"acePot": *\([0-9]*\).*/\1/p')
        EP=$(echo "$S" | sed -n 's/.*"liveAcePot":\([0-9]*\).*/\1/p')
        [ -n "$FP" ] && [ -n "$EP" ] && [ "$FP" != "$EP" ] && WANT=1;;
      esac
    fi
    if [ $WANT -eq 1 ]; then
      curl -s -m 5 -X POST -H "Origin: http://$ELITE" -H "Content-Type: application/json" --data "$P" "http://$ELITE/hbnf/live" | grep -q '"ok":true' && echo "$CK" > $LAST
    fi;;
  esac
  sleep 15
done
