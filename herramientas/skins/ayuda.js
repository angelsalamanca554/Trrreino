/* ---- piezas comunes de las skins ---- */
const SK_={};
const RW={raw:1},GL={glow:1},GR={raw:1,glow:1};
const C=(x,y,z,w,h,d,c,o)=>b(x,y+h/2,z,w,h,d,c,o);
const cy=(x,y,z,r,h,c,r2,n=8,g)=>rod([x,y,z],[x,y+h,z],r,r2??r,c,n,g);
const tej=(x,y,z,w,h,d,c)=>C(x,y,z,w,h,d,c,{tz:.04,raw:1});          // cumbrera en x (hastial a la derecha)
const tejx=(x,y,z,w,h,d,c)=>C(x,y,z,w,h,d,c,{tx:.04,raw:1});         // cumbrera en z (hastial de frente)
const pir=(x,y,z,w,h,c,k=.04)=>C(x,y,z,w,h,w,c,{tx:k,tz:k,raw:1});
const cup=(x,y,z,r,c,k=1)=>{cy(x,y,z,r,r*.45*k,c,r*.9);cy(x,y+r*.45*k,z,r*.9,r*.33*k,c,r*.6);cy(x,y+r*.78*k,z,r*.6,r*.2*k,c,r*.15)};
const V=(x,y,z,w,h,c='#ffdf8a',g=1)=>b(x,y,z,w,h,.7,c,{raw:1,glow:g});      // ventana al frente (+z)
const VX=(x,y,z,w,h,c='#ffdf8a',g=1)=>b(x,y,z,.7,h,w,c,{raw:1,glow:g});     // ventana al lado (+x)
const pal=(x,y,z,h,c=WD,r=1)=>sq([x,y,z],[x,y+h,z],r,c);
const ban=(x,y,z,h,c,w=9,a=6)=>{pal(x,y,z,h,'#6b4527',.8);b(x+w/2+.6,y+h-a/2-.5,z,w,a,.8,c,RW)};
const aro=(r,y,z,c,g,n=8,e=1.1)=>{for(let i=0;i<n;i++){const a=i*6.2832/n,d=(i+1)*6.2832/n;sq([Math.cos(a)*r,y,z+Math.sin(a)*r],[Math.cos(d)*r,y,z+Math.sin(d)*r],e,c,e,g)}};
const rueda=(r,c,e=1.1,n=8,g)=>{for(let i=0;i<n;i++){const a=i*6.2832/n,d=(i+1)*6.2832/n;sq([Math.cos(a)*r,Math.sin(a)*r,0],[Math.cos(d)*r,Math.sin(d)*r,0],e,c,e,g)}}; // aro vertical mirando a +z
const giro=(n,f,o=0)=>{for(let i=0;i<n;i++){const a=i*6.2832/n+o;f(Math.cos(a),Math.sin(a),i,a)}};
const flor=(x,y,z,c,c2='#ffe27a',r=1.7)=>{m2(q=>{b(x+q*r,y,z,r*1.3,r*1.3,1.2,c,RW);b(x,y+q*r,z,r*1.3,r*1.3,1.2,c,RW)});b(x,y,z+.5,r*1.2,r*1.2,1.2,c2,RW)};
const cara=(c,ec,y=0,w=13)=>{b(0,0,0,w,12,12,c);m2(q=>b(q*3,y,6.1,2,2.8,.6,ec,RW))};
const filo=(a,b_,r=2.2,c=SI)=>{sq([0,a,0],[0,b_-6,0],r,c,r*.9);sq([0,b_-6,0],[0,b_,0],r*.9,c,.1)};
const suelo=s=>{const g=s.gr,g2=s.gr2||mix(g,-.07),e=s.gl||'#8a5f3c';C(0,-11,0,122,6,122,mix(e,-.25),RW);C(0,-5,0,122,3.4,122,e,RW);
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)C(i*40.6,-1.6,j*40.6,40.4,1.6,40.4,(i+j)%2?g2:g,RW);
 const p=s.pl;if(p){C(-3,0,-3,66,.7,66,p,RW);C(37,0,-3,16,.7,10,p,RW);C(-3,0,37,10,.7,16,p,RW)}
 if(s.te)s.te()};
/* nueva skin: paleta, cabezas (g,a,d), armas (w,r,s), detalle (e), superunidad (G) y ciudad (casa, torre, edi, arb, roc) */
const N_=(k,s)=>{SK_[k]=s;T[k]={n:s.n,c:s.c,c2:s.c2,sk:s.sk||'#eab98f',leg:s.leg,eye:s.eye||'#ffe27a',ec:s.ec||INK};H[k]={g:()=>s.g(k),a:()=>s.a(k),d:()=>s.d(k)};MEL[k]=s.w;RAN[k]=s.r;SHI[k]=s.s;ARMOR[k]=s.ar;EMB[k]=s.e};
const antena=(c='#3a2414')=>m2(q=>{sq([q*3,5,2],[q*6,15,4],.8,c);b(q*6,15.6,4,2.6,2.6,2.6,'#f0b429')});
const hexa=(r,h,c,y=0,k=1)=>rod([0,y,0],[0,y+h,0],r,r*k,c,6),hexaEn=(x,z,r,h,c)=>at({p:[x,0,z]},()=>hexa(r,h,c));
const oreja=t=>m2(q=>sq([q*6,0,0],[q*12,3.4,-2],2,T[t].sk,.2));
