from h import *
cart,_=env()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for name,dev in DEV.items():
        c=b.new_context(**dev); pg=c.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m:errs.append(m.text) if m.type=="error" and "404" not in m.text else None)
        pg.goto(URL+"index.html"); pg.wait_for_selector("#conn.good",timeout=6000); time.sleep(0.5)
        print(name,"pill:",pg.inner_text("#conn"),"overflow:",overflow(pg) or "none","errs:",errs)
        pg.screenshot(path=f"/tmp/mc/cart_{name}.png"); c.close()
    b.close()
