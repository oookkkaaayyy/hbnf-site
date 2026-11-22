import sys,time,json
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
        c=b.new_context(**DEV[dn]); pg=c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.route("**/*supabase.co/**",route)
        pg.goto(URL+"stats/index.html"); pg.wait_for_selector(".pc",timeout=8000); print(dn,"players",pg.locator(".pc").count()); pg.screenshot(path=f"/tmp/mc/s_hub_{dn}.png")
        pg.goto(URL+"stats/index.html#p/Carlos"); time.sleep(1); pg.screenshot(path=f"/tmp/mc/s_ov_{dn}.png")
        for t in ["gl","sk","ar"]:
            pg.click(f'[data-t={t}]'); time.sleep(.3); pg.screenshot(path=f"/tmp/mc/s_{t}_{dn}.png")
        pg.click('[data-t=gl] >> nth=0'); pg.locator(".sr .go").first.click(); time.sleep(.5); print("board:",pg.inner_text("#ttl"),pg.locator(".br").count()); pg.screenshot(path=f"/tmp/mc/s_b_{dn}.png")
        print(overflow(pg) or "ok")
    print(errs); b.close()
