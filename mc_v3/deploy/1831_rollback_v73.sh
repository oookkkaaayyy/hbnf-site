# Roll the Opal back to the pre-v73 files (v72). Needs the Mac on the HBNF-Cart Wi-Fi and the backup made by 1830.
W=$HOME/local-roots/work; K=$W/opal_patch/keys/opal_id; B=$W/_mc/opal_backup_pre_v73.tgz
S="ssh -i $K -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@192.168.77.1"
set -e
[ -f $B ] || { echo NO_BACKUP; exit 1; }
cat $B | $S "tar xzf - -C /www"
$S 'grep -o "?v=[0-9]*" /www/mission-control-local/index.html | sort | uniq -c'
