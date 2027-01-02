import json,sys,os
from PIL import Image
def lee(d,k,m):
    w,h,ox,oy=m[k];return Image.frombytes('RGBA',(w,h),open(f'{d}/{k}.raw','rb').read()),ox,oy
def junta(d,ks,m,W=None,H=None,z=1):
    L=[lee(d,k,m) for k in ks];x0=min(-o for _,o,_ in L);y0=min(-o for _,_,o in L);x1=max(i.width-o for i,o,_ in L);y1=max(i.height-o for i,_,o in L)
    out=[]
    for i,ox,oy in L:
        c=Image.new('RGBA',(int(x1-x0),int(y1-y0)));c.paste(i,(int(-ox-x0),int(-oy-y0)));out.append(c)
    k=min((W or 9e9)/out[0].width,(H or 9e9)/out[0].height,1);s=(round(out[0].width*k),round(out[0].height*k))
    return [q.convert('RGBa').resize(s,Image.LANCZOS).convert('RGBA') for q in out]
os.makedirs('/tmp/gal/pub',exist_ok=True)
for id in sys.argv[1:]:
    d='/tmp/gal/'+id;m=json.load(open(d+'/m.json'))['m'];n=len([k for k in m if k[0]=='c'])
    A=junta(d,[f'c{i}' for i in range(n)],m,W=640);B=junta(d,[f'G{i}' for i in range(n)],m,H=250);ms=round(3600/n)
    A[0].save(f'/tmp/gal/pub/{id}_c0.webp',quality=78,method=6);B[0].save(f'/tmp/gal/pub/{id}_G0.webp',quality=80,method=6)
    A[0].save(f'/tmp/gal/pub/{id}_c.webp',save_all=True,append_images=A[1:],duration=ms,loop=0,quality=58,method=4,minimize_size=True)
    B[0].save(f'/tmp/gal/pub/{id}_G.webp',save_all=True,append_images=B[1:],duration=ms,loop=0,quality=62,method=4,minimize_size=True)
    for k in 'gad':junta(d,[k],m,H=170)[0].save(f'/tmp/gal/pub/{id}_{k}.webp',quality=82,method=6)
    if 'h3' in m:
        for k,q in zip(('h3','h4','h5','h6'),junta(d,['h3','h4','h5','h6'],m,H=190)):q.save(f'/tmp/gal/pub/{id}_{k}.webp',quality=82,method=6)
    print(id,A[0].size,B[0].size,*[os.path.getsize(f'/tmp/gal/pub/{id}_{x}.webp')//1024 for x in('c0','c','G0','G','g')])
