# s57 firmware: quiet-room pickup, flashed 2026-11-27 ~19:20 PT

Source and build (Mac): ~/local-roots/work/g102_s57 (see S57_G102_HANDOFF.md there).
- Base: work/g102 usermod + hbnf_structure.h; hbnf_games.h from work/g99; hbnf_subjects.h from work/g93/hbnf_subjects.g94b.h; rest from work/g84_s57.
- Change: hbnf_structure.h silence branch sets wasQuiet_; first non-silent frame picks best-scoring music vibe at once.
- Stubs for hbRvCache/hbRvCap/hbRvN/hbRvMode/hbRvPar/hbRvValid added in the usermod .cpp. The original declarations and ANIMartRIX cache patch are not saved in any tree found (build is 4144 B smaller than g102), so that cache is inactive.
- Build: ~/pio_venv/bin/pio run -e hbnf_elite_slim2 via work/opal_patch/keys/mac.sh. Output fw_g102_s57.bin sha256 0f4db00315ace1b52ef0b10b5edadb732e1ebf5786270f992d374e5d60da26bd.
- Flash: curl -F update=@fw_g102_s57.bin http://192.168.77.10/update, then POST um.AudioReactive from cfg_before_g102s57.json to /json/cfg. After flash: fps 42, state OK.
- Rollback: work/g102/matrix_elite_g102.bin with the same steps.

Item 5 (layout map on scorecard and Mission Control, next-hole par and distance on matrix): not built. Data exists in local-roots app/public/hbnf-holes/studio/geo.json (pad/basket coords, par, d per hole). hbnf_matrix_feed_v2 carries no layout, so a layout source and a matrix field are still needed.
