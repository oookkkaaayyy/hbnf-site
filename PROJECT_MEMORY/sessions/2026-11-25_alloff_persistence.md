# 2026-11-25 All off persistence and saved-settings restore

Owner rules (Andrew, 2026-11-25): (1) every test run on home wifi must end with all off; (2) owner all off must stay until the owner changes it; (3) iPad reconnect must show last saved settings, not random ones.

## Root causes
1. Firmware: all off was RAM only; config saved the pre-off brightness, so any reboot (OTA, power, crash) came back fully on. Also motion, audioResponse, energy and scene were never saved, so they reset to defaults at reboot (the random look after reconnect).
2. Opal bridge /root/hbnf_cartbridge.lua: when the Elite uptime dropped (reboot) it replayed the cloud desired state (brightness 255, power on, vibe, scene) to the cart, which also cleared all off.
3. Test harness left the cart on.

## Fixes
- Firmware g85b (from g84d): config now saves allOff, motion, aresp, energy, scene; boot restores them and re-applies all off; markConfigDirty on all-off toggle and on motion/response/energy/scene change; state reports HBNF.persist=1. Source: work/matrix_tuning/g75/g80_src/usermod_hbnf_foundation_v1.g85b.cpp, bin work/matrix_tuning/g75/matrix_elite_g85b_candidate.bin. Flashed to Elite 192.168.77.10. Rollback: work/elite_618wl_prep/src_g27/matrix_elite_g84d_rebuild_vm.bin (OTA, curl -H "Expect:" -F update=@bin http://192.168.77.10/update).
- Opal bridge: reboot replay skipped when the cart reports persist=1. Backup /root/hbnf_cartbridge.lua.bak_20261125 on Opal; patched copy work/opal_patch/hbnf_cartbridge.g85b.lua. Restart: /etc/init.d/hbnf-cartbridge restart.
- Harness run_cap.py: starts with allOff false and registers an atexit all off. Standing rule: every test ends with all off.

## Verified
all off + motion 63 + scene 1, then reboot (cart rb) with bridge running: allOff true, matrix 0, motion 63, scene 1 restored. Resume restores 255/255 and UV mixed. Bridge did not undo all off after reboot.

## Notes
Replay captures were slower and sometimes timed out (fps 6 to 13) on g85b, and also on g84d when re-flashed for A/B, so it is environmental (network or Mac load), not g85b. k19 house on g85b: black 0.0 s.
Not covered: website (cloud) all off while the cart is away from Opal; the bridge only mirrors cloud desired state, and local UI all off is now authoritative on the cart.
