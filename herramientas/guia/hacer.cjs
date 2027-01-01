const fs=require('fs'),G=(require('../../src/engine.js'),require('../../src/info.js'),globalThis.TRI),I=globalThis.TRI_INFO,U=G.UNITS,M=JSON.parse(fs.readFileSync('fig/m.json')),c=n=>String(n).replace('.',',');
const X=[
{k:'marea',bg:'#0d7a82',ink:'#fff',ac:'#ffd59a',l:'Mercaderes del mar',si:'quieres dominar el agua y vivir del comercio',
 j:'El mar es tu carretera. Llenas la costa de puertos, te mueves en barco antes que nadie y atacas por donde no te esperan.',
 eco:['Rutas mercantes','Tu primera ciudad con puerto da 1 ★ por turno, y cada 2 más, otra. En vez de granjas cría peces: cada vivero crece con los puertos que toca.'],
 pas:['Marineros','Tus tropas embarcan desde cualquier costa, sin necesitar puerto.'],
 mas:'Rápida, móvil y con dinero constante.',men:'Lejos del agua pierde casi toda su gracia.',
 t:[['guerrero','Pescador con tridente'],['nutriero','Ataca, se retira y nada sin barco'],['caballero','Caballito de mar: si mata, repite']],s:['morsa','Va por tierra y mar, y empuja a quien golpea']},
{k:'colmillo',bg:'#f2c27c',ink:'#38190a',ac:'#a5350c',l:'Saqueadores que viven de pelear',si:'te gusta atacar desde el primer turno',
 j:'No esperes a crecer: sal a cazar. Cada tropa que tumbas te paga la siguiente, así que tu economía es la guerra.',
 eco:['Botín','Cada baja te da la mitad de lo que costó esa tropa, y cada aldea o ciudad que tomas, 3 ★. Cerca de un tótem, 2 ★ más por baja. Los tótems no se pueden tocar y dan más población junto a bosque virgen.'],
 pas:['Manada','+10 % de ataque si hay otra tropa tuya junto al objetivo. Ataca en grupo.'],
 mas:'La mejor presión temprana.',men:'Si no peleas, no cobras. No tiene granjas.',
 t:[['guerrero','Garrote de pinchos'],['raptor','Pega fuerte, y se retira'],['caballero','Rinoceronte: si mata, repite']],s:['mamut','Pisotea: al moverse daña a los que quedan a su lado']},
{k:'vispera',bg:'#b2385a',ink:'#fff',ac:'#ffdcb5',l:'Vampiros que convierten tropas en ciudades',si:'no te da pena sacrificar a los tuyos',
 j:'Entrenas tropas para pelear o para alimentar a la ciudad. Lo difícil es elegir a quién mandas al frente y a quién a la cripta.',
 eco:['Sacrificio','Una vez por turno, cada ciudad puede sacrificar una tropa tuya de su territorio y crece según lo que costó. Cada cripta que toque a esa tropa suma 1, hasta 3, pero las criptas no se pueden tocar entre sí.'],
 pas:['Drenaje','Al atacar cuerpo a cuerpo, recuperas la mitad del daño que haces.'],
 mas:'Sus tropas aguantan peleando y sus ciudades crecen a golpes.',men:'Cada sacrificio es un soldado menos. No tiene catapulta.',
 t:[['guerrero','Guadaña y colmillos'],['murcielago','Arquero que vuela'],['caballero','Lobo negro: si mata, repite']],s:['conde','Vuela y se cura con la mitad del daño que hace']},
{k:'aurea',bg:'#f3c537',ink:'#3a1606',ac:'#a01a12',l:'Un imperio unido por caminos',si:'te gusta construir con orden y defender bien',
 j:'Conectas todas tus ciudades con la capital y cobras tributo. Avanzas en bloque, con las tropas hombro con hombro.',
 eco:['Tributo','Cobras 1 ★ por turno por cada 2 ciudades unidas a la capital por caminos o puertos. Con el foro, 1 ★ por cada una. Sus villas crecen con los caminos que pasan a su lado.'],
 pas:['Formación','+15 % de defensa junto a otra tropa tuya.'],
 mas:'Sólida, clara y fácil de llevar.',men:'Si te toman una ciudad de paso, las que dependían de ella dejan de pagar.',
 t:[['guerrero','Lanza larga'],['jinete','Ataca y se retira'],['legionario','Espadachín que defiende muy bien las ciudades']],s:['centurion','Si mata, puede volver a atacar']},
{k:'abaco',bg:'#22397d',ink:'#fff',ac:'#ffc970',l:'Inventores con más ciencia que nadie',si:'quieres tener todas las tecnologías',
 j:'Investigar te da dinero, y ese dinero te deja investigar más. Llenas el mapa de talleres y sacas máquinas.',
 eco:['Patentes','1 ★ por turno por cada 7 tecnologías. En vez de granjas, sus engranajes crecen con las minas, cabañas y talleres de al lado.'],
 pas:['Ingenio','Cada tecnología te cuesta 1 ★ menos.'],
 mas:'Máquinas que pegan desde muy lejos.',men:'Si dejas de investigar, dejas de crecer.',
 t:[['guerrero','Mecánico con llave inglesa'],['escorpion','Dispara a 3 casillas'],['rodante','Rueda, explota y daña a todos a su lado']],s:['automata','Robot que lanza un rayo a 2 casillas']},
{k:'cefira',bg:'#dfd1f7',ink:'#2b144d',ac:'#6426ad',l:'El pueblo del aire: templos que valen oro',si:'tienes paciencia y juegas a largo plazo',
 j:'Plantas templos pronto y los dejas envejecer. Aguanta el principio, porque al final eres de las más ricas.',
 eco:['Santuarios','Tus templos cuestan 5 ★ menos y dan ★ cada turno, más cuanto más antiguos, y 1 ★ más si están apartados. En vez de minas, funda monasterios en cualquier montaña, mejor apartados.'],
 pas:['Aire de altura','En las montañas ves más lejos, y subirlas no te frena.'],
 mas:'Final de partida muy fuerte y tropas que vuelan.',men:'Lenta: si te atacan pronto, sufres.',
 t:[['guerrero','Lanza doble'],['monje','Cura a los tuyos y convierte enemigos'],['grifo','Vuela y, si mata, repite']],s:['tormenta','Vuela, y su rayo salta a los de al lado']},
{k:'musgo',bg:'#2d5b39',ink:'#fff',ac:'#c3f294',l:'Piedras vivas que ahorran',si:'prefieres esperar y golpear con todo',
 j:'Guardar dinero te da más dinero. Aguantas detrás de tus rocas, que se curan solas, y gastas de golpe cuando te conviene.',
 eco:['Intereses','Al empezar el turno cobras 1 ★ por cada 4 ★ sin gastar, hasta 5. Sus musgales crecen solos, tanto como casillas libres les dejes alrededor.'],
 pas:['Raíces','Tus tropas heridas recuperan 2 de vida por turno en tu territorio.'],
 mas:'Durísima de echar de su casa.',men:'Ahorrar es no gastar: si te atacan con el ejército vacío, mal asunto.',
 t:[['canto','Más vida que un guerrero normal'],['defensor','Un muro con piernas'],['caballero','Bestia de piedra: si mata, repite']],s:['monolito','Terremoto: daña a todos los que tiene al lado']},
{k:'cienaga',esp:1,bg:'#543567',ink:'#fff',ac:'#d9f46c',l:'Ranas venenosas que lo llenan todo de cieno',si:'disfrutas molestando a los demás',
 j:'Arrancas rapidísimo poniendo charcas en cualquier campo. El cieno envenena a quien lo pisa: tu territorio es una trampa.',
 eco:['Cieno','Las charcas no necesitan ningún recurso y valen desde el primer turno. El caldero da ★ si lo rodeas de charcas. Quien muere envenenado deja setas que hacen crecer tu ciudad por 1 ★.'],
 pas:['Veneno','El rival que pisa cieno pierde un 40 % de defensa y 1 de vida por turno hasta que descansa.'],
 mas:'Arranque muy rápido y peleas sucias.',men:'Crece menos si la partida se alarga. No tiene espadachín.',
 t:[['guerrero','Cocodrilo con maza'],['dardo','Envenena a distancia'],['saltarin','Salta por encima de tropas y bosques'],['mortero','Daña y envenena una zona'],['globo','Revienta y deja cieno']],s:['hidra','Cada vez que mata le sale otra cabeza y se hace más fuerte']},
{k:'escarcha',esp:1,bg:'#1d5a8c',ink:'#fff',ac:'#c9f1ff',l:'Congela el mapa y cobra por él',si:'quieres cambiar el terreno a tu gusto',
 j:'Tus heladores convierten tierra y mar en hielo a su paso. Cuanto más blanco está el mapa, más rica y rápida eres.',
 eco:['Glaciar','Construye iglús sobre el hielo, mejor en parejas separadas, y el glaciar da ★ según cuánto hielo haya en todo el mapa.'],
 pas:['Deslizarse','Tus tropas mueven 1 más si empiezan sobre hielo. No tienes barcos: cruzas el mar congelándolo.'],
 mas:'Controla la zona y deja al rival sin turno.',men:'Los rivales derriten el hielo en tierra al pisarlo. No tiene catapulta.',
 t:[['helador','Empiezas con él. Hiela el suelo a su alrededor'],['guerrero','Pico de hielo'],['gelido','Congela: el objetivo pierde su turno'],['trineo','Sobre hielo mueve 4'],['bastion','Fortaleza con esquíes']],s:['grifoReal','Vuela; su aliento congela y daña alrededor']},
{k:'abisal',esp:1,bg:'#0e3c55',ink:'#fff',ac:'#ffabc0',l:'Inunda la tierra y vive en ella',si:'quieres un ejército que se transforma',
 j:'En tierra eres normal; en el agua, un peligro. Y si no hay agua cerca, la llevas tú: inundas los campos.',
 eco:['Arrecifes y perlas','Pones arrecifes en agua y marisma, mejor en cadena, y una perlera que da ★ según los arrecifes que la rodean.'],
 pas:['Anfibios','Todas tus tropas nadan, sin necesitar puerto. En el agua de tu territorio se transforman pagando.'],
 mas:'La reina del mar, con mucha sorpresa.',men:'Tierra adentro se queda corta. No tiene catapulta.',
 t:[['guerrero','Tridente de coral'],['manta','Ataca y se retira'],['arponero','Arrastra al enemigo hacia él'],['calamar','Transformación: dispara tinta a 2 casillas'],['tiburon','Transformación: muerde de cerca'],['medusa','Transformación: descarga a todos a su lado']],s:['cangrejo','Titán que inunda el terreno por donde pasa']},
{k:'selvana',esp:1,bg:'#cbe6c4',ink:'#113420',ac:'#17713d',l:'El bosque y sus animales',si:'te gusta la naturaleza y las jugadas a futuro',
 j:'Cada animal es una decisión: lo dejas junto a un claro y te da dinero, o lo encantas y pelea por ti.',
 eco:['Claros sagrados','Un claro da 1 ★ por turno por cada animal a su lado (hasta 2) y atrae animales nuevos. Cabe uno por ciudad. Encantar uno cuesta 3 ★.'],
 pas:['Senderos','Los bosques no frenan a tus tropas, y sabes desde el principio dónde están las ruinas.'],
 mas:'Ágil, y con la superunidad más bestia si la dejas crecer.',men:'Depende de que haya animales. No tiene espadachín.',
 t:[['guerrero','Lanza de hoja'],['arquera','Dispara y se mueve después'],['ciervo','Animal encantado: no ocupa sitio en la ciudad']],s:['ent','Tarda 5 turnos en crecer. Sus raíces atrapan a quien golpea'],ev:1},
{k:'panal',bg:'#f7b21c',ink:'#2b1808',ac:'#7a3d00',l:'Un enjambre que vive pegado',si:'te gustan los puzles de colocar piezas',
 j:'Creces alrededor de las flores: casillas que dejas vacías y rodeas de celdas. Peleas con abejas baratas que hacen daño hasta al morir.',
 eco:['Miel','Una casilla vacía con 3 celdas al lado es una flor y da 1 ★ por turno. La gracia es que cada celda sirva a varias flores.'],
 pas:['Aguijón','Quien mata cuerpo a cuerpo a una de tus tropas pierde 4 de vida.'],
 mas:'Ocupa mucho y sale ganando en los intercambios.',men:'Necesita campos y dejar huecos libres.',
 t:[['guerrero','Lancero apicultor'],['zangano','Vuela sobre montañas y agua'],['cerera','Defiende y cura 1 a las de al lado cada turno']],s:['reina','Vuela, y cada 3 turnos pone un guerrero a su lado']},
{k:'brasa',bg:'#2b2023',ink:'#fff1e6',ac:'#ff8a3d',l:'Quema su propio bosque para crecer',si:'no sabes estarte quieto',
 j:'Empiezas rápido, porque cada bosque es comida para el fuego. Pero el bosque se acaba: tienes que ir a por el del vecino.',
 eco:['Carbón','Una carbonera convierte el bosque en campo y da más población si aún le quedan bosques al lado, así que importa el orden. Los hornos crecen con cada carbonera de al lado.'],
 pas:['Al rojo','Cada turno seguido que una tropa ataca, pega un poco más, hasta 3 veces. Si para un turno, se enfría.'],
 mas:'Muy buen arranque y presión constante.',men:'Quedarse quieta la enfría, y sin bosque le cuesta crecer.',
 t:[['guerrero','Herrero con martillo de lava'],['salamandra','Ataca y se retira'],['crisol','Lanza lava y salpica alrededor']],s:['volcan','Escupe lava a 2 casillas y salpica']},
{k:'duna',bg:'#ebc988',ink:'#33200c',ac:'#0b5f58',l:'Caravanas largas y tropas bajo la arena',si:'te gustan las emboscadas',
 j:'Al revés que un imperio: te conviene fundar lejos. Dejas tropas enterradas en el camino y el rival no las ve hasta que las tiene encima.',
 eco:['Caravanas','Cada ciudad paga 1 ★ más por turno, o 2 si está a 6 casillas o más de la capital. Un rival pegado a esa ciudad corta la caravana. Sus oasis rinden más cuanto más separados.'],
 pas:['Bajo la arena','La tropa que pasa el turno quieta en un campo se entierra: solo se ve desde la casilla de al lado.'],
 mas:'Emboscadas y expansión.',men:'Ciudades muy separadas: cuesta defenderlas todas.',
 t:[['guerrero','Alfanje y turbante'],['fenec','Mueve 3, ataca y se retira'],['escarabajo','Caballería pesada y muy dura']],s:['gusano','Pasa por debajo de tropas y bosques']},
{k:'calaca',bg:'#3d1c58',ink:'#fff3e0',ac:'#ffb03a',l:'La fiesta de los que vuelven',si:'quieres atacar sin miedo a perder tropas',
 j:'Cada turno decides: tropas en casa para la verbena o tropas en la guerra. Y perder no duele tanto, porque los tuyos vuelven.',
 eco:['Verbena','Cada 2 ciudades con una tropa tuya dentro dan 1 ★ más por turno, hasta 3 ★. Sus altares crecen con cada tipo distinto de edificio que tengan al lado.'],
 pas:['Segunda vida','La primera vez que un rival mata a una tropa tuya, vuelve a tu capital con la mitad de la vida. Una por turno; las superunidades no.'],
 mas:'Aguanta guerras largas.',men:'Las que vuelven salen en la capital, lejos del frente.',
 t:[['guerrero','Calavera con sombrero'],['catrina','Cura a los tuyos y convierte enemigos'],['huesudo','Si mata, repite']],s:['alebrije','Bestia de colores que vuela']},
{k:'prisma',bg:'#5638a3',ink:'#ffffff',ac:'#9df5e2',l:'Luz en línea recta',si:'te gusta planear el tablero',
 j:'Pones cristales en fila y la luz viaja entre ellos. Tarda en arrancar, pero acaba rica, y quien te dispara de lejos se quema.',
 eco:['Rayos','Dos prismas en línea recta o en diagonal, entre 2 y 5 casillas, dan 1 ★ por turno. La luz necesita paso: la cortan edificios, ciudades, montañas y rivales.'],
 pas:['Reflejo','Quien dispara de lejos a tus tropas y no las mata pierde 2 de vida.'],
 mas:'Mucho dinero al final y castiga a los arqueros.',men:'Una sola tropa colada en medio te apaga la luz.',
 t:[['guerrero','Lanza de cristal'],['espejo','Devuelve 4 en vez de 2'],['lente','Rayo de largo alcance']],s:['cristal','Dispara un rayo de colores a 2 casillas']},
{k:'confite',bg:'#ffb5d3',ink:'#4a1f14',ac:'#a3123f',l:'Cocina, engorda y empacha al rival',si:'quieres reírte y ser difícil de matar',
 j:'Buscas ingredientes distintos para hornear pasteles. Tus tropas aguantan mucho, y comérselas sienta mal.',
 eco:['Repostería','Fruta, caza, pescado, cultivo y metal van a la despensa. Con 3 distintos sale un pastel: 3 ★ de golpe, o más con el obrador. Tres edificios iguales seguidos hacen un combo: 4 ★.'],
 pas:['Empacho','La tropa rival que mata a una tuya cuerpo a cuerpo no puede moverse en su siguiente turno.'],
 mas:'Frena los ataques en cadena.',men:'Si a tu alrededor solo hay un tipo de recurso, no hay pasteles.',
 t:[['galleta','Guerrera de jengibre'],['gominola','Osito con escudo de chocolate, muy duro'],['caracol','Mueve 2 y aguanta']],s:['tarta','Si la destruyen, suelta 3 galletas']},
{k:'farandula',bg:'#f4e3c3',ink:'#2a1626',ac:'#b01e38',l:'Un circo donde cada artista cuenta',si:'te gusta usar todas las tropas',
 j:'Nada de llenar el mapa de la misma tropa: cuantos más tipos distintos tengas vivos, más recaudas.',
 eco:['Taquilla','1 ★ por turno por cada tipo de tropa distinto a partir del tercero, hasta 3 (5 con el teatro). Sus carpas crecen con la simetría: edificios iguales a cada lado.'],
 pas:['Cambio de papeles','Una vez por turno, dos tropas tuyas a 3 casillas o menos se cambian el sitio.'],
 mas:'Ejército variado y sorpresas de posición.',men:'Cada tipo que te matan te baja el sueldo.',
 t:[['arlequin','Más vida que un guerrero normal'],['zancudo','Pasa por encima de tropas y bosques'],['bala','Cañón de 3 casillas de alcance']],s:['marioneta','Tira de los hilos y arrastra al objetivo una casilla']}];
const SK=JSON.parse(fs.readFileSync('skins.json'));
const ci=(f,mw,mh,extra='')=>{const q=Math.min(mw/f[1],mh/f[2]);return `<img src="${f[0]}" style="width:${Math.round(f[1]*q)}px${extra}">`};
const skins=k=>`<div class="sks"><h3>Sus skins <span>2 monedas cada una, en la tienda</span></h3><div class="par">${SK[k].map(s=>`<div class="sk" style="background:${s.bg}"><b>${s.n}</b><div class="ciu">${ci(s.im[0],168,104)}</div><div class="fil"><div>${ci(s.im[1],50,54)}</div><div>${ci(s.im[2],50,54)}</div><div class="osc">${ci(s.im[3],60,62)}<i>?</i></div></div></div>`).join('')}</div></div>`;
const im=(t,k,q)=>{const m=M[t+'_'+k];return `<img src="fig/${t}_${k}.png" style="width:${Math.round(m[0]*q)}px">`};
const num=u=>`<span class="num">${u.c?u.c+' ★, ':''}ataque ${c(u.a)}, defensa ${c(u.d)}${u.hp?', vida '+u.hp:''}, mueve ${u.m}${u.r>1?', alcance '+u.r:''}</span>`;
const nm=(t,k)=>({marea_caballero:'Caballero',ent:'Ancestro'})[t+'_'+k]||U[k].n;
const css=`*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;width:430px;font:15.5px/1.42 Roboto,sans-serif}p{margin:0}h1,h2,h3,b.n{font-family:Roboto;font-stretch:75%;font-weight:800;line-height:1.05;margin:0}
.pg{width:430px;padding:26px 22px 28px;background:var(--bg);color:var(--ink)}h2{font-size:52px}.l{font-size:19px;font-weight:700;color:var(--ac);line-height:1.2;margin-top:3px}
.si{margin-top:10px;font-size:16px}.si b{color:var(--ac)}.esc{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin-top:14px}figure{margin:0;text-align:center;font-size:13.5px;line-height:1.27}figure img{display:block;margin:0 auto}b.n{display:block;font-size:17px;margin:7px 0 2px}
.num{display:block;font:500 13px/1.3 Roboto;font-stretch:75%;margin-bottom:2px}.sup{margin:6px auto 0;max-width:340px}
.trop{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 11px;margin-top:16px}.trop figure{width:121px}.trop figure>div{height:104px;display:flex;align-items:flex-end;justify-content:center}
h3{font-size:19px;color:var(--ac);margin-bottom:2px}.gui{margin:2px 0 0;padding-left:20px;display:grid;gap:5px}.gui b{color:var(--ac)}.tx{display:grid;gap:12px;margin-top:18px}.cre{display:flex;align-items:flex-end;justify-content:center;gap:16px;margin-top:14px}.fin{font-size:14px}
.pre{width:100%;border-collapse:collapse;margin-top:6px;font:500 16px Roboto;font-variant-numeric:tabular-nums}.pre td,.pre th{border-top:1px solid #ffffff33;padding:5px 2px;text-align:center}.pre td:first-child,.pre th:first-child{text-align:left}.mon{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px 8px;margin-top:10px}.mon img{height:78px}.mon b.n{font-size:16px;margin-top:4px}.sks{margin-top:20px}.sks h3 span{font:500 13px Roboto;color:var(--ink);opacity:.85;margin-left:6px;white-space:nowrap}.par{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.sk{border-radius:14px;padding:9px 6px 8px;color:#fff;text-align:center;box-shadow:0 0 0 1.5px rgba(255,255,255,.35)}.sk>b{display:block;font:800 17px/1.05 Roboto;font-stretch:75%}.ciu{height:108px;display:flex;align-items:flex-end;justify-content:center;margin-top:4px}.fil{display:flex;align-items:flex-end;justify-content:center;gap:5px;height:64px;margin-top:6px}.fil>div{display:flex;align-items:flex-end;justify-content:center}.osc{position:relative}.osc i{position:absolute;left:0;right:0;top:50%;margin-top:-15px;font:800 27px/1 Roboto;font-style:normal;color:#ffd257}.por{--bg:#12304f;--ink:#fff;--ac:#ffd257;background:radial-gradient(130% 60% at 50% 0,#2f6699,#173a5e 60%,#12304f)}.por h1{font-size:50px}.gr{display:grid;gap:7px;margin-top:18px}.gr a{display:grid;grid-template-columns:78px 1fr;gap:12px;align-items:center;border-radius:14px;padding:4px 12px 4px 8px;background:var(--b);color:var(--i);text-decoration:none}.gr div{height:56px;display:flex;align-items:flex-end;justify-content:center}.gr img{max-width:78px;max-height:56px;width:auto!important}.gr b{display:block;font:800 21px/1 Roboto;font-stretch:75%}.gr span{font-size:14px;line-height:1.2;display:block;margin-top:2px}`;
const pg=x=>{const k=x.k,T=G.TRIBES[k],s=x.s[0];return `<div class="pg" style="--bg:${x.bg};--ink:${x.ink};--ac:${x.ac}"><h2>${T.n}</h2><p class="l">${x.l}</p><p class="si"><b>Para ti si</b> ${x.si}.</p>
<div class="esc"><figure>${im(k,'ciudad',.34)}<b class="n">Capital</b></figure><figure>${im(k,s,.345)}<b class="n">${U[s].n}</b></figure></div>
<figure class="sup"><span style="font-size:15px"><b style="color:var(--ac)">Superunidad:</b> ${U[s].n.toLowerCase()}. ${x.s[1]}.</span>${num(U[s])}</figure>
${x.ev?`<div class="cre"><figure>${im(k,'semilla',.2)}<b class="n">Semilla</b></figure><figure>${im(k,'brote',.22)}<b class="n">A los 2 turnos</b></figure><figure>${im(k,'ent',.24)}<b class="n">3 turnos después</b></figure></div>`:''}
<div class="trop">${x.t.map(([u,d])=>`<figure><div>${im(k,u,Math.min(.36,104/M[k+'_'+u][1],119/M[k+'_'+u][0]))}</div><b class="n">${nm(k,u)}</b>${num(U[u])}${d}</figure>`).join('')}</div>
<div class="tx"><div><h3>Para empezar</h3><ul class="gui">${I.GUIA[k].haz.map(q=>`<li>${q}</li>`).join('')}<li><b>Cuidado:</b> ${I.GUIA[k].ojo.charAt(0).toLowerCase()+I.GUIA[k].ojo.slice(1)}</li></ul></div><div><h3>Cómo gana dinero: ${x.eco[0].toLowerCase()}</h3><p>${x.eco[1]}</p></div><div><h3>Su rasgo: ${x.pas[0].toLowerCase()}</h3><p>${x.pas[1]}</p></div>
<p class="fin">Dificultad: ${I.dif(k).toLowerCase()} (ciudad ${I.DIF[k][0]} de 3, tropas ${I.DIF[k][1]} de 3). Empieza con ${G.tinfo(k,T.tech).n} y ${G.ST11} ★.</p></div>${skins(k)}</div>`};
const por=`<div class="pg por"><h1>Las 18 tribus de Prolitopia</h1><p style="margin-top:8px;font-size:16.5px">Elige la tuya. Cada una gana dinero y pelea a su manera, así que quédate con la que más te apetezca jugar.</p><div class="gr">${X.map(x=>`<a style="--b:${x.bg};--i:${x.ink}"><div>${im(x.k,x.t[0][0],.3)}</div><p><b>${G.TRIBES[x.k].n}</b><span>${x.l}</span></p></a>`).join('')}</div>
<div class="tx"><div><h3>Para entender las páginas</h3><p>Las ★ son el dinero: con ellas entrenas tropas, construyes e investigas. La superunidad es el gigante de cada tribu, y es uno de los premios cuando una ciudad llega a nivel 5.</p></div><p>Al final de cada tribu verás un adelanto de sus dos skins. Solo cambian el aspecto. El resto se ve en la tienda del juego.</p><p>Cada jugador lleva una tribu distinta, y en la partida no sabes cuál tienen los demás hasta que los encuentras en el mapa.</p><p>Se juega en el navegador: <b id="web">prolitopia.netlify.app</b></p></div></div>`;
const T3=[1,2,3,4,5,6],pr=(t,n)=>Math.floor(t*n*G.NX.tec)+4;
const mon=G.MONS.map(k=>`<figure><img src="mon/${k}.png"><b class="n">${G.BUILD[k].n}</b>${G.BUILD[k].d}</figure>`).join('');
const reg=`<div class="pg por"><h2>Reglas</h2><p class="l">Si sabes jugar a Polytopia, sabes jugar a esto</p>
<div class="tx"><div><h3>Cómo se gana</h3><p>Más puntos en el turno 30, o ser el último en pie. Se elige al crear la partida.</p></div>
<div><h3>Descubrir tribus</h3><p>No sabes con qué tribu juega cada rival. La descubres al ver una tropa, una ciudad, un edificio o el territorio suyo, y ganas ★ según los puntos que lleve: 3 si no pasa de 1000, 5 hasta 2000, 7 hasta 3000, 9 hasta 4000 y 11 a partir de ahí.</p></div>
<div><h3>Niebla y ruinas</h3><p>Solo puedes moverte a casillas que ya has descubierto. Una ruina esconde 10 ★, 3 de población, una tecnología o un explorador.</p></div>
<div><h3>Combate</h3><p>El que aguanta el golpe lo devuelve, si llega. Defensa ×1,5 en tu ciudad, y en bosque, montaña o agua con su tecnología. Con muralla, ×4.</p></div>
<div><h3>Precio de las tecnologías</h3><p>Sube con cada ciudad que tengas.</p><table class="pre"><tr><th>Ciudades</th>${T3.map(n=>`<th>${n}</th>`).join('')}</tr>${[1,2,3].map(t=>`<tr><td>Nivel ${t}</td>${T3.map(n=>`<td>${pr(t,n)}</td>`).join('')}</tr>`).join('')}</table></div>
<div><h3>Población negativa</h3><p>Si demueles un edificio o pierdes la unión con la capital, la ciudad puede quedarse en rojo. No baja de nivel, pero da 1 ★ menos por cada punto que le falte.</p></div>
<div><h3>Tipos de mapa</h3><p><b>Pangea:</b> una sola tierra. <b>Continentes:</b> el mar en medio. <b>Archipiélago</b>, <b>Mundo de agua</b> y <b>Mundo de tierra</b> no buscan ser justos para todas las tribus. Donde hay que cruzar el mar, los puertos cuestan 5 ★ y no 7.</p></div>
<div><h3>2 contra 2</h3><p>Los aliados comparten lo que ven, no se pueden atacar, usan los puertos y caminos del otro y ganan o pierden juntos. Por puntos, se suman los dos.</p></div>
<div><h3>Monumentos</h3><p>Gratis al cumplir su hazaña, uno de cada por partida. Dan 3 de población y 400 puntos. El juego te avisa cuando consigues uno.</p><div class="mon">${mon}</div></div>
<div><h3>Lo que cambia respecto a Polytopia</h3><p>En 1 contra 1 algunos precios cambian para igualar las tribus. Todas empiezan con las mismas ★, pero cada una tiene su propia forma de ganar más. Por eso las tecnologías suben de precio un 25 % más deprisa. En partidas de tres, si los dos rivales te atacan en la misma ronda, defiendes un 25 % mejor. No hay tratados de paz, embajadas, puentes ni estrellas de mar.</p></div></div></div>`;
[por,reg,...X.map(pg)].forEach((h,i)=>fs.writeFileSync(`p${i}.html`,`<!DOCTYPE html><meta charset="utf-8"><style>${css}html,body{background:${i>1?X[i-2].bg:"#12304f"}}</style>${h}`));
