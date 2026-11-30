import json,collections,math,re
R=json.load(open('resolved.json'));P=json.load(open('positions.json'))
ACT=P['active']
tg={h['n']:{t['id']:t['letter'] for t in h['targets']} for h in P['holes']}
ds=sorted(R);T=len(ds)
exact=lambda pad:bool(re.match(r'^pad:(main|short|long)-\d+$',pad))
# observation costs per hole/date
obs={n:[collections.defaultdict(float) for _ in ds] for n in range(1,19)}
seen={n:[False]*T for n in range(1,19)}
for ti,d in enumerate(ds):
    for k,v in R[d].items():
        if 'hn' not in v: continue
        n=v['hn'];st=v['st'];pids=tg[n];c=obs[n][ti];seen[n][ti]=True
        if st in('verified','distance-best'):
            w=6 if st=='verified' else 3
            for p in pids: c[p]+= 0 if p==v['pid'] else w
        elif st=='ambiguous':
            amb={p for L,p in v['amb']}
            for p in pids: c[p]+= 0 if p in amb else 6
        else: # no-match / n/a
            cd={p:x for L,p,x in v.get('cand',[])}
            sc=6 if exact(v['pad']) else 20
            cap=8 if exact(v['pad']) else 4
            if st=='n/a' or not cd: continue
            for p in pids: c[p]+=min(cap,cd.get(p,999)/sc)
# batch evidence per gap: holes with a verified pid known on both sides that differ
def known(n,ti):
    s={p for p,x in obs[n][ti].items() if x==0}
    return s if 0<len(s)<len(tg[n]) and min(obs[n][ti].values())==0 and sum(1 for x in obs[n][ti].values() if x==0)==1 else None
chg=[0]*(T-1);tot=[0]*(T-1)
last={}
for n in range(1,19):
    prev=None
    for ti in range(T):
        k=known(n,ti)
        if k:
            if prev is not None and prev[0]==ti-1:
                tot[ti-1]+=1
                if k!=prev[1]: chg[ti-1]+=1
            prev=(ti,k)
pg=[(chg[g]+0.3)/(tot[g]+1) for g in range(T-1)]
print('gap change rate',[(ds[g+1][2:],chg[g],tot[g]) for g in range(T-1)])
res={}
for n in range(1,19):
    S=list(tg[n]);m=len(S)
    # forward-backward
    def tr(g,a,b):
        p=min(0.9,max(0.04,pg[g]));  # prob any change
        return (1-p) if a==b else p/(m-1)
    el=[[math.exp(-obs[n][t][s]) for s in S] for t in range(T)]
    al=[[0]*m for _ in range(T)];be=[[1]*m for _ in range(T)]
    for i in range(m): al[0][i]=el[0][i]/m
    z=sum(al[0]);al[0]=[x/z for x in al[0]]
    for t in range(1,T):
        for j in range(m): al[t][j]=el[t][j]*sum(al[t-1][i]*tr(t-1,S[i],S[j]) for i in range(m))
        z=sum(al[t]);al[t]=[x/z for x in al[t]]
    for t in range(T-2,-1,-1):
        for i in range(m): be[t][i]=sum(tr(t,S[i],S[j])*el[t+1][j]*be[t+1][j] for j in range(m))
        z=sum(be[t]);be[t]=[x/z for x in be[t]]
    for t in range(T):
        w=[al[t][i]*be[t][i] for i in range(m)];z=sum(w);w=[x/z for x in w]
        b=max(range(m),key=lambda i:w[i]);res[(n,ds[t])]=(S[b],w[b])
json.dump({f'{n}|{d}':v for (n,d),v in res.items()},open('recon.json','w'))
# apply
out=json.load(open('round_positions.json'));cnt=collections.Counter();chg_list=[]
for d in ds:
    for k,v in out['rounds'][d].items():
        if 'hn' not in v or v['st'] in('verified',) : continue
        n=v['hn'];p,pr=res[(n,d)]
        old=v['pid'];
        if v['st']=='n/a': continue
        v['pid']=p;v['letter']=tg[n][p];v['prob']=round(pr,2)
        v['st']='timeline' if pr>=0.6 else 'unclear'
        cnt[(v['st'])]+=1
        if old!=p: chg_list.append((d,k,n,v['st'],tg[n].get(old),tg[n][p],round(pr,2)))
print(cnt);print(len(chg_list))
for c in chg_list: print(c)
json.dump(out,open('round_positions2.json','w'),separators=(',',':'))
