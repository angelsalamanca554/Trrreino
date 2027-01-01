import sys;sys.path.insert(0,'/tmp')
from esc import *
import time
def corre(tr,sk,calm=False,off=False,turnos=10,foto=None,seed=5):
    with sync_playwright() as p:
        b,g=abre(p,w=390,h=844,dpr=1,tr=tr,sk=sk,seed=seed)
        if calm:g.emulate_media(reduced_motion='reduce');g.reload();g.wait_for_timeout(2000)
        g.evaluate("TRI_DEBUG.TEA.mide=()=>0");
        if off:g.evaluate("TRI_DEBUG.TEA.activa(false)")
        I=[];t0=time.time();nt=0;esp=[]
        for T in range(turnos):
            r=g.evaluate("""async()=>{const q=TRI_DEBUG,G=q.g,w=ms=>new Promise(r=>setTimeout(r,ms));if(!G||G.s.over)return 'fin';
             const c=JSON.parse(JSON.stringify(G.s));const L=[];const ap=TRI.apply;TRI.apply=(s,a,e)=>{const r=ap(s,a,e);if(s===c&&!r&&s.cur!==undefined)L.push(a.slice?a.slice():a);return r};try{TRI_AI.turn(c)}catch(e){TRI.apply=ap;return 'ia '+e.stack}TRI.apply=ap;
             let n=0;for(const a of L){if(a[0]==='E')continue;modal.hidden=true;delete modal.dataset.must;G.mira=0;if(a[0]==='M'||a[0]==='A')q.tap&&(G.sel=a[1]);if(q.act(a)){n++;q.ui()}await w(a[0]==='A'||a[0]==='M'||a[0]==='C'?650:60)}
             window.__n=n;return n}""")
            if r=='fin':break
            if isinstance(r,str):print(r[:300]);break
            nt+=r;
            if foto and T in foto:g.evaluate("TRI_DEBUG.g.sel=null;TRI_DEBUG.g.tile=-1;modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.ui()");g.wait_for_timeout(500);I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
            g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.act(['E'])");t1=time.time()
            while time.time()-t1<60:
                g.wait_for_timeout(250)
                if foto and T in foto and len(I)%3:I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
                if g.evaluate("(()=>{const G=TRI_DEBUG.g;return !G||G.s.over||(!G.busy&&G.s.cur===0)})()"):break
            esp.append(round(time.time()-t1,1))
        print(tr,sk,'calma' if calm else '','2D' if off else '3D','turnos',len(esp),'jugadas',nt,'espera rival',esp,'ms/fotograma',g.evaluate("TRI_DEBUG.TEA.ms&&TRI_DEBUG.TEA.ms.toFixed(0)"),'errores',g.errs[:3],flush=True)
        if I:
            o=Image.new('RGB',(398*len(I),844),'#f0f')
            for i,m in enumerate(I):o.paste(m,(398*i,0))
            o.save('/tmp/part.png')
        b.close()
if __name__=='__main__':
    m=sys.argv[1]
    if m=='a':corre(('marea','duna'),('',''),turnos=14,foto=[5,10])
    if m=='b':corre(('confite','vispera'),('desayuno','vacio'),turnos=10,seed=9);corre(('brasa','panal'),('voltio','escarabajos'),calm=True,turnos=8)
    if m=='c':corre(('cienaga','escarcha'),('','ventisca'),off=True,turnos=10);corre(('farandula','abisal'),('horrores','megalodon'),turnos=8,seed=21)
