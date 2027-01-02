"""Junta los fotogramas de escaparate.cjs en public/skins/<skin>-m.webp (quieto) y <skin>-v.webp (animado)."""
import json,sys,pathlib
from PIL import Image
A=pathlib.Path(__file__).parent;P=A/'../../public/skins'
for id in sys.argv[1:]:
    d=A/'tmp'/('esc_'+id);m=json.loads((d/'m.json').read_text());L=[Image.frombytes('RGBA',(w,h),(d/f'{i}.raw').read_bytes()) for i,(w,h,_,_) in enumerate(m)]
    x0=min(-q[2] for q in m);y0=min(-q[3] for q in m);x1=max(q[0]-q[2] for q in m);y1=max(q[1]-q[3] for q in m);z=max(x1-x0,1);k=620/z;o=[]
    for i,q in zip(L,m):
        c=Image.new('RGBA',(round(x1-x0),round(y1-y0)));c.paste(i,(round(-q[2]-x0),round(-q[3]-y0)));o.append(c.convert('RGBa').resize((620,round((y1-y0)*k)),Image.LANCZOS).convert('RGBA'))
    o[0].save(P/f'{id}-m.webp',quality=84,method=6)
    if len(o)>1:o[0].save(P/f'{id}-v.webp',save_all=True,append_images=o[1:],duration=round(3600/len(o)),loop=0,quality=62,method=4,minimize_size=True)
    print(id,o[0].size,(P/f'{id}-v.webp').stat().st_size//1024)
