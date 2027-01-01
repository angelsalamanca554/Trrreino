// Modelo de tablero de una ciudad (5x5, fronteras ampliadas). No juega partidas.
require(process.env.SRC||require('path').join(__dirname,'../../src/engine.js'));const G=globalThis.TRI,B=G.BUILD,K=G.TRIBE_KEYS;
let x=77;const rr=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};const seed=n=>{x=(n*2654435761)>>>0||1;for(let i=0;i<5;i++)rr()};
const VP=5,VI=10; // valor en ★ de 1 de población y de 1★ por turno
const N=17,T=G.topo(N);
function plot(t,seedn,radio=2){const s=G.create({N,tipo:process.env.TIPO||'pangea',mode:'gloria',seed:seedn,players:[t,...K.filter(q=>q!==t).slice(seedn%5,seedn%5+2)].map(q=>({name:q,tribe:q,bot:true}))});
 const c=s.cities[0].t,ts=[...G.within(T,c,radio)].filter(q=>q!==c&&!s.vil[q]&&!G.cityAt(s,q));const id={};ts.forEach((q,i)=>id[q]=i);
 return{t,c,ts,terr:ts.map(q=>s.terr[q]),res:ts.map(q=>s.res[q]),nb:ts.map(q=>T.nbr[q].map(z=>id[z]).filter(z=>z!==undefined)),
  out:ts.map(q=>T.nbr[q].filter(z=>id[z]===undefined&&z!==c).map(z=>s.terr[z])),toca:ts.map(q=>T.d(q,c)===1),xy:ts.map(q=>[q%N-c%N,Math.floor(q/N)-Math.floor(c/N)])}}
// opciones por casilla: [terreno final, edificio, coste]
const GEN=['mina','granja','cabana','serreria','molino','forja','mercado','puerto'];
const FIRMA={marea:['vivero','lonja'],colmillo:['totem'],vispera:['cripta'],aurea:['camino','villa'],abaco:['engranaje'],cefira:['monasterio','templo'],musgo:['musgal'],cienaga:['charca','caldero'],escarcha:['iglu'],abisal:['arrecife','perlera'],selvana:['claro'],panal:['celda'],brasa:['carbonera','horno','fumarola'],duna:['oasis'],calaca:['altar'],prisma:['prisma'],confite:[],farandula:['carpa']};
const UNIQ=['serreria','molino','forja','mercado','lonja','caldero','perlera','horno','claro'];
function opciones(P,R){const t=P.t,no=G.TRIBES[t].no||[],ks=GEN.concat(FIRMA[t]).filter(k=>B[k]||R.cost[k]).filter(k=>(R.v12||!['villa','oasis','carpa','camino'].includes(k))&&!no.includes(k)&&!(R.sinMercado&&k==='mercado')&&!(R.pronto&&['serreria','molino','forja','mercado','lonja','fumarola'].includes(k)));const cost=k=>k!=='templo'&&R.cost[k]!==undefined?R.cost[k]:k==='templo'?(R.cost.templo||13):B[k].c;
 return P.ts.map((_,i)=>{const e=P.terr[i],r=P.res[i],o=[[e,'',0]];const fs=[[e,r,0]];
  if(e==='bosque'&&!no.includes('talar'))fs.push(['campo','',-1]);if(e==='bosque'&&!no.includes('quemar')&&!no.includes('granja'))fs.push(['campo','cultivo',5]);if(e==='campo'&&r!=='cultivo'&&r!=='metal')fs.push(['bosque','',5]);
  for(const [e2,r2,c2] of fs){if(c2)o.push([e2,'',c2]);for(const k of ks){const b=B[k]||{on:'campo'};let ok=false,cc=c2;
    if(k==='templo')ok=e2==='campo';else if(b.res)ok=r2===b.res;else if(k==='charca')ok=e2==='campo'||e2==='bosque';else if(b.cub)ok=e2!=='monte';else if(b.moja){ok=e2==='agua'||e2==='campo';if(e2==='campo')cc+=1}else if(k==='camino')ok=e2==='campo'||e2==='bosque';else ok=b.on===e2;
    if(ok)o.push([k==='carbonera'?'campo':e2,k,cc+cost(k)])}}
  return o})}
const DIF=(a)=>new Set(a).size;
function valor(P,R,st,det){ // st: opción elegida en cada casilla
 const n=st.length,imp=new Array(n),te=new Array(n);let cost=0,pop=0,inc=0,mk=0;const u={};
 for(let i=0;i<n;i++){te[i]=st[i][0];imp[i]=st[i][1];cost+=st[i][2];if(imp[i]&&UNIQ.includes(imp[i])){if(u[imp[i]])return null;u[imp[i]]=1}}
 const lv=new Array(n).fill(0),cn=(i,f)=>{let q=0;for(const z of P.nb[i])if(f(imp[z],z))q++;return q};let mal=false,sol=0;
 for(let i=0;i<n;i++){const k=imp[i];if(!k)continue;const b=B[k]||{on:'campo'};let v;if(R.niv[k])v=R.niv[k]({P,imp,te,i,cn});else if(k==='musgal')v=3;else if(k==='templo')v=1;else if(b.adj){const a=Array.isArray(b.adj)?b.adj:[b.adj];v=Math.min(b.max||99,cn(i,q=>a.includes(q))*b.mul)}else v=b.pop||0;
  if(k==='templo')u.templo=(u.templo||0)+1;if(v===null||(b.junto&&!cn(i,q=>q===b.junto))){return null}
  if(b.adj&&v<1)return null;
  lv[i]=v;if(k!=='mercado')pop+=v;if(k==='templo')inc+=2}
 if(u.templo>(R.cost.templo?3:4))return null;
 for(let i=0;i<n;i++)if(imp[i]==='mercado'){let q=0;for(const z of P.nb[i])if(['serreria','molino','forja'].includes(imp[z]))q+=lv[z];if(!q)return null;inc+=Math.min(8,q);mk=Math.min(8,q)}
 if(R.golpe&&R.golpe[P.t])cost-=R.golpe[P.t]({P,imp,te,lv,cn});
 if(R.inc[P.t]){const q=R.inc[P.t]({P,imp,te,lv,cn});if(q===null)return null;inc+=q}
 return{net:VP*pop+VI*inc-cost,pop,inc,mk,cost,imp,te}}
// reglas de ahora
const cad=(P,imp,k)=>{const v={},o=[];imp.forEach((a,i)=>{if(a!==k||v[i])return;const q=[i];v[i]=1;for(let h=0;h<q.length;h++)for(const z of P.nb[q[h]])if(!v[z]&&imp[z]===k){v[z]=1;q.push(z)}o.push(q.length)});return o};
function rayos(P,imp,te,min,max,corta){const m={};P.xy.forEach(([a,b],i)=>m[a+','+b]=i);let n=0;const pares=[];P.xy.forEach(([a,b],i)=>{if(imp[i]!=='prisma')return;for(const [dx,dy] of corta.diag?[[1,0],[0,1],[1,1],[-1,1]]:[[1,0],[0,1]])for(let k=1;k<=max;k++){const z=m[(a+dx*k)+','+(b+dy*k)];if(z===undefined){if(a+dx*k===0&&b+dy*k===0&&!corta.ciudad)continue;break}if(imp[z]==='prisma'){if(k>=min){n++;pares.push([i,z])}break}if(te[z]==='monte'||(corta.obra&&imp[z])||(corta.bosque&&te[z]==='bosque'))break}});return[n,pares]}
const VIEJO={cost:{},niv:{},inc:{panal:({P,imp})=>cad(P,imp,'celda').reduce((a,n)=>a+Math.min(3,Math.floor(n/3)),0),prisma:({P,imp,te})=>Math.min(5,rayos(P,imp,te,1,5,{})[0]),
 cienaga:({P,imp,cn})=>{let q=0;imp.forEach((k,i)=>{if(k==='caldero')q+=Math.min(2,Math.floor(cn(i,z=>z==='charca')/2))});return q},abisal:({imp,cn})=>{let q=0;imp.forEach((k,i)=>{if(k==='perlera')q+=Math.min(4,Math.floor(cn(i,z=>z==='arrecife')/2))});return q},
 selvana:({P,imp,te})=>{let q=0;imp.forEach((k,i)=>{if(k==='claro')q+=Math.min(2,P.nb[i].filter(z=>P.res[z]==='animal'&&!imp[z]&&te[z]==='bosque').length+(P.nb[i].some(z=>te[z]==='bosque'&&!imp[z])?1:0))});return q}}};
function greedy(P,R,O){let st=O.map(o=>o[0]),v=valor(P,R,st);for(let g=0;g<40;g++){let b=null,bv=1e-9;for(let i=0;i<st.length;i++){if(st[i][1])continue;const a=st[i];for(const o of O[i]){if(!o[1])continue;st[i]=o;const w=valor(P,R,st);if(w){const c=Math.max(.5,w.cost-v.cost),r=(w.net-v.net)/c;if(w.net>v.net+1e-9&&r>bv){bv=r;b=[i,o,w]}}}st[i]=a}if(!b)break;st[b[0]]=b[1];v=b[2]}return v}
// sin pensar: elige un edificio que renta y lo pone en un hueco cualquiera de los que valen
function azar(P,R,O){let st=O.map(o=>o[0]),v=valor(P,R,st);for(let g=0;g<40;g++){const op={};for(let i=0;i<st.length;i++){if(st[i][1])continue;const a=st[i];for(const o of O[i]){if(!o[1])continue;st[i]=o;const w=valor(P,R,st);if(w&&w.net>v.net-2)(op[o[1]]=op[o[1]]||[]).push([i,o,w])}st[i]=a}const ks=Object.keys(op);if(!ks.length)break;const l=op[ks[Math.floor(rr()*ks.length)]],b=l[Math.floor(rr()*l.length)];st[b[0]]=b[1];v=b[2]}return v}
function optimo(P,R,O,lam=1,it=14000,ini=3){const f=w=>w?w.net-(lam-1)*w.cost:-1e9;let mejor=null;for(let q=0;q<ini;q++){let st=O.map(o=>o[0]),v=valor(P,R,st),fv=f(v);for(let k=0;k<it;k++){const te=14*(1-k/it)+.25;const i=Math.floor(rr()*st.length),a=st[i];let j=-1,b;st[i]=O[i][Math.floor(rr()*O[i].length)];if(rr()<.45){j=rr()<.7?P.nb[i][Math.floor(rr()*P.nb[i].length)]:Math.floor(rr()*st.length);if(j===i||j===undefined)j=-1;else{b=st[j];st[j]=O[j][Math.floor(rr()*O[j].length)]}}const w=valor(P,R,st),fw=f(w);if(w&&(fw>=fv||rr()<Math.exp((fw-fv)/te))){v=w;fv=fw;if(!mejor||fv>mejor.f)mejor={...w,f:fv}}else{st[i]=a;if(j>=0)st[j]=b}}}return mejor}
// cuánto cambia lo que da la pieza propia según la casilla, en posiciones a medio construir
function contraste(P,R,O,firma){let tot=0,n=0;for(let rep=0;rep<12;rep++){let st=O.map(o=>o[0]),v=valor(P,R,st);for(let g=0;g<14;g++){const op={};for(let i=0;i<st.length;i++){if(st[i][1])continue;const a=st[i];let best={};for(const o of O[i]){if(!o[1])continue;st[i]=o;const w=valor(P,R,st);if(w){const gr=(w.net-v.net)+(w.cost-v.cost);(op[o[1]]=op[o[1]]||[]).push([i,o,w,gr])}}st[i]=a}
  for(const k of firma)if(op[k]&&op[k].length>1&&g>2){const l=op[k].map(e=>Math.max(0,e[3])),m=Math.max(...l);if(m>0){tot+=1-l.reduce((a,b)=>a+b,0)/l.length/m;n++}}
  const ks=Object.keys(op).filter(k=>op[k].some(e=>e[2].net>v.net-2));if(!ks.length)break;const l=op[ks[Math.floor(rr()*ks.length)]].filter(e=>e[2].net>v.net-2),b=l[Math.floor(rr()*l.length)];st[b[0]]=b[1];v=b[2]}}return n?tot/n*100:null}
module.exports={contraste,G,B,K,plot,opciones,valor,greedy,azar,optimo,VIEJO,FIRMA,rayos,cad,seed,rr,VP,VI};
