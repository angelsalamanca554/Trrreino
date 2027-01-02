import sys,time;sys.path.insert(0,'/tmp')
from jg import *
src=open('/tmp/partida.py').read();JS=src[src.index('"""async()')+3:src.index('return n}""")')+9]
with sync_playwright() as p:
    b,g=abre(p,w=390,h=844,dpr=1);I=[]
    def s(t=500):g.wait_for_timeout(t);I.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    for modo in('mBot','mLoc'):
        g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.home()");g.wait_for_timeout(400);g.click('#'+modo);g.wait_for_timeout(700)
        g.evaluate("document.querySelector('#oP [data-v=\"4l\"]').click()");s(600)
        print(modo,g.evaluate("[...document.querySelectorAll('#setup button')].filter(x=>x.offsetParent&&x.id).map(x=>x.id+':'+x.innerText.slice(0,24))"))
        g.evaluate("[...document.querySelectorAll('#setup button')].find(x=>/jugar/i.test(x.innerText)).click()");g.wait_for_timeout(2500);s()
        g.evaluate("(()=>{const x=[...document.querySelectorAll('#modal button')].find(x=>/Ya lo tengo/.test(x.innerText));x&&x.click()})()");g.wait_for_timeout(600)
        print(g.evaluate("[TRI_DEBUG.g.s.libre,TRI_DEBUG.g.s.players.map(p=>p.name+':'+p.tribe+(p.bot?'*':'')+p.stars),TRI_DEBUG.g.s.N]"))
        for T in range(7 if modo=='mBot' else 6):
            r=g.evaluate(JS)
            if isinstance(r,str):print('??',r[:200]);break
            g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.act(['E'])");t=time.time()
            for _ in range(200):
                g.wait_for_timeout(200)
                if g.evaluate("(()=>{const x=[...document.querySelectorAll('#modal button')].find(x=>/Ya lo tengo/.test(x.innerText)&&!modal.hidden);if(x){x.click();return 1}const G=TRI_DEBUG.g;return G.s.over||(!G.busy&&!G.s.players[G.s.cur].bot)?1:0})()"):break
            print(T,r,round(time.time()-t,1),end=' | ')
        print();g.evaluate("modal.hidden=true;delete modal.dataset.must;TRI_DEBUG.g.sel=null;TRI_DEBUG.g.tile=-1;TRI_DEBUG.ui()");s()
        print(g.errs)
    o=Image.new('RGB',(398*len(I),844),'#f0f')
    for i,x in enumerate(I):o.paste(x,(398*i,0))
    o.save('/tmp/cuatro.png');b.close()
