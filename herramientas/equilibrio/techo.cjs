// economía casi perfecta: una ciudad con su territorio, todas las tecnologías de economía; busca la mejor colocación
const {G}=(require('../../src/engine.js'),{G:globalThis.TRI});const B=G.BUILD,K=G.TRIBE_KEYS;let x=77;const rr=()=>{x=(Math.imul(x,1103515245)+12345)&0x7fffffff;return x/0x7fffffff};
const base=K=>K;const res={};
const util=k=>{const b=B[k];return !b.road&&!b.dem&&!b.tem&&!b.mon&&!b.cubre&&!b.un};
const tot=c=>{let n=c.pop;for(let i=2;i<=c.l;i++)n+=i;return n};
for(const t of K){const o=res[t]={p1:0,c1:0,p8:0,c8:0,r:{}};let n=0;for(let g=0;g<24;g++){const s0=G.create({N:17,tipo:'pangea',mode:'gloria',seed:g*13+5,players:[t,...K.filter(q=>q!==t).slice(g%5,g%5+2)].map(q=>({name:q,tribe:q,bot:true}))});s0.players[0].tech=G.TECHS.slice();s0.players[0].stars=9999;const T=G.topo(17);
 if(t==='escarcha')for(const q of G.within(T,s0.cities[0].t,1))if(s0.terr[q]!=='monte'&&q!==s0.cities[0].t)s0.cub[q]='hielo';
 let mejor=null;for(let it=0;it<160;it++){const s=G.clone(s0),c=s.cities[0],pasos=[];const avaro=it%2;
  for(let k=0;k<60;k++){const op=[];for(let q=0;q<s.own.length;q++)if(s.own[q]===0)for(const b in B)if(util(b)&&G.buildCheck(s,0,q,b)===''){const co=G.buildCost(s,0,b);let v;if(b==='talar'||b==='quemar'||b==='plantar'){v=rr()<.25?.15:0}else{const gan=G.gain(s,0,q,b).pop;let ex=0;for(const y in B)if(B[y].adj&&(Array.isArray(B[y].adj)?B[y].adj.includes(b):B[y].adj===b))for(const z of T.nbr[q])if(s.imp[z]===y&&G.ownerOf(s,z)===0&&s.lvl[z]<(B[y].max||99))ex+=B[y].mul;if(b==='musgal')ex=2.5;v=(gan+ex)/(co+.5)*(avaro?1:gan+ex>2?1.5:1);if(B[b].take)v*=1.5}
     if(v>0)op.push([q,b,co,v*(.6+rr()*.8)])}
   if(!op.length)break;op.sort((a,b)=>b[3]-a[3]);const [q,b,co]=op[0];const a=tot(c);if(G.apply(s,['B',q,b],[]))break;while(c.pend.length)c.pend.shift();pasos.push([co,tot(c)-a,b])}
  for(let q=0;q<s.own.length;q++)if(s.own[q]===0&&s.imp[q]==='musgal'&&pasos.length)pasos.push([0,3,'crece']);
  const P=pasos.reduce((a,z)=>a+z[1],0),C=pasos.reduce((a,z)=>a+Math.max(0,z[0]),0),p30=(()=>{let c=0,p=0;for(const z of pasos){if(c+z[0]>30)break;c+=z[0];p+=z[1]}return p})();if(!mejor)mejor={P:0,C:0,p30:0};if(P>mejor.P){mejor.P=P;mejor.C=C;mejor.l=pasos.map(z=>z[2])}mejor.p30=Math.max(mejor.p30,p30)}
 o.p1+=mejor.P;o.c1+=mejor.C;o.p8+=mejor.p30;n++;for(const b of mejor.l)o.r[b]=(o.r[b]||0)+1/24}o.n=n}
console.log('tribu       máx. población por ciudad | ★ que cuesta | ★ por punto | población con las primeras 30 ★ | qué construye');
for(const t of K.slice().sort((a,b)=>res[b].p1-res[a].p1)){const o=res[t];console.log(t.padEnd(11),(o.p1/o.n).toFixed(1).padStart(6),(o.c1/o.n).toFixed(0).padStart(6),(o.c1/o.p1).toFixed(2).padStart(6),(o.p8/o.n).toFixed(1).padStart(6),' ',Object.entries(o.r).filter(z=>z[1]>=.4&&z[0]!=='crece').sort((a,b)=>b[1]-a[1]).map(z=>z[0]+' '+z[1].toFixed(1)).join(', '))}
