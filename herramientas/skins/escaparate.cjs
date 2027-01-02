// El dibujo de la tienda de las 19 premium de la 2.2, animado:  node escaparate.cjs skin [fotogramas] ; luego python3 escaparate.py skin…
const X=require('./gen.cjs'),fs=require('fs');const [id,n]=process.argv.slice(2),N=+(n||24),s=X.SK_[id],dir=__dirname+'/tmp/esc_'+id;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const m=[];
for(let i=0;i<N;i++){X.tiempo(i/N);const r=X.saca(X.GR_(id,X.escaparate(id,s.t)),5,{piso:1,noche:s.noche});fs.writeFileSync(dir+'/'+i+'.raw',r.D);m.push([r.W,r.H,r.ox,r.oy])}
fs.writeFileSync(dir+'/m.json',JSON.stringify(m));console.log(id,m[0]);
