from h import *
import json,sys
cart,_=env()
NAMES=["AND/JAM","BOB/SUE","TIM/LEE","KAI/MO","RAY/EVE","ZED/AL","NIA/PAT","OWEN/DI","JO/MAX","SKY/RIO","ELI/ABE","COY/DEE"]
def glow(n):
    ents=["HOLE 7"]+[f"{NAMES[i]} {'-%d'%(5-i//2) if i<10 else '+1'}" for i in range(n)]
    return {"schema":"hbnf-live-v1","active":True,"label":"GLOW","acePot":0,"entries":ents}
def handler(mode):
    def h(route):
        fn=route.request.url.split("/rpc/")[1].split("?")[0]
        if mode=="offline": return route.abort()
        out=None
        if fn=="hbnf_oneoff_feed": out=glow(12) if mode=="live" else None
        elif fn=="hbnf_oneoff_status": out={"id":3,"active":mode=="live","teams":12,"min_holes":6,"event_id":"hb-glow-doubles-TEST","tag_round":True,"last_fetch_at":"2026-11-21T22:00:00Z","complete":False} if mode=="live" else {"id":3,"active":False}
        elif fn=="hbnf_matrix_feed_v1": out={"active":False,"entries":[],"label":""}
        elif fn=="hbnf_glow_event_public": out={"event_id":"hb-glow-doubles-wHLqmp","event_date":"2026-11-24","today":False}
        elif fn=="hbnf_matrix_tags_v1": out={"entries":["AND 12","JAM 9","BOB 7"]}
        elif fn=="hbnf_oneoff_tag_apply": out={"status":"preview","changes":[{"name":"AND","from":3,"to":4}]}
        else: out={}
        route.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},body=json.dumps(out))
    return h
def posts(): return [l[2]["HBNF"] for l in cart.log if l[0]=="POST"]
mode=sys.argv[1] if len(sys.argv)>1 else "live"
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for name in ["ipadLfull","ipadL","ipadPfull","ipadP","phonePfull","phonePs"]:
        c=b.new_context(**DEV[name]); c.route("**/rest/v1/rpc/**",handler(mode)); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto(URL+"index.html"); pg.wait_for_selector("#conn.good",timeout=6000); time.sleep(1.5)
        print(name,mode,"overflow:",overflow(pg) or "none",errs); pg.screenshot(path=f"/tmp/mc/d_{mode}_{name}.png")
        if name=="ipadLfull" and mode=="live":
            print("udisc href",pg.get_attribute("#udisc","href"),"hbnf",pg.get_attribute(".lrow a:nth-child(2)","href"))
            pg.tap("#mxBtn"); time.sleep(.4); print("matrix overlay:",posts()[-1]["overlay"])
            pg.tap("[data-cele]:text-is('Ace')"); time.sleep(.3); print("ace:",posts()[-1]["overlay"])
            pg.tap("#txBtn"); time.sleep(.3); pg.fill("#msg","HI"); pg.screenshot(path="/tmp/mc/d_text.png"); pg.tap("#show"); time.sleep(.4); print("text:",posts()[-1]["overlay"])
            pg.tap("#rdBtn"); time.sleep(.8); pg.screenshot(path="/tmp/mc/d_round.png"); print("round sheet overflow",overflow(pg)); pg.tap("#tags"); time.sleep(.6); print("tags:",posts()[-1]["overlay"])
        c.close()
    b.close()
