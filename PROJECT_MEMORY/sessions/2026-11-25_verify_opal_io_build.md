# 2026-11-25 session: verification, build recipe, cleanup (Claude.ai, device_bash on the Mac VM, no Claude Code)

## Merged
- PR 238 (handoff rewrite) squash 4d3fe72. PR 237 (weekly guard, pre-push hook): check green, guard job still running at 00:45 PT; merge when green. PR 239 is this note.

## Opal Wi-Fi verification (2026-11-25 00:23 PT, ssh via opal_id)
- Uptime 2:36 (boot about 21:47 PT 2026-11-24). Uplink Frontier3920 5 GHz ch 36; HBNF-Cart AP wlan1 ch 36, wlan0 2.4 GHz ch 4. Last gl-repeater switch in syslog.persist 21:23:06 on 2026-11-24, none since. hbnf_health.log every 5 min, no gaps, free memory 10 to 13 MB, temp 71 to 72 C.
- Hotspot path still needs a field test away from home.

## Supabase Disk IO (project phcpbvuqibyarpfrftgx, 08:23 UTC)
- cron: ace-parity and consistency 30 min, glow-stage-next hourly, glow-autoclose 5 min, matrix-live-cycle 2 min, daily backup, log cleanup. job_run_details 1515 runs in 24 h; matrix-live-cycle (720) and autoclose (288) are the bulk. Left unchanged: matrix-live-cycle carries score and TAGS delivery.
- pg_stat_user_tables: cart_device_observed 1924 updates (2 live rows), league_state 40, realtime subscription 1504 ins/del. Heartbeat throttle works.

## Matrix audio config (LEDGER correction)
- LEDGER g73 line (AGC 3, gain 200, squelch 0) is stale. Live and correct: AGC 0, gain 20, squelch 3, scale 0.
- Arch 3 beat depth already 0.55 in g84d (usermod line 767). Clean silent replay on 11-24: 0 s black on kernels 17, 19, 21, 24, 25, 27.

## Build access restored (Andrew approved 2026-11-25 00:25 PT)
- Folder grants obtained for ~/g28_build, ~/.platformio, ~/pio_venv. Mac toolchains are not usable in the Linux VM; the VM downloads its own (pip install --user platformio, about 1.5 GB in ~/.platformio of the VM, not durable).
- Reproducible build recipe (verified, SUCCESS, g84d, 1,401,968 bytes, sha256 prefix 1666b0d98ad8): rsync ~/mnt/g28_build/W to $HOME/b/W2; copy work/matrix_tuning/g75/g80_src/{usermod_hbnf_foundation_v1.g84d.cpp as usermods/hbnf_foundation_v1/usermod_hbnf_foundation_v1.cpp, hbnf_structure.h into usermods/hbnf_foundation_v1/, ANIMartRIX.h into vendor/pio-libs/animartrix/, platformio_override_g82h.ini as platformio_override.ini}; run `patch -p0 < work/matrix_tuning/g75/g79_src/FX_g79a.patch` in the tree (without it DRAM overflows by 632 bytes); `PATH=$HOME/.local/bin:$PATH pio run -e hbnf_elite_slim2`. Background jobs die when a device_bash call ends: run foreground under 175 s (first run downloads the toolchain across two or three calls).
- Durable copies: Mac work/matrix_tuning/g75/g84_build_tree_src.tgz (platformio_override.ini, usermods, vendor, wled00/FX.cpp), work/matrix_tuning/g75/g80_src/platformio_override_g84d_vm.ini, and elite_618wl_prep/src_g27/matrix_elite_g84d_rebuild_vm.bin (rebuild, not flashed).

## Cleanup (standing permission; delete granted for ~/local-roots this session)
- Deleted 26 superseded bins from elite_618wl_prep/src_g27: g80a..h, g81a..d, g82a..g, g82_pad*. Kept g81e, g82h, g83a, g84a..d (rollbacks).

## Mission Control checks (built-in browser, served by the Opal, v74 files)
- Dashboard (index.html) and guest page at iPad landscape 1024x704: no horizontal or vertical overflow (scrollWidth 1024, scrollHeight 704, no element beyond the viewport). Portrait 768x924 not checked (browser approval is per load). Directory URL /mission-control-local/ returns 403 by design; use index.html.

## State of PRs
- PR 195, 203, 210 and 236 are no longer open. Open: 237, 239, 233 (Codex draft, geometry), 197 (docs draft).
