# HBNF_GB_DNAT 2026-12-05: GameBridge (192.168.77.30) reaches the Elite through the Opal
iptables -t nat -C PREROUTING -i br-lan -d 192.168.77.1 -p tcp --dport 8010 -j DNAT --to-destination 192.168.77.10:80 2>/dev/null || iptables -t nat -I PREROUTING -i br-lan -d 192.168.77.1 -p tcp --dport 8010 -j DNAT --to-destination 192.168.77.10:80
iptables -t nat -C POSTROUTING -o br-lan -d 192.168.77.10 -p tcp --dport 80 -j SNAT --to-source 192.168.77.1 2>/dev/null || iptables -t nat -I POSTROUTING -o br-lan -d 192.168.77.10 -p tcp --dport 80 -j SNAT --to-source 192.168.77.1
iptables -C FORWARD -i br-lan -o br-lan -d 192.168.77.10 -p tcp --dport 80 -j ACCEPT 2>/dev/null || iptables -I FORWARD -i br-lan -o br-lan -d 192.168.77.10 -p tcp --dport 80 -j ACCEPT
iptables -C INPUT -i br-lan -p tcp --dport 8010 -j ACCEPT 2>/dev/null || iptables -I INPUT -i br-lan -p tcp --dport 8010 -j ACCEPT
