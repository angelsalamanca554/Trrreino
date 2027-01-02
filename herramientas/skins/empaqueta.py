"""Junta lo que deja gen.cjs en public/skins/<skin>.webp (la lámina), <skin>-m.webp (la muestra de la tienda) y src/skins-datos.js (medidas)."""
import json,pathlib,sys
from PIL import Image,ImageChops
A=pathlib.Path(__file__).parent;R=A.parent.parent;T=A/'tmp';P=R/'public/skins';P.mkdir(exist_ok=True)
DES=json.loads((A/'textos.json').read_text());F=R/'src/skins-datos.js'
S=json.loads(F.read_text().split('=',1)[1].rstrip().rstrip(';')) if F.exists() else {}
def lee(d,q,k):
    im=Image.frombytes('RGBA',(q[1],q[2]),(d/(q[0]+'.raw')).read_bytes()).convert('RGBa')
    return im.resize((max(1,round(q[1]*k)),max(1,round(q[2]*k))),Image.LANCZOS).convert('RGBA')
# premium: se mueven y cuestan CARA monedas. Solo se pueden comprar las de VENTA; las demás viajan con el juego pero no salen en la tienda
CARA=4
FX={'kraken':'lluvia','midas':'oro','titanes':'chispa','ventisca':'nieve','maldito':'hojas','alien':'luz','fenixg':'ascuas','inframundo':'almas','unicornios':'estrellas','ajedrez':'oro','vacio':'chispav','lunalobo':'chispa','mechas2':'chispa','voraces':'luz','ballena':'nieve','megalodon':'burbujas','avispas':'oro','desayuno':'cereales','acorazados':'ascuas','dragones':'ascuas','verdugos':'almasr','solares':'oro','tiempo':'oro','filos':'luz','estampida':'oro','jade':'hojasj','peste':'plumas','mamuts':'nieve','coraza':'burbujas','espinas':'petalos','hormigas':'hojas','obsidiana':'ascuas','arena':'arena','apocalipsis':'almasv','dragoncristal':'estrellas','salchichas':'ascuas','peluches':'relleno'}
VENTA=list(FX)
def cambia(a,b):
    c=ImageChops.difference(a,b).split();return ImageChops.lighter(ImageChops.lighter(c[0],c[1]),ImageChops.lighter(c[2],c[3])).point(lambda v:255 if v>8 else 0).getbbox()
def tira(d,s,n,F,k,quieta=None):
    """junta los fotogramas de una animación en una lámina. Si hay imagen quieta debajo, guarda solo el trozo que cambia"""
    x0=min(-f[2] for f in F);y0=min(-f[3] for f in F);x1=max(f[0]-f[2] for f in F);y1=max(f[1]-f[3] for f in F);W,H=round(x1-x0),round(y1-y0);R=[]
    for i,f in enumerate(F):
        im=Image.new('RGBA',(W,H));im.paste(Image.frombytes('RGBA',(f[0],f[1]),(d/f'a_{n}_{i}.raw').read_bytes()),(round(-f[2]-x0),round(-f[3]-y0)));R.append(im.convert('RGBa').resize((max(1,round(W*k)),max(1,round(H*k))),Image.LANCZOS).convert('RGBA'))
    b=None
    for im in (R[1:] if quieta else R):
        q=cambia(im,R[0]) if quieta else im.getbbox()
        if q: b=q if not b else (min(b[0],q[0]),min(b[1],q[1]),max(b[2],q[2]),max(b[3],q[3]))
    if not b:return R[0],round(-x0*k),round(-y0*k),None  # a este nivel no se mueve nada
    w,h=b[2]-b[0],b[3]-b[1];c=max(1,min(len(R),2000//w));L=Image.new('RGBA',(w*c,h*-(-len(R)//c)))
    for i,im in enumerate(R):L.paste(im.crop(b),(i%c*w,i//c*h))
    L.save(P/f'{s}-{n}.webp',quality=78,method=6);return R[0],round(-x0*k),round(-y0*k),[b[0],b[1],w,h,c]
tot=0;SOLO=sys.argv[1].split(',') if len(sys.argv)>1 else None
for d in sorted(T.iterdir()):
    s=d.name
    if SOLO and s not in SOLO:continue
    pa=d/'anim.json';pa=json.loads(pa.read_text()) if pa.exists() else None;an={}
    meta=json.loads((d/'meta.json').read_text());f=json.loads((d/'ficha.json').read_text());ims=[]
    for q in meta:
        k=.5 if q[0][0]=='u' else .5 if q[0][0]=='m' else 2.5/6;ims.append((q,lee(d,q,k),k))
    if pa:
        for i,(q,im,k) in enumerate(ims):
            if q[0][0]=='c':
                im0,ox,oy,b0=tira(d,s,'c'+q[0][2:],pa['an']['c'+q[0][2:]],k,1);an.update({'c'+q[0][2:]:b0} if b0 else {});ims[i]=([q[0],q[1],q[2],ox/k,oy/k,q[5]],im0,k)
        im0,ox,oy,b0=tira(d,s,'g',pa['an']['g'],.45);an['g']=[b0[2],b0[3],ox-b0[0],oy-b0[1],b0[4]]
    orden=sorted([v for v in ims if v[0][0][0]!='m'],key=lambda z:-z[1].height);x=y=rh=0;W=1500;pos={}
    for q,im,k in orden:
        if x+im.width>W:x=0;y+=rh+2;rh=0
        pos[q[0]]=(x,y);x+=im.width+2;rh=max(rh,im.height)
    L=Image.new('RGBA',(W,y+rh));u={};c=[None]*8;b=[None]*4;e=None;o={}
    for q,im,k in ims:
        if q[0][0]=='m':continue
        a,z=pos[q[0]];L.paste(im,(a,z));r=[a,z,im.width,im.height,round(q[3]*k),round(q[4]*k)];n=q[0][2:]
        if q[0][0]=='u':u[n]=r
        elif q[0][0]=='c':c[int(n)-1]=r+[round(q[5])]
        elif q[0][0]=='b':b[int(n)]=r
        elif q[0][0]=='x':o[n]=r
        else:e=r
    L.save(P/f'{s}.webp',quality=82,method=6)
    if not pa:M=next(v[1] for v in ims if v[0][0]=='m_0');M.save(P/f'{s}-m.webp',quality=82,method=6)
    else:f={**f,'p':CARA,**({} if s in VENTA else {'no':1}),'fx':FX[s],'gk':pa['g'],'an':an,'o':o}  # su muestra (-m quieta, -v en movimiento) sale de la galería y tiene que estar ya en public/skins
    f['n'],f['d']=DES[s];S[s]={**f,'u':u,'c':c,'b':b,'k':e};tot+=(P/f'{s}.webp').stat().st_size
    print(s,L.size,(P/f'{s}.webp').stat().st_size//1024,(P/f'{s}-m.webp').stat().st_size//1024)
F.write_text('/* Medidas de las láminas de las skins, generado por herramientas/skins/empaqueta.py. u tropas, c ciudades por nivel, b bosques, k edificio: [x, y, ancho, alto, pie x, pie y] */\nwindow.TRI_SKINS='+json.dumps(S,ensure_ascii=False,separators=(',',':'))+';\n')
(R/'netlify/lib/skins.mjs').write_text('// A qué tribu pertenece cada skin. Generado por herramientas/skins/empaqueta.py\nexport const SKINS = '+json.dumps({k:v['t'] for k,v in S.items() if not v.get('no')},indent=1)+';\n// Las que no cuestan lo normal\nexport const CARAS = '+json.dumps({k:v['p'] for k,v in S.items() if v.get('p') and not v.get('no')})+';\n')
print(tot//1024,'KB en total;',len(F.read_text())//1024,'KB de medidas')
