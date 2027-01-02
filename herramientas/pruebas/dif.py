import json,hashlib,os,sys
d=json.loads(json.load(open(sys.argv[1]))[0]['text']);L={x['path']:x['sha256'] for x in d['files']};B='/home/claude/p';mio={}
for r,_,fs in os.walk(B):
    for n in fs:p=os.path.join(r,n);mio[os.path.relpath(p,B)]=hashlib.sha256(open(p,'rb').read()).hexdigest()
n=[k for k in mio if L.get(k)!=mio[k]];print(len(L),len(mio),'fuera',[k for k in L if k not in mio]);print(json.dumps([{'as':k,'path':B+'/'+k} for k in sorted(n)]))
