import pathlib,re,json,subprocess
# copia del juego con las cuatro skins rediseñadas
R=pathlib.Path('/home/claude/copia');H=R/'herramientas/tropas';O=pathlib.Path(__file__).parent
s=''.join((H/f).read_text()+'\n' for f in ['iso.js','kit.js','gear.js','units.js','roster.js','extra.js','nuevas.js','nuevas2.js'])
# fuera lo que solo sirve para dibujar láminas
i=s.index('function render(');j=s.index('function slab(');s=s[:i]+s[j:]
for n in ['window.sheet3=','window.hoja=','window.edificios=']:
    while n in s:
        i=s.index(n);k=s.find('\n};',i);j=s.find('\n',i)
        # la sentencia acaba en la primera línea que deja las llaves cerradas
        d=0;p=i
        while True:
            c=s[p]
            if c in '{([':d+=1
            elif c in '})]':d-=1
            elif c==';' and d==0:break
            p+=1
        s=s[:i]+s[p+1:]
for c in ['crew','cape','wheel','ala']:
    assert re.search(r'const '+c+r'=',s),c
    s=re.sub(r'const '+c+r'=','let '+c+'=',s,1)
s=s.replace("'#fff'","'#ffffff'")
# que parpadeen las galletas de Confite
s=s.replace("b(0,0,0,14,13,8,'#c07a3e');m2(q=>b(q*3,.8,4.4,2.4,2.8,.7,CHO));","b(0,0,0,14,13,8,'#c07a3e');hueso('ojos',{p:[0,.8,4.4]},()=>m2(q=>b(q*3,0,0,2.4,2.8,.7,CHO)));")
s=s.replace("m2(q=>b(q*3,.8,3.9,2.4,2.8,.7,CHO));","hueso('ojos',{p:[0,.8,3.9]},()=>m2(q=>b(q*3,0,0,2.4,2.8,.7,CHO)));")
P=json.loads((O/'src/partes.json').read_text());
# las premium de la segunda vuelta (elige.cjs) van dentro del mismo bloque que las primeras
k_='\n}}\nfor(const k in SK_)if(!EX[k])delete SK_[k];';assert P['post'].count(k_)==1;P['post']=P['post'].replace(k_,'\n'+(R/'herramientas/skins/premium/elegidas.js').read_text()+k_)
P['piezas']+='\n'+(R/'herramientas/skins/redisenos.js').read_text();P['post']=P['post'].replace(" else if(tipo==='luna')"," else if(tipo==='rayoV'){cy(0,15,0,3.4,2,'#eef2f6',2.6);cy(0,17.4,0,2.8,2,'#eef2f6',2);zig(0,29,0,.9,z)} else if(tipo==='luna')",1)
for a,c in [("function box(x,y,z,w,h,d,col,o={}){","col=RC(col);if(o.top)o={...o,top:RC(o.top)};"),("function rod(a,b,r1,r2,col,n=6,glow,tw=0){","col=RC(col);"),("function slab(pts,z,th,col,glow){","col=RC(col);")]:
    assert a in s,a
    s=s.replace(a,a+c)
out='/* Las tropas del juego en piezas 3D articuladas. Lo junta build.py: el generador de tropas del juego más src/huesos.js. Va en el ámbito común porque skins.js lo amplía */\n'+P['pre']+s+(O/'src/huesos.js').read_text()
# 2) skins.js: los dibujos de tropas de las 54 skins, sin casas, árboles ni montañas
def quita(t):
    for n in ['casa(i)','casa()','torre()','torre(i)','edi()','edi(i)','arb(i)','arb()','roc(i)','roc()','fx()','fx(i)','te()']:
        i=0
        while True:
            m=re.compile(r'(?<=[,{\n ])'+re.escape(n)+r'\{').search(t,i)
            if not m:break
            d=0;p=m.end()-1
            while True:
                if t[p]=='{':d+=1
                elif t[p]=='}':
                    d-=1
                    if d==0:break
                p+=1
            e=p+1
            if t[e]==',':e+=1
            t=t[:m.start()]+t[e:];i=m.start()
    for n in ['to','torre','casa']:
        i=0
        while True:
            m=re.compile(r'(?<=[,{\n ])'+n+r':\(\)=>\{').search(t,i)
            if not m:break
            d=0;p=m.end()-1
            while True:
                if t[p]=='{':d+=1
                elif t[p]=='}':
                    d-=1
                    if d==0:break
                p+=1
            e=p+1
            if t[e]==',':e+=1
            t=t[:m.start()]+t[e:];i=m.start()
    return t
po=P['post'];po=po[:po.index('/* ---------- ciudades por nivel')]
def sinpx(t):
    for n in ['PX.']:
        i=0
        while True:
            m=re.compile(r'(?<=\n)PX\.\w+(\.\w+)?=').search(t,i)
            if not m:break
            d=0;p=m.end()
            while True:
                if t[p] in '{([':d+=1
                elif t[p] in '})]':d-=1
                elif t[p]==';' and d==0:break
                p+=1
            t=t[:m.start()]+t[p+1:];i=m.start()
    return t
sk='/* Las 54 skins en piezas 3D articuladas: los dibujos del generador de skins del juego más src/huesos2.js. Lo junta build.py */\n(()=>{\n'+quita(P['piezas'])+sinpx(quita(po))+(O/'src/huesos2.js').read_text()+'\n})();\n'
q='}}\nfor(const k in SK_)if(!EX[k])delete SK_[k];';assert sk.count(q)==1;sk=sk.replace(q,(O/'src/objetos.js').read_text()+q)
VIVAS=set(json.loads((R/'src/skins-datos.js').read_text().split('=',1)[1].rstrip().rstrip(';')))-{'bomberos','disco','magia','mariposas'}
for id in dict.fromkeys(re.findall(r"\nN_\('(\w+)'",sk)):
    if id in VIVAS:continue
    i=sk.index("\nN_('"+id+"'")+1;d=0;p=i+2
    while True:
        if sk[p] in '{([':d+=1
        elif sk[p] in '})]':
            d-=1
            if d==0:break
        p+=1
    sk=sk[:i]+sk[p+2:]
q=" if(BAR.includes(k)){esc=";assert sk.count(q)==1;sk=sk.replace(q," if(BAR.includes(k)&&!(e.x||{})[k]){esc=")
sk=sk.replace("'#fff'","'#ffffff'")
(O/'skins.js').write_text(sk);import gzip;print('skins',len(sk),len(gzip.compress(sk.encode())))
(O/'piezas.js').write_text(out)
d=subprocess.run(['node','-e',"""require('%s/src/engine.js');const G=globalThis.TRI,T={},U={};G.create({v:G.VERSION,N:17,np:3,mode:'gloria',tipo:'pangea',duo:true,seed:3,players:['confite','marea','aurea'].map(t=>({name:t,tribe:t,bot:true}))});for(const k of G.TRIBE_KEYS){const q=G.TRIBES[k];T[k]={n:q.n,col:q.col,rep:q.rep,sin:q.sin,mas:q.mas,est:q.est,eco:q.eco,ed:q.ed,pas:q.pas,pd:q.pd}}for(const k in G.UNITS){const u=G.UNITS[k];U[k]={n:u.n,c:u.c,a:u.a,d:u.d,hp:u.hp,m:u.m,r:u.r};if(u.tech)U[k].tec=u.tech;if(u.boat)U[k].boat=1;if(u.fly)U[k].fly=1;if(u.sup)U[k].sup=1}console.log(JSON.stringify({TRIBE_KEYS:G.TRIBE_KEYS,TRIBES:T,UNITS:U}))"""%R],capture_output=True,text=True,check=True).stdout.strip()
i=(R/'src/info.js').read_text();dif=re.search(r'I\.DIF = (\{.*?\]\});',i,re.S)[1]
(O/'datos.js').write_text('/* Nombres y cifras sacados de engine.js; dificultad, de info.js */\nwindow.TRI='+d+';\nconst DIF='+dif+';\n');print(len(out),len(d))
