# 2.3: deshacer visto en directo por el rival, guardián (sw.js) sin conexión y aviso que despierta la partida
import sys,json,time,urllib.request;sys.path.insert(0,'/tmp')
from jg import *
U='http://127.0.0.1:8127/'
def api(p,b=None):return json.loads(urllib.request.urlopen(urllib.request.Request(U+'api/'+p,data=json.dumps(b).encode() if b else None,headers={'content-type':'application/json'})).read())
with sync_playwright() as p:
    b=p.chromium.launch(args=A);G=[]
    for n,t in(('Ana','musgo'),('Bea','duna')):
        r=api('perfil/crear',{'n':n,'c':'clave-de-prueba'});r={**r,**api('perfil/compra',{'tk':r['tk'],'t':t})}
        c=b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True);g=c.new_page();g.nom=n;g.tk=r['tk'];g.t=t;g.red=[]
        g.on('pageerror',lambda e,n=n:print('ERR',n,(e.stack or str(e))[:400]));g.on('request',lambda q,g=g:g.red.append(q.url))
        g.goto(U);g.evaluate("v=>localStorage.setItem('tri.perfil',JSON.stringify(v))",r);G.append(g)
    a,m=G;api('SALAX/meta',{'np':2,'seed':77,'N':15,'mode':'gloria','limit':30,'v':a.evaluate('TRI.VERSION'),'tipo':'pangea'})
    for i,g in enumerate(G):api(f'SALAX/seat-{i}',{'tk':g.tk,'tribe':g.t})
    for g in G:g.goto(U+'?sala=SALAX');g.wait_for_timeout(4500);g.evaluate("TRI_DEBUG.TEA.mide=()=>0;modal.hidden=true;delete modal.dataset.must")
    h=lambda g:g.evaluate('TRI.hash(TRI_DEBUG.g.s)')
    def espera(f,s=20):
        t=time.time()
        while time.time()-t<s:
            if f():return round(time.time()-t,1)
            m.wait_for_timeout(150)
        return 'NO'
    print('dentro',[g.evaluate('!!TRI_DEBUG.g') for g in G],h(a)==h(m))
    MUEVE="""()=>{const q=TRI_DEBUG,G=TRI,s=q.g.s;for(const u of s.units.filter(u=>u.o===q.g.me))for(const t of G.moves(s,u)){const c=G.clone(s);G.apply(c,['M',u.id,t],[]);if(c.players[q.g.me].ex.join()===s.players[q.g.me].ex.join()){q.act(['M',u.id,t]);return [u.id,t,bDes.hidden]}}return null}"""
    vio=0
    for T in range(3):
        for g,o in((a,m),(m,a)):
            espera(lambda:g.evaluate('TRI_DEBUG.g.s.cur===TRI_DEBUG.g.me&&!TRI_DEBUG.g.busy&&!TRI_DEBUG.g.pumping'),40)
            h0=h(g);r=g.evaluate(MUEVE)
            if r and not r[2]:
                t1=espera(lambda:h(o)==h(g));g.evaluate('bDes.click()');ok=h(g)==h0;t2=espera(lambda:h(o)==h0);r2=g.evaluate(MUEVE);t3=espera(lambda:h(o)==h(g));print(T,g.nom,'mueve',t1,'deshace',ok,t2,'rehace',t3);vio+=1
            g.evaluate("""()=>{const q=TRI_DEBUG,c=JSON.parse(JSON.stringify(q.g.s)),L=[],ap=TRI.apply;TRI.apply=(s,a,e)=>{const r=ap(s,a,e);if(s===c&&!r)L.push(a.slice());return r};TRI_AI.turn(c);TRI.apply=ap;for(const a of L)if(a[0]!=='E'){modal.hidden=true;delete modal.dataset.must;q.act(a)}modal.hidden=true;delete modal.dataset.must;q.act(['E'])}""")
            if not espera(lambda:h(o)==h(g),40)!='NO':print('no coinciden',T)
    print('coinciden',h(a)==h(m),'marchas atrás',vio)
    # aviso: el rival juega mientras Ana mira; un push hace que pregunte ya
    espera(lambda:a.evaluate('TRI_DEBUG.g.s.cur===TRI_DEBUG.g.me&&!TRI_DEBUG.g.busy&&!TRI_DEBUG.g.pumping'),40)
    a.red.clear();a.wait_for_timeout(20000);print('consultas en mi turno, 20 s:',len([u for u in a.red if 'desde=' in u]))
    print('guardián',a.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"))
    ws=a.context.service_workers[0]
    a.red.clear();ws.evaluate("async()=>{const L=await clients.matchAll({type:'window',includeUncontrolled:true});for(const c of L)c.postMessage({sala:'SALAX'});return L.length}");a.wait_for_timeout(1200);print('tras el aviso pregunta',len([u for u in a.red if 'desde=' in u]))
    a.context.grant_permissions(['notifications'],origin=U[:-1])
    a.goto('about:blank');a.wait_for_timeout(500)
    print('notificación',ws.evaluate("async()=>{const e=new PushEvent('push',{data:JSON.stringify({c:'SALAX',t:'Te toca',b:'Contra Bea'})});Object.defineProperty(navigator,'x',{value:1});self.dispatchEvent(e);await new Promise(r=>setTimeout(r,800));return (await registration.getNotifications()).map(n=>[n.title,n.body,n.tag])}"))
    # segunda visita y sin conexión
    a.goto(U);a.wait_for_timeout(4000);a.red.clear();a.goto(U);a.wait_for_timeout(3000)
    print('guardado',ws.evaluate("async()=>{const o={};for(const n of await caches.keys())o[n]=(await (await caches.open(n)).keys()).length;return o}"))
    a.context.set_offline(True);a.goto(U);a.wait_for_timeout(3000);print('sin conexión: portada',a.evaluate("!home.hidden&&document.title"));a.evaluate("mBot.click()");a.wait_for_timeout(1500);print('bots',a.evaluate("!!document.getElementById('go')"));a.evaluate("go.click()");a.wait_for_timeout(3000);print('partida sin conexión',a.evaluate("!!TRI_DEBUG.g&&TRI_DEBUG.g.d.kind"))
    a.screenshot(path='/tmp/off.png');b.close()
