import re
import sys,time,json
sys.path.insert(0,'/tmp/mc')
from h import *
cart,_=env()
DB={"me":None,"subs":[],"reg":[]}
def route(r):
    u=r.request.url; body=json.loads(r.request.post_data or "{}") if r.request.method=="POST" else {}
    fn=u.split("/rpc/")[-1] if "/rpc/" in u else ""
    def ok(j): r.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},body=json.dumps(j))
    if r.request.method=="OPTIONS": return r.fulfill(status=204,headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"})
    if fn=="arcade_me": return ok({"player":DB["me"]})
    if fn=="arcade_register": DB["me"]={"id":"x","name":body["p_name"],"status":"pending","hbnf_name":None};DB["reg"].append(body); return ok({"ok":True,"player":DB["me"]})
    if fn=="arcade_submit": DB["subs"].append(body); return ok({"ok":True,"best":True,"rank":1})
    return ok({})
def swipe(pg,cdp,pts,dt=0.02):
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":pts[0][0],"y":pts[0][1]}]})
    for x,y in pts[1:]:
        time.sleep(dt); cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x,"y":y}]})
    cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
def ins(): return [dict(l[1]) for l in cart.log if l[0]=="IN"]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); c=b.new_context(**DEV["phonePfull"]); pg=c.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else 0)
    pg.route(re.compile(r".*(supabase\.co|/_sb/).*"),route)
    cdp=c.new_cdp_session(pg)
    pg.goto(URL+"play/index.html"); pg.wait_for_selector("#gf",timeout=6000); pg.screenshot(path="/tmp/mc/a3_gate.png")
    print("gate:",pg.inner_text("#v")[:80].replace("\n"," "))
    pg.fill("#gi","Jason"); pg.click("#gf button"); pg.wait_for_selector(".game"); print("registered:",DB["reg"],"| chip:",pg.inner_text(".who")); pg.screenshot(path="/tmp/mc/a3_menu.png")
    # reload -> greeting
    pg.reload(); pg.wait_for_selector(".game",timeout=6000); print("reload gated session:",pg.locator(".game").count())
    pg.evaluate("sessionStorage.clear()"); pg.reload(); pg.wait_for_selector("#gc",timeout=6000); print("greeting:",pg.inner_text("#v")[:60].replace("\n"," ")); pg.screenshot(path="/tmp/mc/a3_greet.png"); pg.click("#gc"); pg.wait_for_selector(".game")
    for gi,(gn,pts) in enumerate([("snake",[(200,500),(260,500),(320,500),(320,560),(320,620)]),("pong",[(200,300),(200,360),(200,420),(200,480)]),("breakout",[(100,400),(160,400),(240,400),(300,400)]),("tetris",[(100,400),(180,400),(260,400),(260,420)]),("flappy",[(200,400),(201,401)])],start=1):
        pg.tap(f".game:nth-child({gi}) .btn >> nth=0"); pg.wait_for_selector(".surf",timeout=9000); time.sleep(.5)
        n=len(ins()); swipe(pg,cdp,pts); time.sleep(.4)
        print(gn,"inputs:",[ {k:v for k,v in d.items() if k in("d","t","p")} for d in ins()[n:]][:8]); 
        if gi==1: pg.screenshot(path="/tmp/mc/a3_surf.png"); 
        if gn=="tetris":
            n=len(ins()); cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":200,"y":400}]}); cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]}); time.sleep(.3); print(" tap:",[d.get("d") for d in ins()[n:]])
        # accidental quit tap must not exit
        box=pg.locator("#qx").bounding_box(); pg.touchscreen.tap(box["x"]+20,box["y"]+20); time.sleep(.5); print(" still playing after tap:",pg.locator(".surf").count()==1)
        if gn=="snake":
            # finish naturally
            cart.g['s']=4;cart.g['sc1']=7; time.sleep(1.4); print(" over:",pg.inner_text("#v")[:50].replace("\n"," ")); time.sleep(1); print(" subs:",DB["subs"][-1:]); pg.screenshot(path="/tmp/mc/a3_over.png"); pg.click("#mn"); time.sleep(.6)
        else:
            # hold to quit
            cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":box["x"]+30,"y":box["y"]+30}]}); time.sleep(2.0); cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]}); time.sleep(.8)
            print(" quit ->",pg.locator(".surf").count(),"surf; games:",pg.locator(".game").count(),"| exit sent:",any(l[0]=="IN" for l in []) )
    print("subs total",len(DB["subs"]),DB["subs"][:3]); print("errs",errs); b.close()
