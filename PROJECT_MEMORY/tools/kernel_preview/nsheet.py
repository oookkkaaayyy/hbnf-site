import subprocess,numpy as np
from PIL import Image,ImageDraw
import importlib.util
exec(open('ae.py').read().split("S=6;res")[0])
S=6;W=32*S;H=16*S
nm=["Aurora_Curtains","Ripple_Interference","Ember_Drift","Orbit_Petals"]
def img(f):
    im=Image.new('RGB',(W,H),(6,6,6));dr=ImageDraw.Draw(im)
    for y in range(16):
        for x in range(32):
            r,g,b=[int(v) for v in f[y,x]];dr.ellipse([x*S,y*S,x*S+S-2,y*S+S-2],fill=(r,g,b))
    return im
sh=Image.new('RGB',(4*W+30,4*(H+16)),(20,20,24));dr=ImageDraw.Draw(sh)
for j,k in enumerate(range(28,32)):
    d=subprocess.run(["./h2",str(k),"400"],capture_output=True,env={"ALL":"1"}).stdout
    a=np.frombuffer(d,np.uint8).reshape(400,16,32,3).astype(float)
    luma=(a*[.3,.59,.11]).sum(-1);mot=np.abs(np.diff(luma,axis=0)).mean()
    print(nm[j],"mean%.0f cov%.2f clip%.2f motion%.2f p95 %.0f"%(luma.mean(),(luma>20).mean(),(a.max(-1)>=250).mean(),mot,np.percentile(a.max(-1),95)))
    dr.text((0,j*(H+16)),nm[j]+"  t=3s | 6s | 9s | 12s",fill=(255,255,255))
    for q,fr in enumerate([90,180,270,390]): sh.paste(img(a[fr]),(q*(W+4),j*(H+16)+13))
sh.save('new_sheet.png')
