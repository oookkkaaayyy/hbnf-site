"""Render actual RGB frame outputs from scene_samples.swift. Requires Pillow."""
import sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
src,out=Path(sys.argv[1]),Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
# Discovered from the .rgb files actually produced by scene_samples.swift (SceneChoice.allCases),
# so this sheet always reflects the full current repertoire, not a stale hardcoded list.
baseline={'flow','prism','orbit'}
names=sorted((p.stem for p in src.glob('*.rgb')), key=lambda n:(n not in baseline,n))
raw={n:(src/f'{n}.rgb').read_bytes() for n in names}
assert all(len(v)==900*1536 for v in raw.values())
try: font=ImageFont.truetype('DejaVuSans.ttf',15);title=ImageFont.truetype('DejaVuSans-Bold.ttf',18)
except OSError: font=ImageFont.load_default();title=font
lut=bytes(round((i/255)**.62*255) for i in range(256))
cols=3;rows=-(-len(names)//cols)
def sheet(i):
    im=Image.new('RGB',(750,70+rows*136),'#101316');d=ImageDraw.Draw(im)
    d.text((18,12),'HBNF | native Matrix scenes, synthetic audio',font=title,fill='#eeeeee')
    d.text((18,38),'32 x 16 logical pixels | preview gamma only | not cart footage',font=font,fill='#bfc4c8')
    for j,n in enumerate(names):
        x=18+j%cols*244;y=70+j//cols*136
        img=Image.frombytes('RGB',(32,16),raw[n][i*1536:(i+1)*1536].translate(lut)).resize((224,112),Image.Resampling.NEAREST)
        im.paste(img,(x,y));d.text((x,y+114),n.title()+('  (baseline)' if n in baseline else ''),font=font,fill='#eeeeee')
    return im
sheet(860).save(out/'HBNF-matrix-scene-preview.png')
frames=[sheet(i) for i in range(0,900,15)]
frames[0].save(out/'HBNF-matrix-scene-preview.gif',save_all=True,append_images=frames[1:],duration=100,loop=0,optimize=True)
