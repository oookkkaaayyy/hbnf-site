# Opal fixes for the GameBridge link (2026-12-05)

Problem: the GameBridge board (192.168.77.30) could not reach the Elite (192.168.77.10). Both are 2.4 GHz Wi-Fi clients of the Opal (GL-SFT1200, Siflower driver).

1. hostapd isolation. GL netifd passed isolate=1 to /lib/netifd/hostapd.sh although uci wireless, gl-black_white_list.lan and ubus all said 0, so hostapd-phy0/phy1.conf carried ap_isolate=1. Fix: hostapd.sh line before `if [ "$isolate" -gt 0 ]` now reads isolation from gl-black_white_list.lan.ap_isolate (default 0) for wlan0/wlan1. Original: Opal /root/hostapd.sh.orig_20261205; patched copy /root/hostapd.sh.hbnf_20261205; /lib/netifd/hostapd.sh listed in /etc/sysupgrade.conf. Note: `wifi reload` does not regenerate the conf; `wifi down; wifi up` does.
2. Even with ap_isolate gone, the Siflower chip still dropped 2.4 GHz client-to-client frames. Fix: Opal forwards 192.168.77.1:8010 to 192.168.77.10:80 (DNAT + SNAT, rules in /etc/firewall.user marked HBNF_GB_DNAT, see firewall_user_snippet.sh; backup /root/firewall.user.pre_gb4). GameBridge gb4 targets 192.168.77.1:8010.

Rollback: copy the backups back, `/etc/init.d/firewall restart`, `wifi down; wifi up`; OTA gamebridge_gb3.ino.bin.
