/* ---- piezas de las skins premium ---- TT es el momento del bucle, de 0 a 1 */
const sn=(k=1,f=0)=>Math.sin(6.2832*(TT*k+f)),cs=(k=1,f=0)=>Math.cos(6.2832*(TT*k+f)),fr=x=>x-Math.floor(x),rn=(i,s=1)=>fr(Math.sin(i*127.1+s*311.7)*43758.5453);
const sube=(n,h,f,s=1,R=56)=>{for(let i=0;i<n;i++){const p=fr(TT+rn(i,s));f((rn(i,s+3)-.5)*2*R,h*p,(rn(i,s+7)-.5)*2*R,p,i)}};
const cae=(n,h,f,s=1,R=56)=>sube(n,h,(x,y,z,p,i)=>f(x+sn(1,i*.17)*4,h-y,z,p,i),s,R);
const orb=(r,f,n=1,v=1,o=0)=>{for(let i=0;i<n;i++){const a=6.2832*(TT*v+i/n)+o;f(Math.cos(a)*r,Math.sin(a)*r,i,a)}};
const estre=(r,c,e=2,g=1,n=5)=>giro(n,(x,y)=>sq([0,0,0],[x*r,y*r,0],e,c,.2,g),1.571);
const bola=(x,y,z,r,c,o)=>{b(x,y,z,r*1.5,r*2,r*1.5,c,o);b(x,y,z,r*2,r*1.25,r*2,c,o)};
const colu=(x,z,h,c='#f6f1e2',r=1.7,y=0)=>{cy(x,y,z,r*1.5,1.4,c);cy(x,y+1.4,z,r,h-2.8,c,r*.86);b(x,y+h-.7,z,r*3,1.4,r*3,c)};
const luna3=(r,c,e,z=0,g)=>{for(let i=0;i<9;i++){const a=.9+i*.5,d=a+.5,k=1-Math.abs(i-4)*.16;sq([Math.cos(a)*r,Math.sin(a)*r,z],[Math.cos(d)*r,Math.sin(d)*r,z],e*k+.4,c,e*k*.9+.3,g)}};
const paso=(x,z,w,d,h,n,c)=>{for(let i=0;i<n;i++)C(x,i*h/n,z,w-i*w*.14,h/n,d-i*d*.14,i%2?mix(c,.06):c)};
const rayo=(p,c='#fff6b0',r=1.5)=>{for(let i=1;i<p.length;i++)sq(p[i-1],p[i],r,c,r*.8,1)};
const manto=(c,c2)=>(w,s,d)=>{at({p:[0,s-1,-d*.55],rx:.24},()=>{b(0,-7.6,-1,w*1.3,16,1.6,c,{tx:.62,raw:1});b(0,-14.6,-1,w*1.4,2,1.9,c2,RW)})};
