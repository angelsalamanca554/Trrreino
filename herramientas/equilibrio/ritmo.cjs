// Compara el ritmo: tribus "de Polytopia" (sin nada propio, 5 ★, encuentro 1+2 por millar) frente a las nuestras
const path=process.argv[2]||require('path').join(__dirname,'../../src');
require(path+'/engine.js');require(path+'/ai.js');
const G=globalThis.TRI,AI=globalThis.TRI_AI,reps=+process.argv[3]||60,modo=process.argv[4]||'gloria';
const K=G.TRIBE_KEYS.slice();
for(const [k,t] of [['v_org','organizacion'],['v_caza','caza'],['v_pesca','pesca'],['v_esc','escalada'],['v_jin','equitacion']])G.TRIBES[k]={n:k,col:'#888',tech:t,st:5,rep:{},no:[]};
const V=['v_org','v_caza','v_pesca','v_esc','v_jin'];
const T=[3,5,8,10,12,15,18,20,25,29];
function juega(tr,seed,vanilla,acc,porT){
  const s=G.create({mode:modo,N:tr.length===2?15:17,np:tr.length,duo:true,seed,limit:30,players:tr.map((t,i)=>({name:'p'+i,tribe:t,bot:true}))});
  const gan=s.players.map(()=>0),fue=s.players.map(()=>({}));let n=0;const seen={};
  if(vanilla){s.players.forEach(p=>p.stars=5);}
  const enc0=G.ENC.slice(); 
  while(!s.over&&n++<130&&s.turn<30){const p=s.cur,t=s.turn;
    if(T.includes(t)&&!seen[t+'-'+p]&&s.players[p].alive){seen[t+'-'+p]=1;const key=porT?s.players[p].tribe:'todas';const a=(acc[key]=acc[key]||{});const q=a[t]||(a[t]=[0,0,0,0,0,0,0]);q[0]++;q[1]+=G.citiesOf(s,p).length;q[2]+=G.income(s,p);q[3]+=s.players[p].tech.length;q[4]+=gan[p];q[5]+=G.citiesOf(s,p).reduce((x,c)=>x+c.l,0);q[6]+=s.units.filter(u=>u.o===p).length}
    let st=s.players.map(x=>x.stars);const paso=()=>{s.players.forEach((x,i)=>{const d=x.stars-st[i];if(d>0){gan[i]+=d}st[i]=x.stars})};
    if(vanilla){G.ENC=[0,0].map((_,i)=>{const sc=1000;return 0});}
    AI.turn(s,(a,ev)=>{ if(vanilla)for(const e of ev)if(e.x==='conoce'){const n=Math.min(11,1+2*Math.ceil(G.score(s,e.q)/1000));s.players[e.p].stars+=n;}
      paso();});
    paso();}
  G.ENC=enc0;}
const A={},B={};
for(let g=0;g<reps;g++){juega([V[g%5],V[(g+1+(g/5|0)%4)%5],V[(g+2+(g/3|0)%3)%5]].filter((x,i,a)=>a.indexOf(x)===i).concat(V).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3),500+g,true,A);
  const L=K.slice().sort((x,y)=>(((x.charCodeAt(1)+3)*(g*7+13)+x.length*g*5)%97)-(((y.charCodeAt(1)+3)*(g*7+13)+y.length*g*5)%97)).slice(0,3);juega(L,500+g,false,B);}
const f=(o)=>T.map(t=>{const q=o[t]||[1,0,0,0,0,0,0];return [t,...[1,2,3,4,5,6].map(i=>(q[i]/q[0]).toFixed(1))].join('\t')}).join('\n');
console.log('turno\tciud\t★/t\ttec\tganadas\tniveles\ttropas');console.log('— tribus normales de Polytopia');console.log(f(A.todas));console.log('— las nuestras');console.log(f(B.todas));
if(process.argv[5]){const C={};for(let g=0;g<reps*3;g++){const i=g%K.length,o=(1+g*5)%(K.length-1),q=(o+1+g*3%(K.length-2))%(K.length-1)||1;const tr=[K[i],K[(i+o)%18],K[(i+(q===o?(q%17)+1:q))%18]];if(new Set(tr).size<3)continue;juega(tr,9000+g,false,C,true);}
 console.log('por tribu (★/t en 5,10,15,20 · ganadas en 10,20 · tec en 10,20)');for(const k of K){const c=C[k];console.log(k.padEnd(10),[5,10,15,20].map(t=>c[t]?(c[t][2]/c[t][0]).toFixed(1):'-').join('\t'),'·',[10,20].map(t=>c[t]?(c[t][4]/c[t][0]).toFixed(0):'-').join('\t'),'·',[10,20].map(t=>c[t]?(c[t][3]/c[t][0]).toFixed(1):'-').join('\t'))}}
