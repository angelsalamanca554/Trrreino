// fotogramas de la galería: node gal.cjs id N
process.env.PRUEBA='1';const X=require('/home/claude/copia/herramientas/skins/gen.cjs'),fs=require('fs');const [id,n]=process.argv.slice(2),N=+n,s=X.SK_[id],dir='/tmp/gal/'+id;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const m={};
const w=(k,f,S,o)=>{const r=X.saca(f,S,o);fs.writeFileSync(dir+'/'+k+'.raw',r.D);m[k]=[r.W,r.H,r.ox,r.oy]};const t0=Date.now(),rep=X.TRI.TRIBES[s.t].rep;
for(let i=0;i<N;i++){X.tiempo(i/N);w('c'+i,X.GR_(id,()=>{X.muestra(id,s.t)();s.fx&&X.at({ry:-Math.PI/4},()=>s.fx())}),5,{noche:s.noche});w('G'+i,X.tropa(id,s.t,X.gig(s.t)),5)}
X.tiempo(0);for(const [k,q] of [['g','guerrero'],['a','arquero'],['d','defensor']])w(k,X.tropa(id,s.t,rep[q]||q),6);
if(s.t==='cienaga')['','1','2','3'].forEach((q,i)=>w('h'+(3+i),X.tropa(id,s.t,'hidra'+q),5));
fs.writeFileSync(dir+'/m.json',JSON.stringify({m,fx:!!s.fx,ms:Date.now()-t0}));console.log(id,Date.now()-t0);
