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
