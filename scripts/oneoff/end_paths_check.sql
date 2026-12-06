-- Proves every one-off round end path. Read-only (the DO block rolls back by raising). Run in the Supabase SQL editor or MCP.
-- Part 1: end rule. Every row must show pass = true.
with t(name,j,expect) as (values
 ('fresh active', jsonb_build_object('status','active','started_at',now()-interval '5 min','last_change_at',now()-interval '1 min','last_fetch_at',now(),'signature','s'), null),
 ('all 18 done 3 min', jsonb_build_object('status','active','started_at',now()-interval '2 hours','last_change_at',now()-interval '3 min','complete_since',now()-interval '3 min','last_fetch_at',now(),'signature','s'), 'complete'),
 ('all 18 done 1 min', jsonb_build_object('status','active','started_at',now()-interval '2 hours','last_change_at',now()-interval '1 min','complete_since',now()-interval '1 min','last_fetch_at',now(),'signature','s'), null),
 ('no score 31 min', jsonb_build_object('status','active','started_at',now()-interval '1 hour','last_change_at',now()-interval '31 min','last_fetch_at',now(),'signature','s'), 'idle'),
 ('zero scores 31 min', jsonb_build_object('status','active','started_at',now()-interval '31 min','last_fetch_at',now(),'signature','s'), 'idle'),
 ('card never readable 4 min', jsonb_build_object('status','active','started_at',now()-interval '5 min','error_since',now()-interval '4 min','last_fetch_at',now()), 'udisc_missing'),
 ('udisc errors 16 min', jsonb_build_object('status','active','started_at',now()-interval '20 min','last_change_at',now()-interval '5 min','error_since',now()-interval '16 min','last_fetch_at',now(),'signature','s'), 'udisc_error'),
 ('udisc errors 5 min', jsonb_build_object('status','active','started_at',now()-interval '20 min','last_change_at',now()-interval '5 min','error_since',now()-interval '5 min','last_fetch_at',now(),'signature','s'), null),
 ('never polled 21 min', jsonb_build_object('status','active','started_at',now()-interval '21 min','last_change_at',now()-interval '1 min','signature','s'), 'no_poll'),
 ('poller dead 21 min', jsonb_build_object('status','active','started_at',now()-interval '1 hour','last_change_at',now()-interval '1 min','last_fetch_at',now()-interval '21 min','signature','s'), 'no_poll'),
 ('6h cap', jsonb_build_object('status','active','started_at',now()-interval '7 hours','last_change_at',now()-interval '1 min','last_fetch_at',now(),'signature','s'), 'max_age'),
 ('manual End', jsonb_build_object('status','ended','end_reason','manual'), 'manual'),
 ('UDisc finished', jsonb_build_object('status','ended','end_reason','udisc_finished'), 'udisc_finished'))
select name, public._hbnf_oneoff_end_reason(jsonb_populate_record(null::public.hbnf_oneoff_rounds, j)) got, expect,
 public._hbnf_oneoff_end_reason(jsonb_populate_record(null::public.hbnf_oneoff_rounds, j)) is not distinct from expect pass from t;

-- Part 2: site (hbnf_oneoff_status), Matrix (hbnf_matrix_feed_v2), closer, manual End, superseded. Expect the RESULT line:
-- idle: false|idle|true|false|1  fresh: true|HOLE 4|false  end: false|manual  super: superseded
do $$ declare s jsonb; f jsonb; v jsonb; c jsonb; x text; r1 bigint;
 sc constant jsonb:='[{"names":["Test"],"members":["Test"],"rel":-1,"last":3,"rank":"1","scores":[3,2,2,3,null,null,null,null,null,null,null,null,null,null,null,null,null,null],"completed":4,"at":"2026-12-06T00:00:00Z"}]';
begin
 insert into hbnf_oneoff_rounds(event_id,event_url,tag_round,status,started_at,last_change_at,last_fetch_at,rows,signature)
  values('scorecard_checkcheckcheck01','x',false,'active',now()-interval '50 min',now()-interval '40 min',now(),sc,'t');
 s:=hbnf_oneoff_status(); f:=hbnf_oneoff_feed(); v:=hbnf_matrix_feed_v2(); c:=hbnf_oneoff_close_stale();
 x:='idle: '||(s->>'active')||'|'||(s->>'end_reason')||'|'||(f is null)||'|'||(v->>'active')||'|'||(c->>'ended');
 insert into hbnf_oneoff_rounds(event_id,event_url,tag_round,status,started_at,last_change_at,last_fetch_at,rows,signature)
  values('scorecard_checkcheckcheck02','x',false,'active',now()-interval '20 min',now()-interval '2 min',now(),sc,'t') returning id into r1;
 s:=hbnf_oneoff_status(); v:=hbnf_matrix_feed_v2(); c:=hbnf_oneoff_close_stale();
 x:=x||'  fresh: '||(s->>'active')||'|'||(v->'entries'->>0)||'|'||((c->>'ended')<>'0');
 perform hbnf_oneoff_end((select o.v from hbnf_oneoff_secret o where o.k='rpc'));
 s:=hbnf_oneoff_status(); x:=x||'  end: '||(s->>'active')||'|'||(s->>'end_reason');
 insert into hbnf_oneoff_rounds(event_id,event_url,tag_round,status,started_at,last_fetch_at,rows) values('scorecard_checkcheckcheck03','x',false,'active',now(),now(),'[]');
 insert into hbnf_oneoff_rounds(event_id,event_url,tag_round,status,started_at,last_fetch_at,rows) values('scorecard_checkcheckcheck04','x',false,'active',now(),now(),'[]');
 x:=x||'  super: '||coalesce((select public._hbnf_oneoff_end_reason(t) from hbnf_oneoff_rounds t where event_id='scorecard_checkcheckcheck03'),'NULL');
 raise exception 'RESULT %', x;
end $$;
