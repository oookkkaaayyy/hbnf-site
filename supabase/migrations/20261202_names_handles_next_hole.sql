-- Names: UDisc handles resolve to league names in the one resolver. Live map: per-player next hole.
-- 1. Every known UDisc handle (and display names seen) becomes an alias in the only name table.
do $a$
declare al jsonb; k text; v text; n text;
begin
 select coalesce(state_json#>'{glow,playerAliases}','{}'::jsonb) into al from league_state where id=1;
 for k,v in select * from jsonb_each_text('{"geebs37": "alex jewell", "ookkaayy": "andrew", "benbenson": "ben benson", "shwillybill": "bill", "carlos88": "carlos celio", "chanceboyer": "chance", "bigchrisdgc": "chris", "clarkzor": "clark", "darealdavis": "derrell davis", "drjfuu": "dylan", "discdrive17": "erik", "mrfox1": "fox", "twodiscs": "frank", "theharlz": "harley", "henrysussman562": "henry sussman", "flayvorz": "ian", "jspong27": "james", "jasonmintzer": "jason", "jaybae": "jayden", "discodouglas": "jb", "itswheeliejim": "jim", "pepe562": "jose salcedo", "zimgirdib": "karl", "kyuen815": "keoki", "bogeybillbrasky": "kyle", "menglerfish": "marc", "thetek": "matt l.", "mcslims": "matt s.", "jerrymurphy888": "jerry", "floateeboatee": "nicholas", "nolanti": "nolan", "quiotee": "quiotee", "rcflores7": "robert flores", "cmhyland": "robert hyland", "rusteezy": "rusty", "scottygood": "scotty", "sapaniag": "sebastian", "maman88": "yang", "nutzak": "zak"}'::jsonb) loop
  if exists(select 1 from jsonb_object_keys(al) x where lower(x)=k) then continue; end if;
  n:=public.hbnf_league_name(v); if n=lower(n) then n:=initcap(n); end if;
  al:=al||jsonb_build_object(k,n);
 end loop;
 al:=al||jsonb_build_object('MrTek','Matt','mrtek','Matt');
 update league_state set state_json=jsonb_set(state_json,'{glow,playerAliases}',al) where id=1;
end $a$;

-- 2. Most recently entered hole (1-based): among newly filled holes, the end of the run in play order.
create or replace function public.hbnf_oneoff_last(p_old jsonb, p_new jsonb, p_prev int) returns int language sql immutable set search_path to 'public' as $f$
 with s as (select i::int-1 i, jsonb_typeof(v)='number' f from jsonb_array_elements(coalesce(p_new,'[]'::jsonb)) with ordinality t(v,i)),
 n as (select count(*)::int n from s),
 c as (select s.i, s.f, coalesce((select not x.f from s x where x.i=(s.i+1)%(select n from n)),true) edge
       from s where s.f and (p_prev is null or p_old is null or jsonb_typeof(p_old->s.i) is distinct from 'number'))
 select coalesce((select i+1 from c order by edge desc, i desc limit 1),
   case when exists(select 1 from s where s.i=p_prev-1 and s.f) then p_prev end) $f$;

-- 3. Ingest: handle first, then display name. Handles never stored; members hold league names only.
create or replace function public.hbnf_oneoff_ingest(p_secret text, p_id bigint, p_rows jsonb, p_signature text, p_error text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare al jsonb; mapped jsonb:='[]'::jsonb; allc boolean; r hbnf_oneoff_rounds; e jsonb; m text; h text; i int; nm text; names jsonb; old jsonb; prev int; lst int; at_ text; learn jsonb:='{}'::jsonb;
begin
 if not _oneoff_ok(p_secret) then return jsonb_build_object('error','unauthorized'); end if;
 select * into r from hbnf_oneoff_rounds where id=p_id and status='active';
 if r.id is null then return jsonb_build_object('ok',false,'reason','not_active'); end if;
 if p_error is not null then update hbnf_oneoff_rounds set last_error=left(p_error,300),last_fetch_at=now() where id=p_id; return jsonb_build_object('ok',true); end if;
 select coalesce(state_json#>'{glow,playerAliases}','{}'::jsonb) into al from league_state where id=1;
 for e in select value from jsonb_array_elements(coalesce(p_rows,'[]'::jsonb)) loop
  names:='[]'::jsonb; i:=0;
  for m in select jsonb_array_elements_text(e->'members') loop
   h:=lower(btrim(coalesce(e->'handles'->>i,''))); i:=i+1; nm:=null;
   if h<>'' then select btrim(value) into nm from jsonb_each_text(al) where lower(btrim(key))=h limit 1; end if;
   if nm is null then nm:=public.hbnf_league_name(m);
   elsif lower(btrim(m))<>lower(nm) and not exists(select 1 from jsonb_each_text(al) where lower(btrim(key))=lower(btrim(m)) or lower(btrim(value))=lower(btrim(m))) then
    learn:=learn||jsonb_build_object(btrim(m),nm);
   end if;
   names:=names||to_jsonb(nm);
  end loop;
  old:=null;
  select x into old from jsonb_array_elements(coalesce(r.rows,'[]'::jsonb)) x
   where (select jsonb_agg(public.hbnf_league_name(y)) from jsonb_array_elements_text(x->'names') y)=names limit 1;
  prev:=(old->>'last')::int;
  lst:=public.hbnf_oneoff_last(old->'scores',e->'scores',prev);
  at_:=case when old is not null and lst is not distinct from prev then old->>'at' else to_char(clock_timestamp() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') end;
  mapped:=mapped||jsonb_build_array((e-'handles')||jsonb_build_object('names',names,'members',names,'last',lst,'at',at_));
 end loop;
 if learn<>'{}'::jsonb then update league_state set state_json=jsonb_set(state_json,'{glow,playerAliases}',al||learn) where id=1; end if;
 allc:=jsonb_array_length(mapped)>0 and not exists(select 1 from jsonb_array_elements(mapped) x where coalesce((x->>'completed')::int,0)<18);
 update hbnf_oneoff_rounds set last_change_at=case when signature is distinct from p_signature then now() else last_change_at end,rows=mapped,signature=p_signature,last_error=null,last_fetch_at=now(),
   complete_since=case when allc then coalesce(case when signature is not distinct from p_signature then complete_since end,now()) else null end where id=p_id;
 return jsonb_build_object('ok',true,'complete',allc);
end $f$;

-- 4. Status and Matrix feed use the hole after the latest entry.
do $m$ declare d text; begin
 select pg_get_functiondef('public.hbnf_oneoff_status()'::regprocedure) into d;
 if position('''players''' in d)=0 then execute replace(d,'''teams'',n,', $x$'players',(select coalesce(jsonb_agg(jsonb_build_object('names',x->'names','next',(x->>'last')::int % greatest(jsonb_array_length(x->'scores'),1)+1,'completed',(x->>'completed')::int,'at',x->>'at') order by x->>'at' desc nulls last),'[]'::jsonb) from jsonb_array_elements(r.rows) x),
  'teams',n,$x$); end if;
 select pg_get_functiondef('public.hbnf_oneoff_feed()'::regprocedure) into d;
 execute replace(d,'''HOLE ''||(minh+1)', $x$'HOLE '||coalesce((select (x->>'last')::int % greatest(jsonb_array_length(x->'scores'),1)+1 from jsonb_array_elements(r.rows) x where x->>'last' is not null order by x->>'at' desc limit 1),minh+1)$x$);
end $m$;
