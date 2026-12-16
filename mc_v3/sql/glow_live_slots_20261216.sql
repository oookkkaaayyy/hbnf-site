-- Unified operations: explicit per-team score-slot feed for the live Glow map.
-- Gives the client the same layout-indexed slot arrays scoreSlots()/scoreProgress()
-- (mc_v3/site/holemap.js) already validate, instead of the external board worker's
-- single aggregate "thru" count, which cannot tell a shotgun-start team's actual
-- next hole or whether every card still using a shared pad/basket has cleared it.
-- Read-only, public STABLE function, same grant pattern and staleness window
-- (60 min) as hbnf_matrix_feed_v2. No new table, no write path, no secrets.
create or replace function public.hbnf_glow_live_slots_v1(p_date text default null)
returns jsonb
language plpgsql
stable
set search_path to 'public', 'pg_catalog'
as $function$
declare
  root jsonb; upd timestamptz; d text := coalesce(p_date, to_char(now() at time zone 'America/Los_Angeles', 'YYYY-MM-DD'));
  wk jsonb; n int; teams jsonb;
begin
  select state_json, updated_at into root, upd from public.league_state where id = 1;
  if root is null then return jsonb_build_object('active', false); end if;
  if upd < now() - interval '60 minutes' then return jsonb_build_object('active', false); end if;
  wk := root #> array['glow', 'weeks', d];
  if wk is null or jsonb_typeof(wk -> 'players') <> 'array' then return jsonb_build_object('active', false); end if;
  n := jsonb_array_length(coalesce(wk #> array['scorecardText', 'holePars'], '[]'::jsonb));
  if n < 1 then n := 18; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'pid', p ->> 'id',
      'nm', left(btrim(regexp_replace(regexp_replace(regexp_replace(btrim(coalesce(p ->> 'name', '')), '\s*/\s*', '/', 'g'), '[^A-Za-z0-9 .\-/?$'']', '', 'g'), '\s+', ' ', 'g')), 50),
      'scores', (
        select coalesce(jsonb_agg(case when s ~ '^[1-9][0-9]?$' then to_jsonb(s::int) else 'null'::jsonb end order by i), '[]'::jsonb)
        from generate_series(0, n - 1) i
        left join lateral (select (case when jsonb_typeof(p -> 'scores') = 'array' then p -> 'scores' -> i else null end) #>> '{}' as s) q on true
      )
    ) order by o), '[]'::jsonb)
    into teams
    from jsonb_array_elements(wk -> 'players') with ordinality t(p, o)
    where not coalesce((p ->> 'removed')::boolean, false) and btrim(coalesce(p ->> 'name', '')) <> '';
  return jsonb_build_object('active', true, 'date', d, 'n', n, 'revision', upd::text, 'teams', coalesce(teams, '[]'::jsonb));
end
$function$;

grant execute on function public.hbnf_glow_live_slots_v1(text) to anon, authenticated, service_role;
