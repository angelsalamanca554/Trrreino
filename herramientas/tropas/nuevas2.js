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
const gall=()=>{b(0,0,0,14,13,8,'#c07a3e');m2(q=>b(q*3,.8,4.4,2.4,2.8,.7,CHO));[-2,0,2].forEach(x=>b(x,-3.4+Math.abs(x)*.4,4.4,1.8,1.2,.6,WH,rw))};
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
 panteon(){b(0,3,0,32,6,28,'#ece2d0');[-11,-4,4,11].forEach(x=>b(x,14,11,3.6,17,3.6,WH));b(0,13,-2,26,15,18,'#7a3fd0');b(0,12,7.4,8,13,1,'#1c1430',rw);b(0,23.6,0,32,3,28,'#d81e78');b(0,30,0,28,10,24,'#ffa21a',{tx:.2,tz:.8});at({p:[0,28,12.6],k:.55},calav);for(let i=0;i<6;i++)petal(-12+i*4.8,21,13.6,1.9,i%2?'#d81e78':'#ffd34d','#fff')},
 prisma(){b(0,2.4,0,18,4.8,18,'#f4f1ff');b(0,5.6,0,12,2.4,12,'#ffd86b');at({p:[0,20,0]},()=>gem(0,15,28,'#ff9bd2','#b7f3ff'));[['#c9a2ff',-12,8,7],['#ffe08a',12,9,6]].forEach(q=>sq([q[1],0,q[2]],[q[1]+1,q[3],q[2]],2.4,q[0],.1,1))},
 faro(){b(0,3,0,24,6,24,'#f4f1ff');for(let i=0;i<3;i++)b(0,11+i*9,0,15-i*2.4,9,15-i*2.4,i%2?'#c9a2ff':'#f4f1ff');b(0,33,0,14,2.4,14,'#ffd86b');at({p:[0,43,0]},()=>gem(0,10,17,'#8ff0dc','#ffc2e8'));[['#ff7a9c',-2.4],['#ffe95a',-.8],['#7ef0c8',.8],['#8fb2ff',2.4]].forEach(q=>sq([4,42+q[1]*.4,q[1]*.4],[24,37+q[1],q[1]],1,q[0],1.3,1))},
 obrador(){b(0,8,0,25,16,21,'#c07a3e');b(0,21,0,32,12,28,'#8a4d2a',{tx:.1});b(0,17,0,33,2.4,29,WH);b(0,27,0,7,2,29,WH);b(0,6.4,10.8,7,11,1,'#e8304f');m2(q=>{b(q*8.4,8.4,10.8,5,5,1,'#fff2a8',g1);b(q*8.4,8.4,11.4,5.4,1,.6,WH,rw)});b(8,30,-4,5,10,5,'#ff8fbe');[[8,38,-4,6],[10,43,-5,4.6]].forEach(q=>b(q[0],q[1],q[2],q[3],q[3],q[3],'#fff3f8'))},
 teatro(){b(0,3,0,32,6,26,'#8a5a31');b(0,6.6,0,33,1.4,27,'#c98a4a');b(0,19,-9,30,24,3,'#2b3a6a');m2(q=>{b(q*13,19,-2,7,24,12,'#d1344b');b(q*13,13,4.8,7.4,2,1.4,'#f5c531')});b(0,32,-3,36,5,15,'#d1344b');for(let i=0;i<7;i++)b(-15+i*5,28,5,4.4,5+(i%2)*2,1.4,i%2?'#f5c531':'#d1344b');b(0,37,-3,14,6,6,'#f5c531');at({p:[-5,7,5],k:.42},()=>N.farandula.g('farandula'));at({p:[5,7,2],k:.42},()=>human('farandula',{bw:12,bh:11,bd:8,leg:7,head:'z',c:'#2b4c8c',L:[4,1.1,2],R:[4,1.1,2]}));for(let i=0;i<5;i++)b(-14+i*7,5,13.6,2.6,2.6,1.4,'#fff2a8',{glow:1})}};
const EDT={panal:['celda','jalea'],brasa:['carbonera','horno','fumarola'],duna:['caravasar'],calaca:['altar','panteon'],prisma:['prisma','faro'],confite:['obrador'],farandula:['teatro']};
/* las figuras de las propuestas ya venían a su escala */
const build0=build;build=function(st,t,k){if(NUE.includes(t)&&(SPEC[k]&&!BAR.includes(k)||SUP[k]&&N[t]))return()=>{ST_=P=STYLES[st];at({ry:-Math.PI/4},()=>at({k:SUP[k]?.86:/zangano|salamandra|fenec|escarabajo|caracol|huesudo|zancudo/.test(k)?1:1.1},()=>(SPEC[k]||SUP[k])(t)))};return build0(st,t,k)};
window.TRIBU=Object.keys(T).filter(t=>window.TRI.TRIBES[t]);
window.edificios=(t,O)=>{const S=O*2,out=[];for(const k of EDT[t]||[]){const a=render(()=>{ST_=P=STYLES.tallado;at({ry:-Math.PI/4},()=>EDI[k]())},{S});const w=a.width,h=a.height,d=a.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}const c=document.createElement('canvas');c.width=Math.ceil((x1-x0+1)/2);c.height=Math.ceil((y1-y0+1)/2);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,x0,y0,x1-x0+1,y1-y0+1,0,0,c.width,c.height);out.push([k,c.width,c.height,Math.round((85*S-x0)/2),Math.round((125*S-y0)/2),c.toDataURL('image/webp',.8)])}return out};
