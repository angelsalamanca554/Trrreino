import io,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from pypdf import PdfWriter,PdfReader
w=PdfWriter();N=[];L=None
import re
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':430,'height':900})
    for i in range(20):
        pg.goto(f'file://{os.getcwd()}/p{i}.html');h=pg.evaluate("Math.ceil(document.querySelector('.pg').getBoundingClientRect().height)")
        over=pg.evaluate("document.documentElement.scrollWidth");d=pg.pdf(width='430px',height=f'{h}px',print_background=True,margin=dict(top='0',bottom='0',left='0',right='0'))
        if i==0:L=pg.evaluate("[...document.querySelectorAll('.gr a,#web')].map(e=>{const q=e.getBoundingClientRect();return[q.left,q.top,q.right,q.bottom]})")
        r=PdfReader(io.BytesIO(d));print(i,h,over,len(r.pages));w.add_page(r.pages[0]);N.append(pg.evaluate("document.querySelector('h1,h2').textContent"))
    b.close()
for i,n in enumerate(N):w.add_outline_item(n,i)
from pypdf.annotations import Link
H=float(w.pages[0].mediabox.height)
from pypdf.generic import Fit
for i,q in enumerate(L):
    R=(q[0]*.75,H-q[3]*.75,q[2]*.75,H-q[1]*.75)
    w.add_annotation(0,Link(rect=R,border=[0,0,0],target_page_index=i+2,fit=Fit.fit()) if i<18 else Link(rect=R,border=[0,0,0],url='https://trirreino.netlify.app'))
w.add_metadata({'/Title':'Las 18 tribus de Trirreino'});w.compress_identical_objects();w.write('Tribus de Trirreino.pdf')
