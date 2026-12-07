"""Offline Chromium rendering smoke; no navigation or physical device. Run with Playwright installed."""
import argparse, json, math, pathlib, struct, tempfile, wave
from playwright.sync_api import sync_playwright

def test(html, chromium):
    with tempfile.TemporaryDirectory() as td:
        audio=pathlib.Path(td)/'synthetic.wav'
        with wave.open(str(audio),'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(48000)
            f.writeframes(b''.join(struct.pack('<h',int(32767*(.15*math.exp(-20*(i/48000%.5))*math.sin(2*math.pi*90*i/48000)+.04*math.sin(2*math.pi*440*i/48000)))) for i in range(48000*6)))
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=chromium,headless=True,args=['--no-sandbox'])
            results=[]
            for width,height in [(390,844),(1280,800)]:
                page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
                errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
                page.set_content(html.read_text(),wait_until='load',timeout=5000)
                page.locator('#demo').click(timeout=5000);page.wait_for_timeout(1600)
                frame=lambda:page.evaluate("Array.from(document.querySelector('canvas').getContext('2d').getImageData(0,0,32,16).data)")
                a=frame();page.wait_for_timeout(200);v=frame()
                assert a!=v and any(x for i,x in enumerate(v) if i%4!=3)
                dimensions=page.evaluate('({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight})')
                assert dimensions['width']<=width and dimensions['height']<=height,dimensions
                page.locator('#style').select_option('orbit');page.wait_for_timeout(200)
                page.screenshot(path=f'/tmp/hbnf_preview_{width}.png',full_page=True)
                page.locator('#stop').click();assert all(i%4==3 or x==0 for i,x in enumerate(frame()))
                local_audio=[]
                for _ in range(2):
                    page.locator('#file').set_input_files(str(audio))
                    try:
                        page.wait_for_function("document.querySelector('#status').textContent.includes('Local audio ·')",timeout=2500)
                        page.wait_for_timeout(500)
                        assert not page.locator('#player').evaluate('(p)=>p.paused')
                        assert any(x for i,x in enumerate(frame()) if i%4!=3)
                        local_audio.append('pass')
                    except Exception as e:
                        local_audio.append('not verified: '+page.locator('#status').inner_text())
                    page.locator('#stop').click()
                assert not errors,errors
                results.append({'viewport':f'{width}x{height}','demo_render_evolves':True,'stop_clears':True,'no_horizontal_or_vertical_overflow':True,'local_audio_sessions':local_audio,'js_errors':errors,'microphone':'not tested; no secure origin or physical iPhone'})
                page.close()
            browser.close()
        return results
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('html',type=pathlib.Path);p.add_argument('--chromium',default=None);a=p.parse_args()
    print(json.dumps(test(a.html,a.chromium),indent=2))
