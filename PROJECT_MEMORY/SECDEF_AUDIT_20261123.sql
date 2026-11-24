-- B5 read-only audit result 2026-11-23 (HBNF project phcpbvuqibyarpfrftgx). NOT EXECUTED. Needs Andrew's approval (earlier revokes were classifier-denied).
-- Anon-executable SECURITY DEFINER in public: 24, same set as LEDGER section 0. Intentional: arcade_* (secret-gated admin), hbnf_oneoff_* (secret-gated), save_league_state, season_standings, glow_event_public, feeds.
-- FINDING 1 (medium): hbnf_cart_bridge_report_v1 has NO secret check; any anon caller can overwrite observed cart state. Caller is the cart bridge (service/anon?). Verify caller key before revoking.
-- FINDING 2 (low): arcade_register / arcade_submit are open by design (device id, rate limit 4 s, score caps); spam can create pending players.
-- FINDING 3 (info): hbnf_oneoff_tag_apply and hbnf_save_league_state_v1 use empty search_path (good); all others pin search_path.
-- Remediation for finding 1 (rollback: grant execute on function public.hbnf_cart_bridge_report_v1(jsonb,jsonb,bigint) to anon, authenticated;):
revoke execute on function public.hbnf_cart_bridge_report_v1(jsonb,jsonb,bigint) from anon, authenticated, public;
grant execute on function public.hbnf_cart_bridge_report_v1(jsonb,jsonb,bigint) to service_role;
-- Only apply after confirming the Opal bridge calls it with the service key; otherwise add a p_secret check like hbnf_oneoff_*.
