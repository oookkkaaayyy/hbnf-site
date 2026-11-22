from h import *
cart,_=env()
def ins(): return [l[1] for l in cart.log if l[0]=="IN"]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for name in ["ipadLfull","ipadL","ipadPfull","ipadP","phonePfull","phoneP","phoneL"]:
        c=b.new_context(**DEV[name]); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        cart.reset_game(); pg.goto(URL+"play/index.html"); pg.wait_for_selector("#st.good",timeout=5000); time.sleep(.6)
        print(name,"menu overflow:",overflow(pg) or "none",errs)
        pg.screenshot(path=f"/tmp/mc/arc_menu_{name}.png")
        pg.tap(".game:nth-child(1) .btn >> nth=0"); time.sleep(1); pg.screenshot(path=f"/tmp/mc/arc_cd_{name}.png"); time.sleep(3.3)
        assert pg.locator(".k").count()>=4,("no pad",name); print("  pad ok; overflow:",overflow(pg) or "none")
        pg.screenshot(path=f"/tmp/mc/arc_pad_{name}.png")
        n0=len(ins()); pg.tap(".k >> nth=1"); time.sleep(.3); assert len(ins())>n0,"no input sent"
        pg.evaluate("document.getElementById('v')"); 
        # game over screen
        cart.g['s']=4; time.sleep(1.2); assert pg.locator("#ag").count()==1,"no over screen"; pg.screenshot(path=f"/tmp/mc/arc_over_{name}.png"); print("  over overflow:",overflow(pg) or "none")
        pg.tap("#mn"); time.sleep(1); assert pg.locator(".game").count()==5,"menu not back"
        c.close()
    b.close()
