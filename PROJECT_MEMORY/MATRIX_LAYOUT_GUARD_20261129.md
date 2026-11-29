# Matrix layout loss, restore, and Opal guard (2026-11-29, 00:25 to 00:45 PT)

SYMPTOM: matrix blocky and slow in every look, underglow zero pixels. Cause: the Elite (192.168.77.10) config lost hw.led.matrix (two 32x8 panels, 32x16 total), so the 512 LEDs ran as one strip. Underglow samples the matrix perimeter, so it zeroed too.

FOUND: live cfg differed from work/g102_s57/cfg_before_g103.json only by the missing hw/led/matrix block. Every backup after the 2026-11-27 21:57 PT g103 flash lacks it.

RESTORED: matrix block added to the live cfg and posted to /json/cfg, then restarted ({"rb":true}). Readback: segment 0..32 x 0..16, 22 underglow pixels, 42 to 43 fps. g103 (work/g102_s57/fw_g103.bin, sha256 prefix 2a8a916e4a434352, 1417200 bytes) reflashed; it contains the quiet-room clock floor (about 0.37x) and s57 quiet-room pickup. No newer build exists on the Mac. Layout survived both a flash and a soft restart.

NOT PROVEN: what removes the layout. Ruled out: ar.json (audio only), flashing, soft restart. Both observed events were followed by an owner power-cycle after a black display, so a crash then reset path is the open suspect. The guard logs uptime, heap and reset reason on the next loss.

GUARD: /root/hbnf_matrix_guard.sh on the Opal, cron every 2 minutes. Cart unreachable: exits. Layout present: exits. Missing on two consecutive checks: takes the cart's CURRENT cfg, adds only the matrix block, posts it, restarts the cart, logs to /root/hbnf_matrix_guard.log (max 3 repairs per hour). Test: DRY=1 FORCE=1. Copy: Mac work/claude_matrix_recovery_20261129/hbnf_matrix_guard.sh. Rollback: remove the cron line (previous crontab saved as /root/crontab.pre_matrix_guard_20261129) and delete the script.

BACKUPS (Mac): work/claude_matrix_recovery_20261129/ holds live_cfg_before_restore.json, cfg_restored_post.json, live_cfg_before_g103_reflash.json.

UNVERIFIED: owner has not confirmed the quiet-room motion by eye after the g103 reflash. Frame motion cannot be read remotely (/json/live returns 501).
