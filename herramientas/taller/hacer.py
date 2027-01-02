"""La página privada para repasar las animaciones: la copia de prueba del juego (herramientas/pruebas/haz_prueba.py, en /home/claude/p) con el panel de taller.js. Uso: python3 hacer.py → /home/claude/taller"""
import pathlib,re,shutil,json
A=pathlib.Path(__file__).parent;P=pathlib.Path('/home/claude/p');O=pathlib.Path('/home/claude/taller');shutil.rmtree(O,ignore_errors=True)
NU='acorazados dragones verdugos solares tiempo filos estampida jade peste mamuts coraza espinas hormigas obsidiana arena apocalipsis dragoncristal salchichas peluches'.split()
h=(P/'index.html').read_text();lee=lambda n:(A/n).read_text()
h=re.sub(r'<title>.*?</title>','<title>Taller de animaciones</title>',h,count=1);h=re.sub(r'(<meta name="claude:search" content=")[^"]*','\\1Taller para repasar las animaciones de las 19 skins premium nuevas de Prolitopia: eliges skin, tropa y acción, la ves repetirse en el tablero, la paras o la pones a cámara lenta y apuntas qué cambiar.',h)
h=h.replace('<meta name="theme-color"','<script>'+lee('reloj.js')+"const __f=window.fetch.bind(window);window.fetch=(u,o)=>/^musica\\//.test(String(u))?Promise.reject(new Error('sin música')):__f(u,o);</script><meta name=\"theme-color\"",1)
i=h.rindex('</body>') if '</body>' in h else len(h)
h=h[:i]+'<style>'+lee('taller.css')+'</style><script>'+lee('taller.js').replace('@NU@',json.dumps(NU))+'</script>'+h[i:]
for d in ('skins','son','tropas'):(O/d).mkdir(parents=True,exist_ok=True)
for k in NU:
    for s in ('-pak','-m'):shutil.copy(P/f'skins/{k}{s}.webp',O/'skins')
    shutil.copy(P/f'son/k_{k}.mp3',O/'son')
for f in [P/'son/base.mp3',P/'son/base2.mp3']+[P/f'son/k_{t}.mp3' for t in 'marea colmillo vispera aurea abaco cefira musgo cienaga escarcha abisal selvana panal brasa duna calaca prisma confite farandula'.split()]:shutil.copy(f,O/'son')
shutil.copytree(P/'art',O/'art')
for f in (P/'tropas').iterdir():shutil.copy(f,O/'tropas')
(O/'index.html').write_text(h);print(sum(1 for f in O.rglob('*') if f.is_file()),'archivos',sum(f.stat().st_size for f in O.rglob('*') if f.is_file())//2**20,'MB')
