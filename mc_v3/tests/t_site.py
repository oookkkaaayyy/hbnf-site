import re
import sys,time,json
sys.path.insert(0,'/tmp/mc')
from h import *
state=json.load(open('/tmp/state.json')); sj=state.get('state_json',state)
def route(r):
    u=r.request.url
    h={"access-control-allow-origin":"*"}
    if r.request.method=="OPTIONS": return r.fulfill(status=204,headers={**h,"access-control-allow-headers":"*","access-control-allow-methods":"*"})
    if "league_state" in u: return r.fulfill(status=200,content_type="application/json",headers=h,body=json.dumps([{"id":1,"state_json":sj,"updated_at":"x"}]))
    return r.fulfill(status=200,content_type="application/json",headers=h,body=json.dumps({"players":[],"agg":[]}))
R="file:///home/claude/hbnf-site/"
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); errs=[]
    for page_ in ["index.html","skins.html","glow.html?week=2026-03-03"]:
        c=b.new_context(**DEV["phonePfull"]); pg=c.new_page(); pg.on("pageerror",lambda e:errs.append(page_+str(e))); pg.route(re.compile(r".*(supabase\.co|/_sb/).*"),route)
        pg.goto(R+page_); time.sleep(5)
        n=pg.locator(".hbp-n").count(); print(page_,"marked names",n,"entry",pg.locator("#hbp-entry").count())
        if n:
            pg.locator(".hbp-n").first.scroll_into_view_if_needed(); pg.locator(".hbp-n").first.click(); time.sleep(.8)
            print(" overlay",pg.locator(".hbp-hero h2").count() and pg.locator(".hbp-hero h2").inner_text()); pg.screenshot(path="/tmp/mc/site_"+page_.split(".")[0]+".png")
        if "glow" in page_: print(" week sel",pg.evaluate("document.getElementById('weekSelect')&&document.getElementById('weekSelect').value"), pg.evaluate("(document.querySelector('.page.active')||{}).id"))
    print(errs); b.close()
