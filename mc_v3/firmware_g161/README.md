# Cart firmware g161 source (live)
Rebuild: `scripts/firmware/rebuild_cart_fw.sh` (see scripts/firmware/README.md). Games header: `mc_v3/games/src/hbnf_games.h`.

# Matrix g159 source (2026-11-30)
Full build tree: Mac ~/local-roots/work/layers/src_g147.tgz (tree g102_s57), then overlay hbnf_subjects.h, usermod and hbnf_layers.h from this folder into usermods/hbnf_foundation_v1/.
Build: pio run -e hbnf_elite_slim2 (PlatformIO 6.2.0). The same recipe with the g158 files reproduced fw_g158.bin at identical size (65 differing bytes).
IRAM is full (build overflowed by 16 bytes when code was added to an IRAM function); keep new helpers noinline and out of IRAM.
stage_compare.cpp: g++ -O1 -ffp-contract=off -DHDR='"hbnf_layers.h"' for old and new headers, compare raw output.

## g161 build notes
IRAM: g161 overflowed iram0 by 264 bytes. Fix: writePixel is __attribute__((noinline)) (not IRAM_ATTR) in the usermod, and in the vendored vendor/pio-libs/animartrix/ANIMartRIX.h line 405 IRAM_ATTR on calculate_oscillators is replaced by __attribute__((noinline)) (called once per frame). Binary 1440496 B class; rollback fw_g159.bin.
