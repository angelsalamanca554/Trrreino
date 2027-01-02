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
open('/home/claude/p/index.html','w').write(h);print(len(L),'paquetes')
