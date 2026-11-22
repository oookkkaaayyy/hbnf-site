from h import *
cart,_=env()
def posts(): return [l for l in cart.log if l[0]=="POST"]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    c=b.new_context(**DEV["ipadPfull"]); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL+"index.html"); pg.wait_for_selector("#conn.good")
    # real touch drag on brightness slider via CDP
    cdp=c.new_cdp_session(pg); bb=pg.locator("input[type=range]").first.bounding_box(); y=bb["y"]+bb["height"]/2
    def t(kind,x): cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[{"x":x,"y":y}] if kind!="touchEnd" else []})
    n0=len(posts()); t("touchStart",bb["x"]+bb["width"]*.9)
    for f in [.85,.7,.6,.5,.4,.3,.2,.15,.1]: t("touchMove",bb["x"]+bb["width"]*f); time.sleep(.02)
    t("touchEnd",0); time.sleep(.5)
    print("touch drag -> brightness",cart.state["HBNF"]["matrixBrightness"],"posts during drag:",len(posts())-n0,"(coalesced)")
    # value must not snap back while polling
    time.sleep(2.5); print("after 2.5s poll value:",pg.eval_on_selector("input[type=range]","e=>e.value"))
    # slow cart
    cart.delay=1.2; pg.tap(".dash .t:text-is('Heavy')"); time.sleep(2.2); print("slow cart: vibe",cart.state["HBNF"]["vibe"],"pill",pg.inner_text("#conn")); cart.delay=0
    # cart drops: tap while down -> error toast, no crash
    cart.down=True; time.sleep(7); pg.screenshot(path="/tmp/mc/cart_down2.png"); print("down pill:",pg.inner_text("#conn"),"| enabled controls:",pg.locator(".cc button:not(:disabled)").count())
    cart.down=False; time.sleep(5); print("recovered pill:",pg.inner_text("#conn"),"| enabled:",pg.locator(".cc button:not(:disabled)").count())
    # rotation
    pg.set_viewport_size({"width":1133,"height":744}); time.sleep(.5); print("rotated landscape overflow:",overflow(pg) or "none")
    pg.set_viewport_size({"width":744,"height":1133}); time.sleep(.5); print("rotated portrait overflow:",overflow(pg) or "none")
    # arcade offline messaging
    pg2=c.new_page(); pg2.goto(URL+"play/index.html"); pg2.wait_for_selector("#st.good"); cart.down=True; time.sleep(4); print("arcade offline:",pg2.inner_text("#st"),"|",pg2.inner_text("#hint")); pg2.screenshot(path="/tmp/mc/arc_off.png"); cart.down=False; time.sleep(2.5); print("arcade back:",pg2.inner_text("#st"),"| hint:",repr(pg2.inner_text("#hint")))
    # wrong device
    print(errs); b.close()
