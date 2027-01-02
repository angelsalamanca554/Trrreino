// Genera las láminas de las skins con el cincel de las tropas.  node gen.cjs [skin,skin] -> tmp/<skin>/*.raw + meta.json ; luego python3 empaqueta.py
const fs=require('fs'),R=__dirname+'/../tropas/',path=require('path');globalThis.window=globalThis;(0,eval)(fs.readFileSync(__dirname+'/../../src/engine.js','utf8'));
let src=['iso.js','kit.js','gear.js','units.js','roster.js','extra.js','nuevas.js','nuevas2.js'].map(f=>fs.readFileSync(R+f,'utf8')).join('\n');
const rep=(a,b)=>{if(!src.includes(a))throw Error('falta '+a);src=src.replace(a,()=>b)};
rep("function box(x,y,z,w,h,d,col,o={}){","function box(x,y,z,w,h,d,col,o={}){col=RC(col);if(o.top)o={...o,top:RC(o.top)};");
rep("function rod(a,b,r1,r2,col,n=6,glow,tw=0){","function rod(a,b,r1,r2,col,n=6,glow,tw=0){col=RC(col);");
rep("function slab(pts,z,th,col,glow){","function slab(pts,z,th,col,glow){col=RC(col);");
const pre=`let TT=0;const PX={};let RMAP=null,GRISES=0;const RC=c=>{if(GRISES){const q=[1,3,5].map(i=>parseInt(c.substr(i,2),16)),v=Math.round(Math.min(255,(q[0]*.36+q[1]*.5+q[2]*.14)*1.06)).toString(16).padStart(2,'0');return'#'+v+v+v}if(!RMAP)return c;let bd=2600,r=c;const q=[1,3,5].map(i=>parseInt(c.substr(i,2),16));for(const k in RMAP){const p=[1,3,5].map(i=>parseInt(k.substr(i,2),16)),d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<bd){bd=d;r=RMAP[k]}}return r};const tinte=(m,f)=>{const a=RMAP;RMAP=m;f();RMAP=a};\n`;
const raster=`
/* rasteriza a RGBA recortado; ox, oy = dónde cae el origen. sombra: la del mapa, proyectada hacia la derecha */
let LIBRE=1e9,PISO=0;function saca(fn,S,o={}){LIBRE=1e9;PISO=0;F=[];M=[1,0,0,0,0,1,0,0,0,0,1,0];ST_=P=STYLES.tallado;fn();const sx=p=>p[0],sy=p=>-p[1]*CP+p[2]*SP,som=p=>[p[0]+p[1]*.5,(p[2]-p[1]*.22)*SP];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const f of F)for(const p of f.p){const X=sx(p),Y=sy(p),s=o.sombra?som(p):[X,Y];x0=Math.min(x0,X,s[0]);x1=Math.max(x1,X,s[0]);y0=Math.min(y0,Y,s[1]);y1=Math.max(y1,Y,s[1])}x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;x1=Math.ceil(x1)+1;y1=Math.ceil(y1)+1;const W=Math.round((x1-x0)*S),Hh=Math.round((y1-y0)*S);
 const tri=(s,px)=>{for(let t=1;t<s.length-1;t++){const a=s[0],b=s[t],d=s[t+1],den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(den)<1e-6)continue;const xa=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),xb=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],d[0]))),ya=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),yb=Math.min(Hh-1,Math.ceil(Math.max(a[1],b[1],d[1])));for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const w1=((b[1]-d[1])*(x+.5-d[0])+(d[0]-b[0])*(y+.5-d[1]))/den,w2=((d[1]-a[1])*(x+.5-d[0])+(a[0]-d[0])*(y+.5-d[1]))/den,w3=1-w1-w2;if(w1<-.001||w2<-.001||w3<-.001)continue;px(y*W+x,w1*a[2]+w2*b[2]+w3*d[2])}}};
 const PI_=o.piso?new Uint8Array(W*Hh):null;const Z=new Float32Array(W*Hh).fill(-1e9),D=Buffer.alloc(W*Hh*4),nt=o.noche||[1,1,1];
 for(let fi=0;fi<F.length;fi++){const f=F[fi],n=f.n;if(n[1]*SP+n[2]*CP<=0)continue;const k=f.glow?1.12:.6+.55*Math.max(0,dot(n,LIGHT)),t=f.glow||fi>=LIBRE?[1,1,1]:nt,c=rgb(f.col).map((v,j)=>Math.min(255,v*k*t[j]+(k<.8&&j===2?14:0)));tri(f.p.map(p=>[(sx(p)-x0)*S,(sy(p)-y0)*S,p[2]*CP+p[1]*SP]),(i,z)=>{if(z>Z[i]){Z[i]=z;if(PI_)PI_[i]=fi<PISO?1:0;const q=i*4;D[q]=c[0];D[q+1]=c[1];D[q+2]=c[2];D[q+3]=255}})}
 if(o.sombra){const so=new Uint8Array(W*Hh);for(const f of F)tri(f.p.map(p=>{const s=som(p);return[(s[0]-x0)*S,(s[1]-y0)*S,0]}),i=>{so[i]=1});for(let i=0;i<so.length;i++)if(so[i]&&!D[i*4+3]){D[i*4]=12;D[i*4+1]=35;D[i*4+2]=50;D[i*4+3]=61}}
 if(PI_){const so=new Uint8Array(W*Hh);for(let fi=PISO;fi<F.length;fi++)if(!F[fi].glow)tri(F[fi].p.map(p=>{const s=som(p);return[(s[0]-x0)*S,(s[1]-y0)*S,0]}),i=>{so[i]=1});for(let i=0;i<so.length;i++)if(so[i]&&PI_[i]){D[i*4]*=.7;D[i*4+1]*=.72;D[i*4+2]*=.78}}
 return{W,H:Hh,D,ox:-x0*S,oy:-y0*S}}
const mide=fn=>{F=[];M=[1,0,0,0,0,1,0,0,0,0,1,0];ST_=P=STYLES.tallado;fn();let r=0,h=0;for(const f of F)for(const p of f.p){r=Math.max(r,Math.abs(p[0]),Math.abs(p[2]));h=Math.max(h,p[1])}F=[];return[r,h]};
`;
const piezas=['ayuda.js','s1.js','s2.js','s3.js','s4.js','s5.js','monturas.js','redisenos.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
/* las premium: p0 a p5 son los dibujos de la galería y monturas.js y monturas2.js lo que les falta. Solo salen las que tienen montura, que son las de LISTA */
const LISTA='kraken midas titanes ventisca maldito alien fenixg inframundo unicornios ajedrez vacio lunalobo mechas2 voraces ballena megalodon avispas desayuno acorazados dragones verdugos solares tiempo filos estampida jade peste mamuts coraza espinas hormigas obsidiana arena apocalipsis dragoncristal salchichas peluches'.split(' ');
const lee=L=>L.map(f=>fs.readFileSync(__dirname+'/premium/'+f+'.js','utf8')).join('\n'),premium='const PRU_='+!!process.env.PRUEBA+';\n{'+lee(['p0','p1','p2','p3','p4','monturas'])+'\n{'+lee(['p5','monturas2',...(process.env.PRUEBA?['p6','p7','p8','p9','p10','p11','p12','p13','p14','p15','p16','monturas3','monturas4']:['elegidas'])])+'}}\nfor(const k in SK_)if(!EX[k]&&!PRU_)delete SK_[k];\n';
const post=premium+`
/* ---------- el ejército entero con cada skin ---------- */
const TB=[T,MEL,RAN,SHI,ARMOR,EMB,GRT,STF,MAD,LIGHT_,HEAVY,MACH];
const hum0=human;human=function(t,o){const r=RMAP;if(!r)return hum0(t,o);const n={...o};for(const k of ['c','c2','lc','ac','hand','boot','pc','sash'])if(typeof n[k]==='string')n[k]=RC(n[k]);const con=f=>f&&((...a)=>{const z=RMAP;RMAP=r;f(...a);RMAP=z});n.deco=con(o.deco);n.wR=con(o.wR);n.wL=con(o.wL);RMAP=null;hum0(t,n);RMAP=r};
const hoja=([c,g,tipo])=>()=>{const l=tipo==='luz'?GL:null;haft(-8,1,LE,1.4);b(0,2,0,11,2.4,4,g);
 if(tipo==='curva'){sq([0,3,0],[2,18,0],2.4,c,3);sq([2,18,0],[9,32,0],3,c,.2)}
 else if(tipo==='sierra'){b(0,18,0,6,29,1.8,c);for(let i=0;i<7;i++)m2(q=>sq([q*3,6+i*4,0],[q*6,7.4+i*4,0],1.3,c,.1));b(0,18,1.2,1.4,24,.6,g,RW)}
 else if(tipo==='hueso'){sq([0,3,0],[0,24,0],2.6,c,2.2);m2(q=>b(q*3,27,0,6,6,5,c));b(0,14,0,5,2,5,g)}
 else if(tipo==='baston'){for(let i=0;i<7;i++)b(0,5+i*4,0,3.6,4,3.6,i%2?g:c);sq([0,31,0],[4,36,0],1.9,g,1.7);sq([4,36,0],[9,31,0],1.7,c,1.5)}
 else if(tipo==='hielo'){sq([0,3,0],[0,22,0],3,c,4.2,1);sq([0,22,0],[0,35,0],4.2,WH,.1,1)}
 else if(tipo==='hoja'){sq([0,3,0],[0,14,0],1.6,g);b(0,20,0,9,16,2,c,{tx:.1});b(0,15,0,8,6,1.9,c,{tx:1.1});b(0,18,1.2,1.2,18,.6,g,RW)}
 else if(tipo==='hacha'){haft(2,26,'#8a5a31',1.5);b(6,24,0,9,11,2.4,c,{tx:.8});b(11,24,0,3,15,2,'#f3f7fa');sq([-1,25,0],[-9,22,0],1.8,g,.4)}
 else if(tipo==='pico'){haft(2,28,'#8a5a31',1.5);sq([0,27,0],[14,20,0],2.2,c,.2);sq([0,27,0],[-13,21,0],2.2,c,.6);b(0,27,0,5,5,5,g)}
 else if(tipo==='guitarra'){b(0,14,0,3,26,2,'#8a5a31');b(0,28,0,5,6,2,g);b(0,3,0,13,9,3,c);b(0,9,0,9,6,3,c);b(0,4,2,4,4,.8,WH,RW);m2(q=>sq([q*5,6,0],[q*9,13,0],2.2,c,.3))}
 else if(tipo==='espatula'){haft(1,18,'#8a5a31',1.3);b(0,26,0,12,14,1.8,c,{tx:1.1});[-3,0,3].forEach(x=>b(x,26,1.1,1.4,9,.5,'#59626c',RW))}
 else if(tipo==='polo'){b(0,6,0,3,8,2,'#e0b070');b(0,20,0,10,22,4,c,{tx:.8});b(-2.4,24,2.3,1.6,10,.6,WH,GR);m2(q=>b(q*2.6,11,2.3,1.2,1.2,.6,g,RW))}
 else{b(0,18,0,4.6,28,1.8,c,{raw:1,...l});sq([0,31.6,0],[0,37,0],2.3,c,.1,l?1:0);b(0,17,1,1.2,24,.6,l?WH:mix(c,-.22),l?GR:RW)}};
const baston=([c,z,tipo])=>()=>{haft(-10,16,c,1.3);const y=20;
 if(tipo==='sol'){giro(8,(x,q)=>sq([x*4,y+3+q*4,0],[x*8.4,y+3+q*8.4,0],1.2,GOLD,.1));b(0,y+3,0,7,7,3,z,GL)}
 else if(tipo==='farol'){sq([0,16,0],[5,21,0],1,c);b(5,15,0,6,7,6,z,GL);b(5,19.4,0,7,1.6,7,mix(c,-.2));b(5,11,0,7,1.4,7,mix(c,-.2))}
 else if(tipo==='antena'){at({p:[0,18,0],rx:.7},()=>cy(0,0,0,1.6,4,DS,6));b(0,23,2,3.6,3.6,3.6,z,GL)}
 else if(tipo==='rayoV'){cy(0,15,0,3.4,2,'#eef2f6',2.6);cy(0,17.4,0,2.8,2,'#eef2f6',2);zig(0,29,0,.9,z)} else if(tipo==='luna'){giro(9,(x,q,i)=>{if(i<7){const a=.9+i*.72,d=a+.72;sq([Math.cos(a)*6,y+4+Math.sin(a)*6,0],[Math.cos(d)*6,y+4+Math.sin(d)*6,0],1.6,GOLD)}});b(0,y+4,0,4,4,4,z,GL)}
 else if(tipo==='estrella'){giro(5,(x,q)=>sq([0,y+3,0],[x*8,y+3+q*8,0],2.6,z,.2,1),1.571)}
 else if(tipo==='flor'){giro(6,(x,q)=>b(x*5,y+3+q*5,0,5.4,5.4,2,z,RW));b(0,y+3,.8,5,5,2.6,GOLD,GL)}
 else if(tipo==='hoja'){at({p:[0,y+3,0]},()=>{giro(5,(x,q)=>sq([0,0,0],[x*8,q*8,0],2.8,z,.4),1.571)});b(0,y-1,0,3,4,3,'#c93a24')}
 else if(tipo==='cristal'){sq([0,15,0],[0,22,0],1.4,z,3.4,1);sq([0,22,0],[0,31,0],3.4,z,.1,1)}
 else if(tipo==='seta'){b(0,y-1,0,5,5,5,WH);b(0,y+3,0,13,5,13,'#e8455a',{tx:.7,tz:.7});b(4,9,0,4,2.4,4,z,GL)}
 else if(tipo==='velas'){b(0,17,0,14,2,3,GOLD);[-6,0,6].forEach(x=>{cy(x,18,0,1.4,5,WH);b(x,25,0,2,4,2,z,GL)})}
 else if(tipo==='llama'){b(0,18,0,7,4,7,mix(c,.2));sq([0,19,0],[0,31,0],3.8,z,.2,1);sq([2,19,1],[4,27,1],2.2,WH,.2,1)}
 else if(tipo==='gota'){b(0,17,0,6,3,6,'#c9252f');sq([0,18,0],[0,22,0],1.4,z,4,1);sq([0,22,0],[0,31,0],4,z,.2,1)}
 else if(tipo==='craneo'){b(0,y+1,0,8,7,8,BONE);m2(q=>b(q*2,y+1.4,4.2,2,2.4,.6,z,GR));b(0,y-3.4,0,5,2.4,6,BONE)}
 else if(tipo==='cuervo'){b(0,y+1,0,5,5,9,'#23262b');b(0,y+4.6,4,4,4,4,'#23262b');sq([0,y+4.4,6],[0,y+3.8,10],1,'#8a8f98',.2);b(0,12,0,4,4,4,z,GL)}
 else if(tipo==='veleta'){sq([0,y+3,-7],[0,y+3,8],.9,GOLD);sq([0,y+3,8],[0,y+3,13],2.4,GOLD,.1);b(0,y+3,-7,1,6,5,GOLD);b(0,y+7,0,3.4,3.4,3.4,z,GL)}
 else if(tipo==='lampara'){cy(0,16,0,2.4,2.4,c,5);cy(0,18.4,0,5.4,3.4,c,2.4);sq([4,20,0],[10,23,0],1.4,c,.7);b(10.6,25.6,0,3,4.4,3,z,GL)}
 else if(tipo==='micro'){cy(0,16,0,2,4,'#23222c',3.4);b(0,23,0,7,7,7,SI);b(0,20,0,7.4,1.4,7.4,z,GL)}
 else if(tipo==='roseton'){at({p:[0,y+4,0]},()=>{rueda(7.6,c,1.4);giro(6,(x,q,i)=>b(x*4.6,q*4.6,0,4,4,1.4,['#d9304a','#2f7fe0','#2fa86a'][i%3],GR));b(0,0,.3,4,4,2,z,GL)})}
 else if(tipo==='bola'){cy(0,17,0,3,3,'#b9c4ee',6);cy(0,20,0,6,5,'#e6eaff',6);cy(0,25,0,6,3,'#b9c4ee',3);giro(4,(x,q)=>b(x*6,22.4,q*6,2.4,2.4,2.4,z,GR),.785)}
 else if(tipo==='palillos'){m2(q=>sq([q*1.4,14,0],[q*3.6,32,0],1,'#d9b98a',.7));b(0,18,0,8,5,8,WH);b(0,18,0,8.4,2.4,8.4,'#24382f');b(0,21.4,0,5,2,5,z,GL)}
 else if(tipo==='patatas'){b(0,18,0,9,8,6,'#e0342f',{tx:1.2});[-3.4,-1.2,1.2,3.4].forEach((x,i)=>b(x,24+i%2*2,0,1.8,9,1.8,z))}
 else if(tipo==='cono'){cy(0,12,0,1,9,c,5);b(0,24,0,9,7,9,z,{tx:.7,tz:.7});b(0,29,0,6,5,6,WH,{tx:.6,tz:.6});b(0,33,0,2.6,2.6,2.6,'#e8304f')}
 else if(tipo==='varita'){b(0,15,0,3.4,3,3.4,WH);giro(5,(x,q)=>sq([0,y+4,0],[x*7,y+4+q*7,0],2.2,z,.2,1),1.571)}
 else b(0,y,0,6,6,6,z,GL)};
const osc=(id)=>{const c=T[id].c,l=rgb(c).reduce((a,v)=>a+v,0)/3;return l>110?mix(c,-.62):mix(c,-.2)};
for(const id in SK_){const s=SK_[id],e=EX[id]||{},Ho=H[id],d0=Ho.d,g0=Ho.g,a0=Ho.a;GRT[id]=hoja(e.g||[SI,GOLD,'recta']);STF[id]=baston(e.v||['#8a5a31',T[id].eye,'']);MAD[id]=e.b||'#9a6232';
 Ho.e=()=>at({k:.92},d0);Ho.m=a0;Ho.s=()=>{g0();const c=osc(id);b(0,-3.4,4.6,14.4,5.4,5.6,c);b(0,-3.4,7.6,9,3.6,1,mix(c,-.3));m2(q=>at({p:[q*3,-5,-7],rx:.5,rz:q*.2},()=>b(0,-3,0,2.4,8,1.2,T[id].c2)))};Ho.h=d0;Ho.o=d0;Ho.z=a0;Ho.c=a0}
/* dibuja una tropa propia de la tribu base vestida con la skin */
const como=(base,id,fn)=>{const g=TB.map(t=>t[base]),h=H[base];TB.forEach(t=>{if(t[id]!==undefined)t[base]=t[id]});H[base]={...h,...H[id]};const e=EX[id]||{},G0=GRISES;const B=g[0],n=T[id],auto={[B.c]:n.c,[B.c2]:n.c2,[g[4]||B.leg]:n.ar||ARMOR[id],...(e.t||{})};if(e.gris)GRISES=1;try{e.gris?fn():tinte(auto,fn)}finally{TB.forEach((t,i)=>{if(g[i]===undefined)delete t[base];else t[base]=g[i]});H[base]=h;GRISES=G0;RMAP=null}};
const jin=(id,y,z,p)=>rider(id,y,z??-2,p,p?lance(p===2?T[id].eye:SI,T[id].c2):spear((EX[id].g||[SI])[0]),p?()=>at({k:.6,p:[-2,0,2],ry:-.6},()=>SHI[id]()):null);
const ROL={
 guerrero:id=>SK_[id].u?SK_[id].u():R0.guerrero(id),arquero:id=>R0.arquero(id),defensor:id=>R0.defensor(id),
 espadachin:id=>human(id,{bw:12,bh:13,bd:8.6,leg:10.5,step:1.6,turn:-.1,head:'e',c:T[id].c,lc:mix(ARMOR[id],-.3),ac:ARMOR[id],hand:ARMOR[id],pad:6,R:[4.8,.6,4,{rz:-.22,rx:-.85}],wR:GRT[id],L:[2.4,.38,3],deco:both(cape(T[id].c2,14,20),EMB[id])}),
 legionario:id=>human(id,{bw:13.5,bh:13,bd:9.6,leg:9,step:1.4,head:'e',c:T[id].c,lc:T[id].sk,ac:ARMOR[id],pad:7,L:[1.6,.52,9,{ry:-.15}],wL:()=>at({k:.86},()=>SHI[id]()),R:[3.6,.5,5,{rx:.5,rz:-.35}],wR:()=>at({k:.62},GRT[id]),deco:both(EMB[id],cape(T[id].c2,15,20))}),
 monje:id=>human(id,{robe:1,noleg:1,leg:0,bw:10,bh:13,bd:9,head:'m',c:T[id].c,sash:T[id].c2,R:[4.6,.68,4],wR:STF[id],L:[5.4,.82,5],deco:(w,s)=>b(-w*1.15,s*1.15,5,3.4,3.4,3.4,(EX[id].v||[0,T[id].eye])[1],GL)}),
 espia:id=>{const c=osc(id),h=(EX[id].g||[SI])[0];human(id,{bw:10,bh:10.5,bd:7.4,leg:7.6,step:3.4,lean:.2,turn:-.15,head:'s',hk:.92,hz:1.5,c,lc:INK,ac:c,R:[5.4,.75,2,{rx:-.9,rz:-.6}],wR:()=>dagger(h),L:[4.6,.6,6,{rx:.35,rz:.5}],wL:()=>dagger(h),deco:(w,s,d)=>{at({p:[0,s-1,-d*.5],rx:.35},()=>b(0,-7,0,12,15,1.6,mix(T[id].c2,-.2),{tx:.6,raw:1}));at({p:[2,s,-d*.5],rx:-1.1,ry:.3},()=>b(0,-6,0,3,13,1.4,T[id].c2,RW))}})},
 jinete:id=>jin(id,EX[id].j(),-2,0),caballero:id=>jin(id,EX[id].k(),-2,1),catapulta:id=>EX[id].m()};
const MONT=/jinete|caball|catap|nutri|rapt|grifo$|escorp|morter|trine|manta|crisol|lente|bala|caracol/;
const tropa=(id,base,kk)=>{const m=/^hidra(\\d)$/.exec(kk),k=m?'hidra':kk,e=EX[id]||{},rol=Object.keys(TRI.TRIBES[base].rep).find(r=>TRI.TRIBES[base].rep[r]===k)||k;let f,esc;
 if(BAR.includes(k)&&!(e.x||{})[k]){esc=k==='daga'?1.12:k==='coloso'?.92:.86;f=()=>SPEC[k](id)}
 else if(typeof (e.x||{})[k]==='function'){f=e.x[k];esc=/zancudo|saltarin/.test(k)?1:.92}
 else if((rol==='gigante'&&k!=='semilla')||k==='ent'){f=()=>SK_[id].G();esc=NUE.includes(base)?.88:.92}
 else if(k==='legionario'){f=()=>ROL.legionario(id);esc=1.12}
 else if(ROL[rol]&&!(e.x||{})[k]&&!(rol==='jinete'&&!e.j)&&!(rol==='caballero'&&!e.k)&&!(rol==='catapulta'&&!e.m)&&k!=='murcielago'&&k!=='arponero'){f=()=>ROL[rol](id);esc=/jinete|caballero|catapulta/.test(rol)?.92:1.12;if(k==='zancudo')esc=1}
 else{f=()=>como(base,id,()=>(SPEC[k]||SUP[k]||R0[k])(base));esc=NUE.includes(base)?(/zangano|salamandra|fenec|escarabajo|caracol|huesudo|zancudo/.test(k)?1:1.1):['bastion','calamar','tiburon','medusa','globo','rodante','ciervo','canto','saltarin'].includes(k)?1:SUP[k]||MONT.test(k)?.92:1.12}
 const g=e.gris&&f;return()=>{CAB=3+(m?+m[1]:0);at({ry:-Math.PI/4,k:esc},()=>{const a=GRISES;if(g)GRISES=1;f();GRISES=a})}};
/* ---------- ciudades por nivel ---------- casa y torre de la skin, puestas como en el mapa; casilla de 73,5 */
const ciudad=(id,n)=>{const quieto=f=>{const t=TT;TT=0;f();TT=t};const s=SK_[id],P_=s.pl||'#c9b48c',md=(f)=>{const t=TT;TT=0;const [r,h]=mide(f);TT=t;return{r,h}},ct=md(()=>s.torre()),cc=[0,1,2,3].map(i=>md(()=>s.casa(i)));let top=0;
 const casa=(x,z,i,w=9.4,y=0)=>{const k=Math.min(w*((EX[id]||{}).cw||1)/cc[i%4].r,24/cc[i%4].h);at({p:[x,y,z],k},()=>n<3?s.casa(i%4):quieto(()=>s.casa(i%4)))},torre=(x,z,h,w,y=0)=>{const k=Math.min(h*((EX[id]||{}).h||1)/ct.h,w*((EX[id]||{}).w||1)/ct.r);at({p:[x,y,z],k},()=>w<9?quieto(()=>s.torre()):s.torre());top=Math.max(top,y+ct.h*k)},piso=(r,h,y=0)=>{C(0,y,0,r*2,h,r*2,mix(P_,-.16));C(0,y+h-.3,0,r*2+1.4,1.6,r*2+1.4,P_)},arb=(x,z,k,i,y=0)=>at({p:[x,y,z],k},()=>quieto(()=>((EX[id]||{}).a||s.arb)(i)));
 return{f:()=>at({ry:-Math.PI/4},()=>{
 if(n===1){C(0,0,0,46,1.2,46,P_);casa(-10,-8,0,10);casa(12,-6,1,9.4);arb(2,14,.5,0,1)}
 else if(n===2){C(0,0,0,54,1.2,54,P_);casa(-14,-13,0,9.8);casa(14,-13,1,9.8);casa(-14,13,2,9.8);casa(14,13,3,9.8);casa(0,0,1,8)}
 else if(n===3){C(0,0,0,62,1.2,62,P_);torre(-3,-6,46,15);casa(-21,-17,0,9.4);casa(20,-19,1,9.4);casa(-21,14,2,9.4);casa(20,8,3,9.4);casa(1,21,0,9.4);arb(20,24,.5,1,1)}
 else if(n===4){piso(31,5);torre(-2,-8,56,17,5);casa(-22,-10,0,9,5);casa(22,-10,1,9,5);casa(-20,15,2,9.6,5);casa(20,12,3,9.6,5);casa(1,21,0,9,5)}
 else if(n===5){piso(33,7);torre(-3,-8,66,19,7);casa(-24,-18,0,8.6,7);casa(22,-20,1,8.6,7);casa(-24,3,2,8.6,7);casa(23,2,1,8.6,7);casa(-19,22,3,9.4,7);casa(1,22,0,9,7);casa(20,20,2,9.4,7)}
 else if(n===6){piso(34,8);piso(22,8,8);torre(0,-4,72,20,16);casa(-27,-16,0,7.4,8);casa(27,-18,1,7.4,8);casa(-27,4,2,7.4,8);casa(28,2,3,7.4,8);casa(-24,27,3,8,8);casa(-7,28,0,7.4,8);casa(9,28,1,7.4,8);casa(26,24,2,8,8)}
 else{const y=n>7?12:10;piso(35,y);piso(25,y,y);piso(17,8,y*2);torre(0,-2,n>7?92:82,n>7?25:22,y*2+8);casa(-20,-19,0,6.6,y*2);casa(20,-20,1,6.6,y*2);casa(-20,20,2,6.6,y*2);casa(21,19,3,6.6,y*2);[-28,-11,8].forEach((q,i)=>casa(q,30,i+1,6.8,y));[-24,-6,12].forEach((q,i)=>casa(30,q,i,6.8,y));torre(-29,-6,34,8,y);torre(27,28,34,8,y);if(n>7)[[-34,34],[34,34],[34,-34]].forEach(q=>{C(q[0],0,q[1],6,19,6,GOLD);b(q[0],21,q[1],4,4,4,'#fff2a8',GL)})}
 if(s.gris)0}),alto:()=>top}};
const POS=[[-22,-20,.66],[4,-23,.62],[24,-3,.66],[-22,6,.68],[8,12,.7],[-9,24,.7],[26,22,.6]],CLA=[[-26,-26,.62],[-27,-8,.56],[-8,-27,.56],[-27,10,.54],[10,-27,.54],[-25,27,.52],[27,-25,.52]];
const bosque=(id,v,T_)=>()=>at({ry:-Math.PI/4},()=>{const s={arb:(EX[id]||{}).a||SK_[id].arb},hs=[0,1,2].map(i=>mide(()=>s.arb(i))),h=Math.max(...hs.map(q=>q[1])),r=Math.max(...hs.map(q=>q[0])),K=Math.min(48/h,21/r)*.94;(T_?CLA:POS).forEach((p,i)=>at({p:[p[0]+(v&&!T_?(i%2?3:-2):0),0,p[1]+(v&&!T_?(i%2?-3:2):0)],k:p[2]*K,ry:i*.33-.3},()=>s.arb((i+v)%3)))});
const GR_=(id,f)=>()=>{const a=GRISES;if((EX[id]||{}).gris)GRISES=1;f();GRISES=a};
/* mundo propio de las premium: montañas, cultivos, fruta, animal y puerto */
const mundo=id=>{const q=PX[id],s=SK_[id],R=TERR[id].r,g=f=>()=>at({ry:-Math.PI/4},f);if(!q)return null;
 const campo=(r,n)=>{b(0,1.2,0,r*2,2.4,r*2,q.s);const e=r*1.7/(n-1);for(let i=0;i<n;i++)for(let j=0;j<n;j++)at({p:[-r*.85+i*e,2.2,-r*.85+j*e],k:n>4?.86:.8},()=>q.pl(i*2+j))};
 const [rr,rh]=mide(()=>s.roc(0)),rk=Math.min(30/rr,50/rh),c0=mide(()=>s.casa(0)),c1=mide(()=>s.casa(1));
 const mena=()=>[[-8,27],[12,24],[24,8]].forEach(([x,z],i)=>{b(x,4,z,10,8,9,mix(R,-.1),{tx:.7,tz:.7});b(x+1,8,z+3,5,5,5,'#ffcf45',GR);b(x-3,4,z+5,4,4,4,'#ffe58a',GR)});
 return{cultivo:g(()=>campo(19,4)),granja:g(()=>{campo(31,5);at({p:[21,2,-21],k:Math.min(11/c1[0],24/c1[1])},()=>s.casa(1));[[-32,32],[0,32.6],[32,32],[32.6,2]].forEach(p=>b(p[0],4.4,p[1],3,8.8,3,q.v));b(0,6,32.6,64,1.7,1.5,q.v,RW);b(32.6,6,17,1.5,1.7,30,q.v,RW)}),
  fruta:g(()=>[[-13,-9,.86],[12,-10,.74],[0,13,.86]].forEach(([x,z,k],i)=>at({p:[x,0,z],k,ry:i*.7},()=>q.fr()))),animal:g(()=>at({k:1.24,ry:.5},()=>q.an())),
  puerto:g(()=>{const p=q.pu,p2=mix(p,-.14);for(let i=0;i<9;i++)b(-29+i*7.2,6.3,9,6.6,2.6,17,i%2?p:p2);for(let i=0;i<4;i++)b(-12,6.3,-1-i*7,17,2.6,6.4,i%2?p:p2);[[-31,18],[-8,18],[14,18],[33,18],[33,0]].forEach(z=>b(z[0],4.5,z[1],4,13,4,mix(p,-.3)));at({p:[-11,7,-14],k:Math.min(14/c0[0],28/c0[1])},()=>s.casa(0));sq([28,7,4],[28,30,4],1.4,q.v);b(28,31,4,5,5,5,T[id].eye,GL);b(18,10.6,13,7,6,7,p2);b(4,10,6,6,5,6,mix(p,.12))}),
  monte:g(()=>at({k:rk},()=>s.roc(0))),metal:g(()=>{at({k:rk},()=>s.roc(0));mena()}),
  monteT:g(()=>{C(2,0,2,58,13,58,mix(R,.05),{tx:.9,tz:.9});C(2,12.6,2,51,.8,51,TERR[id].cap?mix(R,.22):R,RW);at({p:[-19,0,-19],k:rk*.62},()=>s.roc(0))}),metalT:g(()=>{C(2,0,2,58,13,58,mix(R,.05),{tx:.9,tz:.9});C(2,12.6,2,51,.8,51,mix(R,.22),RW);at({p:[-19,0,-19],k:rk*.62},()=>s.roc(0));at({p:[3,0,5]},mena)}),
  mina:g(()=>{at({p:[-3,0,-6],k:rk*.86},()=>s.roc(0));at({p:[0,0,25],k:1.05},()=>{b(0,10,-7,25,20,14,mix(R,-.12));b(0,8,.4,16,16,1,'#17121a',RW);m2(q=>b(q*9,9,1,4,18,4,q.v||PX[id].v));b(0,18.4,1,24,4.6,5,PX[id].v);b(0,5,9,11,7,9,'#6d7780',{tx:1.15});[[-2.4,7],[2.6,10],[0,8]].forEach((p,i)=>b(p[0],10,p[1],4.6,4,4.6,'#ffcf45',GR))})})}};
/* la tarjeta de la tienda: el suelo, la capital y tres tropas; lo demás se descubre jugando */
const muestra=(id,base)=>()=>{const s=SK_[id],cd=ciudad(id,5);at({ry:-Math.PI/4},()=>suelo({...s,pl:0,te:0}));at({p:[0,0,-27*1.414*.707]},()=>at({k:1.12},cd.f));LIBRE=F.length;const r=TRI.TRIBES[base].rep,q=k=>tropa(id,base,r[k]||k);[['arquero',-31,31],['guerrero',0,52],['defensor',33,33]].forEach(([k,x,z])=>at({p:[x,0,z],k:.86},q(k)))};
/* el escaparate de las premium: la capital de cerca con su montaña, sus árboles, su edificio, la fruta y los animales de su tierra, y tres tropas delante. Sin sombra en el aire: PISO separa el suelo de lo demás */
const escaparate=(id,base)=>{const s=SK_[id],e=EX[id]||{},q=PX[id],R=TERR[id].r,P_=s.pl||'#c9b48c',E=ESC_[id]||{},Q={r0:()=>s.roc(0),r1:()=>s.roc(1),to:()=>s.torre(),c0:()=>s.casa(0),c1:()=>s.casa(1),c2:()=>s.casa(2),c3:()=>s.casa(3),a0:()=>s.arb(0),a1:()=>s.arb(1),a2:()=>s.arb(2),ed:()=>s.edi(),fr:()=>q.fr(),an:()=>q.an()},D={},t0=TT;TT=0;for(const k in Q)D[k]=mide(Q[k]);TT=t0;
 const cabe=(k,x,z,r,h,o={})=>at({p:[x,o.y||0,z],k:Math.min(r/D[k][0],h/D[k][1]),ry:o.ry||0},Q[k]);return()=>{
 at({ry:-Math.PI/4},()=>{suelo({...s,pl:0,te:0});const g=s.gr2||mix(s.gr,-.12),g3=mix(s.gr,.14);[[-52,-8,9,6],[-14,54,11,5],[50,18,6,10],[18,-52,10,6],[52,48,7,6],[-50,50,6,7],[30,54,8,4]].forEach(([x,z,w,d],i)=>C(x,0,z,w,.5,d,i%2?g3:mix(g,-.06),RW))});PISO=F.length;
 at({ry:-Math.PI/4},()=>{
  cabe('r0',-41,-41,21,E.mo||58);cabe('r1',-52,-12,10,26,{ry:.8});cabe('r0',-12,-53,9,22,{ry:1.9});
  C(-6,0,-6,60,1.6,60,mix(P_,-.14));C(-6,1.5,-6,56,1,56,P_);C(18,0,26,11,1,18,mix(P_,-.06));[[-2,0],[-1,1],[0,2],[1,3]].forEach(([i],n)=>C(-29+n*15.4,2.4,22.4,2.6,3.4,2.6,mix(P_,-.26)));
  cabe('to',-8,-8,E.tr||28,E.th||86,{y:2.4});
  cabe('c0',-29,6,12,27,{y:2.4});cabe('c1',12,-28,12,27,{y:2.4});cabe('c2',15,13,11,24,{y:2.4});cabe('c3',-16,25,10.5,23,{y:1.6});
  const ar=(x,z,r,h,i)=>cabe('a'+i,x,z,r,h,{ry:i});ar(-48,31,13,44,0);ar(-37,45,8.5,27,1);ar(-54,13,7,21,2);ar(26,-50,8,26,1);
  cabe('ed',39,-41,17,40);{cabe('fr',-37,54,9,14,{ry:.4});cabe('fr',-20,56,6,10,{ry:1.4});cabe('an',56,-3,10.5,18,{ry:E.ra??1.1})}
  E.mas&&E.mas()});
 LIBRE=F.length;const r=TRI.TRIBES[base].rep,tq=k=>tropa(id,base,r[k]||k);[['arquero',-27,46,.72],['guerrero',2,58,.8],['defensor',31,45,.72]].forEach(([k,x,z,n])=>at({p:[x,0,z],k:n},tq(k)));s.fx&&at({ry:-Math.PI/4},()=>s.fx())}};
const ESC_={acorazados:{tr:35,mo:44},mamuts:{tr:36,mo:44},apocalipsis:{tr:36,mo:44},coraza:{tr:31,mo:46},obsidiana:{tr:32,mo:44},dragones:{tr:32,mo:48},dragoncristal:{mo:48}};
/* datos que viajan con el juego: tribu, nombre, suelo, montes y edificio */
const ficha=id=>{const s=SK_[id],n=s.noche||[1,1,1],tn=c=>'#'+rgb(c).map((v,i)=>Math.round(Math.min(255,v*n[i])).toString(16).padStart(2,'0')).join(''),a=rgb(s.gr),z=rgb(s.gr2||s.gr),dif=Math.hypot(a[0]-z[0],a[1]-z[1],a[2]-z[2]),{r,...m}=TERR[id];return{t:s.t,n:s.n,g:tn(s.gr),...(dif>40?{g2:tn(s.gr2)}:{}),r,m,e:EDIF[id]}};
module.exports={F_:()=>F,at,TRI,R0,gig:t=>TRI.TRIBES[t].rep.gigante==='semilla'?'ent':TRI.TRIBES[t].rep.gigante,mundo,PX,tiempo:t=>{TT=t},muestra,escaparate,ficha,saca,tropa,ciudad,bosque,GR_,SK_,EX,edi:id=>()=>at({ry:-Math.PI/4},()=>SK_[id].edi()),mide,cab:n=>{CAB=n}};`;
const m=new module.constructor();m.paths=module.paths;m.filename=__dirname+'/_todo.cjs';m._compile(pre+src+'\n{'+raster+piezas+post+'}',__dirname+'/_todo.cjs');const X=m.exports;module.exports=X;
if(require.main===module){let TT;{const w={};new Function('window',fs.readFileSync(R+'../../src/tropas.js','utf8'))(w);TT=w.TRI_TROPAS}
 const L=process.argv[2]?process.argv[2].split(','):Object.keys(X.SK_),SE=process.env.SOLO?process.env.SOLO.split(','):null;
 for(const id of L){const t0=Date.now(),s=X.SK_[id],dir=__dirname+'/tmp/'+id;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const meta=[];
  const w=(n,f,S,o)=>{if(SE&&!SE.some(q=>n.startsWith(q)))return;try{const r=X.saca(X.GR_(id,f),S,o);fs.writeFileSync(dir+'/'+n+'.raw',r.D);meta.push([n,r.W,r.H,r.ox,r.oy])}catch(e){console.log(id,n,e.message,(e.stack.split('\n')[1]||'').slice(0,90))}};
  for(const k of Object.keys(TT[s.t].m))w('u_'+k,X.tropa(id,s.t,k),10);
  for(let n=1;n<9;n++){const c=X.ciudad(id,n);w('c_'+n,c.f,6,{sombra:1,noche:s.noche});if(meta.length&&meta[meta.length-1][0]==='c_'+n)meta[meta.length-1].push(c.alto())}
  [['b_0',0,0],['b_1',1,0],['b_2',0,1],['b_3',1,1]].forEach(q=>w(q[0],X.bosque(id,q[1],q[2]),6,{sombra:1,noche:s.noche}));w('m_0',X.muestra(id,s.t),6,{noche:s.noche});w('e_0',X.edi(id),6,{sombra:1,noche:s.noche});
  const mu=X.mundo(id);if(mu){for(const k in mu)w('x_'+k,mu[k],6,{sombra:1,noche:s.noche});const NF=24,an={};
   const cap=(n,f,S,o)=>{if(SE&&!SE.some(q=>'an'.startsWith(q)))return;an[n]=[];for(let i=0;i<NF;i++){X.tiempo(i/NF);const r=X.saca(f,S,o);fs.writeFileSync(dir+'/a_'+n+'_'+i+'.raw',r.D);an[n].push([r.W,r.H,r.ox,r.oy])}X.tiempo(0)};
   for(let n=1;n<9;n++)cap('c'+n,X.ciudad(id,n).f,6,{sombra:1,noche:s.noche});const gk=X.gig(s.t);cap('g',X.tropa(id,s.t,gk),8);fs.writeFileSync(dir+'/anim.json',JSON.stringify({g:gk,an}))}
  fs.writeFileSync(dir+'/meta.json',JSON.stringify(meta));fs.writeFileSync(dir+'/ficha.json',JSON.stringify(X.ficha(id)));console.log(id,meta.length,Date.now()-t0+'ms')}}
