from h import *
cart,_=env()
def posts(): return [l[2]["HBNF"] for l in cart.log if l[0]=="POST"]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    c=b.new_context(**DEV["ipadLfull"]); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL+"index.html"); pg.wait_for_selector("#conn.good")
    assert pg.locator("button:disabled:not(#mxBtn)").count()==0, "controls should be enabled"
    for lbl,key,val in [("Chill","vibe",0),("Groove","vibe",1),("Heavy","vibe",2),("Trippy","vibe",3),("Cosmic","vibe",4),("Auto","vibe",5)]:
        pg.tap(f".dash .t:text-is('{lbl}')"); time.sleep(.25); assert cart.state["HBNF"][key]==val,(lbl,cart.state["HBNF"][key])
        time.sleep(2.1); assert pg.get_attribute(f".dash .t:text-is('{lbl}')","aria-pressed")=="true",lbl
    for lbl,pal in [("Original",{"mode":"legacy"}),("Sunset",{"mode":"profile","profile":0}),("Ocean",{"mode":"profile","profile":1}),("Aurora",{"mode":"profile","profile":2}),("Ember",{"mode":"profile","profile":3}),("Neon",{"mode":"profile","profile":4}),("Forest",{"mode":"profile","profile":5}),("Ice",{"mode":"profile","profile":6}),("Candy",{"mode":"profile","profile":7})]:
        pg.tap(f".dash .sw:text-is('{lbl}')"); time.sleep(.2); assert cart.state["HBNF"]["palette"]==pal,(lbl,cart.state["HBNF"]["palette"])
    for lbl,mode in [("Beat","follow"),("On","solid"),("Off","off")]:
        pg.tap(f".dash .t:text-is('{lbl}')"); time.sleep(.2); u=cart.state["HBNF"]["uv"]; assert u["rim"]["mode"]==mode and u["bar"]["mode"]==mode,(lbl,u)
    # sliders: drag with real touch via CDP-like mouse (pointer) on each
    for sid,key,frac in [(0,"matrixBrightness",.4),(1,"audioResponse",.8),(2,"motion",.2)]:
        bb=pg.locator("input[type=range]").nth(sid).bounding_box(); y=bb["y"]+bb["height"]/2
        pg.mouse.move(bb["x"]+bb["width"]*.5,y); pg.mouse.down(); pg.mouse.move(bb["x"]+bb["width"]*frac,y,steps=8); pg.mouse.up(); time.sleep(.4)
        v=cart.state["HBNF"][key]; mx=255 if key=="matrixBrightness" else 100; print("slider",key,v,"expected~",round(mx*frac)); assert abs(v-mx*frac)<mx*.1
    print("aux follows brightness:",cart.state["HBNF"]["auxBrightness"])
    # all off / resume
    pg.tap("#allOff"); time.sleep(.3); assert cart.state["HBNF"]["allOff"] is True; time.sleep(2.2); print("allOff label:",pg.inner_text("#allOff"))
    pg.tap("#allOff"); time.sleep(.3); assert cart.state["HBNF"]["allOff"] is False
    # more sheet: mix + split brightness
    pg.tap("#advBtn"); time.sleep(.2)
    for lbl,sc in [("Balanced",0),("Upbeat",1),("Signature",2),("Drift",3)]:
        pg.tap(f"#mix .t:text-is('{lbl}')"); time.sleep(.25); assert cart.state["HBNF"]["scene"]==sc,(lbl,cart.state["HBNF"]["scene"])
    bb=pg.locator("#ab").bounding_box(); y=bb["y"]+bb["height"]/2; pg.mouse.move(bb["x"]+5,y); pg.mouse.down(); pg.mouse.move(bb["x"]+bb["width"]*.3,y,steps=6); pg.mouse.up(); time.sleep(.4); print("aux",cart.state["HBNF"]["auxBrightness"])
    pg.screenshot(path="/tmp/mc/cart_more.png"); print("sheet overflow:",overflow(pg))
    pg.mouse.click(20,20); time.sleep(.2); print("sheet open after bg tap:",pg.evaluate("document.getElementById('sheet').classList.contains('open')"))
    # cart goes down -> controls disable; comes back -> re-enable
    cart.down=True; time.sleep(7); print("down: pill",pg.inner_text("#conn"),"disabled btns",pg.locator("button:disabled:not(#mxBtn)").count()); pg.screenshot(path="/tmp/mc/cart_down.png")
    cart.down=False; time.sleep(5); print("up: pill",pg.inner_text("#conn"),"disabled btns",pg.locator("button:disabled:not(#mxBtn)").count())
    print("errors:",errs); b.close()
