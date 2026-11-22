import json,threading,time,sys,os,re,copy
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from urllib.parse import urlparse,parse_qs
MAC="20500d55e0d0"
def base_state():
    return {"on":True,"bri":255,"AudioReactive":{"on":True},"HBNF":{"schema":"foundation-v1","allOff":False,
     "uv":{"rim":{"mode":"off","level":230,"base":100,"gain":128,"out":0},"bar":{"mode":"off","level":150,"base":0,"gain":128,"out":0},"smooth":64,"mode":"off"},
     "candidate":"hbnf-cart2-matrix-scores-static-e1-20261113","transport":"wled-native-ddp-unicast","scene":0,"vibe":3,"activeVibe":3,"motion":50,"audioResponse":50,
     "matrixBrightness":255,"auxBrightness":255,"palette":{"mode":"legacy"},"overlayId":None,"kernel":8}}
class Cart:
    def __init__(s,dup_cors=False):
        s.state=base_state(); s.log=[]; s.dup=dup_cors; s.lock=threading.Lock(); s.reset_game(); s.delay=0; s.down=False
    def reset_game(s):
        s.g=dict(s=0,g=0,n=1,a=0,b=0,p1id=0,p2id=0,t0=0,sc1=0,sc2=0,w=0)
    def gstat(s,cid):
        g=s.g; me=0 if (g['p1id'] and cid==g['p1id']) else 1 if (g['p2id'] and cid==g['p2id']) else -1
        if g['s']==2:
            cd=max(0,3000-int((time.time()-g['t0'])*1000))
            if cd==0: g['s']=3
        else: cd=0
        return dict(s=g['s'],g=g['g'],n=g['n'],a=1 if g['p1id'] else 0,b=1 if g['p2id'] else 0,me=me,p1=g['sc1'],p2=g['sc2'],w=g['w'],cd=cd)
NAMES=['','snake','pong','breakout','tetris','flappy','snake2','tetris2','breakout2','flappy2']
def merge(dst,src):
    for k,v in src.items():
        if isinstance(v,dict) and isinstance(dst.get(k),dict): merge(dst[k],v)
        else: dst[k]=v
def make_handler(cart):
    class H(BaseHTTPRequestHandler):
        protocol_version="HTTP/1.0"
        def log_message(self,*a): pass
        def cors(self):
            self.send_header("Access-Control-Allow-Origin","*"); self.send_header("Access-Control-Allow-Methods","*"); self.send_header("Access-Control-Allow-Headers","*")
        def reply(self,obj,extra_acao=False):
            b=json.dumps(obj).encode(); self.send_response(200); self.send_header("Content-Type","application/json"); self.cors()
            if extra_acao: self.send_header("Access-Control-Allow-Origin","*")
            self.send_header("Cache-Control","no-store"); self.send_header("Content-Length",str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_OPTIONS(self):
            self.send_response(200); self.cors(); self.send_header("Content-Length","0"); self.end_headers()
        def do_GET(self):
            if cart.down: self.connection.close(); return
            if cart.delay: time.sleep(cart.delay)
            u=urlparse(self.path); q={k:v[0] for k,v in parse_qs(u.query).items()}
            cart.log.append(("GET",u.path,q))
            if u.path=="/json/info": return self.reply({"ver":"16.0.1","mac":MAC,"name":"wled-55e0d0","freeheap":42000,"leds":{"fps":42},"uptime":100})
            if u.path=="/json/state": return self.reply(cart.state)
            if u.path=="/hbnf/g":
                cid=int(q.get("i","0") or 0); o=q.get("o"); g=cart.g
                if o=="open":
                    name=q.get("g",""); idx=NAMES.index(name) if name in NAMES else 0
                    solo=q.get("s")=="1"; two=name.endswith("2") or (name=="pong" and not solo)
                    g.update(g=idx,n=2 if two else 1,p1id=cid,p2id=0,sc1=0,sc2=0,w=0,t0=time.time(),s=1 if two else 2)
                    if name=="pong" and solo: g['n']=1
                elif o=="join" and g['s']==1 and cid!=g['p1id']: g.update(p2id=cid,s=2,t0=time.time())
                elif o=="in": cart.log.append(("IN",dict(q),None)); 
                elif o in ("stop","exit"): cart.reset_game()
                elif o=="again": g.update(s=2,t0=time.time())
                return self.reply(cart.gstat(cid),extra_acao=cart.dup)
            self.send_response(404); self.end_headers()
        def do_POST(self):
            if cart.down: self.connection.close(); return
            if cart.delay: time.sleep(cart.delay)
            n=int(self.headers.get("Content-Length","0")); body=json.loads(self.rfile.read(n) or b"{}")
            cart.log.append(("POST",self.path,body))
            h=body.get("HBNF",{}); st=cart.state["HBNF"]
            with cart.lock:
                for k,v in h.items():
                    if k=="vibe": st["vibe"]=v; st["activeVibe"]=v
                    elif k=="scene": st["scene"]=["course-flow","field-mix","hbnf-signature","quiet-cosmos"].index(v) if isinstance(v,str) else v
                    elif k=="palette":
                        if v["mode"]=="profile": st["palette"]={"mode":"profile","profile":v["profile"]}
                        elif v["mode"]=="solid": st["palette"]={"mode":"solid","rgb":v["rgb"]}
                        else: st["palette"]={"mode":"legacy"}
                    elif k=="overlay": st["overlayId"]=None if v is None else v["id"]
                    elif k=="uv": merge(st["uv"],v)
                    else: st[k]=v
            self.reply(cart.state)
    return H
def serve_cart(cart,port): 
    s=ThreadingHTTPServer(("127.0.0.1",port),make_handler(cart)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
class Static(BaseHTTPRequestHandler):
    root="/tmp/mc/site"; protocol_version="HTTP/1.0"
    def log_message(self,*a): pass
    def do_GET(self):
        p=urlparse(self.path).path
        if p.startswith("/mission-control-local/"): p=p[len("/mission-control-local/"):]
        else: self.send_response(404); self.end_headers(); return
        if p=="" or p.endswith("/"): p+="index.html"
        f=os.path.join(self.root,p)
        if not os.path.isfile(f): self.send_response(404); self.end_headers(); return
        d=open(f,"rb").read(); ct={"html":"text/html","js":"text/javascript","css":"text/css","png":"image/png","webmanifest":"application/manifest+json"}.get(f.rsplit(".",1)[-1],"application/octet-stream")
        self.send_response(200); self.send_header("Content-Type",ct+"; charset=utf-8"); self.send_header("Content-Length",str(len(d))); self.end_headers(); self.wfile.write(d)
def serve_static(root,port):
    Static.root=root; s=ThreadingHTTPServer(("127.0.0.1",port),Static); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
