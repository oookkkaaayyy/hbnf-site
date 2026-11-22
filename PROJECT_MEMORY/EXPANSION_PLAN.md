# EXPANSION PLAN (owner approved 2026-11-21: all items, in this order; NO outside contact and NO spending without Andrew's express permission)
Order: 1 offline field fallback + cart self-monitoring; 2 HBNF hands-off round flow + live spectator page + aliases + restore test; 3 dye calibration (needs owner photos); 4 LR verification tool + HBNF source null fix; then Matrix/underglow enhancements, Cart Companion exploration, weather/LR extras, D&U flow/spend tally, platform health page, a11y/CSS, DB function audit. Business items (merch, chapters, TechDisc) and organizer outreach stay owner-gated.

## Matrix / underglow enhancement ideas (research basis: WLED docs on UDP sync, DDP/realtime, ESP-NOW; our own g56 measurements)
- Beat/event layer: ace/birdie/skin events fire a short overlay (flash, ring pulse) on top of the running kernel, then fade back. Cheap, high impact, uses existing arcade endpoint style.
- Per-player color identity during rounds (P1 blue / P2 orange tokens already exist).
- Scenes: League Night, Glow Round, Skins, Idle = one tap sets Matrix + underglow + UV; optional schedule.
- Audio: Elite has no mic confirmed; phone-mic or cloud-less beat detection in Mission Control sending brightness/speed pulses at ~10-20 Hz over LAN (latest-wins). Check before building.
- Smoothness: cap kernels at stable frame pacing (done g56); gamma/brightness curve tuning; transition cross-fades between kernels; underglow as a sampled-average of matrix edge pixels so they always match.
- Responsiveness: keep LAN path direct (Mission Control on Opal) and cloud as fallback; coalesce slider writes (done).

## Cart Companion (cheap plug-in lights that match the cart): EXPLORATION ONLY, no purchase
Goal: buy pre-flashed lights, plug into a power bank, they match Matrix/underglow. Must be cheap and zero-setup.
Findings:
- Stock WLED UDP sync copies effect/palette/color/brightness, not pixels; our Elite runs custom kernels, so a stock receiver cannot reproduce them. Pixel-matching needs DDP streaming from the Elite (Elite can already output DDP, type 80) to a receiver in realtime mode.
- Simplest viable design: receiver = cheap ESP32 or ESP8266 with WLED pre-flashed, joined to the cart's HBNF-Cart Wi-Fi (credentials baked in), DDP realtime listener on, strip of WS2812. Elite adds each receiver as a DDP output. End user: plug in, lights match. Receiver sets itself up by default hostname/IP range; Opal DHCP reservation per unit or mDNS.
- Power bank risk: many banks auto-shut-off at low load (typically under about 50-100 mA); ESP + strip usually draws enough when lit, but dim/idle states may trip it; keep-alive modules exist (see sources). Mitigate with a minimum-brightness floor or periodic load pulse.
- Range/many units: each unit is a Wi-Fi client of the cart AP; budget a limit (aim 4-8). ESP-NOW is an alternative for remotes/triggers, not for streaming pixels.
- Viability: plausible as a kit (controller + strip + cable), but flashing, labelling, support, returns and sourcing are real costs and involve outside suppliers/customers. Next step is a paper BOM + a one-unit prototype on the owner's own parts, only with owner approval to buy.
Sources: kno.wled.ge/interfaces/udp-notifier, kno.wled.ge/interfaces/udp-realtime, kno.wled.ge/interfaces/espnow, thepihut.com power bank keepalive, github.com/Staubgeborener/ESP32_KeepPowerbankAlive.

## Matrix/underglow "max out" findings (2026-11-21, verified on live Elite)
- Elite is classic ESP32 (not S3), core 4.4.8, free heap about 42 KB (tight), 32x16 matrix + 22 underglow = 534 LEDs, about 41-43 fps.
- Onboard PDM digital microphone exists and WLED AudioReactive is running (AGC gain 7.3x, UDP Sound Sync off). So audio response needs NO phone mic; the earlier idea of a phone-mic path is dropped.
- Levers, in order: (1) render quality in custom kernels (gamma, temporal dithering, 16-bit color math, no banding at low brightness); (2) audio: use FFT bands + beat/onset (not just volume), attack fast/decay slow envelopes; (3) cross-fades between kernels and palettes (blend over 0.5-1.5 s); (4) underglow = averaged matrix edge pixels; (5) frame pacing: hold stable 40+ fps, avoid kernels over 25 ms; (6) event overlays from live scoring; (7) physical: diffuser distance, black front layer for contrast, power headroom (maxpwr 1800/1300 already set).
- Constraints: heap 42 KB limits new buffers (cross-fade needs a second frame buffer of 512x3 bytes = 1.5 KB, fine); every firmware change needs flash plan + rollback (g56 current, g26/g28 rollback).

## CORRECTION 2026-11-22 (read firmware source usermod_cur.cpp + live cfg): most "new" Matrix ideas already exist
- Already built in g56: kernel cross-fade (variantMix), 16-bit gamma temporal dithering with carried rounding error (ditherOut, LUT gamma 2.2), underglow sampled from the matrix field around the perimeter (perimeterCoord22 + fieldColor), pacing guard/quarantine, generative layer, audio pulses (bassPulse/midPulse, UV beat flash), ACE/WIN celebration triggered from the feed, native text/score overlays.
- Live measurements (cart All off, 2026-11-22 03:10 UTC): 40-42 fps steady, free heap stable about 42.6 KB, no slow-kernel quarantine (mask 0), uptime monotonic. WLED color gamma 2.8 and brightness gamma on; transitions 700 ms; audio cfg squelch 4, gain 40, AGC mode 2, limiter on rise 20/fall 150.
- Hard constraint: g56 image 1,565,376 B vs 1,572,864 B OTA limit = 7,488 B headroom. Any firmware feature needs space freed first (more WLED_DISABLE_* flags) or must be tiny.
- Build loop exists on the Mac (W=~/g28_build/W, ~/pio_venv, env hbnf_elite_slim, ~12 s incremental) via agent/inbox scripts; agent_alive file last touched 2026-11-16, so confirm the Mac agent is running before relying on it. Source of truth for usermod: matrix_tuning/src/usermod_cur.cpp.
- Remaining real gaps: eyes-on review of look quality (owner), fps cap 42 vs kernel cost (kernels are 23-50 ms so a higher cap helps few), more flash headroom, per-kernel audio mapping, Mission Control polish.

## 2026-11-22 headroom build + Moods highlight
- Mac build agent confirmed alive (mac_exec_alive fresh; inbox is agent/mac_inbox, outputs agent/mac_outbox). Tree ~/g28_build/W, pio ~/pio_venv.
- New env hbnf_elite_slim2 (slim + WLED_DISABLE_MQTT, ESPNOW, ADALIGHT, LOXONE) builds the g56 source at 1,528,800 B = 44,064 B headroom (was 7,488). Candidate saved NOT flashed: elite_618wl_prep/src_g27/matrix_elite_g56_slim2_candidate.bin sha256 376a530a61b79523ac0e0578c2ed78618372a5e29dca86f1d4e65bf70f6d7881. Flash only when a feature needs the space (flash risk: Elite can fall into its own AP; re-enter HBNF-Cart Wi-Fi). Rollback g56 slim.
- Mission Control: active Mood remembered per phone (localStorage) and highlighted (js v57; backups app.js.pre_moodhl, index.html.pre_moodhl).
