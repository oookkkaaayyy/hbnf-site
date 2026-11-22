import subprocess,numpy as np
from PIL import Image,ImageDraw
names="CK3 BigCal ParamWater Blobs5 PolarWaves Zoom2 CK4 CK6 Water Blobs4 CK5 Spiralus2 HotBlob Cal3 Waves ChasingSp RotBlob CenterField DistExp Lava1 Cal2 Yves Scale1 Zoom CK Blobs3 SM5 Exp10".split()
N=300;DT=0.033;TARGET=150.0;LO,HI=0.6,3.0;KNEE=225.0
def ae(a):
    g=1.0;out=np.empty_like(a);gs=[]
    for i,f in enumerate(a):
        m=f.max(-1);p=np.percentile(m,95);des=min(HI,max(LO,TARGET/max(p,1)))
        tau=0.3 if des<g else 3.0
        g+=(des-g)*(1-np.exp(-DT/tau));gs.append(g)
        x=f*g;mx=x.max(-1,keepdims=True)
        c=np.where(mx>KNEE,KNEE+(255-KNEE)*np.tanh((mx-KNEE)/(255-KNEE)),mx)
        out[i]=x*np.where(mx>0,c/np.maximum(mx,1e-6),1)
    return out,np.array(gs)
S=6;res={}
for k in range(28):
    d=subprocess.run(["./h",str(k),str(N)],capture_output=True,env={"ALL":"1"}).stdout
    a=np.frombuffer(d,np.uint8).reshape(N,16,32,3).astype(float)
    b,g=ae(a);res[k]=(a,b)
    pa=np.percentile(a.max(-1),95);pb=np.percentile(b[100:].max(-1),95)
    print(f"{k:2d} {names[k]:12s} p95 {pa:5.0f}->{pb:5.0f} gain end {g[-1]:.2f} clip>=250 {(a.max(-1)>=250).mean():.2f}->{(b.max(-1)>=250).mean():.2f}")
def img(f):
    im=Image.new('RGB',(32*S,16*S),(6,6,6));dr=ImageDraw.Draw(im)
    for y in range(16):
        for x in range(32):
            r,g,b=[int(v) for v in f[y,x]];dr.ellipse([x*S,y*S,x*S+S-2,y*S+S-2],fill=(r,g,b))
    return im
W=32*S;H=16*S
sh=Image.new('RGB',(4*W+30,28*(H+16)//2+10),(20,20,24));dr=ImageDraw.Draw(sh)
for k in range(28):
    cx=(k%2)*(2*W+14);cy=(k//2)*(H+16)
    dr.text((cx,cy),f"{k} {names[k]}  raw | auto-exposed",fill=(255,255,255))
    a,b=res[k];sh.paste(img(a[250]),(cx,cy+13));sh.paste(img(b[250]),(cx+W+4,cy+13))
sh.save('ae_sheet.png');print(sh.size)
