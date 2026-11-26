# 2026-11-25 cart telemetry v1 and birdman alias

- Alias: league_state.state_json glow.playerAliases now maps birdman and Birdman to Jason. Current one-off round 5 corrected. Ingest (hbnf_oneoff_ingest) applies aliases to future rounds.
- Remote sound-response data: the Opal bridge uploads only a summary (mode, brightness, fps, uptime). Added a telemetry path.
- Supabase migration cart_telemetry_v1: hbnf_internal.cart_telemetry (id, at, row jsonb), hbnf_internal.cart_telemetry_flag (single row, until), RPC public.hbnf_cart_telemetry_v1(p_rows) (security definer, anon execute). Rows are stored only while the flag is on (flag expires by itself; set until=now()+interval to enable). Tested: insert works, flag off by default, test row removed.
- Opal side (NOT yet installed, Opal unreachable): work/opal_patch/telemetry/hbnf_telemetry.lua (samples Elite /json/state about 4 Hz: fft, flux, musical, fluxBpm, vol, lensLum, dkF, bpm, conf, kernel, rim, bar, allOff; uploads 20-row batches while enabled; polls the flag every 10 s otherwise), hbnf-telemetry.init, install_telemetry.command (run on the Mac at home network).
- Enable capture: update hbnf_internal.cart_telemetry_flag set until=now()+interval '30 minutes' where id=1;
- Rollback: /etc/init.d/hbnf-telemetry stop and disable on the Opal; drop table and function if abandoned.
- Retention: no automated deletion (owner rule); rows only accrue while the flag is on.
