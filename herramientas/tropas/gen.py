import base64,pathlib,json,sys,time
from playwright.sync_api import sync_playwright
out=pathlib.Path('hojas');out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.set_content('<body></body>');E=pathlib.Path('../../src/engine.js').read_text()
    pg.add_script_tag(content=E);pg.add_script_tag(content='(()=>{'+''.join(pathlib.Path(f).read_text() for f in ['iso.js','kit.js','gear.js','units.js','roster.js','extra.js','nuevas.js','nuevas2.js'])+'})()');print(er)
    M={}
    for t in (sys.argv[1].split(',') if len(sys.argv)>1 else pg.evaluate('TRIBU')):
        t0=time.time();m,u=pg.evaluate(f"hoja('{t}',5)");M[t]=m;f=out/f'{t}.webp';f.write_bytes(base64.b64decode(u.split(',')[1]));print(t,len(m),f.stat().st_size,round(time.time()-t0,1),flush=True)
    old=json.loads((out/'meta.json').read_text());old.update(M);(out/'meta.json').write_text(json.dumps(old,separators=(',',':')))
    E={}
    for t in pg.evaluate('Object.keys(TRI.TRIBES)'):
        for k,w,h,x,y,u in pg.evaluate(f"edificios('{t}',5)"):E[k]=[w,h,x,y,u]
    (out/'edificios.json').write_text(json.dumps(E))
    print(er);b.close()
