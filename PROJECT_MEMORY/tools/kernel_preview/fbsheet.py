import subprocess,numpy as np
from PIL import Image,ImageDraw
S=6;W=32*S;H=16*S
def img(f):
    im=Image.new('RGB',(W,H),(6,6,6));dr=ImageDraw.Draw(im)
    for y in range(16):
        for x in range(32):
            r,g,b=[int(v) for v in f[y,x]];dr.ellipse([x*S,y*S,x*S+S-2,y*S+S-2],fill=(r,g,b))
    return im
labs=["124 bpm, punchy","140 bpm, fast/dense","90 bpm, slow/soft kicks"]
args=[("124",0),("140",1),("90",2)]
sh=Image.new('RGB',(4*W+12,3*(H+16)),(20,20,24));dr=ImageDraw.Draw(sh)
for j,(bpm,sec) in enumerate(args):
    d=subprocess.run(["./fbh","420",bpm,str(sec)],capture_output=True).stdout
    a=np.frombuffer(d,np.uint8).reshape(420,16,32,3).astype(float)
    luma=(a*[.3,.59,.11]).sum(-1);print(labs[j],"mean%.0f cov%.2f clip%.2f motion%.2f"%(luma[60:].mean(),(luma[60:]>20).mean(),(a[60:].max(-1)>=250).mean(),np.abs(np.diff(luma[60:],axis=0)).mean()))
    dr.text((0,j*(H+16)),labs[j]+"  frames @3s,5s,8s,12s",fill=(255,255,255))
    for q,fr in enumerate([90,150,240,400]): sh.paste(img(a[fr]),(q*(W+4),j*(H+16)+13))
sh.save('fb_sheet.png')
