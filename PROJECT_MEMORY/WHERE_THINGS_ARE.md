# WHERE THINGS ARE (artifact index; one row per artifact; update the same session you create or move anything)
Format: what | host | location | hash or version | how to retrieve | rollback. Complements INVENTORY.md (systems, ids, runbooks); this file indexes concrete files and states.

## Cart firmware (Mac, ~/local-roots/work/elite_618wl_prep/src_g27/ unless noted)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Live matrix firmware | cart Elite | flashed g74e (reports fw "g73"); OTA limit 1,572,864 B, build 1,564,992 B | g74e | Mac: .pio build at ~/g28_build/W/.pio/build/hbnf_elite_slim2/firmware.bin | matrix_elite_g73_candidate.bin |
| Candidate bins | Mac | matrix_elite_g74_candidate.bin, g74c, g74d, g74e | g74* | same folder | g73 bin above |
| Firmware sources | GitHub | hbnf-site mc_v3/firmware_g60/ (audio_reactive_g74.patch.py, hbnf_structure.h, usermod_g60.cpp, hbnf_games.h, hbnf_subjects.h) | main | git | n/a |
| Cart config backups | Mac ~/local-roots/work | elite_cfg_pre_g74.json, _g74_flash, _g74c, _g74d; elite_cfg_live_before_ddp_restore_20261121.json; aux_cfg_live_20261121.json | | Mac | POST /json/cfg |
| Cart AR config (live) | cart | AGC 0, gain 20, squelch 3, scale 0 | | GET /json/cfg | see backups |
| Audio captures and scoring | Mac | ~/local-roots/work/matrix_tuning/g63/live6, live7; score.py; agent/stats_keep.py, stats28.py, quiet.py, quiet35.py | | Mac | n/a |

## Mission Control (Opal)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| MC live | Opal 192.168.77.1 | /mission-control-local | v72 live; v73 merged, deploy pending until done (check LEDGER) | | opal_backup_pre_vNN.tgz in Mac work/_mc |
| MC v73 deploy kit | GitHub | hbnf-site mc_v3/deploy/ site73.tgz, site73.sha256 (b0ff2e12...a112a1c0), 1830_deploy73.sh, 1831_rollback_v73.sh | v73 | git | 1831_rollback_v73.sh |
| Layout guard | GitHub | hbnf-site scripts/layout_guard; local-roots uses it via guard.mjs --site lr | | git | n/a |

## Mac agent mechanics
Write .sh into ~/local-roots/work/agent/mac_inbox, read mac_outbox/<name>.out. Always a new unique script name (inbox files cannot be deleted; appending to an existing file may run it partially). Mac scripts cannot see the VM /tmp: copy helpers into work/agent. Mac must join HBNF-Cart (networksetup -setairportnetwork en0 HBNF-Cart) to reach the cart (192.168.77.10) and Opal (192.168.77.1); the cloud container has no route to either.

## Repos and PRs
| what | host | location | notes |
|---|---|---|---|
| hbnf-site | GitHub private | oookkkaaayyy/hbnf-site | never deploy to live worker hbnf; main protected, use PR + squash |
| local-roots | GitHub public | oookkkaaayyy/local-roots | no secrets or business-private details |
| dye preview | GitHub | oookkkaaayyy/hbnf-disc-dye-preview | PRs 5,6,7,9 merged |
| Open PR 183 (glow draft flag, buy-tag CLI, SECDEF audit SQL) | hbnf-site | branch laneb-g74 | SQL not run; revoke needs bridge check first |

## Live state not in git
Scheduled tasks and triggers: list with list_triggers at handoff and record ids here. Supabase security finding: hbnf_cart_bridge_report_v1 has no secret check (PROJECT_MEMORY/SECDEF_AUDIT_20261123.sql on PR 183 branch).
