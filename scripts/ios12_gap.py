#!/usr/bin/env python3
"""iOS 12 Safari has no flex gap. Appends (or refreshes) a margin fallback block, active only where inset is unsupported
(the same Safari versions), for every flex rule with gap. Usage: scripts/ios12_gap.py mc_v3/site/arcade.css"""
import re,sys
M0='/* ios12-gap:start */';M1='/* ios12-gap:end */'
def gen(src):
  t=re.sub(r'/\*.*?\*/','',src,flags=re.S);out=[]
  def walk(txt,media=None):
    i=0
    while True:
      j=txt.find('{',i)
      if j<0:return
      sel=txt[i:j].strip();d=0;k=j
      while True:
        d+=txt[k]=='{';d-=txt[k]=='}'
        if d==0 and txt[k]=='}':break
        k+=1
      body=txt[j+1:k]
      if sel.startswith('@media'):walk(body,sel)
      elif not sel.startswith('@') and re.search(r'display:\s*(inline-)?flex',body):
        g=re.search(r'(?:^|;)\s*gap:([^;!}]+)',body)
        if g:
          g=g.group(1).split();col='flex-direction:column' in body;v=g[0] if col else (g[1] if len(g)>1 else g[0])
          sels=[x.strip() for x in sel.split(',') if not re.search(r':(has|is|where|focus-visible)\b',x)]
          if sels and v not in('0','0px'):
            r=','.join(x+'>*+*' for x in sels)+'{'+('margin-top' if col else 'margin-left')+':'+v+'}'
            out.append(' '+(media+'{'+r+'}' if media else r))
      i=k+1
  walk(t);return out
p=sys.argv[1];s=open(p).read()
s=re.sub(re.escape(M0)+r'.*?'+re.escape(M1)+r'\n?','',s,flags=re.S)
extra=[' .qx i+i{margin-left:3px}.qx span{margin-left:.5em}'] if 'arcade.css' in p else []
s=s.rstrip('\n')+'\n'+M0+'\n@supports not (inset:0){\n'+'\n'.join(gen(s)+extra)+'\n}\n'+M1+'\n'
open(p,'w').write(s)
