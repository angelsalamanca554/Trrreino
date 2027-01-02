/* ================= SKINS ARTICULADAS =================
   Casi todo sale solo: las personas, las monturas y las armas ya se dibujan con huesos. Aquí va lo que cada skin cambia de forma:
   sus gigantes, sus monturas raras y sus máquinas. Mismas reglas que REG (en huesos.js). */
const BASE_S={};for(const k in SK_)BASE_S[k]=SK_[k].t;
const CU='cuello',verde=c=>{const[r,g,b_]=rgb(c);return g>190&&r<190&&b_<150};
/* plantillas: gigante de dos piernas (alto de pierna, medio ancho de cadera, dónde empieza el brazo, dónde empieza la cabeza), pájaro, tortuga */
const BI=(yl,xl,xa,ya,yh,o={})=>({f:(x,y,z,c)=>{const p=o.antes&&o.antes(x,y,z,c);if(p!==undefined&&p!==null)return p;return y<yl&&A_(x)<xl?'leg':A_(x)>=xa&&y>(o.am??6)?'arm':y>=yh&&A_(x)<(o.xh||xa)?'head':0},piv:{leg:[xl*.5,yl+1,0],arm:[xa-2,ya,0],head:[0,yh-1,2],...o.piv},c:[0,yl+1,0],...o.r});
const AVE={f:(x,y,z)=>y<13.2?'leg':z>6&&y>20?CU:z<-11?'cola':A_(x)>6.4?'ala':0,piv:{leg:[4.3,13,-1],cuello:[0,21,7],cola:[0,20,-10],ala:[6.8,22,-2]},c:[0,14,0],cn:'lomo'};
const TORTU={f:(x,y,z)=>A_(x)>7.5&&y<6.4?'l4':z>11?CU:0,piv:{l4:[11,5,9],cuello:[0,9,11]},c:[0,5,0],cn:'lomo'};
const FLOTA={c:[0,8,0],cn:'lomo',flota:1};
Object.assign(REGS,{
 'rodante:tiempo':{f:(x,y)=>y<31?'rueda':0,piv:{rueda:[0,16,0]},c:[0,16,0]},
 'morsa:corsarios':{...REG.morsa,f:(x,y,z,c)=>x<-16&&y<40?'arm':REG.morsa.f(x,y,z,c)},
 'morsa:kraken':{f:(x,y,z)=>y>=29?'head':y<15&&(A_(x)>13||z>17||z<-17)?'l4':0,piv:{l4:[9,8,9],head:[0,28,-3]},c:[0,3,0]},
 'mamut:chatarra':{...REG.mamut,f:(x,y,z,c)=>A_(x)>12.4&&y<18?'r4':z<14&&y<15&&A_(x)<13?0:REG.mamut.f(x,y,z,c),piv:{...REG.mamut.piv,r4:[14.4,9,11]}},
 'mamut:lunalobo':BI(31,19,20,62,64,{am:-9,antes:(x,y,z)=>z<-13&&y<60?'cola':y>=64&&A_(x)<20&&z<8&&y<86?0:null,piv:{cola:[0,40,-10],leg:[10,33,-3],head:[0,66,8]}}),
 'conde:vacio':{f:(x,y)=>A_(x)>=15&&y<46?'arm':y>=50?'head':0,piv:{arm:[13,42,0],head:[0,50,0]},c:[0,24,0],flota:1},
 'centurion:midas':BI(22,18,18,61,62,{xh:16,am:-9,antes:(x,y,z)=>z<-10?0:z>8&&y>50&&A_(x)<10?'head':null,piv:{head:[0,61,4]}}),
 'automata:mechas2':BI(31,20,20,68,72,{xh:10,piv:{leg:[12,32,0]},r:{boca:[0,60,18]}}),
 'tormenta:aeronautas':{f:(x,y,z)=>A_(x)>8.5&&y<33?'hel':z<-20?'cola':0,piv:{hel:[13,24,0],cola:[0,42,-18]},c:[0,24,0]},
 'tormenta:ballena':{f:(x,y,z)=>y<21?'suelo':z<=-32?'cola':A_(x)>=22&&y<37&&z>-30?'ala':0,piv:{suelo:[0,0,0],cola:[0,40,-30],ala:[20,33,3]},c:[0,26,0]},
 'monolito:titanes':BI(28,18,22,67,68,{xh:16,am:-9,piv:{leg:[9,30,0],arm:[25,67,0]}}),
 'hidra:voraces':{f:(x,y)=>y>=66&&A_(x)<22||y>=52&&A_(x)<13?CU:x<-8&&y>17?'cab1':x>8&&y>17?'cab2':y>=27?CU:0,piv:{cab1:[-6,18,-5],cab2:[6,18,-5],cuello:[0,24,-4]},c:[0,2,0],cn:'lomo'},
 'grifoReal:pinguinos':{f:(x,y)=>A_(x)>=17&&y>17?'arm':y>=42?'head':y<4?'leg':0,piv:{arm:[15,44,0],head:[0,42,2],leg:[8,4,3]},c:[0,4,0],boca:[0,50,16]},
 'grifoReal:ventisca':BI(23,20,24,56,66,{xh:30,am:4,antes:(x,y,z)=>y>=66&&A_(x)<32||z>=12&&y>=46&&A_(x)<14?'head':null,piv:{arm:[22,56,0],head:[0,52,8]},r:{boca:[0,50,28]}}),
 'cangrejo:megalodon':{f:(x,y,z)=>z<=-27?'cola':z>=15&&y>=37?CU:A_(x)>=15&&y<31?'ala':0,piv:{cola:[0,35,-25],cuello:[0,42,14],ala:[12,28,4]},c:[0,22,0],cn:'lomo',flota:1},
 'ent:otono':{f:(x,y)=>y>62&&A_(x)<19||y>=50&&A_(x)<15?'head':y<21&&A_(x)<16?'leg':A_(x)>=16?'arm':0,piv:{leg:[9,21,0],arm:[14,46,0],head:[0,50,2]},c:[0,21,0]},
 'ent:setas':BI(13,14,14,38,45,{xh:30,antes:(x,y)=>y>=45?'head':null,piv:{leg:[8,13,0],head:[0,46,0]}}),
 'ent:maldito':{f:(x,y)=>y>=66||y>=52&&A_(x)<13?'head':A_(x)>=16&&y>8?'arm':0,piv:{arm:[14,50,2],head:[0,52,0]},c:[0,3,0]},
 'reina:versalles':{f:(x,y,z)=>z<-5?(y>26&&A_(x)>4?'ala':'cola'):A_(x)>=11&&y>24&&z>-5?'arm':y>=42?'head':0,piv:{ala:[5,38,-7],cola:[0,18,-6],arm:[9,36,0],head:[0,42,2]},c:[0,22,0]},
 
 'reina:avispas':{f:(x,y,z)=>z<-2&&y>50&&A_(x)>8?'ala':y<48&&A_(x)<14?'cola':A_(x)>=11&&y<84?'arm':y>=72&&z>6||y>88?'head':0,piv:{ala:[5,75,-5],cola:[0,48,0],arm:[9,63,2],head:[0,74,10]},c:[0,50,0]},
 'volcan:fuegoazul':{f:(x,y,z)=>z>=15?CU:y<13&&A_(x)>7&&A_(z)>5?'l4':0,piv:{l4:[13,12,12],cuello:[0,18,15]},c:[0,12,0],boca:[0,50,0]},
 'volcan:fenixg':{f:(x,y,z)=>z<-12&&y<45?'cola':A_(x)>=13&&y>=37?'ala':y<26&&z>-3&&A_(x)<16?'leg':y>=60||z>14?CU:0,piv:{cola:[0,33,-10],ala:[10,54,-3],leg:[8,28,5],cuello:[0,58,5]},c:[0,30,0],cn:'lomo',flota:1,boca:[0,70,38]},
 'gusano:milnoches':{f:(x,y)=>y>=49?'p2':A_(x)>=12&&y>25?'arm':y>=26?'p1':0,piv:{p1:[0,24,0],p2:[0,48,0],arm:[11,44,0]},c:[0,2,0],hijo:{p2:'p1',arm:'p1'}},
 'gusano:topos':{f:(x,y,z)=>y<2.6?'suelo':z<-10&&y<27?'cola':z>22&&y<56?'hel':y>=56?'p2':y>=31?'p1':0,piv:{suelo:[0,0,0],cola:[0,5,-9],p1:[0,33,5],p2:[0,56,8],hel:[0,42,22]},c:[0,2,0],hijo:{p2:'p1',hel:'p1'}},
 'gusano:alien':{f:(x,y,z,c)=>y>=74?'head':y>56||A_(x)<7&&verde(c)?0:A_(x)>=17?'l4':A_(x)>=7&&z>10?'arm':'m2',piv:{head:[0,73,0],l4:[15,55,9],arm:[10,55,12],m2:[0,55,-10]},c:[0,54,0],cn:'lomo'},
 'alebrije:concierto':{f:(x,y,z)=>z>11.5?0:y<20&&A_(x)<18?'leg':A_(x)>=16&&y>20?'arm':y>=45?'head':0,piv:{leg:[9,20,0],arm:[17,44,0],head:[0,44,2]},c:[0,20,0]},
 'alebrije:mansion':{f:(x,y)=>A_(x)>=16&&y>24?'arm':x>13&&y<24?'cola':y>=45.5?'head':0,piv:{arm:[14,34,3],cola:[13,14,2],head:[0,46,0]},c:[0,14,0],flota:1},
 'alebrije:inframundo':{f:(x,y,z)=>A_(x)>=11.5&&y>=36&&z>0?(x<0?'cab1':'cab2'):z<-17?'cola':y<22&&A_(x)>3?'l4':z>=8&&y>=36?CU:0,piv:{cab1:[-7,36,12],cab2:[7,36,12],cola:[0,34,-18],l4:[8,22,11],cuello:[0,36,14]},c:[0,28,0]},
 'cristal:unicornios':{f:(x,y,z)=>A_(x)>=9&&y>=28&&z<8?'ala':A_(x)>3&&y<18&&z<16?'l4':z>=10&&y>=38||y>50?CU:z<-16?'cola':0,piv:{ala:[5,42,-5],l4:[8,19,10],cuello:[0,36,14],cola:[0,34,-18]},c:[0,28,0],boca:[0,56,36]},
 'tarta:burger':{f:(x,y)=>y<9.6&&A_(x)>3&&A_(x)<22?'leg':A_(x)>=22&&y<27?'arm':y>=48&&A_(x)<12?'head':y>=31?'p1':0,piv:{leg:[9,10,2],arm:[21,20,6],p1:[0,30,0],head:[0,48,0]},c:[0,10,0],hijo:{head:'p1'}},
 'tarta:helados':{f:(x,y)=>A_(x)>=20&&y<33?'arm':y>=56&&A_(x)<8?'head':y>=44?'p2':y>=30?'p1':0,piv:{arm:[19,24,6],p1:[0,30,0],p2:[0,43,0],head:[0,56,0]},c:[0,1,0],hijo:{p2:'p1',head:'p2'}},
 'tarta:desayuno':{f:(x,y)=>y<19.5&&A_(x)<23?'leg':A_(x)>=27?'arm':y>=64?'p1':0,piv:{leg:[13,20,1],arm:[25,44,0],p1:[0,62,0]},c:[0,22,0]},
 'marioneta:ajedrez':{f:(x,y,z)=>A_(x)>=12&&y>18&&z>-4?'arm':y>=46?'head':0,piv:{arm:[10,42,3],head:[0,46,0]},c:[0,1,0]},
 
 'marioneta:cinemudo':{f:(x,y)=>y<30?'leg':A_(x)>=11&&y<52?'arm':y>=54?'head':0,piv:{leg:[4,30,0],arm:[11,42,5],head:[0,54,0]},c:[0,30,0]},
 /* rediseñadas: los jefes ya traen sus huesos en el dibujo */
 'caballero:escarabajos':{f:(x,y,z)=>A_(x)>9&&y<12?(z>4?'l4':z>-7?'m2':'l4'):z>15||z>8&&y>21?CU:0,piv:{l4:[9,9,10],m2:[9,9,-1],cuello:[0,13,14]},c:[0,8,0],cn:'lomo'},
 'zangano:escarabajos':{f:(x,y,z)=>y>=17&&A_(x)>4.6&&z<2?'ala':0,piv:{ala:[4,19,0]},c:[0,14,0],sube:1},
 'jinete:planetas':{c:[0,10,0],cn:'lomo',flota:1},
 /* monturas */
 'nutriero:corsarios':AVE,'jinete:moais':AVE,'jinete:maldito':AVE,'salamandra:fenixg':{...AVE,f:(x,y,z)=>y<12.6?'leg':z>6&&y>18?CU:z<-9?'cola':0},
 'caballero:corsarios':TORTU,'caballero:moais':TORTU,'globo:voraces':TORTU,
 'nutriero:kraken':{f:(x,y,z)=>z>11&&A_(x)>6&&y<19?'cu':A_(x)>10&&z<12?'l4':0,piv:{cu:[9,11,10],l4:[10,10,7]},c:[0,8,0],cn:'lomo'},
 'caballero:kraken':{f:(x,y,z)=>y>24&&z>6?'hoja':z<-13?'cola':A_(x)>5.5&&y<15?'l4':0,piv:{hoja:[0,24,8],cola:[0,16,-13],l4:[7,10,6]},c:[0,10,0],cn:'lomo'},
 'jinete:aeronautas':{f:(x,y,z,c)=>A_(x)<2&&y<17&&(c==='#4a3a30'||c==='#8b98a3'||c===DS)&&A_(A_(z)-11)<9?(z>0?'r0':'r2'):0,piv:{r0:[0,8,11],r2:[0,8,-11]},c:[0,8,0],cn:'lomo'},
 'jinete:setas':{f:(x,y,z)=>z>10&&y>11?'hoja':y>6&&z<9?'concha':0,piv:{hoja:[0,11,13],concha:[0,8,-5]},c:[0,0,0],cn:'pie',libre:1},
 'jinete:pinguinos':{f:(x,y,z)=>A_(x)>7&&y<6&&z>-8?'leg':z<-17?'cola':z>7&&y>8?CU:0,piv:{leg:[6,5,6],cola:[0,5,-16],cuello:[0,12,8]},c:[0,2,0],cn:'lomo'},
 'caballero:pinguinos':{f:(x,y,z)=>A_(x)>9&&y<7?'leg':z<-20?'cola':z>9?CU:0,piv:{leg:[9,5,8],cola:[0,5,-19],cuello:[0,16,8]},c:[0,3,0],cn:'lomo'},
 'jinete:retro':{f:(x,y,z)=>z<-14&&y>9.5?'cola':0,piv:{cola:[0,10,-14]},c:[0,2,0],cn:'lomo'},
 'jinete:aquelarre':FLOTA,'fenec:milnoches':FLOTA,'fenec:alien':FLOTA,'grifo:cosmonautas':{...FLOTA,c:[0,12,0]},
 'grifo:aeronautas':{f:(x,y,z)=>z>17.6&&A_(x)<4?'hel':0,piv:{hel:[0,22,18.5]},c:[0,12,0],cn:'lomo'},
 'jinete:ballena':{f:(x,y)=>A_(x)>7&&y>6?'ala':0,piv:{ala:[6,12,0]},c:[0,8,0],cn:'lomo',flota:1},
 'grifo:ballena':{f:(x,y,z)=>z<-19?'cola':A_(x)>10&&y<15&&y>5?'ala':0,piv:{cola:[0,20,-18],ala:[9,11,3]},c:[0,8,0],cn:'lomo'},
 'saltarin:voraces':{f:(x,y,z)=>A_(x)>6&&y<10&&z<7?'l4':z>3&&y>5?CU:z<-12?'cola':0,piv:{l4:[8,9,3],cuello:[0,10,2],cola:[0,14,-11]},c:[0,8,0],zc:-2,cn:'lomo'},
 'caballero:setas':{f:(x,y,z)=>A_(x)>9.5&&y<14?(A_(z)<4?'m2':'l4'):z>11?CU:0,piv:{l4:[9,9,7],m2:[9,9,0],cuello:[0,12,11]},c:[0,8,0],cn:'lomo'},
 
 'caballero:ajedrez':{f:(x,y,z)=>z>6&&y>19||y>27?CU:0,piv:{cuello:[0,22,4]},c:[0,1,0],cn:'lomo'},
 'zancudo:ajedrez':{f:(x,y,z)=>z>6&&y>10?CU:0,piv:{cuello:[0,13,5]},c:[0,1,0],cn:'lomo'},
 
 'caballero:avispas':{f:(x,y,z)=>A_(x)>8.6?(A_(z)<4?'m2':'l4'):z>12?CU:0,piv:{l4:[8,14,7],m2:[8,14,0],cuello:[0,14,12]},c:[0,10,0],cn:'lomo'},
 'caballero:desayuno':{f:(x,y,z)=>y<9.4?'leg':z>10?CU:0,piv:{leg:[5,9.5,0],cuello:[0,18,9]},c:[0,10,0],cn:'lomo'},
 'caracol:desayuno':{f:(x,y,z)=>y<8.6&&A_(x)>1.5?'l4':z>9&&y>14?CU:z<-11?'cola':0,piv:{l4:[4,9,8],cuello:[0,16,9],cola:[0,14,-10]},c:[0,9,0],cn:'lomo'},
 'manta:megalodon':{f:(x,y,z)=>y<2.4?'suelo':A_(x)>6&&y<12?'ala':z<-12?'cola':z>7?CU:0,piv:{suelo:[0,0,0],ala:[5,9,2],cola:[0,10,-11],cuello:[0,10,6]},c:[0,6,0],cn:'lomo'},
 'zangano:avispas':{f:(x,y,z)=>A_(x)>7.5&&z<-1&&y>15?'ala':z<-9&&y<23?'cola':0,piv:{ala:[4,26,-6],cola:[0,16,-7]},c:[0,10,0],sube:1},
 'escarabajo:topos':{f:(x,y,z)=>z>8&&y<22?'hel':0,piv:{hel:[0,12.5,8]},c:[0,3,0]},
});
/* máquinas sin brazo propio (ballestas, altavoces, cañones sueltos): se mueve la parte de arriba */
const ALTA={f:(x,y)=>y>=15?'brazo':0,piv:{brazo:[0,13,-5]},c:[0,6,0]};
for(const s of ['faraones','cosmonautas','terracota','concierto','burger','titanes','desayuno','ballena'])REGS['catapulta:'+s]=ALTA;
REGS['crisol:fenixg']=ALTA;REGS['bastion:navidad']=REGS['bastion:pinguinos']=REGS['bastion:ventisca']=REG.bastion;
/* ---------- armas ---------- [qué arma es, para el sonido, forma de lo que sale, color 1, color 2] */
const TIROS={acorazados:['fusil','bolas','#3b4452','#ffc83d'],dragones:['arco','dardos','#efe2c2','#ff8a1f'],verdugos:['ballesta','dardos','#9aa0aa','#ff3a4a'],solares:['rayo','rayos','#ffe96a','#ffffff'],tiempo:['rayo','rayos','#5fe8ff','#ffffff'],filos:['arco','dardos','#7ff6ff','#eef6f4'],estampida:['tirachinas','bolas','#e9e7ee','#f0c04a'],jade:['arco','dardos','#1f8a62','#f0b92e'],peste:['soplo','bolas','#a8ff3a','#d8ff8a'],mamuts:['arco','dardos','#6fe8ff','#f4ecd8'],coraza:['ballesta','dardos','#ffd9b8','#b3202c'],espinas:['arco','dardos','#c9a86a','#ff3a5a'],hormigas:['soplo','bolas','#ff7a1f','#ffb52e'],obsidiana:['magia','bolas','#ff3d1a','#ffc02e'],arena:['magia','bolas','#f4d9a0','#3fe8ff'],apocalipsis:['magia','bolas','#7dff9a','#e0ffe8'],dragoncristal:['rayo','rayos','#9dffff','#ff6ad0'],salchichas:['chorro','bolas','#ffc61f','#ffe27a'],peluches:['arco','dardos','#dfe4ea','#ff2a3a'],corsarios:['fusil','bolas','#3a3d42','#8b98a3'],fiordo:['arco','dardos',SI,'#c9a15a'],chatarra:['fusil','bolas','#c9302c','#ffb52e'],aquelarre:['magia','bolas','#8df04a','#d8ffb0'],faraones:['arco','dardos',GOLD,'#1f6fb5'],tercios:['fusil','bolas','#3a3d42','#8b98a3'],juguetes:['corcho','dardos','#d8322f','#ffffff'],cosmonautas:['rayo','rayos','#7ee7ff','#ffffff'],aeronautas:['fusil','bolas','#c9993a','#3a3d42'],terracota:['ballesta','dardos','#7fb8a0','#8a4a30'],moais:['tirachinas','bolas','#7d7a80','#c04a34'],serpiente:['soplo','dardos','#1fbfa0','#d8443a'],toxico:['chorro','bolas','#8dff4a','#d8ffb0'],navidad:['tirachinas','bolas','#ffffff','#cfe9ff'],buzos:['ballesta','dardos',SI,'#b5742c'],sushi:['corcho','bolas','#ff8a5e','#ffffff'],otono:['arco','dardos','#8a5a34','#d9622a'],setas:['soplo','bolas','#8ff0dc','#e8455a'],versalles:['soplo','dardos',GOLD,'#ff9ac4'],escarabajos:['arco','dardos','#5fe0b0','#e0942a'],fuegoazul:['arco','dardos','#5fc8ff','#2f6fd0'],voltio:['rayo','rayos','#ffe31f','#fffbd2'],milnoches:['magia','bolas','#8ff0ff','#c9a2ff'],concierto:['rayo','rayos','#ff2f6a','#4be0ff'],mansion:['magia','bolas','#9ff0d8','#ffffff'],vidriera:['arco','dardos','#2f7fe0','#d9304a'],planetas:['magia','bolas','#ffb52e','#9fdcff'],burger:['chorro','bolas','#e0342f','#ff6a5a'],helados:['chorro','bolas','#ff9ac4','#fff0f6'],cinemudo:['rayo','rayos','#ffffff','#c4c4c6'],dinos:['arco','dardos',BONE,'#ff8f3a'],retro:['laser8','rayos','#6dff9a','#ffffff'],horrores:['corcho','bolas','#f2ecdf','#a6ff3f'],topos:['fusil','bolas','#c9302c','#ffcf3a'],oni:['arco','dardos','#ffb04a','#d9323f'],pinguinos:['corcho','bolas','#ffffff','#bfe6f5'],vacio:['magia','bolas','#c98fff','#ff9a4a'],inframundo:['arco','dardos','#5fffd0','#3f3860'],unicornios:['arco','dardos','#ff9bd2','#ffe08a'],ajedrez:['arco','dardos','#f4ead4','#c9252f'],kraken:['arco','dardos','#3fd6c0','#c9a15a'],midas:['arco','dardos','#ffd34a','#fff2a8'],titanes:['rayo','rayos','#7ff0ff','#ffffff'],ventisca:['arco','dardos','#bff2ff','#ffffff'],maldito:['arco','dardos','#c9252f','#ff9a2a'],alien:['rayo','rayos','#8df04a','#ff6ad8'],fenixg:['arco','dardos','#ff8a2b','#ffd35a'],lunalobo:['arco','dardos','#7fe3ff','#c98fe0'],mechas2:['rayo','rayos','#4fe6ff','#ffffff'],voraces:['arco','dardos','#c9f04a','#ff4fb0'],ballena:['arco','dardos','#ff8a5a','#ffe0b0'],megalodon:['ballesta','dardos',SI,'#ffcf3a'],avispas:['arco','dardos','#ffc83d','#5b2fa0'],desayuno:['chorro','bolas','#e0342f','#ffcf3a']};
for(const s in TIROS){PROY[s]=TIROS[s].slice(2);T3.tiros[s]={s:TIROS[s][0],f:TIROS[s][1]};if(['rayos'].includes(TIROS[s][1])||/magia/.test(TIROS[s][0])||['fuegoazul','inframundo','planetas','ventisca','fenixg','lunalobo','voraces'].includes(s))LUCE.push(s);
 const r=RAN[s];RAN[s]=(...a)=>{const A0=ARMA;ARMA=null;r(...a);if(!ARMA)arma('fusil',[0,0,15],[],5,0,()=>{});return A0}}
/* catapultas de palanca: lo que va en la cuchara sale volando */
for(const s in EX)if(EX[s].m&&/brazo\(/.test(EX[s].m.toString())){T3.palanca[s]=1;CARGA[s]=c=>c[1]>29.4}
for(const s of ['cinemudo','horrores','ajedrez'])CARGA[s]=c=>c[2]>14.5;
T3.skins=BASE_S;T3.nombreSkin=k=>SK_[k].n;T3.colores=k=>[T[k].c,T[k].c2,T[k].eye];
DIBUJA=(t,k)=>BASE_S[t]?tropa(t,BASE_S[t],k):null;
