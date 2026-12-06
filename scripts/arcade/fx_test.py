# Sound and touch feedback test for the phone arcade: records Web Audio notes and vibrate calls in headless Chromium.
# Usage: python3 mc_v3/games/worker.py && python3 scripts/arcade/fx_test.py mc_v3/games/dist/public
import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
root=sys.argv[1]
srv=subprocess.Popen(['python3','-m','http.server','8766','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INIT='''
window.__notes=[];window.__vib=[];
navigator.vibrate=function(p){window.__vib.push(p);return true};
(function(){var A=window.AudioContext;window.AudioContext=function(){var c=new A();var co=c.createOscillator.bind(c);
 c.createOscillator=function(){var o=co();var sv=o.frequency.setValueAtTime.bind(o.frequency);o.frequency.setValueAtTime=function(f,t){window.__notes.push(Math.round(f));return sv(f,t)};return o};
 Object.defineProperty(c,'state',{get:function(){return 'running'}});return c};})();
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
    pg.goto('http://127.0.0.1:8766/arcade/index.html');pg.wait_for_function("!!document.querySelector('.cabs')",timeout=15000)
    W=lambda ms:pg.wait_for_timeout(ms)
    def start(k):
        pg.evaluate("document.querySelectorAll('.pop').forEach(e=>e.remove())")
        if pg.locator('.hbmp-g').count():pg.click('.hbmp-g');W(300)
        pg.click(f'.cab[data-k="{k}"]');W(400);pg.click('[data-pm="play"]');W(300)
        if pg.locator('#go').count():pg.click('#go')
        pg.evaluate("window.__notes=[];window.__vib=[]")
    def leave():
        pg.evaluate("document.getElementById('qx')&&document.getElementById('qx').click()");W(250)
        pg.evaluate("document.getElementById('pzq')&&document.getElementById('pzq').click()");W(700)
        pg.evaluate("document.querySelectorAll('.pop').forEach(e=>e.remove())")
        if pg.locator('#mn').count():pg.click('#mn');W(400)
    # countdown ticks then start note
    start('breakout');W(4200)
    n=pg.evaluate("window.__notes");check('countdown ticks and start note',n.count(880)>=2 and 1320 in n,n[:12])
    # breakout: serve with one key press, then no input: a ball is lost -> life sound and vibrate
    pg.keyboard.down('ArrowLeft');W(150);pg.keyboard.up('ArrowLeft')
    for i in range(40):
        W(500)
        if 220 in pg.evaluate("window.__notes"):break
    check('life lost: sound',220 in pg.evaluate("window.__notes"))
    check('life lost: vibrate',120 in pg.evaluate("window.__vib"),pg.evaluate("window.__vib"))
    leave()
    # pong vs CPU: CPU scores -> opponent note
    start('pong');W(3600)
    for i in range(40):
        W(500)
        if 392 in pg.evaluate("window.__notes"):break
    check('opponent point note in Pong',392 in pg.evaluate("window.__notes"))
    # sound off from the Pause sheet silences new notes
    pg.click('#qx');W(250);check('Sound toggle in Pause sheet',pg.locator('#pzs').inner_text()=='Sound on')
    pg.click('#pzs');W(100);check('toggle reads Sound off',pg.locator('#pzs').inner_text()=='Sound off')
    pg.click('#pzr');pg.evaluate("window.__notes=[]");W(5000)
    check('no notes while sound is off',pg.evaluate("window.__notes")==[],pg.evaluate("window.__notes"))
    pg.click('#qx');W(250);pg.click('#pzs');W(100);pg.click('#pzr')
    leave()
    # flappy: each tap gives a short haptic
    start('flappy');W(3600);pg.evaluate("window.__vib=[]")
    box=pg.locator('.surf').bounding_box()
    for i in range(3):pg.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']*0.7);W(250)
    check('tap haptic on flap',pg.evaluate("window.__vib").count(8)>=3,pg.evaluate("window.__vib"))
    for i in range(30):
        W(500)
        if pg.evaluate("__arcadeDebug().S.s")>=4:break
    W(300);n=pg.evaluate("window.__notes");check('game over tune',262 in n,n[-6:])
    check('no page errors',not errs,errs)
    b.close()
srv.terminate()
print('\n'.join(res));print('FX TEST','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
