"""Junta lo que deja gen.cjs en public/skins/<skin>.webp (la lámina), <skin>-m.webp (la muestra de la tienda) y src/skins-datos.js (medidas)."""
import json,pathlib
from PIL import Image
A=pathlib.Path(__file__).parent;R=A.parent.parent;T=A/'tmp';P=R/'public/skins';P.mkdir(exist_ok=True)
DES=json.loads((A/'textos.json').read_text());F=R/'src/skins-datos.js'
S=json.loads(F.read_text().split('=',1)[1].rstrip().rstrip(';')) if F.exists() else {}
def lee(d,q,k):
    im=Image.frombytes('RGBA',(q[1],q[2]),(d/(q[0]+'.raw')).read_bytes()).convert('RGBa')
    return im.resize((max(1,round(q[1]*k)),max(1,round(q[2]*k))),Image.LANCZOS).convert('RGBA')
tot=0
for d in sorted(T.iterdir()):
    s=d.name;meta=json.loads((d/'meta.json').read_text());f=json.loads((d/'ficha.json').read_text());ims=[]
    for q in meta:
        k=.5 if q[0][0]=='u' else .5 if q[0][0]=='m' else 2.5/6;ims.append((q,lee(d,q,k),k))
    orden=sorted([v for v in ims if v[0][0][0]!='m'],key=lambda z:-z[1].height);x=y=rh=0;W=1500;pos={}
    for q,im,k in orden:
        if x+im.width>W:x=0;y+=rh+2;rh=0
        pos[q[0]]=(x,y);x+=im.width+2;rh=max(rh,im.height)
    L=Image.new('RGBA',(W,y+rh));u={};c=[None]*8;b=[None]*4;e=None
    for q,im,k in ims:
        if q[0][0]=='m':continue
        a,z=pos[q[0]];L.paste(im,(a,z));r=[a,z,im.width,im.height,round(q[3]*k),round(q[4]*k)];n=q[0][2:]
        if q[0][0]=='u':u[n]=r
        elif q[0][0]=='c':c[int(n)-1]=r+[round(q[5])]
        elif q[0][0]=='b':b[int(n)]=r
        else:e=r
    L.save(P/f'{s}.webp',quality=82,method=6)
    M=next(v[1] for v in ims if v[0][0]=='m_0');M.save(P/f'{s}-m.webp',quality=82,method=6)
    f['n'],f['d']=DES[s];S[s]={**f,'u':u,'c':c,'b':b,'k':e};tot+=(P/f'{s}.webp').stat().st_size
    print(s,L.size,(P/f'{s}.webp').stat().st_size//1024,(P/f'{s}-m.webp').stat().st_size//1024)
F.write_text('/* Medidas de las láminas de las skins, generado por herramientas/skins/empaqueta.py. u tropas, c ciudades por nivel, b bosques, k edificio: [x, y, ancho, alto, pie x, pie y] */\nwindow.TRI_SKINS='+json.dumps(S,ensure_ascii=False,separators=(',',':'))+';\n')
(R/'netlify/lib/skins.mjs').write_text('// A qué tribu pertenece cada skin. Generado por herramientas/skins/empaqueta.py\nexport const SKINS = '+json.dumps({k:v['t'] for k,v in S.items()},indent=1)+';\n')
print(tot//1024,'KB en total;',len(F.read_text())//1024,'KB de medidas')
