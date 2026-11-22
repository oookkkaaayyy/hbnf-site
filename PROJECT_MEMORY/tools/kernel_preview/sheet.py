import subprocess,sys
from PIL import Image,ImageDraw
S=8
def frame(k,n):
    d=subprocess.run(['./h',str(k),str(n)],capture_output=True).stdout
    im=Image.new('RGB',(32*S,16*S),(8,8,8));dr=ImageDraw.Draw(im)
    for y in range(16):
        for x in range(32):
            r,g,b=d[(y*32+x)*3:(y*32+x)*3+3]
            dr.ellipse([x*S+1,y*S+1,x*S+S-2,y*S+S-2],fill=(r,g,b))
    return im
names="CK3 BigCal ParamWater Blobs5 PolarWaves Zoom2 CK4 CK6 Water Blobs4 CK5 Spiralus2 HotBlob Cal3 Waves ChasingSp RotBlob CenterField DistExp Lava1 Cal2 Yves Scaledemo Zoom CK Blobs3 SM5 Exp10".split()
for part,(a,b) in enumerate([(0,14),(14,28)]):
    W=2*(32*S*2+30);H=7*(16*S+22)
    sh=Image.new('RGB',(W,H),(20,20,24));dr=ImageDraw.Draw(sh)
    for i,k in enumerate(range(a,b)):
        cx=(i%2)*(32*S*2+30);cy=(i//2)*(16*S+22)
        dr.text((cx+4,cy+2),f"{k} {names[k]}",fill=(255,255,255))
        sh.paste(frame(k,150),(cx,cy+14));sh.paste(frame(k,520),(cx+32*S+6,cy+14))
    sh.save(f'sheet{part}.png')
