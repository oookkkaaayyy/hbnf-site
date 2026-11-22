from h import *
cart,_=env()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for name in ["ipadLfull","ipadL","ipadPfull","phonePfull","phoneP","phoneL"]:
        c=b.new_context(**DEV[name]); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto(URL+"guest/index.html"); pg.wait_for_selector("#conn.good",timeout=6000); time.sleep(.5)
        for t in ["pl","mx","jn","sc"]:
            pg.tap(f".tabs .t[data-t={t}]"); time.sleep(.8 if t!="sc" else 4.5)
            o=overflow(pg); print(name,t,"overflow:",o or "none",errs)
            pg.screenshot(path=f"/tmp/mc/g_{t}_{name}.png")
        pg.tap(".tabs .t[data-t=mx]"); n0=len(cart.log); pg.tap(".cc .t:text-is('Cosmic')"); time.sleep(.3); assert cart.state["HBNF"]["vibe"]==4
        c.close()
    b.close()
