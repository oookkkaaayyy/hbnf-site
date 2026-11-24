# 2026-11-24 Opal reboots

- Evidence: Opal (GL-SFT1200, 192.168.77.1) uptime reset at about 00:24 and about 00:55 PT (hbnf_health.log: up=1760 s at 00:52:54, up=374 s at 01:00:59). Each reboot drops the HBNF-Cart Wi-Fi, which is what drops the Mac and tests.
- Ruled out: gl_timer scheduled reboot (disabled), crontab reboot, any hbnf script (none calls reboot), temperature (about 70 C, owner says vented), memory (about 14 MB free steady), Mac Wi-Fi settings (Mac on HBNF-Cart, auto-join on, private address fixed). No mtdoops crash record (mtd7 empty), so not a recorded kernel panic.
- Open: power brownout or Siflower Wi-Fi driver hang (netifd logs radio1 'Not supported -122' at boot).
- Added: persistent syslog on the Opal at /root/syslog.persist (uci system log_file, log_size 1024). After the next reboot, read it: an abrupt end with no panic text suggests power loss; panic or watchdog text suggests software.
- Opal ssh: opal_patch/keys/opal_id with ssh-rsa options and StrictHostKeyChecking=no.
