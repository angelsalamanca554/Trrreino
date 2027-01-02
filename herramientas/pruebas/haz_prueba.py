import re,pathlib
pathlib.Path('/tmp/prueba2').mkdir(exist_ok=True)
h=open('/home/claude/copia/public/index.html').read()
pre='''<script>/* copia privada de prueba: todo desbloqueado y sin servidor; nada de esto va en el juego de verdad */
(() => { const P = {tk: 'prueba.prueba', n: 'Ángel', m: 20, t: [], k: [], j: 0, g: 0, vs: [], ult: []}; window.__perfil = P; const EJ = {yo: {id: 'yo', n: 'Ángel', j: 5, g: 3, t: 'aurea'}, am: [{id: 'ejemplo-1', n: 'Ejemplo Uno', j: 7, g: 3, t: 'marea', tribus: 3, vs: {j: 4, g: 2, p: 1}, ult: []}, {id: 'ejemplo-2', n: 'Ejemplo Dos', j: 2, g: 0, t: 'duna', tribus: 2, vs: {j: 2, g: 1, p: 1}, ult: []}], pe: [], so: [], inv: [], quiza: [], par: [{c: 'EJEMP', n: ['Ángel', 'Ejemplo Uno', 'Ejemplo Dos', 'Olmo'], mio: 0, cur: 1, llena: true, turno: 12, lim: 30, pts: [3150, 2840, 1975, 2410], libre: 1, tipo: 'continentes', mode: 'gloria', np: 4, t: ['aurea', 'marea', 'duna', 'musgo']}]};  const f = window.fetch.bind(window); window.fetch = (u, o) => { const s = String(u); if (/\\/perfil\\/amigos/.test(s)) return Promise.resolve(new Response(JSON.stringify(EJ), {headers: {'content-type': 'application/json'}})); if (/\\/perfil\\/avisos/.test(s)) return Promise.resolve(new Response('{"so":[],"inv":[],"par":[]}', {headers: {'content-type': 'application/json'}})); if (/\\/perfil\\/(amigo|noamigo|invita)/.test(s)) return Promise.resolve(new Response('{"error":"En la copia de prueba no se puede: funcionará en la web"}', {status: 400, headers: {'content-type': 'application/json'}})); if (/^\\/api\\/perfil/.test(s)) return Promise.resolve(new Response(JSON.stringify(P), {headers: {'content-type': 'application/json'}})); if (/^\\/(api|version)/.test(s)) return Promise.resolve(new Response('', {status: 404})); return f(u, o); }; })();</script>'''
assert '<meta name="theme-color"' in h
h=h.replace('<meta name="theme-color"',pre+'<meta name="theme-color"',1)
k=h.index('const TRI_VISTA = ');k=h.rindex('<script>',0,k)
h=h[:k]+'''<script>{ const P = window.__perfil; P.t = TRI.TRIBE_KEYS.slice(); P.k = Object.keys(TRI_SKINS); try { const v = JSON.parse(localStorage.getItem('tri.perfil') || 'null'); localStorage.setItem('tri.perfil', JSON.stringify({...P, ...(v && v.n ? {n: v.n} : {})})); } catch (e) {} }</script>'''+h[k:]
h=h.replace('</head>','<style>#mAm[hidden]{display:flex!important}</style></head>',1) if '</head>' in h else h.replace('<body','<style>#mAm[hidden]{display:flex!important}</style><body',1)
h=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>','',h)
h=h.replace('"/guia/','"guia/').replace('/guia/${i}','guia/${i}').replace("'/guia/","'guia/").replace('`/guia','`guia')
open('/tmp/prueba2/index.html','w').write(h);print(len(h))
# los sonidos de cada tribu, en un solo archivo: una página privada no admite más de 512
import json,os,glob
S='/home/claude/copia/public/son/';T={};L=sorted({os.path.basename(f)[2:-4] for f in glob.glob(S+'[ctp]_*.mp3')});os.makedirs('/home/claude/p/son',exist_ok=True)
for k in L:
    o=0;out=b''
    for q in 'ctp':
        f=S+q+'_'+k+'.mp3'
        if os.path.exists(f):d=open(f,'rb').read();T[q+'_'+k]=[o,len(d)];o+=len(d);out+=d
    open('/home/claude/p/son/k_'+k+'.mp3','wb').write(out)
h=open('/tmp/prueba2/index.html').read()
a="return f(u, o); }; })();</script>";assert a in h
h=h.replace(a,"const q = /son\\/([ctp]_(\\w+))\\.mp3/.exec(s); if (q && TR[q[1]]) { const [d, n] = TR[q[1]]; JU[q[2]] = JU[q[2]] || f('son/k_' + q[2] + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); return JU[q[2]].then(b => new Response(b.slice(d, d + n))); } return f(u, o); }; const JU = {}, TR = "+json.dumps(T,separators=(',',':'))+"; })();</script>",1)
# y las láminas de cada skin (la hoja, las tiras y el gigante), lo mismo: un paquete por skin; quedan sueltas la miniatura y la animada
import shutil
P='/home/claude/p/';A='/home/claude/copia/public/'
for d in ('art','guia','musica','tropas','skins'):shutil.rmtree(P+d,ignore_errors=True);shutil.copytree(A+d,P+d)
for f in glob.glob(P+'son/*'):
    if os.path.basename(f)[:2] in ('c_','t_','p_') or os.path.basename(f)[:2]=='k_' and os.path.basename(f)[2:-4] not in L:os.remove(f)
for f in glob.glob(S+'*.mp3'):
    if os.path.basename(f)[:2] not in ('c_','t_','p_'):shutil.copy(f,P+'son/')
Z={}
for f in sorted(glob.glob(P+'skins/*.webp')):
    n=os.path.basename(f)[:-5];k=n.split('-')[0]
    if n.endswith(('-m','-v')):continue
    if k+'-g' not in Z.get(k,{}) and not os.path.exists(P+f'skins/{k}-g.webp') or k in 'ajedrez avispas inframundo lunalobo megalodon unicornios ventisca'.split():continue   # estas van sueltas: ya caben
    d=open(f,'rb').read();m=Z.setdefault(k,{});o=sum(x[1] for x in m.values());m[n]=[o,len(d)];open(P+f'skins/{k}-pak.webp','ab').write(d);os.remove(f)
IM="""<script>(() => { const Z = @Z@, JU = {}, d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); const pide = k => JU[k] = JU[k] || fetch('skins/' + k + '-pak.webp').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
Object.defineProperty(HTMLImageElement.prototype, 'src', {...d, set(u) { const q = /skins\\/(([a-z0-9]+)(?:-(?:c\\d+|g))?)\\.webp/.exec(u), z = q && Z[q[2]] && Z[q[2]][q[1]]; if (!z) { d.set.call(this, u); return; } pide(q[2]).then(b => d.set.call(this, URL.createObjectURL(new Blob([b.slice(z[0], z[0] + z[1])], {type: 'image/webp'}))), () => { delete JU[q[2]]; d.set.call(this, 'skins/no.webp'); }); }}); })();</script>""".replace('@Z@',json.dumps(Z,separators=(',',':')))
h=h.replace('<meta name="theme-color"',IM+'<meta name="theme-color"',1)
h=h.replace('</title>','</title><meta name="claude:search" content="Copia jugable de Prolitopia 2.2, juego de estrategia por turnos con tribus, ciudades y tropas en 3D, parecido a Polytopia. Todo desbloqueado para probarlo contra bots o en un solo móvil.">',1)
open('/home/claude/p/index.html','w').write(h);print(len(L),'paquetes de sonido',len(Z),'de skins',sum(len(f) for _,_,f in os.walk(P)),'archivos')
