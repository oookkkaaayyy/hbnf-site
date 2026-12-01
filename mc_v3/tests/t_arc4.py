import re
import sys,time,json
sys.path.insert(0,'/tmp/mc')
from h import *
cart,_=env()
DB={"me":{},"subs":[]}
def mk(dev):
    def route(r):
        u=r.request.url; body=json.loads(r.request.post_data or "{}") if r.request.method=="POST" else {}
        fn=u.split("/rpc/")[-1] if "/rpc/" in u else ""
        def ok(j): r.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},body=json.dumps(j))
        if r.request.method=="OPTIONS": return r.fulfill(status=204,headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"})
        if fn=="arcade_me": return ok({"player":{"id":"p"+dev,"name":dev,"status":"matched","hbnf_name":dev}})
        if fn=="arcade_submit": DB["subs"].append((dev,body["p_game"],body["p_mode"],body["p_score"],body["p_result"])); return ok({"ok":True,"best":True,"rank":1,"practice":body["p_mode"]=="practice"})
        if fn=="arcade_agg": return ok({"players":[{"id":"pA","name":"A","hbnf_name":"Andrew","status":"matched"},{"id":"pB","name":"B","hbnf_name":None,"status":"pending"}],"agg":[{"pid":"pA","game":"snake","mode":"solo","best":12,"wins":0,"plays":3},{"pid":"pB","game":"snake","mode":"solo","best":9,"wins":0,"plays":1},{"pid":"pA","game":"snake","mode":"vs","best":5,"wins":4,"plays":6}]})
        return ok({})
    return route
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); errs=[]
    ctxs=[]
    for dev in ["Ann","Bob"]:
        c=b.new_context(**DEV["phonePfull"]); pg=c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.route(re.compile(r".*(supabase\.co|/_sb/).*"),mk(dev)); pg.goto(URL+"play/index.html"); ctxs.append(pg)
    A,B=ctxs
    for pg in ctxs: pg.wait_for_selector("#gc",timeout=6000); pg.click("#gc"); pg.wait_for_selector(".game")
    print("menu buttons per card:",A.locator(".game:nth-child(1) .trio .btn").all_inner_texts())
    A.screenshot(path="/tmp/mc/a4_menu.png")
    # practice solo
    A.click(".game:nth-child(1) [data-pm=practice]"); A.wait_for_selector(".surf",timeout=8000); time.sleep(.4)
    cart.g['s']=4;cart.g['sc1']=5; time.sleep(1.4); print("practice over:",A.inner_text("#v")[:120].replace("\n"," | ")); print("subs:",DB["subs"]); A.screenshot(path="/tmp/mc/a4_prac_over.png")
    A.click("#mn"); time.sleep(.5)
    # ranked solo
    A.click(".game:nth-child(1) [data-pm=play]"); A.wait_for_selector(".surf",timeout=8000); cart.g['s']=4;cart.g['sc1']=7; time.sleep(2.0); print("ranked over:",A.inner_text("#v")[:200].replace("\n"," | ")); A.screenshot(path="/tmp/mc/a4_over.png"); print("subs:",DB["subs"][-1])
    A.click("#mn"); time.sleep(.5)
    # two player workflow
    A.click(".game:nth-child(1) [data-pm=two]"); time.sleep(1.5); print("A lobby:",A.inner_text("#v")[:80].replace("\n"," | ")); A.screenshot(path="/tmp/mc/a4_lobby.png")
    print("B sees join banner:",B.locator("#jn").count()); B.click("#jn"); time.sleep(1.5)
    print("A:",A.inner_text("#v")[:70].replace("\n"," | ")); print("B:",B.inner_text("#v")[:70].replace("\n"," | ")); A.screenshot(path="/tmp/mc/a4_ready.png")
    A.click("#rd"); time.sleep(1.2); print("A after ready:",A.inner_text("#v")[:110].replace("\n"," | ")); print("game state still:",cart.g['s'])
    B.click("#rd"); time.sleep(1.2); print("countdown A:",A.inner_text("#v")[:50].replace("\n"," | "),"| state",cart.g['s'])
    time.sleep(3.5); print("playing:",A.locator(".surf").count(),B.locator(".surf").count())
    cart.g['s']=4;cart.g['sc1']=3;cart.g['sc2']=1;cart.g['w']=1; time.sleep(2.2); print("A over:",A.inner_text("#v")[:100].replace("\n"," | ")); print("B over:",B.inner_text("#v")[:100].replace("\n"," | ")); B.screenshot(path="/tmp/mc/a4_over2p.png")
    A.click("#ag"); time.sleep(1.2); print("A after again:",A.inner_text("#again, #ag")[:60] if A.locator("#ag").count() else "", "| B:",B.inner_text("#v")[:160].replace("\n"," | "),"| state",cart.g['s'])
    B.click("#ag"); time.sleep(1.2); print("both again -> state",cart.g['s'])
    print("errs",errs); b.close()
