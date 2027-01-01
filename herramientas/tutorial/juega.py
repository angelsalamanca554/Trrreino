import sys,json,io,time;sys.path.insert(0,'/tmp')
from jg import *
def juega(w,h,L=range(10),fotos=None,tope=75):
    with sync_playwright() as p:
        b,g=abre(p,w=w,h=h,dpr=1);g.evaluate("TRI_DEBUG.TEA.mide=()=>0;TRI_DEBUG.home()");g.wait_for_timeout(300);g.click('#mTut');g.wait_for_timeout(300);im=[];mal=[]
        for l in L:
            t0=time.time();ult='';rep=0;n=0;g.evaluate("escuela.hidden||0");
            if g.evaluate("escuela.hidden"):g.evaluate("0")
            g.evaluate(f"document.querySelector('[data-l=\"{l}\"]').scrollIntoView()");g.click(f'[data-l="{l}"]');g.wait_for_timeout(400)
            while True:
                if g.evaluate("!!document.querySelector('#escuela .hoja') && !escuela.hidden"):break
                if n>tope*(3 if l==9 else 1):mal.append((l,'atascada',ult));g.screenshot(path=f'/tmp/atasco{w}_{l}.png');break
                n+=1
                e=g.evaluate("""()=>{const q=TRI_DEBUG,G=q.g,t=document.querySelector('#tuto p').textContent,vis=x=>{const r=x.getBoundingClientRect();return r.width>0&&!x.hidden},R=document.querySelector('#tuto').getBoundingClientRect(),o={t,tb:R.bottom,tt:R.top,busy:G&&G.busy};if(!G)return o;
                 const pu=document.querySelector('.pulsa'),ad=document.querySelector('#tuto .adel'),ge=document.querySelector('#gesto');if(!ge.hidden)o.ge=ge.className;
                 if(ad&&vis(ad)&&getComputedStyle(ad).display!='none'){const r=ad.getBoundingClientRect();o.ad=[r.x+r.width/2,r.y+r.height/2]}
                 if(pu&&vis(pu)&&!pu.closest('#tuto')){const r=pu.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,z=document.elementFromPoint(x,y);o.pu=[x,y];o.ok=!!z&&(pu.contains(z)||z.contains(pu));o.id=pu.id||pu.className;o.dis=pu.disabled}
                 if(G.guiaT){const L=G.guiaT.c,c=L[(window.__r=(window.__r||0)+1)%3?0:L.length-1],P=q.pos(c),x=(P[0]-q.cam.x)*q.cam.z+innerWidth/2,y=(P[1]-q.cam.y)*q.cam.z+innerHeight/2,z=document.elementFromPoint(x,y);o.ti=[x,y];o.tok=!!z&&z.id==='cv';o.que=z&&(z.id||z.className)}
                 const bm=document.querySelector('#tuto .bmas');o.pista=bm&&!bm.hidden&&bm.textContent.includes('pista')?1:0;o.desb=document.documentElement.scrollWidth>innerWidth;o.tapa=!!(pu&&!pu.closest('#tuto')&&(()=>{const r=pu.getBoundingClientRect();return r.bottom>R.top&&r.top<R.bottom&&r.right>R.left&&r.left<R.right})());return o}""")
                if e['t']!=ult:
                    ult=e['t'];rep=0
                    if fotos and l in fotos:g.wait_for_timeout(1900 if e.get('ti') else 500);im.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
                else:rep+=1
                if len(L)==1 and n<60:print(n,e['t'][:40],e.get('ti'),e.get('tok'),e.get('pista'),e.get('pu') and e['id'],e.get('ad'),g.evaluate('[TRI_DEBUG.g.sel,TRI_DEBUG.g.tile,TRI_DEBUG.g.s.turn]'),flush=True)
                if e.get('tapa'):mal.append((l,'el texto tapa lo que señala',ult[:60],e.get('id')))
                if e.get('ge','').startswith('arrastra'):
                    g.mouse.move(w*.6,h*.6);g.mouse.down();g.mouse.move(w*.3,h*.45,steps=6);g.mouse.up()
                elif e.get('ad'):g.mouse.click(*e['ad'])
                elif e.get('pu'):
                    if not e['ok'] and rep>2:mal.append((l,'tapado',ult[:60],e['id']))
                    g.mouse.click(*e['pu'])
                elif g.evaluate("!modal.hidden&&!!document.querySelector('#mbox .two button')"):g.click('#mbox .two button')
                elif e.get('ti'):
                    if rep>1 and not e['tok']:mal.append((l,'casilla tapada',ult[:60],e['que']))
                    if rep>0:g.mouse.click(*e['ti'])
                elif e.get('pista') and rep%3==2:g.click('#tuto .bmas')
                g.wait_for_timeout(450)
            ok=not mal or mal[-1][0]!=l;print(w,h,'lección',l+1,'pasos',n,round(time.time()-t0),'s','bien' if ok else mal[-1],flush=True)
            if g.evaluate("!!document.querySelector('#escuela .hoja') && !escuela.hidden"):
                if fotos:im.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
                g.click('#eLis')
            else:g.evaluate("document.querySelector('#tuto .sale').click()");g.wait_for_timeout(300);g.evaluate("window.fOk&&fOk.click()")
            g.wait_for_timeout(400)
        for m in sorted(set(map(str,mal))):print(m)
        if im:
            co=8;o=Image.new('RGB',((w+6)*co,(h+6)*((len(im)+co-1)//co)),'#f0f')
            for i,m in enumerate(im):o.paste(m,((w+6)*(i%co),(h+6)*(i//co)))
            o.save(f'/tmp/tu{w}.png')
        b.close()
if __name__=='__main__':
    a=sys.argv;juega(int(a[1]),int(a[2]),[int(x) for x in a[3].split(',')] if len(a)>3 else range(10),[int(x) for x in a[4].split(',')] if len(a)>4 else None)
