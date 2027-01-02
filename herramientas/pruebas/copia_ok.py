import sys;sys.path.insert(0,'/tmp')
from jg import *
import http.server,threading
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/home/claude/p',**k)
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8133),Q).serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=A);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);g=c.new_page();I=[];F=set()
    g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:400]));g.on('response',lambda r:F.add((r.status,r.url[-50:])) if r.status>=400 else 0);g.goto('http://127.0.0.1:8133/');g.wait_for_timeout(2000)
    def s(t=300):g.wait_for_timeout(t);I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    s();g.tap('#mAm');s(1500);g.evaluate("TRI_DEBUG.home()");g.tap('#mTest');s(900);g.evaluate("TRI_DEBUG.home()");g.tap('#mBot');g.wait_for_timeout(700);g.evaluate("document.querySelector('#oP [data-v=\"4l\"]').click()");g.wait_for_timeout(300);g.evaluate("[...document.querySelectorAll('#setup button')].find(x=>/jugar/i.test(x.innerText)).click()");s(4000)
    print(F);o=Image.new('RGB',(398*len(I),844),'#f0f')
    for i,x in enumerate(I):o.paste(x,(398*i,0))
    o.save('/tmp/copia.png');b.close()
