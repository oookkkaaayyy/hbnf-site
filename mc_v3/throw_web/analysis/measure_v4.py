import numpy as np
# measure_v4 (Claude proposal, R13): stable replacements for the unstable list, tuned on 64 TechDisc clips (heavy pose). Same inputs as core3. Gate: stable_pct >= 90, n >= 20.
def _ang(a,b,c):
    u=a-b;v=c-b;n=np.linalg.norm(u)*np.linalg.norm(v)
    if n==0 or np.isnan(n):return np.nan
    return float(np.degrees(np.arccos(np.clip(np.dot(u,v)/n,-1,1))))
def core4(P,sh,hp,L,dr,K,bi,fps,wi,ei,si,side):
    m={}
    try:
        n=len(sh);nf=lambda t:max(1,int(round(t*fps)))
        def put(k,v):
            if v is None:return
            v=float(v)
            if not np.isnan(v):m[k+"_v4"]=round(v,3)
        def sm(a,j,h=1):
            blk=a[max(0,j-h):min(n,j+h+1)];blk=blk[~np.isnan(blk).any(axis=1)]
            return np.median(blk,axis=0) if len(blk) else np.array([np.nan,np.nan])
        def wmed(fn,lo,hi):
            v=[]
            for j in range(max(0,lo),min(n-1,hi)+1):
                try:x=fn(j)
                except Exception:continue
                if x is not None and not np.isnan(x):v.append(x)
            return float(np.median(v)) if len(v)>=2 else None
        w=P(wi);el=P(ei);s_=P(si);ix=P(19 if side=="left" else 20,0.3)
        L11,R12,L23,R24=P(11),P(12),P(23),P(24)
        a0,a1=K-nf(0.1),K
        # release-window height and elevation (as v3), throwing-side tilt (camera independent)
        put("wrist_h",wmed(lambda j:(sm(s_,j)[1]-sm(w,j)[1])/L,a0,a1))
        put("arm_elev_deg",wmed(lambda j:np.degrees(np.arctan2(sm(s_,j)[1]-sm(w,j)[1],abs(sm(w,j)[0]-sm(s_,j)[0]))),a0,a1))
        ts,os_=(R12,L11) if wi==16 else (L11,R12)
        def tilt(j):
            dx=abs(ts[j][0]-os_[j][0])
            if dx/L<0.15:return None
            return float(np.degrees(np.arctan2(ts[j][1]-os_[j][1],dx)))
        put("shoulder_tilt_thrw_deg",wmed(tilt,a0,a1))
        put("arm_ext",wmed(lambda j:np.linalg.norm(sm(w,j,2)-sm(s_,j,2))/L,K-nf(0.2),K))
        put("wrist_win_deg",wmed(lambda j:_ang(sm(el,j,2),sm(w,j,2),sm(ix,j,2)),K-nf(0.15),K))
        wid=lambda A,B,j:abs(sm(A,j,2)[0]-sm(B,j,2)[0])/L
        rs=np.nanmax([wid(L11,R12,j) for j in range(bi,K+1)] or [np.nan]);rh=np.nanmax([wid(L23,R24,j) for j in range(bi,K+1)] or [np.nan])
        op=lambda wd,ref:float(np.degrees(np.arccos(np.clip(wd/ref,0,1)))) if ref>0.05 else np.nan
        Kr=K-nf(0.15);half=nf(0.06)
        sr=wmed(lambda j:op(wid(L11,R12,j),rs),Kr-half,Kr+half);sb=wmed(lambda j:op(wid(L11,R12,j),rs),bi,bi+nf(0.1))
        if sr is not None and sb is not None:put("shoulder_open_deg",sr-sb)
        js=range(max(bi,K-nf(0.4)),K-nf(0.02)+1)
        d=np.array([op(wid(L11,R12,j),rs)-op(wid(L23,R24,j),rh) for j in js])
        if np.isfinite(d).sum()>4:put("hip_shoulder_sep_deg",np.nanmean(d))
        pts=np.array([sm(w,j,2) for j in range(max(0,K-nf(0.5)),K-nf(0.1)+1)]);pts=pts[~np.isnan(pts).any(axis=1)]
        if len(pts)>=8:
            kk=max(3,nf(0.08))|1
            ps=np.stack([np.convolve(np.pad(pts[:,i],(kk//2,kk//2),mode="edge"),np.ones(kk)/kk,mode="valid") for i in (0,1)],1)
            ch=ps[-1]-ps[0];cl=np.linalg.norm(ch)
            if cl>=0.1*L:
                perp=(ch[0]*(ps[:,1]-ps[0][1])-ch[1]*(ps[:,0]-ps[0][0]))/cl
                put("round_dev",np.max(np.abs(perp))/cl)
    except Exception as ex:
        m["_err"]=str(ex)[:80]
    return m
