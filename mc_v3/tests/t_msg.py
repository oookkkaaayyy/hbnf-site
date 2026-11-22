from h import *
cart,_=env()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for name in ["ipadLfull","ipadL","ipadPfull","phonePfull","phoneP"]:
        c=b.new_context(**DEV[name]); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto(URL+"messages.html"); pg.wait_for_selector("#conn.good",timeout=6000); time.sleep(.5)
        for t in ["tx","sc","rd"]:
            pg.tap(f".tabs .t[data-t={t}]"); time.sleep(.6); print(name,t,"overflow:",overflow(pg) or "none",errs); pg.screenshot(path=f"/tmp/mc/m_{t}_{name}.png")
        pg.tap(".tabs .t[data-t=tx]"); pg.fill("#msg","HELLO"); pg.tap("#show"); time.sleep(.4)
        ov=[l[2]["HBNF"]["overlay"] for l in cart.log if l[0]=="POST" and "overlay" in l[2]["HBNF"]]; print("  overlay sent:",ov[-1])
        pg.tap(".tabs .t[data-t=sc]"); pg.tap("#lab .t >> nth=2"); pg.fill("#ent","AND 3\nJAM 2"); pg.tap("#showSc"); time.sleep(.4)
        ov=[l[2]["HBNF"]["overlay"] for l in cart.log if l[0]=="POST" and "overlay" in l[2]["HBNF"]]; print("  scoreboard sent:",ov[-1])
        c.close()
    b.close()
