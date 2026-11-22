import sys,time
sys.path.insert(0,'/tmp/mc')
from h import *
cart,_=env()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for dn in ["phonePfull","phonePs","ipadPfull","ipadLfull","phoneL"]:
        c=b.new_context(**DEV[dn]); pg=c.new_page(); pg.goto(URL+"guest/index.html"); pg.wait_for_selector("#conn.good"); time.sleep(1.2)
        for t in ["pl","mx","jn"]:
            pg.click(f'.tabs [data-t={t}]'); time.sleep(.5); pg.screenshot(path=f"/tmp/mc/g2_{t}_{dn}.png"); print(dn,t,overflow(pg) or "ok")
    b.close()
