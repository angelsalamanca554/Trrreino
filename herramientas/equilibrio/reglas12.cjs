// Mecánicas de la versión 12 para el modelo de tablero: añade un puzle a las tribus que no lo tenían
const L=require('./tablero.cjs'),V=require('./reglas11.cjs');
const ig=(P,imp,t)=>{const m={};P.xy.forEach(([a,b],i)=>m[a+','+b]=i);return m};
// Confite: tres o más edificios iguales seguidos
const combos=({P,imp})=>{const m=ig(P);let n=0;P.xy.forEach(([a,b],i)=>{const k=imp[i];if(!k||k==='camino')return;for(const [x,y] of [[1,0],[0,1],[1,1],[1,-1]]){const at=q=>{const z=m[(a+x*q)+','+(b+y*q)];return z!==undefined&&imp[z]===k};if(!at(-1)&&at(1)&&at(2))n++}});return n};
module.exports={...V,v12:1,cost:{...V.cost,camino:1.9,...(process.env.TIPO&&process.env.TIPO!=='pangea'?{puerto:5}:{})},niv:{...V.niv,
 vivero:({i,cn})=>{const n=cn(i,k=>k==='puerto');return n?Math.min(3,1+n):null},
 villa:({i,cn})=>{if(cn(i,k=>k==='villa'))return null;const n=cn(i,k=>k==='camino');return n?Math.min(3,n):null},
 camino:()=>0,
 oasis:({P,imp,i})=>{let d=9;const [a,b]=P.xy[i];P.xy.forEach(([x,y],z)=>{if(z!==i&&imp[z]==='oasis')d=Math.min(d,Math.max(Math.abs(a-x),Math.abs(b-y)))});return d<2?null:Math.min(3,d-1)},
 carpa:({P,imp,i})=>{const m=ig(P),[a,b]=P.xy[i];let n=1;for(const [x,y] of [[1,0],[0,1],[1,1],[1,-1]]){const p=m[(a+x)+','+(b+y)],q=m[(a-x)+','+(b-y)];if(p!==undefined&&q!==undefined&&imp[p]&&imp[p]!=='carpa'&&imp[p]===imp[q])n++}return Math.min(4,n)},
 arrecife:({i,cn})=>cn(i,k=>k==='arrecife')===2?2:1,
 monasterio:({i,cn})=>cn(i,k=>k)<=2?3:2,
 carbonera:({P,te,i})=>Math.min(3,1+Math.floor((P.nb[i].filter(z=>te[z]==='bosque').length+P.out[i].filter(e=>e==='bosque').length)/2))},
 inc:{...V.inc},golpe:{confite:a=>4*combos(a)}};
