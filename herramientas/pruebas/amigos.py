import sys,json,urllib.request;sys.path.insert(0,'/tmp')
from jg import *
U='http://127.0.0.1:8127/'
with sync_playwright() as p:
    b=p.chromium.launch(args=A);G=[];I=[]
    for nom in('Ángel','Marta','Nilo'):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);g=c.new_page();g.nom=nom
        g.on('pageerror',lambda e,n=nom:print('ERR',n,(e.stack or str(e))[:400]));g.on('response',lambda r,n=nom:print('HTTP',n,r.status,r.url[-40:]) if r.status>=400 and 'favicon' not in r.url else 0);g.goto(U);g.wait_for_timeout(1500)
        r=g.evaluate("async n=>{const r=await(await fetch('/api/perfil/crear',{method:'POST',body:JSON.stringify({n,c:'prueba-1234'})})).json();localStorage.setItem('tri.perfil',JSON.stringify(r));localStorage.setItem('tri.name',JSON.stringify(r.n));return r}",nom)
        for t in {'Ángel':['brasa'],'Marta':['marea'],'Nilo':['duna']}[nom]:
            g.evaluate("async t=>{const P=JSON.parse(localStorage.getItem('tri.perfil'));const r=await(await fetch('/api/perfil/compra',{method:'POST',body:JSON.stringify({t,tk:P.tk})})).json();localStorage.setItem('tri.perfil',JSON.stringify({...P,...r}));localStorage.setItem('tri.tribe',JSON.stringify(t))}",t)
        g.goto(U);g.wait_for_timeout(1500);G.append(g)
    a,m,n=G
    def s(g,t=600,full=False):
        g.wait_for_timeout(t);I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    s(a)
    a.tap('#mAm');s(a,1200)
    for q in('marta','Nilo','Nadie'):
        a.fill('#nAm',q);a.tap('#fAm .b');a.wait_for_timeout(1200)
    s(a)
    for g in(m,n):
        g.evaluate("TRI_DEBUG.home()");g.wait_for_timeout(1500)
        if g is m:s(g)
        g.tap('#mAm');g.wait_for_timeout(1200)
        if g is m:s(g)
        g.evaluate("document.querySelector('.pet [data-si]').click()");g.wait_for_timeout(1300)
    m.evaluate("TRI_DEBUG.home()");n.evaluate("TRI_DEBUG.home()")
    a.evaluate("TRI_DEBUG.home()");a.wait_for_timeout(500);a.tap('#mAm');s(a,1500)
    a.evaluate("document.querySelector('[data-juega]').click()");a.wait_for_timeout(900);a.evaluate("document.querySelector('#oP [data-v=\"4l\"]').click()");a.wait_for_timeout(300);a.evaluate("[...document.querySelectorAll('#fiAm button')].forEach(b=>b.classList.contains('on')||b.click())");s(a,500)
    a.evaluate("mk.click()");a.wait_for_timeout(1500);a.evaluate("sit.click()");a.wait_for_timeout(1800);s(a)
    for g in(m,n):
        g.evaluate("TRI_DEBUG.home()");g.wait_for_timeout(1500)
        if g is m:s(g)
        g.tap('#mInv [data-si]');g.wait_for_timeout(1500)
        g.evaluate("sit.click()");g.wait_for_timeout(1500)
    s(n)
    a.wait_for_timeout(3000);a.evaluate("document.querySelector('[data-bot]').click()");a.wait_for_timeout(6000)
    for g in G:print(g.nom,g.evaluate("TRI_DEBUG.g?[TRI_DEBUG.g.me,TRI_DEBUG.g.s.libre,TRI_DEBUG.g.s.N,TRI_DEBUG.g.d.cfg.players.map(p=>p.tribe+(p.bot?'*':''))]:document.querySelector('#setupIn').innerText.slice(0,200)"))
    for T in range(4):
        for g in G:
            for _ in range(80):
                if g.evaluate("TRI_DEBUG.g.s.cur===TRI_DEBUG.g.me&&!TRI_DEBUG.g.busy"):break
                g.wait_for_timeout(300)
            else:print('no le toca',g.nom,T)
            if T==3 and g is m:break
            g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.act(['E'])");g.wait_for_timeout(900)
    print([g.evaluate("[TRI_DEBUG.g.s.turn,TRI_DEBUG.g.applied,TRI.hash(TRI_DEBUG.g.s)]") for g in G])
    s(a);a.evaluate("TRI_DEBUG.home()");s(a,2500);a.tap('#mAm');s(a,1800);m.evaluate("TRI_DEBUG.home()");s(m,2500);m.tap('#mAm');s(m,1800)
    o=Image.new('RGB',(398*7,852*((len(I)+6)//7)),'#f0f')
    for i,x in enumerate(I):o.paste(x,(398*(i%7),852*(i//7)))
    o.save('/tmp/amigos.png');b.close()
