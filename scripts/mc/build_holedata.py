#!/usr/bin/env python3
# Builds holedata.js (window.HBD) from Layout Builder data. usage: build_holedata.py <hbnf-holes dir> <out.js>
import json,sys
d=sys.argv[1]; g=json.load(open(d+'/studio/geo.json')); e=json.load(open(d+'/hole_encyclopedia.json'))
used=set(); H={}
for k,h in g['holes'].items():
    if h.get('p') and h.get('b') and h.get('par') and h.get('d') is not None:
        H[k]=[h['p'],h['b'],h['par'],round(h['d']),round(h.get('pred',0),2)]; used|={h['p'],h['b']}
keys=sorted(used); ix={k:i for i,k in enumerate(keys)}
N=[[round(g['nodes'][k][0],6),round(g['nodes'][k][1],6)] for k in keys]
H={k:[ix[v[0]],ix[v[1]]]+v[2:] for k,v in H.items()}
seq={}; S={}
for h in e['holes']:
    s=h.get('stats') or {}
    S[h['hole_id']]=[h.get('label'),s.get('team_holes',0),s.get('avg_strokes'),s.get('avg_rel_par'),s.get('birdie_pct'),s.get('par_pct'),round((s.get('bogey_pct') or 0)+(s.get('double_plus_pct') or 0),1),s.get('aces',0),s.get('difficulty_rank'),s.get('difficulty_of'),h.get('times_in_layouts'),s.get('rounds_scored')]
    for o in h.get('occurrences',[]): seq.setdefault(o['event_date'],{})[o['layout_hole']]=[h['hole_id'],o['par']]
import os
pf=d+'/studio/position_stats.json'
if os.path.exists(pf):
    for k,v in json.load(open(pf)).items():
        a=v.get('a')
        if a and k in S:
            S[k][2]=a['avg'];S[k][3]=a['rel'];S[k][4]=a['bird'];S[k][6]=a['bog'];S[k][5]=round(max(0,100-a['bird']-a['bog']),1)
L={dt:[v[i] for i in range(1,19)] for dt,v in seq.items() if all(i in v for i in range(1,19))}
need={x[0] for v in L.values() for x in v}
open(sys.argv[2],'w').write('window.HBD='+json.dumps({'n':N,'h':H,'L':L,'S':{k:v for k,v in S.items() if k in need or k in H},'K':keys},separators=(',',':'))+';\n')
