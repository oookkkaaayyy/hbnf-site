import json,math,collections
B='/home/claude/local-roots/app/public/hbnf-holes/'
rp=json.load(open('round_positions.json'))['rounds'];P=json.load(open('positions.json'))
E_=json.load(open(B+'hole_encyclopedia.json'));G=json.load(open(B+'studio/geo.json'))
tg={h['n']:{t['id']:t for t in h['targets']} for h in P['holes']}
ACT={int(k):v for k,v in P['active'].items()}
# history from round positions
pid2L={(n,p):t['letter'] for n in tg for p,t in tg[n].items()}
hist={}
for n in range(1,19):
    seq=[]
    for d in sorted(rp):
        pids={v['pid'] for v in rp[d].values() if v.get('hn')==n and v.get('pid')}
        if len(pids)==1:
            p=next(iter(pids))
            if not seq or seq[-1][1]!=p: seq.append((d,p))
    hist[str(n)]=[{'from':d,'id':p,'letter':pid2L[(n,p)]} for d,p in seq]
P['history']=hist;json.dump(P,open('positions.json','w'),separators=(',',':'))
def hv(a,b):
    la=math.radians(a[0]);lb=math.radians(b[0]);dl=math.radians(b[1]-a[1]);dp=lb-la
    x=math.sin(dp/2)**2+math.cos(la)*math.cos(lb)*math.sin(dl/2)**2
    return 2*6371000*math.asin(math.sqrt(x))
SLOPE=1.0153/328.084
out={}
for h in E_['holes']:
    hid=h['hole_id'];occ=[o for o in h['occurrences'] if o.get('scored') and o.get('scores')]
    if not occ: continue
    hn=None;rec={}
    for o in occ:
        r=rp.get(o['event_date'],{}).get(str(o['layout_hole']))
        if r and r.get('hn') and r.get('pid'): hn=r['hn'];rec[id(o)]=r
    if not hn: continue
    g=G['holes'].get(hid)
    pn=G['nodes'].get(g['p']) if g else None
    c=ACT[hn];ct=tg[hn][c]
    def ln(t): return hv(pn[:2],(t['lat'],t['lon']))*3.28084 if pn else None
    lc=ln(ct)
    per=collections.defaultdict(lambda:[0,0.0]);W=SW=0;A=Bd=Bg=0;Wn=0;same=0
    for o in occ:
        r=rec.get(id(o))
        par=o['par']
        for s in o['scores']:
            if r:
                q=r['pid'];qt=tg[hn][q];L=r['letter'];per[L][0]+=1;per[L][1]+=s
                if q==c: w=1.0
                else:
                    dm=hv((qt['lat'],qt['lon']),(ct['lat'],ct['lon']));w=0.25+0.5*math.exp(-dm/20)
                if r['st'] in('timeline','unclear'): w*=0.5+0.5*r.get('prob',0.5)
                sa=s+(SLOPE*(lc-ln(qt)) if pn and q!=c else 0)
            else: w=0.5;sa=s
            if r and r['pid']==c: same+=w
            W+=w;A+=w*sa;Bd+=w*(s<par);Bg+=w*(s>par);Wn+=1
    if W<=0: continue
    pars=collections.Counter(o['par'] for o in occ);par=pars.most_common(1)[0][0]
    out[hid]={'pos':{L:[v[0],round(v[1]/v[0],3)] for L,v in per.items()},'cur':pid2L[(hn,c)],'a':{'n':Wn,'ne':round(W,1),'same':round(same/W,2),'avg':round(A/W,3),'rel':round(A/W-par,3),'bird':round(100*Bd/W,1),'bog':round(100*Bg/W,1)}}
json.dump(out,open('position_stats.json','w'),separators=(',',':'))
print(len(out));k=[x for x in out if len(out[x]['pos'])>1][:3]
for x in k:print(x,out[x])
