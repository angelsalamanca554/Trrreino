import subprocess,time,base64
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node','/home/claude/server.mjs','8123']);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page();g.goto('http://localhost:8123/');g.wait_for_timeout(900)
    for n in (512,192,180):
      u=g.evaluate("""n=>{const D=TRI_DRAW,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(n/512,n/512);const q=x.createRadialGradient(256,150,20,256,256,380);q.addColorStop(0,'#4d8fc4');q.addColorStop(1,'#12304f');x.fillStyle=q;x.fillRect(0,0,512,512);
      const hw=196,hh=113,t=(a,b,k,f)=>{x.beginPath();x.moveTo(a,b-k*hh);x.lineTo(a+k*hw,b);x.lineTo(a,b+k*hh);x.lineTo(a-k*hw,b);x.fillStyle=f;x.fill()};t(256,372,1,'#6b4527');t(256,352,1,'#8fc83a');
      x.strokeStyle='#ffffff66';x.lineWidth=5;x.beginPath();x.moveTo(256,239);x.lineTo(452,352);x.lineTo(256,465);x.lineTo(60,352);x.closePath();x.stroke();
      D.unit(x,'guerrero','vispera',0,336,318,3.6,1);D.unit(x,'guerrero','marea',0,166,330,3.6,1);D.unit(x,'guerrero','selvana',0,252,420,4.3,-1);return c.toDataURL('image/png')}""",n)
      open(f'/home/claude/icono{n}.png','wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
finally: srv.kill()
