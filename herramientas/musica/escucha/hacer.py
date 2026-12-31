"""Junta la página para escuchar todos los temas. Uso (desde herramientas/musica): python3 escucha/hacer.py carpeta_de_salida
Necesita los .wav que deja hacer.py y /tmp/sk.json con {skin: {t, n, p}}"""
import json,re,sys,shutil,pathlib,numpy as np,soundfile as sf
sys.path.insert(0,'.')
import variaciones,premium
from PIL import Image
F={**variaciones.T,**premium.T}; S=json.load(open('/tmp/sk.json')); L=json.loads(re.search(r'\{.*\}',open('../../src/musica-datos.js').read())[0]); A=pathlib.Path(sys.argv[1]); D=[]
for b in [q for q in json.load(open('escucha/datos.json')) if q['k']==q['t']]:
    D.append(b)
    for k,s in sorted(S.items(),key=lambda q:q[1]['p']):
        if s['t']!=b['k']: continue
        im=Image.open(f'../../public/skins/{k}-m.webp').convert('RGBA'); im=im.crop(im.getbbox()); im.thumbnail((620,440)); im.save(A/f'img/{k}.webp',quality=84,method=6)
        x,sr=sf.read(f'/home/claude/mus/wav/{k}.wav'); x=x.mean(1); q=len(x)//48; e=np.array([np.sqrt((x[i*q:(i+1)*q]**2).mean()) for i in range(48)]); e=(e/e.max())**1.3
        shutil.copy(f'../../public/musica/{k}.mp3',A/'m'); D.append(dict(k=k,t=b['k'],n=s['n'],d=F[k].__doc__.strip()+'.',bg=b['bg'],ink=b['ink'],l=L[k],p=s['p'],o=[round(float(v),2) for v in e]))
json.dump(D,open('escucha/datos.json','w'),ensure_ascii=False,separators=(',',':'))
(A/'index.html').write_text(open('escucha/plantilla.html').read().replace('DATOS',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))); print(len(D),'temas')
