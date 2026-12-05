# Checks the fake Elite's request log after bridge_sim (what the cart actually received).
import json,sys,urllib.request
port=sys.argv[1] if len(sys.argv)>1 else '18080'
L=json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/_log'))
B1,B2=770301,770302
def has(f):return any(f(e) for e in L)
fails=0
def ck(ok,w):
  global fails;print(('PASS ' if ok else 'FAIL ')+w);fails+=0 if ok else 1
ck(has(lambda e:e['o']=='ready' and e['i']==B1) and has(lambda e:e['o']=='ready' and e['i']==B2),'cart got ready from both ids')
p1=[int(e['q']['t']) for e in L if e['o']=='in' and e['i']==B1 and 't' in e['q'] and e['s']['g']==2]
p2=[int(e['q']['t']) for e in L if e['o']=='in' and e['i']==B2 and 't' in e['q'] and e['s']['g']==2]
ck(p1 and min(p1)==0,'pong player 1 paddle moved up to the top (t=0), %d updates'%len(p1))
ck(p2 and max(p2)==15,'pong player 2 paddle moved down to the bottom (t=15), %d updates'%len(p2))
ck(has(lambda e:e['o']=='exit' and e['i']==B1),'Home sent exit')
tt=[e['q'].get('d') for e in L if e['o']=='in' and e['i']==B1 and e['s']['g']==4]
ck(tt.count('r')==3 and 'u' in tt and 'x' in tt,'tetris: 3 x right, rotate (A), drop (up) from controller 2 as player 1: %s'%tt)
hc=[(e['q'].get('h'),e['s']['s']) for e in L if e['o']=='in' and e['i']==B1 and e['s']['g']==15]
ck(any(h=='16' and s==2 for h,s in hc),'racer: gas held during countdown reached the cart')
ck(any(h=='0' for h,s in hc),'racer: release reached the cart')
sp=[e for e in L if e['o']=='in']
ck(all(e['i'] in (B1,B2) for e in L),'only the two fixed ids were used')
print('CART_LOG FAIL' if fails else 'CART_LOG PASS');sys.exit(1 if fails else 0)
