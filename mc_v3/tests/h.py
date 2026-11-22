import sys,time,json
sys.path.insert(0,'/tmp/mc')
import mock
from playwright.sync_api import sync_playwright
ARGS=["--host-resolver-rules=MAP 192.168.77.1 127.0.0.1:8081,MAP 192.168.77.10 127.0.0.1:8082"]
URL="http://192.168.77.1/mission-control-local/"
# Safari chrome eats space: use the visible viewport of Safari (toolbar present)
UAI="Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";UAP="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"
DEV={"ipadLfull":dict(viewport={"width":1133,"height":744},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UAI),"ipadPfull":dict(viewport={"width":744,"height":1133},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UAI),"phonePfull":dict(viewport={"width":440,"height":956},device_scale_factor=3,is_mobile=True,has_touch=True,user_agent=UAP),"phonePs":dict(viewport={"width":440,"height":780},device_scale_factor=3,is_mobile=True,has_touch=True,user_agent=UAP),"ipadL":dict(viewport={"width":1133,"height":680},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent="Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"),
     "ipadP":dict(viewport={"width":744,"height":1010},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent="Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"),
     "phoneP":dict(viewport={"width":430,"height":740},device_scale_factor=3,is_mobile=True,has_touch=True,user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"),
     "phoneL":dict(viewport={"width":740,"height":340},device_scale_factor=3,is_mobile=True,has_touch=True,user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1")}
def env(site="/tmp/mc/site",dup=False):
    cart=mock.Cart(dup_cors=dup); s1=mock.serve_cart(cart,8082); s2=mock.serve_static(site,8081); return cart,(s1,s2)
def overflow(pg):
    return pg.evaluate("""()=>{const d=document.documentElement,b=document.body;const out=[];
     const sc=document.scrollingElement; if(sc.scrollHeight>innerHeight+1||sc.scrollWidth>innerWidth+1)out.push('page '+sc.scrollWidth+'x'+sc.scrollHeight+' vs '+innerWidth+'x'+innerHeight);
     document.querySelectorAll('.card').forEach(e=>{if(e.closest('.sheet'))return;if(e.scrollHeight>e.clientHeight+2)out.push('CARD overflow '+e.className+' '+e.scrollHeight+'>'+e.clientHeight)});document.querySelectorAll('body *').forEach(e=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||e.closest('.sheet:not(.open)'))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
      if(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<-1)out.push('OFF '+e.tagName+'.'+e.className+' '+Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.right)+','+Math.round(r.bottom));
      if((e.scrollHeight>e.clientHeight+2&&['auto','scroll'].includes(cs.overflowY)))out.push('SCROLLBOX '+e.tagName+'.'+e.className);
      if(e.tagName==='BUTTON'||e.tagName==='A'){if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)out.push('CLIP '+e.tagName+' '+e.textContent.slice(0,20))}});return out}""")
