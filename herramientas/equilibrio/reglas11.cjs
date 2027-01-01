const L=require('./tablero.cjs');const V=L.VIEJO;const C=JSON.parse(process.env.COST||'{}');
const terr=(P,te,i,f)=>{let q=0;for(const z of P.nb[i])if(f(te[z],z))q++;for(const e of P.out[i])if(f(e,-1))q++;return q};
const flor=({P,imp,te,cn},m)=>{let q=0;imp.forEach((k,i)=>{if(!k&&(te[i]==='campo'||te[i]==='bosque')&&cn(i,z=>z==='celda')>=m)q++});return q};
module.exports={cost:{templo:15,...C},niv:{
 totem:({P,imp,te,i,cn})=>cn(i,k=>k==='totem')?null:Math.min(3,1+Math.floor(terr(P,te,i,(e,z)=>e==='bosque'&&(z<0||!imp[z]))/2)),
 altar:({P,imp,i})=>Math.max(1,Math.min(3,new Set(P.nb[i].map(z=>imp[z]).filter(k=>k&&k!=='altar')).size-1)),
 cripta:({i,cn})=>cn(i,k=>k==='cripta')?null:1,
 musgal:({P,imp,te,i})=>{const q=P.nb[i].filter(z=>!imp[z]).length+P.out[i].length;return Math.min(+process.env.MT||4,Math.floor(q/2))||null},
 iglu:({i,cn})=>cn(i,k=>k==='iglu')===1?2:1},
inc:{...V.inc,panal:a=>flor(a,+process.env.FL||3),prisma:({P,imp,te})=>rl(P,imp,te),
 vispera:({P,imp,te,cn})=>{let m=0;imp.forEach((k,i)=>{if(!k&&te[i]!=='agua')m=Math.max(m,Math.min(3,cn(i,z=>z==='cripta')))});return m},
 cefira:({imp,cn})=>{let q=0;imp.forEach((k,i)=>{if(k==='templo'&&cn(i,z=>z)<=2)q++});return q}}};
const rl=(P,imp,te)=>L.rayos(P,imp,te,2,5,{obra:1,bosque:0,ciudad:1,diag:1})[0];
