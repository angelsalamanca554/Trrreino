import sys,json;sys.path.insert(0,'/tmp')
from jg import *
U='http://127.0.0.1:8127/'
with sync_playwright() as p:
    b=p.chromium.launch(args=A);G=[];I=[]
    for nom,t in(('Angel','brasa'),('Marta','marea'),('Nilo','duna')):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);g=c.new_page();g.nom=nom
        g.on('pageerror',lambda e,n=nom:print('ERR',n,(e.stack or str(e))[:400]));g.on('response',lambda r,n=nom:print('HTTP',n,r.status,r.url[-40:]) if r.status>=400 and 'favicon' not in r.url else 0);g.goto(U);g.wait_for_timeout(1200)
        g.evaluate("async n=>{const r=await(await fetch('/api/perfil/crear',{method:'POST',body:JSON.stringify({n,c:'prueba-1234'})})).json();localStorage.setItem('tri.perfil',JSON.stringify(r));localStorage.setItem('tri.name',JSON.stringify(r.n))}",nom)
        g.evaluate("async t=>{const P=JSON.parse(localStorage.getItem('tri.perfil'));const r=await(await fetch('/api/perfil/compra',{method:'POST',body:JSON.stringify({t,tk:P.tk})})).json();localStorage.setItem('tri.perfil',JSON.stringify({...P,...r}));localStorage.setItem('tri.tribe',JSON.stringify(t))}",t)
        g.goto(U);g.wait_for_timeout(1200);G.append(g)
    a,m,n=G
    def s(g,t=600):
        g.wait_for_timeout(t);I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    a.tap('#mAm');a.wait_for_timeout(1000)
    for q in('Marta','Nilo'):
        a.fill('#nAm',q);a.tap('#fAm .b');a.wait_for_timeout(1000)
    for g in(m,n):
        g.evaluate("TRI_DEBUG.home()");g.wait_for_timeout(1200);g.tap('#mAm');g.wait_for_timeout(1200);g.evaluate("document.querySelector('.pet [data-si]').click()");g.wait_for_timeout(1000);g.evaluate("TRI_DEBUG.home()")
    a.evaluate("TRI_DEBUG.home()");a.wait_for_timeout(500);a.tap('#mAm');a.wait_for_timeout(1500)
    a.evaluate("document.querySelector('[data-juega]').click()");a.wait_for_timeout(900);a.evaluate("document.querySelector('#oP [data-v=\"4l\"]').click()");a.wait_for_timeout(300);a.evaluate("[...document.querySelectorAll('#fiAm button')].forEach(b=>b.classList.contains('on')||b.click())");s(a,500)
    print(a.evaluate("[...document.querySelectorAll('#setupIn [id^=o]')].map(x=>[x.id,x.innerText.replace(/\\n/g,'/')])"))
    a.evaluate("const q=document.querySelector('#oM [data-v=gloria]');q&&q.click()")
    a.evaluate("mk.click()");a.wait_for_timeout(1500);a.evaluate("sit.click()");a.wait_for_timeout(1800)
    for g in(m,n):
        g.evaluate("TRI_DEBUG.home()");g.wait_for_timeout(1500);g.tap('#mInv [data-si]');g.wait_for_timeout(1500);g.evaluate("sit.click()");g.wait_for_timeout(1500)
    a.wait_for_timeout(3000);a.evaluate("document.querySelector('[data-bot]').click()");a.wait_for_timeout(6000)
    print(a.evaluate("[TRI_DEBUG.g.s.mode,TRI_DEBUG.g.s.limit]"))
    lim=a.evaluate("TRI_DEBUG.g.s.limit") or 30
    for T in range(lim+2):
        fin=False
        for g in G:
            for _ in range(160):
                e=g.evaluate("TRI_DEBUG.g.s.over?2:TRI_DEBUG.g.s.cur===TRI_DEBUG.g.me&&!TRI_DEBUG.g.busy?1:0")
                if e:break
                g.wait_for_timeout(150)
            else:print('no le toca',g.nom,T)
            if e==2:fin=True;continue
            g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.act(['E'])");g.wait_for_timeout(350)
        if fin:break
    a.wait_for_timeout(5000);print('fin',T,[g.evaluate("[TRI_DEBUG.g.s.turn,TRI.hash(TRI_DEBUG.g.s),TRI_DEBUG.g.s.over,TRI.puestos(TRI_DEBUG.g.s)]") for g in G])
    for g in G:s(g,2500)
    print([g.evaluate("JSON.parse(localStorage.getItem('tri.perfil')).m") for g in G])
    a.evaluate("rev.click()");s(a,4000);m.evaluate("TRI_DEBUG.home()");s(m,2500);m.tap('#mAm');s(m,2000)
    o=Image.new('RGB',(398*len(I),844),'#f0f')
    for i,x in enumerate(I):o.paste(x,(398*i,0))
    o.save('/tmp/fin.png');b.close()
