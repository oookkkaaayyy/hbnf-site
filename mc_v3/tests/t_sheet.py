import sys,time
sys.path.insert(0,'/tmp/mc')
from h import *
cart,_=env()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for dn in ["phonePfull","ipadLfull"]:
        c=b.new_context(**DEV[dn]); pg=c.new_page(); pg.goto(URL+"index.html"); pg.wait_for_selector("#conn.good"); time.sleep(1)
        op=lambda s:pg.evaluate(f"document.querySelector('{s}').classList.contains('open')")
        for btn,sh in [("#advBtn","#sheet"),("#txBtn","#txS"),("#rdBtn","#rdS")]:
            pg.tap(btn); time.sleep(.3); a=op(sh)
            pg.touchscreen.tap(8,8); time.sleep(.3); b1=op(sh)
            pg.tap(btn); time.sleep(.3); pg.tap(sh+" .sx"); time.sleep(.3); b2=op(sh)
            pg.tap(btn); time.sleep(.3); pg.keyboard.press("Escape"); time.sleep(.3); b3=op(sh)
            pg.tap(btn); time.sleep(.3); pg.touchscreen.tap(8,8); time.sleep(.3)
            print(dn,sh,"opened",a,"after outside tap",b1,"after X",b2,"after Esc",b3)
        pg.tap("#advBtn"); time.sleep(.3); pg.screenshot(path=f"/tmp/mc/sh_{dn}.png")
    b.close()
