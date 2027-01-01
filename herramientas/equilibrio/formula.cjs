const L=require('./tablero.cjs'),L1={...L,plot:(t,q)=>L.plot(t,q,1)},fs=require('fs');const {G,K}=L;const nuevo=process.argv[2]!=='viejo',R=process.argv[2]==='12'?require('./reglas12.cjs'):nuevo?require('./reglas11.cjs'):L.VIEJO;const M=+process.argv[3]||6;
// 1) curva de oferta de una ciudad: población P(s) y ★ por turno Y(s) con s ★ gastadas (envolvente cóncava)
const LAM=[.55,.7,.85,1,1.25,1.6,2.1,2.8,4];const FF=[{},{},{}];
[{pronto:1,sinMercado:1},{pronto:0,sinMercado:1},{pronto:0,sinMercado:0}].forEach((fase,fi)=>{Object.assign(R,fase);
for(const t of (process.env.T?K.filter(q=>process.env.T.split(',').includes(q)):K)){const pts=LAM.map(()=>[0,0,0,0]);for(let q=0;q<M;q++){L.seed(q+1);const LL=q%2?L:L1,P=LL.plot(t,q*13+5),O=LL.opciones(P,R);LAM.forEach((l,i)=>{const o=LL.optimo(P,R,O,l,7000,2)||{cost:0,pop:0,inc:0,mk:0};pts[i][0]+=o.cost/M;pts[i][1]+=o.pop/M;pts[i][2]+=(o.inc-o.mk)/M;pts[i][3]+=o.mk/M})}
 const cos=t==='selvana'?[6,3]:[8,4];FF[fi][t]=[[0,0,0,0],[cos[0],cos[1],0,0],...pts.sort((a,b)=>a[0]-b[0]).map(p=>[Math.max(.1,p[0])+cos[0],p[1]+cos[1],p[2],p[3]])]}});const F=FF[2];
const int=(f,s)=>{for(let i=1;i<f.length;i++)if(s<=f[i][0]){const a=f[i-1],b=f[i],q=(s-a[0])/Math.max(1e-9,b[0]-a[0]);return[1,2,3].map(j=>a[j]+q*(b[j]-a[j]))}const z=f[f.length-1];return z.slice(1)};
// 2) nivel de ciudad con P de población: 2+3+...+l = P
const niv=P=>(-1+Math.sqrt(9+8*P))/2;
const nt=t=>Math.min(6,1+t*.28),tec=t=>1+t*.56,baj=t=>Math.max(0,(t-6)*.75);
// 3) lo que cada tribu cobra fuera del tablero, con los mismos supuestos para todas
const X={marea:(t,n)=>Math.ceil(n*.6/2),colmillo:(t,n,s)=>{const k=.75;return t<7?0:nuevo?k*(2+1.2):k*(2+Math.min(3,n*1.5))+Math.min(4,baj(t)/3)*(t>14)},vispera:()=>0,aurea:(t,n)=>t<7?0:(n-1)*.8*(t>16?1:.5),abaco:t=>Math.floor(tec(t)/7),musgo:()=>2,escarcha:t=>t<9?0:Math.min(5,t/4),duna:(t,n)=>(n-1)*1.3+(t>16?(n-1)/2:0),calaca:(t,n)=>Math.min(2,n),farandula:t=>Math.min(3+(t>16?2:0),Math.max(0,t*.2)),confite:(t,n)=>t<4?0:1.1};
function curva(t,T=31){let s=0,acc=0;const S=[];const o=[];for(let q=0;q<T;q++){S.push(s);const f=FF[q<12?0:q<18?1:2][t],n=nt(q),[P,Y,MK]=int(f,(t==='musgo'?S[Math.max(0,q-5)]:s)/n);let y=Y*n;if(t==='prisma'&&!nuevo)y=Math.min(y,5+(q>16?3:0));if(t==='vispera')y=0;if(q<5)y=0;
  let pe=P;if(t==='vispera')pe+=Math.max(0,q-5)*.3+(nuevo?Y*Math.max(0,q-8)*.07:0);const I=n*(niv(pe)+.8)+1+y+MK*n*.5+(X[t]?X[t](q,n,s):0);acc+=I;s+=(q<10?.5:.3)*I;o.push({q,pop:pe*n,I,acc})}return o}
const out=(process.env.T?K.filter(q=>process.env.T.split(',').includes(q)):K).map(t=>{const c=curva(t);return{t,p15:c[15].pop,i15:c[15].I,p25:c[25].pop,i25:c[25].I,a15:c[15].acc,a30:c[30].acc,k60:int(F[t],60),f:F[t]}});
const med=k=>out.reduce((a,o)=>a+o[k],0)/18;
console.log('tribu     pob15 ★/t15 pob25 ★/t25 acum30 | % sobre la media a t30 | con 60★: pob, ★/t');
for(const o of out.sort((a,b)=>b.a30-a.a30))console.log(o.t.padEnd(10),[o.p15,o.i15,o.p25,o.i25,o.a30].map(v=>v.toFixed(0).padStart(5)).join(' '),'|',((o.a30/med('a30')-1)*100).toFixed(0).padStart(4)+'%','|',o.k60.map(v=>v.toFixed(1)).join(' '));
if(!nuevo&&fs.existsSync('real.json')){const r=JSON.parse(fs.readFileSync('real.json'));const cor=(a,b)=>{const m=v=>v.reduce((x,y)=>x+y)/v.length,A=m(a),Z=m(b);let n=0,p=0,q=0;a.forEach((v,i)=>{n+=(v-A)*(b[i]-Z);p+=(v-A)**2;q+=(b[i]-Z)**2});return n/Math.sqrt(p*q)};console.log('correlación con partidas: pob/ciudad15',cor(out.map(o=>o.p15),out.map(o=>r[o.t]['15'].pop/r[o.t]['15'].cit)).toFixed(2),'ingresos/ciudad15',cor(out.map(o=>o.i15),out.map(o=>r[o.t]['15'].inc/r[o.t]['15'].cit)).toFixed(2),'25:',cor(out.map(o=>o.p25),out.map(o=>r[o.t]['25'].pop/r[o.t]['25'].cit)).toFixed(2),cor(out.map(o=>o.i25),out.map(o=>r[o.t]['25'].inc/r[o.t]['25'].cit)).toFixed(2))}
