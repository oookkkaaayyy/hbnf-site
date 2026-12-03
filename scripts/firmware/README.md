# Cart firmware
`rebuild_cart_fw.sh` (Mac copy: `~/local-roots/work/rebuild_cart_fw.sh`) rebuilds the live version from saved copies. It never flashes.

g163 (air hockey, putting, lunar lander; Dirt Track removed) built 2026-12-03: `work/layers/fw_g163.bin` md5 eee184fccc8e55f1f7e739e20b51223a, NOT YET FLASHED; install with `work/cart_update_g163.sh` (supersedes g162); rollback fw_g161. Fast memory margin is only 80 bytes: compare iram0.text before adding code.
g162 (four, dino, tron) built 2026-12-03: `work/layers/fw_g162.bin` md5 a0e42b828720c9d5f23f1e9e1d2bbb8e, NOT YET FLASHED; install with `work/cart_update_g162.sh`; rollback fw_g161.

Verified 2026-12-03 for g161: build succeeds; program code segments match the flashed image in size. The output is NOT byte identical
(1469440 vs 1469264 bytes): the toolchain's embedded library paths differ. To restore the cart, flash the saved
`work/layers/fw_g161.bin` (md5 b1a80fe4d449b2355d574ddada9ecf5b); rollback `fw_g160.bin` (md5 e36a6d2562c95393739b462a822c2899).
A rebuilt image is a new image: test before trusting it.

Inputs, Mac only unless noted: `work/layers/b160_tree_20261202.tgz` (source tree, only copy),
`work/layers/g161.cpp`, `g161_games.h` (in git as `mc_v3/firmware_g161/usermod_hbnf_foundation_v1.cpp` and `mc_v3/games/src/hbnf_games.h`).
