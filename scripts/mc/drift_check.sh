#!/usr/bin/env bash
# Compare the Cart UI served by the Opal with mc_v3/site at a git ref. admin/index.html is excluded (never deployed).
# Usage: scripts/mc/drift_check.sh [git-ref]   exit 0 = match, 1 = drift, 2 = Opal unreachable
set -euo pipefail
cd "$(dirname "$0")/../.."
REF="${1:-HEAD}"; BASE="${MC_BASE:-http://192.168.77.1/mission-control-local}"
curl -sf -m 8 -o /dev/null "$BASE/index.html" || { echo "DRIFT CHECK SKIPPED: Opal unreachable"; exit 2; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
git archive "$REF" mc_v3/site | tar xf - -C "$T"
n=0; d=0
while IFS= read -r f; do
  [ "$f" = "admin/index.html" ] && continue
  n=$((n+1))
  if ! curl -sf -m 8 -o "$T/live" "$BASE/$f"; then echo "MISSING $f"; d=$((d+1)); continue; fi
  # the Opal copy carries the real secret; put the placeholder back before comparing
  LC_ALL=C sed -E 's/RSEC="[^"]*"/RSEC="__RSEC__"/g' "$T/live" > "$T/a"
  LC_ALL=C sed -E 's/RSEC="[^"]*"/RSEC="__RSEC__"/g' "$T/mc_v3/site/$f" > "$T/b"
  if ! cmp -s "$T/a" "$T/b"; then
    # secrets injected outside an RSEC="..." assignment: compare with each placeholder treated as a wildcard
    perl -e 'local $/; open A,"<",$ARGV[0]; open B,"<",$ARGV[1]; my $a=<A>; my $b=<B>; my $re=join("[^\x22\x27\\s&<]+", map { quotemeta } split(/__RSEC__/,$b,-1)); exit($a=~/\A$re\z/ ? 0 : 1)' "$T/live" "$T/mc_v3/site/$f" || { echo "DIFF $f"; d=$((d+1)); }
  fi
done < <(cd "$T/mc_v3/site" && find . -type f | sed 's#^\./##' | sort)
echo "drift check ($REF): $n files, $d differ"
[ "$d" -eq 0 ]
