# GameBridge r4 pause-control candidate (not installed)

Built 2026-12-07 PT from the current `mc_v3/gamebridge/gamebridge` source with the pinned `esp32-bluepad32:esp32` core 4.1.0, using the repository `mc_v3/gamebridge/build.sh` in a disposable copy. Build output: 1,190,101 bytes program flash (60% of 1,966,080); 112,660 bytes globals (34% of 327,680). SHA256 is in `SHA256SUMS`.

GameBridge r4 maps controller Start (button 9) during play to the cart `/hbnf/g?o=pause` endpoint. Home still sends `exit`. The paired installed firmware remains r3, and the Elite pause endpoint is not yet built or installed, so r4 alone does not provide working pause. This artifact is preserved for an integrated release after the Elite image builds and passes hardware size checks.

## Rebuild GameBridge image

From repository root, use the installed CLI and data directory:

```sh
cd mc_v3/gamebridge
ARDUINO_CLI=/Users/andrew/local-roots/work/gbbuf/toolchain/bin/arduino-cli \
ARDUINO_DIRECTORIES_DATA=/Users/andrew/local-roots/work/gbbuf/toolchain/data \
./build.sh
```

The r4 output was produced in an isolated copy. This directory includes the exact r4 OTA and merged images. Do not install without the integrated Elite pause image and rollback preflight.

## Rollback

`rollback-r3.ino.bin` is the immediately preceding installed GameBridge candidate. `rollback-r3-merged.bin` is the complete merged image for wired recovery. `rollback-r2.ino.bin` and `rollback-stable-seq.ino.bin` preserve earlier validated options. Verify hashes before use.
