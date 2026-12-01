-- Applied 2026-11-30 as migration hbnf_single_league_name_resolver.
create or replace function public.hbnf_league_name(p_raw text) returns text language plpgsql stable security definer set search_path to 'public' as $f$
declare g jsonb; al jsonb; clean text; k text; parts text[]; f text; li text; r text;
begin
 clean:=btrim(regexp_replace(coalesce(p_raw,''),'\s+',' ','g'));
 if clean='' then return ''; end if;
 k:=lower(ltrim(clean,'@'));
 select state_json->'glow' into g from league_state where id=1;
 al:=coalesce(g->'playerAliases','{}'::jsonb);
 select btrim(value) into r from jsonb_each_text(al) where lower(btrim(key))=k limit 1;
 if r is not null then return r; end if;
 with known as (
   select coalesce((select btrim(a.value) from jsonb_each_text(al) a where lower(btrim(a.key))=lower(btrim(v)) limit 1),btrim(v)) n
   from jsonb_each(coalesce(g->'weeks','{}'::jsonb)) w, jsonb_array_elements(coalesce(w.value->'players','[]'::jsonb)) p, unnest(array[p->>'partner1',p->>'partner2']) v
   where btrim(coalesce(v,''))<>''
   union select btrim(value) from jsonb_each_text(al))
 select n into r from known where lower(n)=k limit 1;
 parts:=string_to_array(clean,' ');
 if array_length(parts,1)<2 then return coalesce(r,clean); end if;
 f:=parts[1]; li:=upper(left(parts[array_length(parts,1)],1));
 select n into r from (select btrim(value) n from jsonb_each_text(al)) q where lower(n)=lower(f||' '||li) limit 1;
 if r is not null then return r; end if;
 f:=upper(left(f,1))||substr(f,2);
 if exists(select 1 from jsonb_each_text(al) a where lower(btrim(a.value))=lower(f)) then return f||' '||li; end if;
 return f;
end $f$;
create or replace function public.hbnf_league_names(p_names text[]) returns jsonb language sql stable security definer set search_path to 'public' as $f$
 select coalesce(jsonb_agg((select string_agg(public.hbnf_league_name(x),' & ' order by j) from regexp_split_to_table(n,'\s*[&/+]\s*') with ordinality s(x,j) where btrim(x)<>'') order by i),'[]'::jsonb)
 from unnest(p_names[1:80]) with ordinality t(n,i) $f$;
revoke all on function public.hbnf_league_name(text) from public;
revoke all on function public.hbnf_league_names(text[]) from public;
grant execute on function public.hbnf_league_names(text[]) to anon, authenticated, service_role;
-- hbnf_oneoff_ingest now maps member names with public.hbnf_league_name(m).
do $m$ declare d text; a text; begin
 select pg_get_functiondef('public.hbnf_oneoff_ingest(text,bigint,jsonb,text,text)'::regprocedure) into d;
 a:='coalesce(
      (select value from jsonb_each_text(al) where lower(btrim(key))=lower(btrim(m)) limit 1), btrim(m))';
 if position(a in d)>0 then execute replace(d,a,'public.hbnf_league_name(m)'); end if;
end $m$;
