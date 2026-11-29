# Matrix layout loss, restore, and Opal guard (2026-11-29, 00:25 to 00:50 PT)

SYMPTOM: matrix blocky and slow in every look, underglow zero pixels. Cause: the Elite (192.168.77.10) config lost hw.led.matrix (two 32x8 panels, 32x16 total), so the 512 LEDs ran as one strip. Underglow samples the matrix perimeter, so it zeroed too.

FOUND: live cfg differed from work/g102_s57/cfg_before_g103.json only by the missing hw/led/matrix block. Every backup after the 2026-11-27 21:57 PT g103 flash lacks it.

RESTORED: matrix block added to the live cfg and posted to /json/cfg, then restarted ({"rb":true}). Readback: segment 0..32 x 0..16, 22 underglow pixels, 42 to 43 fps.

NOT PROVEN: what removes the layout. Ruled out by test: ar.json (audio only), OTA flashing (g103 and g104 both kept it), soft restart, and a full cfg POST without the matrix block (runtime and saved cfg kept it). Both observed events were followed by an owner power-cycle after a black display, so a crash then reset path is the open suspect (freeheap is 24k to 31k after boot). The guard logs uptime, heap and reset reason on the next loss.

GUARD: /root/hbnf_matrix_guard.sh on the Opal, cron EVERY MINUTE. LAN only: no Supabase, no internet, no Claude usage. Cart unreachable: exits. Layout present: exits. Missing on two consecutive checks (about 2 min): takes the cart's CURRENT cfg, adds only the matrix block, posts it, restarts the cart, logs to /root/hbnf_matrix_guard.log (max 3 repairs per hour). Runs at the course (Opal local cron, enabled at boot). TESTED 2026-11-29 00:48 PT: forced repair posted, cart restarted, returned 32x16 with pins and audio settings intact (test log in Opal /root/guard_test_logs/). Test switches: DRY=1 (build only), FORCE=1 (ignore layout check). Copy: Mac work/claude_matrix_recovery_20261129/hbnf_matrix_guard.sh. Rollback: remove the cron line (previous crontab /root/crontab.pre_matrix_guard_20261129) and delete the script.

FIRMWARE: g103 (work/g102_s57/fw_g103.bin, sha256 prefix 2a8a916e4a434352) had quiet-room clock floor 0.32 drive (0.37x clock). g104 (fw_g104.bin, sha256 prefix 3bac858f6967683c, 1417200 bytes, FLASHED 00:46 PT) raises the floor to 0.60 (0.66x clock; about 0.33x effective after the Auto speed factor, up from about 0.18x). One-line change in usermod_hbnf_foundation_v1.cpp (hbnfDrive floor), original saved as .pre_g104 in work/g102_s57/usermods/hbnf_foundation_v1/. Rollback: flash fw_g103.bin (curl -H "Expect:" -F update=@fw_g103.bin http://192.168.77.10/update), then verify the layout.

BACKUPS (Mac): work/claude_matrix_recovery_20261129/ holds live cfg backups before each step.

UNVERIFIED: owner has not confirmed the quiet-room look by eye after g104. Frame motion cannot be read remotely (/json/live returns 501).
