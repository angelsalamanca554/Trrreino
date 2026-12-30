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
function rod(a,b,r1,r2,col,n=6,glow,tw=0){const d=nrm(sub(b,a)),u=nrm(cross(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d)),v=cross(d,u);const ring=(c,r)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832+Math.PI/n+tw;return c.map((q,k)=>q+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t)))});const A=ring(a,r1),B=ring(b,r2),c=a.map((q,i)=>(q+b[i])/2);for(let i=0;i<n;i++){const j=(i+1)%n;face([A[i],A[j],B[j],B[i]],col,c,glow)}face(A,col,c,glow);face(B,col,c,glow)}
let ST_={};
function box(x,y,z,w,h,d,col,o={}){w=Math.abs(w);
 if(ST_.sharp&&!o.raw&&o.tx===undefined&&o.tz===undefined&&Math.min(w,h,d)>2.4)o={...o,tx:.84,tz:.84};
 const mn=Math.min(w,h,d);if(ST_.bevel&&!o.raw&&mn>1.8){const e=Math.min(1.5,mn*.2),tx=o.tx??1,tz=o.tz??1,c=[x,y,z];
  const V=(sx,sy,sz,k)=>{const f=(sy+1)/2,hw=w/2*(1+(tx-1)*f),hd=d/2*(1+(tz-1)*f);return[x+sx*(hw-(k==='x'?0:e)),y+sy*(h/2-(k==='y'?0:e)),z+sz*(hd-(k==='z'?0:e))]};
  const S=[-1,1],hi=mix(col,.2);for(const s of S){face([V(s,-1,-1,'x'),V(s,1,-1,'x'),V(s,1,1,'x'),V(s,-1,1,'x')],col,c,o.glow);face([V(-1,s,-1,'y'),V(1,s,-1,'y'),V(1,s,1,'y'),V(-1,s,1,'y')],o.top||col,c,o.glow);face([V(-1,-1,s,'z'),V(1,-1,s,'z'),V(1,1,s,'z'),V(-1,1,s,'z')],col,c,o.glow);
   for(const t of S){face([V(s,-1,t,'x'),V(s,1,t,'x'),V(s,1,t,'z'),V(s,-1,t,'z')],hi,c,o.glow);face([V(s,t,-1,'x'),V(s,t,1,'x'),V(s,t,1,'y'),V(s,t,-1,'y')],hi,c,o.glow);face([V(-1,s,t,'y'),V(1,s,t,'y'),V(1,s,t,'z'),V(-1,s,t,'z')],hi,c,o.glow);for(const u of S)face([V(s,t,u,'x'),V(s,t,u,'y'),V(s,t,u,'z')],hi,c,o.glow)}}return}
const tx=o.tx??1,tz=o.tz??1,y0=y-h/2,y1=y+h/2,q=(sx,sz,top)=>[x+sx*w/2*(top?tx:1),top?y1:y0,z+sz*d/2*(top?tz:1)],c=[x,y,z],K=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=K[i],b=K[(i+1)%4];face([q(...a),q(...b),q(...b,1),q(...a,1)],col,c,o.glow)}face(K.map(k=>q(...k)),col,c,o.glow);face(K.map(k=>q(...k,1)),o.top||col,c,o.glow)}
let BLOCKY=0;
const LIGHT=nrm([-.55,.75,.4]);
function render(build,o={}){const S=o.S||7.2,W=Math.round(170*S),H=Math.round(170*S),YC=Math.cos(-Math.PI/4),YS=Math.sin(-Math.PI/4);F=[];M=[1,0,0,0,0,1,0,0,0,0,1,0];build();
 const Z=new Float32Array(W*H).fill(-1e9),img=new ImageData(W,H),D=img.data,ID=new Int32Array(W*H);
 F.forEach((f,fi)=>{const n=f.n,view=n[1]*SP+n[2]*CP;if(view<=0)return;let k=f.glow?1.12:.6+.55*Math.max(0,dot(n,LIGHT))+(o.top||0)*Math.max(0,n[1]);const c=rgb(f.col).map((v,i)=>Math.min(255,v*k+(k<.8&&i==2?14:0)));
  const s=f.p.map(p=>[(85+p[0])*S,(125-p[1]*CP+p[2]*SP)*S,p[2]*CP+p[1]*SP]);
  for(let t=1;t<s.length-1;t++){const a=s[0],b=s[t],d=s[t+1],a0=f.p[0],b0=f.p[t],d0=f.p[t+1],den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(den)<1e-6)continue;
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],d[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],d[1])));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const w1=((b[1]-d[1])*(x+.5-d[0])+(d[0]-b[0])*(y+.5-d[1]))/den,w2=((d[1]-a[1])*(x+.5-d[0])+(a[0]-d[0])*(y+.5-d[1]))/den,w3=1-w1-w2;if(w1<-.001||w2<-.001||w3<-.001)continue;const z=w1*a[2]+w2*b[2]+w3*d[2],i=y*W+x;if(z>Z[i]){Z[i]=z;ID[i]=fi+1;let q=1;if(o.tex&&!f.glow){const g=[0,1,2].map(j=>w1*a0[j]+w2*b0[j]+w3*d0[j]-n[j]*.35),X=g[0]*YC-g[2]*YS,Zz=g[0]*YS+g[2]*YC,h=Math.sin(Math.floor(X/o.tex)*127.1+Math.floor(g[1]/o.tex)*311.7+Math.floor(Zz/o.tex)*74.7)*43758.5;q=.8+.34*Math.floor((h-Math.floor(h))*4)/3}D[i*4]=c[0]*q;D[i*4+1]=c[1]*q;D[i*4+2]=c[2]*q;D[i*4+3]=255}}}});
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.putImageData(img,0,0);
 return cv}

function slab(pts,z,th,col,glow){const A=pts.map(q=>[q[0],q[1],z]),B=pts.map(q=>[q[0],q[1],z+th]),c=[pts.reduce((s,q)=>s+q[0],0)/pts.length,pts.reduce((s,q)=>s+q[1],0)/pts.length,z+th/2];face(A,col,c,glow);face(B,col,c,glow);for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;face([A[i],A[j],B[j],B[i]],col,c,glow)}}
