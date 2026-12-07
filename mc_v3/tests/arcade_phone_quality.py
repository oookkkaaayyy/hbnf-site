#!/usr/bin/env python3
"""Offline, exact-source Arcade UI test. No device, site, or database mutation.
Run: python3 mc_v3/tests/arcade_phone_quality.py [--chromium /path/to/chromium]
Chromium touch emulation checks native hit targets; actual iOS Safari remains a device gate.
"""
import argparse, json, re, os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'site'
GAMES = {'snake':'Snake','pong':'Pong','breakout':'Breakout','tetris':'Tetris','invaders':'Invaders','frogger':'Frogger','maze':'Night Maze','racer':'Grand Prix','flappy':'Flappy','four':'Connect Four','dino':'Dino Run','tron':'Tron','hockey':'Air Hockey','putt':'Putting','lander':'Lunar Lander'}
SETUP = r'''<script>(function(){var store={hbme_guest:'1'},cookie='';Object.defineProperty(document,'cookie',{configurable:true,get:function(){return cookie},set:function(v){cookie=v}});['localStorage','sessionStorage'].forEach(function(k){try{Object.defineProperty(window,k,{configurable:true,value:{getItem:function(k){return Object.prototype.hasOwnProperty.call(store,k)?store[k]:null},setItem:function(k,v){store[k]=String(v)},removeItem:function(k){delete store[k]}}})}catch(e){}});
window.fetch=function(url,init){var p=String(url);var j=p.indexOf('arcade_profile')>=0?{guest:true}:p.indexOf('arcade_agg')>=0?{players:[],agg:[]}:p.indexOf('arcade_ch_list')>=0?{list:[],record:[]}:p.indexOf('/arcade/id')>=0?{d:'test-device-offline'}:p.indexOf('/hbnf/g?')>=0?{s:0,g:0,n:1,a:0,b:0,me:-1,p1:0,p2:0,w:0,cd:0,l:0,x:0,r:0}:p.indexOf('/gb/s')>=0?{c:[0,0]}:[];return Promise.resolve({ok:true,status:200,json:function(){return Promise.resolve(j)},text:function(){return Promise.resolve(JSON.stringify(j))}})};navigator.sendBeacon=function(){return true};var append=Node.prototype.appendChild;Node.prototype.appendChild=function(node){if(node&&node.tagName==='SCRIPT'&&/^\/arcade\/arcade\.js(?:\?|$)/.test(node.getAttribute('src')||'')){node.removeAttribute('src');node.textContent=ARCADE_SOURCE;}return append.call(this,node)};})();</script>'''

def html_for(phone, legacy=False, standalone=False):
    s=(ROOT/('phone/index.html' if phone else 'play/index.html')).read_text()
    src=json.dumps((ROOT/'arcade.js').read_text()).replace('</script','<\\/script')
    setup=SETUP.replace('ARCADE_SOURCE',src)
    if standalone: setup += '<script>Object.defineProperty(navigator,"standalone",{value:true,configurable:true});document.documentElement.classList.add("sa");</script>'
    s=s.replace('<head>','<head>'+setup,1)
    def style(m):
        a=m.group(1).split('?')[0].removeprefix('../').removeprefix('/arcade/')
        if a=='phone.css': a='phone/phone.css'
        css=(ROOT/a).read_text()
        if legacy and a=='arcade.css':
            css=re.sub(r'/\* ios12-preview-layout:start \*/[\s\S]*?/\* ios12-preview-layout:end \*/',lambda m:m.group().replace('@supports not (inset:0)','@supports (display:block)'),css)
        return '<style>'+css+'</style>'
    def script(m):
        a=m.group(1).split('?')[0].removeprefix('../').removeprefix('/arcade/')
        if a in ('engine.js','local.js'):a='phone/'+a
        elif a=='qr.js':a='play/qr.js'
        return '<script>'+re.sub('</script','<\\\\/script',(ROOT/a).read_text(),flags=re.I)+'</script>'
    s=re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"[^>]*>',style,s)
    return re.sub(r'<script\s+src="([^"]+)"[^>]*></script>',script,s)

def tap(page, loc, touch):
    loc.scroll_into_view_if_needed(timeout=5000)
    box=loc.bounding_box();assert box and box['width']>0 and box['height']>0
    x=box['x']+box['width']/2;y=box['y']+box['height']/2
    assert loc.evaluate('(e,p)=>e.contains(document.elementFromPoint(p.x,p.y))',{'x':x,'y':y}), (loc,box)
    if touch: page.touchscreen.tap(x,y)
    else: page.mouse.click(x,y)

def check_guide(page, game):
    p=page.locator('#pop');assert p.locator('.lbt').inner_text()==GAMES[game]
    assert p.locator('.gob').inner_text().strip()
    assert p.locator('.guide-label').inner_text()=='Touch controls'
    # Explicit block-level label and explanation spacing, no clipped content.
    p.locator('.gmore').evaluate('(e)=>e.open=true')
    assert p.locator('.gtab .gr').count()>=1
    assert p.locator('.guide').evaluate('e=>{let r=e.getBoundingClientRect();return e.scrollWidth<=e.clientWidth+2&&r.width>0&&Array.from(e.querySelectorAll(".gc span,.gr span")).every(x=>x.scrollWidth<=x.clientWidth+2&&getComputedStyle(x.querySelector("b")).display==="block")}')
    if game=='putt':assert 'Swipe up and release' in p.locator('.gctl').inner_text() and 'Hold A' not in p.locator('.gctl').inner_text()

def run(browser,phone,w,h,touch,standalone,legacy):
    ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if touch else 1,has_touch=touch,is_mobile=touch,service_workers='block')
    ctx.route('**/*',lambda r:r.abort())
    page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html_for(phone,legacy,standalone),wait_until='domcontentloaded')
    page.wait_for_function('document.querySelectorAll(".cab").length===15',timeout=15000)
    for g in GAMES:
        tile=page.locator('.cab[data-k="'+g+'"]')
        tap(page,tile,touch);page.locator('#pop .lbt').wait_for()
        check_guide(page,g)
        tap(page,page.locator('#pop [data-x]').first,touch)
        page.locator('#pop').wait_for(state='detached')
    # Actual native taps, not forced element clicks: header actions, adjacent grid targets,
    # scrolling and modal close. Launch and pause the real local engine as guest/practice.
    if phone and w<h and not legacy:
        tap(page,page.locator('.cab[data-k="putt"]'),touch)
        tap(page,page.locator('#pop [data-pm="practice"]'),touch)
        page.wait_for_function('window.__arcadeDebug().S.s===3&&!!document.querySelector(".putt-wind")',timeout=12000)
        assert page.locator('.putt-wind').inner_text()=='Wind: calm'
        assert page.locator('.putt-wind').evaluate('e=>{let r=e.getBoundingClientRect(),p=e.closest(".surf").getBoundingClientRect();return r.top>=p.top&&r.bottom<=p.bottom&&r.right<=p.right}')
        # Drive the actual local engine offline with two legal input commands, never a live game.
        for i in range(2):
            page.evaluate('()=>window.__arcadeLocal.send("in",+localStorage.getItem("hbnfg"),"d=x&v=1305")')
            page.wait_for_function('(n)=>window.__arcadeDebug().S.x===n',arg=i+1,timeout=5000)
            page.wait_for_timeout(1700)
        page.wait_for_function(r'document.querySelector(".putt-wind")&&/Wind: (← Left|Right →) · [1-4]\/4/.test(document.querySelector(".putt-wind").textContent)',timeout=5000)
        wv=page.evaluate('window.__arcadeDebug().S.wind');label=page.locator('.putt-wind').inner_text()
        assert str(abs(wv))+'/4' in label and ('Left' in label)==(wv<0)
        tap(page,page.locator('#qx'),touch);page.locator('#pz').wait_for()
        tap(page,page.locator('#pzr'),touch);page.locator('#pz').wait_for(state='detached')
    assert not errors,errors
    print('PASS', 'phone' if phone else 'cart', w,h,'touch' if touch else 'mouse','standalone' if standalone else 'browser','legacy geometry' if legacy else '', '15 guides / native targets',flush=True)
    ctx.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'));ap.add_argument('--case',type=int,action='append',help='Only these zero-based viewport cases');args=ap.parse_args()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=args.chromium,headless=True,args=['--no-sandbox'])
        try:
            for i,spec in enumerate([(True,390,844,True,False,False),(True,440,956,True,True,False),(True,844,390,True,False,False),(False,390,844,True,False,False),(False,768,1024,True,True,True),(False,1440,900,False,False,False)]):
                if args.case is None or i in args.case:run(b,*spec)
        finally:b.close()
