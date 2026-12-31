"""Hoja de contacto para revisar una skin: python3 revisa.py skin,skin salida.png [prefijo]"""
import json,sys,pathlib
from PIL import Image,ImageDraw
T=pathlib.Path(__file__).parent/'tmp';C=[];pre=sys.argv[3] if len(sys.argv)>3 else ''
for s in sys.argv[1].split(','):
    fila=[]
    for q in json.loads((T/s/'meta.json').read_text()):
        if not q[0].startswith(pre): continue
        im=Image.frombytes('RGBA',(q[1],q[2]),(T/s/(q[0]+'.raw')).read_bytes());k=.16 if q[0][0]=='u' else .3 if q[0][0]!='c' else .32
        fila.append((q[0],im.convert('RGBa').resize((max(1,int(im.width*k)),max(1,int(im.height*k))),Image.LANCZOS).convert('RGBA')))
    C.append((s,fila))
W=1500;out=Image.new('RGB',(W,6000),'#7fae6a');d=ImageDraw.Draw(out);y=4
for s,f in C:
    d.text((4,y),s,fill='#000');y+=12;x=4;rh=0
    for n,im in f:
        if x+im.width>W:x=4;y+=rh+12;rh=0
        out.paste(im,(x,y+10),im);d.text((x,y),n[2:],fill='#102010');x+=max(im.width,44)+6;rh=max(rh,im.height)
    y+=rh+16
out.crop((0,0,W,y)).save(sys.argv[2])
