/* ======= ARMAS (puño en el origen, hacia arriba) ======= */
const haft=(a,b_,c=WD,r=1.2)=>sq([0,a,0],[0,b_,0],r,c);
const MEL={
 marea(){haft(-10,20);b(0,20,0,14,2.4,2.4,SI);[-6,0,6].forEach(x=>sq([x,20,0],[x,x?28:31,0],1.4,SI,.1))},
 colmillo(){haft(-6,18,'#6b4226',1.6);b(0,18,0,7,10,7,'#6b4226');[[-1,0],[1,0],[0,1],[0,-1]].forEach(q=>[15,20].forEach(y=>sq([q[0]*3,y,q[1]*3],[q[0]*7,y+1,q[1]*7],1.2,BONE,.1)))},
 vispera(){haft(-8,22,'#35203f');at({p:[0,21,0]},()=>{sq([0,0,0],[7,2,0],1.8,SI);sq([7,2,0],[12,-6,0],1.8,SI,.1)})},
 aurea(){haft(-16,24);sq([0,24,0],[0,33,0],2.4,GOLD,.1);b(0,23,0,4,2,4,RED)},
 abaco(){haft(-5,16,DS,1.6);b(0,18,0,9,4,4,SI);m2(q=>b(q*3.6,22,0,3,6,4,SI))},
 cefira(){haft(-12,12,WH,1.1);sq([0,12,0],[0,26,0],2.2,SI,.1);sq([0,-12,0],[0,-24,0],2.2,SI,.1);b(0,0,0,3,7,3,'#9a62d8')},
 cienaga(){haft(-6,14,'#4a3b28',1.4);b(0,18,0,6,9,3,'#c9d08a');[14,18,22].forEach(y=>m2(q=>sq([q*3,y,0],[q*6,y+1,0],1.1,WH,.1)))},
 escarcha(){haft(-6,18,'#8a6a52');sq([0,17,0],[9,14,0],1.7,ICE,.1);sq([0,17,0],[-6,17,0],2.2,ICE,1.6);b(0,17,0,4,4,4,DS)},
 abisal(){haft(-6,20,'#c98a6a',1.3);[[0,20,0,30],[0,17,6,25],[0,17,-6,24]].forEach(q=>sq([q[0],q[1],0],[q[2],q[3],0],1.5,'#ff7f9c',.8))},
 selvana(){haft(-6,12,'#7a5636',1.4);at({p:[0,18,0]},()=>{b(0,0,0,7,12,2,'#4fbf7d',{tx:.2});b(0,0,0,1.2,13,2.6,'#d6f7c0')})},
 musgo(){haft(-6,14,'#7a5636',1.8);b(0,18,0,13,9,9,STN);b(0,23,0,13.6,1.6,9.6,MOSS)}};
const GRT={ // mandobles
 marea(){haft(-7,0);b(0,2,0,10,3,6,GOLD);sq([0,3,0],[3,18,0],2.5,SI,3);sq([3,18,0],[11,31,0],3,SI,.2)},
 colmillo(){haft(-9,2,'#6b4226',1.5);b(0,16,0,10,28,2.4,BONE,{tx:1.25});[7,14,21,28].forEach(y=>sq([5,y,0],[10,y+2,0],1.7,WH,.1))},
 vispera(){haft(-7,0,'#35203f');b(0,2,0,13,2,2.4,T.vispera.c);b(0,18,0,3,32,1.6,'#efe4ff',{tx:.3});b(0,2,1.4,3,3,1,'#ff5a6e',{glow:1})},
 abaco(){haft(-8,1,LE,1.5);b(0,4,0,9,6,5,BR);b(0,20,0,6,27,1.6,SI);for(let i=0;i<7;i++)m2(q=>sq([q*3,9+i*3.7,0],[q*5.6,10+i*3.7,0],1.4,DS,.1))},
 cefira(){haft(-7,0,WH);m2(q=>sq([0,1,0],[q*8,6,0],1.6,GOLD,.4));b(0,18,0,5,30,1.8,'#dfe9ff',{tx:.1});b(0,14,1,1.2,20,1,'#9a62d8')},
 escarcha(){haft(-7,1,'#8a6a52');b(0,2,0,11,3,4,DS);sq([0,3,0],[0,20,0],3,ICE,4,1);sq([0,20,0],[0,34,0],4,'#e2f7ff',.1,1)},
 abisal(){haft(-7,1,'#c98a6a');b(0,2,0,10,3,4,'#ff7f9c');b(0,17,0,4,28,2,'#ffe3c4');for(let i=0;i<5;i++)m2(q=>sq([q*2,8+i*5,0],[q*6,9+i*5,0],1.2,WH,.1))},
 musgo(){haft(-8,1,'#7a5636',1.7);b(0,2,0,12,4,5,STN);sq([0,4,0],[0,22,0],3.4,'#7ef0c8',4,1);sq([0,22,0],[0,33,0],4,'#c6ffec',.1,1)}};
/* escudos: centrados, mirando a +z */
const SHI={
 marea(){b(0,0,0,18,20,3,'#f4d9b8',{tx:.8});[-2,-1,0,1,2].forEach(i=>sq([0,-8,2],[i*4,8-Math.abs(i),2],1.1,T.marea.c));b(0,-9,2,6,4,3,T.marea.c)},
 colmillo(){b(0,0,0,20,24,3,'#8a5a31');b(0,-1,2,14,12,2,BONE);m2(q=>{b(q*3.4,0,3.2,3,3,.6,INK,{raw:1});sq([q*6,4,2],[q*14,12,4],2.2,BONE,.2)});b(0,-7,2,8,4,2,BONE)},
 vispera(){b(0,4,0,18,16,3,'#35203f');b(0,-9,0,12,12,3,'#35203f',{tx:1.5});b(0,2,2,2.6,18,1,GOLD);b(0,6,2,10,2.6,1,GOLD)},
 aurea(){b(0,0,0,19,29,3,RED);b(0,0,1.8,15,25,.8,'#e04a3c',{raw:1});b(0,0,3,6,6,2,GOLD);b(0,0,2.2,1.6,24,1,GOLD,{raw:1});b(0,0,2.2,15,1.6,1,GOLD,{raw:1})},
 abaco(){b(0,0,0,22,24,3,DS);b(0,0,2,16,18,1.4,T.abaco.c);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>b(q[0]*9,q[1]*10,2.2,2,2,1,GOLD));b(0,0,3.4,8,8,2,BR);b(0,0,4.7,4,4,.6,T.abaco.eye,{raw:1,glow:1})},
 cefira(){[[0,0,14,14],[-8,-3,9,9],[8,-3,9,9],[-4,7,10,8],[5,8,9,7],[0,-9,16,7]].forEach((q,i)=>b(q[0],q[1],i%2*.8,q[2],q[3],3.4,i%2?'#e9e2f7':WH));b(0,0,3,5,5,2,GOLD)},
 musgo(){b(0,0,0,21,28,4.5,STN);b(-5,9,2.4,9,8,1.4,'#b3beb7');b(5,-6,2.4,8,10,1.4,'#82908a');b(0,14.6,0,22,3,6,MOSS);b(-8,8,2.6,3,9,1.6,MOSS)},
 cienaga(){b(0,0,0,20,22,4,'#8a6f3a');[[0,0],[-6,6],[6,6],[-6,-6],[6,-6]].forEach(q=>b(q[0],q[1],2.6,q[0]?5:7,q[0]?6:8,1.8,'#b3923f'))},
 escarcha(){b(0,0,0,20,26,4,ICE);b(-4,4,2.4,7,10,1.4,'#e2f7ff');[-7,-2,3,8].forEach((x,i)=>sq([x,-12,0],[x,-19+i%2*3,0],2,'#e2f7ff',.1));b(0,13.6,0,21,3,5.4,FUR)},
 abisal(){b(0,1,0,20,17,5,'#e8743f',{tx:.8});b(0,2,3,12,8,2,'#ff9a5e');m2(q=>{sq([q*9,4,0],[q*14,11,1],2,'#e8743f',1.4);sq([q*9,-5,0],[q*13,-10,1],1.6,'#e8743f',.6)});b(0,-8,1,13,4,3,'#ffd0a0')},
 selvana(){b(0,0,0,18,26,4,'#7a5636',{tx:.8});[-5,0,5].forEach(x=>b(x,0,2.2,1.2,22,1,'#5b3f27'));b(0,3,3,7,9,1.4,'#4fbf7d',{tx:.3});b(0,13,0,16,3,6,'#2f9a62')}};
/* armas a distancia: apuntan a +z */
function bow(c,r=13,tip=SI,g){[[-1],[1]].forEach(([q])=>{sq([0,0,4],[0,q*r*.6,3],1.5,c);sq([0,q*r*.6,3],[0,q*r,-2],1.4,c,.6)});sq([0,-r,-2],[0,0,-5],.35,WH);sq([0,r,-2],[0,0,-5],.35,WH);sq([0,0,-5],[0,0,14],.6,WD);sq([0,0,13],[0,0,19],1.7,tip,.1,g)}
const RAN={marea(){sq([0,0,-6],[0,0,16],1.4,WD);b(0,0,6,14,2.4,3,'#ff8a65');sq([0,0,16],[0,0,25],2.4,SI,.1);sq([0,-1,14],[3,-7,18],1,SI,.1)},
 colmillo(){bow(BONE,17)},aurea(){bow(GOLD,14)},cefira(){bow(WH,18,'#9a62d8',1);[-1,1].forEach(q=>b(0,q*13,1,1.4,7,4,'#c9b2ee'))},
 abaco(){b(0,0,2,4,4,20,'#8a5a31');b(0,1,10,20,2.4,2.4,DS);m2(q=>sq([q*10,1,10],[0,1,0],.4,WH));b(0,4,0,3,3,8,BR);sq([0,1,8],[0,1,20],1.2,SI,.1)},
 vispera(){b(0,0,2,3,4,18,'#35203f');b(0,1,9,18,2.4,2.4,T.vispera.c);m2(q=>sq([q*9,1,9],[0,1,0],.4,WH));sq([0,1,8],[0,1,19],1.2,'#ff5a6e',.1,1)},
 musgo(){sq([0,0,0],[0,9,0],1.6,'#7a5636');m2(q=>sq([0,9,0],[q*6,18,0],1.6,'#7a5636',1.2));m2(q=>sq([q*6,18,0],[0,12,-8],.6,'#5fa845'));b(0,12,-8,5,5,5,STN)},
 escarcha(){bow('#6fb7e8',15,'#e2f7ff',1);sq([0,0,13],[0,0,21],2.6,ICE,.1,1)},
 abisal(){bow('#ff7f9c',14,'#fff27a',1)},selvana(){bow('#c9a4ff',18,GOLD,1);[-1,1].forEach(q=>b(0,q*11,2,3,5,1.4,'#4fbf7d'))}};
/* báculos */
const STF={marea(){haft(-10,16,'#f4d9b8');b(0,19,0,8,5,8,'#ff8a65');b(0,23,0,6,6,6,WH,{glow:1})},colmillo(){haft(-10,16,'#6b4226');b(0,20,0,7,7,7,BONE);horn(3,22,0,3,7,BONE,1.2);b(-1.6,20,3.7,1.6,1.8,.5,INK,{raw:1});b(1.6,20,3.7,1.6,1.8,.5,INK,{raw:1})},
 vispera(){haft(-10,18,'#35203f');[-1,0,1].forEach(i=>{b(i*5,19,0,3,2,3,GOLD);b(i*5,22+(i?0:2),0,2,5,2,WH);sq([i*5,25+(i?0:2),0],[i*5,29+(i?0:2),0],1.3,'#ff5a6e',.1,1)});b(0,18,0,13,1.6,2,GOLD)},
 aurea(){haft(-10,18,GOLD);for(let i=0;i<8;i++){const a=i*.785;sq([Math.cos(a)*4,23+Math.sin(a)*4,0],[Math.cos(a)*9,23+Math.sin(a)*9,0],1.3,GOLD,.1,1)}b(0,23,0,7,7,3,'#fff2a8',{glow:1})},
 abaco(){haft(-10,16,DS);[14,17,20].forEach((y,i)=>b(0,y,0,8-i*1.6,1.6,8-i*1.6,BR));b(0,24,0,5,5,5,T.abaco.eye,{glow:1});sq([2,25,0],[8,30,0],.8,'#d6fbff',.2,1)},
 cefira(){haft(-10,16,WH);at({p:[0,18,0]},()=>m2(q=>wing(q,9,WH,'#c9b2ee')));b(0,21,0,5,6,5,GOLD,{glow:1})},
 musgo(){haft(-10,14,'#7a5636',1.6);b(0,18,0,9,4,9,'#c0453a',{tx:.6,tz:.6});b(5,10,0,5,3,5,'#7ef0c8',{glow:1})},
 cienaga(){haft(-10,14,'#4a3b28',1.5);b(0,18,0,9,8,9,'#4a3b28');b(0,20,0,7.4,6,7.4,'#c8e25c',{glow:1})},
 escarcha(){haft(-10,14,'#dfeaf2');for(let i=0;i<3;i++){const a=i*1.047;sq([Math.cos(a)*-8,20+Math.sin(a)*-8,0],[Math.cos(a)*8,20+Math.sin(a)*8,0],1.1,ICE,1.1,1)}},
 abisal(){haft(-10,14,'#ff7f9c');b(0,17,0,10,4,8,'#f4d9b8',{tx:1.3});b(0,21,0,5,5,5,'#fff27a',{glow:1})},
 selvana(){haft(-10,14,'#7a5636',1.4);sq([0,14,0],[5,20,0],1.3,'#7a5636');sq([5,20,0],[-1,26,0],1.1,'#7a5636',.4);b(1,20,0,4,4,4,'#b9ffd8',{glow:1})}};
const dagger=c=>{haft(-2,1,LE,.9);b(0,1.4,0,4,1.2,2,GOLD);sq([0,2,0],[0,11,0],1.5,c||SI,.1)};
/* ======= CUERPO ======= */
const ARMOR={marea:'#c5a15a',colmillo:'#8f6a48',vispera:'#5a4669',aurea:GOLD,abaco:'#8895a5',cefira:'#dcd3f0',musgo:'#87948c',cienaga:'#8a6f3a',escarcha:'#8cc8ec',abisal:'#e8743f',selvana:'#7a5636'};
/* o: bw bh bd torso, leg, lean, turn, step, head(rol), hk, c color torso, armas... */
function human(t,o){const Tt=T[t],g=P.gap||0,L=o.leg*P.leg*(o.noleg?0:1),bw=o.bw*P.bw,bh=o.bh*P.bh,bd=o.bd,c=o.c||Tt.c,dk=mix(c,-.3),lc=o.lc||Tt.leg;
 if(P.totem&&!o.robe){b(0,2.6,0,bw*.72,3,bd*.8,Tt.eye,{glow:1,tx:1.15});b(0,L*.5+3.2,0,bw*.86,Math.max(2,L*.7),bd*.92,lc,{tx:1.1})}
 else if(!o.robe)m2(q=>{const st=q*(o.step||0);sq([q*bw*.25,L,0],[q*bw*(o.wide?.36:.28),1.6,st],bw*.15,lc,bw*.17);b(q*bw*(o.wide?.36:.28),1.3,st+.8,bw*.36,2.6,bd*.8,o.boot||mix(lc,-.35))});
 const y0=L+(P.totem&&!o.robe?g+3.4:0);let sh;
 at({p:[0,y0,0],rx:o.lean||0,ry:o.turn||0},()=>{sh=bh;
  if(o.robe){const n=3;for(let i=0;i<n;i++){const k=1.35-i*.2;b(0,(i+.5)*(bh+5)/n+(P.gap?i*1.2+2:0),0,bw*k,(bh+5)/n,bd*k,i%2?mix(c,.18):c,{tx:.93,tz:.93})}sh=bh+5+(P.gap?5:0);b(0,sh*.5,bd*.62,bw*.32,sh*.8,1.2,o.sash||GOLD,{raw:1})}
  else if(P.totem){b(0,bh*.28,0,bw*.96,bh*.5,bd,c);b(0,bh*.8+g,0,bw*1.1,bh*.46,bd*1.06,o.c2||dk);sh=bh+g+.8}
  else{b(0,bh/2,0,bw,bh,bd,c,P.sharp?{tx:1.34,tz:1.1}:{tx:o.wide?1.12:.92});b(0,1.6,0,bw*1.04,2.4,bd*1.06,LE);b(0,1.6,bd*.54,3,2.6,1,GOLD,{raw:1})}
  if(o.deco)o.deco(bw*(P.sharp?1.2:1),sh,bd);
  const hk=(o.hk||1)*P.head,hy=sh+g+6*hk-(o.sunk||0);at({p:[0,hy,o.hz||0],k:hk,rx:-(o.lean||0),ry:-(o.turn||0)*.8},()=>H[t][o.head](t));
  const sx=bw*(P.sharp?.66:.52);
  [['L',-1],['R',1]].forEach(([k,q])=>{const h=o[k];if(!h)return;const hp=[q*(sx+h[0]+(P.out||0)),sh*h[1],h[2]+(P.out||0)*.6],ac=o.ac||dk,ar=P.arm*(o.ak||1);if(!P.totem)sq([q*sx,sh-2.2,0],hp,ar*.92,ac,ar*.8);b(...hp,ar*2,ar*2,ar*2,o.hand||Tt.sk);
   const w=o['w'+k];if(w)at({p:hp,...(h[3]||{})},w)});
  if(o.pad)m2(q=>{b(q*sx*1.12,sh-.6,0,o.pad,o.pad*.72,o.pad*1.05,o.pc||ARMOR[t],{tx:.75,tz:.75});if(o.spk)sq([q*sx*1.2,sh+1,0],[q*(sx*1.2+3),sh+7,0],1.5,o.spk,.1)});
 })}
const cape=(c,w,h,rx=.2)=>(bw,sh,bd)=>at({p:[0,sh-1,-bd*.55],rx},()=>b(0,-h/2,-1,w,h,1.8,c,{tx:.66,raw:1}));
const quiver=c=>(bw,sh,bd)=>at({p:[bw*.2,sh*.6,-bd*.75],rz:-.4},()=>{b(0,0,0,5,12,4,c);[-1,1].forEach(q=>b(q,7.6,0,1.4,4,1.4,WH))});
/* detalle de torso propio de cada tribu */
const EMB={marea:(w,s,d)=>{b(0,s*.62,d*.52,w*.8,2,1,WH,{raw:1});b(0,s*.35,d*.52,w*.8,2,1,WH,{raw:1})},colmillo:(w,s,d)=>{at({p:[0,s*.55,d*.54],rz:.6},()=>b(0,0,0,w*1.1,2.6,1,'#6b4226',{raw:1}));b(-w*.1,s*.75,d*.6,3,3,1.4,BONE)},vispera:(w,s,d)=>{b(0,s*.6,d*.53,w*.4,s*.7,1,WH,{raw:1});b(0,s*.84,d*.6,3,2.4,1,'#ff3d5a',{raw:1})},aurea:(w,s,d)=>{[-1.5,-.5,.5,1.5].forEach(i=>b(i*w*.25,-1.6,d*.5,w*.2,5,1.2,RED))},abaco:(w,s,d)=>{b(0,s*.55,d*.54,w*.62,s*.7,1,LE,{raw:1});b(w*.12,s*.6,d*.62,2.6,2.6,1,BR)},cefira:(w,s,d)=>{b(0,s*.6,d*.54,w*.3,s*.8,1,WH,{raw:1});b(0,s*.7,d*.62,3,3,1,GOLD)},musgo:(w,s,d)=>{b(-w*.28,s*.8,d*.4,w*.4,3,d*.5,MOSS);b(0,s*.5,d*.54,3,3,1,'#7ef0c8',{raw:1,glow:1})},cienaga:(w,s,d)=>{b(0,s*.5,d*.53,w*.66,s*.8,1,'#dff0a8',{raw:1})},escarcha:(w,s,d)=>{b(0,s*.95,0,w*1.12,3.4,d*1.14,FUR);b(0,.8,0,w*1.1,2.6,d*1.14,FUR)},abisal:(w,s,d)=>{b(0,s*.5,d*.53,w*.6,s*.8,1,'#ffd0a0',{raw:1});b(0,s*.5,-d*.6,1.6,s*.8,5,T.abisal.c)},selvana:(w,s,d)=>{[-1,0,1].forEach(i=>at({p:[i*w*.33,0,d*.45]},()=>b(0,-1.4,0,w*.32,6,1.4,'#4fbf7d',{tx:1.2})))}};
const both=(...f)=>(...a)=>f.forEach(q=>q&&q(...a));
