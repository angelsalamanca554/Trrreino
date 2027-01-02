import sys,json,urllib.request;sys.path.insert(0,'/tmp')
from jg import *
U='http://127.0.0.1:8127/'
def M(d=None):return json.loads(urllib.request.urlopen(urllib.request.Request(U+'_m',data=json.dumps(d).encode() if d else None)).read())
src=open('/tmp/partida.py').read();JS=src[src.index('"""async()')+3:src.index('return n}""")')+9]
with sync_playwright() as p:
    b=p.chromium.launch(args=A);G=[];I=[]
    for nom in('Ángel','Marta'):
        c=b.new_context(viewport={'width':390,'height':780},device_scale_factor=1,is_mobile=True,has_touch=True);g=c.new_page();g.nom=nom;g.errs=[]
        g.on('pageerror',lambda e,n=nom:print('ERR',n,(e.stack or str(e))[:300]));g.on('response',lambda r,n=nom:print('HTTP',n,r.status,r.url) if r.status>=400 and 'favicon' not in r.url else 0);g.goto(U);g.wait_for_timeout(1800);G.append(g)
    def s(g,t=500):g.wait_for_timeout(t);I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    a,m=G
    for g in G:
        g.tap('#chip');g.wait_for_timeout(400);g.fill('#pn',g.nom);g.fill('#pc','clave-prueba-'+g.nom);g.tap('#pok');g.wait_for_timeout(1500)
        if g is a:s(g)
        g.tap('#tN0');g.wait_for_timeout(800)
        if g is a:s(g)
        t='brasa' if g is a else 'marea'
        g.evaluate(f"document.querySelector('.tribes [data-t={t}]').click()");g.wait_for_timeout(600)
        if g is a:s(g)
        g.tap('#cs');g.wait_for_timeout(1200);print(g.nom,g.evaluate("JSON.parse(localStorage.getItem('tri.perfil'))"))
    # a Ángel le doy la skin antigua de Bomberos, como si la hubiera comprado en la 1.0
    k,v=[x for x in M() if x[1] and isinstance(x[1],dict) and x[1].get('n')=='Ángel'][0];v['k']=['bomberos'];M([k,v]);a.evaluate("localStorage.setItem('tri.skins','{\"brasa\":\"bomberos\"}')")
    for g in G:g.evaluate('TRI_DEBUG.home()');g.goto(U);g.wait_for_timeout(1800);g.evaluate("TRI_DEBUG.TEA.mide=()=>0")
    a.tap('#mOn');a.wait_for_timeout(900);a.evaluate("document.querySelector('#oP [data-v=\"2\"]').click()");a.wait_for_timeout(500);s(a);a.evaluate("mk.click()");a.wait_for_timeout(1800);s(a);cod=a.inner_text('.code').strip();print('sala',cod)
    a.evaluate("[...document.querySelectorAll('#setupIn .b')].map(b=>b.id+':'+b.textContent)");bt=a.evaluate("[...document.querySelectorAll('#setupIn .b')].map(b=>b.id+':'+b.textContent)");print(bt)
    def entra(g):
        g.evaluate("(document.getElementById('in')||document.getElementById('sit')||[...document.querySelectorAll('#setupIn .b')].find(b=>/Entrar|Sentar|¡A jugar|Unirme/.test(b.textContent))).click()")
    entra(a);a.wait_for_timeout(1500);s(a)
    m.tap('#mOn');m.wait_for_timeout(900);m.fill('#cd',cod);m.evaluate("join.click()");m.wait_for_timeout(1500);s(m);entra(m);m.wait_for_timeout(5000);a.wait_for_timeout(3000);s(a);s(m)
    for g in G:print(g.nom,g.evaluate("TRI_DEBUG.g?[TRI_DEBUG.g.s.v,TRI_DEBUG.g.me,TRI_DEBUG.g.d.cfg.players.map(p=>[p.tribe,p.skin])]:0"))
    import collections
    C=collections.Counter()
    for g in G:g.on('request',lambda r,x=g.nom:C.update([x+(' vivo' if r.url.endswith('/vivo') else ' mira' if 'desde=' in r.url else ' otro')]) if '/api/' in r.url else 0)
    PASO="""async(n)=>{const q=TRI_DEBUG,G=q.g,w=ms=>new Promise(r=>setTimeout(r,ms));window.__L=window.__L&&window.__L.t===G.s.turn?window.__L:(()=>{const c=JSON.parse(JSON.stringify(G.s)),L=[];const ap=TRI.apply;TRI.apply=(s,a,e)=>{const r=ap(s,a,e);if(s===c&&!r)L.push(a.slice());return r};try{TRI_AI.turn(c)}finally{TRI.apply=ap}return {t:G.s.turn,L:L.filter(a=>a[0]!=='E')}})();let k=0;while(__L.L.length&&k<n){modal.hidden=true;delete modal.dataset.must;G.mira=0;q.act(__L.L.shift());k++;await w(250)}return __L.L.length}"""
    val=lambda g:g.evaluate("TRI.hash(TRI_DEBUG.g.s)")
    import time
    for T in range(9):
        for g in G:
            o=m if g is a else a
            for _ in range(120):
                if g.evaluate("TRI_DEBUG.g.s.cur===TRI_DEBUG.g.me&&!TRI_DEBUG.g.busy&&!TRI_DEBUG.g.pumping"):break
                g.wait_for_timeout(250)
            else:print('no le toca',g.nom,T)
            R=[];sigue=True
            while sigue:
                q=g.evaluate(PASO,3);sigue=q>0;t0=time.time();h=val(g)
                while time.time()-t0<14 and val(o)!=h:o.wait_for_timeout(150)
                R.append(round(time.time()-t0,1) if val(o)==h else 'NO')
                if T==7 and g is a and len(R)==1:s(o,100)
            if T==4 and g is a:  # el rival recarga a mitad de turno
                o.reload();o.wait_for_timeout(2500);o.evaluate("TRI_DEBUG.g||document.querySelector('#mGo').click()");t0=time.time()
                while time.time()-t0<25 and val(o)!=h:o.wait_for_timeout(200)
                print('recarga',val(o)==h,round(time.time()-t0,1))
            if T==5 and g is a:  # alguien manda un directo que no coincide
                o.evaluate("TRI_DEBUG.g.dir.a[0]=['M',999,1]")
            g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.act(['E'])");t0=time.time()
            while time.time()-t0<25 and not o.evaluate("TRI_DEBUG.g.s.cur===TRI_DEBUG.g.me&&!TRI_DEBUG.g.pumping"):o.wait_for_timeout(150)
            print(T,g.nom,'retraso en directo',R,'fin→le toca',round(time.time()-t0,1),'igual',val(a)==val(m),flush=True)
    print(C);s(a);s(m)
    o=Image.new('RGB',(398*6,790*((len(I)+5)//6)),'#f0f')
    for i,x in enumerate(I):o.paste(x,(398*(i%6),790*(i//6)))
    o.save('/tmp/directo.png');b.close()
