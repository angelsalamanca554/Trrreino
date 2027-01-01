import sys,json,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required']
CFG="""([tr,sk,seed])=>{const G=TRI,cfg={v:G.VERSION,mode:'gloria',limit:30,N:15,tipo:'pangea',duo:true,seed,players:[{name:'Yo',tribe:tr[0],skin:sk[0]},{name:'Rival',tribe:tr[1],skin:sk[1],bot:true}]};
 const d={id:'t',kind:'solo',net:'solo',cfg,mine:[0],turns:[],draft:[],sent:0};localStorage.setItem('tri.g.t',JSON.stringify(d));localStorage.setItem('tri.tribus',JSON.stringify(G.TRIBE_KEYS));localStorage.setItem('tri.open',JSON.stringify('t'));localStorage.setItem('tri.games',JSON.stringify([{id:'t',kind:'Contra bots',names:['Yo','Rival'],info:'Turno 1',t:tr}]))}"""
def abre(p,tr=('confite','duna'),sk=('',''),w=390,h=780,dpr=2,seed=5,url='http://127.0.0.1:8124/index.html'):
    b=p.chromium.launch(args=A);c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=True,has_touch=True);g=c.new_page();g.add_init_script(FIX);g.errs=[]
    g.on('pageerror',lambda e:(g.errs.append(str(e)),print('ERR',(e.stack or str(e))[:700])));g.on('console',lambda m:print('CON',m.type,m.text[:400]) if m.type in('error','warning') and 'ERR_' not in m.text and 'GPU stall' not in m.text else 0)
    g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    g.goto(url);g.evaluate(CFG,[list(tr),list(sk),seed]);g.reload();g.wait_for_timeout(2500);return b,g
FIX="""(()=>{const r=performance.now.bind(performance);window.__f=null;performance.now=()=>window.__f===null?r():window.__f;const q=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>q(()=>f(performance.now()));})()"""
def tira(g,js,n,paso,box,out,cols=8,k=.5):
    """ejecuta js y saca n fotos cada «paso» ms"""
    g.evaluate("TRI_DEBUG.TEA.mide=()=>0;window.__f=performance.now()");g.evaluate(js);ims=[]
    for i in range(n):
        g.evaluate("([p])=>new Promise(ok=>{window.__f+=p;TRI_DEBUG.dirty();requestAnimationFrame(()=>requestAnimationFrame(ok))})",[paso if i else 1]);ims.append(Image.open(io.BytesIO(g.screenshot(clip=dict(x=box[0],y=box[1],width=box[2],height=box[3])))).convert('RGB'))
    W=int(ims[0].width*k);H=int(ims[0].height*k);o=Image.new('RGB',(W*cols,H*((n+cols-1)//cols)))
    for i,m in enumerate(ims):o.paste(m.resize((W,H)),((i%cols)*W,(i//cols)*H))
    o.save(out);g.evaluate("window.__f=null")
