/* Las tropas del juego en piezas 3D articuladas. Lo junta build.py: el generador de tropas del juego más src/huesos.js. Va en el ámbito común porque skins.js lo amplía */
let TT=0;const PX={};let RMAP=null,GRISES=0;const RC=c=>{if(GRISES){const q=[1,3,5].map(i=>parseInt(c.substr(i,2),16)),v=Math.round(Math.min(255,(q[0]*.36+q[1]*.5+q[2]*.14)*1.06)).toString(16).padStart(2,'0');return'#'+v+v+v}if(!RMAP)return c;let bd=2600,r=c;const q=[1,3,5].map(i=>parseInt(c.substr(i,2),16));for(const k in RMAP){const p=[1,3,5].map(i=>parseInt(k.substr(i,2),16)),d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<bd){bd=d;r=RMAP[k]}}return r};const tinte=(m,f)=>{const a=RMAP;RMAP=m;f();RMAP=a};
const PITCH=Math.asin(30/52),SP=Math.sin(PITCH),CP=Math.cos(PITCH);
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(h,k)=>'#'+rgb(h).map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,'0')).join('');
const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let F=[],M=[1,0,0,0,0,1,0,0,0,0,1,0];
const mul=(a,b)=>{const r=[];for(let i=0;i<3;i++){for(let j=0;j<3;j++)r[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j];r[i*4+3]=a[i*4]*b[3]+a[i*4+1]*b[7]+a[i*4+2]*b[11]+a[i*4+3]}return r};
function at(o,fn){const s=M,[x,y,z]=o.p||[0,0,0],k=o.k||1,cx=Math.cos(o.rx||0),sx=Math.sin(o.rx||0),cy=Math.cos(o.ry||0),sy=Math.sin(o.ry||0),cz=Math.cos(o.rz||0),sz=Math.sin(o.rz||0);
 let m=mul([1,0,0,x,0,1,0,y,0,0,1,z],[cy,0,sy,0,0,1,0,0,-sy,0,cy,0]);m=mul(m,[1,0,0,0,0,cx,-sx,0,0,sx,cx,0]);m=mul(m,[cz,-sz,0,0,sz,cz,0,0,0,0,1,0]);m=mul(m,[k,0,0,0,0,k,0,0,0,0,k,0]);M=mul(M,m);fn();M=s}
const tp=p=>[0,1,2].map(i=>M[i*4]*p[0]+M[i*4+1]*p[1]+M[i*4+2]*p[2]+M[i*4+3]);
function face(pts,col,c,glow){let p=pts.map(tp);const cc=tp(c);let n=nrm(cross(sub(p[1],p[0]),sub(p[2],p[0])));if(Math.hypot(...n)<.5&&p[3])n=nrm(cross(sub(p[2],p[0]),sub(p[3],p[0])));const mid=[0,1,2].map(i=>p.reduce((s,q)=>s+q[i],0)/p.length);if(dot(n,sub(mid,cc))<0)n=n.map(v=>-v);F.push({p,n,col,glow})}
function rod(a,b,r1,r2,col,n=6,glow,tw=0){col=RC(col);const d=nrm(sub(b,a)),u=nrm(cross(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d)),v=cross(d,u);const ring=(c,r)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832+Math.PI/n+tw;return c.map((q,k)=>q+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t)))});const A=ring(a,r1),B=ring(b,r2),c=a.map((q,i)=>(q+b[i])/2);for(let i=0;i<n;i++){const j=(i+1)%n;face([A[i],A[j],B[j],B[i]],col,c,glow)}face(A,col,c,glow);face(B,col,c,glow)}
let ST_={};
function box(x,y,z,w,h,d,col,o={}){col=RC(col);if(o.top)o={...o,top:RC(o.top)};w=Math.abs(w);
 if(ST_.sharp&&!o.raw&&o.tx===undefined&&o.tz===undefined&&Math.min(w,h,d)>2.4)o={...o,tx:.84,tz:.84};
 const mn=Math.min(w,h,d);if(ST_.bevel&&!o.raw&&mn>1.8){const e=Math.min(1.5,mn*.2),tx=o.tx??1,tz=o.tz??1,c=[x,y,z];
  const V=(sx,sy,sz,k)=>{const f=(sy+1)/2,hw=w/2*(1+(tx-1)*f),hd=d/2*(1+(tz-1)*f);return[x+sx*(hw-(k==='x'?0:e)),y+sy*(h/2-(k==='y'?0:e)),z+sz*(hd-(k==='z'?0:e))]};
  const S=[-1,1],hi=mix(col,.2);for(const s of S){face([V(s,-1,-1,'x'),V(s,1,-1,'x'),V(s,1,1,'x'),V(s,-1,1,'x')],col,c,o.glow);face([V(-1,s,-1,'y'),V(1,s,-1,'y'),V(1,s,1,'y'),V(-1,s,1,'y')],o.top||col,c,o.glow);face([V(-1,-1,s,'z'),V(1,-1,s,'z'),V(1,1,s,'z'),V(-1,1,s,'z')],col,c,o.glow);
   for(const t of S){face([V(s,-1,t,'x'),V(s,1,t,'x'),V(s,1,t,'z'),V(s,-1,t,'z')],hi,c,o.glow);face([V(s,t,-1,'x'),V(s,t,1,'x'),V(s,t,1,'y'),V(s,t,-1,'y')],hi,c,o.glow);face([V(-1,s,t,'y'),V(1,s,t,'y'),V(1,s,t,'z'),V(-1,s,t,'z')],hi,c,o.glow);for(const u of S)face([V(s,t,u,'x'),V(s,t,u,'y'),V(s,t,u,'z')],hi,c,o.glow)}}return}
const tx=o.tx??1,tz=o.tz??1,y0=y-h/2,y1=y+h/2,q=(sx,sz,top)=>[x+sx*w/2*(top?tx:1),top?y1:y0,z+sz*d/2*(top?tz:1)],c=[x,y,z],K=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=K[i],b=K[(i+1)%4];face([q(...a),q(...b),q(...b,1),q(...a,1)],col,c,o.glow)}face(K.map(k=>q(...k)),col,c,o.glow);face(K.map(k=>q(...k,1)),o.top||col,c,o.glow)}
let BLOCKY=0;
const LIGHT=nrm([-.55,.75,.4]);
function slab(pts,z,th,col,glow){col=RC(col);const A=pts.map(q=>[q[0],q[1],z]),B=pts.map(q=>[q[0],q[1],z+th]),c=[pts.reduce((s,q)=>s+q[0],0)/pts.length,pts.reduce((s,q)=>s+q[1],0)/pts.length,z+th/2];face(A,col,c,glow);face(B,col,c,glow);for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;face([A[i],A[j],B[j],B[i]],col,c,glow)}}

BLOCKY=1; // nada de esferas: todo son bloques
const INK='#1d1626',WD='#8a5a31',LE='#5a3d2b',GOLD='#ffc83d',SI='#d3dce5',DS='#7f8c9b',BONE='#f3e8cc',WH='#ffffff',RED='#c9302c',BR='#c79245',MOSS='#6fae45',STN='#98a59d',ICE='#a9e4ff',FUR='#f4f8fc';
const T={
 marea:{n:'Marea',c:'#17aab0',c2:'#ff8a65',sk:'#f0b98a',leg:'#2d5a78',eye:'#6ff6ff',ec:INK},
 colmillo:{n:'Colmillo',c:'#e8702a',c2:'#7a3514',sk:'#cf8f5c',leg:'#6b4226',eye:'#ffd23f',ec:INK},
 vispera:{n:'Víspera',c:'#a52f68',c2:'#35203f',sk:'#e6d5e8',leg:'#35203f',eye:'#ff3d5a',ec:'#c4123f'},
 aurea:{n:'Áurea',c:'#e0b021',c2:RED,sk:'#dba27a',leg:'#8a5a31',eye:'#fff2a8',ec:INK},
 abaco:{n:'Ábaco',c:'#3f63c9',c2:BR,sk:'#e9b48c',leg:'#4b3b33',eye:'#7ee7ff',ec:INK},
 cefira:{n:'Céfira',c:'#9a62d8',c2:'#ffffff',sk:'#c98f68',leg:'#e9e2f7',eye:'#ffe27a',ec:INK},
 musgo:{n:'Musgo',c:MOSS,c2:'#5d6b66',sk:STN,leg:'#76837c',eye:'#7ef0c8',ec:'#17342b'},
 cienaga:{n:'Ciénaga',c:'#7fb52b',c2:'#6b4a7a',sk:'#8fcf4a',leg:'#5f8a2c',eye:'#fff06a',ec:INK},
 escarcha:{n:'Escarcha',c:'#4aa8e0',c2:FUR,sk:'#eebd9a',leg:'#33607f',eye:'#d8f6ff',ec:INK},
 abisal:{n:'Abisal',c:'#e5527f',c2:'#ffd0a0',sk:'#7fb9e0',leg:'#5b93bd',eye:'#fff27a',ec:INK},
 selvana:{n:'Selvana',c:'#1f8a56',c2:'#a78bea',sk:'#f3cfa8',leg:'#4d3b28',eye:'#b9ffd8',ec:'#1d4a34'}};
/* 5 maneras de construir con bloques */
const STYLES={
 tallado:{bevel:1,head:1,leg:1,bh:1,bw:1,eye:'dot',arm:2.4,r:{line:0}},
 cabezon:{out:2.4,head:1.32,leg:.7,bh:.76,bw:.86,eye:'big',arm:2.1,r:{line:.55}},
 afilado:{sharp:1,head:.8,leg:1.75,bh:1.22,bw:1.02,eye:'slit',arm:2.1,r:{line:.3},v:1.25},
 totem:{out:2.6,gap:2.6,head:1.12,leg:.8,bh:.95,bw:.95,eye:'carved',arm:2.6,r:{line:.25},totem:1},
 mosaico:{head:1.1,leg:.85,bh:.95,bw:1,eye:'pixel',arm:2.5,r:{tex:1.9}}};
let P=STYLES.tallado;
const b=box,m2=fn=>[-1,1].forEach(fn),sq=(A,B,r,c,r2,g)=>rod(A,B,r,r2??r,c,4,g);
/* ojos según estilo; z = cara delantera */
function eyes(t,y=0,z=6.1,dx=3,col,s=1){const g=T[t].eye,c=col||T[t].ec;m2(q=>{const x=q*dx;
 if(P.eye==='dot')b(x,y,z,2*s,2.8*s,.6,c,{raw:1});
 else if(P.eye==='big'){b(x,y,z,3.6*s,4.2*s,.6,WH,{raw:1,glow:1});b(x+q*-.4,y-.2,z+.3,2.2*s,3.2*s,.5,c,{raw:1});b(x+.3,y+.8,z+.6,.9,.9,.3,WH,{raw:1,glow:1})}
 else if(P.eye==='slit'){at({p:[x,y,z],rz:q*.3},()=>b(0,0,0,3.4*s,1.3*s,.6,g,{raw:1,glow:1}))}
 else if(P.eye==='carved'){b(x,y,z,4*s,3.4*s,.5,INK,{raw:1});b(x,y,z+.3,2.4*s,1.8*s,.5,g,{raw:1,glow:1})}
 else{b(x-q*.8,y,z,1.6*s,1.6*s,.5,c,{raw:1});b(x+q*.8,y,z,1.6*s,1.6*s,.5,WH,{raw:1,glow:1})}})}
const slit=(t,y=0,z=6.2,w=9)=>{b(0,y,z,w,2.4,.5,INK,{raw:1});m2(q=>b(q*w*.25,y,z+.3,2,1.3,.4,T[t].eye,{raw:1,glow:1}))};
const mouth=(y=-3.6,z=6.1,c='#7a3a30',w=4)=>b(0,y,z,w,1,.5,c,{raw:1});
const skull=c=>b(0,0,0,13,12,12,c);
const base=(t,c)=>{skull(c||T[t].sk);eyes(t)};
const fangs=(y=-4.2,z=6.3,dx=1.8)=>m2(q=>sq([q*dx,y,z],[q*dx,y-2.4,z],.7,WH,.1));
const tusk=()=>m2(q=>sq([q*3.4,-4.8,6.4],[q*4,-1,8],1,BONE,.2));
const horn=(x,y,z,dx,dy,c=BONE,w=1.9)=>m2(q=>{sq([q*x,y,z],[q*(x+dx),y+dy*.2,z],w,c,w*.8);sq([q*(x+dx),y+dy*.2,z],[q*(x+dx*.9),y+dy,z+1],w*.8,c,.1)});
const wing=(q,s,c,c2,up=1)=>{[0,1,2].forEach(i=>at({p:[q*(1+i*s*.32),i*s*.18*up,-i],rz:q*(-.5-.25*i)*up},()=>b(0,s*.1-i,0,s*.34,s*(1.05-i*.2),1.6,i%2?c2:c,{raw:1})))};
/* ======= CABEZAS: una por tribu y oficio ======= */
const H={
marea:{
 g:t=>{base(t);b(0,4.5,0,14,4,13,'#ff8a65');sq([0,4,-6],[0,0,-11],1.8,'#ff8a65',.6);mouth()},
 a:t=>{base(t);b(0,5.6,0,21,1.6,20,'#ecd08a');b(0,8,0,12,4,11,'#dcb964',{tx:.7,tz:.7});b(0,6.8,0,12.6,1.4,11.6,T[t].c)},
 d:t=>{b(0,0,0,16,15,15,BR);b(0,.5,7.6,9,8,1,'#8a5f22',{raw:1});b(0,.5,8,7,6,.8,'#12363f',{raw:1});m2(q=>b(q*1.8,.6,8.5,1.6,2.2,.5,T[t].eye,{raw:1,glow:1}));b(8.2,.5,0,1.2,6,6,'#8a5f22');b(0,8.4,0,5,2.4,5,'#8a5f22')},
 e:t=>{base(t);b(0,6.4,0,19,5,8,'#173d57',{tx:.55});b(0,4.4,0,20,1.6,10,GOLD);b(0,7.4,4.4,3.4,3.4,1,WH);b(0,-4,6,9,3,2,'#e9e3d3')},
 m:t=>{base(t);[-2,-1,0,1,2].forEach(i=>sq([i*2.6,5,-1],[i*4.4,14-Math.abs(i)*1.6,-2],1.7,i%2?'#ffc9a8':'#ff8a65',1));b(0,6,4,4,4,4,WH,{glow:1})},
 s:t=>{skull('#173d57');b(0,.4,6.2,11,5,1,'#0c2230',{raw:1});eyes(t,.4,6.9,2.7);sq([7.5,-4,2],[7.5,11,2],1.1,'#ff8a65');b(7.5,11,2,3,2,3,WH)}},
colmillo:{
 g:t=>{base(t);tusk();[4,1,-2,-5].forEach((z,i)=>b(0,8+(i==1||i==2?1:0),z,2.6,6,2.6,'#c23a1c'));b(0,2.7,6.2,12,1.3,.5,'#c23a1c',{raw:1})},
 a:t=>{base(t);tusk();b(0,5.4,-1,15,6,14,'#8c7a68');b(0,5,8,7,4,6,'#8c7a68');b(0,6,11.2,3,2,1,INK);m2(q=>{b(q*5,10,-1,3.4,5,3,'#6d5c4c',{tx:.3});b(q*7.2,-2,-2,2,9,8,'#6d5c4c')})},
 d:t=>{b(0,0,0,15,13,13,BONE);b(0,-5.6,2,10,5,11,'#dccba0');slit(t,.6,6.8,11);[-3,0,3].forEach(x=>b(x,-5.4,7.7,1.2,3,.5,INK,{raw:1}));horn(7,3,0,9,14,BONE,3)},
 e:t=>{base(t);tusk();b(0,5,0,14.4,5,13.4,'#a5653a');horn(6,6,0,5,11);b(0,1,-7.4,18,17,4,'#5c3018');b(0,8.6,0,3,3,12,GOLD)},
 m:t=>{base(t);b(0,-6,4,9,7,5,'#e8e0d0',{tx:1.2});b(0,6,2,11,6,11,BONE);b(0,5,8.6,6,4,3,BONE);m2(q=>{b(q*3,6.6,7.7,2,2,.5,INK,{raw:1});sq([q*4,9,0],[q*8,17,-1],1.1,'#b08a5a');sq([q*8,17,-1],[q*6,23,0],1,'#b08a5a',.2);sq([q*7,14,-1],[q*13,19,0],1,'#b08a5a',.2)})},
 s:t=>{skull('#6b4226');b(0,-.6,6.1,10,7,.6,INK,{raw:1});eyes(t,0,6.6,2.6,'#ffd23f');m2(q=>b(q*5,9,-1,5,6,3,'#c98f55',{tx:.4}));b(0,-5,7,6,3,4,'#c98f55')}},
vispera:{
 g:t=>{base(t);fangs();b(0,5.4,-1,14,4,13,'#2a1a33');[-4,0,4].forEach((x,i)=>sq([x,6,3-i],[x*1.3,13,-2],2.4,'#2a1a33',.2));m2(q=>b(q*7.4,.5,0,2,5,3,T[t].sk,{tx:.4}))},
 a:t=>{base(t);fangs();b(0,5.2,-1,14,5,13,T[t].c2);m2(q=>b(q*5.4,11.5,-1,4.6,9,2.6,T[t].c2,{tx:.15}));m2(q=>b(q*5.4,10.4,.5,2.4,5,.6,T[t].c,{tx:.2,raw:1}))},
 d:t=>{b(0,1,0,14.6,16,13.6,'#4d3a5c');b(0,1,7,1.6,15,1,GOLD);b(0,2,7,12,1.6,1,GOLD);slit(t,2,7.4,10);sq([0,9,0],[0,15,0],2,T[t].c,.2)},
 e:t=>{base(t);fangs();b(0,5.6,-1,13.6,4,12.6,'#efe8f4');b(0,1,-7,13,13,3,'#efe8f4');b(0,4,6.2,3,3,.6,'#efe8f4',{raw:1});m2(q=>at({p:[q*9,-5,-3],rz:q*-.3},()=>b(0,3,0,2,13,12,T[t].c)))},
 m:t=>{base(t);fangs();b(0,12,0,12,15,10,T[t].c,{tx:.5,tz:.5});b(0,6,0,14,2.4,13,GOLD);b(0,12.6,4.6,2.4,7,1,GOLD,{raw:1});m2(q=>{b(q*8.6,6,0,2.4,6,2.4,WH);sq([q*8.6,9,0],[q*8.6,12.5,0],1,'#ffb02e',.1,1)})},
 s:t=>{skull('#231530');sq([0,-1,6],[0,-4,17],3.2,'#d9cfe0',.4);m2(q=>{b(q*3.3,1.4,6.4,3.6,3.6,1,GOLD,{raw:1});b(q*3.3,1.4,7,2,2,.6,T[t].eye,{raw:1,glow:1})});b(0,6.6,0,19,1.6,19,'#120b18');b(0,10,0,11,6,11,'#120b18')}},
aurea:{
 g:t=>{base(t);b(0,5,0,14,4.4,13,BR);m2(q=>b(q*6.6,-1,2,1.6,8,6,BR));mouth()},
 a:t=>{base(t);b(0,5,-1,14,5,12.6,'#5b3420');[-1,1].forEach(q=>[0,1,2].forEach(i=>b(q*(6.8-i*.4),2.6+i*1.3,3-i*4,1.6,2.4,3.4,'#7cb342')))},
 d:t=>{b(0,0,0,14.6,14,13.6,GOLD);b(0,-2.4,6.9,2.6,9,.6,INK,{raw:1});b(0,1.6,6.9,11,3,.6,INK,{raw:1});m2(q=>b(q*3,1.6,7.3,2,1.4,.4,T[t].eye,{raw:1,glow:1}));b(0,8.6,0,3,4,15,'#ffffff')},
 e:t=>{base(t);b(0,4.6,0,14.4,5,13.4,GOLD);m2(q=>b(q*6.8,-2,2.4,1.6,8,6,GOLD));b(0,8,0,16,2,3,GOLD);b(0,11.6,0,17,6,3.4,RED)},
 m:t=>{base(t,'#e8c09c');b(0,-5.4,5,9,6,4,WH);b(0,3.8,0,14.2,2.2,13.2,'#7cb342');m2(q=>b(q*3,5.8,5.6,3,3,2,'#7cb342'));sq([0,13,0],[0,14,0],6,GOLD,6,1)},
 s:t=>{skull('#7a1f1f');b(0,-.4,6.2,9.4,9.6,1,GOLD,{raw:1});eyes(t,.6,6.9,2.4);mouth(-3.4,6.9,INK);sq([0,6,0],[0,11,-5],5,'#7a1f1f',.4)}},
abaco:{
 g:t=>{base(t);b(0,4.8,-1,14,4.6,13,LE);m2(q=>{b(q*3.2,3.8,6.6,5,4,2.4,BR);b(q*3.2,3.8,8,3,2.4,.5,T[t].eye,{raw:1,glow:1})});b(0,-3.2,6.6,8,2.4,1.4,'#8a5230')},
 a:t=>{base(t);b(0,6,0,14,3,13,T[t].c);b(0,5,8,12,1.4,5,T[t].c);b(3,.2,8,4.4,4.4,5,BR);b(3,.2,10.8,3,3,.6,T[t].eye,{raw:1,glow:1})},
 d:t=>{b(0,0,0,16,12,14,BR);b(0,0,7.2,12,5,1,INK,{raw:1});m2(q=>b(q*3.2,0,7.8,3,3,.6,T[t].eye,{raw:1,glow:1}));m2(q=>{b(q*5,8,-4,3,7,3,DS);b(q*5,12,-4,4,1.4,4,INK)})},
 e:t=>{skull(SI);b(0,.6,6.2,11,3,.6,INK,{raw:1});b(2.4,.6,6.6,3,1.6,.5,'#ff5a3a',{raw:1,glow:1});b(0,8,0,2.4,6,14,T[t].c);m2(q=>b(q*7,0,0,2,5,5,BR));b(0,-4.6,6,9,2,1.4,BR)},
 m:t=>{base(t,'#f2c9a4');b(0,-5,6,8,3,2,WH);b(0,12,0,11,11,11,'#fff3b0',{glow:1,tx:.75,tz:.75});b(0,6.2,0,10,2,10,DS);m2(q=>b(q*7.6,3,-1,3.4,6,7,WH))},
 s:t=>{skull('#26324f');eyes(t,.6,6.2,3,T[t].eye);b(0,-3.6,6.4,13.4,5,1.4,T[t].c);b(0,6.4,0,18,1.6,17,'#1a2136');b(0,12,0,11,10,11,'#1a2136');b(0,8.4,0,11.6,2,11.6,BR)}},
cefira:{
 g:t=>{base(t);b(0,5.2,-1,13.6,4,12.6,'#4a2f55');sq([0,6,-2],[0,14,-5],3,'#4a2f55',2);b(0,8.4,-3,5,1.6,5,GOLD);sq([3,6,-4],[8,16,-8],1.8,WH,.2)},
 a:t=>{base(t);b(0,5,0,14,5,13,T[t].c);m2(q=>at({p:[q*7.4,4,-2]},()=>wing(q,9,WH,'#d8cdf0')))},
 d:t=>{b(0,0,0,16,14,13,'#e9e2f7');m2(q=>{b(q*3.6,1.4,6.8,6.4,6.4,1,WH);b(q*3.6,1.4,7.4,3,3,.6,INK,{raw:1});b(q*3.6,1.4,7.8,1.6,1.6,.4,T[t].eye,{raw:1,glow:1});b(q*5.6,9,0,4,5,3,T[t].c,{tx:.2})});sq([0,0,7],[0,-4,9.6],1.8,'#f5a623',.2)},
 e:t=>{base(t);b(0,4,0,14.4,6,13.4,SI);b(0,1.6,6.8,2,7,1,SI);m2(q=>at({p:[q*7.6,4,-1]},()=>wing(q,14,WH,'#b796ea')));b(0,7.6,3,4,3,4,GOLD)},
 m:t=>{base(t,'#b87f5a');b(0,-7,5,6,8,3,WH,{tx:1.5});m2(q=>b(q*3,2.6,6.4,4,1.2,.8,WH));const R=9;for(let i=0;i<8;i++){const a=i*.785,c=(i+1)*.785;sq([Math.cos(a)*R,11,Math.sin(a)*R],[Math.cos(c)*R,11,Math.sin(c)*R],1.1,GOLD,1.1,1)}},
 s:t=>{skull('#3a2a52');b(0,-.4,6.2,10,6,.6,INK,{raw:1});eyes(t,0,6.6,2.6,'#ffe27a');[-2,-1,0,1,2].forEach(i=>sq([i*2.4,5,-2],[i*4.6,13,-7],1.8,i%2?'#6b4aa0':'#3a2a52',.3));sq([0,-2,7],[0,-4,10],1.6,'#f5a623',.2)}},
musgo:{
 g:t=>{},
 a:t=>{skull(STN);eyes(t);b(0,6.6,0,14,2.4,13,MOSS);sq([1,7,0],[0,16,-1],1.1,WD,.8);b(0,18,-1,9,6,8,'#4d8f3a');b(3,14,1,4,3,3,'#5fa845')},
 d:t=>{b(0,0,0,17,11,14,'#76837c');slit(t,-.4,7.2,12);b(0,6,0,18,3,15,MOSS);b(-6,4,7,3,4,1.4,MOSS)},
 e:t=>{b(0,0,0,12,13,11,STN);eyes(t,-.6,5.8);[[0,17,0],[-5,13,-1],[5,14,0]].forEach(q=>sq([q[0]*.7,5,q[2]],[q[0]*1.4,q[1],q[2]],2.4,'#7ef0c8',.2,1))},
 m:t=>{b(0,-1,0,11,10,10,'#e8dcc0');eyes(t,-1.6,5.2,2.6);b(0,6.6,0,22,5,21,'#c0453a',{tx:.8,tz:.8});b(0,10.4,0,15,3.4,14,'#c0453a',{tx:.7,tz:.7});[[-6,9,7],[4,9.4,8],[8,9,0],[1,12.4,1]].forEach(q=>b(...q,3,2,3,WH))},
 s:t=>{b(0,1,0,17,14,15,'#3f7d34');[[-6,8,2],[5,9,-3],[0,10,3],[7,3,5],[-7,1,6]].forEach((q,i)=>b(...q,6,5,6,i%2?'#5fa845':'#4d8f3a'));b(0,-1,7.8,10,5,.6,INK,{raw:1});eyes(t,-1,8.3,2.6,'#7ef0c8');b(5,12,2,2.4,2.4,2.4,'#ff6fa0')}},
cienaga:{
 g:t=>{b(0,2,0,13,8,12,'#5f9a35');b(0,-1,8,10,4,12,'#5f9a35');b(0,-4,7,9,3,12,'#4a7a28');[-3,-1,1,3].forEach(x=>b(x,-2.8,13.8,1,1.6,.6,WH,{raw:1}));m2(q=>b(q*4,7,2,4,4,4,'#5f9a35'));eyes(t,7,4.2,4);[0,-4].forEach(z=>b(0,8,z-2,2.4,3,2.4,T[t].c2))},
 a:t=>{b(0,-1,0,15,9,12,'#28a0c8');b(0,-3.6,6.2,13,1,.5,INK,{raw:1});m2(q=>b(q*4.6,5,2,5,6,5,'#28a0c8'));eyes(t,5.6,4.7,4.6);[[-4,3.8,-3],[3,3.8,-2],[6,0,7.6]].forEach(q=>b(q[0],q[1],q[2]*.8,3,1,3,INK))},
 d:t=>{b(0,-1,3,10,9,11,'#7da347');eyes(t,.6,8.6,2.8);mouth(-3.6,8.6,INK,6);b(0,4.6,2,11,2,10,'#56762f')},
 e:t=>{},
 m:t=>{base(t,'#7a9a3a');mouth(-3.6,6.1,INK,7);b(0,7,0,19,4,18,T[t].c2,{tx:.8,tz:.8});b(0,11,0,11,5,10,T[t].c2,{tx:.4,tz:.4});[[-5,9,6],[5,9,5]].forEach(q=>b(...q,2.6,2,2.6,'#c8e25c',{glow:1}));sq([-7,5,6],[-8,-5,6],.7,'#c8e25c')},
 s:t=>{b(0,0,0,12,11,13,'#3f8f6a');m2(q=>{b(q*6,2,3,4,6,6,'#5fc08f');b(q*8.2,2,4,1,2.4,2.4,INK)});b(0,-2.6,8,8,4,5,'#3f8f6a');sq([0,5,3],[0,13,-7],3,'#2e6e50',.4);sq([0,-3,10],[-2,-2,20],.8,'#ff6fa0',1.3)}},
escarcha:{
 g:t=>{b(0,0,-1,16,15,13,T[t].c);b(0,-.4,5.2,14.6,13.6,3,FUR);b(0,-.6,6.8,9.6,8.6,1,T[t].sk,{raw:1});eyes(t,-.2,7.4,2.3);sq([0,7,-2],[0,11,-4],3,FUR,1)},
 a:t=>{base(t);b(0,5.6,0,15,6,14,'#8a6a52');b(0,4.4,6.6,14,3.6,2,FUR);m2(q=>b(q*7.8,-1,0,2.6,9,6,'#8a6a52'));b(0,-4.4,5.6,12,4,3,T[t].c)},
 d:t=>{b(0,0,0,15,14,14,ICE,{glow:0});slit(t,.8,7.2,11);[[-4,3],[0,-1],[4,2]].forEach(q=>sq([q[0],6.6,q[1]],[q[0]*1.4,13+q[1],q[1]],2.2,'#e2f7ff',.2));b(0,-6,1,16,4,15,FUR)},
 e:t=>{base(t);b(0,4.6,0,14.4,5,13.4,'#3b6f95');sq([0,7,5],[0,20,13],2,FUR,.2);b(0,7.4,-1,4,2,13,FUR);b(0,-5,4,9,5,5,'#e9c98f')},
 m:t=>{base(t,'#cfe9f7');b(0,-6.6,5,8,8,4,FUR,{tx:1.3});[-2,-1,0,1,2].forEach(i=>sq([i*3,5.4,2],[i*4,15-Math.abs(i)*2.4,1],1.7,ICE,.2,1))},
 s:t=>{b(0,1,0,14,12,12,FUR);b(0,-2,8,6,4.6,6,FUR);b(0,-.6,11.2,2,1.6,1,INK);eyes(t,1.6,6.2,3.4);m2(q=>{b(q*4.8,10,-1,4.4,7,3,FUR,{tx:.2});b(q*4.8,9.4,.8,2,3.4,.6,'#9fd0ee',{raw:1})})},
 h:t=>{skull('#bfe3f5');eyes(t,-.4);b(0,5.6,-1,15,5,14,'#2f6f9c');b(0,9.6,-2,9,5,9,'#2f6f9c',{tx:.4,tz:.4});b(0,-6,5,8,6,3,ICE,{tx:1.4});b(0,6,6.6,4,4,1.4,'#e2f7ff',{glow:1})}},
abisal:{
 g:t=>{b(0,0,1,12,11,14,T[t].sk);m2(q=>b(q*6.4,1.6,3,1,4.4,4.4,WH,{raw:1}));m2(q=>b(q*7,1.6,3.4,.6,2.6,2.6,INK,{raw:1}));eyes(t,1.4,8.2,3);b(0,-3.4,8.2,7,1.4,.6,'#c9466e',{raw:1});sq([0,5,3],[0,14,-6],2,T[t].c,3);b(0,9,-4,1.6,8,9,T[t].c,{tz:.4})},
 a:t=>{b(0,-1,0,15,12,13,'#46618f');b(0,-4,6.6,13,4,.6,INK,{raw:1});[-5,-2.5,0,2.5,5].forEach(x=>sq([x,-6,7],[x,-2.6,7.4],.7,WH,.1));eyes(t,2,6.6,4,'#fff27a');sq([0,5,3],[0,14,7],.8,'#46618f');sq([0,14,7],[0,12,13],.8,'#46618f');b(0,10.6,13,3.6,3.6,3.6,'#fff27a',{glow:1})},
 d:t=>{b(0,0,0,17,15,15,'#f2b45c');b(0,-4,1,15,7,15,'#fff0d0');eyes(t,2,7.6,4.6);b(0,-2.4,8.6,4,3,2,'#c9466e');[[0,8,0],[-7,8,-3],[7,8,-3],[-9,2,0],[9,2,0],[4,8,5],[-4,8,5],[9,-3,-3]].forEach(q=>sq([q[0]*.9,q[1]*.9,q[2]],[q[0]*1.45,q[1]*1.45+1,q[2]*1.2],1.2,'#d98a3a',.1))},
 e:t=>{b(0,0,0,11,11,13,'#4f7fc0');b(0,-3,1,10,5,13,'#e4eef8');sq([0,1,6],[0,2,24],1.8,SI,.2);eyes(t,1.4,6.8,3.4);b(0,8.6,-2,1.6,9,9,'#2f5590',{tz:.3})},
 m:t=>{b(0,3,-1,15,15,14,'#b05ad0',{tx:.8,tz:.8});eyes(t,-1,6.6,3.4);[-2,-1,0,1,2].forEach(i=>sq([i*3,-4,6],[i*3.8,-13+Math.abs(i),7],1.5,i%2?'#cf86ea':'#b05ad0',.8));[[-4,8,5],[4,7,6]].forEach(q=>b(...q,3,3,1,'#e6b0f5'))},
 s:t=>{b(0,1,0,9,9,11,'#2d4d4a');b(0,2,9,7,4,9,'#2d4d4a');b(0,-1.6,8,6,2,8,'#22403d');[-2,0,2].forEach(x=>b(x,-.2,13.6,.9,1.6,.5,WH,{raw:1}));eyes(t,4.4,5.6,2.6,'#fff27a');sq([0,5,-3],[0,1,-14],3,'#e5b53a',1)}},
selvana:{
 g:t=>{base(t);ears(t);b(0,5.4,-1,14,4,13,'#2f9a62');[-4,0,4].forEach(x=>at({p:[x,7.6,0],rx:-.5},()=>b(0,3,0,3.6,7,1.4,'#4fbf7d',{tx:.2})))},
 a:t=>{base(t);ears(t);b(0,4.8,-1,13.8,5,12.8,'#e4e0ff');b(0,-1,-7,12,14,3,'#e4e0ff');sq([-3.4,9,5],[0,6,6],1.1,GOLD,1.3,1);sq([3.4,9,5],[0,6,6],1.1,GOLD,1.3,1)},
 d:t=>{b(0,1,0,15,16,14,'#7a5636');[-5,0,5].forEach(x=>b(x,1,7.2,1.4,15,.8,'#5b3f27'));slit(t,1.4,7.7,11);b(0,9.4,0,17,3,16,'#2f9a62');m2(q=>sq([q*6,8,0],[q*11,15,-1],1.5,'#5b3f27',.3))},
 e:t=>{},
 m:t=>{base(t);ears(t);for(let i=0;i<8;i++){const a=i*.785;at({p:[Math.sin(a)*8,Math.cos(a)*8+1,-4],rz:-a},()=>b(0,2,0,5.4,8,1.8,i%2?'#ff9ac4':'#ffc2dc',{tx:.5}))}b(0,6.6,4,4,3,4,GOLD)},
 s:t=>{skull('#c8642e');b(0,-2.4,7,6,4,6,'#fff0e0');b(0,-1,10.2,2,1.6,1,INK);eyes(t,1.2,6.2,3.2);m2(q=>{b(q*4.8,9,-1,4.4,7,3,'#c8642e',{tx:.2});b(q*6.6,-3,3,1.4,5,6,'#fff0e0')});b(0,6.4,-3,8,2,8,'#2f9a62')}}};
const ears=t=>m2(q=>sq([q*6,0,0],[q*12,3.4,-2],2,T[t].sk,.2));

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
let cape=(c,w,h,rx=.2)=>(bw,sh,bd)=>at({p:[0,sh-1,-bd*.55],rx},()=>b(0,-h/2,-1,w,h,1.8,c,{tx:.66,raw:1}));
const quiver=c=>(bw,sh,bd)=>at({p:[bw*.2,sh*.6,-bd*.75],rz:-.4},()=>{b(0,0,0,5,12,4,c);[-1,1].forEach(q=>b(q,7.6,0,1.4,4,1.4,WH))});
/* detalle de torso propio de cada tribu */
const EMB={marea:(w,s,d)=>{b(0,s*.62,d*.52,w*.8,2,1,WH,{raw:1});b(0,s*.35,d*.52,w*.8,2,1,WH,{raw:1})},colmillo:(w,s,d)=>{at({p:[0,s*.55,d*.54],rz:.6},()=>b(0,0,0,w*1.1,2.6,1,'#6b4226',{raw:1}));b(-w*.1,s*.75,d*.6,3,3,1.4,BONE)},vispera:(w,s,d)=>{b(0,s*.6,d*.53,w*.4,s*.7,1,WH,{raw:1});b(0,s*.84,d*.6,3,2.4,1,'#ff3d5a',{raw:1})},aurea:(w,s,d)=>{[-1.5,-.5,.5,1.5].forEach(i=>b(i*w*.25,-1.6,d*.5,w*.2,5,1.2,RED))},abaco:(w,s,d)=>{b(0,s*.55,d*.54,w*.62,s*.7,1,LE,{raw:1});b(w*.12,s*.6,d*.62,2.6,2.6,1,BR)},cefira:(w,s,d)=>{b(0,s*.6,d*.54,w*.3,s*.8,1,WH,{raw:1});b(0,s*.7,d*.62,3,3,1,GOLD)},musgo:(w,s,d)=>{b(-w*.28,s*.8,d*.4,w*.4,3,d*.5,MOSS);b(0,s*.5,d*.54,3,3,1,'#7ef0c8',{raw:1,glow:1})},cienaga:(w,s,d)=>{b(0,s*.5,d*.53,w*.66,s*.8,1,'#dff0a8',{raw:1})},escarcha:(w,s,d)=>{b(0,s*.95,0,w*1.12,3.4,d*1.14,FUR);b(0,.8,0,w*1.1,2.6,d*1.14,FUR)},abisal:(w,s,d)=>{b(0,s*.5,d*.53,w*.6,s*.8,1,'#ffd0a0',{raw:1});b(0,s*.5,-d*.6,1.6,s*.8,5,T.abisal.c)},selvana:(w,s,d)=>{[-1,0,1].forEach(i=>at({p:[i*w*.33,0,d*.45]},()=>b(0,-1.4,0,w*.32,6,1.4,'#4fbf7d',{tx:1.2})))}};
const both=(...f)=>(...a)=>f.forEach(q=>q&&q(...a));

/* ======= BESTIAS ======= */
function beast(o){const {w,h,l,leg,c}=o,d=mix(c,-.22),y=leg+h/2,lw=o.lw||w*.32;
 [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{b(q*(w/2-lw*.45),leg/2+.4,s*(l/2-lw*.6)+(s*q*(o.run||0)),lw,leg+1,lw,d);b(q*(w/2-lw*.45),1,s*(l/2-lw*.6)+(s*q*(o.run||0))+.8,lw*1.15,2,lw*1.35,o.hoof||INK)});
 b(0,y,0,w,h,l,c,{tx:.9});if(o.belly)b(0,leg+h*.12,0,w*.9,h*.3,l*.94,o.belly);
 const n=o.neck||[0,0],hy=y+h*.25+n[0],hz=l/2+n[1];if(n[0]>3)sq([0,y,l/2-3],[0,hy,hz],w*.26,c,w*.22);
 at({p:[0,hy,hz],k:o.hk||1},()=>{const [a,bb,e]=o.head;b(0,0,0,a,bb,e,c);if(o.sn)b(0,-bb*.2,e/2+o.sn[2]/2-.5,o.sn[0],o.sn[1],o.sn[2],o.snc||c);
  m2(q=>{b(q*a*.28,bb*.16,e/2+.1,1.7,2,.6,o.eye||INK,{raw:1,glow:o.eye?1:0});b(q*(a/2+.1),bb*.16,e*.22,.6,2,1.8,o.eye||INK,{raw:1,glow:o.eye?1:0});
   if(o.ear)b(q*a*.32,bb/2+o.ear[1]/2-.5,-e*.15,o.ear[0],o.ear[1],o.ear[2]||2,o.earc||d,{tx:.4})});if(o.face)o.face(a,bb,e)});
 if(o.tail)o.tail(y,l);if(o.saddle){b(0,leg+h+.6,-1,w*1.08,2,l*.44,o.saddle);m2(q=>b(q*w*.53,y,-1,1.6,h*.9,l*.36,o.saddle))}
 if(o.barda){b(0,y+.6,0,w*1.12,h*.82,l*.9,o.barda,{tx:.9});b(0,leg+h*.16,0,w*1.16,2,l*.92,o.trim||GOLD);b(0,leg+h+.8,-1,w*.8,2,l*.4,LE)}
 return leg+h+1}
const tail=(c,len=12,up=-6,r=1.8,e=.5)=>(y,l)=>sq([0,y+1,-l/2+1],[0,y+up,-l/2-len],r,c,e);
/* jinete ligero o pesado, encogido, con su propia cabeza */
let RK=1.12,CK=1.06;
function rider(t,y,z,heavy,wR,wL){at({p:[0,y-1.5,z-1.5],k:RK},()=>human(t,{noleg:1,robe:0,leg:0,bw:heavy?13:10,bh:10,bd:8,head:heavy?'d':'g',c:heavy?ARMOR[t]:T[t].c,L:[2,.5,4,{}],R:[3,.6,5,{rx:.35}],wR,wL,pad:heavy?7:0,deco:heavy?cape(T[t].c,13,15,.5):EMB[t],lc:T[t].leg}))}
const lance=(c=SI,f)=>()=>at({rx:1.05},()=>{haft(-12,26,WD,1.3);sq([0,26,0],[0,37,0],2.4,c,.1);if(f)b(0,20,-3.6,1,6,7,f,{raw:1})});
const spear=c=>()=>at({rx:.5},()=>{haft(-12,20);sq([0,20,0],[0,28,0],2,c||SI,.1)});
/* cabeza que se usa montado cuando la del oficio no existe */
H.musgo.g=t=>{skull(STN);eyes(t);b(-2,6.4,0,10,2.6,12,MOSS);b(5,4,3,5,5,5,'#82908a')};
H.cienaga.e=H.cienaga.g;H.selvana.e=H.selvana.g;
const LIGHT_={
 marea(){const m='#8a6440';return beast({w:13,h:9,l:26,leg:4,c:m,belly:'#d8b48c',neck:[3,2],head:[12,10,10],sn:[7,5,4],snc:'#e6c7a0',ear:[3,3],lw:4.4,saddle:T.marea.c,tail:tail(m,16,-4,3.4,1.4),hoof:'#5f4229',run:1.5,face:(a,h,e)=>b(0,.4,e/2+3.6,2.4,1.8,1,INK)})},
 colmillo(){const m='#6fa544',d='#4b7a2b';m2(q=>{sq([q*4.4,14,-2],[q*5,8,-6-q*2],3,d,2);sq([q*5,8,-6-q*2],[q*5,1,-1-q*4],2,d,1.6);b(q*5,1,1-q*4,4,2,7,'#3f6424')});b(0,16,0,11,10,19,m,{tz:.9});sq([0,16,-8],[0,14,-26],4,m,.4);sq([0,18,8],[0,27,14],3.6,m,3);b(0,29,17,8.6,7,10,m);b(0,28,24,6.6,4,8,m);b(0,25,22.4,6,2,9,d);[-2,0,2].forEach(x=>sq([x,26.4,27.6],[x,24,27.6],.8,WH,.1));m2(q=>{b(q*4.4,30.4,19,.7,2.4,2.4,T.colmillo.eye,{raw:1,glow:1});sq([q*4,16,9],[q*4,12,14],1.1,d)});[3,-3,-9].forEach(z=>b(0,22.4,z-1,2,4,3,T.colmillo.c,{tx:.3,tz:.4}));return 21},
 vispera(){const m='#43305a';return beast({w:9,h:9,l:24,leg:13,c:m,neck:[11,5],head:[7,7,8],sn:[5,5,6],ear:[2,5],eye:T.vispera.eye,lw:3,saddle:T.vispera.c,run:2,tail:(y,l)=>[0,1,2].forEach(i=>b(0,y-2-i*4,-l/2-3-i*1.6,4,4.4,4,'#ff5a6e')),face:()=>[0,1,2].forEach(i=>b(0,3-i*5,-5-i*1.6,2.4,6,4,'#ff5a6e'))})},
 aurea(){const m='#b0713d';return beast({w:9.6,h:10,l:23,leg:12,c:m,neck:[11,5],head:[7.6,8,8],sn:[5.6,5,6],snc:'#e9d3b5',ear:[2,4],lw:3.2,saddle:RED,run:2,tail:tail('#f3e3bd',4,-10,2.4,1.2),face:()=>[0,1,2].forEach(i=>b(0,3-i*5,-5-i*1.6,2.4,6,4,'#f3e3bd'))})},
 abaco(){m2(q=>{sq([q*4,16,-1],[q*5,9,4+q*3],1.6,DS);sq([q*5,9,4+q*3],[q*5,1,-2+q*3],1.4,DS);b(q*5,1,1+q*3,5,2,7,BR)});b(0,19,-1,12,10,16,BR);b(6.3,19,-1,1,7,7,DS);b(6.9,19,-1,.8,3,3,T.abaco.eye,{raw:1,glow:1});sq([0,21,6],[0,32,11],1.8,DS);b(0,34,13,7,6,8,T.abaco.c);sq([0,33.4,17],[0,32.6,24],2,BR,.5);m2(q=>b(q*3.6,35,14,1,3,3,T.abaco.eye,{raw:1,glow:1}));m2(q=>b(q*2.4,24,-10,2,7,2,INK));return 25},
 cefira(){return beast({w:15,h:12,l:20,leg:7,c:WH,neck:[3,2],head:[8,9,8],hk:1,lw:3,snc:'#8d7a9c',sn:[6,6,3],saddle:T.cefira.c,hoof:'#5b4a6b',tail:(y,l)=>b(0,y+1,-l/2-1,6,6,4,'#e9e2f7'),face:()=>{b(0,5,-1,9,4,7,WH);m2(q=>{sq([q*4,2,-1],[q*9,3,-3],2,'#c9a35c');sq([q*9,3,-3],[q*9,-3,1],1.8,'#c9a35c',.8)})}})},
 musgo(){b(0,4,2,12,6,30,'#c9b98a');b(0,8,14,9,9,8,'#c9b98a');m2(q=>{sq([q*2.6,12,16],[q*4,20,19],1,'#c9b98a');b(q*4,21,19,2.6,2.6,2.6,INK)});b(0,15,-4,16,17,18,STN);b(8.2,15,-4,1,11,11,'#76837c');b(8.8,15,-4,1,6,6,'#b3beb7');b(0,24.4,-4,17,3,19,MOSS);return 25},
 escarcha(){const m=FUR;return beast({w:10,h:10,l:23,leg:9,c:m,neck:[7,4],head:[9.6,8,8],sn:[5,4,5],ear:[3.6,6],earc:'#9fd0ee',lw:3.2,saddle:T.escarcha.c,hoof:'#9fd0ee',run:2,tail:(y,l)=>{b(0,y+3,-l/2-4,6,7,10,m);b(0,y+5,-l/2-10,5,5,5,'#9fd0ee')},face:(a,h,e)=>b(0,-.6,e/2+4.6,2,1.6,1,INK)})},
 selvana(){const m='#d8b48c';b(0,4,-5,12,6,12,mix(m,-.2));m2(q=>{b(q*5.6,2,-3,4,4,13,m);b(q*3,3.4,9,3,7,3,m)});at({p:[0,10,0],rx:-.2},()=>b(0,0,0,11,11,20,m));b(0,17,11,9.6,9,9,m);b(0,15,16,5,4,3,'#fff0e0');m2(q=>{b(q*4.9,18.6,13,.7,2.6,2.4,INK,{raw:1});b(q*2.6,19,15.7,1.6,2,.6,INK,{raw:1});b(q*2.8,27,8.5,3,13,2,m);b(q*2.8,27,9.7,1.4,9,.5,'#ff9ac4',{raw:1})});b(0,11,-12,6,6,5,WH);b(0,15.6,-1,12,2,8,'#2f9a62');return 16}};
const HEAVY={
 marea(){const m='#ffb25e',d='#e8873a';/* caballito de mar */sq([0,3,-2],[0,3,6],2.4,d,1.6);sq([0,3,-2],[0,11,-6],2.6,m,4.4);b(0,19,-2,11,17,12,m);b(0,19,4.4,8,14,1.6,'#ffe0b0');[0,1,2,3].forEach(i=>b(0,12+i*4.6,-9,2,3.4,3,T.marea.c));sq([0,26,0],[0,36,4],3.6,m,3.4);b(0,39,6,8,8,9,m);sq([0,37.4,10],[0,36,19],2,d,1.6);m2(q=>{b(q*4.2,40,7,.8,3,3,INK,{raw:1});b(q*7,20,-3,2,9,8,T.marea.c)});[-1,0,1].forEach(i=>sq([i*2.4,42,4],[i*4,48,1],1.3,T.marea.c2,.3));return 25},
 colmillo(){const m='#8d8078';return beast({w:16,h:14,l:27,leg:8,c:m,neck:[-2,5],head:[11,11,11],sn:[8,7,5],ear:[3,4],lw:5.4,hoof:BONE,barda:T.colmillo.c,trim:BONE,tail:tail('#6d625c',3,-6,1.2),face:(a,h,e)=>{sq([0,1,e/2+3],[0,12,e/2+8],2.6,BONE,.1);sq([0,3,e/2-1],[0,8,e/2+1],1.8,BONE,.1)}})},
 vispera(){const m='#4b3a58';return beast({w:13,h:13,l:26,leg:9,c:m,neck:[6,4],head:[11,10,9],sn:[7,5,7],ear:[4,6],eye:T.vispera.eye,lw:4.4,barda:'#2c1a33',trim:T.vispera.c,run:1.6,tail:tail(m,12,-2,3,1),face:(a,h,e)=>{m2(q=>sq([q*2.4,-4,e/2+5.6],[q*2.4,-7,e/2+5.6],.9,WH,.1));b(0,-1.2,e/2+6.4,3,2,1,INK);b(0,-1,-6,15,14,6,'#6b5779')}})},
 aurea(){return beast({w:11,h:12,l:25,leg:12,c:WH,neck:[12,5],head:[8.4,9,9],sn:[6.4,6,6],ear:[2,4],lw:3.6,barda:GOLD,trim:RED,tail:tail('#e9d3b5',4,-11,2.4,1.2),face:(a,h,e)=>{b(0,2.4,e/2+.8,6,5,2,GOLD);b(0,8,0,2,7,9,RED)}})},
 musgo(){const m='#82908a';return beast({w:18,h:15,l:26,leg:8,c:m,neck:[-1,4],head:[13,11,9],sn:[9,6,4],snc:STN,lw:6,eye:T.musgo.eye,hoof:'#5d6b66',tail:tail(m,4,-7,1.6),saddle:'#3f7d34',face:()=>{m2(q=>{sq([q*5,3,0],[q*13,5,0],2.6,STN,2);sq([q*13,5,0],[q*14,13,3],2,STN,.4)});b(0,6,0,12,2.4,8,MOSS)}})},
 escarcha(){return beast({w:18,h:16,l:27,leg:8,c:FUR,neck:[1,4],head:[13,12,10],sn:[7,6,5],ear:[3.4,3.4],lw:6,barda:T.escarcha.c,trim:SI,hoof:'#8fa9bb',face:(a,h,e)=>b(0,.4,e/2+4.6,3,2.4,1,INK),tail:(y,l)=>b(0,y+2,-l/2-1,4,4,3,FUR)})},
 selvana(){const m='#6b4a30';return beast({w:18,h:16,l:26,leg:8,c:m,neck:[1,4],head:[13,12,10],sn:[7,6,5],snc:'#c9a27c',ear:[4,4],lw:6,saddle:'#2f9a62',hoof:'#3d2a1a',face:(a,h,e)=>{b(0,.4,e/2+4.6,3,2.4,1,INK);m2(q=>{sq([q*4,6,-1],[q*9,14,-2],1.3,'#b9ffd8',.3,1);sq([q*6.4,10,-1.6],[q*12,12,0],1,'#b9ffd8',.2,1)})},tail:(y,l)=>[[-5,8,2],[4,9,-4],[0,9,-8]].forEach(q=>b(q[0],y+q[1],q[2],6,4,6,'#4fbf7d'))})}};
/* ======= MÁQUINAS ======= */
let wheel=(x,y,z,r,c=WD)=>{for(let i=0;i<4;i++)at({p:[x,y,z],rx:i*.785},()=>b(0,0,0,2.4,r*2,r*.8,i%2?mix(c,-.15):c,{raw:1}));b(x*1.1,y,z,1.6,3,3,GOLD)};
let crew=(t,p,h='g',k)=>at({p,k:k||CK},()=>human(t,{bw:10,bh:9,bd:8,leg:6,head:h,L:[2,.7,5],R:[2,.7,5],deco:EMB[t]}));
const MACH={
 marea(){b(0,8,0,16,4,26,'#9a6232');m2(q=>[9,-9].forEach(z=>wheel(q*9.4,6,z,6)));b(0,14,-2,13,9,14,'#f4d9b8');[-1,0,1].forEach(i=>b(i*4,14,5.2,1.4,8,1,T.marea.c));at({p:[0,20,2],rx:-.5},()=>{sq([0,0,-6],[0,0,18],4.4,DS,5.6);b(0,0,18.6,8,8,1,INK,{raw:1})});crew('marea',[14,0,-10],'s')},
 colmillo(){m2(q=>{b(q*8,8,0,3,3.4,30,WD);[10,-10].forEach(z=>wheel(q*11,6,z,6.4,'#a5653a'));sq([q*8,9,2],[q*3,24,4],1.8,WD);sq([q*8,9,8],[q*3,24,4],1.8,WD);sq([q*8,10,14],[q*10,16,24],2.2,BONE,.2)});b(0,24,4,12,3.4,3.4,'#6b4226');at({p:[0,20,2],rx:-.6},()=>{sq([0,-12,0],[0,24,0],1.8,WD);b(0,26,0,10,4,9,BONE);b(0,30,0,8,7,8,'#d9632b')});crew('colmillo',[15,0,-6],'m')},
 aurea(){b(0,8,0,16,4,28,'#8a5a31');m2(q=>{[10,-10].forEach(z=>wheel(q*9.6,6.4,z,6.4,GOLD));b(q*6,18,3,2.6,18,3.4,WH);b(q*6,28,3,4,2.4,5,GOLD)});b(0,29,3,15,3,3,RED);at({p:[0,14,2],rx:-.75},()=>{sq([0,-4,0],[0,26,0],1.8,WD);b(0,27,0,9,3,9,GOLD);b(0,31,0,7,6,7,STN)});b(0,13,-12,12,6,3,RED);crew('aurea',[15,0,-6],'a')},
 abaco(){[[1,12],[1,0],[1,-12],[-1,12],[-1,0],[-1,-12]].forEach(([q,z])=>{sq([q*6,12,z*.6],[q*14,16,z],1.5,DS);sq([q*14,16,z],[q*18,1,z*1.15],1.5,DS,.6)});b(0,13,0,14,9,22,BR);b(0,14,11.6,10,5,2,INK,{raw:1});m2(q=>b(q*3,14.6,12.8,2.4,2,.6,T.abaco.eye,{raw:1,glow:1}));m2(q=>{sq([q*5,12,11],[q*11,12,19],1.7,DS);b(q*10,12,22,4,4,6,T.abaco.c)});[[17,-10],[25,-12],[32,-8]].forEach(([y,z],i)=>b(0,y,z,8-i,8,8-i,i%2?DS:BR));b(0,34,0,3,3,20,WD);b(0,35,5,20,2.4,2.4,T.abaco.c);sq([0,36,4],[0,36,20],1.8,SI,.1)},
 cefira(){b(0,9,0,17,5,24,WH);[[-7,5,8],[7,4,9],[0,4,-9],[-7,5,-7],[8,5,-6],[0,3,3]].forEach((q,i)=>b(...q,11,7,11,i%2?'#e9e2f7':WH));m2(q=>{sq([q*6,11,2],[q*6,27,2],1.8,GOLD);at({p:[q*8,14,-4]},()=>wing(q,16,T.cefira.c,'#c9b2ee'))});b(0,27,2,14,3,3,GOLD);at({p:[0,18,2],rx:-.55},()=>{sq([0,-6,0],[0,20,0],1.6,WH);b(0,22,0,8,8,8,'#ffe27a',{glow:1})})},
 musgo(){b(0,8,0,20,10,24,'#82908a');b(0,13.6,0,21,2.4,25,MOSS);m2(q=>{b(q*8,3,8,6,6,6,'#5d6b66');b(q*8,3,-8,6,6,6,'#5d6b66');sq([q*8,14,3],[q*11,32,2],2.4,'#7a5636',1.4);b(q*11,33,2,7,5,7,'#4d8f3a')});m2(q=>sq([q*11,30,2],[0,20,-10],.9,'#5fa845'));b(0,21,-10,9,9,9,STN);eyes('musgo',9,12.2,4)},
 selvana(){b(0,5,0,15,6,24,'#7a5636');m2(q=>[9,-9].forEach(z=>{sq([q*6,6,z],[q*12,1,z*1.2],1.8,'#5b3f27',.8)}));sq([0,7,-6],[0,20,-9],3.2,'#7a5636',2.6);sq([0,20,-9],[0,31,-2],2.6,'#7a5636',2.2);[[-1,0],[1,0],[0,1],[0,-1]].forEach(q=>at({p:[q[0]*5,34+q[1]*5,2]},()=>b(0,0,0,8,8,4,'#ff9ac4')));b(0,34,4,8,8,7,'#4fbf7d');b(0,34,8,5,5,2,INK,{raw:1});b(-6,12,-3,8,3,8,'#4fbf7d');b(6,17,-7,7,3,7,'#2f9a62');crew('selvana',[13,0,-4],'g')}};

const HK=()=>1+(P.head-1)*.65; // cabeza de los gigantes según estilo
const SUP={
 morsa(){const m='#a47c72',k='#7d5a52';b(0,9,-13,22,16,22,m,{tx:.85});b(0,5,-28,12,8,10,k);m2(q=>at({p:[q*7,2.4,-36],ry:q*.5},()=>b(0,0,0,9,3,11,k)));b(0,19,1,24,30,18,m,{tx:.8});b(0,17,10.4,15,20,2,'#c9a598');m2(q=>at({p:[q*13,12,6],rz:q*.35,rx:.3},()=>b(0,-4,2,6,16,9,k)));b(0,29,1,22,4,19,T.marea.c);m2(q=>b(q*11,33,1,8,4,10,GOLD));at({p:[0,40,6],k:HK()},()=>{b(0,0,0,18,15,15,m);m2(q=>{b(q*4.2,-3,8.6,7.6,6.6,4,'#d9b7a6');sq([q*4.4,-6,9.6],[q*5,-20,11.6],1.9,BONE,.4)});b(0,.6,9.6,4,3,3,INK);eyes('marea',3.6,7.6,5);b(0,8,0,20,3,17,'#173d57');b(0,12,-1,17,6,14,'#173d57',{tx:1.2});b(0,11,7.4,5,5,1.4,GOLD)});at({p:[17,18,12],rx:.5,rz:-.3},()=>GRT.marea())},
 mamut(){const m='#9a5f38',k='#754526';[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{b(q*9,9,s*11-2,9,19,9,k);b(q*9,1.6,s*11-1,10,3,10,BONE)});b(0,27,-2,28,22,34,m,{tx:.85});m2(q=>b(q*13.6,17,-2,2,6,30,k));b(0,39,-6,21,4,18,T.colmillo.c);m2(q=>b(q*14.2,30,-6,1.6,16,16,T.colmillo.c));b(0,42,-6,17,3,14,WD);m2(q=>[-12,0].forEach(z=>sq([q*7,43,z],[q*7,53,z],1,WD)));b(0,54,-6,19,3,17,'#c23a1c',{tx:.6,tz:.6});crew('colmillo',[0,43,-4],'a',.72);at({p:[0,33,19],k:HK()},()=>{b(0,0,0,18,17,13,m);b(0,10,-1,11,5,10,k);eyes('colmillo',1.6,6.6,5.4,'#1d1626');m2(q=>{at({p:[q*10,1,-2],ry:q*-.4},()=>b(q*3,0,0,9,14,2.4,k));sq([q*5.4,-6,6],[q*9,-16,13],2.1,BONE,1.8);sq([q*9,-16,13],[q*7,-12,23],1.8,BONE,.3)});sq([0,-3,7],[0,-15,11],3.6,m,3);sq([0,-15,11],[0,-24,15],3,m,2.2)})},
 conde(){const m=T.vispera.c2,c=T.vispera.c;m2(q=>{sq([q*6,19,0],[q*8,9,4],4,m,3);sq([q*8,9,4],[q*8,2,-1],3,m,2.2);b(q*8,1.4,2,8,3,10,INK);[-2,0,2].forEach(i=>sq([q*8+i,1.4,7],[q*8+i,.6,10],.8,BONE,.1))});b(0,29,0,20,24,13,m,{tx:1.35});b(0,28,7,11,20,1.6,'#6b4a78',{tx:1.2});m2(q=>{sq([q*13,38,0],[q*20,28,5],3.6,m,3);sq([q*20,28,5],[q*19,17,13],3,m,3.4);[-2,0,2].forEach(i=>sq([q*19+i,16,14],[q*19+i*1.3,10,18],.9,BONE,.1));at({p:[q*8,38,-7],ry:q*.35},()=>{sq([0,0,0],[q*14,22,-1],2,m,1.5);sq([q*14,22,-1],[q*34,16,-1],1.5,m,.5);slab([[0,0],[q*14,22],[q*22,20],[q*18,-4]],-1.6,1.2,'#8a2a4c');slab([[q*14,22],[q*34,16],[q*30,2],[q*24,6],[q*18,-4]],-1.4,1.2,c)})});b(0,42,0,24,5,14,'#6b4a78',{tx:.7});at({p:[0,50,3],k:HK()},()=>{b(0,0,0,15,13,13,m);b(0,-3,7.4,9,6,4,'#6b4a78');b(0,-1,9.6,3,2,1,INK);fangs(-5.6,9,3);eyes('vispera',2,6.7,4);m2(q=>{b(q*5.6,11,-1,6,12,3,m,{tx:.15});b(q*5.6,10,.8,3,7,.6,c,{tx:.2,raw:1})})})},
 centurion(){const m='#e0a83e',k='#b98420';[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{b(q*8,9,s*12,7.6,18,7.6,k);b(q*8,1.8,s*12+1.6,9,3.6,10,m)});b(0,23,-1,21,16,32,m,{tx:.9});b(0,27,-3,23,10,20,RED);b(0,22,-3,23.6,2,20.6,GOLD);sq([0,27,-16],[0,33,-28],2,m,1.4);b(0,34,-30,6,7,6,'#8f2a22');sq([7,31,-6],[7,60,-8],1.3,WD);b(7,54,-14,1.6,12,13,RED);b(7,62,-8,5,4,5,GOLD);at({p:[0,35,18],k:HK()},()=>{b(0,0,-5,29,28,6,'#8f2a22');b(0,0,-1.6,24,24,6,RED);b(0,0,3,15,14,12,m);b(0,-3.4,10,9,7,5,'#fbe6b4');b(0,-.8,12.6,4,2.6,1.4,INK);b(0,-6.4,10,7,2,5,'#7a1f2b');fangs(-5,12.7,2.4);eyes('aurea',2.6,9.2,4);b(0,8,4,17,3,12,GOLD);[-6,0,6].forEach(x=>sq([x,9,8],[x,14,8],1.6,GOLD,.1))})},
 automata(){const c=T.abaco.c;m2(q=>{b(q*8,9,0,7,14,8,DS);b(q*8,2.4,2,11,5,15,BR);b(q*8,12,4.6,5,5,2,GOLD)});b(0,20,0,18,6,12,DS);b(0,34,0,29,22,19,BR);b(0,34,10,17,14,1.6,INK,{raw:1});b(0,34,11,11,8,1.4,'#ff8a2b',{raw:1,glow:1});[-3,0,3].forEach(x=>b(x,34,12,1.2,14,1,DS,{raw:1}));b(0,24.6,0,30,3,20,c);m2(q=>{b(q*18.5,42,0,11,10,13,c);b(q*8,49,-8,5,12,5,DS);b(q*8,55.6,-8,6.4,2,6.4,INK)});sq([-20,38,0],[-23,24,4],3,DS);b(-23,20,6,9,9,9,BR);[-3,0,3].forEach(i=>b(-23+i,14,8,2,5,3,DS));sq([20,38,0],[22,28,5],3.4,DS);b(22,27,14,9,9,18,c);b(22,27,24,6,6,3,INK);b(22,27,25.6,4,4,.6,T.abaco.eye,{raw:1,glow:1});at({p:[0,51,2],k:HK()},()=>{b(0,0,0,14,11,12,'#d9ab5f');b(0,.6,6.4,11,5,.8,INK,{raw:1});eyes('abaco',.6,7,3);b(0,-4,6.6,8,2,1,DS);sq([0,5,0],[0,11,0],.8,DS);b(0,12,0,3.4,3.4,3.4,'#ff6a4d',{glow:1})})},
 tormenta(){const m='#6a55c4',l='#cfe3ff';b(0,28,-2,15,14,25,m,{tx:.9});b(0,23.4,0,12,6,22,l);m2(q=>{sq([q*4,21,2],[q*5,13,5],1.6,'#f5a623');[-2,0,2].forEach(i=>sq([q*5,13,5],[q*5+i,8,9],1,'#f5a623',.3));at({p:[q*7,32,0],ry:q*.2},()=>{at({rz:q*.5},()=>{b(q*9,0,0,20,3.4,16,m);b(q*9,-.6,-9,18,2,8,l);at({p:[q*18,0,0],rz:q*-.35},()=>{b(q*9,0,-1,20,3,13,'#9a62d8');[0,1,2].forEach(i=>b(q*(5+i*6),-.4,-10-(2-i),5,1.8,9,i%2?l:WH));b(q*21,0,-1,6,2,8,'#ffe27a',{glow:1})})})})});[-1,0,1].forEach(i=>at({p:[i*4,29,-14],ry:-i*.3},()=>b(0,0,-7,5,2,16,i?'#9a62d8':'#ffe27a',{glow:i?0:1})));at({p:[0,39,12],k:HK()},()=>{b(0,0,0,11,11,11,m);b(0,-1.6,1.2,11.6,4,10.6,l);sq([0,-1,6],[0,-4,14],2.8,'#f5a623',.3);eyes('cefira',1.8,5.7,3.2);[-1,0,1].forEach(i=>sq([i*2,5,-1],[i*5,15-Math.abs(i)*2,-6],1.7,'#ffe27a',.1,1))});[[-13,8,4],[11,12,-6]].forEach(q=>{sq(q,[q[0]+3,q[1]-5,q[2]],1,'#ffe27a',.8,1);sq([q[0]+3,q[1]-5,q[2]],[q[0],q[1]-9,q[2]+1],.9,'#ffe27a',.1,1)})},
 monolito(){const m=STN,k='#76837c';m2(q=>{b(q*9,8,0,12,17,13,k,{tx:.85});b(q*9,1.6,2,14,4,17,'#5d6b66');b(q*24,37,0,13,14,14,k);b(q*25,37+8,0,14,3,15,MOSS);b(q*26,25,3,8,14,9,m);b(q*26.5,12,6,14,14,14,k)});b(0,33,0,31,32,21,m,{tx:1.12});b(0,34,11.4,3,20,1,'#7ef0c8',{raw:1,glow:1});m2(q=>{at({p:[q*6,38,11.6],rz:q*.8},()=>b(0,0,0,2.4,11,1,'#7ef0c8',{raw:1,glow:1}));at({p:[q*5,27,11.4],rz:q*-.8},()=>b(0,0,0,2.4,9,1,'#7ef0c8',{raw:1,glow:1}))});b(0,50,-1,34,4,21,MOSS);at({p:[0,54,6],k:HK()},()=>{b(0,0,0,15,12,12,k);b(0,4,2,16,4,13,m);eyes('musgo',0,6.2,3.8);b(0,7,-1,15,3,11,MOSS)});sq([-9,51,-4],[-10,63,-5],1.7,'#7a5636',1);b(-10,65,-5,11,8,10,'#4d8f3a');b(-7,70,-4,6,4,6,'#5fa845')},
 hidra(){const m='#5f9a35',k='#44752a';[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{b(q*10,5,s*8-4,9,11,9,k);b(q*10,1.4,s*8-1,10,3,11,k)});b(0,15,-4,25,15,26,m,{tx:.85});b(0,11,9.4,16,9,2,'#dff0a8');[0,1,2].forEach(i=>b(0,24,-1-i*7,4,5,5,T.cienaga.c2,{tx:.3,tz:.4}));sq([0,14,-15],[0,6,-33],5,m,.7);const hd=(x,y,z,ry,k2)=>at({p:[x,y,z],ry,k:k2*HK()},()=>{b(0,0,2,11,7,14,m);b(0,-4.4,2,9,3,12,'#a7cf5c');b(0,5,-3,3,4,7,T.cienaga.c2,{tx:.4});m2(q=>{b(q*4.4,4.6,1,3,3,4,m);sq([q*3.4,-1,9],[q*3.4,-5.6,9.4],.9,WH,.1)});eyes('cienaga',4.4,3.3,4.4,INK,.8);sq([0,-3,9],[0,-5,17],.8,'#ff6fa0',1.3)});sq([0,20,6],[0,36,3],4.4,m,3.6);sq([0,36,3],[0,49,8],3.6,m,3);hd(0,52,9,0,1);sq([-7,19,6],[-17,30,6],3.8,m,3.2);sq([-17,30,6],[-18,38,12],3.2,m,2.8);hd(-18,40,14,-.4,.85);sq([7,19,6],[17,27,9],3.8,m,3.2);sq([17,27,9],[19,33,15],3.2,m,2.8);hd(19,35,17,.45,.85)},
 grifoReal(){const m='#dceaf6',k='#8fb8d8',d='#4f86b3';[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{sq([q*7,18,s*9-2],[q*9,3,s*9],3.4,k,2.6);b(q*9,1.6,s*9+2,8,3.4,9,d)});b(0,23,-1,18,16,27,m,{tx:.85});b(0,18,1,14,7,26,WH);[0,1,2,3].forEach(i=>sq([0,30,8-i*6],[0,38,5-i*6],2.2,ICE,.1,1));sq([0,24,-13],[0,17,-26],5,m,3);sq([0,17,-26],[-6,20,-37],3,m,.6);sq([-5,20,-35],[-7,27,-40],3,ICE,.1,1);m2(q=>at({p:[q*7,31,-3],ry:q*.3},()=>{sq([0,0,0],[q*13,25,-2],2,d,1.6);sq([q*13,25,-2],[q*33,19,-2],1.6,d,.4);slab([[0,0],[q*13,25],[q*20,23],[q*17,-2]],-2.4,1.3,k);slab([[q*13,25],[q*33,19],[q*30,6],[q*24,9],[q*17,-2]],-2.4,1.3,'#b9d9ee')}));sq([0,28,11],[0,43,15],4.6,m,3.6);at({p:[0,47,17],k:HK()},()=>{b(0,0,0,12,10,12,m);b(0,-1,10,9,5,12,m);b(0,-5.4,9,7.6,2,11,k);b(0,2.2,14,6,2,3,m);m2(q=>{sq([q*4,4,-3],[q*7,9,-12],2.4,d,1.6);sq([q*7,9,-12],[q*8,17,-16],1.6,d,.1);b(q*5.6,3,2,3,3,6,d);b(q*2,.6,16,1.4,1.4,.5,INK,{raw:1});sq([q*3.4,-3.4,15],[q*3.4,-6.6,15],.8,WH,.1);b(q*7,-2,-3,3,7,5,FUR)});eyes('escarcha',2,6.2,3.6);sq([0,4,2],[0,13,-2],2,ICE,.1,1)})},
 cangrejo(){const m='#e5527f',k='#b83c64';m2(q=>{[0,1,2].forEach(i=>{const z=2-i*9;sq([q*15,17,z],[q*(29-i),23,z-1],2.6,k,2.2);sq([q*(29-i),23,z-1],[q*(33-i),0,z*1.3],2.2,k,.6)});sq([q*13,20,9],[q*24,25,15],3.6,k,3);at({p:[q*25,31,19],ry:q*-.35,k:q>0?1.25:1},()=>{b(0,0,0,13,12,13,m);b(-3.6,11,3,5,13,9,m,{tx:.35,tz:.5});b(4,9.4,3,4,11,8,'#ff9ab4',{tx:.35,tz:.5})})});b(0,17,-5,34,14,27,m,{tx:.8,tz:.85});b(0,11,-4,30,5,26,'#ffd0a0');b(0,26,-8,22,6,17,k,{tx:.8});[[-8,30,-9,'#ff9a5e'],[7,31,-12,'#17aab0'],[1,31,-5,'#ffd34d']].forEach(q=>sq([q[0],q[1]-3,q[2]],[q[0]*1.2,q[1]+7,q[2]],2,q[3],1.4));const e=HK();m2(q=>{sq([q*5,22,7],[q*6,30+4*e,10],1.8,k);b(q*6,32+5*e,10,6.4*e,6.4*e,6*e,WH);b(q*6,32+5*e,10+3.2*e,3*e,4*e,.6,P.eye==='slit'||P.eye==='carved'?T.abisal.eye:INK,{raw:1,glow:P.eye==='slit'||P.eye==='carved'?1:0})});b(0,14,9.6,10,2.4,1,'#7a1f3b',{raw:1});m2(q=>b(q*4,11.4,10,3,4,2,'#ff9ab4'))},
 semilla(){b(0,2,0,24,4,24,'#6b4a30',{tx:.8,tz:.8});m2(q=>{sq([q*8,4,4],[q*17,1,11],2.2,'#7a5636',.5);sq([q*8,4,-4],[q*16,1,-10],2.2,'#7a5636',.5)});b(0,10,0,18,12,18,'#8a5f3a',{tx:1.2,tz:1.2});b(0,23,0,21,14,21,'#a5743f',{tx:.7,tz:.7});b(0,32,0,14,6,14,'#a5743f',{tx:.4,tz:.4});b(0,20,11,2.6,13,1,'#b9ffd8',{raw:1,glow:1});b(3,25,10.6,2,6,1,'#b9ffd8',{raw:1,glow:1});sq([0,34,0],[0,41,0],1.4,'#4fbf7d',1);m2(q=>at({p:[0,41,0],rz:q*-.9},()=>b(0,5,0,6,11,2,'#4fbf7d',{tx:.3})));eyes('selvana',15,10.6,5,'#3d2a1a')},
 brote(){m2(q=>{b(q*6,6,0,7,13,8,'#7a5636');b(q*6.4,1.4,2,10,3,13,'#5b3f27')});b(0,22,0,20,20,15,'#8a6340',{tx:1.15});b(0,22,8.4,8,10,1.4,'#b9ffd8',{raw:1,glow:1});m2(q=>{sq([q*12,29,0],[q*19,19,5],3.2,'#7a5636',2.8);b(q*19.6,16,7,8,8,8,'#4fbf7d');b(q*12,32,0,9,5,11,'#2f9a62')});at({p:[0,39,2],k:HK()},()=>{b(0,0,0,15,13,13,'#a5743f');eyes('selvana',0,6.6,3.8);b(0,7,0,17,4,15,'#2f9a62');sq([0,8,0],[0,14,0],1.2,'#4fbf7d');m2(q=>at({p:[0,14,0],rz:q*-.8},()=>b(0,4,0,5,9,2,'#7fe0a4',{tx:.3})))})},
 ent(){const m='#6b4a30',l='#8a6340';m2(q=>{b(q*9,10,0,10,21,11,m);[[8,8],[-2,10],[8,-8]].forEach(r=>sq([q*9,4,0],[q*(9+r[0]),0,r[1]],3.4,m,.7))});b(0,34,0,25,30,18,l,{tx:1.2});[-7,0,7].forEach(x=>b(x,32,9.8,1.8,24,1,m,{raw:1}));b(0,34,10.4,9,9,1.2,'#b9ffd8',{raw:1,glow:1});sq([-15,44,0],[-25,33,5],4.4,m,3.8);sq([-25,33,5],[-25,17,11],3.8,m,4.4);[-3,0,3].forEach(i=>sq([-25+i,16,12],[-25+i*1.8,7,15],1.4,m,.3));sq([15,44,0],[26,51,3],4.4,m,3.8);sq([26,51,3],[28,65,8],3.8,m,3.6);[-3,0,3].forEach(i=>sq([28+i,66,8],[28+i*2,75,9],1.4,m,.3));b(-16,51,0,13,7,14,'#2f9a62');b(16,53,-3,12,7,12,'#4fbf7d');at({p:[0,55,4],k:HK()},()=>{b(0,0,0,16,14,13,l);b(0,-7,5,10,10,4,'#4fbf7d',{tx:1.4});eyes('selvana',1.4,6.6,4);b(0,5,6.6,14,2,2,m);b(0,9,-1,20,6,17,'#2f9a62');b(0,14,-2,14,6,13,'#4fbf7d');m2(q=>{sq([q*6,10,0],[q*14,20,-2],1.8,m,1);sq([q*11,16,-1],[q*18,18,0],1.2,m,.3)});b(6,16,3,3,3,3,'#ff9ac4');b(-5,14,6,3,3,3,'#ff9ac4')})}};
/* ======= TROPAS ======= */
const TH=(t,z)=>at({p:[0,0,0]},z);
const R0={
 guerrero:t=>human(t,{bw:12,bh:10,bd:8,leg:7,step:2.6,lean:.1,turn:-.12,ak:1.15,head:'g',R:[5,1.05,1,{rz:-.28,rx:-.75}],wR:MEL[t],L:[3.4,.45,4],pad:t==='colmillo'||t==='abisal'?5:0,spk:t==='colmillo'?BONE:0,deco:EMB[t],hand:t==='abaco'?LE:0}),
 arquero:t=>human(t,{bw:9,bh:10.5,bd:7,leg:9,step:-2,turn:.35,head:'a',L:[2.6,.72,9,{rx:t==='colmillo'?-.12:0}],wL:RAN[t],R:[1.4,.74,4],deco:both(quiver(t==='musgo'?'#7a5636':LE),t==='cefira'||t==='colmillo'?cape(t==='cefira'?'#7b48b8':'#6d5c4c',10,12,.35):null,EMB[t])}),
 defensor:t=>human(t,{bw:17,bh:13,bd:12,leg:4.5,wide:1,ak:1.5,head:'d',sunk:2,c:ARMOR[t],c2:T[t].c,ac:mix(ARMOR[t],-.25),hand:mix(ARMOR[t],-.35),pad:9,spk:t==='colmillo'||t==='abisal'?BONE:0,L:[0,.42,11,{ry:-.12}],wL:SHI[t],R:[2.4,.35,3],wR:t==='musgo'||t==='cienaga'?null:()=>{haft(-10,26);sq([0,26,0],[0,35,0],2.3,t==='aurea'?GOLD:SI,.1)},deco:(w,s,d)=>{b(0,s*.62,d*.53,w*.5,s*.5,1.4,T[t].c);if(t==='cienaga'){b(0,s*.5,-d*.75,w*1.3,s*1.25,7,'#6b5427');b(0,s*.5,-d*.75-4,w*.9,s*.8,3,'#8a6f3a')}}}),
 espadachin:t=>human(t,{bw:12,bh:13,bd:8.6,leg:10.5,step:1.6,turn:-.1,head:'e',c:t==='vispera'?'#35203f':t==='cefira'?SI:T[t].c,lc:mix(ARMOR[t],-.3),ac:ARMOR[t],hand:ARMOR[t],pad:6,R:[4.8,.6,4,{rz:-.22,rx:-.85}],wR:GRT[t],L:[2.4,.38,3],deco:both(cape({marea:'#173d57',colmillo:'#5c3018',vispera:'#7a1f45',abaco:T.abaco.c,cefira:'#7b48b8',escarcha:'#2f6f9c',abisal:'#b83c64',musgo:'#3f7d34'}[t],14,20),EMB[t])}),
 monje:t=>human(t,{robe:1,noleg:1,leg:0,bw:10,bh:13,bd:9,head:'m',c:{marea:'#1c7f93',colmillo:'#8a5a3a',vispera:'#5d1f42',aurea:'#fbf6ea',abaco:'#e9eef5',cefira:'#fff3d6',musgo:'#4d6a4a',cienaga:'#5a3d6b',escarcha:'#dff1fb',abisal:'#6a3f9a',selvana:'#e889b4'}[t],sash:{aurea:RED,abaco:T.abaco.c,cefira:T.cefira.c}[t]||T[t].c,ac:{aurea:'#e9dfc8',abaco:'#cbd5e2',cefira:'#e9dcb8'}[t],R:[4.6,.68,4],wR:STF[t],L:[5.4,.82,5],deco:(w,s)=>{b(-w*1.15,s*1.15,5,3.4,3.4,3.4,T[t].eye,{glow:1})}}),
 espia:t=>human(t,{bw:10,bh:10.5,bd:7.4,leg:7.6,step:3.4,lean:.2,turn:-.15,head:'s',hk:.92,hz:1.5,c:{marea:'#173d57',colmillo:'#6b4226',vispera:'#231530',aurea:'#7a1f1f',abaco:'#26324f',cefira:'#3a2a52',musgo:'#3f7d34',cienaga:'#2e6e50',escarcha:FUR,abisal:'#22403d',selvana:'#1f5f40'}[t],lc:INK,R:[5.4,.75,2,{rx:-.9,rz:-.6}],wR:()=>dagger(t==='cienaga'||t==='abisal'?'#8df04a':SI),L:[4.6,.6,6,{rx:.35,rz:.5}],wL:()=>dagger(t==='cienaga'||t==='abisal'?'#8df04a':SI),deco:(w,s,d)=>{if(t==='musgo')[[0,3],[-4,6],[4,7]].forEach(q=>b(q[0],q[1],-d*.6,7,6,5,'#5fa845'));else at({p:[0,s-1,-d*.5],rx:.35},()=>b(0,-7,0,12,15,1.6,mix(T[t].c,-.35),{tx:.6,raw:1}));at({p:[2,s,-d*.5],rx:-1.1,ry:.3},()=>b(0,-6,0,3,13,1.4,T[t].c,{raw:1}))}}),
 jinete:t=>{const y=LIGHT_[t]();const z={marea:-2,colmillo:-3,vispera:-2,aurea:-2,abaco:-1,cefira:-1,musgo:-3,escarcha:-2,selvana:-1}[t];rider(t,y,z,0,spear(t==='colmillo'?BONE:t==='escarcha'?ICE:SI))},
 caballero:t=>{const y=HEAVY[t]();rider(t,y,t==='marea'?-3:-2,1,lance(t==='colmillo'?BONE:SI,T[t].c),()=>at({k:.6,p:[-2,0,2],ry:-.6},()=>SHI[t]()))},
 catapulta:t=>MACH[t]()};
const SPEC={
 nutriero:t=>R0.jinete(t),raptor:t=>R0.jinete(t),escorpion:t=>MACH.abaco(),arquera:null,
 murcielago:()=>{at({p:[0,9,0]},()=>{m2(q=>at({p:[q*4,14,-5],ry:q*.35},()=>{sq([0,0,0],[q*9,13,-1],1.3,T.vispera.c2);sq([q*9,13,-1],[q*24,10,-1],1.1,T.vispera.c2,.3);slab([[0,0],[q*9,13],[q*24,10],[q*21,1],[q*16,4],[q*12,-5],[q*7,-1]],-1.4,1,T.vispera.c)}));human('vispera',{bw:9,bh:10,bd:7,leg:6,step:-2,turn:.3,lc:T.vispera.c2,head:'a',L:[2.6,.7,8],wL:RAN.vispera,R:[1.4,.7,4],deco:EMB.vispera})})},
 legionario:t=>human('aurea',{bw:13.5,bh:13,bd:9.6,leg:9,step:1.4,head:'e',c:RED,lc:'#dba27a',ac:GOLD,pad:7,pc:SI,L:[1.6,.52,9,{ry:-.15}],wL:()=>at({k:.86},()=>SHI.aurea()),R:[3.6,.5,5,{rx:.5,rz:-.35}],wR:()=>{haft(-3,2,WD);b(0,2,0,6,2,3,GOLD);sq([0,3,0],[0,15,0],2.3,SI,2);sq([0,15,0],[0,20,0],2,SI,.1)},deco:both((w,s,d)=>{[.25,.5,.75].forEach(k=>b(0,s*k,0,w*1.06,2.4,d*1.08,SI));},EMB.aurea,cape('#8f1f1c',15,20))}),
 rodante:()=>{const R=15;for(let i=0;i<4;i++)at({p:[0,R,0],rx:i*.785},()=>b(0,0,0,12+(i%2),R*2,R*.83,i%2?BR:'#a87631',{raw:1}));m2(q=>{b(q*8,R,0,5,17,17,DS);b(q*11,R,0,2,10,10,T.abaco.c);b(q*12.2,R,0,1,5,5,'#ff5a2b',{raw:1,glow:1})});for(let i=0;i<8;i++)at({p:[0,R,0],rx:i*.785},()=>sq([0,R-1,0],[0,R+4,0],2,DS,.3));at({p:[0,R,R*.93],rx:0},()=>{b(0,2,0,10,6,2,INK,{raw:1});m2(q=>b(q*2.6,2.4,1.2,3,3,.6,'#ff5a2b',{raw:1,glow:1}))});sq([0,R*2,-3],[2,R*2+8,-6],1.1,'#5d4a2e');b(2,R*2+10,-6,4.6,4.6,4.6,'#ffb02e',{glow:1})},
 grifo:()=>{const m='#d9a95a';at({p:[0,3,0]},()=>{const y=beast({w:12,h:11,l:23,leg:10,c:m,neck:[8,3],head:[10,9.6,9],hk:1,lw:3.6,hoof:'#f5a623',run:2,tail:(y,l)=>{sq([0,y+1,-l/2],[0,y+5,-l/2-12],1.3,m);b(0,y+6,-l/2-13,4,5,4,'#8c6328')},face:(a,h,e)=>{b(0,0,-.4,a+1,h+1,e,WH);sq([0,0,e/2],[0,-3.6,e/2+7],2.6,'#f5a623',.4);eyes('cefira',1.6,e/2+.2,3);m2(q=>b(q*3.4,6.4,-2,2.4,5,3,WH,{tx:.2}));b(0,-6,-3,13,10,9,WH)}});m2(q=>at({p:[q*5.5,18,-1],rz:q*.55},()=>{b(q*8,0,0,17,2.6,13,WH);b(q*18,0,-1,13,2.2,11,'#e9e2f7');[0,1,2,3].forEach(i=>b(q*(4+i*6),-.4,-10-i*.6,5,1.6,8,i%2?T.cefira.c:'#c9b2ee'))}));rider('cefira',y,-2,1,lance(SI,T.cefira.c))})},
 canto:()=>{at({p:[0,0,0]},()=>{m2(q=>b(q*5.4,2.4,1,7,5,9,'#76837c'));b(0,15,0,22,20,17,STN,{tx:.85});b(-6,20,7.6,8,6,2,'#b3beb7');b(7,9,7.6,6,6,2,'#82908a');b(0,26,0,20,4,16,MOSS);b(-8,22.6,7,5,5,3,MOSS);at({p:[0,14,0],k:1.15*Math.max(.9,P.head*.95)},()=>eyes('musgo',1,8.6/1.15,4));b(0,10,8.8,8,1.6,.6,'#3b4a42',{raw:1});m2(q=>{b(q*14.5,15,3,6,8,7,'#76837c');b(q*15.4,8.4,5,8,8,8,STN)});sq([4,27,-2],[5,33,-3],.9,'#4d8f3a');b(5,34.6,-3,4.4,3,4.4,'#ffe27a')})},
 dardo:()=>{human('cienaga',{bw:11,bh:8,bd:8,leg:4,step:2,wide:1,c:'#28a0c8',lc:'#1f7fa0',boot:'#ffb02e',hand:'#ffb02e',ac:'#28a0c8',head:'a',hk:1.12,turn:.25,L:[1.4,.86,8],wL:()=>{sq([0,2,-8],[0,2,18],1.5,'#c9b98a');b(0,2,2,3.6,3.6,3,RED);sq([0,2,18],[0,2,24],.9,'#8df04a',.1,1)},R:[2,.8,5],deco:(w,s,d)=>{b(0,s*.5,d*.53,w*.7,s*.8,1,'#ffe9a0',{raw:1});quiver('#6b4a7a')(w,s,d)}})},
 saltarin:()=>{const m='#8bbf3a',k='#5f8a2c';at({p:[0,8,0],rx:-.22},()=>{b(0,7,-2,16,10,20,m,{tz:.85});b(0,4,0,13,5,20,'#e6f0b0');at({p:[0,13,9]},()=>{b(0,0,0,16,8,10,m);b(0,-2,5.2,13,1,.6,INK,{raw:1});m2(q=>b(q*5,5,1,5,5,5,m));eyes('cienaga',5.4,3.8,5)});m2(q=>{sq([q*8,6,-7],[q*13,9,3],3,k,2.6);sq([q*13,9,3],[q*12,-1,-11],2.6,k,1.6);b(q*12,-3,-14,6,2,8,'#ffb02e');sq([q*6,4,7],[q*8,-3,13],1.8,k);b(q*8,-4,14,5,2,5,'#ffb02e')});b(0,13,-4,11,2,9,T.cienaga.c2);rider('cienaga',12,-5,0,()=>at({rx:.6},()=>MEL.cienaga()))})},
 mortero:()=>{b(0,6,0,21,8,24,'#5b4a35');m2(q=>[8,-8].forEach(z=>wheel(q*11.6,5.6,z,5.6,'#6b5a40')));b(0,11,0,18,3,20,'#8bbf3a');at({p:[0,14,2],rx:-.45},()=>{b(0,8,0,16,20,16,'#4a3b48',{tx:1.15,tz:1.15});b(0,18.6,0,20,3,20,'#6b5768');b(0,19.6,0,14,2,14,'#c8e25c',{glow:1});b(0,8,8.8,8,6,1,'#c8e25c',{raw:1,glow:1});[[-3,23,2,4],[3,25,-2,3],[0,29,0,2.4]].forEach(q=>b(q[0],q[1],q[2],q[3],q[3],q[3],'#c8e25c',{glow:1}))});crew('cienaga',[15,0,-7],'m')},
 globo:()=>{const m='#a7c83a';b(0,18,0,27,24,24,m,{tx:.85,tz:.85});b(0,14,11.6,20,14,2,'#f0f3c0');m2(q=>{b(q*9,2.4,7,8,4,11,'#ffb02e');sq([q*12,12,3],[q*17,8,9],2.4,m,1.8);b(q*7,31,5,7,7,7,m)});at({p:[0,31.6,0]},()=>eyes('cienaga',0,8.8,7));b(0,22,12.4,14,1.6,.8,INK,{raw:1});[[-13,24,0],[13,24,0],[0,31,-4],[-7,30,-7],[8,29,-8],[-14,14,-3],[14,14,-3],[0,23,-13]].forEach(q=>{b(q[0],q[1],q[2],5,5,5,T.cienaga.c2);b(q[0]*1.16,q[1]+(Math.abs(q[0])<9?2.8:0),q[2]*1.16,2.6,2.6,2.6,'#e88cff',{glow:1})});b(4,31,8.6,0,0,0,INK)},
 helador:()=>human('escarcha',{bw:13,bh:12,bd:9.6,leg:5,step:1,head:'h',c:'#2f6f9c',c2:ICE,hand:ICE,ak:1.35,R:[5.4,.95,6,{rz:-.3}],wR:()=>{b(0,2,0,8,8,8,'#e2f7ff',{glow:1});for(let i=0;i<4;i++){const a=i*1.57;sq([Math.cos(a)*3,2,Math.sin(a)*3],[Math.cos(a)*10,4,Math.sin(a)*10],1.5,ICE,.1,1)}},L:[5.4,.95,6,{rz:.3}],wL:()=>sq([0,0,0],[0,16,0],3,ICE,.1,1),deco:(w,s,d)=>{EMB.escarcha(w,s,d);[-7,0,7].forEach((x,i)=>sq([x*1.3,-3,9],[x*1.6,3+i%2*2,11],2,ICE,.1,1));cape('#4aa8e0',14,14)(w,s,d)},pad:6}),
 trineo:()=>{m2(q=>{b(q*8,1.2,-2,2.4,2,34,SI);sq([q*8,1.4,15],[q*8,8,20],1.2,SI,.9);[-10,6].forEach(z=>sq([q*8,2,z],[q*7,8,z],1.2,WD))});b(0,9.4,-3,18,3,26,'#8a5a31');m2(q=>b(q*8.6,13,-4,2,7,24,T.escarcha.c));b(0,14,-16,18,14,2.4,T.escarcha.c);b(0,13,9,17,8,3,T.escarcha.c);m2(q=>sq([q*5,12,10],[q*6,11,25],2,ICE,.1,1));b(0,11.6,-9,15,3,9,FUR);at({p:[0,11,-4],k:1},()=>human('escarcha',{bw:12,bh:11,bd:9,leg:4,head:'e',pad:6,ac:ARMOR.escarcha,R:[4,.7,5,{rx:.4,rz:-.3}],wR:()=>MEL.escarcha(),L:[3,.6,6],deco:EMB.escarcha}))},
 bastion:()=>{m2(q=>{b(q*13,1.4,0,5,2.6,38,'#3b6f95');sq([q*13,2,18],[q*13,8,23],2.4,'#3b6f95',1.4)});b(0,12,0,28,18,28,ICE);b(0,5,0,30,3,30,FUR);b(0,22,0,30,3,30,'#e2f7ff');[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([q,s])=>{b(q*12,28,s*12,9,14,9,ICE);b(q*12,36,s*12,10.6,3,10.6,FUR);sq([q*12,37,s*12],[q*12,46,s*12],4,T.escarcha.c,.1)});b(0,29,0,14,14,14,'#8cc8ec');b(0,37,0,16,3,16,FUR);sq([0,28,4],[0,30,24],3.4,'#3b6f95',3);sq([0,30,22],[0,31,34],2.4,'#e2f7ff',.1,1);b(0,10,14.6,9,12,1,'#2f5f83',{raw:1});m2(q=>b(q*9,14,14.6,3,4,.8,'#ffe27a',{raw:1,glow:1}));crew('escarcha',[0,38,-1],'g',.7)},
 manta:()=>{const m='#5a4fb0',l='#8f86e0';b(0,8,0,18,5,24,m,{tx:.8});m2(q=>{b(q*13,9,1,12,3.4,18,m);b(q*21,10.6,-1,9,2.6,12,l);b(q*27,12.6,-3,6,2,7,T.abisal.c);sq([q*5,8,12],[q*7,8,19],1.6,m,.8);b(q*6,10.6,10,3,2.4,3,WH);b(q*6,10.8,11.7,1.6,1.8,.5,INK,{raw:1})});b(0,5,0,16,2,22,'#e4e0ff');sq([0,8,-11],[0,12,-33],1.7,m,.2);b(0,2,-1,20,1.6,20,'#a8e6ff',{raw:1});rider('abisal',10,-2,0,()=>at({rx:.7},()=>{haft(-10,18,'#c98a6a');sq([0,18,0],[0,27,0],2,SI,.1)}))},
 arponero:()=>human('abisal',{bw:15,bh:14,bd:11,leg:7,step:2.6,turn:-.1,ak:1.5,head:'g',hk:.95,c:'#4b6f9c',pad:7,pc:BR,ac:'#7fb9e0',R:[5,.95,3,{rx:-.7,rz:-.2}],wR:()=>{b(0,0,-2,6,14,7,DS);sq([0,6,0],[0,24,0],1.7,WD);sq([0,24,0],[0,36,0],3.4,SI,.1);m2(q=>sq([q*2,26,0],[q*6,20,0],1.2,SI,.1))},L:[3,.5,6],wL:()=>{b(0,0,0,7,7,5,'#c9a36a');b(0,0,0,3,9,3,WD)},deco:(w,s,d)=>{b(0,s*.5,d*.55,w*.7,s*.7,1.4,BR);at({p:[0,s*.6,d*.7],rz:.7},()=>b(0,0,0,w*1.1,2.4,1.6,'#c9a36a'));b(0,s*.6,-d*.7,9,13,6,BR)}}),
 calamar:()=>{const m='#f08a5d',k='#c9603a';b(0,1,0,25,1.6,25,'#a8e6ff',{raw:1});for(let i=0;i<6;i++){const a=i*1.047+.3;sq([Math.cos(a)*6,14,Math.sin(a)*6],[Math.cos(a)*13,6,Math.sin(a)*13],2.4,i%2?k:m,2);sq([Math.cos(a)*13,6,Math.sin(a)*13],[Math.cos(a)*17,12,Math.sin(a)*17],2,i%2?k:m,.5)}at({p:[0,19,2],k:HK()},()=>{b(0,0,0,16,12,14,m);eyes('abisal',.6,7.2,4.4,INK,1.2)});b(0,36,-2,15,24,13,m,{tx:.55,tz:.55});b(0,41,-2,28,9,3,k,{tx:.4});[[0,34,5],[-4,29,5.4],[4,38,3.6]].forEach(q=>b(...q,2.6,2.6,2,'#ffc09a'));sq([0,14,8],[0,15,17],2.2,k,2.6);b(0,15,17.4,3.4,3.4,1,'#3a1a4a',{raw:1})},
 tiburon:()=>{const m='#6f8ba0',k='#4f6a7e';b(0,1,0,20,1.6,34,'#a8e6ff',{raw:1});at({p:[0,5,0],rx:-.12},()=>{b(0,12,-3,16,14,28,m,{tx:.75});b(0,6,-2,13,5,28,'#eef4f7');at({p:[0,12,13],k:HK()},()=>{b(0,2,2,14,9,14,m,{tx:.8});b(0,-3.2,3,11,2,11,'#7a1f2b');b(0,-6.4,1,11,4,12,'#eef4f7');[-4,-1.4,1.4,4].forEach(x=>{sq([x,-2,8.6],[x,-4.6,8.8],.9,WH,.1);sq([x*.9,-4.6,7],[x*.9,-2.4,7.2],.8,WH,.1)});eyes('abisal',3.4,9.2,4.4);m2(q=>b(q*6.6,3.4,3,.8,2,3,INK,{raw:1}))});b(0,25,-5,3,16,11,k,{tz:.25});m2(q=>at({p:[q*8,8,2],rz:q*-.4,ry:q*.3},()=>b(q*6,0,-2,14,2.4,8,k)));sq([0,12,-16],[0,13,-26],3.6,m,1.6);b(0,17,-28,2.4,19,6,k)})},
 medusa:()=>{const m='#a77cf2',l='#d9b6ff';b(0,1,0,20,1.4,20,'#a8e6ff',{raw:1});for(let i=0;i<8;i++){const a=i*.785,r=i%2?7:10;sq([Math.cos(a)*r,25,Math.sin(a)*r],[Math.cos(a+.3)*r*1.2,14,Math.sin(a+.3)*r*1.2],1.7,i%2?'#ff9ad8':m,1.4);sq([Math.cos(a+.3)*r*1.2,14,Math.sin(a+.3)*r*1.2],[Math.cos(a)*r,4,Math.sin(a)*r],1.4,i%2?'#ff9ad8':m,.3)}b(0,27,0,30,5,30,l);b(0,34,0,27,11,27,m,{tx:.85,tz:.85});b(0,42,0,19,6,19,m,{tx:.7,tz:.7});b(-5,45,4,6,1.6,6,'#f0e2ff');eyes('abisal',34,13.4,5.4,INK,1.3);[[-17,20,4],[16,16,7]].forEach(q=>{sq(q,[q[0]+4,q[1]-5,q[2]],1.1,'#ffe95a',.9,1);sq([q[0]+4,q[1]-5,q[2]],[q[0],q[1]-10,q[2]+1],1,'#ffe95a',.1,1)})},
 ciervo:()=>{const m='#e2ecff';beast({w:10,h:11,l:23,leg:13,c:m,belly:WH,neck:[12,4],head:[8,8,9],sn:[5.4,5,5],ear:[3,4],lw:3,hoof:'#6f7fd0',run:2.4,eye:P.eye==='slit'||P.eye==='carved'?T.selvana.eye:0,tail:(y,l)=>b(0,y+3,-l/2-1,4,6,4,WH),face:()=>{m2(q=>{sq([q*2.6,4,-1],[q*8,13,-3],1.3,'#c9b6ff',1.2,1);sq([q*8,13,-3],[q*7,23,-1],1.2,'#c9b6ff',.2,1);sq([q*8,13,-3],[q*15,17,-2],1.1,'#c9b6ff',.2,1);sq([q*5,9,-2],[q*4,16,3],1,'#c9b6ff',.2,1)});b(0,2.4,4.7,2.4,3,.8,'#fff3b0',{raw:1,glow:1})}});m2(q=>[[-6,20],[2,17],[7,21]].forEach(r=>b(q*5.2,r[1],r[0],.8,3,3,'#a99cf0',{raw:1,glow:1})));[[-9,1,12],[11,1,4]].forEach(q=>b(q[0],2,q[2],3,3,3,'#ffc2dc',{glow:1}))}};
SPEC.gelido=()=>R0.arquero('escarcha');SPEC.arquera=()=>R0.arquero('selvana');
const NM=k=>window.TRI.UNITS[k].n;
function roster(t){const Q=window.TRI.TRIBES[t];const L=['guerrero','arquero','defensor','jinete','espadachin','catapulta','caballero','monje','espia'].filter(k=>!(Q.sin||[]).includes(k)).map(k=>(Q.rep||{})[k]||k).concat(Q.mas||[]);if(t==='abisal')L.push('calamar','tiburon','medusa');if(t==='selvana')L.push('ciervo','semilla','brote','ent');else L.push(Q.rep.gigante);return L}
function build(st,t,k){return()=>{ST_=P=STYLES[st];at({ry:-Math.PI/4},()=>{const f=SPEC[k]||SUP[k]||R0[k];const sup=SUP[k];const s=sup||['bastion','calamar','tiburon','medusa','globo','rodante','ciervo','canto','saltarin'].includes(k)||/jinete|caball|catap|nutri|rapt|grifo$|escorp|morter|trine|manta/.test(k)?(sup||!/jinete|caball|catap|nutri|rapt|trine|morter|escorp|manta|grifo$/.test(k)?.92:1):st==='cabezon'?1.12:st==='afilado'?1:1.12;at({k:s},()=>f(t))})}}
/* sprite recortado + ancla de los pies */
window.TRIBU=Object.keys(T);window.ROS=roster;window.NM=NM;window.COL=Object.fromEntries(Object.entries(T).map(([k,v])=>[k,[v.n,v.c]]));


/* piezas que faltaban: barcos comunes, daga e hidra con más cabezas */
let CAB=3;
const espuma=(w,l)=>{b(0,.8,0,w+9,1.4,l+8,'#a8e6ff',{raw:1});b(0,1.1,0,w+3,1.4,l+13,'#d4f4ff',{raw:1})};
const casco=(w,h,l,c,trim)=>{b(0,h/2+1,-2,w,h,l-8,c,{tx:1.18,tz:1.04});b(0,h/2+1.6,l/2-3,w*.72,h*.94,8,c,{tx:1.2,tz:1.5});b(0,h/2+2.4,l/2+3,w*.36,h*.8,6,c,{tx:1.2,tz:1.9});b(0,h+1.6,-2,w*1.24,2.2,l-6,trim);b(0,h+1.6,l/2+1,w*.7,2.2,9,trim)};
const cabeza=(t,p,k=.8,h='g')=>{const hh=t==='musgo'&&h==='g'?'e':h;at({p,k},()=>human(t,{bw:10,bh:9,bd:8,leg:3,head:hh,L:[2,.7,5],R:[2,.7,5],deco:EMB[t]}))};
const MAD={escarcha:'#7fa6bd',abisal:'#8a5a7a',vispera:'#4a3550',musgo:'#76837c',selvana:'#7a5636'};
Object.assign(SPEC,{
 balsa:t=>{espuma(24,28);[-10,-5,0,5,10].forEach((x,i)=>b(x,4,i%2*1.4,4.6,4.6,30,i%2?'#b07a42':'#9a6232'));[-9,9].forEach(z=>b(0,6.8,z,25,1.8,3,'#e8dcc0'));b(4,11.6,-6,11,8,9,'#c08a50');b(4,11.6,-6,11.5,1.5,9.5,'#7a5130');b(3,18,-7,7,5,6.4,'#d3a063');b(3,18,-7,7.4,1.1,6.8,'#7a5130');rod([-3,7.4,7],[-3,15.4,7],3.6,3.6,'#a8743c',8);b(-3,10,7,7.5,1.1,7.5,'#5b6772');b(-3,13.4,7,7.5,1.1,7.5,'#5b6772');b(6,9,6,7,3,6,'#e8dcc0');sq([-9,6,-8],[-9,40,-8],1.4,WD);b(-9,36,-8,1.6,1.8,20,WD);b(-9,26,-8,1.2,18,18,T[t].c,{raw:1});b(-8.8,26,-8,1.2,4.4,18.2,'#fdf6e6',{raw:1});sq([12,8,-12],[14,8,12],.9,WD);b(14.2,8,13.4,3.4,1.4,5,'#b07a42')},
 velero:t=>{espuma(18,40);casco(15,8,40,MAD[t]||'#9a6232',T[t].c);sq([0,9,-15],[0,47,-15],1.5,'#6b4527');b(0,45,-14,24,1.8,1.8,'#6b4527');b(0,33,-13,23,20,1.6,'#fdf6e6',{tx:.92,raw:1});b(0,33,-12,23,5.4,1.2,T[t].c,{raw:1});b(0,26,-14,25,1.6,1.8,'#6b4527');b(0,49,-15,5,3,7,T[t].c);b(0,12,15,5,5,7,WD);b(0,15.6,16,20,2.6,2.6,DS);m2(q=>sq([q*10,15.6,16],[0,15.6,7],.5,WH));b(0,15.6,13,3,2.6,14,WD);sq([0,17,10],[0,18,29],1.7,SI,.2);cabeza(t,[0,10,-3],.92,'a')},
 ariete:t=>{espuma(24,42);casco(20,10,42,mix(MAD[t]||'#7a5240',-.12),T[t].c);[-11,-3,5].forEach(z=>m2(q=>{b(q*13.4,9,z,2.2,9,7,T[t].c);b(q*14.6,9,z,1.4,3.4,3,GOLD);sq([q*12,7,z+3.4],[q*22,1.4,z+7],.9,'#d9b98a')}));sq([0,8,20],[0,7,36],5.4,DS,.4);m2(q=>sq([q*5,10,20],[q*7,12,30],2.2,SI,.1));b(0,13,17,9,6,6,DS);eyes(t,13,20.4,2.8,T[t].eye);b(0,14.6,-6,15,3,20,'#5c3d2c');[-12,-5,2].forEach(z=>b(0,18,z,3,6,4,T[t].c2||T[t].c,{tx:.3,tz:.4}));cabeza(t,[0,13,-14],.92,'d')},
 bombardero:t=>{espuma(27,42);casco(23,12,40,'#4a525c',T[t].c);m2(q=>[-10,-2,6].forEach(z=>b(q*13.6,8,z,1,2.6,2.6,GOLD)));b(0,16,3,17,5,17,'#5f6974');at({p:[0,20,2],rx:.72},()=>{b(0,8,0,14,20,14,'#39424b',{tx:1.12,tz:1.12});b(0,19,0,18,4,18,'#7b8792');b(0,21.2,0,11,1,11,INK,{raw:1});b(0,8,0,16,3,16,T[t].c)});[[-6,17,-12],[0,17,-13],[-3,21,-12.4]].forEach(p=>b(...p,5.4,5.4,5.4,'#23282d'));cabeza(t,[7,14,-14],.88,'g')},
 coloso:t=>{espuma(32,52);casco(28,14,50,'#5b6772',T[t].c);b(0,20,-2,24,10,32,'#7b8893',{tx:.8,tz:.86});b(0,27,-4,16,7,20,'#5b6772',{tx:.8,tz:.8});[[-8,26,8],[8,26,8],[-8,26,-10],[8,26,-10]].forEach(([x,y,z])=>sq([x,y-2,z],[x*1.3,y+7,z],2.4,SI,.1));sq([0,10,25],[0,9,40],7,DS,.6);m2(q=>{sq([q*9,14,22],[q*13,18,33],2.8,SI,.1);[-13,-4,5].forEach(z=>{b(q*17,11,z,3,6,6,'#39424b');b(q*18.8,11,z,1,3,3,INK,{raw:1})})});b(0,20,17,15,8,5,DS);eyes(t,20,20.2,4.4,T[t].eye,1.5);sq([0,30,-8],[0,52,-8],1.6,'#6b4527');b(0,46,-14,1.4,11,12,T[t].c,{raw:1});b(0,46,-14,1.8,4,12.2,GOLD,{raw:1})},
 daga:t=>human(t,{bw:9.6,bh:9,bd:7,leg:5.4,step:3.6,lean:.3,head:t==='musgo'?'e':'g',c:mix(T[t].c,-.45),lc:INK,R:[4.6,.7,5,{rx:.9,rz:-.6}],wR:()=>dagger(SI),L:[4.6,.7,5,{rx:.9,rz:.6}],wL:()=>dagger(SI),deco:(w,s,d)=>{b(0,s*.8,0,w*1.1,2.6,d*1.2,RED);at({p:[2,s,-d*.5],rx:-1.1,ry:.3},()=>b(0,-6,0,3,13,1.4,RED,{raw:1}))}})
});
const hid0=SUP.hidra;SUP.hidra=()=>{hid0();const m='#5f9a35',hd=(x,y,z,ry,k2)=>at({p:[x,y,z],ry,k:k2},()=>{b(0,0,2,11,7,14,m);b(0,-4.4,2,9,3,12,'#a7cf5c');b(0,5,-3,3,4,7,T.cienaga.c2,{tx:.4});m2(q=>{b(q*4.4,4.6,1,3,3,4,m);sq([q*3.4,-1,9],[q*3.4,-5.6,9.4],.9,WH,.1)});eyes('cienaga',4.4,3.3,4.4,INK,.8);sq([0,-3,9],[0,-5,17],.8,'#ff6fa0',1.3)});
 const E=[[16,46,-4,.5,.8],[-16,56,-4,-.5,.8],[4,64,-6,.15,.78]];for(let i=0;i<CAB-3;i++){const[x,y,z,ry,k]=E[i];sq([x*.4,20,0],[x*.95,y-14,z-4],3.8,m,3.1);sq([x*.95,y-14,z-4],[x,y-2,z],3.1,m,2.7);hd(x,y,z+1,ry,k)}};
const BAR=['balsa','velero','ariete','bombardero','coloso','daga'];


/* Panal, Brasa, Duna, Calaca, Prisma, Confite y Farándula, con el mismo cincel que las del juego */
const LAVA='#ff6a1f',PAP='#f7f1e3',NEG='#23212c',HON='#f7ae12',CHO='#4a2a18';
Object.assign(T,{
 panal:{n:'Panal',c:HON,c2:'#3a2414',sk:'#f0c08a',leg:'#3a2414',eye:'#fff2a8',ec:INK},
 brasa:{n:'Brasa',c:'#4a3d42',c2:LAVA,sk:'#57484d',leg:'#3a2f33',eye:'#ffd23f',ec:'#ffd23f'},
 duna:{n:'Duna',c:'#1aa79a',c2:'#e3bd74',sk:'#a8693f',leg:'#d9b77a',eye:'#ffe9a8',ec:INK},
 calaca:{n:'Calaca',c:'#d81e78',c2:'#ffa21a',sk:'#fbf4e6',leg:'#2a2038',eye:'#4be0e6',ec:INK},
 prisma:{n:'Prisma',c:'#8ff0dc',c2:'#c9a2ff',sk:'#f4f1ff',leg:'#c4d6ee',eye:'#ff5ab0',ec:'#5b3fa8'},
 confite:{n:'Confite',c:'#ff8fbe',c2:'#7fe0c4',sk:'#c07a3e',leg:'#a9652f',eye:WH,ec:CHO},
 farandula:{n:'Farándula',c:'#d1344b',c2:'#f5c531',sk:'#e9b988',leg:'#2b4c8c',eye:WH,ec:INK}});
Object.assign(ARMOR,{panal:'#5a3818',brasa:'#2c2427',duna:'#c98f3e',calaca:'#ffa21a',papiro:'#e9dfc8',prisma:'#b7f3ff',eclipse:'#ffc42e',confite:'#fff3f8',urraca:'#c9a227',farandula:'#f5c531'});
const g1={raw:1,glow:1},rw={raw:1};
const loop=(n,f)=>{for(let i=0;i<n;i++)f(i/n*6.2832,i)};
const tile=(c,d)=>{b(0,-1,0,44,2.4,44,c);b(0,-5,0,44,6,44,d||'#7a5636')};
const petal=(x,y,z,r,c,c2)=>{loop(6,(a)=>b(x+Math.cos(a)*r,y+Math.sin(a)*r,z,r*.95,r*.95,1.4,c));b(x,y,z+.7,r*.9,r*.9,1.6,c2)};
/* ---------- cabezas ---------- */
const beeEyes=(s=1,dy=0)=>m2(q=>b(q*4.4*s,1+dy,4.6*s,4.6*s,6*s,4.4*s,'#2a1a12'));
const calav=()=>{b(0,1.4,0,14,12,12.6,'#fbf4e6');b(0,-5.6,1,9.6,4,10,'#efe4cc');m2(q=>{b(q*3.3,1,6.4,4.4,4.6,.6,INK,rw);b(q*3.3,1,6.8,2,2,.5,'#4be0e6',g1)});b(0,-2.4,6.4,1.8,2,.6,INK,rw);[-3,-1,1,3].forEach(x=>b(x,-5.6,6.2,.7,2.8,.5,INK,rw));b(0,5.4,6.5,2.4,2.4,.5,'#d81e78',rw);m2(q=>b(q*5.4,-1.6,6.4,1.6,1.6,.5,'#ffa21a',rw))};
const pico=(c='#2b2a33',l=9)=>{sq([0,-1,6],[0,-3.4,6+l],2.8,c,.5)};
const sunmoon=()=>{b(-3.6,0,0,7.2,13,13,'#ffc42e');b(3.6,0,0,7.2,13,13,'#dfe6ff');b(-3.2,.4,6.7,2,3,.6,'#8a4b00',rw);b(3.2,.4,6.7,3.2,1.2,.6,'#2b3a8c',rw)};
H.panal={
 g:t=>{base(t);b(0,4.6,0,20,1.8,19,'#e9d6a0');b(0,8,0,12,6,12,'#f3e5bd',{tx:.8,tz:.8});b(0,5.9,0,12.8,1.6,12.8,'#3a2414');m2(q=>sq([q*3,10,3],[q*6,16,7],.8,'#3a2414'));m2(q=>b(q*6,16.6,7.4,2.4,2.4,2.4,HON))},
 a:t=>{b(0,0,0,13,12,12,HON);beeEyes();mouth(-4,6.2,INK,4);m2(q=>{sq([q*3,5,3],[q*6,14,8],.9,'#3a2414');b(q*6.2,14.8,8.4,2.6,2.6,2.6,'#3a2414')});b(0,6,-1,13.6,2,12.4,'#3a2414')}};
H.brasa={
 g:t=>{b(0,0,0,13,11,12,'#3f3438');b(0,-3.2,7,8.6,4.4,6,'#3f3438');eyes(t,1.4,6.2,3.4);b(0,-3.6,10.2,6,1,.6,LAVA,g1);[-3.6,0,3.6].forEach((x,i)=>sq([x,5,-1],[x*1.4,13+(i==1?4:0),-4],2,LAVA,.3,1));b(-3,4,6.1,1,4,.5,LAVA,g1)},
 d:t=>{b(0,0,0,16,12,14,'#2c2427');b(0,.4,7.2,11,2.6,.6,LAVA,g1);b(0,7,0,12,3,11,'#3f3438');b(0,8.8,0,7,1.6,7,LAVA,{glow:1});m2(q=>sq([q*7,2,0],[q*13,11,0],2.4,'#3f3438',.3))}};
H.duna={
 g:t=>{b(0,0,0,13,12,12,'#1aa79a');b(0,1.6,6.2,10.6,4,.8,'#a8693f',rw);eyes(t,1.6,6.8,2.6);b(0,5,0,15,5,14,'#f4ead2');b(0,4.4,0,15.6,2,14.6,'#c98f3e');b(0,-4,-5,13,10,5,'#f4ead2');b(0,5,7.4,3.4,3.4,1.2,'#ff6b3d')},
 z:t=>{b(0,0,0,12,10,11,'#e6b877');b(0,-2,7,5.4,4,6,'#fff0d8');b(0,-.8,10.2,2.2,1.8,1,INK);eyes(t,1.4,5.8,3.2);m2(q=>{b(q*6.4,11,-1,6.4,15,3,'#e6b877',{tx:.25});b(q*6.4,10,.8,3.6,11,.6,'#f7b9a0',{tx:.25,raw:1})});b(0,5,0,12.6,2.4,11.6,'#1aa79a')}};
H.calaca={
 g:t=>{calav();b(0,7.6,0,24,1.8,22,'#2a2038');b(0,11,0,12,6,12,'#2a2038',{tx:.75,tz:.75});b(0,9,0,12.8,1.8,12.8,'#d81e78');petal(6,9.6,6,2.1,'#ffa21a','#ffd34d')},
 c:t=>{calav();[-6,-2,2,6].forEach((x,i)=>petal(x,8.6+(i%3?1.6:0),4.4,2.2,i%2?'#ffa21a':'#d81e78','#ffd34d'));b(0,1,-7,15,18,3,'#2a2038')}};
const gem=(y,w,h,c,c2)=>{b(0,y-h*.22,0,w*.5,h*.56,w*.5,c,{tx:2,tz:2,raw:1});b(0,y+h*.28,0,w,h*.44,w,c2,{tx:.45,tz:.45,raw:1})};
H.prisma={
 g:t=>{b(0,0,0,12,12,11,'#f4f1ff');eyes(t,0,5.8,2.9);at({p:[0,11,0]},()=>gem(0,9,11,'#c9a2ff','#8ff0dc'));b(0,5.6,0,13,2,12,'#ffd86b')},
 d:t=>{b(0,1,0,14,15,13,'#b7f3ff',{tx:.75,tz:.75,raw:1});b(0,1,6.4,10,2,.8,'#ff5ab0',g1);sq([0,8,0],[0,17,0],2.8,'#ffc2e8',.1,1)}};
H.confite={
 g:t=>{b(0,0,0,14,13,7,'#c07a3e');b(0,5.8,.6,12,2,7,WH);hueso('ojos',{p:[0,.8,3.9]},()=>m2(q=>b(q*3,0,0,2.4,2.8,.7,CHO)));[-2,0,2].forEach(x=>b(x,-3.4+Math.abs(x)*.4,3.9,1.8,1.2,.6,WH,rw));b(0,8.6,0,5,4,5,'#e8304f');sq([0,10,0],[2,14,0],.6,'#5a8f3a')},
 o:t=>{b(0,0,0,13,11,11,'#ff5f7c');b(0,-2.4,6.4,6,4.4,3,'#ff93a6');b(0,-1,8.2,2.2,1.6,.8,'#a51f3d');eyes(t,1.8,5.8,3);m2(q=>b(q*5,6.6,0,4.6,4.6,3.6,'#ff5f7c'));b(-3,4.6,4.6,2.4,1.6,1.6,'#ffd0d8',g1)}};
H.farandula={
 g:t=>{b(0,0,0,12.6,12,11.6,'#fff3e2');eyes(t,.6,6.1,3);b(0,-1.4,6.8,2.6,2.6,2,'#e8304f');mouth(-4,6.1,'#d1344b',6);m2(q=>{b(q*4.8,-1.6,6,1.8,1.8,.4,'#ff9ab0',rw);sq([q*3,5,0],[q*11,11,0],4,q<0?'#d1344b':'#2b4c8c',2.4);sq([q*11,11,0],[q*16,4,1],2.4,q<0?'#d1344b':'#2b4c8c',.8);b(q*16.4,2.8,1,3,3,3,'#f5c531')})},
 z:t=>{b(0,0,0,12.6,12,11.6,'#e9b988');b(0,1.4,6.2,12,4.6,1.2,'#2b4c8c');m2(q=>b(q*3,1.4,7,2.6,2,.5,WH,g1));mouth(-3.8,6.1,'#7a2030',5);b(0,6,0,18,1.8,17,INK);b(0,13,0,11,13,11,INK);b(0,8.4,0,11.8,2.6,11.8,'#d1344b')}};
/* ---------- piezas ---------- */
let ala=(q,p,l,w,c,c2,rz=.5,rx=0)=>at({p,rz:q*rz,rx},()=>{b(q*l*.5,0,0,l,1.4,w,c,rw);b(q*l*.72,.2,-w*.2,l*.56,1.5,w*.7,c2,rw)});
const abeja=(k,o={})=>{const s=k;b(0,0,0,11*s,10*s,9*s,HON);b(0,0,-7*s,12*s,11*s,5*s,'#3a2414');b(0,0,-12*s,12*s,11*s,5.4*s,HON);b(0,0,-17*s,10*s,9*s,5*s,'#3a2414');sq([0,0,-19*s],[0,-2*s,-27*s],2.4*s,'#5a3818',.1);b(0,2*s,1*s,12*s,8*s,7*s,'#fbe7b0');m2(q=>{ala(q,[q*3*s,6*s,-3*s],19*s,9*s,'#dff4ff','#bfe6ff',.55,.1);ala(q,[q*3*s,5*s,-9*s],13*s,7*s,'#dff4ff','#bfe6ff',.3,.1);[2,-3,-8].forEach(z=>sq([q*4*s,-4*s,z*s],[q*7*s,-10*s,(z+2)*s],.9*s,'#3a2414',.6*s))});at({p:[0,2.4*s,9*s],k:s},()=>{b(0,0,0,10,9.4,9,HON);m2(q=>b(q*4,.8,2.6,3.8,6,5,'#2a1a12'));m2(q=>{sq([q*2,4,3],[q*5,10,8],.8,'#3a2414');b(q*5,10.6,8.4,2,2,2,'#3a2414')});b(0,-3,4.8,3,1,.5,INK,rw);if(o.crown){b(0,5.6,0,9,2.4,8,GOLD);loop(5,a=>sq([Math.cos(a)*4,6,Math.sin(a)*3.6],[Math.cos(a)*4.6,11,Math.sin(a)*4.2],1.1,GOLD,.1))}})};
const camello=()=>{};
const zanco=(x,h,z,c)=>{sq([x,h,0],[x*1.15,0,z],1.3,c,1.2);b(x*1.15,1,z,3,2,4,INK);[.25,.5,.75].forEach(k=>b(x*(1+.15*(1-k)),h*k,z*(1-k),3.2,2,3.2,'#d1344b'))};
const alebrA='#17b8b0',alebrB='#ff5a8a';
const dots=(a,c)=>a.forEach(q=>b(q[0],q[1],q[2],q[3]||2,q[3]||2,q[3]||2,c,g1));
/* ---------- figuras ---------- g guerrero · x,y propias · s super · e edificio */
const N={
panal:{
 g:t=>human(t,{bw:11,bh:10,bd:8,leg:7,step:2.4,head:'g',c:HON,R:[4.6,.9,2,{rz:-.2,rx:-.5}],wR:()=>{haft(-12,20);sq([0,20,0],[0,30,0],2,'#3a2414',.1)},L:[3,.45,5],wL:()=>{loop(6,a=>b(Math.cos(a)*5.4,Math.sin(a)*5.4,0,5.6,5.6,2.6,'#c97a0a'));b(0,0,.6,6,6,2.6,'#ffd34d')},deco:(w,s,d)=>[.25,.7].forEach(k=>b(0,s*k,0,w*1.05,2.4,d*1.08,'#3a2414'))}),
 x:t=>at({p:[0,14,2]},()=>{abeja(.95);at({p:[0,5,-4],k:.86},()=>human(t,{noleg:1,leg:0,bw:10,bh:9,bd:7,head:'g',c:'#5a3818',L:[2,.5,4],R:[3,.7,5,{rx:1}],wR:()=>{haft(-10,18);sq([0,18,0],[0,28,0],2,SI,.1)}}))}),
 y:t=>human(t,{bw:15,bh:13,bd:11,leg:5,wide:1,ak:1.4,head:'a',c:HON,lc:'#3a2414',hand:'#3a2414',L:[2,.6,9],R:[2,.6,9],wR:()=>{b(-6,3,3,15,14,14,'#c97a0a');b(-6,11,3,17,3,16,'#f7d27a');b(-6,12.6,3,11,1.4,10,'#ffb52e',{glow:1});sq([1,6,9],[1,-3,10.4],1.7,'#ffb52e',.8,1)},deco:(w,s,d)=>{[.2,.62].forEach(k=>b(0,s*k,0,w*1.08,3,d*1.08,'#3a2414'));m2(q=>ala(q,[q*3,s*.9,-d*.6],15,8,'#dff4ff','#bfe6ff',.7))}}),
 s:()=>{at({p:[0,22,2]},()=>abeja(1.75,{crown:1}));},
 e:()=>{tile('#a9cf5a');[[0,0],[11,3],[-11,3],[5.5,-10],[-5.5,-10],[0,13]].forEach(([x,z],i)=>{const h=i?7+i%3*2:20;loop(3,(a)=>at({p:[x,h/2,z],ry:a/2},()=>b(0,0,0,11.4,h,6.6,i%2?'#e39a12':HON,rw)));loop(3,(a)=>at({p:[x,h+.3,z],ry:a/2},()=>b(0,0,0,7.6,1,4.4,'#ffcf4a',g1)))});b(0,8,6.6,4,6,2,'#3a2414',rw);[[-17,2,14],[16,2,-14],[17,2,14]].forEach(q=>petal(q[0],7,q[2],2,'#ff8fbe','#fff2a8'))}},
brasa:{
 g:t=>human(t,{bw:12,bh:10,bd:8.6,leg:6.6,step:2.4,head:'g',c:'#3f3438',ac:'#3f3438',hand:'#3f3438',R:[5,1,2,{rz:-.3,rx:-.6}],wR:()=>{haft(-7,16,'#2c2427',1.6);b(0,19,0,12,8,8,'#2c2427');b(0,19,4.2,8,3,.6,LAVA,g1);b(0,23.4,0,9,1.6,6,LAVA,{glow:1})},L:[3,.45,4],deco:(w,s,d)=>{b(1,s*.6,d*.54,2,s*.8,.8,LAVA,g1);b(-2,s*.4,d*.54,5,1.4,.8,LAVA,g1);sq([0,2,-4],[2,-3,-15],3,'#3f3438',.6)}}),
 x:t=>{const m='#3f3438';b(0,7,0,14,8,26,m,{tx:.85});b(0,3.6,0,12,3,24,LAVA,{glow:1});[8,0,-8].forEach(z=>b(0,11.8,z,8,1.4,3,LAVA,{glow:1}));m2(q=>[9,-8].forEach(z=>{sq([q*6,6,z],[q*13,5,z+3],2.6,m,2.2);sq([q*13,5,z+3],[q*14,0,z+6],2.2,m,1.6)}));sq([0,7,-12],[6,6,-22],4,m,2.4);sq([6,6,-22],[3,10,-31],2.4,m,.4);b(3,12,-31,3,4,3,LAVA,{glow:1});b(0,9,17,14,7,12,m);b(0,6.4,18,12,1.4,11,LAVA,{glow:1});m2(q=>b(q*5,12.6,17,3.4,3,3.4,'#ffd23f',{glow:1}));m2(q=>b(q*5,12.8,18.8,1.2,2.4,.5,INK,rw));at({p:[0,11,-3]},()=>human(t,{noleg:1,leg:0,bw:10,bh:9,bd:8,head:'g',c:'#2c2427',ac:m,hand:m,L:[2,.5,4],R:[3,.7,4,{rx:.7}],wR:()=>{haft(-10,18,'#2c2427');sq([0,18,0],[0,30,0],2.4,LAVA,.1,1)}}))},
 y:t=>human(t,{bw:17,bh:13,bd:12,leg:5,wide:1,ak:1.6,sunk:2,head:'d',c:'#2c2427',ac:'#3f3438',hand:LAVA,pad:8,pc:'#3f3438',L:[2,.5,9],R:[2,.5,9],wR:()=>{b(-7,1,2,17,12,10,'#3f3438');b(-7,7.4,2,13,1.6,7,LAVA,{glow:1});b(-9,10,2,4,5,4,'#ffb52e',{glow:1,tx:.3,tz:.3});b(-4,9.4,1,4,4,4,LAVA,{glow:1,tx:.3,tz:.3})},deco:(w,s,d)=>{b(0,s*.6,d*.54,w*.5,2,1,LAVA,g1);b(-3,s*.4,d*.54,2,s*.5,1,LAVA,g1)}}),
 s:()=>{const m='#4a3d42',k='#2c2427';[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{b(q*17,7,s*13,11,14,11,k);b(q*17,1.4,s*13+1,12.6,3,13,LAVA,{glow:1})});b(0,15,0,38,10,38,m);b(0,11,0,36,2,36,LAVA,{glow:1});b(0,26,-1,34,14,34,k,{tx:.72,tz:.72});b(0,38,-1,23,12,23,m,{tx:.68,tz:.68});b(0,44.6,-1,14,2,14,LAVA,{glow:1});[[5,30,14,-.2],[-9,28,14,.25],[13,30,4,0]].forEach((q,i)=>i<2&&at({p:[q[0],q[1],q[2]],rx:-.35,rz:q[3]},()=>b(0,0,0,2.6,15,1.6,LAVA,g1)));at({p:[15,30,3],rz:.35},()=>b(0,0,0,1.6,14,2.6,LAVA,g1));[[-2,50,0,6],[3,54,-3,4.6],[-4,58,-2,3.4]].forEach((q,i)=>b(q[0],q[1],q[2],q[3],q[3],q[3],i?'#8a7f86':'#ffb52e',{glow:i?0:1}));sq([0,17,18],[0,20,26],6,m,5);b(0,22,31,15,12,14,m);b(0,17.4,32,12,2,13,LAVA,{glow:1});eyes('brasa',24,38.2,4,'#ffd23f',1.4);b(0,28.6,30,11,2,10,k);sq([0,13,-19],[0,8,-29],4,m,.8)},
 e:()=>{tile('#5b4d50','#3a2f33');b(0,8,0,28,16,26,'#3f3438',{tx:.8,tz:.8});b(0,8,12.4,12,10,3,LAVA,g1);b(0,14,12.6,16,3,4,'#2c2427');m2(q=>b(q*7.4,7,12.6,3,13,4,'#2c2427'));b(5,24,-3,10,20,10,'#4a3d42',{tx:.8,tz:.8});b(5,34.4,-3,6,1.6,6,LAVA,{glow:1});[[6,39,-3,5],[9,45,-4,4]].forEach(q=>b(q[0],q[1],q[2],q[3],q[3],q[3],'#8a7f86'));[[-17,16],[16,-14],[-17,-10]].forEach(([x,z])=>{sq([x,0,z],[x,11,z],1.6,'#2a2023',.7);sq([x,6,z],[x+4,10,z],.9,'#2a2023',.3);b(x,.8,z,8,1,8,LAVA,g1)})}},
duna:{
 g:t=>human(t,{bw:11,bh:11,bd:8,leg:7.6,step:2.6,head:'g',c:'#f4ead2',ac:'#1aa79a',R:[5,.9,2,{rz:-.4,rx:-.5}],wR:()=>{haft(-4,3,'#5a3d2b');b(0,3,0,7,1.6,3,GOLD);sq([0,3,0],[4,14,0],2,SI,2.2);sq([4,14,0],[-1,25,0],2.2,SI,.1)},L:[3,.5,5],wL:()=>{b(0,0,0,14,14,2.6,'#c98f3e');b(0,0,1.8,9,9,1.2,'#1aa79a');b(0,0,2.8,4,4,1.4,'#ff6b3d')},deco:(w,s,d)=>{at({p:[0,s*.6,d*.56],rz:.7},()=>b(0,0,0,w*1.2,3,1,'#1aa79a',rw));cape('#1aa79a',13,16,.3)(w,s,d)}}),
 x:t=>{const m='#e6b877';const y=beast({w:10,h:9.6,l:22,leg:10,c:m,neck:[6,3],head:[11,9,9],sn:[5,4,6],snc:'#fff0d8',ear:0,lw:3,saddle:'#1aa79a',run:2,hoof:'#b98848',tail:(y,l)=>{sq([0,y+1,-l/2],[0,y+8,-l/2-10],3,m,4);b(0,y+10,-l/2-12,6,7,6,'#fff0d8')},face:(a,h,e)=>{b(0,.2,e/2+5.6,2,1.6,1,INK);m2(q=>{b(q*5.6,10,-1,6,13,2.6,m,{tx:.25});b(q*5.6,9,.6,3.2,9,.6,'#f7a98c',{tx:.25,raw:1})})}});rider(t,y,-3,0,()=>at({rx:.5},()=>{haft(-10,18);sq([0,18,0],[0,28,0],2,GOLD,.1)}))},
 y:()=>{const m='#17897f',l='#2fd0bd';b(0,12,-3,26,12,27,m,{tx:.72,tz:.8});b(0,18.4,-3,1.4,1.6,20,'#0d5a53',rw);b(0,7,-2,22,4,26,'#0d5a53');b(0,12,13,17,9,8,l);m2(q=>{sq([q*4,12,17],[q*7,16,25],1.9,GOLD,1.2);sq([q*7,16,25],[q*2,21,28],1.2,GOLD,.3);b(q*6,13,17,3,3,1,INK,rw);[8,-2,-11].forEach(z=>{sq([q*11,7,z],[q*19,9,z+2],1.7,'#0d5a53');sq([q*19,9,z+2],[q*21,0,z+4],1.5,'#0d5a53',.6)})});b(0,20,-4,14,2.6,14,'#ff6b3d');b(0,21.6,-4,11,1,11,GOLD);[[-3,24,-4,'#c98f3e'],[4,24,-6,'#f4ead2'],[1,28.6,-5,'#ff6b3d']].forEach(q=>b(q[0],q[1],q[2],6.6,5,6.6,q[3]));sq([0,26,-10],[0,40,-11],.8,WD);b(4,36,-11,8,6,.8,GOLD,rw)},
 s:()=>{const m='#e3bd74',k='#c08f45';b(0,1.2,-6,44,2.4,58,'#edd193');b(0,2.6,8,26,2.4,24,'#e3c27e');b(0,2.6,-25,20,2.4,20,'#e3c27e');const H1=[[0,2,-33],[0,14,-31],[0,19,-24],[0,14,-17],[0,2,-15]];for(let i=0;i<4;i++)sq(H1[i],H1[i+1],6,i%2?k:m,6);const Q=[[0,2,8],[0,16,5],[0,30,3],[0,42,7],[0,49,15]];for(let i=0;i<4;i++){sq(Q[i],Q[i+1],10.5-i*.3,i%2?k:m,10.2-i*.3);sq([0,Q[i][1]+5,Q[i][2]-.6],[0,Q[i][1]+7.4,Q[i][2]-.8],12,'#1aa79a',12)}at({p:[0,50,18],rx:1.15},()=>{b(0,-1,0,21,8,21,m);loop(8,a=>{sq([Math.cos(a)*8,3,Math.sin(a)*8],[Math.cos(a)*12.5,13,Math.sin(a)*12.5],3.4,m,.8);sq([Math.cos(a)*6.4,3,Math.sin(a)*6.4],[Math.cos(a)*4.6,9,Math.sin(a)*4.6],1.4,WH,.1)});b(0,3.4,0,15,1.4,15,'#7a1f2b',rw);b(0,4.4,0,8,1,8,'#ff6b3d',g1)});m2(q=>b(q*10.4,47,9,2,4.4,4.4,'#ffe9a8',{glow:1}))},
 e:()=>{tile('#ecd191','#c08f45');b(-2,9,-2,26,18,24,'#f4ead2',{tx:.12,tz:.6});b(-2,5,10,9,10,2,'#7a3b2a',{tx:.4});m2(q=>b(-2+q*8,6,8.6,5,12,1.4,'#1aa79a',{tx:.4}));sq([-2,16,-2],[-2,25,-2],.9,WD);b(2,22,-2,7,5,.8,'#ff6b3d',rw);b(14,5,12,8,8,8,'#c98f3e');b(14,9.6,12,8.8,1.6,8.8,'#1aa79a');b(17,3,2,6,6,6,'#d8643a');[[-17,15]].forEach(([x,z])=>{sq([x,0,z],[x+2,20,z],1.6,'#8a5a31',1.2);loop(6,a=>sq([x+2,20,z],[x+2+Math.cos(a)*9,17,z+Math.sin(a)*9],1.8,'#3f9a4a',.3))})}},
calaca:{
 g:t=>human(t,{bw:11,bh:10,bd:7.6,leg:8,step:2.6,turn:-.1,head:'g',c:'#2a2038',lc:'#fbf4e6',boot:'#d81e78',ac:'#fbf4e6',hand:'#fbf4e6',R:[4.6,.9,3,{rz:-.3,rx:-.7}],wR:()=>{haft(-5,2,WD);b(0,2,0,6,2,3,'#ffa21a');sq([0,2,0],[1,20,0],2.4,SI,2.8);sq([1,20,0],[5,25,0],2.4,SI,.1)},L:[4,.8,4],wL:()=>{b(0,0,2,6,7,6,'#ffa21a',{glow:1});b(0,4.4,2,7,1.4,7,'#d81e78');b(0,-4.2,2,7,1.4,7,'#d81e78')},deco:(w,s,d)=>{[.3,.55,.8].forEach(k=>b(0,s*k,d*.55,w*.66,1.3,.8,'#fbf4e6',rw));cape('#d81e78',13,14,.35)(w,s,d)}}),
 x:t=>human(t,{robe:1,noleg:1,leg:0,bw:12,bh:13,bd:10,head:'c',c:'#d81e78',sash:'#ffa21a',ac:'#2a2038',hand:'#fbf4e6',L:[5,.9,6,{rz:.2}],R:[5,.9,6,{rz:-.2}],wL:()=>{b(0,2,0,2.6,7,2.6,WH);sq([0,5,0],[0,10,0],1.6,'#ffb52e',.1,1)},wR:()=>{b(0,2,0,2.6,7,2.6,WH);sq([0,5,0],[0,10,0],1.6,'#ffb52e',.1,1)},deco:(w,s,d)=>{loop(10,(a,i)=>petal(Math.cos(a)*w*.74,2.4,Math.sin(a)*d*.78,1.6,i%2?'#ffa21a':'#4be0e6','#ffd34d'))}}),
 y:t=>{const m='#fbf4e6';const y=beast({w:8.6,h:8,l:23,leg:13,c:m,neck:[12,5],head:[7.6,8,8],sn:[6,5,7],eye:'#4be0e6',ear:[2,4],lw:2.8,saddle:'#2a2038',hoof:'#d81e78',run:3,tail:(y,l)=>[0,1,2].forEach(i=>b(0,y-i*4,-l/2-3-i*2,4,4.4,4,i%2?'#ffa21a':'#d81e78')),face:()=>{[0,1,2,3].forEach(i=>petal(0,5-i*5,-3-i*1.7,2.2,i%2?'#d81e78':'#ffa21a','#ffd34d'));b(0,2.6,4.4,2.4,2.4,.6,'#d81e78',rw)}});[-5,0,5].forEach(z=>m2(q=>b(q*4.5,16,z-1,.8,6,1.6,INK,rw)));rider(t,y,-3,0,()=>at({rx:.6},()=>{haft(-12,20);sq([0,20,0],[0,30,0],2.2,'#4be0e6',.1,1);b(0,16,-3,1,6,6,'#ffa21a',rw)}))},
 s:()=>{const m=alebrA;[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([q,s])=>{sq([q*8,20,s*11],[q*10,8,s*12+3],4.6,m,3.4);sq([q*10,8,s*12+3],[q*10,2,s*12],3.4,alebrB,3);b(q*10,1.8,s*12+2,8.6,3.6,10,'#ffd34d')});b(0,25,0,21,17,32,m,{tx:.85});b(0,18,1,17,5,29,'#ffd34d');dots([[-9.6,30,9],[-9.8,24,4],[-9.8,30,-3],[-9.8,24,-9],[9.6,30,9],[9.8,24,4],[9.8,30,-3],[9.8,24,-9]].map(q=>[...q,3]),alebrB);dots([[-10,27,6],[-10,27,-6],[10,27,6],[10,27,-6]],'#ffd34d');[8,2,-4,-10].forEach((z,i)=>sq([0,32,z],[0,40-i,z-3],2.6,i%2?'#d81e78':'#ffa21a',.2));m2(q=>at({p:[q*8,33,-3],ry:q*.35},()=>{[0,1,2,3].forEach(i=>at({rz:q*(1.05-i*.3)},()=>{b(q*18,0,-i*2.4,30-i*3,2,8,['#d81e78','#ffa21a','#7a3fd0','#4be0e6'][i],rw);b(q*(31-i*2),.4,-i*2.4,6,2.2,5,'#ffd34d',rw)}))}));sq([0,29,14],[0,40,20],5.4,m,4.6);at({p:[0,46,23]},()=>{b(0,0,0,17,14,14,m);b(0,-3.4,10,11,6,8,alebrB);b(0,-1,14.2,4,2.6,1,INK);m2(q=>{b(q*4.4,2,7.2,5,5,1,'#ffd34d');b(q*4.4,2,8,2.6,3,.6,INK,rw);sq([q*5,6,0],[q*12,15,-2],2.2,'#ffa21a',1.8);sq([q*12,15,-2],[q*9,25,0],1.8,'#ffa21a',.2);b(q*9.6,3,-2,4,8,5,alebrB,{tx:.3});sq([q*3,-6,12],[q*3,-10,13],1.1,WH,.1)});b(0,7.6,3,3.4,2,8,'#d81e78')});sq([0,27,-15],[0,30,-27],4,m,3);sq([0,30,-27],[0,42,-32],3,alebrB,2);petal(0,45,-31,4,'#ffa21a','#ffd34d')},
 e:()=>{tile('#ffb648','#8a3b6a');[[0,30,26,'#d81e78'],[1,23,20,'#7a3fd0'],[2,16,14,'#17b8b0']].forEach(([i,w,d,c])=>{b(0,3+i*6,-4,w,6,d,c);b(0,6+i*6,-4,w+1,1,d+1,WH)});at({p:[0,25,-4],k:.72},calav);[[-11,8.4,6],[11,8.4,6],[-8,14.4,2],[8,14.4,2]].forEach(q=>{b(q[0],q[1]+1,q[2],2.6,5,2.6,WH);sq([q[0],q[1]+3,q[2]],[q[0],q[1]+7,q[2]],1.3,'#ffb52e',.1,1)});m2(q=>sq([q*14,0,-10],[q*14,34,-10],1.2,WD));for(let i=0;i<7;i++){const x=-13+i*4.33;petal(x,34+Math.sin(i/6*3.14)*6,-9,2.4,i%2?'#ffa21a':'#ffd34d','#d81e78')}[[-14,14],[-5,17],[6,16],[15,13]].forEach((q,i)=>petal(q[0],3,q[1],2.2,i%2?'#ffa21a':'#d81e78','#ffd34d'))}},
prisma:{
 g:t=>human(t,{bw:11,bh:11,bd:7.6,leg:8,step:2,head:'g',c:'#e8e2ff',ac:'#c4d6ee',R:[5,.9,2,{rz:-.2,rx:-.5}],wR:()=>{haft(-12,16,'#ffd86b');at({p:[0,24,0]},()=>gem(0,6,16,'#ff9bd2','#8ff0dc'))},L:[3,.5,5],wL:()=>{at({rz:.785},()=>{b(0,0,0,13,13,2.4,'#b7f3ff',rw);b(-3,3,1.6,6,6,1,'#ffc2e8',g1);b(3,-3,1.6,6,6,1,'#d9c2ff',g1)})},deco:(w,s,d)=>{b(0,s*.62,d*.56,5,5,1.4,'#ff9bd2',{glow:1});m2(q=>at({p:[q*w*.5,s,0],rz:q*-.6},()=>sq([0,-1,0],[0,8,0],2.6,q<0?'#8ff0dc':'#c9a2ff',.1,1)))}}),
 x:t=>human(t,{bw:15,bh:12,bd:11,leg:5,wide:1,ak:1.3,sunk:1,head:'d',c:'#e8e2ff',ac:'#c4d6ee',hand:'#c4d6ee',L:[-3,.5,12],wL:()=>{b(5,1,0,25,29,2.6,'#ffd86b');b(5,1,1.6,21,25,1,'#d6fbff',g1);at({p:[1,4,2.4],rz:-.6},()=>b(0,0,0,3,17,.5,WH,g1));at({p:[7,0,2.4],rz:-.6},()=>b(0,0,0,1.6,19,.5,WH,g1))},R:[2,.5,4],deco:(w,s,d)=>[[-5,'#8ff0dc'],[0,'#ff9bd2'],[5,'#c9a2ff']].forEach(q=>sq([q[0],s*.5,-d*.5],[q[0]*1.7,s+10,-d*.9],2.8,q[1],.1,1))}),
 y:()=>{m2(q=>sq([q*3,16,-2],[q*12,0,-9],1.5,'#ffd86b'));sq([0,16,2],[0,0,13],1.5,'#ffd86b');b(0,17,0,8,4,8,'#c4d6ee');at({p:[0,28,0],rx:.2},()=>{at({rz:.785},()=>{b(0,0,0,20,20,3,'#ffd86b');b(0,0,1.8,16,16,2,'#b7f3ff',g1);b(-4,-4,3,7,7,1,'#ffc2e8',g1);b(4,4,3,7,7,1,'#d9c2ff',g1)});[['#ff7a9c',-2],['#ffd86b',0],['#7ef0c8',2]].forEach(q=>sq([q[1],0,4],[q[1]*3,-5,24],1,q[0],1.3,1))});at({p:[-15,0,-6],k:.95},()=>human('prisma',{bw:10,bh:10,bd:7,leg:7,head:'g',c:'#e8e2ff',L:[2,.5,4],R:[4,.8,5]}))},
 s:()=>{const C=['#8ff0dc','#ff9bd2','#c9a2ff','#ffe08a','#9fd4ff'];m2(q=>{at({p:[q*9,11,0]},()=>gem(0,12,22,C[4],'#d6eaff'));b(q*9,1.4,2,11,3,14,'#ffd86b')});b(0,33,0,18,15,14,C[4],{tx:1.7,tz:1.4,raw:1});b(0,45,0,30.6,9,19.6,'#d9f4ff',{tx:.72,tz:.72,raw:1});b(0,35,9.6,9,13,2,C[1],{tx:1.5,raw:1,glow:1});b(0,24,0,16,3,13,'#ffd86b');m2(q=>{at({p:[q*20,46,0],rz:q*-.5},()=>gem(0,14,18,q<0?C[0]:C[2],q<0?'#d2fff4':'#eadcff'));sq([q*21,38,1],[q*24,27,6],4,C[4],3.4);at({p:[q*24,19,8]},()=>gem(0,11,17,q<0?C[2]:C[0],q<0?'#eadcff':'#d2fff4'))});at({p:[0,56,3]},()=>{b(0,0,0,13,12,12,'#f4f1ff',{tx:.8,tz:.8,raw:1});b(0,.6,5.8,9,2.4,1.4,'#ff3fa4',g1);[[0,20,'#ff9bd2',3.4],[-6,14,'#8ff0dc',2.8],[6,14,'#c9a2ff',2.8]].forEach(q=>sq([q[0]*.7,5,-1],[q[0]*1.6,q[1],-3],q[3],q[2],.1,1))});[['#ff7a9c',-3],['#ffb35a',-1.5],['#ffe95a',0],['#7ef0c8',1.5],['#8fb2ff',3]].forEach(q=>sq([24+q[1]*.3,19,14],[24+q[1]*1.6,13,34],.8,q[0],1.1,1))},
 e:()=>{tile('#bfe9d2');b(0,3,0,20,6,20,'#f4f1ff');b(0,7,0,14,3,14,'#ffd86b');at({p:[0,24,0]},()=>gem(0,17,32,'#ff9bd2','#b7f3ff'));[['#ff7a9c',-2.4],['#ffe95a',-.8],['#7ef0c8',.8],['#8fb2ff',2.4]].forEach(q=>sq([5,20+q[1]*.5,q[1]*.4],[22,18+q[1],q[1]],.9,q[0],1.1,1));[['#c9a2ff',-15,13,9],['#8ff0dc',-16,-13,12],['#ffe08a',13,15,7]].forEach(q=>sq([q[1],0,q[2]],[q[1]+1,q[3],q[2]],2.8,q[0],.1,1))}},
confite:{
 g:t=>human(t,{bw:12,bh:10,bd:6.4,leg:7,step:2.4,head:'g',hk:1.08,c:'#c07a3e',lc:'#c07a3e',boot:WH,ac:'#c07a3e',hand:WH,ak:1.1,R:[5,.95,3,{rz:-.3,rx:-.6}],wR:()=>{for(let i=0;i<7;i++)b(0,-7+i*4,0,3,4,3,i%2?WH:'#e8304f');sq([0,20,0],[5,25,0],1.8,'#e8304f',1.6);sq([5,25,0],[9,20,0],1.6,WH,1.4)},L:[3,.5,4],wL:()=>{loop(6,a=>b(Math.cos(a)*4.6,Math.sin(a)*4.6,0,5.4,5.4,2.6,'#ff8fbe'));b(0,0,.8,5,5,2.6,'#fff3f8');[[3,4],[-4,1],[1,-5]].forEach(q=>b(q[0],q[1],1.8,1,2.4,.6,'#7fe0c4',rw))},deco:(w,s,d)=>{[.3,.62,.92].forEach((k,i)=>b(0,s*k,d*.58,2.4,2.4,1.4,['#e8304f','#7fe0c4','#ffd34d'][i]));m2(q=>b(q*w*.4,s*.1,d*.52,2,1.4,.7,WH,rw))}}),
 x:t=>human(t,{bw:17,bh:14,bd:13,leg:5.4,wide:1,ak:1.9,head:'o',hk:1.1,c:'#ff5f7c',lc:'#ff5f7c',boot:'#ff7f96',ac:'#ff5f7c',hand:'#ff7f96',L:[1,.42,9],R:[1,.42,9],wL:()=>{b(3,1,3,17,17,3,'#8a4d2a');[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>b(3+q[0]*4,1+q[1]*4,5,6.4,6.4,1.6,'#a9652f'))},deco:(w,s,d)=>{b(0,s*.45,d*.54,w*.6,s*.62,1.4,'#ff93a6');b(-w*.3,s*.84,d*.5,3,2,1,'#ffd0d8',g1)}}),
 y:t=>{b(0,3,0,12,6,32,'#fff0d8');b(0,6,14,10,10,9,'#fff0d8');m2(q=>{sq([q*3,10,16],[q*4.6,19,19],1,'#fff0d8');b(q*4.6,20,19.4,3.4,3.4,3.4,'#e8304f');b(q*2.6,8,18.6,1.8,2.2,.6,CHO,rw)});for(let i=0;i<4;i++)at({p:[0,17,-4],rx:i*.785},()=>b(0,0,0,11,24,10,i%2?'#ff8fbe':'#fff3f8',rw));m2(q=>{for(let i=0;i<3;i++)at({p:[q*(6+i*.6),17,-4]},()=>{b(0,0,0,1,17-i*6,17-i*6,['#7fe0c4','#ffd34d','#e8304f'][i],rw)})});rider(t,28,-3,0,()=>at({rx:.4},()=>{haft(-10,14,WH);loop(6,a=>b(Math.cos(a)*4,20+Math.sin(a)*4,0,5,5,2.4,'#b06be0'));b(0,20,.6,5,5,2.4,'#ffd34d')}))},
 s:()=>{m2(q=>{b(q*10,5,2,13,10,16,'#8a4d2a');b(q*10,1.6,5,14,3.2,18,CHO)});const L=[[46,15,40,'#c9834a',17],[36,14,31,'#ff8fbe',32],[26,13,22,'#7fe0c4',46]];L.forEach(([w,h,d,c,y],i)=>{b(0,y,0,w,h,d,c);b(0,y+h/2,0,w+2,3,d+2,WH);for(let k=0;k<5;k++)b(-w*.4+k*w*.2,y+h/2-3-(k%2)*2,d/2+.8,4,5+(k%2)*3,1.4,WH);for(let k=0;k<4;k++)b(w/2+.8,y+h/2-3-(k%2)*2,-d*.36+k*d*.24,1.4,5+(k%2)*3,4,WH)});m2(q=>{b(q*6,30,16.4,4,5,1,CHO);sq([q*24,24,0],[q*31,17,7],4,'#c9834a',3.6);b(q*32,14,9,9,9,9,WH)});b(0,24.6,20.8,14,3,1,CHO);[-4,0,4].forEach(x=>b(x,25.2,21.4,2.4,2,.5,WH,rw));m2(q=>b(q*11,27,16.4,4,2.4,.8,'#ff5f7c',rw));for(let i=0;i<7;i++)b(32,20+i*4-6,12,3.2,4,3.2,i%2?WH:'#e8304f');sq([32,41,12],[38,46,12],1.8,'#e8304f');b(0,56,0,10,7,10,'#e8304f');b(-2,58,3,3,2,3,'#ff93a6',g1);sq([0,59,0],[4,68,0],.9,'#5a8f3a');[[-10,-7],[10,-7],[-10,7],[10,7]].forEach(q=>{b(q[0]*.95,56,q[1],2.4,8,2.4,'#ffd34d');sq([q[0]*.95,60,q[1]],[q[0]*.95,65,q[1]],1.4,'#ff8a2b',.1,1)})},
 e:()=>{tile('#ffc2dc','#a9652f');b(0,8,0,25,16,21,'#c07a3e');b(0,21,0,32,12,28,'#8a4d2a',{tx:.1});b(0,17,0,33,2.4,29,WH);b(0,27,0,7,2,29,WH);b(0,6.4,10.8,7,11,1,'#e8304f');b(0,12.4,11,8.4,1.4,1.2,WH);m2(q=>{b(q*8.4,8.4,10.8,5,5,1,'#fff2a8',g1);b(q*8.4,8.4,11.4,5.4,1,.6,WH,rw);b(q*8.4,8.4,11.4,1,5.4,.6,WH,rw)});b(8,30,-4,5,10,5,'#ff8fbe');[[8,38,-4,6],[10,43,-5,4.6]].forEach(q=>b(q[0],q[1],q[2],q[3],q[3],q[3],'#fff3f8'));[[-17,16,'#ff5f7c'],[17,16,'#7fe0c4'],[-18,-10,'#ffd34d']].forEach(q=>{sq([q[0],0,q[1]],[q[0],11,q[1]],.8,WH);loop(6,a=>b(q[0]+Math.cos(a)*3.2,14+Math.sin(a)*3.2,q[1],4,4,2,q[2]));b(q[0],14,q[1]+.8,3.4,3.4,1.6,WH)})}},
farandula:{
 g:t=>human(t,{bw:12,bh:11,bd:8,leg:7.4,step:2.6,turn:-.1,head:'g',c:'#d1344b',ac:'#2b4c8c',lc:'#2b4c8c',boot:'#f5c531',R:[5,.95,3,{rz:-.3,rx:-.6}],wR:()=>{haft(-6,12,'#f5c531');b(0,20,0,8,17,3,WD);b(0,20,1.8,6,14,.6,'#e9d3b5',rw)},L:[3.4,.6,5],wL:()=>{b(0,0,0,12,13,3,'#fff3e2');m2(q=>b(q*2.8,1.6,1.8,2.4,1.6,.5,INK,rw));b(0,-3,1.8,6,1.4,.5,'#d1344b',rw)},deco:(w,s,d)=>{[[-3,3],[3,3],[0,6.4],[-3,9.6],[3,9.6]].forEach((q,i)=>at({p:[q[0],q[1],d*.56],rz:.785},()=>b(0,0,0,3.4,3.4,.8,i%2?WH:'#f5c531',rw)));loop(8,(a,i)=>b(Math.cos(a)*w*.5,s,Math.sin(a)*d*.62,5,2,5,i%2?'#fff3e2':'#f5c531'))}}),
 x:t=>{zanco(-6,24,4,'#f5c531');zanco(6,24,-4,'#f5c531');at({p:[0,22,0]},()=>human(t,{bw:11,bh:11,bd:8,leg:3,head:'z',c:'#2b4c8c',ac:'#d1344b',lc:'#d1344b',R:[6,1,4,{rx:.8}],wR:()=>{haft(-16,20,'#d1344b');sq([0,20,0],[0,28,0],2,SI,.1)},L:[7,.9,3],wL:()=>{b(0,-4,0,5,5,5,'#f5c531');sq([0,-2,0],[0,0,0],.6,WD)},deco:(w,s,d)=>{b(0,s*.5,d*.55,w*.3,s*.9,1,WH,rw);[.3,.6,.85].forEach(k=>b(0,s*k,d*.62,1.6,1.6,1,INK,rw));cape('#d1344b',12,16,.3)(w,s,d)}}))},
 y:()=>{b(0,5,0,17,4,24,'#d1344b');m2(q=>[8,-8].forEach(z=>wheel(q*10,6,z,6.4,'#f5c531')));at({p:[0,14,1],rx:-.62},()=>{sq([0,0,-11],[0,0,14],6.6,'#2b4c8c',7.6);[-7,1,9].forEach(z=>sq([0,0,z],[0,0,z+2.4],8.4,'#f5c531',8.4));at({p:[0,0,19],rx:1.57},()=>{b(0,-2,0,10,8,8,'#d1344b');at({p:[0,7,0],k:.9},()=>H.farandula.g('farandula'))})});b(0,9,-11,4,4,4,'#ffb52e',{glow:1})},
 s:()=>{const W='#d9a066',K='#b07a42';b(0,83,0,38,3,5,WD);b(0,83,0,5,3,26,WD);[[-17,83,0,-26,34,8],[17,83,0,25,47,8],[-8,83,0,-8,64,2],[8,83,0,8,64,2]].forEach(q=>sq(q.slice(0,3),q.slice(3),.45,WH));m2(q=>{sq([q*7,24,0],[q*8,14,1],3.6,W,3.2);b(q*8,13,1,7,4,7,K);sq([q*8,12,1],[q*9,4,0],3.2,W,3);b(q*9,2.4,3,10,5,15,'#2b4c8c');b(q*9,5,9,4,4,4,'#f5c531')});b(0,34,0,27,21,17,'#d1344b',{tx:1.15});at({p:[0,34,8.8]},()=>[[-8,-5],[0,-5],[8,-5],[-4,1],[4,1],[-8,7],[0,7],[8,7]].forEach((q,i)=>at({p:[q[0],q[1],1],rz:.785},()=>b(0,0,0,5,5,1,i%3?'#f5c531':WH,rw))));b(0,23,0,26,4,17,'#f5c531');loop(10,(a,i)=>b(Math.cos(a)*13,46,Math.sin(a)*10,9,3,8,i%2?'#fff3e2':'#f5c531'));sq([-16,43,0],[-22,32,3],3.4,W,3);b(-22,31,3,7,5,7,K);sq([-22,30,3],[-26,34,9],3,W);b(-26,35,11,8,8,8,'#fff3e2');sq([16,43,0],[23,38,3],3.4,W,3);b(23,38,3,7,5,7,K);sq([23,39,3],[25,47,8],3,W);b(25,49,9,8,8,8,'#fff3e2');at({p:[0,56,3]},()=>{b(0,0,0,18,16,15,W);b(0,-6.4,1,12,5,15,K);m2(q=>{b(q*6.4,-6,8.6,.8,6,.6,INK,rw);b(q*4.2,2.4,7.7,4.8,4.8,.8,WH);b(q*4.2,2.2,8.3,2.2,2.6,.6,INK,rw);b(q*4.2,6,8,5,1.2,1,'#7a3b1a',rw);b(q*6.6,-2,7.8,3,3,.6,'#ff7f8f',rw)});sq([0,-.6,7],[0,-.6,16],1.9,'#d1344b',1.3);[-3,-1,1,3].forEach(x=>b(x,-6,8.8,1.4,2,.5,WH,rw));m2(q=>{sq([q*5,7,0],[q*14,14,0],5,q<0?'#d1344b':'#2b4c8c',3);sq([q*14,14,0],[q*20,5,1],3,q<0?'#d1344b':'#2b4c8c',1);b(q*20.4,3,1,4,4,4,'#f5c531')})})},
 e:()=>{tile('#c9a27c','#6b4a30');b(0,4,0,32,8,26,'#8a5a31');b(0,8.6,0,33,1.4,27,'#c98a4a');b(0,21,-9,30,24,3,'#2b3a6a');m2(q=>{b(q*13,21,-2,7,24,12,'#d1344b');[-1,1].forEach(k=>b(q*13+k*2.2,20,4.4,1.8,22,1.2,'#a8203a',rw));b(q*13,15,4.8,7.4,2,1.4,'#f5c531')});b(0,34,-3,36,5,15,'#d1344b');for(let i=0;i<7;i++)b(-15+i*5,30,5,4.4,5+(i%2)*2,1.4,i%2?'#f5c531':'#d1344b');b(0,39,-3,14,6,6,'#f5c531');b(0,39,.4,8,3.4,.8,'#fff3e2',rw);[[-5,5],[5,2]].forEach((q,i)=>at({p:[q[0],9,q[1]],k:.42},()=>human('farandula',{bw:12,bh:11,bd:8,leg:7,head:i?'z':'g',c:i?'#2b4c8c':'#d1344b',L:[4,1.1,2],R:[4,1.1,2]})));for(let i=0;i<5;i++)b(-14+i*7,7,13.6,2.6,2.6,1.4,'#fff2a8',{glow:1})}}};

/* ---- lo que faltaba para tener el ejército completo ---- */
const NUE=['panal','brasa','duna','calaca','prisma','confite','farandula'];
const hexa=(r,z,d,c)=>loop(3,a=>at({p:[0,0,z],rz:a/2},()=>b(0,0,0,r*1.75,r,d,c,rw)));
Object.assign(H.panal,{
 d:t=>{b(0,0,0,16,14,14,'#c97a0a');b(0,7.6,0,12,3,11,HON);slit(t,.6,7.2,11);m2(q=>{b(q*8,0,0,2,9,9,'#3a2414');sq([q*4,8,2],[q*7,16,5],1,'#3a2414')})},
 e:t=>{base(t);b(0,5,-.4,15,5,14,HON);b(0,2.2,0,15.4,1.6,14.4,'#3a2414');m2(q=>sq([q*3.4,7,2],[q*6,16,5],1,'#3a2414'));b(0,8.6,0,4,4,9,'#3a2414');b(0,-4.4,6,9,3,2,'#3a2414')},
 m:t=>{base(t);b(0,-5,5.6,8,6,3,WH,{tx:1.3});[0,1,2].forEach(i=>b(0,7+i*3.4,0,16-i*4,3.6,15-i*4,i%2?'#e39a12':HON));b(0,17.6,0,3,3,3,'#ffcf4a',{glow:1})},
 s:t=>{skull('#2a1a12');b(0,.4,6.2,11,4.4,.8,HON,rw);eyes(t,.4,6.8,2.8);m2(q=>sq([q*3,5,3],[q*8,12,9],1,HON,.6));b(0,6.2,0,13.6,2,12.6,HON)}});
Object.assign(H.brasa,{
 a:t=>{b(0,0,0,13,11,12,'#3f3438');b(0,-3.2,7,8.6,4.4,6,'#3f3438');eyes(t,1.4,6.2,3.4);b(0,5.4,0,14.6,3.4,13.4,'#8a3a22');b(0,-3.6,10.2,6,1,.6,LAVA,g1);sq([4,6,-3],[7,17,-7],1.8,LAVA,.2,1)},
 e:t=>{b(0,0,0,13,12,12,'#2c2427');b(0,-3,7,9,5,6,'#2c2427');eyes(t,1.4,6.2,3.4);m2(q=>{sq([q*5,4,0],[q*12,8,2],2.6,'#6a5a60',2);sq([q*12,8,2],[q*12,17,5],2,'#6a5a60',.2)});b(0,6.4,0,9,2,12,LAVA,{glow:1})},
 m:t=>{b(0,0,0,13,11,12,'#6a5a60');b(0,-3.2,7,8.6,4.4,6,'#6a5a60');eyes(t,1.4,6.2,3.4);b(0,-7.6,7,7,6,3,'#cfc6c9',{tx:1.3});b(0,7,0,12,3,11,'#2c2427');sq([0,8,0],[0,18,0],3.4,LAVA,.2,1);m2(q=>sq([q*3.4,8,0],[q*5,14,0],2,'#ffb52e',.2,1))},
 s:t=>{skull('#1f191b');b(0,.2,6.2,10,3,.7,LAVA,g1);b(0,-4,6.6,9,4,2,'#3f3438');at({p:[0,6,-3],rx:-.5},()=>b(0,2,0,14,8,8,'#1f191b',{tx:.3}))}});
const turb=(c,c2)=>{b(0,5,0,15,5,14,c);b(0,8.6,-.6,11,3.6,10.6,c);b(0,3.4,0,15.6,1.8,14.6,c2)};
Object.assign(H.duna,{
 a:t=>{b(0,0,0,13,12,12,'#c98f3e');b(0,1.6,6.2,10.6,4,.8,'#a8693f',rw);eyes(t,1.6,6.8,2.6);b(0,5.6,0,14.4,4,13.4,'#c98f3e');b(0,-3,-6.6,12,12,3,'#c98f3e');b(0,8,3,3,3,3,'#ff6b3d')},
 d:t=>{b(0,0,0,15.6,14,14,'#c98f3e');slit(t,1,7.2,11);b(0,-4,7.2,6,5,.8,'#8a5a24',rw);sq([0,7,0],[0,16,0],2.4,GOLD,.2);b(0,-7,0,17,3,16,'#1aa79a')},
 e:t=>{base(t);turb('#1aa79a','#ff6b3d');sq([0,8,5],[0,19,3],1.8,'#f4ead2',.3);b(0,-4.6,5.6,10,4,3,'#2b1c14')},
 m:t=>{base(t);b(0,-6,5.4,9,8,3.4,'#f4ead2',{tx:1.3});b(0,8,0,14,8,13,'#f4ead2',{tx:.6,tz:.6});b(0,4.6,0,15,2,14,GOLD);b(0,13,0,4,4,4,'#4be0c8',{glow:1})},
 s:t=>{skull('#14524d');b(0,1.4,6.2,10.4,3.6,.8,'#a8693f',rw);eyes(t,1.4,6.8,2.6);b(0,6,-1,15,4,14,'#0f3f3b');b(0,-5,-3,16,6,12,'#0f3f3b')}});
const calB=()=>at({k:1},calav);
Object.assign(H.calaca,{
 a:t=>{calB();b(0,7,0,17,3,16,'#17b8b0');b(0,10,-1,11,4,11,'#17b8b0');petal(-6,8.6,6,2.1,'#ffa21a','#ffd34d')},
 d:t=>{calB();b(0,5.6,-1,16,6,15,'#ffa21a');b(0,2,-7,16,12,3,'#ffa21a');m2(q=>b(q*8.2,0,0,2,9,9,'#c97400'));petal(0,8,7,2.4,'#d81e78','#ffd34d')},
 e:t=>{calB();[-5,-2.5,0,2.5,5].forEach((x,i)=>sq([x*.8,6,-1],[x*1.9,21-Math.abs(x)*1.1,-4],2.1,['#d81e78','#ffa21a','#17b8b0','#ffa21a','#d81e78'][i],.8));b(0,6.6,0,15,2.6,14,GOLD)},
 m:t=>H.calaca.c(t),
 s:t=>{calB();b(0,3,-1,16,12,14,'#1c1430',{tx:.8,tz:.8});b(0,2,6,11.6,9.4,1.4,'#fbf4e6');m2(q=>{b(q*3,2,6.8,3.6,3.8,.6,INK,rw);b(q*3,2,7.2,1.6,1.6,.4,'#4be0e6',g1)})}});
Object.assign(H.prisma,{
 a:t=>{b(0,0,0,12,12,11,'#f4f1ff');eyes(t,-.4,5.8,2.9);b(0,5,0,14,4,13,'#c9a2ff');b(0,7.6,0,10,3,9,'#e6d6ff');sq([5,6,-2],[9,17,-6],2.4,'#ff9bd2',.2,1)},
 e:t=>{b(0,0,0,12,12,11,'#f4f1ff');eyes(t,-.4,5.8,2.9);b(0,5.4,0,14,3,13,'#ffd86b');[[-5,13,'#8ff0dc'],[0,19,'#ff9bd2'],[5,13,'#c9a2ff']].forEach(q=>sq([q[0],6,0],[q[0]*1.3,q[1],-1],2.4,q[2],.1,1))},
 m:t=>{b(0,0,0,12,12,11,'#f4f1ff');eyes(t,-.4,5.8,2.9);loop(7,(a,i)=>at({p:[Math.sin(a)*8.6,Math.cos(a)*8.6+1,-5],rz:-a},()=>sq([0,0,0],[0,6,0],2,['#ff7a9c','#ffb35a','#ffe95a','#7ef0c8','#8fb2ff','#c9a2ff','#ff9bd2'][i],.2,1)));b(0,6,0,12.6,2,11.6,'#ffd86b')},
 s:t=>{b(0,0,0,12.6,12.6,11.6,'#5b4a8c');b(0,.4,6,10,3,.6,'#8ff0dc',g1);b(0,6.6,-1,14,3,13,'#46397a');sq([0,7,-2],[0,15,-6],3,'#8ff0dc',.2,1)}});
const gall=()=>{b(0,0,0,14,13,8,'#c07a3e');hueso('ojos',{p:[0,.8,4.4]},()=>m2(q=>b(q*3,0,0,2.4,2.8,.7,CHO)));[-2,0,2].forEach(x=>b(x,-3.4+Math.abs(x)*.4,4.4,1.8,1.2,.6,WH,rw))};
Object.assign(H.confite,{
 a:t=>{gall();b(0,7.4,0,16,4,12,'#7fe0c4');b(0,10.6,0,11,4,9,'#7fe0c4');b(0,8.8,0,16.4,1.4,12.4,WH);b(4,13.6,1,3,3,3,'#e8304f')},
 d:t=>{b(0,0,0,15,14,13,'#8a4d2a');slit(t,1,6.8,10);b(0,7.6,0,16,3,14,WH);[-5,0,5].forEach(x=>b(x,5,7,3,4,1.4,WH));b(0,10.6,0,5,4,5,'#ff5f7c')},
 e:t=>{gall();b(0,7,0,16,4,11,'#ff8fbe');b(0,11,0,12,4,8.6,'#fff3f8');b(0,14.6,0,8,4,6,'#ff8fbe');b(0,18,0,4,4,4,'#fff3f8')},
 m:t=>{gall();b(0,-6.4,4,8,4,3,WH);b(0,7.4,0,15,4,11,WH);b(0,13,0,18,8,14,WH,{tx:1.05})},
 s:t=>{b(0,0,0,13,13,9,'#3a2016');m2(q=>b(q*3,.8,4.8,2.6,2.2,.6,WH,g1));b(0,-3.8,4.6,13.4,5,1,'#e8304f');b(0,6.6,0,14,2.4,10,'#24120b')}});
const caraF=()=>{b(0,0,0,12.6,12,11.6,'#fff3e2');eyes('farandula',.6,6.1,3);b(0,-1.4,6.8,2.6,2.6,2,'#e8304f');mouth(-4,6.1,'#d1344b',6)};
Object.assign(H.farandula,{
 a:t=>{b(0,0,0,12.6,12,11.6,'#e9b988');eyes(t,.6,6.1,3);b(0,-2.6,6.4,7,1.4,.8,'#3a2016',rw);b(0,5.4,0,16,2,16,'#2b8a5a');b(0,9,-1,9,6,9,'#2b8a5a',{tx:.4,tz:.7});sq([5,7,0],[11,16,-6],1.4,'#d1344b',.3)},
 d:t=>{b(0,0,0,16,14,14,'#d9a066');m2(q=>{b(q*3.6,1.6,7.2,4.4,4.4,.6,WH,rw);b(q*3.6,1.6,7.6,2,2.4,.5,INK,rw);b(q*5.4,-5,7.2,.8,5,.6,INK,rw)});[-3,-1,1,3].forEach(x=>b(x,-4.6,7.3,1.5,2.4,.6,WH,rw));b(0,8.6,0,17,4,15,'#d1344b');b(0,12.6,0,5,5,5,'#f5c531')},
 e:t=>{b(0,0,0,12.6,12,11.6,'#e9b988');b(0,1.4,6.2,12.6,4.4,1.2,INK);m2(q=>b(q*3,1.4,7,2.4,2,.5,WH,g1));b(0,-3,6.4,8,1.4,.8,INK,rw);b(0,5.8,0,20,2,16,'#2b4c8c');b(0,8.6,0,12,5,11,'#2b4c8c');sq([-5,8,0],[-13,16,-5],2.6,WH,.4)},
 m:t=>{b(0,0,0,12.6,12,11.6,'#e9b988');eyes(t,.6,6.1,3);b(0,-6.4,5,7,7,3,'#cfd6e6',{tx:1.3});b(0,13,-1,13,18,12,'#2b4c8c',{tx:.15,tz:.15});b(0,5.4,0,17,2,16,'#2b4c8c');[[-3,9],[3,12],[0,16]].forEach(q=>b(q[0],q[1],5-q[1]*.24,2.2,2.2,1.4,'#f5c531',g1))},
 s:t=>{b(0,0,0,12.6,12,11.6,'#2a2038');b(-3.2,0,6,6.4,12,.8,WH,rw);b(3.2,0,6,6.4,12,.8,'#d1344b',rw);m2(q=>b(q*3,1.4,6.7,2.6,2.6,.6,INK,rw));m2(q=>{sq([q*4,5,0],[q*12,12,0],3,q<0?WH:'#d1344b',1.4);b(q*12.6,13,0,2.8,2.8,2.8,'#f5c531')})}});
Object.assign(MEL,{
 panal(){haft(-12,20);sq([0,20,0],[0,30,0],2,'#3a2414',.1)},
 brasa(){haft(-7,16,'#2c2427',1.6);b(0,19,0,12,8,8,'#2c2427');b(0,19,4.2,8,3,.6,LAVA,g1)},
 duna(){haft(-4,3,'#5a3d2b');b(0,3,0,7,1.6,3,GOLD);sq([0,3,0],[4,14,0],2,SI,2.2);sq([4,14,0],[-1,25,0],2.2,SI,.1)},
 calaca(){haft(-5,2,WD);b(0,2,0,6,2,3,'#ffa21a');sq([0,2,0],[1,20,0],2.4,SI,2.8);sq([1,20,0],[5,25,0],2.4,SI,.1)},
 prisma(){haft(-12,16,'#ffd86b');at({p:[0,24,0]},()=>gem(0,6,16,'#ff9bd2','#8ff0dc'))},
 confite(){for(let i=0;i<7;i++)b(0,-7+i*4,0,3,4,3,i%2?WH:'#e8304f');sq([0,20,0],[5,25,0],1.8,'#e8304f',1.6)},
 farandula(){haft(-6,12,'#f5c531');b(0,20,0,8,17,3,WD)}});
Object.assign(RAN,{
 panal(){b(0,0,2,5,5,18,'#c97a0a');b(0,0,10,18,2.4,2.4,'#3a2414');m2(q=>sq([q*9,0,10],[0,0,0],.4,WH));sq([0,1,8],[0,1,21],1.6,'#3a2414',.1)},
 brasa(){sq([0,0,-4],[0,0,12],2.4,'#2c2427',3);b(0,0,15,6,6,6,LAVA,{glow:1});b(0,0,19,4,4,4,'#ffb52e',{glow:1})},
 duna(){bow('#c98f3e',15,GOLD)},calaca(){bow('#17b8b0',15,'#ffa21a',1);[-1,1].forEach(q=>petal(0,q*13,2,2,'#d81e78','#ffd34d'))},
 prisma(){bow('#ffd86b',16,'#ff9bd2',1);[-1,1].forEach(q=>sq([0,q*10,3],[0,q*17,2],1.8,'#8ff0dc',.2,1))},
 confite(){sq([0,-6,0],[0,4,0],1.6,WH);m2(q=>sq([0,4,0],[q*6,13,0],1.6,'#e8304f',1.3));m2(q=>sq([q*6,13,0],[0,8,-7],.6,'#ff8fbe'));b(0,8,-7,5.4,5.4,5.4,'#b06be0')},
 farandula(){loop(3,(a,i)=>{const z=4+i*3;sq([-3+i*3,-4,z],[-3+i*3,5,z],1,WD);sq([-3+i*3,5,z],[-3+i*3,14,z],1.8,SI,.1);b(-3+i*3,-5,z,2,3,2,['#d1344b','#f5c531','#2b4c8c'][i])})}});
Object.assign(SHI,{
 panal(){hexa(11,0,3,'#c97a0a');hexa(7,2,2,HON)},
 brasa(){b(0,0,0,20,26,4,'#2c2427');[[-4,5,.5],[3,-2,-.4],[-2,-8,.3]].forEach(q=>at({p:[q[0],q[1],2.4],rz:q[2]},()=>b(0,0,0,2,11,1,LAVA,g1)));b(0,13.6,0,21,2,5,LAVA,{glow:1})},
 duna(){b(0,0,0,19,25,3,'#c98f3e',{tx:.8});b(0,0,1.8,13,19,1.2,'#1aa79a');b(0,2,3,6,6,1.4,'#ff6b3d');m2(q=>b(q*4,-7,2.8,2,5,1,GOLD))},
 calaca(){b(0,0,0,20,25,3,'#3b2357');at({p:[0,3,2.6],k:.82},()=>{b(0,0,0,13,11,2,'#fbf4e6');m2(q=>b(q*3,.6,1.3,3.6,4,.6,INK,rw));b(0,-5.4,.4,9,3,1.4,'#fbf4e6')});[[-7,-8],[0,-10],[7,-8]].forEach((q,i)=>petal(q[0],q[1],2.4,2,i%2?'#d81e78':'#ffa21a','#ffd34d'))},
 prisma(){b(0,0,0,20,26,2.6,'#ffd86b');b(0,0,1.6,16,22,1,'#d6fbff',g1);at({p:[-3,4,2.4],rz:-.6},()=>b(0,0,0,3,13,.5,WH,g1))},
 confite(){b(0,0,0,21,23,3.4,'#8a4d2a');[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>b(q[0]*5,q[1]*5.4,2.2,8,8.6,1.6,'#a9652f'))},
 farandula(){b(0,0,0,20,25,3,'#d1344b');m2(q=>m2(p=>at({p:[q*4.6,p*5.6,1.8],rz:.785},()=>b(0,0,0,6,6,1,q*p>0?'#f5c531':WH,rw))));at({p:[0,0,2.6],rz:.785},()=>b(0,0,0,5,5,1.4,'#2b4c8c'))}});
Object.assign(GRT,{
 panal(){haft(-8,1,'#3a2414');b(0,3,0,10,3,4,HON);b(0,18,0,5,28,2.4,'#3a2414',{tx:.2});[9,16,23].forEach(y=>b(0,y,0,5.4-y*.06,2.4,3,HON))},
 brasa(){haft(-9,1,'#2c2427',1.7);b(0,3,0,12,4,5,'#2c2427');b(0,18,0,7,28,3,'#3f3438',{tx:.6});b(0,18,1.6,2.4,25,.8,LAVA,g1)},
 duna(){haft(-8,1,'#5a3d2b');b(0,2,0,11,2.4,4,GOLD);sq([0,3,0],[6,16,0],2.8,SI,3.4);sq([6,16,0],[1,32,0],3.4,SI,.2)},
 calaca(){haft(-8,1,'#2a2038');b(0,2,0,11,3,4,'#d81e78');b(0,18,0,4.4,30,1.8,'#fbf4e6',{tx:.3});petal(0,3,3,2.4,'#ffa21a','#ffd34d')},
 prisma(){haft(-8,1,'#ffd86b');b(0,2,0,11,2.4,4,'#ffd86b');sq([0,3,0],[0,20,0],3,'#c9a2ff',3.8,1);sq([0,20,0],[0,34,0],3.8,'#8ff0dc',.1,1)},
 confite(){haft(-7,1,WH);b(0,19,0,7,30,4,'#d9a066');[7,14,21,28].forEach(y=>at({p:[0,y,0],rz:.3},()=>b(0,0,0,7.6,2.4,4.6,'#ff8fbe')));b(0,3,0,11,3,5,CHO)},
 farandula(){haft(-7,1,INK);b(0,2,0,12,3,4,'#f5c531');b(0,18,0,2.6,30,1.6,SI,{tx:.3})}});
Object.assign(STF,{
 panal(){haft(-10,14,'#5a3818');b(0,19,0,8,9,8,'#c97a0a');[16,19,22].forEach(y=>b(0,y,0,9.4,1.6,9.4,HON));sq([0,14,3],[0,9,4],1.4,'#ffb52e',.6,1)},
 brasa(){haft(-10,14,'#2c2427',1.6);b(0,16,0,10,4,10,'#2c2427',{tx:1.3,tz:1.3});sq([0,18,0],[0,29,0],4.4,LAVA,.2,1);sq([2,18,2],[4,25,3],2.4,'#ffb52e',.2,1)},
 duna(){haft(-10,18,GOLD);sq([0,18,0],[-6,24,0],1.5,GOLD);sq([-6,24,0],[0,31,0],1.5,GOLD);sq([0,18,0],[6,24,0],1.5,GOLD);sq([6,24,0],[0,31,0],1.5,GOLD);b(0,24,0,5,5,5,'#4be0c8',{glow:1})},
 calaca(){haft(-10,14,'#2a2038');b(0,18,0,8,9,8,'#ffa21a',{glow:1});b(0,23,0,9.4,1.6,9.4,'#d81e78');b(0,13.6,0,9.4,1.6,9.4,'#d81e78')},
 prisma(){haft(-10,14,'#ffd86b');at({p:[0,21,0]},()=>gem(0,9,15,'#8ff0dc','#ffc2e8'))},
 confite(){haft(-10,14,WH);loop(6,a=>b(Math.cos(a)*5,21+Math.sin(a)*5,0,6,6,3.4,'#ff8fbe'));b(0,21,.8,6,6,3.4,WH);b(0,21,2.8,3,3,1,'#e8304f')},
 farandula(){haft(-10,16,INK);loop(5,a=>sq([Math.cos(a+.3)*3,22+Math.sin(a+.3)*3,0],[Math.cos(a+.3)*9,22+Math.sin(a+.3)*9,0],2,'#f5c531',.1,1));b(0,22,0,6,6,4,'#fff2a8',{glow:1})}});
Object.assign(EMB,{
 panal:(w,s,d)=>[.25,.7].forEach(k=>b(0,s*k,0,w*1.05,2.4,d*1.08,'#3a2414')),
 brasa:(w,s,d)=>{b(1,s*.6,d*.54,2,s*.8,.8,LAVA,g1);b(-2,s*.4,d*.54,5,1.4,.8,LAVA,g1);sq([0,2,-4],[2,-3,-15],3,'#3f3438',.6)},
 duna:(w,s,d)=>at({p:[0,s*.6,d*.56],rz:.7},()=>b(0,0,0,w*1.2,3,1,'#ff6b3d',rw)),
 calaca:(w,s,d)=>[.3,.55,.8].forEach(k=>b(0,s*k,d*.55,w*.66,1.3,.8,'#fbf4e6',rw)),
 prisma:(w,s,d)=>b(0,s*.62,d*.56,5,5,1.4,'#ff9bd2',{glow:1}),
 confite:(w,s,d)=>[.3,.62,.92].forEach((k,i)=>b(0,s*k,d*.58,2.4,2.4,1.4,['#e8304f','#7fe0c4','#ffd34d'][i])),
 farandula:(w,s,d)=>[[-3,3],[3,3],[0,6.4],[-3,9.6],[3,9.6]].forEach((q,i)=>at({p:[q[0],q[1],d*.56],rz:.785},()=>b(0,0,0,3.4,3.4,.8,i%2?WH:'#f5c531',rw)))});
Object.assign(MAD,{panal:'#c97a0a',brasa:'#3f3438',duna:'#c98f3e',calaca:'#6a3a8a',prisma:'#b9c4ee',confite:'#a9652f',farandula:'#8a3a4a'});
const TON={panal:HON,brasa:'#3f3438',duna:'#f4ead2',calaca:'#2a2038',prisma:'#e8e2ff',confite:'#c07a3e',farandula:'#d1344b'},BRZ={panal:'#5a3818',brasa:'#3f3438',duna:'#1aa79a',calaca:'#fbf4e6',prisma:'#c4d6ee',confite:'#c07a3e',farandula:'#2b4c8c'};
/* monturas */
Object.assign(LIGHT_,{
 calaca(){return beast({w:8,h:7.6,l:22,leg:12,c:'#fbf4e6',neck:[9,5],head:[7,7,8],sn:[5,4.4,6],eye:'#4be0e6',ear:[2.4,5],lw:2.6,saddle:'#17b8b0',hoof:'#ffa21a',run:2.6,tail:(y,l)=>sq([0,y,-l/2],[0,y+9,-l/2-9],1.6,'#fbf4e6',.6),face:()=>{petal(0,5,2,2.2,'#ffa21a','#ffd34d')}})},
 prisma(){return beast({w:10,h:9.6,l:22,leg:11,c:'#e8f2ff',neck:[10,5],head:[8,8,8],sn:[6,5,6],eye:'#ff5ab0',ear:[2,4],lw:3.2,saddle:'#c9a2ff',hoof:'#ffd86b',run:2.4,tail:(y,l)=>[0,1,2].forEach(i=>sq([0,y+2,-l/2],[(i-1)*5,y-5,-l/2-10],1.8,['#ff9bd2','#8ff0dc','#c9a2ff'][i],.3,1)),face:()=>{sq([0,4,2],[0,17,6],2,'#ff9bd2',.1,1);[0,1,2].forEach(i=>sq([0,3-i*5,-4-i*1.6],[0,8-i*5,-9-i*1.6],2,['#8ff0dc','#c9a2ff','#ffe08a'][i],.3,1))}})}});
Object.assign(HEAVY,{
 panal(){const y=beast({w:15,h:13,l:26,leg:8,c:HON,neck:[1,4],head:[12,11,9],eye:INK,lw:4.6,hoof:'#3a2414',saddle:'#5a3818',face:(a,h,e)=>{m2(q=>{b(q*4.4,1,e*.4,4.6,6,4.4,'#2a1a12');sq([q*2.4,5,3],[q*6,13,9],1.1,'#3a2414');sq([q*2,-4,e/2],[q*3,-8,e/2+4],1.4,'#3a2414',.2)})},tail:(y,l)=>sq([0,y,-l/2],[0,y-2,-l/2-11],3,'#3a2414',.1)});[-8,2].forEach(z=>b(0,14.5,z,15.6,13.4,3.6,'#3a2414'));m2(q=>ala(q,[q*6,23,-6],20,9,'#dff4ff','#bfe6ff',.6));return y},
 brasa(){return beast({w:17,h:14,l:28,leg:8,c:'#3f3438',neck:[0,5],head:[13,11,12],sn:[10,6,6],eye:'#ffd23f',lw:6,barda:'#5a4a50',trim:LAVA,hoof:LAVA,face:(a,h,e)=>{m2(q=>{sq([q*5,4,-2],[q*12,9,2],2.6,'#6a5a60',2);sq([q*12,9,2],[q*11,16,6],2,'#6a5a60',.2)});b(0,-5,e/2+3,8,1.4,1,LAVA,g1);sq([0,2,e/2+4],[0,9,e/2+7],2,'#6a5a60',.2)},tail:(y,l)=>{sq([0,y,-l/2],[0,y+4,-l/2-13],3.4,'#3f3438',1.4);b(0,y+5,-l/2-14,5,5,5,LAVA,{glow:1})}})},
 prisma(){return beast({w:13,h:13,l:26,leg:10,c:'#f4f1ff',neck:[11,5],head:[10,10,10],sn:[7,6,6],eye:'#ff5ab0',ear:[2,4],lw:4,barda:'#c9a2ff',trim:'#ffd86b',hoof:'#ffd86b',run:1.6,face:()=>{sq([0,5,3],[0,22,8],2.6,'#8ff0dc',.1,1);[0,1,2].forEach(i=>sq([0,4-i*5,-5-i*1.6],[0,11-i*5,-10-i*1.6],2.6,['#ff9bd2','#ffe08a','#9fd4ff'][i],.3,1))},tail:(y,l)=>[-1,0,1].forEach(i=>sq([0,y+2,-l/2],[i*5,y-6,-l/2-11],2.2,['#ff9bd2','#8ff0dc','#ffe08a'][i+1],.3,1))})},
 confite(){return beast({w:14,h:13,l:26,leg:9,c:'#fff3f8',neck:[8,4],head:[10,10,9],sn:[7,6,5],snc:'#ffc2dc',ear:[3,4],lw:4.4,barda:'#ff8fbe',trim:WH,hoof:'#8a4d2a',face:()=>{for(let i=0;i<5;i++)b(0,7+i*3,3+i*.8,3.4-i*.5,3,3.4-i*.5,i%2?WH:'#e8304f');[0,1,2].forEach(i=>b(0,3-i*5,-5-i*1.6,4,6,5,['#7fe0c4','#ffd34d','#b06be0'][i]))},tail:(y,l)=>[0,1,2].forEach(i=>b(0,y+2-i*3,-l/2-3-i*3,5,5,5,['#7fe0c4','#ffd34d','#b06be0'][i]))})},
 farandula(){const y=beast({w:18,h:16,l:26,leg:9,c:'#8f9bb0',neck:[2,5],head:[14,13,11],eye:INK,lw:6,barda:'#d1344b',trim:'#f5c531',hoof:'#dfe6f2',face:(a,h,e)=>{sq([0,-2,e/2],[0,-9,e/2+7],3.2,'#8f9bb0',2.6);sq([0,-9,e/2+7],[0,-3,e/2+13],2.6,'#8f9bb0',2);m2(q=>{b(q*10,0,-2,6,14,3,'#7a86a0');sq([q*4,-4,e/2],[q*6,-7,e/2+7],1.6,BONE,.4)});b(0,8,0,10,3,9,'#f5c531');b(0,12,0,4,5,4,'#d1344b')},tail:tail('#7a86a0',5,-7,1.3)});return y}});
const riderN=(t,y,z,h,w,wL)=>rider(t,y,z,h,w,wL);
/* máquinas */
Object.assign(MACH,{
 panal(){b(0,8,0,16,4,26,'#8a5a31');m2(q=>[9,-9].forEach(z=>wheel(q*9.6,6,z,6,HON)));b(0,13,-4,12,8,10,'#c97a0a');at({p:[0,18,2],rx:-.6},()=>{sq([0,-6,0],[0,22,0],1.8,WD);at({p:[0,27,0],rx:.6},()=>{hexa(8,0,12,HON);b(0,0,6.4,5,5,1,'#3a2414',rw)})});[[8,30,6],[-9,34,0]].forEach(q=>{b(...q,3.4,3,4.4,HON);b(q[0],q[1]+2.4,q[2],6,.8,2,'#dff4ff',rw)});crew('panal',[14,0,-8],'e')},
 duna(){b(0,8,0,17,4,28,'#c98f3e');m2(q=>[10,-10].forEach(z=>wheel(q*10,6.4,z,6.4,'#8a5a31')));m2(q=>sq([q*7,10,2],[q*3,28,4],1.9,WD));b(0,28,4,12,3.4,3.4,'#1aa79a');at({p:[0,22,2],rx:-.6},()=>{sq([0,-12,0],[0,24,0],1.8,WD);b(0,26,0,10,3,9,'#1aa79a');b(0,30.6,0,8,7,8,'#8a4a2a');b(0,34,0,4,2,4,'#ff6b3d',{glow:1})});crew('duna',[15,0,-7],'e')},
 calaca(){b(0,8,0,17,4,26,'#6a3a8a');m2(q=>[9,-9].forEach(z=>{wheel(q*10,6,z,6,'#d81e78')}));at({p:[0,16,0],rx:-.62},()=>{for(let i=0;i<4;i++)m2(q=>{const x=q*3.2,y=i>1?3.4:-3.4;sq([x*(i%2?1:.98),y,-8],[x*(i%2?1:.98),y,14],2.4,['#ffa21a','#17b8b0','#d81e78','#7a3fd0'][(i+(q>0?1:0))%4]);sq([x,y,14],[x,y,20],2.4,'#ffd34d',.1,1)})});petal(0,12,14,3,'#ffa21a','#ffd34d');crew('calaca',[15,0,-7],'g')},
 confite(){b(0,8,0,17,5,26,'#8a4d2a');b(0,11,0,18,1.6,27,WH);m2(q=>[9,-9].forEach(z=>{for(let i=0;i<4;i++)at({p:[q*10.4,6.4,z],rx:i*.785},()=>b(0,0,0,2.6,12.8,5.2,i%2?'#ff8fbe':WH,rw))}));at({p:[0,18,2],rx:-.6},()=>{sq([0,-6,0],[0,22,0],2,'#e8304f');b(0,24,0,12,3,11,'#d9a066');b(0,30,0,10,9,10,'#ff5f7c');b(-2,34,3,3,2,3,'#ffd0d8',g1)});crew('confite',[15,0,-7],'m')},
 brasa(){SPEC.crisol('brasa')},prisma(){SPEC.lente('prisma')},farandula(){SPEC.bala('farandula')}});
/* oficios comunes con la paleta de cada una */
const viejo={...R0};
R0.guerrero=t=>N[t]?N[t].g(t):viejo.guerrero(t);
R0.arquero=t=>N[t]?human(t,{bw:9,bh:10.5,bd:7,leg:9,step:-2,turn:.35,head:'a',c:TON[t],ac:BRZ[t],L:t==='farandula'?[3,.72,7]:[2.6,.72,9],wL:RAN[t],R:[1.4,.74,4],deco:both(t==='brasa'||t==='confite'||t==='farandula'?null:quiver(LE),EMB[t])}):viejo.arquero(t);
R0.espadachin=t=>N[t]?human(t,{bw:12,bh:13,bd:8.6,leg:10.5,step:1.6,turn:-.1,head:'e',c:TON[t],lc:mix(ARMOR[t],-.35),ac:ARMOR[t],hand:ARMOR[t],pad:6,R:[4.8,.6,4,{rz:-.22,rx:-.85}],wR:GRT[t],L:[2.4,.38,3],deco:both(cape({panal:'#c97a0a',brasa:'#8a2a16',duna:'#1aa79a',calaca:'#d81e78',prisma:'#8ff0dc',confite:'#ff8fbe',farandula:'#2b4c8c'}[t],14,20),EMB[t])}):viejo.espadachin(t);
R0.monje=t=>N[t]?t==='calaca'?N.calaca.x(t):human(t,{robe:1,noleg:1,leg:0,bw:10,bh:13,bd:9,head:'m',c:{panal:'#fff0c4',brasa:'#5a4a50',duna:'#1aa79a',prisma:'#e8e2ff',confite:'#fff3f8',farandula:'#2b4c8c'}[t],sash:{panal:HON,brasa:LAVA,duna:'#ff6b3d',prisma:'#ff9bd2',confite:'#ff5f7c',farandula:'#f5c531'}[t],ac:{panal:'#e9d6a0',brasa:'#3f3438',duna:'#14857b',prisma:'#c4d6ee',confite:'#ffd3e4',farandula:'#213f78'}[t],R:[4.6,.68,4],wR:STF[t],L:[5.4,.82,5],deco:(w,s)=>b(-w*1.15,s*1.15,5,3.4,3.4,3.4,{panal:HON,brasa:LAVA,duna:'#4be0c8',prisma:'#8ff0dc',confite:'#e8304f',farandula:'#f5c531'}[t],{glow:1})}):viejo.monje(t);
R0.espia=t=>{if(!N[t])return viejo.espia(t);const c={panal:'#3a2414',brasa:'#1f191b',duna:'#14524d',calaca:'#1c1430',prisma:'#46397a',confite:'#3a2016',farandula:'#2a2038'}[t],e={panal:HON,brasa:LAVA,duna:'#ff6b3d',calaca:'#d81e78',prisma:'#8ff0dc',confite:'#e8304f',farandula:'#d1344b'}[t];human(t,{bw:10,bh:10.5,bd:7.4,leg:7.6,step:3.4,lean:.2,turn:-.15,head:'s',hk:.92,hz:1.5,c,lc:INK,ac:c,R:[5.4,.75,2,{rx:-.9,rz:-.6}],wR:()=>dagger(e),L:[4.6,.6,6,{rx:.35,rz:.5}],wL:()=>dagger(e),deco:(w,s,d)=>{at({p:[0,s-1,-d*.5],rx:.35},()=>b(0,-7,0,12,15,1.6,mix(e,-.35),{tx:.6,raw:1}));at({p:[2,s,-d*.5],rx:-1.1,ry:.3},()=>b(0,-6,0,3,13,1.4,e,rw))}})};
R0.jinete=t=>t==='calaca'||t==='prisma'?rider(t,LIGHT_[t](),-2,0,spear(t==='calaca'?'#17b8b0':'#ff9bd2')):viejo.jinete(t);
R0.caballero=t=>N[t]&&HEAVY[t]?rider(t,HEAVY[t](),-2,1,lance({brasa:LAVA}[t]||SI,{panal:HON,brasa:LAVA,prisma:'#8ff0dc',confite:'#ff8fbe',farandula:'#f5c531'}[t]),()=>at({k:.6,p:[-2,0,2],ry:-.6},()=>SHI[t]())):viejo.caballero(t);
Object.assign(SPEC,{zangano:N.panal.x,cerera:N.panal.y,salamandra:N.brasa.x,crisol:N.brasa.y,fenec:N.duna.x,escarabajo:N.duna.y,catrina:N.calaca.x,huesudo:N.calaca.y,espejo:N.prisma.x,lente:N.prisma.y,galleta:N.confite.g,gominola:N.confite.x,caracol:N.confite.y,arlequin:N.farandula.g,zancudo:N.farandula.x,bala:N.farandula.y});
Object.assign(SUP,{reina:N.panal.s,volcan:N.brasa.s,gusano:N.duna.s,alebrije:N.calaca.s,cristal:N.prisma.s,tarta:N.confite.s,marioneta:N.farandula.s});
/* ---------- edificios ---------- sin peana: van sobre la casilla del mapa */
const sinTile=f=>()=>{const m=M;f();};
const EDI={
 celda(){[[0,0],[9,2],[-9,2],[4.5,-8],[-4.5,-8],[0,10]].forEach(([x,z],i)=>{const h=i?6+i%3*2:13;loop(3,a=>at({p:[x,h/2,z],ry:a/2},()=>b(0,0,0,9.4,h,5.4,i%2?'#e39a12':HON,rw)));loop(3,a=>at({p:[x,h+.3,z],ry:a/2},()=>b(0,0,0,6.2,1,3.6,'#ffcf4a',g1)))})},
 jalea(){b(0,2,0,24,4,24,'#8a5a31');for(let i=0;i<5;i++){const r=[12,14,13,10,6][i];loop(4,a=>at({p:[0,7+i*6,0],ry:a/2},()=>b(0,0,0,r*1.7,6.4,r*.72,i%2?'#e39a12':HON,rw)))}b(0,10,12.4,7,9,2,'#3a2414',rw);b(0,37,0,8,3,8,GOLD);loop(5,a=>sq([Math.cos(a)*3.4,38,Math.sin(a)*3.4],[Math.cos(a)*4.4,44,Math.sin(a)*4.4],1.2,GOLD,.1))},
 carbonera(){loop(6,(a,i)=>sq([Math.cos(a)*13,0,Math.sin(a)*13],[Math.cos(a)*1.5,20,Math.sin(a)*1.5],2.6,i%2?'#3a2a26':'#4a3631',1.4));b(0,4,0,14,8,14,LAVA,{glow:1,tx:.4,tz:.4});b(0,.6,0,28,1.2,28,'#4a3d42');[[2,24,0,5],[5,30,-2,4]].forEach(q=>b(q[0],q[1],q[2],q[3],q[3],q[3],'#a89da3'));[[13,-9],[-14,8]].forEach(([x,z])=>{b(x,1.6,z,5,3.4,5,'#2a2023');b(x,3.4,z,2.4,1,2.4,LAVA,g1)})},
 horno(){b(0,8,0,27,16,24,'#3f3438',{tx:.8,tz:.8});b(0,8,11.4,12,10,3,LAVA,g1);b(0,14,11.8,16,3,4,'#2c2427');m2(q=>b(q*7.4,7,11.8,3,13,4,'#2c2427'));b(5,23,-3,10,18,10,'#4a3d42',{tx:.8,tz:.8});b(5,32.4,-3,6,1.6,6,LAVA,{glow:1});b(6,37,-3,5,5,5,'#a89da3');b(9,42,-4,4,4,4,'#c4bbc0')},
 fumarola(){b(0,10,0,36,20,34,'#5a4a50',{tx:.42,tz:.42});b(0,20,0,15,2,14,LAVA,{glow:1});[[6,9,13,.3],[-7,8,13,-.2]].forEach(q=>at({p:[q[0],q[1],q[2]],rx:-.62,rz:q[3]},()=>b(0,0,0,2.6,14,1.2,LAVA,g1)));[[0,26,0,6],[3,32,-2,5],[-1,38,-1,4]].forEach((q,i)=>b(q[0],q[1],q[2],q[3],q[3],q[3],i?'#c4bbc0':'#ffb52e',{glow:i?0:1}))},
 caravasar(){b(0,7,0,30,14,28,'#e3bd74');b(0,14.6,0,32,2,30,'#c98f3e');b(0,6,14.4,10,11,1,'#7a3b2a',rw);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([q,s])=>{b(q*14,11,s*13,7,22,7,'#ecd191');b(q*14,24,s*13,8,5,8,'#1aa79a',{tx:.2,tz:.2})});b(0,19,-3,14,8,13,'#1aa79a',{tx:.6,tz:.6});b(0,25,-3,5,5,5,GOLD);b(15,3,17,6,6,6,'#d8643a');b(-16,3,17,7,6,6,'#1aa79a')},
 altar(){[[0,26,22,'#d81e78'],[1,20,17,'#7a3fd0'],[2,14,12,'#17b8b0']].forEach(([i,w,d,c])=>{b(0,2.6+i*5.2,-2,w,5.2,d,c);b(0,5.2+i*5.2,-2,w+1,1,d+1,WH)});at({p:[0,21,-2],k:.6},calav);[[-9.6,7,6],[9.6,7,6],[-7,12.4,3],[7,12.4,3]].forEach(q=>{b(q[0],q[1]+1,q[2],2.4,4.4,2.4,WH);sq([q[0],q[1]+3,q[2]],[q[0],q[1]+7,q[2]],1.2,'#ffb52e',.1,1)});[[-6,11],[2,12],[9,10]].forEach((q,i)=>petal(q[0],2.4,q[1],2.2,i%2?'#ffa21a':'#d81e78','#ffd34d'))},
 panteon(){b(0,3,0,32,6,28,'#ece2d0');[-11,-4,4,11].forEach(x=>b(x,14,11,3.6,17,3.6,WH));b(0,13,-2,26,15,18,'#7a3fd0');b(0,12,7.4,8,13,1,'#1c1430',rw);b(0,23.6,0,32,3,28,'#d81e78');b(0,30,0,28,10,24,'#ffa21a',{tx:.2,tz:.8});at({p:[0,28,12.6],k:.55},calav);for(let i=0;i<6;i++)petal(-12+i*4.8,21,13.6,1.9,i%2?'#d81e78':'#ffd34d','#ffffff')},
 prisma(){b(0,2.4,0,18,4.8,18,'#f4f1ff');b(0,5.6,0,12,2.4,12,'#ffd86b');at({p:[0,20,0]},()=>gem(0,15,28,'#ff9bd2','#b7f3ff'));[['#c9a2ff',-12,8,7],['#ffe08a',12,9,6]].forEach(q=>sq([q[1],0,q[2]],[q[1]+1,q[3],q[2]],2.4,q[0],.1,1))},
 faro(){b(0,3,0,24,6,24,'#f4f1ff');for(let i=0;i<3;i++)b(0,11+i*9,0,15-i*2.4,9,15-i*2.4,i%2?'#c9a2ff':'#f4f1ff');b(0,33,0,14,2.4,14,'#ffd86b');at({p:[0,43,0]},()=>gem(0,10,17,'#8ff0dc','#ffc2e8'));[['#ff7a9c',-2.4],['#ffe95a',-.8],['#7ef0c8',.8],['#8fb2ff',2.4]].forEach(q=>sq([4,42+q[1]*.4,q[1]*.4],[24,37+q[1],q[1]],1,q[0],1.3,1))},
 obrador(){b(0,8,0,25,16,21,'#c07a3e');b(0,21,0,32,12,28,'#8a4d2a',{tx:.1});b(0,17,0,33,2.4,29,WH);b(0,27,0,7,2,29,WH);b(0,6.4,10.8,7,11,1,'#e8304f');m2(q=>{b(q*8.4,8.4,10.8,5,5,1,'#fff2a8',g1);b(q*8.4,8.4,11.4,5.4,1,.6,WH,rw)});b(8,30,-4,5,10,5,'#ff8fbe');[[8,38,-4,6],[10,43,-5,4.6]].forEach(q=>b(q[0],q[1],q[2],q[3],q[3],q[3],'#fff3f8'))},
 teatro(){b(0,3,0,32,6,26,'#8a5a31');b(0,6.6,0,33,1.4,27,'#c98a4a');b(0,19,-9,30,24,3,'#2b3a6a');m2(q=>{b(q*13,19,-2,7,24,12,'#d1344b');b(q*13,13,4.8,7.4,2,1.4,'#f5c531')});b(0,32,-3,36,5,15,'#d1344b');for(let i=0;i<7;i++)b(-15+i*5,28,5,4.4,5+(i%2)*2,1.4,i%2?'#f5c531':'#d1344b');b(0,37,-3,14,6,6,'#f5c531');at({p:[-5,7,5],k:.42},()=>N.farandula.g('farandula'));at({p:[5,7,2],k:.42},()=>human('farandula',{bw:12,bh:11,bd:8,leg:7,head:'z',c:'#2b4c8c',L:[4,1.1,2],R:[4,1.1,2]}));for(let i=0;i<5;i++)b(-14+i*7,5,13.6,2.6,2.6,1.4,'#fff2a8',{glow:1})}};
const EDT={panal:['celda','jalea'],brasa:['carbonera','horno','fumarola'],duna:['caravasar'],calaca:['altar','panteon'],prisma:['prisma','faro'],confite:['obrador'],farandula:['teatro']};
/* las figuras de las propuestas ya venían a su escala */
const build0=build;build=function(st,t,k){if(NUE.includes(t)&&(SPEC[k]&&!BAR.includes(k)||SUP[k]&&N[t]))return()=>{ST_=P=STYLES[st];at({ry:-Math.PI/4},()=>at({k:SUP[k]?.86:/zangano|salamandra|fenec|escarabajo|caracol|huesudo|zancudo/.test(k)?1:1.1},()=>(SPEC[k]||SUP[k])(t)))};return build0(st,t,k)};
window.TRIBU=Object.keys(T).filter(t=>window.TRI.TRIBES[t]);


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
