/* ================= ESQUELETO =================
   Va detrás del generador de tropas y en su mismo ámbito: estas funciones sustituyen a las originales (face, at, human, beast, rider…)
   para que las mismas piezas salgan repartidas en huesos. Ejes de una tropa: mira a +z, +y arriba, +x su mano derecha. */
const ID3=[1,0,0,0,0,1,0,0,0,0,1,0];
let GI=0,HU=[],hc=-1,REPO={},ARMA=null,NIV=9,ESC=1,MAQ=0,EXTRA={};
const colocar=o=>{const[x,y,z]=o.p||[0,0,0],k=o.k||1;let m=mul([1,0,0,x,0,1,0,y,0,0,1,z],girar(o.rx,o.ry,o.rz));return k===1?m:mul(m,[k,0,0,0,0,k,0,0,0,0,k,0])};
const girar=(rx=0,ry=0,rz=0)=>{const a=Math.cos(rx),b_=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);return[c*e+d*b_*f,-c*f+d*b_*e,d*a,0,a*f,a*e,-b_,0,-d*e+c*b_*f,d*f+c*b_*e,c*a,0]};
function hueso(n,o,fn){const s=M,c=hc;HU.push({n,par:c,rest:mul(M,colocar(o)),vec:o.vec||null,de:o.de?HU.findLastIndex(h=>h.n===o.de):-1});hc=HU.length-1;M=ID3;fn();M=s;hc=c}
/* hueso con la bisagra en p, dibujado en las coordenadas de quien lo llama */
const enganche=(n,p,fn)=>hueso(n,{p},()=>at({p:p.map(v=>-v)},fn));
function at(o,fn){if(NIV===0){if(o.ry===-Math.PI/4){NIV=0;ESC=o.k||1;if(o.k)NIV=9;fn();NIV=0;return}NIV=9;if(o.k&&!o.p){ESC=o.k;fn()}else{const s=M;M=mul(M,colocar(o));fn();M=s}NIV=0;return}
 if(MAQ&&hc===0&&o.p&&o.p[1]>=12&&o.rx<=-.4&&o.rx>=-.8){hueso('brazo',o,fn);return}
 const s=M,g=GI;if(o.p&&o.rx!==undefined&&o.ry===undefined&&o.rz===undefined&&Math.abs(o.rx/.785-Math.round(o.rx/.785))<1e-6)GI=1+Math.round(o.rx/.785);M=mul(M,colocar(o));fn();M=s;GI=g}
function face(pts,col,c,glow){if(col.length<5)col='#'+col[1]+col[1]+col[2]+col[2]+col[3]+col[3];const p=pts.map(tp),cc=tp(c);let n=cross(sub(p[1],p[0]),sub(p[2],p[0]));if(Math.hypot(...n)<1e-4&&p[3])n=cross(sub(p[2],p[0]),sub(p[3],p[0]));if(Math.hypot(...n)<1e-5)return;n=nrm(n);const mid=[0,1,2].map(i=>p.reduce((s,q)=>s+q[i],0)/p.length);if(dot(n,sub(mid,cc))<0)n=n.map(v=>-v);F.push({p,n,col,glow,h:hc,cc,gi:GI})}
function eyes(t,y=0,z=6.1,dx=3,col,s=1){const c=col||T[t].ec;hueso('ojos',{p:[0,y,z]},()=>m2(q=>b(q*dx,0,0,2*s,2.8*s,.6,c,rw)))}
function human(t,o){const Tt=T[t],L=o.leg*(o.noleg?0:1),{bw,bh,bd}=o,c=o.c||Tt.c,dk=mix(c,-.3),lc=o.lc||Tt.leg;
 if(!o.robe&&!o.noleg)m2(q=>{const st=q*(o.step||0),an=(o.wide?.36:.28)-.25,n=q<0?'legL':'legR';REPO[n]={rx:-Math.asin(Math.max(-.6,Math.min(.6,st/Math.max(3,L))))};hueso(n,{p:[q*bw*.25,L,0]},()=>{sq([0,0,0],[q*bw*an,1.6-L,0],bw*.15,lc,bw*.17);b(q*bw*an,1.3-L,.8,bw*.36,2.6,bd*.8,o.boot||mix(lc,-.35))})});
 hueso('torso',{p:[0,L,0],rx:o.lean,ry:o.turn},()=>{let sh=bh;
  if(o.robe){for(let i=0;i<3;i++){const k=1.35-i*.2;b(0,(i+.5)*(bh+5)/3,0,bw*k,(bh+5)/3,bd*k,i%2?mix(c,.18):c,{tx:.93,tz:.93})}sh=bh+5;b(0,sh*.5,bd*.62,bw*.32,sh*.8,1.2,o.sash||GOLD,{raw:1})}
  else{b(0,bh/2,0,bw,bh,bd,c,{tx:o.wide?1.12:.92});b(0,1.6,0,bw*1.04,2.4,bd*1.06,LE);b(0,1.6,bd*.54,3,2.6,1,GOLD,{raw:1})}
  if(o.deco)o.deco(bw,sh,bd);
  const hk=o.hk||1;hueso('head',{p:[0,sh-(o.sunk||0),o.hz||0],k:hk,rx:-(o.lean||0),ry:-(o.turn||0)*.8},()=>at({p:[0,6,0]},()=>H[t][o.head](t)));
  const sx=bw*.52;[['L',-1],['R',1]].forEach(([k,q])=>{const h=o[k];if(!h)return;const v=[q*h[0],sh*h[1]-sh+2.2,h[2]],ac=o.ac||dk,ar=2.4*(o.ak||1);hueso('arm'+k,{p:[q*sx,sh-2.2,0],vec:v},()=>sq([0,0,0],v,ar*.92,ac,ar*.8));
   hueso('hand'+k,{...(h[3]||{}),de:'arm'+k},()=>{b(0,0,0,ar*2,ar*2,ar*2,o.hand||Tt.sk);const w=o['w'+k];if(w)w()})});
  if(o.pad)m2(q=>{b(q*sx*1.12,sh-.6,0,o.pad,o.pad*.72,o.pad*1.05,o.pc||ARMOR[t],{tx:.75,tz:.75});if(o.spk)sq([q*sx*1.2,sh+1,0],[q*(sx*1.2+3),sh+7,0],1.5,o.spk,.1)})})}
cape=(c,w,h,rx=.2)=>(bw,sh,bd)=>hueso('capa',{p:[0,sh-1,-bd*.55],rx},()=>b(0,-h/2,-1,w,h,1.8,c,{tx:.66,raw:1}));
function beast(o){const{w,h,l,leg,c}=o,d=mix(c,-.22),y=leg+h/2,lw=o.lw||w*.32;
 [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s],i)=>{const x=q*(w/2-lw*.45),z=s*(l/2-lw*.6)+s*q*(o.run||0);enganche('l'+i,[x,leg+1,z],()=>{b(x,leg/2+.4,z,lw,leg+1,lw,d);b(x,1,z+.8,lw*1.15,2,lw*1.35,o.hoof||INK)})});
 enganche('lomo',[0,y,0],()=>{b(0,y,0,w,h,l,c,{tx:.9});if(o.belly)b(0,leg+h*.12,0,w*.9,h*.3,l*.94,o.belly);
  const n=o.neck||[0,0],hy=y+h*.25+n[0],hz=l/2+n[1];enganche('cuello',[0,y,l/2-3],()=>{if(n[0]>3)sq([0,y,l/2-3],[0,hy,hz],w*.26,c,w*.22);at({p:[0,hy,hz],k:o.hk||1},()=>{const[a,bb,e]=o.head;b(0,0,0,a,bb,e,c);if(o.sn)b(0,-bb*.2,e/2+o.sn[2]/2-.5,o.sn[0],o.sn[1],o.sn[2],o.snc||c);
   enganche('ojos',[0,bb*.16,0],()=>m2(q=>{b(q*a*.28,bb*.16,e/2+.1,1.7,2,.6,o.eye||INK,{raw:1,glow:o.eye?1:0});b(q*(a/2+.1),bb*.16,e*.22,.6,2,1.8,o.eye||INK,{raw:1,glow:o.eye?1:0})}));
   if(o.ear)m2(q=>b(q*a*.32,bb/2+o.ear[1]/2-.5,-e*.15,o.ear[0],o.ear[1],o.ear[2]||2,o.earc||d,{tx:.4}));if(o.face)o.face(a,bb,e)})});
  if(o.tail)enganche('cola',[0,y+1,-l/2],()=>o.tail(y,l));
  if(o.saddle){b(0,leg+h+.6,-1,w*1.08,2,l*.44,o.saddle);m2(q=>b(q*w*.53,y,-1,1.6,h*.9,l*.36,o.saddle))}
  if(o.barda){b(0,y+.6,0,w*1.12,h*.82,l*.9,o.barda,{tx:.9});b(0,leg+h*.16,0,w*1.16,2,l*.92,o.trim||GOLD);b(0,leg+h+.8,-1,w*.8,2,l*.4,LE)}});
 return leg+h+1}
function rider(t,y,z,heavy,wR,wL){hueso('jinete',{p:[0,y-1.5,z-1.5],k:RK},()=>human(t,{noleg:1,robe:0,leg:0,bw:heavy?13:10,bh:10,bd:8,head:heavy?'d':'g',c:heavy?ARMOR[t]:T[t].c,L:[2,.5,4,{}],R:[3,.6,5,{rx:.35}],wR,wL,pad:heavy?7:0,deco:heavy?cape(T[t].c,13,15,.5):EMB[t],lc:T[t].leg}))}
crew=(t,p,h='g',k)=>hueso('artillera',{p,k:k||CK},()=>human(t,{bw:10,bh:9,bd:8,leg:6,head:h,L:[2,.7,5],R:[2,.7,5],deco:EMB[t]}));
let nr=0;wheel=(x,y,z,r,c=WD)=>hueso('r'+(nr++%4),{p:[x,y,z]},()=>{for(let i=0;i<4;i++)at({rx:i*.785},()=>b(0,0,0,2.4,r*2,r*.8,i%2?mix(c,-.15):c,{raw:1}));b(x*.1,0,0,1.6,3,3,GOLD)});
ala=(q,p,l,w,c,c2,rz=.5,rx=0)=>hueso(q<0?'alaL':'alaR',{p,rz:q*rz,rx},()=>{b(q*l*.5,0,0,l,1.4,w,c,rw);b(q*l*.72,.2,-w*.2,l*.56,1.5,w*.7,c2,rw)});

/* ---------- armas a distancia: cuerda que se tensa y proyectil que sale ---------- */
const cuerda=(tips,nock,c=WH,r=.4)=>tips.forEach((q,i)=>{const v=sub(nock,q);hueso('goma'+i,{p:q,vec:v},()=>sq([0,0,0],v,r,c))});
const arma=(tipo,nock,tips,tira,suelta,bala,c,r)=>{cuerda(tips,nock,c,r);hueso('bola',{p:nock},bala);ARMA={tipo,nock,tips,tira,suelta}};
function bow(c,r=13,tip=SI,g){[-1,1].forEach(q=>{sq([0,0,4],[0,q*r*.6,3],1.5,c);sq([0,q*r*.6,3],[0,q*r,-2],1.4,c,.6)});arma('arco',[0,0,-5],[[0,-r,-2],[0,r,-2]],8,3,()=>{sq([0,0,0],[0,0,19],.6,WD);sq([0,0,18],[0,0,24],1.7,tip,.1,g)})}
Object.assign(RAN,{
 marea(){sq([0,0,-6],[0,0,16],1.4,WD);b(0,0,6,14,2.4,3,'#ff8a65');arma('fusil',[0,0,16],[],5,0,()=>{sq([0,0,0],[0,0,9],2.4,SI,.1);sq([0,-1,-2],[3,-7,2],1,SI,.1)})},
 abaco(){b(0,0,2,4,4,20,'#8a5a31');b(0,1,10,20,2.4,2.4,DS);b(0,4,0,3,3,8,BR);arma('ballesta',[0,1,0],[[-10,1,10],[10,1,10]],4,9,()=>sq([0,0,0],[0,0,20],1.2,SI,.1))},
 vispera(){b(0,0,2,3,4,18,'#35203f');b(0,1,9,18,2.4,2.4,T.vispera.c);arma('ballesta',[0,1,0],[[-9,1,9],[9,1,9]],4,8,()=>sq([0,0,0],[0,0,19],1.2,'#ff5a6e',.1,1))},
 panal(){b(0,0,2,5,5,18,'#c97a0a');b(0,0,10,18,2.4,2.4,'#3a2414');arma('ballesta',[0,0,0],[[-9,0,10],[9,0,10]],4,9,()=>sq([0,1,4],[0,1,21],1.6,'#3a2414',.1))},
 musgo(){sq([0,0,0],[0,9,0],1.6,'#7a5636');m2(q=>sq([0,9,0],[q*6,18,0],1.6,'#7a5636',1.2));arma('tirachinas',[0,12,-8],[[-6,18,0],[6,18,0]],8,10,()=>b(0,0,0,5,5,5,STN),'#5fa845',.6)},
 confite(){sq([0,-6,0],[0,4,0],1.6,WH);m2(q=>sq([0,4,0],[q*6,13,0],1.6,'#e8304f',1.3));arma('tirachinas',[0,8,-7],[[-6,13,0],[6,13,0]],8.5,9,()=>b(0,0,0,5.4,5.4,5.4,'#b06be0'),'#ff8fbe',.6)},
 brasa(){sq([0,0,-4],[0,0,12],2.4,'#2c2427',3);arma('fusil',[0,0,15],[],5,0,()=>{b(0,0,0,6,6,6,LAVA,{glow:1});b(0,0,4,4,4,4,'#ffb52e',{glow:1})})},
 farandula(){arma('cuchillos',[0,0,4],[],3,0,()=>{loop(3,(a,i)=>{const z=i*3;sq([-3+i*3,-4,z],[-3+i*3,5,z],1,WD);sq([-3+i*3,5,z],[-3+i*3,14,z],1.8,SI,.1);b(-3+i*3,-5,z,2,3,2,['#d1344b','#f5c531','#2b4c8c'][i])})})}});

/* ---------- Confite, hecha a mano en la primera prueba ---------- */
SPEC.caracol=()=>{hueso('pie',{},()=>{b(0,3,0,12,6,32,'#fff0d8');b(0,6,14,10,10,9,'#fff0d8');hueso('ojos',{p:[0,8,18.6]},()=>m2(q=>b(q*2.6,0,0,1.8,2.2,.6,CHO,rw)));m2(q=>hueso(q<0?'cuL':'cuR',{p:[q*3,10,16]},()=>{sq([0,0,0],[q*1.6,9,3],1,'#fff0d8');b(q*1.6,10,3.4,3.4,3.4,3.4,'#e8304f')}))});
 hueso('concha',{p:[0,17,-4]},()=>{for(let i=0;i<4;i++)at({rx:i*.785},()=>b(0,0,0,11,24,10,i%2?'#ff8fbe':'#fff3f8',rw));m2(q=>{for(let i=0;i<3;i++)b(q*(6+i*.6),0,0,1,17-i*6,17-i*6,['#7fe0c4','#ffd34d','#e8304f'][i],rw)})});
 rider('confite',28,-3,0,()=>{haft(-10,14,WH);loop(6,a=>b(Math.cos(a)*4,20+Math.sin(a)*4,0,5,5,2.4,'#b06be0'));b(0,20,.6,5,5,2.4,'#ffd34d')})};
SUP.tarta=()=>{m2(q=>hueso(q<0?'legL':'legR',{p:[q*10,10,2]},()=>{b(0,-5,0,13,10,16,'#8a4d2a');b(0,-8.4,3,14,3.2,18,CHO)}));
 const piso=(w,h,d,c)=>{b(0,h/2,0,w,h,d,c);b(0,h,0,w+2,3,d+2,WH);for(let k=0;k<5;k++)b(-w*.4+k*w*.2,h-3-(k%2)*2,d/2+.8,4,5+(k%2)*3,1.4,WH);for(let k=0;k<4;k++)b(w/2+.8,h-3-(k%2)*2,-d*.36+k*d*.24,1.4,5+(k%2)*3,4,WH)};
 hueso('torso',{p:[0,9.5,0]},()=>{piso(46,15,40,'#c9834a');b(0,15.1,20.8,14,3,1,CHO);[-4,0,4].forEach(x=>b(x,15.7,21.4,2,2.4,.5,WH,rw));
  [['L',-1],['R',1]].forEach(([k,q])=>{const v=[q*7,-7,7];hueso('arm'+k,{p:[q*24,14.5,0],vec:v},()=>sq([0,0,0],v,4,'#c9834a',3.6));hueso('hand'+k,{de:'arm'+k},()=>{b(q,-3,2,9,9,9,WH);if(q>0){for(let i=0;i<7;i++)b(1,4+i*4-7,5,3.2,4,3.2,i%2?WH:'#e8304f');sq([1,24,5],[7,29,5],1.8,'#e8304f')}})});
  hueso('p1',{p:[0,15,0]},()=>{piso(36,14,31,'#ff8fbe');hueso('ojos',{p:[0,5.5,16.4]},()=>m2(q=>b(q*6,0,0,4,5,1,CHO)));m2(q=>b(q*11,2.5,16.4,4,2.4,.8,'#ff5f7c',rw));
   hueso('p2',{p:[0,14.5,0]},()=>{piso(26,13,22,'#7fe0c4');hueso('head',{p:[0,13,0]},()=>{b(0,4,0,10,7,10,'#e8304f');b(-2,6,3,3,2,3,'#ff93a6',g1);sq([0,7,0],[4,16,0],.9,'#5a8f3a')});[[-10,-7],[10,-7],[-10,7],[10,7]].forEach(q=>{b(q[0]*.95,17,q[1],2.4,8,2.4,'#ffd34d');sq([q[0]*.95,21,q[1]],[q[0]*.95,26,q[1]],1.4,'#ff8a2b',.1,1)})})})})};
MACH.confite=()=>{b(0,8,0,17,5,26,'#8a4d2a');b(0,11,0,18,1.6,27,WH);hueso('brazo',{p:[0,14,2],rx:-.6},()=>{sq([0,-3,0],[0,26,0],2,'#e8304f');b(0,28,0,12,3,11,'#d9a066');b(0,34,0,10,9,10,'#ff5f7c');b(-2,38,3,3,2,3,'#ffd0d8',g1)});[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s],i)=>hueso('r'+i,{p:[q*10.4,6.4,s*9]},()=>{for(let j=0;j<4;j++)at({rx:j*.785},()=>b(0,0,0,2.6,12.8,5.2,j%2?'#ff8fbe':WH,rw))}));crew('confite',[15,0,-7],'m')};

/* ---------- reparto de las piezas sueltas ---------- f(x, y, z, color) dice a qué hueso va cada pieza; lo demás es el cuerpo.
   Los nombres l4, leg, arm y ala se reparten solos entre izquierda y derecha. piv es la bisagra (lado derecho). */
const A_=Math.abs,cuad=(x0,y0)=>(x,y)=>A_(x)>x0&&y<y0?'l4':0;
const REG={
 morsa:{f:(x,y,z)=>z<-20?'cola':x>14&&y>=12||A_(x)>10&&y<16&&z>0?'arm':y>=34&&A_(x)<10||A_(x)<6&&z>13&&y>20?'head':0,piv:{arm:[12,18,6],head:[0,33,5],cola:[0,8,-21]},c:[0,4,0]},
 mamut:{f:(x,y,z)=>A_(x)<2&&z>24&&y<27?'trompa':z>=14&&y>5?'cuello':A_(x)<13&&A_(x)>5&&y<15?'l4':0,piv:{l4:[9,19,11],cuello:[0,33,12],trompa:[0,31,26]},c:[0,27,-2],zc:-2,sube:1,hijo:{trompa:'cuello'}},
 conde:{f:(x,y,z)=>z<-4.5&&A_(x)>5?'ala':y<17&&A_(x)<13?'leg':A_(x)>12.5?'arm':y>=43.5||y>41&&z>8?'head':0,piv:{ala:[8,38,-7],leg:[7,19,0],arm:[13,38,0],head:[0,44,2]},c:[0,19,0]},
 centurion:{f:(x,y,z)=>z<-15?(y>40?0:'cola'):z>=11&&y>24?'cuello':A_(x)>6&&y<19&&y<15?'l4':0,piv:{l4:[8,18,12],cuello:[0,32,13],cola:[0,27,-15]},c:[0,23,0]},
 automata:{f:(x,y,z)=>y<16&&A_(x)<13.5?'leg':A_(x)>=17?'arm':y>=45&&A_(x)<8&&z>-5?'head':0,piv:{leg:[8,17,0],arm:[19,41,0],head:[0,45,2]},c:[0,17,0],boca:[22,27,26]},
 tormenta:{f:(x,y,z)=>A_(x)>23?'ala2':A_(x)>9&&y>=24?'ala':z>=9&&y>=34?'cuello':z<-15&&y>20?'cola':y<19&&A_(x)<8?'leg':0,piv:{ala:[7,32,0],ala2:[22.5,40.6,-3],cuello:[0,35,8],cola:[0,29,-13],leg:[4,21,2]},c:[0,28,0],hijo:{ala2:'ala'}},
 monolito:{f:(x,y,z)=>y<18&&A_(x)<17?'leg':A_(x)>=18?'arm':y>=52&&x>-6.5?'head':0,piv:{leg:[9,17,0],arm:[22,42,0],head:[0,52,5]},c:[0,17,0]},
 hidra:{f:(x,y,z)=>A_(x)>8&&y<8.5&&z>-16?'l4':z<-20?'cola':x<-9&&y>20?'cab1':x>9&&y>18?'cab2':A_(x)<8&&y>26&&z>0?'cuello':0,piv:{l4:[10,11,8],cola:[0,14,-16],cab1:[-7,19,6],cab2:[7,19,6],cuello:[0,20,6]},c:[0,15,-4],zc:-4},
 grifoReal:{f:(x,y,z)=>A_(x)>9.5&&y>31?'ala':z>8&&y>33||y>50?'cuello':z<-14?'cola':A_(x)>5&&y<14?'l4':0,piv:{ala:[7,31,-3],cuello:[0,28,11],cola:[0,24,-13],l4:[7,18,8]},c:[0,23,0],boca:[0,46,34]},
 cangrejo:{f:(x,y,z)=>A_(x)>=12&&z>10.5?'arm':A_(x)>=18?(z>-2.5?'l4':z>-11?'m2':'l4'):y>23&&z>3&&A_(x)<9?'head':0,piv:{arm:[13,20,9],l4:[15,17,2],m2:[15,17,-7],head:[0,22,8]},c:[0,12,0],zc:-7},
 semilla:{f:(x,y)=>y>=35?'hoja':0,piv:{hoja:[0,34,0]},c:[0,1,0]},
 brote:{f:(x,y)=>y<14&&A_(x)<11?'leg':A_(x)>=11?'arm':y>=33?'head':0,piv:{leg:[6,13,0],arm:[12,29,0],head:[0,33,2]},c:[0,12,0]},
 ent:{f:(x,y)=>A_(x)>=18?'arm':y<22?'leg':y>=49&&(A_(x)<15.5||y>60)?'head':0,piv:{arm:[15,44,0],leg:[9,20,0],head:[0,49,3]},c:[0,20,0]},
 reina:{c:[0,22,0]},zangano:{c:[0,14,0],sube:1},
 volcan:{f:(x,y,z)=>A_(x)>=15&&y<14.5&&A_(z)>6?'l4':z>=17.5?'cuello':z<-20?'cola':0,piv:{l4:[16,13,13],cuello:[0,17,18],cola:[0,13,-19]},c:[0,15,0],boca:[0,50,0]},
 gusano:{f:(x,y,z)=>y<3.4&&A_(x)<30&&!(z<-14&&y>3)?'suelo':z<-13?'cola':y>40?'p2':y>23?'p1':0,piv:{suelo:[0,0,0],cola:[0,2,-24],p1:[0,23,4],p2:[0,41,7]},c:[0,2,8],hijo:{p2:'p1'}},
 alebrije:{f:(x,y,z)=>A_(x)>14&&y>20?'ala':z>=13&&y>=30?'cuello':z<-16&&y>20?'cola':A_(x)>7&&y<18?'l4':0,piv:{ala:[8,33,-3],cuello:[0,29,14],cola:[0,27,-15],l4:[8,20,11]},c:[0,25,0]},
 cristal:{f:(x,y)=>y<23&&A_(x)<14?'leg':A_(x)>=17?'arm':y>=50?'head':0,piv:{leg:[9,22,0],arm:[20,46,0],head:[0,50,3]},c:[0,22,0],boca:[24,16,30]},
 marioneta:{f:(x,y,z,c)=>y>79||c===WH&&y>56&&z<7?'hilos':y<23&&A_(x)<15?'leg':A_(x)>=17&&y<55?'arm':y>=49?'head':0,piv:{hilos:[0,83,0],leg:[7,24,0],arm:[16,43,0],head:[0,48,3]},c:[0,23,0]},
 rodante:{f:()=>'rueda',piv:{rueda:[0,15,0]},c:[0,15,0]},
 grifo:{f:x=>A_(x)>6?'ala':0,piv:{ala:[5.5,21,-1]}},
 canto:{f:(x,y)=>y<6&&A_(x)<11?'leg':A_(x)>=13?'arm':0,piv:{leg:[5.4,6,0],arm:[12,18,3]},c:[0,5,0]},
 saltarin:{f:(x,y)=>A_(x)>6&&y<19?'l4':0,piv:{l4:[7,15,9]},c:[0,12,0],zc:3,sube:1},
 globo:{f:(x,y,z)=>y<5?'leg':A_(x)>=13.5&&y<11.5&&z>2?'arm':0,piv:{leg:[8,8,5],arm:[12,12,3]},c:[0,6,0]},
 trineo:{c:[0,5,0],sube:1},
 bastion:{f:(x,y,z)=>z>=11&&y>26&&A_(x)<6?'brazo':0,piv:{brazo:[0,29,4]},c:[0,4,0],sube:1,boca:[0,31,34]},
 manta:{f:(x,y,z)=>A_(x)>8?'ala':z<-18?'cola':0,piv:{ala:[8,9,1],cola:[0,8,-11]},c:[0,8,0]},
 salamandra:{f:(x,y,z)=>A_(x)>=7.5&&y<8?'l4':z>=12?'cuello':z<-13?'cola':0,piv:{l4:[6,6,9],cuello:[0,8,12],cola:[0,7,-12]},c:[0,7,0],sube:1},
 escarabajo:{f:(x,y,z)=>A_(x)>=13?(z>5||z<-5?'l4':'m2'):z>=9&&y>8?'cuello':0,piv:{l4:[11,7,9],m2:[11,7,-2],cuello:[0,12,9]},c:[0,10,0]},
 zancudo:{f:x=>A_(x)>3?'leg':0,piv:{leg:[6,24,0]}},
 murcielago:{f:()=>'ala',piv:{ala:[4,23,-5]}},
 catrina:{},lente:{f:(x,y)=>y>=18?'brazo':0,piv:{brazo:[0,18,0]},c:[0,1,0],cn:'marco',boca:[0,28,24]},
 caracol:{},tarta:{boca:0},
 /* monturas a medida, por tribu */
 'jinete:musgo':{f:(x,y,z)=>y>6.5&&z<7?'concha':0,piv:{concha:[0,8,-4]},c:[0,0,0],cn:'pie',libre:1},
 'raptor:colmillo':{f:(x,y,z)=>A_(x)>=3.5&&y<15&&z<8?'leg':z>=9&&y>=20?'cuello':z<-9?'cola':0,piv:{leg:[4.4,14,-2],cuello:[0,18,8],cola:[0,16,-8]},c:[0,16,0],cn:'lomo'},
 'jinete:abaco':{f:(x,y,z)=>A_(x)>=3.5&&y<14?'leg':y>=25&&z>5?'cuello':0,piv:{leg:[4,16,-1],cuello:[0,21,6]},c:[0,16,0],cn:'lomo'},
 'jinete:selvana':{f:(x,y,z)=>A_(x)>2.5&&y<6?'l4':z>=6.5&&y>=13?'cuello':0,piv:{l4:[4,6,7],cuello:[0,14,9]},c:[0,8,0],zc:3},
 'caballero:marea':{f:(x,y,z)=>y>=30?'cuello':A_(x)>6.5?'ala':z>-5&&y<12?'cola':0,piv:{cuello:[0,27,0],ala:[5.5,20,-3],cola:[0,8,-4]},c:[0,10,0],cn:'lomo'},
 'catapulta:musgo':{f:(x,y,z)=>z<-5&&y>16?'carga':0,piv:{carga:[0,21,-10]},c:[0,6,0]},
 'catapulta:selvana':{f:(x,y)=>y>=25?'brazo':0,piv:{brazo:[0,20,-9]},c:[0,3,0],boca:[0,34,8]},
 'escorpion:abaco':{f:(x,y,z,c)=>y>35.5&&z>6&&A_(x)<1&&c===SI?'carga':z>=13&&A_(x)>4?'arm':A_(x)>=8&&y<20?(A_(z)>3?'l4':'m2'):y>=17?'brazo':0,piv:{carga:[0,36,4],arm:[5,12,11],l4:[6,12,7],m2:[6,12,0],brazo:[0,15,-9]},c:[0,12,0],hijo:{carga:'brazo'}},
};
/* en las máquinas de palanca, lo que va en la cuchara; en las demás, de dónde sale el tiro */
const CARGA={colmillo:c=>c[1]>28.5,aurea:c=>c[1]>29.5,cefira:c=>c[1]>21,panal:c=>c[1]>24,duna:c=>c[1]>29,confite:c=>c[1]>29.5,farandula:c=>c[2]>14.5},BOCA={marea:[0,31,18],calaca:[0,28,16],cienaga:[0,34,12]};
const inv=m=>{const[a,b_,c,x,d,e,f,y,g,h,i,z]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=1/(a*A+b_*B+c*C),r=[A*D,(c*h-b_*i)*D,(b_*f-c*e)*D,0,B*D,(a*i-c*g)*D,(c*d-a*f)*D,0,C*D,(b_*g-a*h)*D,(a*e-b_*d)*D,0];r[3]=-(r[0]*x+r[1]*y+r[2]*z);r[7]=-(r[4]*x+r[5]*y+r[6]*z);r[11]=-(r[8]*x+r[9]*y+r[10]*z);return r};
const ap=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
const gr=(m,p)=>nrm([m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[4]*p[0]+m[5]*p[1]+m[6]*p[2],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]]);
/* skins.js engancha aquí el dibujo de sus tropas: DIBUJA(skin, tropa) */
let DIBUJA=()=>null;const REGS={},PALB=['colmillo','aurea','cefira','panal','duna','confite'];
const ESMAQ=['catapulta','escorpion','mortero','bala','lente'];
function construye(t,k){F=[];M=ID3;HU=[];hc=-1;REPO={};ARMA=null;ESC=1;nr=0;ST_=P=STYLES.tallado;CAB=3;const u=window.TRI.UNITS[k],barco=!!u.boat;MAQ=ESMAQ.includes(k)?1:0;
 hueso('todo',{},()=>{NIV=0;const D_=DIBUJA(t,k);if(D_)D_();else if(k==='coloso')at({ry:-Math.PI/4,k:.92},()=>SPEC.coloso(t));else if(BAR.includes(k)&&k!=='daga')at({ry:-Math.PI/4,k:.86},()=>SPEC[k](t));else build('tallado',t,k)();NIV=9});MAQ=0;
 const base=window.T3.skins&&T3.skins[t]||t,R=REGS[k+':'+t]||REG[k+':'+base]||REG[k]||{},WR=[];HU.forEach((h,i)=>{if(h.de>=0){const a=HU[h.de],w=WR[h.de];WR[i]=mul(mul(w,[1,0,0,a.vec[0],0,1,0,a.vec[1],0,0,1,a.vec[2]]),h.rest)}else WR[i]=h.par<0?h.rest:mul(WR[h.par],h.rest)});
 const busca=n=>HU.findIndex(h=>h.n===n),anida=HU.some(h=>/jinete|artillera|torso/.test(h.n)),suelta=F.filter(f=>f.h===0),maq=ESMAQ.includes(k),tope=HU.map((h,i)=>i).filter(i=>HU[i].par===0);
 /* lado: nombre definitivo y bisagra */
 const zc=R.zc||0,lado=(n,c)=>{const q=c[0]<0?-1:1,p=(R.piv||{})[n]||[0,0,0],m=[q*Math.abs(p[0]),p[1],p[2]];if(n==='l4'){const d=c[2]>zc;return['l'+((d?0:2)+(q<0?0:1)),[m[0],m[1],d?p[2]:2*zc-p[2]]]}if(n==='r4')return['r'+((c[2]>0?0:2)+(q<0?0:1)),[m[0],p[1],(c[2]>0?1:-1)*p[2]]];if(n==='hel'&&p[0])return[n+(q<0?'L':'R'),m];if(n==='cu')return[n+(q<0?'L':'R'),m];if(n==='m2')return['m'+(q<0?0:1),m];if(['leg','arm','ala','ala2'].includes(n))return[n+(q<0?'L':'R'),m];return[n,p]};
 if(suelta.length){const clas=new Map(),cen0={};if(base!==t&&!R.sinr)for(const f of suelta)if(f.gi){const q=f.cc.map(v=>v.toFixed(1)).join();(cen0[q]=cen0[q]||new Set()).add(f.gi)}const rue=Object.entries(cen0).filter(([q,L])=>L.size>=3).map(([q])=>q.split(',').map(Number)).filter(c=>c[1]<14),enr=f=>rue.findIndex(c=>Math.abs(c[1]-f.cc[1])<1&&Math.abs(c[2]-f.cc[2])<1&&Math.abs(c[0]-f.cc[0])<4.5&&Math.max(...f.p.map(p=>Math.hypot(p[1]-c[1],p[2]-c[2])))<12);for(const f of suelta){const iw=rue.length?enr(f):-1;if(iw>=0){clas.set(f,['r'+iw,rue[iw]]);continue}const n=R.f&&R.f(f.cc[0],f.cc[1],f.cc[2],f.col);clas.set(f,n?lado(n,f.cc):null)}
  let cu=busca('lomo');const hayR=[...clas.values()].some(v=>!v),cn=R.cn||(maq?'marco':anida||[...clas.values()].some(v=>v&&/^l\d/.test(v[0]))?'lomo':'torso');
  if(cu<0&&hayR){const c=R.c||(maq?[0,6,0]:barco?[0,3,0]:[0,0,0]);HU.push({n:cn,par:0,rest:[1,0,0,c[0],0,1,0,c[1],0,0,1,c[2]],vec:null,de:-1});cu=HU.length-1;WR[cu]=HU[cu].rest}
  if(cu<0)cu=busca('torso');const pad=cu<0?0:cu;
  const crea=(n,p)=>{const h=(R.hijo||{})[n.replace(/[LR]$/,'')],pa=/^(leg|l\d|m\d|r\d|suelo|rueda)/.test(n)?0:h?Math.max(pad,busca(h+(/[LR]$/.test(n)?n.slice(-1):''))):pad;const w=[1,0,0,p[0],0,1,0,p[1],0,0,1,p[2]];HU.push({n,par:pa,rest:mul(inv(WR[pa]),w),vec:null,de:-1});WR[HU.length-1]=w;return HU.length-1};
  const nuevos={};const orden=[...new Set([...clas.values()].filter(Boolean).map(v=>v[0]))].sort((a,b)=>(R.hijo&&R.hijo[a.replace(/[LR]$/,'')]?1:0)-(R.hijo&&R.hijo[b.replace(/[LR]$/,'')]?1:0));for(const n of orden){const v=[...clas.values()].find(v=>v&&v[0]===n);nuevos[n]=crea(n,v[1])}
  for(const f of suelta){const v=clas.get(f),i=v?nuevos[v[0]]:pad,I=inv(WR[i]);f.h=i;f.I=I;f.p=f.p.map(p=>ap(I,p));f.n=gr(I,f.n);f.cc=ap(I,f.cc)}
  /* los huesos de arriba que van subidos al cuerpo lo acompañan */
  if(cu>=0&&!R.libre)for(const i of tope){const n=HU[i].n;if(i===cu||/^(l\d|r\d|suelo)/.test(n)||n==='artillera'&&!R.sube&&!barco)continue;if(/^leg/.test(n)&&!R.sube&&!maq)continue;if(maq&&/^(leg|torso|brazo)/.test(n)&&n!=='brazo')continue;HU[i].par=cu;HU[i].rest=mul(inv(WR[cu]),WR[i])}}
 /* la munición sale del brazo */
 const br=busca('brazo'),cg=t===base&&CARGA[t];if(maq&&br>=0&&cg&&busca('carga')<0){const L=F.filter(f=>f.h===br&&cg(f.cc));if(L.length){const c=[0,1,2].map(i=>L.reduce((s,f)=>s+f.cc[i],0)/L.length);HU.push({n:'carga',par:br,rest:[1,0,0,c[0],0,1,0,c[1],0,0,1,c[2]],vec:null,de:-1});const i=HU.length-1;L.forEach(f=>{f.h=i;f.p=f.p.map(p=>sub(p,c))});tope.length;WR[i]=mul(WR[br],HU[i].rest);HU.forEach((h,j)=>{if(h.par===br&&j!==i){const w=WR[j];if(cg([h.rest[3],h.rest[7],h.rest[11]])){h.par=i;h.rest=mul(inv(WR[i]),w)}}})}}
 /* padres antes que hijos */
 const ord=[],pon=i=>{if(i<0||ord.includes(i))return;pon(HU[i].par);pon(HU[i].de);ord.push(i)};HU.forEach((h,i)=>pon(i));const nuevo=[];ord.forEach((v,i)=>{nuevo[v]=i});
 const Hs=ord.map(i=>({...HU[i],par:HU[i].par<0?-1:nuevo[HU[i].par],de:HU[i].de<0?-1:nuevo[HU[i].de]})),V=[],cen=Hs.map(()=>[0,0,0,0]);let y1=0,fr=0,an=0;
 for(const f of F){const h=nuevo[f.h],q=rgb(f.col).map(v=>v/255),w=WR[f.h];for(let i=1;i<f.p.length-1;i++)for(const p of[f.p[0],f.p[i],f.p[i+1]]){V.push(...p,...f.n,...q,f.glow?1:0,h);const c=cen[h];c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];c[3]++}const g=ap(w,f.p[0]),n=HU[f.h].n;if(!/hilos|suelo/.test(n))y1=Math.max(y1,g[1]);if(!/^(arm|hand|ala|goma|bola)/.test(n)){fr=Math.max(fr,g[2]);an=Math.max(an,Math.abs(g[0]))}}
 const ix={};Hs.forEach((h,i)=>{if(!(h.n in ix))ix[h.n]=i});
 const fijo={F:F.map(f=>({h:nuevo[f.h],I:f.I}))},NC=24;let cu=null,vale=null;const cuadro=T3.viva&&T3.viva(k,t)?j=>{if(vale===false)return cuadro.m;const i=Math.floor((j%1)*NC);if(!i)return cuadro.m;cu=cu||{};if(cu[i])return cu[i];const g=dibujo(t,k,i/NC);if(g.length!==fijo.F.length){vale=false;return cuadro.m}const W=[];g.forEach((f,n)=>{const q=fijo.F[n],c=rgb(f.col).map(v=>v/255),p=q.I?f.p.map(p=>ap(q.I,p)):f.p,nn=q.I?gr(q.I,f.n):f.n;for(let a=1;a<p.length-1;a++)for(const r of[p[0],p[a],p[a+1]])W.push(...r,...nn,...c,f.glow?1:0,q.h)});if(W.length!==V.length){vale=false;return cuadro.m}return cu[i]={id:k+':'+t+':'+i,v:new Float32Array(W),nv:V.length/11}}:null;
 const mod={cuadro,id:k+':'+t,t,base,flota:R.flota,pal:window.T3.palanca[t]&&maq&&k!=='bala'||t===base&&PALB.includes(t),k:ESC,u:k,v:new Float32Array(V),nv:V.length/11,H:Hs,rep:REPO,ix,arma:ARMA,boca:R.boca||BOCA[t]&&maq&&BOCA[t]||null,alto:y1*ESC,frente:fr*ESC,ancho:an*ESC,maq,barco,cen:cen.map(c=>c[3]?[c[0]/c[3],c[1]/c[3],c[2]/c[3]]:null)};if(cuadro)cuadro.m={id:mod.id,v:mod.v,nv:mod.nv};return mod}
/* las mismas piezas en otro instante de su movimiento */
function dibujo(t,k,tt){const g=[F,M,HU,hc,REPO,ARMA,ESC,nr,NIV,MAQ,TT];F=[];M=ID3;HU=[];hc=-1;REPO={};ARMA=null;ESC=1;nr=0;ST_=P=STYLES.tallado;CAB=3;MAQ=ESMAQ.includes(k)?1:0;TT=tt;hueso('todo',{},()=>{NIV=0;const D_=DIBUJA(t,k);D_();NIV=9});const r=F;[F,M,HU,hc,REPO,ARMA,ESC,nr,NIV,MAQ,TT]=g;return r}
/* piezas sueltas: cubo de las partículas, rival de prácticas y proyectiles */
function suelto(id,fn,k=1){F=[];M=ID3;HU=[];hc=-1;REPO={};ARMA=null;NIV=9;ST_=P=STYLES.tallado;hueso('todo',{},fn);const V=[];for(const f of F){const q=rgb(f.col).map(v=>v/255);for(let i=1;i<f.p.length-1;i++)for(const p of[f.p[0],f.p[i],f.p[i+1]])V.push(...p,...f.n,...q,f.glow?1:0,f.h)}const cen=HU.map(()=>[0,0,0]);return{id,k,v:new Float32Array(V),nv:V.length/11,H:HU,rep:REPO,ix:Object.fromEntries(HU.map((h,i)=>[h.n,i])),arma:ARMA,alto:30,frente:10,ancho:12,cen}}
const PROY={marea:['#d3dce5','#ff8a65'],colmillo:['#d9632b','#f3e8cc'],vispera:['#ff5a6e','#35203f'],aurea:['#98a59d','#ffc83d'],abaco:['#d3dce5','#c79245'],cefira:['#ffe27a','#ffffff'],musgo:['#98a59d','#6fae45'],cienaga:['#c8e25c','#6fbf2a'],escarcha:['#a9e4ff','#e2f7ff'],abisal:['#fff27a','#ff7f9c'],selvana:['#ff9ac4','#4fbf7d'],panal:['#f7ae12','#3a2414'],brasa:['#ff6a1f','#ffb52e'],duna:['#8a4a2a','#ff6b3d'],calaca:['#ffa21a','#d81e78'],prisma:['#8ff0dc','#ff9bd2'],confite:['#ff5f7c','#ffd0d8'],farandula:['#f5c531','#d1344b']};
const LUCE=['vispera','cefira','cienaga','abisal','brasa','prisma','escarcha'];
const SUELTOS={cubo:()=>b(0,0,0,1,1,1,WH,rw),cubol:()=>b(0,0,0,1,1,1,WH,{raw:1,glow:1}),
 rival:()=>{const c='#3fae7d',c2='#8fe0b8';T.rival={...T.confite,c,sk:mix(c,.2),leg:c};H.rival={o:()=>{b(0,0,0,13,11,11,c);b(0,-2.4,6.4,6,4.4,3,c2);b(0,-1,8.2,2.2,1.6,.8,'#14573a');eyes('rival',1.8,5.8,3);m2(q=>b(q*5,6.6,0,4.6,4.6,3.6,c));b(-3,4.6,4.6,2.4,1.6,1.6,'#d9f5e6',g1)}};human('rival',{bw:17,bh:14,bd:13,leg:5.4,wide:1,ak:1.9,head:'o',hk:1.1,c,lc:c,boot:mix(c,.2),ac:c,hand:mix(c,.2),L:[1,.42,9],R:[1,.42,9],wL:()=>{b(3,1,3,17,17,3,'#8a4d2a');[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>b(3+q[0]*4,1+q[1]*4,5,6.4,6.4,1.6,'#a9652f'))},deco:(w,s,d)=>{b(0,s*.45,d*.54,w*.6,s*.62,1.4,c2)}})}};
const MOD={};
function modelo(id){if(MOD[id])return MOD[id];const[k,t]=id.split(':');let m;if(k==='dardos')m=suelto(id,()=>{const[c,c2]=PROY[t],g=LUCE.includes(t);sq([0,0,-9],[0,0,7],.9,g?c2:WD);sq([0,0,6],[0,0,13],2.2,c,.1,g);b(0,0,-8,4,.8,4,c2,rw);b(0,0,-8,.8,4,4,c2,rw)});else if(k==='rayos')m=suelto(id,()=>{const[c,c2]=PROY[t];b(0,0,0,2.6,2.6,24,c,{raw:1,glow:1});b(0,0,0,1.3,3.4,20,c2,{raw:1,glow:1})});else if(k==='cartas')m=suelto(id,()=>{const[c,c2]=PROY[t];b(0,0,0,9,1,12,c,rw);b(0,.6,0,4,.6,4,c2,rw);b(0,-.6,0,7,.6,10,c2,rw)});else if(k==='hombre')m=suelto(id,()=>{const s=t!=='farandula',q1=s?T[t].c:'#d1344b',q2=s?T[t].c2:'#f5c531',q3=s?T[t].leg:'#2b4c8c';b(0,-6,0,10,11,8,q1);b(0,-1,0,12,3,10,q2);m2(q=>{sq([q*3,-11,0],[q*4,-19,0],1.8,q3);sq([q*5,-3,0],[q*13,-9,0],1.8,q1)});at({p:[0,7,0],k:.95},()=>H[t].g(t))});else if(k==='bolas')m=suelto(id,()=>{const[c,c2]=PROY[t],g=LUCE.includes(t)?{glow:1}:{};b(0,0,0,8,8,8,c,g);b(0,0,0,9.2,2.6,9.2,c2,{...g,raw:1})});else if(SUELTOS[k])m=suelto(id,SUELTOS[k],k==='rival'?1.1:1);else m=construye(t,k);return MOD[id]=m}
/* qué tropas lleva cada tribu */
const tropasDe=t=>[...new Set([...roster(t).filter(k=>!window.TRI.UNITS[k].boat),'daga'])],barcosDe=t=>{const r=window.TRI.TRIBES[t].rep||{};return['balsa','velero','ariete','bombardero','coloso'].map(k=>r[k]||k)};
window.T3={sueltos:SUELTOS,olvida:f=>{for(const id in MOD)if(id.includes(':')&&f(id))delete MOD[id]},palanca:{},tiros:{},modelo,mul,girar,inv,tropasDe,barcosDe,nrm,cross,dot,sub,rgb,mix,PROY};
