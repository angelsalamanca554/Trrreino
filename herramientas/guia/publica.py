"""Rehace la guía de tribus: páginas, PDF y láminas del juego. Uso: python3 herramientas/guia/publica.py (y después python3 build.py)"""
import subprocess,pathlib,re,io,shutil
from playwright.sync_api import sync_playwright
from PIL import Image
R=pathlib.Path(__file__).resolve().parent;RAIZ=R.parent.parent;out=RAIZ/'public/guia';out.mkdir(exist_ok=True)
subprocess.run(['node','hacer.cjs'],cwd=R,check=True);subprocess.run(['python3','pdf.py'],cwd=R,check=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':430,'height':900},device_scale_factor=2)
    for i in range(20):
        g.goto(f'file://{R}/p{i}.html');g.wait_for_timeout(250)
        if i==0: idx=g.evaluate("(()=>{const a=document.querySelector('.gr').getBoundingClientRect(),h=document.querySelector('.pg').getBoundingClientRect().height;return [a.top/h,a.bottom/h]})()")
        Image.open(io.BytesIO(g.locator('.pg').screenshot())).convert('RGB').save(out/f'{i}.webp',quality=82,method=6)
    b.close()
shutil.move(R/'Tribus de Trirreino.pdf',out/'tribus-de-trirreino.pdf');[f.unlink() for f in R.glob('p*.html')]
u=RAIZ/'src/ui.js';u.write_text(re.sub(r"GUIA_INDICE = \[[^\]]*\]",f"GUIA_INDICE = [{idx[0]:.4f}, {idx[1]:.4f}]",u.read_text()))
