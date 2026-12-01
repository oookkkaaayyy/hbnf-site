import re
import sys,time,json,base64
sys.path.insert(0,'/tmp/mc')
from h import *
cart,_=env()
state=json.load(open('/tmp/state.json')); sj=state.get('state_json',state)
def route(r):
    u=r.request.url
    if r.request.method=="OPTIONS": return r.fulfill(status=204,headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"})
    h={"access-control-allow-origin":"*"}
    if "league_state" in u: return r.fulfill(status=200,content_type="application/json",headers=h,body=json.dumps([{"state_json":sj,"updated_at":"x"}]))
    return r.fulfill(status=200,content_type="application/json",headers=h,body=json.dumps({"players":[],"agg":[]}))
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); errs=[]
    for dn in ["phonePfull","ipadLfull"]:
        c=b.new_context(**DEV[dn]); pg=c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.route(re.compile(r".*(supabase\.co|/_sb/).*"),route)
        pg.goto(URL+"stats/index.html"); pg.wait_for_selector(".pc",timeout=8000)
        nm=pg.evaluate("""()=>{var m=null;return null}""")
        # pick a player with scored rounds via the module itself
        key=pg.evaluate("""async()=>{const M=await HBStats.load();const k=Object.keys(M.profiles).find(k=>M.profiles[k].glow.history.some(h=>h.scores));return k}""")
        print(dn,"player",key)
        pg.goto(URL+"stats/index.html#p/"+key); pg.wait_for_selector(".hbp-hero",timeout=8000); time.sleep(.5)
        pg.screenshot(path=f"/tmp/mc/p_card_{dn}.png")
        pg.locator(".hbp-tile").first.click(); time.sleep(.3); pg.screenshot(path=f"/tmp/mc/p_stat_{dn}.png")
        n=pg.locator(".hbp-row[data-r]").count(); print("stat rows",n)
        if n: pg.locator(".hbp-row[data-r]").first.click(); time.sleep(.3); pg.screenshot(path=f"/tmp/mc/p_round_{dn}.png"); print("links",pg.locator(".hbp-links a").count(), pg.locator(".hbp-tb tr").count())
        pg.click('[data-act=back]'); pg.click('[data-act=back]'); time.sleep(.2)
        print("back at card",pg.locator(".hbp-hero h2").inner_text())
        d=pg.evaluate("""()=>{const M=HBStats;return null}""")
        url=pg.evaluate("""async()=>{const M=await HBStats.load();const c=HBProfile.shareCard(M.profiles[%s]);return c.toDataURL('image/png')}"""%json.dumps(key))
        open(f"/tmp/mc/p_share_{dn}.png","wb").write(base64.b64decode(url.split(',')[1]))
        pg.click('[data-act=close]'); time.sleep(.3); print("hash after close",repr(pg.evaluate("location.hash")))
        print(overflow(pg) or "ok")
    print("errs",errs); b.close()
