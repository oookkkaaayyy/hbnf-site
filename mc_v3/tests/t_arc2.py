from h import *
cart,_=env()
def ins(): return [l[1] for l in cart.log if l[0]=="IN"]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    c1=b.new_context(**DEV["ipadLfull"]); c2=b.new_context(**DEV["phonePfull"]); a=c1.new_page(); g=c2.new_page(); errs=[]
    for pg in (a,g): pg.on("pageerror",lambda e:errs.append(str(e)))
    a.goto(URL+"play/index.html"); g.goto(URL+"guest/index.html"); a.wait_for_selector("#st.good"); g.wait_for_selector("#st",state="attached"); time.sleep(1)
    # P1 starts Snake 2 players
    a.tap(".game:nth-child(1) .btn >> nth=1"); time.sleep(1.2)
    print("lobby:",a.inner_text("#v")[:70].replace("\n"," "),"| qr:",a.locator("#qr svg").count())
    a.screenshot(path="/tmp/mc/arc_lobby.png")
    print("guest sees:",g.inner_text("#v")[:80].replace("\n"," ")); g.screenshot(path="/tmp/mc/arc_guest_join.png")
    g.tap("#jn"); time.sleep(1.2); print("after join guest:",g.inner_text("#v")[:50].replace("\n"," "),"| p1 view:",a.inner_text("#v")[:40].replace("\n"," "))
    time.sleep(3.5); print("pads:",a.locator(".k").count(),g.locator(".k").count()); print("overflow phone:",overflow(g) or "none","| ipad:",overflow(a) or "none")
    g.screenshot(path="/tmp/mc/arc_guest_pad.png")
    n=len(ins()); g.tap(".k >> nth=1"); a.tap(".k >> nth=3"); time.sleep(.4); print("inputs:",ins()[n:])
    # stop from P1 -> both return to menu
    cart.g['s']=4; time.sleep(1.3); a.tap("#mn"); time.sleep(1.2); print("after stop:",a.locator(".game").count(),g.locator(".game").count())
    # each game's pad
    for gi,(gname,mode) in enumerate([("pong",0),("breakout",0),("tetris",0),("flappy",0)],start=1):
        a.tap(f".game:nth-child({gi+1}) .btn >> nth=0"); time.sleep(4.3); keys=a.locator(".k").count(); a.screenshot(path=f"/tmp/mc/pad_{gname}.png")
        n=len(ins()); 
        if gname in("pong","breakout"): a.locator(".k").first.dispatch_event("touchstart"); time.sleep(.5); a.locator(".k").first.dispatch_event("touchend")
        else: a.tap(".k >> nth=0")
        time.sleep(.3); print(gname,"keys",keys,"inputs",ins()[n:][:3],"overflow",overflow(a) or "none")
        a.evaluate("fetch('http://192.168.77.10/hbnf/g?o=stop&i=0').catch(()=>0)"); time.sleep(1.3)
    print(errs); b.close()
