# Bluetooth controller test for the phone arcade: fakes two standard-mapping gamepads in headless Chromium.
# Usage: python3 mc_v3/games/worker.py && python3 scripts/arcade/pad_test.py mc_v3/games/dist/public
import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
root=sys.argv[1]
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INIT='''
window.__pads=[];
function mk(i){return{index:i,id:'Google LLC Stadia Controller rev. A',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),timestamp:0}}
navigator.getGamepads=function(){return window.__pads.slice()};
window.__padAdd=function(i){window.__pads[i]=mk(i);var e=new Event('gamepadconnected');e.gamepad=window.__pads[i];window.dispatchEvent(e)};
window.__padDel=function(i){var g=window.__pads[i];window.__pads[i]=null;var e=new Event('gamepaddisconnected');e.gamepad=g;window.dispatchEvent(e)};
window.__btn=function(i,b,on){var g=window.__pads[i];g.buttons[b]={pressed:on,value:on?1:0}};
window.__ax=function(i,a,v){window.__pads[i].axes[a]=v};
window.__log=[];
'''
res=[];ok=True
def check(name,cond,extra=''):
    global ok
    res.append(('PASS' if cond else 'FAIL')+' '+name+(' '+str(extra) if extra else ''));ok=ok and bool(cond)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
    ctx.add_init_script(INIT)
    ctx.route('**/arcade/id',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps({'d':'testdevice1234'})))
    ctx.route('**/*supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
    ctx.route('**/_sb/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:8765/arcade/index.html');pg.wait_for_function("!!document.querySelector('.cabs')",timeout=15000)
    pg.evaluate("""(()=>{var L=window.__arcadeLocal,o=L.send;L.send=function(a,id,q){window.__log.push([a,id,q||''].join('|'));return o.apply(L,arguments)}})()""")
    W=lambda ms:pg.wait_for_timeout(ms)
    check('no chips before any controller',pg.locator('.pads').count()==0)
    pg.click('.cab[data-k="snake"]');W(600)
    check('no 2-player button without controllers',pg.locator('[data-pm="two"]').count()==0)
    pg.keyboard.press('Escape');pg.evaluate("document.querySelectorAll('.pop').forEach(e=>e.remove())");W(200)
    pg.evaluate("__padAdd(0)");W(100);pg.evaluate("__btn(0,0,true)");W(120);pg.evaluate("__btn(0,0,false)");W(120)
    check('chip 1 lit after first press',pg.locator('.pads .pd.on').count()==1,pg.locator('.pads').inner_html() if pg.locator('.pads').count() else 'none')
    pg.evaluate("__padAdd(1)");W(100);pg.evaluate("__btn(1,0,true)");W(120);pg.evaluate("__btn(1,0,false)");W(120)
    check('both chips lit',pg.locator('.pads .pd.on').count()==2)
    pg.screenshot(path='/tmp/s1_menu_chips.png')
    pg.click('.cab[data-k="snake"]');W(600)
    check('2-player button shown with two controllers',pg.locator('[data-pm="two"]').count()==1)
    check('controller line in guide',pg.locator('.gpad').count()==1,pg.locator('.gpad').inner_text() if pg.locator('.gpad').count() else '')
    pg.screenshot(path='/tmp/s2_launch.png')
    pg.click('[data-pm="two"]');W(900)
    st=pg.evaluate("__arcadeDebug().S");check('P2 joined on this device',st['b']==1 and st['s']==1,st)
    pg.screenshot(path='/tmp/s3_ready.png')
    pg.evaluate("__btn(0,0,true)");W(120);pg.evaluate("__btn(0,0,false)");W(150)
    check('P1 ready by controller A',(pg.evaluate("__arcadeDebug().S.r")|0)&1)
    pg.evaluate("__btn(1,0,true)");W(120);pg.evaluate("__btn(1,0,false)");W(400)
    st=pg.evaluate("__arcadeDebug().S");check('countdown or play after both ready',st['s'] in (2,3),st)
    W(3600);st=pg.evaluate("__arcadeDebug().S");check('playing 2-player snake',st['s']==3 and st['n']==2,st)
    ids=pg.evaluate("[__arcadeDebug()&&0]")
    pg.evaluate("window.__log=[]")
    pg.evaluate("__btn(0,12,true)");W(80);pg.evaluate("__btn(0,12,false)");W(80)
    pg.evaluate("__ax(1,0,1)");W(80);pg.evaluate("__ax(1,0,0)");W(80)
    log=pg.evaluate("window.__log");ins=[l for l in log if l.startswith('in|')]
    check('P1 up and P2 right sent from two client ids',len(ins)==2 and ins[0].split('|')[2]=='d=u' and ins[1].split('|')[2]=='d=r' and ins[0].split('|')[1]!=ins[1].split('|')[1],ins)
    pg.evaluate("__btn(0,9,true)");W(80);pg.evaluate("__btn(0,9,false)");W(150)
    check('Start pauses',pg.locator('#pz').count()==1)
    pg.screenshot(path='/tmp/s4_pause.png')
    pg.evaluate("__btn(1,9,true)");W(80);pg.evaluate("__btn(1,9,false)");W(150)
    check('Start resumes',pg.locator('#pz').count()==0)
    pg.evaluate("__padDel(0)");W(150)
    check('controller 1 off after disconnect',pg.locator('.pads .pd.on').count()==1)
    pg.evaluate("__padAdd(0)");W(100);pg.evaluate("__btn(0,1,true)");W(120);pg.evaluate("__btn(0,1,false)");W(120)
    check('reconnect takes slot 1 again',pg.locator('.pads .pd.d1.on').count()==1 and pg.locator('.pads .pd.on').count()==2)
    pg.click('#qx');W(300);pg.click('#pzq');W(900)
    if pg.locator('#mn').count():pg.click('#mn');W(500)
    pg.evaluate("document.querySelectorAll('.pop').forEach(e=>e.remove())")
    pg.click('.cab[data-k="tron"]');W(600);pg.click('[data-pm="two"]');W(900)
    for i in (0,1):
        pg.evaluate(f"__btn({i},0,true)");W(100);pg.evaluate(f"__btn({i},0,false)");W(150)
    W(3600)
    # play to game over: riders crash (no input) up to 40 s
    for k in range(90):
        if pg.evaluate("__arcadeDebug().S.s")>=4:break
        bb=12 if k%2 else 14
        pg.evaluate(f"__btn(0,{bb},true)");W(60);pg.evaluate(f"__btn(0,{bb},false)");W(440)
    st=pg.evaluate("__arcadeDebug().S");check('game reached game over',st['s']>=4,st)
    W(600);pg.screenshot(path='/tmp/s5_over.png')
    txt=pg.locator('#v').inner_text();check('over screen names the winner by player',('Player 1 wins' in txt) or ('Player 2 wins' in txt) or ('Draw' in txt),txt[:120])
    pg.evaluate("window.__log=[]");pg.evaluate("__btn(0,0,true)");W(100);pg.evaluate("__btn(0,0,false)");W(100);pg.evaluate("__btn(1,0,true)");W(100);pg.evaluate("__btn(1,0,false)");W(500)
    log=pg.evaluate("window.__log");ag=[l for l in log if l.startswith('again|')]
    st=pg.evaluate("__arcadeDebug().S");check('rematch by both A presses',len(ag)==2 and st['s'] in (2,3),[ag,st])
    W(3500);pg.click('#qx');W(300);pg.evaluate("document.getElementById('pzq')&&document.getElementById('pzq').click()");W(800)
    # solo pong with stick: paddle target moves
    pg.evaluate("document.querySelectorAll('.pop').forEach(e=>e.remove())")
    if pg.locator('#mn').count():pg.click('#mn');W(500)
    st=pg.evaluate("__arcadeDebug()");check('back on menu, couch mode cleared',st['S']['s']==0,st['mode'])
    print('\n'.join(res));pg.screenshot(path='/tmp/dbg.png');print(pg.evaluate('JSON.stringify(__arcadeDebug().S)+__arcadeDebug().mode'))
    pg.click('.cab[data-k="pong"]',timeout=4000);W(600);pg.click('[data-pm="play"]');W(800)
    if pg.locator('#gogo').count():pg.click('#gogo');W(400)
    W(3800);pg.evaluate("window.__log=[]");pg.evaluate("__ax(0,1,1)");W(500);pg.evaluate("__ax(0,1,0)");W(100)
    log=pg.evaluate("window.__log");ts=[l for l in log if '|t=' in l]
    check('pong paddle follows stick down',len(ts)>=3 and int(ts[-1].split('t=')[1])>8,ts[-4:])
    pg.evaluate("window.__log=[]");pg.evaluate("__ax(1,1,-1)");W(300);pg.evaluate("__ax(1,1,0)");W(100)
    log=pg.evaluate("window.__log");check('second controller idle in a 1-player game',len([l for l in log if l.startswith('in|')])==0,log[:3])
    # touch still works
    pg.evaluate("window.__log=[]");box=pg.locator('.surf').bounding_box()
    cx=box['x']+box['width']/2;cy=box['y']+box['height']/2
    pg.evaluate(f"""(()=>{{var el=document.querySelector('.surf');function T(type,y){{var t=new Touch({{identifier:1,target:el,clientX:{cx},clientY:y}});el.dispatchEvent(new TouchEvent(type,{{touches:type==='touchend'?[]:[t],changedTouches:[t],bubbles:true,cancelable:true}}))}}T('touchstart',{cy});T('touchmove',{cy}-200);T('touchend',{cy}-200)}})()""");W(200)
    log=pg.evaluate("window.__log");check('touch slide still moves paddle',len([l for l in log if '|t=' in l])>=1,log[:3])
    check('no page errors',not errs,errs[:3])
    b.close()
srv.terminate()
print('\n'.join(res));print('ALL PASS' if ok else 'FAILURES')
