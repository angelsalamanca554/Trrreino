// hoja de propuestas: una fila por skin: guerrero, arquero, defensor, gigante, ciudad 1 y 5, edificio, bosque, monte
const X=require('/home/claude/copia/herramientas/skins/gen.cjs'),fs=require('fs');const [ids,out]=process.argv.slice(2);let filas=[];const W=1500;let H=0;
for(const id of ids.split(',')){const s=X.SK_[id],t=s.t,L=[];const mete=(f,S,o)=>{try{L.push(X.saca(X.GR_(id,f),S,o))}catch(e){console.log('ERR',id,L.length,e.message,(e.stack.split('\n').slice(4,8).join(' | ')).slice(0,300))}};
mete(()=>X.R0.guerrero(id),3);mete(()=>X.R0.arquero(id),3);mete(()=>X.R0.defensor(id),3);mete(()=>s.G(),2.6);[1,5].forEach(n=>mete(X.ciudad(id,n).f,2,{sombra:1,noche:s.noche}));mete(X.edi(id),2,{sombra:1,noche:s.noche});mete(X.bosque(id,0,0),2,{sombra:1,noche:s.noche});mete(()=>at_(()=>s.roc(0)),2,{sombra:1,noche:s.noche});
const h=Math.max(...L.map(q=>q.H));filas.push([id,L,h,H]);H+=h+4}
const D=Buffer.alloc(W*H*3);for(const [id,L,h,y0] of filas){const g=parseInt(X.SK_[id].gr.slice(1),16),bg=[g>>16,g>>8&255,g&255];for(let y=y0;y<y0+h;y++)for(let x=0;x<W;x++)for(let c=0;c<3;c++)D[(y*W+x)*3+c]=bg[c];let x0=0;for(const q of L){for(let j=0;j<q.H;j++)for(let i=0;i<q.W;i++){if(x0+i>=W)continue;const k=(j*q.W+i)*4,al=q.D[k+3]/255;if(!al)continue;const o=((y0+h-q.H+j)*W+x0+i)*3;for(let c=0;c<3;c++)D[o+c]=q.D[k+c]*al+D[o+c]*(1-al)}x0+=q.W+8}}
fs.writeFileSync(out,Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`),D]));console.log(W,H);
function at_(f){return f()}
