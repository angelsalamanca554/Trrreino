/* Prolitopia: motor de reglas. Determinista: misma semilla + mismas acciones = misma partida
   en cualquier móvil. No toca la pantalla, así que también corre en Node para las simulaciones. */
(function (root) {
'use strict';
const G = {};
G.VERSION = 16;
/* las partidas empezadas con versiones anteriores, desde la 3, siguen valiendo y se juegan con sus reglas (s.v) */
G.vale = v => v >= 3 && v <= G.VERSION;
G.ENC = [9, 11]; // ★ por encontrar a la primera y a la segunda tribu rival, en partidas anteriores a la versión 7
/* como en Polytopia: 1 ★, más 2 por cada millar de puntos del rival, redondeando hacia arriba, con un máximo de 11 */
G.premioEnc = (s, q) => Math.min(11, 1 + 2 * Math.ceil(G.score(s, q) / 1000));
const own = Object.hasOwn || ((o, k) => Object.prototype.hasOwnProperty.call(o, k));
let EV = null, ATACA = -1; // efectos de la acción en curso y tropa que ataca

/* ---------- Tecnologías ---------- */
const TECH = G.TECH = {
  escalada:    {n:'Escalada', t:1, d:'Entrar en montañas, ver el metal y +50% de defensa en montaña'},
  pesca:       {n:'Pesca', t:1, d:'Pescar y construir puertos'},
  caza:        {n:'Caza', t:1, d:'Cazar animales'},
  organizacion:{n:'Organización', t:1, d:'Recoger fruta y ver los cultivos'},
  equitacion:  {n:'Equitación', t:1, d:'Jinete'},
  mineria:     {n:'Minería', t:2, p:'escalada', d:'Minas'},
  meditacion:  {n:'Meditación', t:2, p:'escalada', d:'Templo de montaña'},
  navegacion:  {n:'Vela', t:2, p:'pesca', d:'Navío explorador y entrar en mar profundo'},
  embestida:   {n:'Embestida', t:2, p:'pesca', d:'Ariete naval'},
  arqueria:    {n:'Arquería', t:2, p:'caza', d:'Arquero y +50% de defensa en bosque'},
  silvicultura:{n:'Silvicultura', t:2, p:'caza', d:'Cabaña de leñador y talar bosque'},
  agricultura: {n:'Agricultura', t:2, p:'organizacion', d:'Granjas'},
  estrategia:  {n:'Estrategia', t:2, p:'organizacion', d:'Defensor'},
  caminos:     {n:'Caminos', t:2, p:'equitacion', d:'Caminos: doble velocidad y ciudades conectadas'},
  espiritu:    {n:'Espíritu libre', t:2, p:'equitacion', d:'Templo y licenciar tropas'},
  herreria:    {n:'Herrería', t:3, p:'mineria', d:'Espadachín y forja'},
  filosofia:   {n:'Filosofía', t:3, p:'meditacion', d:'Monje y tecnologías un 33% más baratas'},
  bombardeo:   {n:'Navegación', t:3, p:'navegacion', d:'Bombardero naval'},
  acuatismo:   {n:'Acuatismo', t:3, p:'embestida', d:'Templo de agua y +50% de defensa en el agua'},
  espiritualidad:{n:'Espiritualidad', t:3, p:'arqueria', d:'Templo del bosque y plantar bosque'},
  matematicas: {n:'Matemáticas', t:3, p:'silvicultura', d:'Catapulta y serrería'},
  construccion:{n:'Construcción', t:3, p:'agricultura', d:'Molino y quemar bosque'},
  diplomacia:  {n:'Diplomacia', t:3, p:'estrategia', d:'Espía y ver las capitales rivales'},
  comercio:    {n:'Comercio', t:3, p:'caminos', d:'Mercado'},
  caballeria:  {n:'Caballería', t:3, p:'espiritu', d:'Caballero y demoler edificios'}
};
G.TECHS = Object.keys(TECH);

/* ---------- Unidades ----------
   c coste, hp vida, a ataque, d defensa, m movimiento, r alcance
   dash: atacar tras mover · esc: mover tras atacar · fort: bonus en ciudad · stiff: no contraataca
   per: repite ataque si mata · zap/quake: daña a todos a su lado · boom: explota · stomp: pisotón al mover · fly: vuela · swim: anda por el agua · splash: daño en área · sorp: sin contraataque */
const U = G.UNITS = {
  guerrero:  {n:'Guerrero', c:2, hp:10, a:2, d:2, m:1, r:1, dash:1, fort:1},
  arquero:   {n:'Arquero', c:3, hp:10, a:2, d:1, m:1, r:2, dash:1, fort:1, tech:'arqueria'},
  defensor:  {n:'Defensor', c:3, hp:15, a:1, d:3, m:1, r:1, fort:1, tech:'estrategia'},
  jinete:    {n:'Jinete', c:3, hp:10, a:2, d:1, m:2, r:1, dash:1, esc:1, fort:1, tech:'equitacion'},
  espadachin:{n:'Espadachín', c:5, hp:15, a:3, d:3, m:1, r:1, dash:1, tech:'herreria'},
  catapulta: {n:'Catapulta', c:8, hp:10, a:4, d:0, m:1, r:3, stiff:1, tech:'matematicas'},
  caballero: {n:'Caballero', c:8, hp:10, a:3.5, d:1, m:3, r:1, dash:1, per:1, fort:1, tech:'caballeria'},
  monje:     {n:'Monje', c:5, hp:10, a:0, d:1, m:1, r:1, stiff:1, conv:1, heal:1, tech:'filosofia'},
  espia:     {n:'Espía', c:8, hp:5, a:2, d:0.5, m:2, r:1, dash:1, stiff:1, stat:1, hide:1, tech:'diplomacia'},
  daga:      {n:'Daga', c:0, hp:10, a:2, d:2, m:1, r:1, dash:1, sorp:1, stat:1},
  gigante:   {n:'Gigante', c:0, hp:40, a:5, d:4, m:1, r:1, stat:1, sup:1},
  /* barcos: la vida es la de la tropa que llevan */
  balsa:     {n:'Balsa', c:0, a:0, d:1, m:2, r:0, stiff:1, stat:1, boat:1},
  velero:    {n:'Velero', c:5, a:2, d:1, m:3, r:2, dash:1, stat:1, boat:1, tech:'navegacion', vis:2},
  ariete:    {n:'Ariete naval', c:5, a:3, d:3, m:3, r:1, dash:1, stat:1, boat:1, tech:'embestida'},
  bombardero:{n:'Bombardero', c:15, a:3, d:2, m:2, r:3, stiff:1, stat:1, boat:1, splash:1, tech:'bombardeo'},
  coloso:    {n:'Coloso naval', c:0, a:4, d:4, m:2, r:1, stiff:1, stat:1, boat:1},
  /* Marea */
  nutriero:  {n:'Nutriero', c:3, hp:10, a:2, d:1, m:2, r:1, dash:1, esc:1, fort:1, swim:1, tech:'equitacion', sp:'Nada sin embarcar'},
  morsa:     {n:'Morsa almirante', c:0, hp:35, a:4, d:3.5, m:2, r:1, stat:1, sup:1, swim:1, dash:1, push:1, sp:'Panzazo: empuja una casilla a quien golpea. Anda por tierra y mar'},
  /* Colmillo */
  raptor:    {n:'Raptor', c:3, hp:10, a:2.5, d:0.8, m:2, r:1, dash:1, esc:1, fort:1, tech:'equitacion'},
  mamut:     {n:'Mamut', c:0, hp:47, a:4.5, d:3, m:1, r:1, dash:1, stat:1, sup:1, stomp:1, sp:'Pisotón: al moverse daña a los enemigos que quedan a su lado'},
  /* Víspera */
  murcielago:{n:'Ballestero alado', c:3, hp:9, a:1.6, d:1, m:2, r:2, dash:1, fly:1, fort:1, tech:'arqueria', sp:'Arquero que vuela'},
  conde:     {n:'Bestia nocturna', c:0, hp:42, a:4.5, d:3, m:2, r:1, stat:1, sup:1, fly:1, sp:'Vuela y se cura con la mitad del daño que hace'},
  /* Áurea */
  legionario:{n:'Legionario', c:5, hp:15, a:3, d:3, m:1, r:1, dash:1, fort:1, tech:'herreria'},
  centurion: {n:'León de guerra', c:0, hp:44, a:4.2, d:3.5, m:1, r:1, dash:1, per:1, stat:1, sup:1, sp:'Si mata, puede volver a atacar'},
  /* Ábaco */
  escorpion: {n:'Escorpión', c:7, hp:10, a:3.5, d:1, m:1, r:3, stiff:1, tech:'matematicas', sp:'Catapulta de virotes, algo más barata'},
  rodante:   {n:'Bomba rodante', c:5, hp:10, a:4, d:1, m:3, r:1, dash:1, stiff:1, stat:1, boom:1, tech:'caballeria', sp:'Explota: daña a todos los enemigos a su lado y se destruye'},
  automata:  {n:'Autómata', c:0, hp:52, a:5.4, d:4, m:1, r:2, stat:1, sup:1, sp:'Dispara un rayo a distancia'},
  /* Céfira */
  grifo:     {n:'Grifo', c:8, hp:11, a:3, d:1.5, m:3, r:1, dash:1, per:1, fly:1, fort:1, tech:'caballeria'},
  tormenta:  {n:'Ave de tormenta', c:0, hp:25, a:2.6, d:2.5, m:3, r:1, dash:1, fly:1, stat:1, sup:1, splash:1, sp:'Vuela y su rayo salta a los enemigos que hay junto al objetivo'},
  /* Musgo */
  canto:     {n:'Canto', c:2, hp:12, a:1.8, d:2, m:1, r:1, dash:1, fort:1},
  monolito:  {n:'Monolito', c:0, hp:57, a:4.5, d:4, m:1, r:1, stat:1, sup:1, quake:1, sp:'Terremoto: al atacar daña a todos los enemigos a su lado'},
  /* Ciénaga (especial) */
  dardo:     {n:'Rana dardo', c:3, hp:9, a:1.6, d:1, m:1, r:2, dash:1, fort:1, jump:1, tox:1, tech:'arqueria', sp:'Envenena a distancia'},
  saltarin:  {n:'Saltarín', c:3, hp:10, a:2.5, d:1, m:2, r:1, dash:1, fort:1, jump:1, tech:'equitacion', sp:'Salta por encima de tropas, bosques y charcos'},
  mortero:   {n:'Mortero fétido', c:7, hp:10, a:2.9, d:0, m:1, r:3, stiff:1, splash:1, tox:1, tech:'matematicas', sp:'Daña y envenena también alrededor del objetivo'},
  globo:     {n:'Sapo globo', c:6, hp:10, a:3, d:1, m:2, r:1, dash:1, stiff:1, stat:1, jump:1, boom:1, tox:1, bog:1, tech:'caballeria', sp:'Revienta: daña y envenena a su alrededor y deja cieno'},
  hidra:     {n:'Hidra', c:0, hp:29, a:3.3, d:3, m:1, r:1, dash:1, stat:1, sup:1, grow:1, sp:'Por cada baja le sale otra cabeza: +6 de vida y +0,4 de ataque (hasta 5)'},
  /* Escarcha (especial) */
  helador:   {n:'Helador', c:4, hp:10, a:0.8, d:1, m:1, r:1, dash:1, fort:1, hiela:1, frio:1, sp:'Al moverse congela el terreno a su alrededor. Su golpe congela'},
  gelido:    {n:'Arquero gélido', c:3, hp:10, a:1, d:1, m:1, r:2, dash:1, fort:1, frio:1, tech:'arqueria', sp:'Congela: el objetivo pierde su siguiente turno'},
  trineo:    {n:'Trineo de guerra', c:5, hp:15, a:2.8, d:2, m:2, r:1, dash:1, glide:2, tech:'embestida', sp:'Sobre hielo mueve 4'},
  bastion:   {n:'Bastión de hielo', c:12, hp:18, a:3.1, d:3, m:1, r:2, stat:1, glide:1, tech:'bombardeo', sp:'Fortaleza con esquíes que dispara carámbanos'},
  grifoReal: {n:'Dragón nevado', c:0, hp:19, a:2.4, d:2.5, m:2, r:2, fly:1, stat:1, sup:1, splash:1, frio:1, sp:'Vuela; su aliento daña alrededor y congela al objetivo'},
  /* Abisal (especial): en su agua, sus tropas se transforman */
  manta:     {n:'Jinete de manta', c:3, hp:10, a:2, d:1, m:2, r:1, dash:1, esc:1, fort:1, tech:'equitacion', sp:'Muy rápida en el agua'},
  arponero:  {n:'Arponero', c:7, hp:12, a:3.3, d:1.5, m:1, r:2, dash:1, fort:1, pull:1, tech:'caballeria', sp:'Su arpón arrastra al objetivo una casilla hacia él'},
  calamar:   {n:'Calamar', c:3, a:2, d:1, m:3, r:2, dash:1, stat:1, boat:1, tech:'navegacion', vis:2, sp:'Dispara tinta a distancia'},
  tiburon:   {n:'Tiburón', c:3, a:3, d:3, m:3, r:1, dash:1, stat:1, boat:1, tech:'embestida', sp:'Muerde cuerpo a cuerpo'},
  medusa:    {n:'Medusa', c:9, a:3, d:2, m:2, r:1, dash:1, sorp:1, stat:1, boat:1, zap:1, tech:'bombardeo', sp:'Descarga: electrocuta a la vez a todos los enemigos a su lado'},
  cangrejo:  {n:'Cangrejo titán', c:0, hp:47, a:4, d:3.5, m:2, r:1, stat:1, sup:1, flood:1, sp:'Inunda el terreno por donde pasa'},
  /* Selvana (especial) */
  arquera:   {n:'Arquera lunar', c:3, hp:9, a:2.2, d:1, m:1, r:2, dash:1, esc:1, fort:1, tech:'arqueria', sp:'Puede moverse después de disparar'},
  ciervo:    {n:'Ciervo lunar', c:3, hp:14, a:3.2, d:1, m:2, r:1, dash:1, stat:0, sp:'Animal encantado: no ocupa sitio en ninguna ciudad'},
  semilla:   {n:'Semilla ancestral', c:0, hp:24, a:0, d:3, m:1, r:1, stat:1, sup:1, ed:2, ev:'brote', sp:'Germina en 2 turnos. Protégela'},
  brote:     {n:'Brote guardián', c:0, hp:36, a:3.3, d:3, m:1, r:1, dash:1, stat:1, sup:1, ed:5, ev:'ent', sp:'Dentro de 3 turnos será un Ancestro'},
  ent:       {n:'Ancestro', c:0, hp:64, a:5.4, d:4, m:1, r:1, dash:1, stat:1, sup:1, raiz:1, sp:'Sus raíces atrapan: el objetivo no puede moverse en su siguiente turno'},
  /* Panal */
  zangano:   {n:'Zángano', c:3, hp:9, a:2, d:1, m:2, r:1, dash:1, fly:1, fort:1, tech:'equitacion', sp:'Vuela sobre montañas y agua'},
  cerera:    {n:'Cerera', c:3, hp:14, a:1, d:2.6, m:1, r:1, fort:1, balm:1, tech:'estrategia', sp:'Cura 1 a las tropas de al lado cada turno'},
  reina:     {n:'Abeja reina', c:0, hp:29, a:3, d:2.8, m:2, r:1, dash:1, fly:1, stat:1, sup:1, pone:1, sp:'Vuela, y cada 3 turnos pone un guerrero a su lado'},
  /* Brasa */
  salamandra:{n:'Salamandra', c:4, hp:12, a:2.2, d:1.2, m:2, r:1, dash:1, esc:1, fort:1, tech:'equitacion'},
  crisol:    {n:'Crisol', c:8, hp:12, a:2.7, d:1, m:1, r:2, dash:1, splash:1, stiff:1, tech:'matematicas', sp:'Lanza lava: salpica alrededor del objetivo'},
  volcan:    {n:'Tortuga volcán', c:0, hp:39, a:3.4, d:3.6, m:1, r:2, splash:1, stat:1, sup:1, sp:'Escupe lava a 2 casillas y salpica'},
  /* Duna */
  fenec:     {n:'Jinete de fénec', c:3, hp:9, a:1.8, d:1, m:3, r:1, dash:1, esc:1, fort:1, tech:'equitacion'},
  escarabajo:{n:'Escarabajo', c:8, hp:16, a:3, d:2.2, m:2, r:1, dash:1, fort:1, tech:'caballeria', sp:'Caballería pesada que aguanta los golpes'},
  gusano:    {n:'Gusano de arena', c:0, hp:37, a:3.9, d:3, m:2, r:1, dash:1, jump:1, stat:1, sup:1, sp:'Pasa por debajo de tropas y bosques'},
  /* Calaca */
  catrina:   {n:'Catrina', c:5, hp:10, a:0, d:1, m:1, r:1, stiff:1, conv:1, heal:1, tech:'filosofia'},
  huesudo:   {n:'Jinete de hueso', c:7, hp:10, a:3.3, d:1, m:3, r:1, dash:1, per:1, fort:1, tech:'caballeria'},
  alebrije:  {n:'Alebrije', c:0, hp:34, a:3.6, d:3, m:2, r:1, dash:1, fly:1, stat:1, sup:1, sp:'Bestia de colores que vuela'},
  /* Prisma */
  espejo:    {n:'Portaespejo', c:3, hp:15, a:1.2, d:3.2, m:1, r:1, fort:1, tech:'estrategia', sp:'Quien le dispara de lejos pierde 4 de vida, no 2'},
  lente:     {n:'Lente', c:7, hp:10, a:3.6, d:0, m:1, r:3, stiff:1, tech:'matematicas'},
  cristal:   {n:'Coloso de cristal', c:0, hp:40, a:4.8, d:3.4, m:1, r:2, stat:1, sup:1, sp:'Dispara un rayo de colores a 2 casillas'},
  /* Confite */
  galleta:   {n:'Galleta', c:2, hp:10, a:2, d:2, m:1, r:1, dash:1, fort:1},
  gominola:  {n:'Gominola', c:3, hp:18, a:1, d:2.6, m:1, r:1, fort:1, tech:'estrategia'},
  caracol:   {n:'Caracol de nube', c:4, hp:15, a:2, d:2, m:2, r:1, dash:1, fort:1, tech:'equitacion'},
  tarta:     {n:'Tarta imperial', c:0, hp:44, a:3.8, d:3.5, m:1, r:1, stat:1, sup:1, migas:3, sp:'Si la destruyen, suelta 3 galletas'},
  /* Farándula */
  arlequin:  {n:'Arlequín', c:2, hp:12, a:2, d:2, m:1, r:1, dash:1, fort:1},
  zancudo:   {n:'Zancudo', c:3, hp:12, a:2.2, d:1, m:2, r:1, dash:1, esc:1, jump:1, fort:1, tech:'equitacion', sp:'Pasa por encima de tropas y bosques'},
  bala:      {n:'Hombre bala', c:7, hp:10, a:3.8, d:0, m:1, r:3, stiff:1, tech:'matematicas'},
  marioneta: {n:'Gran Marioneta', c:0, hp:44, a:4.4, d:3.6, m:1, r:1, dash:1, pull:1, stat:1, sup:1, sp:'Tira de los hilos: arrastra al objetivo una casilla'}
};
/* números de la economía de cada tribu, en un solo sitio. EC5: partidas empezadas antes de la versión 6 */
const EC5 = {celda:2, racimo:3, racimoR:5, aguijon:2, calor:.15, carD:3, rayo:5, rayoF:7, rayos:8, rayosF:12, reflejo:2, reflejoE:4, pastel:5, pastelO:8, taq0:1, taq:6, taqT:8, papel:3,
  patente:4, inter:4, interT:5, interC:8, hielo:8, hieloT:6, arena:3, arenaT:5, osario:3, osarioT:4, perla0:1, perlaT:9, animal:3, puerto:1, verbena:99, cripta:2, temploD:11, toma:3, foro:1, caravasar:1};
const NX = G.NX = {...EC5, celda:3, racimo:3, racimoR:5, carD:4, rayos:5, rayosF:8, pastel:4, pastelO:6, taq0:2, taq:4, taqT:6,
  patente:7, inter:5, interT:4, interC:7, hielo:10, hieloT:5, perla0:0, perlaT:4, animal:2, puerto:2, verbena:2, cripta:1, temploD:7, toma:3, tec:1.25, tributo:2, caravasar:2, arenaT:4, taq:3, taqT:5, pastel:3, pastelO:5, calor:.1, musgal:4, flor:3, florJ:5, retiro:2, acecho:3, botin:2, luzMin:2, verbenaT:3, caminoA:3, vuelta:.5, ofrenda:1, verbena0:0, vueltaT:1, nado:0, calma0:5, combo:4};
const ec = s => s.v > 5 ? NX : EC5;
/* costes y ★ iniciales de antes de la versión 6 */
const C5 = {vivero:9, charca:2, caldero:4, iglu:3, arrecife:3, perlera:4, celda:3, altar:3, prisma:4, carbonera:4, engranaje:4, claro:8, monasterio:3, musgal:3};
/* precios de las versiones 6 a 9 */
const C9 = {carbonera:5, engranaje:5, claro:10};
/* precios de la versión 10, los que han cambiado después */
const C10 = {altar:4, carbonera:4, foro:10, laboratorio:8, iglu:4, glaciar:7, vivero:10, lonja:8, claro:8, caravasar:10, jalea:8, prisma:5, faro:8, musgal:4, camara:6, cripta:5, osario:9, teatro:7, caldero:6, obrador:6, arrecife:4, perlera:6, monasterio:5};
/* desde la versión 11 todas las tribus empiezan con las mismas ★ */
/* en 1 contra 1 con mar de por medio, Abisal llega antes que nadie: sus edificios de agua cuestan más */
const DM = G.DM = {arrecife:6, perlera:8};
/* precios de la versión 11 que han cambiado en la 12 */
const C11 = {arrecife:3, perlera:5, oasis:5, engranaje:6, vivero:8, carbonera:5, prisma:6};
const ST11 = G.ST11 = 8;
const ST5 = {marea:2, colmillo:8, vispera:8, aurea:3, abaco:4, cefira:9, musgo:12, cienaga:7, escarcha:5, abisal:7, selvana:4, panal:11, brasa:10, duna:8, calaca:13, prisma:14, confite:6, farandula:13};

/* lo que cambia en la versión 11 en tropas (coste) y en la economía de cada tribu. Las partidas anteriores siguen con lo suyo */
const U11 = G.U11 = {huesudo:8, lente:5, espejo:2, rodante:7, escorpion:8, crisol:8, legionario:6, cerera:2, bala:6, escarabajo:7, helador:5, caracol:5, arponero:6, grifo:7, zangano:2}, N11 = G.N11 = {temploD:5, carD:3, inter:4, interT:5, aguijon:4}, U0 = {}, N0 = {}; let reglas = -1;
/* y lo que vuelve a cambiar en la 12 */
const U12 = G.U12 = {zangano:3, lente:4}, N12 = G.N12 = {pastelO:4};
/* precios propios del 1 contra 1 (versión 13): p, tierra; c, mar de por medio. b, edificios; u, tropas */
const DUELO = G.DUELO = {
  p: {b: {carbonera: 6, horno: 5, totem: 5, carpa: 6, obrador: 9, villa: 7, templo: 23, monasterio: 6, cripta: 1, osario: 2, engranaje: 4, laboratorio: 7, musgal: 2, prisma: 4, claro: 7, arrecife: 3, perlera: 4, celda: 4, charca: 4, oasis: 8, iglu: 5, altar: 4, camara: 3}, u: {salamandra: 4, raptor: 4, arlequin: 3, zancudo: 4, caracol: 6, legionario: 7, murcielago: 2, rodante: 4, escorpion: 5, huesudo: 6}},
  c: {b: {celda: 4, iglu: 6, arrecife: 8, perlera: 10, vivero: 13, lonja: 8, altar: 8, totem: 2, villa: 3, carpa: 3, teatro: 2, carbonera: 3, charca: 2, caldero: 3, prisma: 4, engranaje: 9, obrador: 7, oasis: 9}, u: {zangano: 4, helador: 6, manta: 4, calamar: 4, tiburon: 4, nutriero: 4, raptor: 2, legionario: 4, zancudo: 2, bala: 5, salamandra: 3}}};
const duelo = G.duelo = s => s && s.v > 12 && s.players.length === 2 ? DUELO[s.tipo && G.TIPOS[s.tipo].mar ? 'c' : 'p'] : null;
const pon = G.pon = (v, s) => { const D = duelo(s), n = v < 11 ? 0 : v < 12 ? 1 : D ? D === DUELO.p ? 3 : 4 : 2; if (n === reglas) return; for (const k in DU) { U[k].c = DU[k]; delete DU[k]; } reglas = n; const que = (k, a, b, c) => n > 1 && k in c ? c[k] : n > 0 && k in b ? b[k] : a[k]; for (const k in {...U11, ...U12}) { if (!(k in U0)) U0[k] = U[k].c; U[k].c = que(k, U0, U11, U12); } for (const k in {...N11, ...N12}) { if (!(k in N0)) N0[k] = NX[k]; NX[k] = que(k, N0, N11, N12); } for (const [o, k, v] of [...E12(), ...Object.entries(M12).flatMap(([u, x]) => Object.entries(x).map(([k, v]) => [U[u], k, v]))]) { if (!Q0.has(o)) Q0.set(o, {}); const q = Q0.get(o); if (!(k in q)) q[k] = o[k]; o[k] = n > 1 ? v : q[k]; } if (n > 2) for (const k in D.u) { DU[k] = U[k].c; U[k].c = D.u[k]; } };
const DU = {};
/* celdas y prismas, desde la primera tecnología (versión 12) */
const Q0 = new Map(), M12 = G.M12 = {zangano:{hp:12, a:2.5}, reina:{hp:38, a:3.6}, espejo:{a:1.6, hp:17}, lente:{hp:12}}, E12 = () => [[B.celda, 'tech', 'organizacion'], [B.jalea, 'tech', 'agricultura'], [B.prisma, 'tech', 'organizacion'], [B.faro, 'tech', 'agricultura'],
  [TRIBES.panal, 'tn', {...TRIBES.panal.tn, organizacion: ['Apicultura', 'Celdas y recoger fruta'], agricultura: ['Jalea real', 'Colmena real'], construccion: ['Construcción', 'Quemar bosque']}],
  [TRIBES.prisma, 'tn', {...TRIBES.prisma.tn, organizacion: ['Óptica', 'Prismas y recoger fruta'], agricultura: ['Gran lente', 'Faro'], construccion: ['Construcción', 'Quemar bosque']}]];
G.repon = () => { reglas = -1; };

/* ---------- Tribus ---------- rep: unidad general -> unidad propia · st: estrellas iniciales */
const TRIBES = G.TRIBES = {
  marea:   {n:'Marea', col:'#1fa3a8', tech:'pesca', st:6, rep:{jinete:'nutriero', gigante:'morsa'}, no:['granja','molino'],
            est:'Mercaderes del mar', eco:'Rutas mercantes', ed:'Tu primera ciudad con puerto da 1 ★ más por turno, y cada 2 más, otra. En vez de granjas cría peces: viveros que crecen con cada puerto que tocan y una lonja que los multiplica.',
            pas:'Marineros', pd:'Toda tropa embarca desde cualquier costa, sin puerto.',
            tn:{agricultura:['Acuicultura','Viveros junto a los puertos'], construccion:['Lonjas','Lonja y quemar bosque']}},
  colmillo:{n:'Colmillo', col:'#d9632b', tech:'caza', st:3, rep:{jinete:'raptor', gigante:'mamut'}, no:['granja','molino'],
            est:'Saqueadores: viven de pelear', eco:'Botín', ed:'Cada baja da la mitad de lo que costó la tropa, y cada aldea o ciudad tomada, 3 ★. No cultiva: levanta tótems junto a bosques vírgenes, y las bajas que hagas cerca de uno dan 2 ★ más.',
            pas:'Manada', pd:'+10% de ataque si hay otra tropa tuya al lado del objetivo.',
            tn:{agricultura:['Trofeos','Tótems de caza'], construccion:['Juegos de sangre','Arena y quemar bosque']}},
  vispera: {n:'Víspera', col:'#8a2f5b', tech:'equitacion', st:7, rep:{arquero:'murcielago', gigante:'conde'}, no:['granja','molino'],
            est:'Convierte tropas en ciudades', eco:'Sacrificio', ed:'Una vez por turno, cada ciudad puede sacrificar una tropa tuya que esté en su territorio: gana población según lo que costó, y 1 más por cada cripta que toque a esa tropa, hasta 3.',
            pas:'Drenaje', pd:'Al atacar cuerpo a cuerpo recuperan la mitad del daño que hacen.',
            sin:['catapulta'], tn:{matematicas:['Carpintería','Serrería'], agricultura:['Necromancia','Criptas'], construccion:['Osarios','Osario y quemar bosque']}},
  aurea:   {n:'Áurea', col:'#d8a916', tech:'caminos', st:2, rep:{espadachin:'legionario', gigante:'centurion'}, no:['mercado'],
            est:'Imperio de caminos', eco:'Tributo', ed:'Cobras 1 ★ por turno por cada 2 ciudades unidas a la capital por caminos o puertos, y una por cada ciudad con el foro. Si un rival toma una ciudad de paso, las que dependían de ella dejan de pagar. Sus villas crecen con los caminos que pasan a su lado.',
            pas:'Formación', pd:'+15% de defensa junto a otra tropa propia.',
            tn:{agricultura:['Villas','Granjas y villas'], comercio:['Imperio','Foro']}},
  abaco:   {n:'Ábaco', col:'#3f63c9', tech:'silvicultura', st:2, rep:{catapulta:'escorpion', caballero:'rodante', gigante:'automata'}, no:['granja','molino'],
            est:'Inventores e industria', eco:'Patentes', ed:'Gana 1 ★ por turno por cada 7 tecnologías. No cultiva: junta minas, cabañas y talleres alrededor de sus engranajes.',
            pas:'Ingenio', pd:'Cada tecnología cuesta 1 ★ menos.',
            tn:{agricultura:['Mecánica','Engranajes'], construccion:['Laboratorio','Laboratorio y quemar bosque']}},
  cefira:  {n:'Céfira', col:'#9a62d8', tech:'meditacion', st:5, rep:{caballero:'grifo', gigante:'tormenta'}, no:['mina','forja'],
            est:'Fe: empieza lenta y acaba rica', eco:'Santuarios', ed:'Sus templos cuestan 5 ★ menos y dan ★ cada turno, más cuanto más antiguos, y 1 ★ más si están apartados. No abre minas: funda monasterios en cualquier montaña, mejor si están apartados.',
            pas:'Aire de altura', pd:'Sus tropas en montaña ven más lejos y no se frenan al subir.',
            tn:{mineria:['Ascetismo','Monasterios'], herreria:['Herrería','Espadachín']}},
  musgo:   {n:'Musgo', col:'#5d6b66', tech:'estrategia', st:6, rep:{guerrero:'canto', gigante:'monolito'}, no:['granja','molino'],
            est:'Paciencia: ahorrar da dinero', eco:'Intereses', ed:'Al empezar el turno cobra 1 ★ por cada 4 ★ sin gastar, hasta 5 ★. Sus musgales crecen solos, tanto como casillas libres les dejes alrededor.',
            pas:'Raíces', pd:'Sus tropas heridas recuperan 2 de vida al empezar el turno en su territorio.',
            tn:{agricultura:['Musgales','Musgal: crece solo'], construccion:['Cámaras','Cámara del tesoro y quemar bosque']}},
  cienaga: {n:'Ciénaga', col:'#7fb52b', tech:'organizacion', st:5, esp:1, rep:{arquero:'dardo', jinete:'saltarin', catapulta:'mortero', caballero:'globo', gigante:'hidra'}, no:['granja','molino','serreria','cabana'],
            est:'Crece como la mala hierba y envenena', eco:'Cieno', ed:'Pone charcas en cualquier campo, sin recursos, desde el primer turno, y luego también en el bosque. Quien muere envenenado deja setas que se comen por 1 ★. El caldero, rodeado de charcas, da ★ cada turno. Sin granjas grandes, arranca rápido y luego le cuesta crecer.',
            pas:'Veneno', pd:'Las tropas rivales que pisan cieno se envenenan: −40% de defensa y 1 de daño por turno hasta que descansan.',
            sin:['espadachin'], tn:{herreria:['Forja','Forja: las minas dan el doble'], organizacion:['Charcas','Charcas, recoger fruta y setas'], agricultura:['Fermentación','Caldero'], silvicultura:['Podredumbre','Charcas también en el bosque, y talar'], matematicas:['Alquimia','Mortero fétido'], construccion:['Miasma','El veneno quita 2 por turno, y quemar bosque']}},
  escarcha:{n:'Escarcha', col:'#58b4e6', tech:'pesca', st:9, esp:1, ini:'helador', mas:['helador','trineo','bastion'], rep:{arquero:'gelido', gigante:'grifoReal'}, no:['puerto','temploA'],
            est:'Congela el mapa y cobra por él', eco:'Glaciar', ed:'Sus heladores convierten tierra y mar en hielo. Encima construye iglús, que rinden el doble en parejas, y el glaciar da ★ según cuánto hielo haya en todo el mapa. Un rival que pisa hielo en tierra lo derrite.',
            pas:'Deslizarse', pd:'Sus tropas mueven 1 más si empiezan en hielo. No tiene barcos: cruza el mar congelándolo.',
            sin:['catapulta'], tn:{matematicas:['Carpintería','Serrería'], pesca:['Criomancia','Iglús y pescar en el hielo'], navegacion:['Glaciar','Glaciar y congelar mar profundo'], embestida:['Patines','Trineo de guerra'], bombardeo:['Fortalezas','Bastión de hielo'], acuatismo:['Ventisca','+50% de defensa sobre el hielo']}},
  abisal:  {n:'Abisal', col:'#e5527f', tech:'pesca', st:8, esp:1, rep:{jinete:'manta', caballero:'arponero', velero:'calamar', ariete:'tiburon', bombardero:'medusa', gigante:'cangrejo'}, no:['granja','molino','puerto','camino','quemar'],
            est:'Inunda la tierra y vive en ella', eco:'Arrecifes y perlas', ed:'Construye arrecifes en agua y marisma, que rinden el doble en cadena, y una perlera que da ★ por los que la rodean. Con Canales inunda campos para tener más sitio.',
            pas:'Anfibios', pd:'Todas sus tropas nadan, sin necesitar puerto. En agua de su territorio se transforman en calamar, tiburón o medusa.',
            sin:['catapulta'], tn:{matematicas:['Carpintería','Serrería'], pesca:['Arrecifes','Arrecifes y pescar'], agricultura:['Perlas','Perlera'], caminos:['Canales','Inundar campos y unir ciudades por agua'], construccion:['Marea viva','Inundar cuesta 1 ★ y sirve lejos del agua'], navegacion:['Tinta','Calamar y entrar en mar profundo'], embestida:['Colmillos','Tiburón'], bombardeo:['Descarga','Medusa']}},
  selvana: {n:'Selvana', col:'#1f8a56', tech:'caza', st:6, esp:1, rep:{arquero:'arquera', gigante:'semilla'}, no:['caza','cabana','talar','quemar','serreria'],
            est:'Animales: ejército o dinero', eco:'Claros sagrados', ed:'No caza ni tala. Un claro por ciudad: da 1 ★ por turno por cada animal a su lado, hasta 2, y atrae animales nuevos. O encanta un animal por 3 ★ y lo convierte en tropa.',
            pas:'Senderos', pd:'Los bosques no frenan a sus tropas, y conoce dónde están las ruinas.',
            sin:['espadachin'], tn:{herreria:['Forja','Forja: las minas dan el doble'], caza:['Vínculo','Encantar animales'], silvicultura:['Claros','Claro sagrado'], matematicas:['Matemáticas','Catapulta'], construccion:['Construcción','Molino']}},
  panal:   {n:'Panal', col:'#ff9d0a', tech:'organizacion', st:9, rep:{jinete:'zangano', defensor:'cerera', gigante:'reina'}, no:['granja','molino'],
            est:'Un enjambre que vive pegado', eco:'Miel', ed:'Una casilla que dejes vacía y rodees con 3 celdas es una flor: da 1 ★ por turno. Una misma celda sirve a varias flores.',
            pas:'Aguijón', pd:'Quien mata cuerpo a cuerpo a una tropa tuya pierde 4 de vida.',
            tn:{agricultura:['Apicultura','Celdas'], construccion:['Jalea real','Colmena real y quemar bosque'], estrategia:['Cera','Cerera']}},
  brasa:   {n:'Brasa', col:'#4a3a3f', tech:'silvicultura', st:2, rep:{jinete:'salamandra', catapulta:'crisol', gigante:'volcan'}, no:['granja','molino','cabana','serreria','quemar'],
            est:'Quema su propio bosque para crecer', eco:'Carbón', ed:'Una carbonera convierte el bosque en campo y da más población cuantos más bosques le queden al lado: importa el orden en que quemas. Los hornos crecen con cada carbonera que tengan al lado. Cuando se acaba el bosque, hay que ir a por el del vecino.',
            pas:'Al rojo', pd:'Cada turno seguido que una tropa ataca pega 0,1 más, hasta 3 veces. Si pasa un turno sin atacar, se enfría.',
            tn:{silvicultura:['Carboneo','Carbonera y talar bosque'], agricultura:['Hornos','Horno'], construccion:['Vulcanismo','Fumarola'], matematicas:['Fundición','Crisol'], espiritualidad:['Rebrote','Templo del bosque y plantar bosque']}},
  duna:    {n:'Duna', col:'#e3c480', tech:'equitacion', st:7, rep:{jinete:'fenec', caballero:'escarabajo', gigante:'gusano'}, no:['mercado'],
            est:'Caravanas largas y tropas bajo la arena', eco:'Caravanas', ed:'Cada ciudad que no es la capital paga 1 ★ más por turno, o 2 si está a 6 casillas o más. Una tropa rival pegada a esa ciudad corta la caravana. Sus oasis rinden más cuanto más lejos estén unos de otros.',
            pas:'Bajo la arena', pd:'La tropa que pasa el turno quieta en un campo se entierra: los rivales solo la ven desde la casilla de al lado.',
            tn:{agricultura:['Oasis','Granjas y oasis'], comercio:['Rutas de la seda','Caravasar']}},
  calaca:  {n:'Calaca', col:'#cf1f9a', tech:'meditacion', st:4, rep:{monje:'catrina', caballero:'huesudo', gigante:'alebrije'}, no:['granja','molino'],
            est:'La fiesta de los que vuelven', eco:'Verbena', ed:'Cada 2 ciudades con una tropa tuya dentro dan 1 ★ más por turno, hasta 3 ★. No cultiva: sus altares crecen con cada tipo distinto de edificio que tengan al lado.',
            pas:'Segunda vida', pd:'La primera vez que un rival mata a una tropa tuya, vuelve a tu capital con la mitad de la vida. Una por turno.',
            tn:{agricultura:['Ofrendas','Altares'], construccion:['Procesión','Panteón y quemar bosque']}},
  prisma:  {n:'Prisma', col:'#7fe8d6', tech:'organizacion', st:6, rep:{defensor:'espejo', catapulta:'lente', gigante:'cristal'}, no:['granja','molino'],
            est:'Luz en línea recta', eco:'Rayos', ed:'Dos prismas en línea recta o en diagonal, entre 2 y 5 casillas, dan 1 ★ por turno. La luz necesita paso: la cortan edificios, ciudades, montañas y tropas rivales.',
            pas:'Reflejo', pd:'Quien dispara de lejos a tus tropas y no las mata pierde 2 de vida.',
            tn:{agricultura:['Óptica','Prismas'], construccion:['Gran lente','Faro y quemar bosque'], estrategia:['Espejos','Portaespejo'], matematicas:['Refracción','Lente y serrería']}},
  confite: {n:'Confite', col:'#ff9ecb', tech:'organizacion', st:6, rep:{guerrero:'galleta', jinete:'caracol', defensor:'gominola', gigante:'tarta'}, no:[],
            est:'Cocina, engorda y empacha al rival', eco:'Repostería', ed:'Fruta, caza, pescado, cultivo y metal van a la despensa al recogerlos o construir encima. Con 3 distintos sale un pastel: 3 ★ de golpe. Y 3 edificios iguales seguidos hacen un combo: 4 ★ más.',
            pas:'Empacho', pd:'La tropa rival que mata a una tuya cuerpo a cuerpo no puede moverse en su siguiente turno.',
            tn:{agricultura:['Repostería','Granjas y obrador'], construccion:['Molinería','Molino y quemar bosque']}},
  farandula:{n:'Farándula', col:'#d1344b', tech:'caza', st:6, rep:{guerrero:'arlequin', jinete:'zancudo', catapulta:'bala', gigante:'marioneta'}, no:['mercado'],
            est:'Un circo donde cada artista cuenta', eco:'Taquilla', ed:'Da 1 ★ por turno por cada tipo de tropa distinto que tengas a partir del tercero, hasta 3 ★. Sus carpas crecen con la simetría: edificios iguales a un lado y al otro.',
            pas:'Cambio de papeles', pd:'Una vez por turno, dos tropas tuyas a 3 casillas o menos se cambian el sitio.',
            tn:{agricultura:['Carpas','Granjas y carpas'], comercio:['Gira','Teatro'], matematicas:['Pólvora','Hombre bala y serrería']}}
};
/* nombre y descripción de una tecnología para cada tribu */
G.tinfo = (tr, k) => { const x = (TRIBES[tr].tn || {})[k]; return {n: x ? x[0] : TECH[k].n, d: x ? x[1] : TECH[k].d}; };
G.TRIBE_KEYS = Object.keys(TRIBES);
G.SEAT_BONUS = [0, 1, 1];
G.LIBRE_BONUS = [2, 1, 1, 1]; // cuatro, cada uno por su cuenta
G.EQ_BONUS = [0, 1, 1, 1]; // por equipos juegan alternos: 1.º y 3.º contra 2.º y 4.º
G.DUEL_BONUS = [0, 1];
G.DUEL_ST5 = {marea: 2, vispera: 2, aurea: 3, abaco: 2, musgo: 2, escarcha: -3, abisal: 1, brasa: -2, duna: -2, calaca: -1, confite: -4, farandula: -2, colmillo: 6, cefira: 3}; // ajuste de estrellas iniciales solo en duelo (versión 5)
G.DUEL_ST = {brasa:-1, confite:-6, cienaga:-1, escarcha:-3, calaca:-3, panal:-6, musgo:6, colmillo:2, abaco:6, selvana:4, vispera:5, marea:-1, duna:-1, prisma:-1, farandula:-1};

/* ★ iniciales de más o de menos según cuántos juegan y si hay que cruzar el mar (c) o no (p). Sale de miles de partidas simuladas: herramientas/equilibrio/ajusta.cjs */
G.AJUSTE = {
  '2p': {brasa: -5, confite: -7, selvana: 2, cienaga: -2, farandula: -1, duna: -1, abisal: 1, escarcha: -4, colmillo: 3, abaco: 7, panal: -6, vispera: 6, prisma: 1, calaca: -1, musgo: 8, aurea: 2, cefira: 1},
  '2c': {marea: -4, colmillo: 4, vispera: -2, aurea: 2, abaco: 1, cefira: -1, cienaga: 5, escarcha: -6, abisal: -9, selvana: 1, panal: 1, brasa: 3, calaca: -3, prisma: 1, farandula: 5, musgo: -1},
  '3p': {brasa: -3, aurea: -2, calaca: -1, colmillo: 1, musgo: -1, duna: 1, marea: 1, abaco: 1, prisma: 1, abisal: 3, cienaga: -3, escarcha: 2},
  '3c': {marea: -1, vispera: -6, abaco: -2, cefira: -1, musgo: -2, cienaga: 5, escarcha: 1, abisal: 1, selvana: 1, panal: 5, calaca: -1, prisma: 1, confite: 1, farandula: 2, colmillo: -1},
  '4p': {abaco: 3, musgo: 2, escarcha: -2, cefira: -1, confite: -1, prisma: 2, cienaga: -2, vispera: -1},
  '4c': {marea: -2, colmillo: 3, vispera: -4, aurea: 5, abaco: 2, cefira: -4, cienaga: 5, escarcha: -4, abisal: -6, selvana: 1, brasa: 1, duna: 1, calaca: -3, prisma: 3, confite: 1, farandula: 5}};

/* ---------- Edificios ---------- on: terreno */
const B = G.BUILD = {
  fruta:   {n:'Recoger fruta', c:2, pop:1, tech:'organizacion', res:'fruta', take:1},
  caza:    {n:'Cazar', c:2, pop:1, tech:'caza', res:'animal', take:1},
  pescar:  {n:'Pescar', c:2, pop:1, tech:'pesca', res:'pez', take:1},
  granja:  {n:'Granja', c:5, pop:2, tech:'agricultura', res:'cultivo', b:1},
  mina:    {n:'Mina', c:5, pop:2, tech:'mineria', res:'metal', b:1},
  cabana:  {n:'Cabaña de leñador', c:3, pop:1, tech:'silvicultura', on:'bosque', b:1},
  puerto:  {n:'Puerto', c:7, pop:1, tech:'pesca', on:'agua', b:1},
  serreria:{n:'Serrería', c:5, tech:'matematicas', on:'campo', adj:'cabana', mul:1, b:1},
  /* propios de cada tribu */
  vivero:  {n:'Vivero', c:9, pop:2, tech:'agricultura', tr:'marea', on:'agua', junto:'puerto', b:1, d:'Junto a un puerto'},
  lonja:   {n:'Lonja', c:6, tech:'construccion', tr:'marea', on:'agua', adj:'vivero', mul:1, b:1},
  totem:   {n:'Tótem', c:4, pop:1, tech:'agricultura', tr:'colmillo', on:'campo', b:1, d:'Más población con bosque virgen al lado. No puede tocar otro tótem'},
  arena:   {n:'Arena', c:8, pop:1, tech:'construccion', tr:'colmillo', on:'campo', b:1, uno:1, d:'+1 ★ por turno cada 3 bajas (máx. 4)'},
  cripta:  {n:'Cripta', c:4, pop:1, tech:'agricultura', tr:'vispera', on:'campo', b:1, d:'+1 de población al sacrificar una tropa a su lado. No puede tocar otra cripta'},
  osario:  {n:'Osario', c:8, pop:1, tech:'construccion', tr:'vispera', on:'campo', b:1, uno:1, d:'+1 ★ por turno cada 3 sacrificios (máx. 4)'},
  villa:   {n:'Villa', c:5, tech:'agricultura', tr:'aurea', on:'campo', b:1, v:12, d:'1 de población por cada camino al lado (máx. 3). No puede tocar otra villa'},
  oasis:   {n:'Oasis', c:7, pop:1, tech:'agricultura', tr:'duna', on:'campo', b:1, v:12, d:'Más población cuanto más lejos de otro oasis (máx. 3)'},
  carpa:   {n:'Carpa', c:5, pop:1, tech:'agricultura', tr:'farandula', on:'campo', b:1, v:12, d:'+1 de población por cada pareja de edificios iguales enfrentados (máx. 4)'},
  foro:    {n:'Foro', c:13, pop:1, tech:'comercio', tr:'aurea', on:'campo', b:1, uno:1, d:'Cobras 1 ★ por cada ciudad unida, no por cada 2'},
  engranaje:{n:'Engranajes', c:7, tech:'agricultura', tr:'abaco', on:'campo', adj:['cabana','mina','serreria','forja'], mul:1, max:3, b:1, d:'+1 por mina, cabaña, serrería o forja al lado'},
  laboratorio:{n:'Laboratorio', c:9, pop:1, tech:'construccion', tr:'abaco', on:'campo', b:1, uno:1, d:'Cada tecnología devuelve 3 ★'},
  monasterio:{n:'Monasterio', c:4, pop:2, tech:'mineria', tr:'cefira', on:'monte', b:1, d:'En cualquier montaña'},
  musgal:  {n:'Musgal', c:3, tech:'agricultura', tr:'musgo', on:'campo', b:1, crece:1, d:'Crece solo: necesita casillas libres al lado'},
  camara:  {n:'Cámara del tesoro', c:5, pop:1, tech:'construccion', tr:'musgo', on:'campo', b:1, uno:1, d:'Sube el tope de intereses de 4 a 7 ★'},
  charca:  {n:'Charca', c:3, pop:1, tech:'organizacion', tr:'cienaga', on:'campo', b:1, d:'Llena la casilla de cieno'},
  seta:    {n:'Recoger setas', c:1, pop:1, tech:'organizacion', tr:'cienaga', res:'seta', take:1},
  caldero: {n:'Caldero', c:5, tech:'agricultura', tr:'cienaga', on:'campo', adj:'charca', mul:1, b:1, d:'+1 ★ por turno cada 2 charcas al lado (máx. 2)'},
  iglu:    {n:'Iglú', c:5, pop:1, tech:'pesca', tr:'escarcha', cub:'hielo', b:1, d:'Sobre hielo. Da 2 si toca exactamente a otro iglú'},
  glaciar: {n:'Glaciar', c:9, pop:1, tech:'navegacion', tr:'escarcha', cub:'hielo', b:1, uno:1, d:'+1 ★ por turno cada 10 casillas de hielo (máx. 5)'},
  arrecife:{n:'Arrecife', c:4, pop:1, tech:'pesca', tr:'abisal', moja:1, b:1, d:'En agua o marisma'},
  perlera: {n:'Perlera', c:6, pop:1, tech:'agricultura', tr:'abisal', moja:1, b:1, perla:1, d:'+1 ★ por turno cada 2 arrecifes al lado (máx. 4)'},
  inundar: {n:'Inundar', c:2, tech:'caminos', tr:'abisal', cubre:'marisma', d:'Convierte el campo en marisma'},
  claro:   {n:'Claro sagrado', c:7, pop:2, tech:'silvicultura', tr:'selvana', on:'campo', b:1, d:'+1 ★ por animal al lado (máx. 2). Uno por ciudad'},
  encantar:{n:'Encantar', c:3, tech:'caza', tr:'selvana', res:'animal', un:'ciervo', d:'El animal pasa a ser tropa tuya'},
  celda:   {n:'Celda', c:4, pop:1, tech:'agricultura', tr:'panal', on:'campo', b:1, d:'Rodea casillas vacías: con 3 celdas al lado dan 1 ★'},
  jalea:   {n:'Colmena real', c:5, pop:1, tech:'construccion', tr:'panal', on:'campo', b:1, uno:1, d:'Las flores con 5 celdas al lado dan 2 ★'},
  carbonera:{n:'Carbonera', c:4, pop:2, tech:'silvicultura', tr:'brasa', on:'bosque', b:1, d:'El bosque pasa a ser campo'},
  horno:   {n:'Horno', c:5, tech:'agricultura', tr:'brasa', on:'campo', adj:'carbonera', mul:1, b:1},
  fumarola:{n:'Fumarola', c:5, pop:2, tech:'construccion', tr:'brasa', on:'monte', b:1, d:'En cualquier montaña'},
  caravasar:{n:'Caravasar', c:8, pop:1, tech:'comercio', tr:'duna', on:'campo', b:1, uno:1, d:'+1 ★ por turno cada 2 caravanas'},
  altar:   {n:'Altar', c:5, pop:1, tech:'agricultura', tr:'calaca', on:'campo', b:1, d:'1 de población por cada tipo de edificio al lado (máx. 3)'},
  panteon: {n:'Panteón', c:7, pop:1, tech:'construccion', tr:'calaca', on:'campo', b:1, uno:1, d:'Vuelven 2 tropas por turno en vez de 1'},
  prisma:  {n:'Prisma', c:5, pop:1, tech:'agricultura', tr:'prisma', on:'campo', b:1, d:'+1 ★ por turno por cada rayo. Deja el paso libre'},
  faro:    {n:'Faro', c:6, pop:1, tech:'construccion', tr:'prisma', on:'campo', b:1, uno:1, d:'Los rayos llegan a 7 casillas'},
  obrador: {n:'Obrador', c:7, pop:2, tech:'agricultura', tr:'confite', on:'campo', b:1, uno:1, d:'Cada pastel da 4 ★ en vez de 3'},
  teatro:  {n:'Teatro', c:4, pop:2, tech:'comercio', tr:'farandula', on:'campo', b:1, uno:1, d:'Taquilla: +1 ★, y sube el tope de 3 a 5'},
  molino:  {n:'Molino', c:5, tech:'construccion', on:'campo', adj:'granja', mul:1, b:1},
  forja:   {n:'Forja', c:5, tech:'herreria', on:'campo', adj:'mina', mul:2, b:1},
  mercado: {n:'Mercado', c:5, tech:'comercio', on:'campo', b:1, mk:1},
  templo:  {n:'Templo', c:20, pop:1, tech:'espiritu', on:'campo', b:1, tem:1},
  temploM: {n:'Templo de montaña', c:20, pop:1, tech:'meditacion', on:'monte', b:1, tem:1},
  temploB: {n:'Templo del bosque', c:15, pop:1, tech:'espiritualidad', on:'bosque', b:1, tem:1},
  temploA: {n:'Templo de agua', c:20, pop:1, tech:'acuatismo', on:'agua', b:1, tem:1},
  /* monumentos: gratis, uno por partida, al cumplir su hazaña */
  calma:   {n:'Altar de la calma', c:0, pop:3, b:1, mon:1, tarea:'meditacion', meta:5, d:'5 turnos seguidos sin atacar, desde el turno 6'},
  tesoro:  {n:'Gran tesoro', c:0, pop:3, b:1, mon:1, tarea:'comercio', meta:100, d:'Reunir 100 ★'},
  ojo:     {n:'Ojo del mundo', c:0, pop:3, b:1, mon:1, tarea:'bombardeo', d:'Descubrir todo el mapa'},
  arco:    {n:'Arco de la victoria', c:0, pop:3, b:1, mon:1, meta:10, d:'Causar 10 bajas'},
  feria:   {n:'Gran feria', c:0, pop:3, b:1, mon:1, tarea:'caminos', meta:5, d:'Unir 5 ciudades, contando la capital'},
  jardin:  {n:'Jardín real', c:0, pop:3, b:1, mon:1, meta:5, d:'Subir una ciudad a nivel 5'},
  torre:   {n:'Torre del saber', c:0, pop:3, b:1, mon:1, tarea:'filosofia', d:'Descubrir todas las tecnologías'},
  camino:  {n:'Camino', c:3, tech:'caminos', road:1},
  talar:   {n:'Talar bosque', c:-1, tech:'silvicultura', on:'bosque', to:'campo'},
  quemar:  {n:'Quemar bosque', c:5, tech:'construccion', on:'bosque', to:'campo', gives:'cultivo'},
  plantar: {n:'Plantar bosque', c:5, tech:'espiritualidad', on:'campo', to:'bosque'},
  demoler: {n:'Demoler', c:0, tech:'caballeria', dem:1}
};
const UNIQ = ['serreria', 'molino', 'forja', 'mercado', 'lonja', 'caldero', 'perlera', 'horno'], ADJ = Object.keys(B).filter(k => B[k].adj);
const cuenta = (b, x) => Array.isArray(b.adj) ? b.adj.includes(x) : b.adj === x;

/* ---------- Geometría: tres rombos de N×N unidos en un vértice ---------- */
const topoCache = {};
const AX = [[Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)], [-Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)], [0, -1]];
G.AX = AX;
/* N de 15 o más: tablero cuadrado en diamante. N menor: los tres rombos de las primeras partidas. */
G.isSq = N => N >= 15;
G.topo = function (N) {
  if (topoCache[N]) return topoCache[N];
  if (G.isSq(N)) return topoCache[N] = squareTopo(N);
  const T = 3 * N * N, verts = {}, nb = [];
  const key = (f, i, j) => { const a = AX[f], b = AX[(f + 1) % 3];
    return Math.round((a[0] * i + b[0] * j) * 1000) + ',' + Math.round((a[1] * i + b[1] * j) * 1000); };
  const norm = k => k.replace(/-0(?=,|$)/g, '0');
  for (let t = 0; t < T; t++) {
    const f = Math.floor(t / (N * N)), i = Math.floor(t / N) % N, j = t % N;
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = norm(key(f, i + x, j + y)); (verts[k] = verts[k] || []).push(t); }
  }
  for (let t = 0; t < T; t++) nb.push(new Set());
  for (const k in verts) for (const a of verts[k]) for (const b of verts[k]) if (a !== b) nb[a].add(b);
  const nbr = nb.map(s => [...s].sort((a, b) => a - b));
  const dist = new Uint8Array(T * T).fill(255);
  for (let s = 0; s < T; s++) {
    const q = [s]; dist[s * T + s] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], dd = dist[s * T + c] + 1;
      for (const n of nbr[c]) if (dist[s * T + n] === 255) { dist[s * T + n] = dd; q.push(n); } }
  }
  const rings = [];
  for (let t = 0; t < T; t++) { const r = [[], [], [], [], []];
    for (let u = 0; u < T; u++) { const d = dist[t * T + u]; if (d < 5) r[d].push(u); } rings.push(r); }
  return topoCache[N] = {N, T, nbr, rings, d: (a, b) => dist[a * T + b], rot: (t, k) => (t + k * N * N) % T};
};
function squareTopo(N) {
  const T = N * N, nbr = [], rings = [], dd = (a, b) => Math.max(Math.abs(Math.floor(a / N) - Math.floor(b / N)), Math.abs(a % N - b % N));
  for (let t = 0; t < T; t++) { const r = [[], [], [], [], []], y = Math.floor(t / N), x = t % N; for (let b = Math.max(0, y - 4); b <= Math.min(N - 1, y + 4); b++) for (let a = Math.max(0, x - 4); a <= Math.min(N - 1, x + 4); a++) r[Math.max(Math.abs(a - x), Math.abs(b - y))].push(b * N + a); rings.push(r); nbr.push(r[1]); }
  return {N, T, nbr, rings, d: dd}; }
const within = (tp, t, r) => { let o = []; for (let k = 0; k <= r; k++) o = o.concat(tp.rings[t][k]); return o; };
G.within = within;

/* ---------- Azar reproducible ---------- */
function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
G.rnd = rnd;
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
function shuffle(s, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- Mapa ---------- se crea un rombo y se copia a los otros dos */
function makeMap(s) {
  const N = s.N, tp = G.topo(N), F = N * N, c = (N - 1) / 2, cap = c * N + c;
  for (let tries = 0; tries < 400; tries++) {
    const terr = Array(tp.T).fill('campo'), res = Array(tp.T).fill(''), vil = Array(tp.T).fill(0);
    const put = (arr, t, v) => { for (let k = 0; k < 3; k++) arr[tp.rot(t, k)] = v; };
    // lagos
    const water = new Set(), nLakes = N > 9 ? 3 : 2;
    for (let l = 0; l < nLakes; l++) {
      let cur = l === 0 ? pick(s, tp.rings[cap][2].filter(t => t < F)) : Math.floor(rnd(s) * F);
      const size = 5 + Math.floor(rnd(s) * 5); let g = 0;
      const blob = [cur];
      while (blob.length < size && g++ < 60) { const n = pick(s, tp.nbr[pick(s, blob)]) % F; if (tp.d(n, cap) > 1 && !blob.includes(n)) blob.push(n); }
      blob.forEach(t => { if (tp.d(t, cap) > 1) water.add(t); });
    }
    for (let t = 0; t < F; t++) { const r = rnd(s); put(terr, t, water.has(t) ? 'agua' : r < .47 ? 'campo' : r < .85 ? 'bosque' : 'monte'); }
    // anillo de la capital idéntico para todos: 2 frutas, 2 animales, 2 peces, 1 metal, 1 cultivo
    const ring = tp.rings[cap][1];
    let bestP = null, bw = -1;
    for (const a of shuffle(s, ring)) for (const b of tp.nbr[a]) if (ring.includes(b)) {
      const w = [...new Set([...tp.nbr[a], ...tp.nbr[b]])].filter(x => tp.d(x, cap) === 2 && terr[x] === 'agua').length;
      if (w > bw) { bw = w; bestP = [a, b]; } }
    put(terr, cap, 'campo');
    const rest = shuffle(s, ring.filter(t => !bestP.includes(t)));
    const kit = [['campo', 'fruta'], ['campo', 'fruta'], ['bosque', 'animal'], ['bosque', 'animal'], ['monte', 'metal'], ['campo', 'cultivo']];
    bestP.forEach(t => { put(terr, t, 'agua'); put(res, t, 'pez'); });
    rest.forEach((t, i) => { put(terr, t, kit[i][0]); put(res, t, kit[i][1]); });
    // aldeas: separadas 3 casillas entre sí y de las capitales
    const caps = [0, 1, 2].map(k => tp.rot(cap, k)), sites = caps.slice(), want = N > 9 ? 7 : 5; let got = 0;
    const cand = shuffle(s, [...Array(F).keys()].filter(t => { const i = Math.floor(t / N), j = t % N; return i < N - 1 && j < N - 1; }));
    for (const t of cand) { if (got >= want) break;
      const orb = [0, 1, 2].map(k => tp.rot(t, k));
      if (sites.some(x => orb.some(o => tp.d(o, x) < 3)) || tp.d(orb[0], orb[1]) < 3) continue;
      sites.push(...orb); put(terr, t, 'campo'); put(res, t, ''); put(vil, t, 1); got++; }
    if (got < want - 1) continue;
    // recursos cerca de ciudades
    for (let t = 0; t < F; t++) { if (vil[t] || tp.d(t, cap) <= 1) continue;
      const near = Math.min(...sites.map(x => tp.d(t, x))); if (near > 2) continue;
      const k = near === 1 ? 1 : .45, r = rnd(s), e = terr[t];
      put(res, t, e === 'campo' ? (r < .33 * k ? 'fruta' : r < .66 * k ? 'cultivo' : '') : e === 'bosque' ? (r < .5 * k ? 'animal' : '')
        : e === 'monte' ? (r < .75 * k ? 'metal' : '') : (r < .55 * k ? 'pez' : '')); }
    // mar profundo: agua sin tierra al lado
    const deep = []; for (let t = 0; t < tp.T; t++) if (terr[t] === 'agua' && tp.nbr[t].every(n => terr[n] === 'agua')) deep.push(t);
    deep.forEach(t => { terr[t] = 'mar'; res[t] = ''; });
    // ruinas
    const free = shuffle(s, [...Array(F).keys()].filter(t => [0, 1, 2].every(k => sites.every(x => tp.d(tp.rot(t, k), x) > 1)) && tp.d(t, tp.rot(t, 1)) > 2));
    let ru = 0; for (const t of free) { if (ru >= (N > 9 ? 2 : 1)) break; if (vil[t]) continue; put(vil, t, 2 + (rnd(s) < .5 ? 0 : 1)); put(res, t, ''); ru++; }
    // todos deben poder llegar a pie entre sí
    const seen = new Set([cap]), q = [cap];
    for (let h = 0; h < q.length; h++) for (const n of tp.nbr[q[h]]) if (!seen.has(n) && (terr[n] === 'campo' || terr[n] === 'bosque')) { seen.add(n); q.push(n); }
    if (!sites.every(x => seen.has(x))) continue;
    const wc = terr.filter(x => x === 'agua' || x === 'mar').length / tp.T; if (wc < .1 || wc > .26) continue;
    return {terr, res, vil, caps};
  }
  throw new Error('mapa');
}

/* qué esconde una ruina: 2 estrellas, 3 población, 4 una tecnología, 5 un explorador */
const premio = s => { const r = rnd(s); return s.v > 5 ? 2 + Math.floor(r * 4) : r < .5 ? 2 : 3; };

/* Tablero en diamante: tres comarcas de P×P con el mismo terreno. Dos arriba (una espejo de la otra) y una
   centrada debajo, a la misma distancia. La mitad exterior de la frontera de arriba es mar, para que cada
   jugador tenga el mismo tramo de frontera con los otros dos. */
G.SIZES = {17: 7, 21: 9, 25: 11};
function makeSquare(s) {
  const N = s.N, P = G.SIZES[N], h = (P - 1) / 2, st = P + 1, tp = G.topo(N), id = (x, y) => y * N + x, c0 = [[1 + h, 1 + h], [1 + h + st, 1 + h], [1 + h + st / 2, 1 + h + st]], caps = c0.map(c => id(...c)), mid = 1 + h + st / 2;
  const DI = [(a, b) => [a, b], (a, b) => [-a, b], (a, b) => [a, -b], (a, b) => [-a, -b], (a, b) => [b, a], (a, b) => [-b, a], (a, b) => [b, -a], (a, b) => [-b, -a]], K = (a, b) => (b + h) * P + a + h;
  for (let tries = 0; tries < 3000; tries++) {
    const e = Array(P * P), rs = Array(P * P).fill(''), cells = []; for (let b = -h; b <= h; b++) for (let a = -h; a <= h; a++) cells.push([a, b]);
    const cd = (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])), O = [0, 0], ring = shuffle(s, cells.filter(c => cd(c, O) === 1));
    for (const c of cells) { const r = rnd(s); e[K(...c)] = r < .48 ? 'campo' : r < .85 ? 'bosque' : 'monte'; }
    // lago junto a la capital
    const l1 = ring[0], l2 = ring.find(c => c !== l1 && Math.abs(c[0] - l1[0]) + Math.abs(c[1] - l1[1]) === 1); const lake = [l1, l2]; let g = 0;
    while (lake.length < (P > 9 ? 14 : P > 7 ? 9 : 6) && g++ < 60) { const b = pick(s, lake), n = [b[0] + Math.floor(rnd(s) * 3) - 1, b[1] + Math.floor(rnd(s) * 3) - 1]; if (cd(n, O) >= 2 && cd(n, O) <= h && !lake.some(q => !cd(q, n))) lake.push(n); }
    lake.forEach(c => { e[K(...c)] = 'agua'; }); [l1, l2].forEach((c, i) => { rs[K(...c)] = i && s.v > 5 ? '' : 'pez'; });
    const kit = [['campo', 'fruta'], ['campo', 'fruta'], ['bosque', 'animal'], ['bosque', s.v > 5 ? '' : 'animal'], ['monte', 'metal'], ['campo', 'cultivo']]; ring.filter(c => c !== l1 && c !== l2).forEach((c, i) => { e[K(...c)] = kit[i][0]; rs[K(...c)] = kit[i][1]; }); e[K(0, 0)] = 'campo';
    const F = [DI[0], DI[1], DI[Math.floor(rnd(s) * 8)]], at = (p, c) => { const q = F[p](...c); return id(c0[p][0] + q[0], c0[p][1] + q[1]); };
    // aldeas
    const sites = caps.slice(), mine = [], want = P > 9 ? 9 : P > 7 ? 6 : 4; for (const c of shuffle(s, cells.filter(c => cd(c, O) >= 3))) { if (mine.length >= want) break; const o = [0, 1, 2].map(p => at(p, c)); if (sites.some(x => o.some(q => tp.d(q, x) < 3)) || tp.d(o[0], o[1]) < 3 || tp.d(o[0], o[2]) < 3 || tp.d(o[1], o[2]) < 3) continue; mine.push(c); sites.push(...o); }
    if (mine.length < want) continue;
    const expo = p => mine.reduce((n, c) => { const t = at(p, c); return n + Math.min(...caps.filter((_, q) => q !== p).map(x => tp.d(t, x))) - tp.d(t, caps[p]); }, 0), E = [expo(0), expo(1), expo(2)]; if (Math.max(...E) - Math.min(...E) > (tries < 1500 ? 0 : 2)) continue;
    for (const c of cells) { if (cd(c, O) <= 1) continue; const near = Math.min(cd(c, O), ...mine.map(m => cd(m, c))), k = near === 1 ? 1 : near === 2 ? .45 : 0, r = rnd(s), x = e[K(...c)]; if (!near) { e[K(...c)] = 'campo'; continue; }
      rs[K(...c)] = x === 'campo' ? (r < .33 * k ? 'fruta' : r < .66 * k ? 'cultivo' : '') : x === 'bosque' ? (r < .5 * k ? 'animal' : '') : x === 'monte' ? (r < .75 * k ? 'metal' : '') : (r < .55 * k ? 'pez' : ''); }
    const terr = Array(tp.T).fill('agua'), res = Array(tp.T).fill(''), vil = Array(tp.T).fill(0); for (let p = 0; p < 3; p++) { for (const c of cells) { terr[at(p, c)] = e[K(...c)]; res[at(p, c)] = rs[K(...c)]; } mine.forEach(c => { vil[at(p, c)] = 1; }); }
    // franjas entre comarcas, en espejo
    const mir = t => id(2 * mid - t % N, Math.floor(t / N)), both = (t, x, z) => { terr[t] = terr[mir(t)] = x; if (z !== undefined) res[t] = res[mir(t)] = z; };
    const LA = s.mode === 'conquista' ? 6 : 5, LC = 3; for (let y = P - LA; y <= P; y++) terr[id(mid, y)] = rnd(s) < .6 ? 'campo' : 'bosque'; for (let x = mid - LC; x <= mid; x++) both(id(x, st), rnd(s) < .6 ? 'campo' : 'bosque');
    vil[id(mid, st)] = premio(s); terr[id(mid, st)] = 'campo';
    if (s.v > 5) { const op = shuffle(s, cells.filter(c => cd(c, O) > 1 && e[K(...c)] !== 'agua' && e[K(...c)] !== 'monte' && mine.every(m => cd(m, c) > 1 || (cd(m, c) === 1 && cd(c, O) > 2)) && [0, 1, 2].every(p => !vil[at(p, c)] && tp.d(at(p, c), id(mid, st)) > 2))); if (!op.length) continue; const v = premio(s); [0, 1, 2].forEach(p => { const t = at(p, op[0]); vil[t] = v; terr[t] = 'campo'; res[t] = ''; }); }
    // islotes decorativos en el mar de abajo
    const iy = st + h + 1, ix = Math.max(1, Math.floor((mid - h - 1) / 2)); [[0, 0, 'bosque'], [1, 0, 'monte'], [0, 1, 'campo'], [1, 1, rnd(s) < .5 ? 'bosque' : 'agua']].forEach(q => both(id(ix + q[0], iy + q[1]), q[2]));
    for (let t = 0; t < tp.T; t++) if (terr[t] === 'agua' && t % N <= mid && !res[t] && sites.some(x => tp.d(x, t) === 1) && rnd(s) < .25) { if (s.v < 8) res[t] = res[mir(t)] = 'pez'; else for (const x of [t, mir(t)]) if (terr[x] === 'agua' && !res[x]) res[x] = 'pez'; }
    const walk = a => { const m = {[a]: 0}, q = [a]; for (let i = 0; i < q.length; i++) for (const n of tp.nbr[q[i]]) if (m[n] === undefined && (terr[n] === 'campo' || terr[n] === 'bosque')) { m[n] = m[q[i]] + 1; q.push(n); } return m; };
    const wA = walk(caps[0]), wB = walk(caps[1]); if (!sites.every(x => wA[x] !== undefined)) continue; const D = [wA[caps[1]], wA[caps[2]], wB[caps[2]]]; if (Math.max(...D) - Math.min(...D) > 1) continue;
    const wC = walk(caps[2]), W = [wA, wB, wC].map((w, p) => mine.reduce((n, c) => n + w[at(p, c)], 0)); if (Math.max(...W) - Math.min(...W) > 1) continue;
    const deep = []; for (let t = 0; t < tp.T; t++) if (terr[t] === 'agua' && tp.nbr[t].every(n => terr[n] === 'agua')) deep.push(t); deep.forEach(t => { terr[t] = 'mar'; res[t] = ''; });
    const pos = shuffle(s, [0, 1, 2]), reg = []; for (let t = 0; t < tp.T; t++) { let bd = 1e9, bp = 0; for (let k = 0; k < 3; k++) { const dx = t % N - c0[k][0], dy = Math.floor(t / N) - c0[k][1], d = Math.max(Math.abs(dx), Math.abs(dy)) * 100 + Math.hypot(dx, dy); if (d < bd) { bd = d; bp = k; } } reg.push(pos.indexOf(bp)); }
    // todo el tablero se gira o refleja al azar: ninguna comarca sale siempre en el mismo lado
    const o = Math.floor(rnd(s) * 8), M = N - 1, tr = t => { let x = t % N, y = Math.floor(t / N); if (o & 1) x = M - x; if (o & 2) y = M - y; if (o & 4) [x, y] = [y, x]; return id(x, y); }, mv = a => { const z = []; a.forEach((v, t) => { z[tr(t)] = v; }); return z; };
    return {terr: mv(terr), res: mv(res), vil: mv(vil), caps: [0, 1, 2].map(i => tr(caps[pos[i]])), reg: mv(reg), pos};
  }
  throw new Error('mapa');
}

/* Duelo (2 jugadores): tablero cuadrado con simetría central, así los dos tienen exactamente lo mismo */
G.DUEL_SIZES = {15: 5, 19: 8, 23: 12};
function makeDuel(s) {
  const N = s.N, want = G.DUEL_SIZES[N], tp = G.topo(N), T = tp.T, id = (x, y) => y * N + x, m = t => T - 1 - t, mid = (N - 1) / 2, center = id(mid, mid), cap = id(3, 3), caps = [cap, m(cap)];
  const mitad = []; for (let t = 0; t < T; t++) { const x = t % N, y = Math.floor(t / N); if (x + y < N - 1 || (x + y === N - 1 && x < mid)) mitad.push(t); }
  for (let tries = 0; tries < 2000; tries++) {
    const terr = Array(T).fill('campo'), res = Array(T).fill(''), vil = Array(T).fill(0);
    const put = (arr, t, v) => { arr[t] = arr[m(t)] = v; };
    for (const t of mitad) { const r = rnd(s); put(terr, t, r < .48 ? 'campo' : r < .85 ? 'bosque' : 'monte'); }
    put(terr, center, 'campo');
    for (let l = 0; l < (N > 19 ? 6 : N > 15 ? 4 : 2); l++) { const blob = [pick(s, mitad)], size = 4 + Math.floor(rnd(s) * 6); let g = 0;
      while (blob.length < size && g++ < 60) { const n = pick(s, tp.nbr[pick(s, blob)]); if (!blob.includes(n)) blob.push(n); }
      blob.forEach(t => { if (tp.d(t, caps[0]) > 1 && tp.d(t, caps[1]) > 1) put(terr, t, 'agua'); }); }
    const ring = tp.rings[cap][1]; let best = null, bw = -1;
    for (const a of shuffle(s, ring)) for (const b of tp.nbr[a]) if (ring.includes(b)) { const w = [...new Set([...tp.nbr[a], ...tp.nbr[b]])].filter(x => tp.d(x, cap) === 2 && terr[x] === 'agua').length; if (w > bw) { bw = w; best = [a, b]; } }
    put(terr, cap, 'campo'); put(res, cap, '');
    const kit = [['campo', 'fruta'], ['campo', 'fruta'], ['bosque', 'animal'], ['bosque', s.v > 5 ? '' : 'animal'], ['monte', 'metal'], ['campo', 'cultivo']];
    best.forEach((t, i) => { put(terr, t, 'agua'); put(res, t, i && s.v > 5 ? '' : 'pez'); });
    shuffle(s, ring.filter(t => !best.includes(t))).forEach((t, i) => { put(terr, t, kit[i][0]); put(res, t, kit[i][1]); });
    const sites = caps.slice(); let got = 0;
    for (const t of shuffle(s, mitad)) { if (got >= want) break; const x = t % N, y = Math.floor(t / N), o = m(t);
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || sites.some(q => tp.d(q, t) < 3 || tp.d(q, o) < 3) || tp.d(t, o) < 3 || tp.d(t, caps[0]) >= tp.d(t, caps[1])) continue;
      sites.push(t, o); put(terr, t, 'campo'); put(res, t, ''); put(vil, t, 1); got++; }
    if (got < want) continue;
    for (const t of mitad) { if (vil[t] || tp.d(t, cap) <= 1) continue; const near = Math.min(...sites.map(x => tp.d(t, x))); if (near > 2) continue;
      const k = near === 1 ? 1 : .45, r = rnd(s), e = terr[t];
      put(res, t, e === 'campo' ? (r < .33 * k ? 'fruta' : r < .66 * k ? 'cultivo' : '') : e === 'bosque' ? (r < .5 * k ? 'animal' : '')
        : e === 'monte' ? (r < .75 * k ? 'metal' : '') : (r < .55 * k ? 'pez' : '')); }
    // una ruina en el centro, a disputar, y otra en cada lado
    if (s.v > 7) terr[center] = 'campo'; // un lago podía taparla
    vil[center] = premio(s); res[center] = '';
    for (const t of shuffle(s, mitad)) if (!vil[t] && sites.every(x => tp.d(t, x) > 1) && tp.d(t, center) > 2 && terr[t] !== 'agua') { put(vil, t, premio(s)); put(res, t, ''); break; }
    const seen = new Set([cap]), q = [cap];
    for (let h = 0; h < q.length; h++) for (const n of tp.nbr[q[h]]) if (!seen.has(n) && (terr[n] === 'campo' || terr[n] === 'bosque')) { seen.add(n); q.push(n); }
    if (!sites.every(x => seen.has(x))) continue;
    const wc = terr.filter(x => x === 'agua').length / T; if (wc < .1 || wc > .26) continue;
    const deep = []; for (let t = 0; t < T; t++) if (terr[t] === 'agua' && tp.nbr[t].every(n => terr[n] === 'agua')) deep.push(t);
    deep.forEach(t => { terr[t] = 'mar'; res[t] = ''; });
    // se gira o refleja al azar: nadie empieza siempre en la misma esquina
    const o = Math.floor(rnd(s) * 8), M = N - 1, tr = t => { let x = t % N, y = Math.floor(t / N); if (o & 1) x = M - x; if (o & 2) y = M - y; if (o & 4) [x, y] = [y, x]; return id(x, y); }, mv = a => { const z = []; a.forEach((v, t) => { z[tr(t)] = v; }); return z; };
    const reg = []; for (let t = 0; t < T; t++) { const d = k => tp.d(t, caps[k]) * 100 + Math.hypot(t % N - caps[k] % N, Math.floor(t / N) - Math.floor(caps[k] / N)); reg.push(d(0) <= d(1) ? 0 : 1); }
    return {terr: mv(terr), res: mv(res), vil: mv(vil), caps: caps.map(tr), reg: mv(reg)};
  }
  throw new Error('mapa');
}

/* ---------- Tipos de mundo ---------- Pangea es el tablero de siempre; los demás salen de aquí.
   eq: pensado para que todas las tribus tengan las mismas opciones */
G.TIPOS = {
  pangea:       {n: 'Pangea', eq: 1, d: 'Una sola tierra con lagos y mar alrededor. El mapa de siempre.'},
  continentes:  {n: 'Continentes', eq: 1, mar: 1, d: 'Cada uno empieza en su continente, con el mar en medio. Los puertos cuestan 5 ★ en vez de 7.'},
  archipielago: {n: 'Archipiélago', mar: 1, d: 'Muchas islas pequeñas y puertos a 5 ★. Las tribus de mar salen ganando.'},
  agua:         {n: 'Mundo de agua', mar: 1, d: 'Casi todo es mar y los puertos cuestan 5 ★. Marea y Abisal mandan; Brasa y Selvana lo tienen muy difícil.'},
  tierra:       {n: 'Mundo de tierra', d: 'Ni una gota de agua. Marea y Abisal se quedan sin lo suyo.'}};
const KIT = [['campo', 'fruta'], ['campo', 'fruta'], ['bosque', 'animal'], ['bosque', ''], ['monte', 'metal'], ['campo', 'cultivo']];
const tierra = s => { const r = rnd(s); return r < .48 ? 'campo' : r < .85 ? 'bosque' : 'monte'; };
/* recurso de una casilla según lo cerca que esté de una ciudad o aldea */
const recurso = (s, e, near) => { const k = near === 1 ? 1 : near === 2 ? .45 : 0, r = rnd(s), pz = s.tipo === 'agua' ? .4 : .5; return e === 'campo' ? (r < .33 * k ? 'fruta' : r < .66 * k ? 'cultivo' : '') : e === 'bosque' ? (r < .5 * k ? 'animal' : '') : e === 'monte' ? (r < .75 * k ? 'metal' : '') : r < pz * k ? 'pez' : ''; };
/* hay tierra en una casilla: dA distancia a la capital, dV a la aldea más cercana, costa: borde del continente */
const seco = (s, dA, dV, costa) => { const r = rnd(s); switch (s.tipo) { case 'tierra': return true; case 'continentes': return !dV || (costa ? r < .3 : true); case 'archipielago': return !dV || dA < 2 || r < (dV === 1 ? .5 : dA === 2 ? .35 : .1); default: return !dV || r < (dV === 1 ? .16 : dA === 2 ? .1 : .02); } };
/* los ocho alrededores de la capital, iguales para todos. ag: casillas de agua */
function corona(s, ring, l1, l2, pon) { const T = s.tipo; pon(l1, T === 'tierra' ? 'campo' : 'agua', T === 'tierra' ? '' : 'pez'); pon(l2, T === 'tierra' ? 'bosque' : 'agua', ''); const q = ring.filter(c => c !== l1 && c !== l2); q.forEach((c, i) => { const z = T === 'agua' && (i === 1 || i === 3) ? ['agua', i === 1 ? 'pez' : ''] : KIT[i]; pon(c, z[0], z[1]); }); }
const caminata = (tp, terr, a, mar) => { const m = {[a]: 0}, q = [a]; for (let i = 0; i < q.length; i++) for (const n of tp.nbr[q[i]]) if (m[n] === undefined && (terr[n] === 'campo' || terr[n] === 'bosque' || (mar && terr[n] !== 'monte'))) { m[n] = m[q[i]] + 1; q.push(n); } return m; };
const hondo = (tp, terr, res) => { const deep = []; for (let t = 0; t < tp.T; t++) if (terr[t] === 'agua' && tp.nbr[t].every(n => terr[n] === 'agua')) deep.push(t); deep.forEach(t => { terr[t] = 'mar'; res[t] = ''; }); };
/* gira o refleja todo el tablero al azar */
const vuelta = (s, N) => { const o = Math.floor(rnd(s) * 8), M = N - 1, tr = t => { let x = t % N, y = Math.floor(t / N); if (o & 1) x = M - x; if (o & 2) y = M - y; if (o & 4) [x, y] = [y, x]; return y * N + x; }; return {tr, mv: a => { const z = []; a.forEach((v, t) => { z[tr(t)] = v; }); return z; }}; };
/* tres jugadores: la misma comarca de P×P repetida, con mar (o tierra) entre ellas */
function mundo3(s) {
  const N = s.N, P = G.SIZES[N], h = (P - 1) / 2, st = P + 1, tp = G.topo(N), id = (x, y) => y * N + x, mid = 1 + h + st / 2, c0 = [[1 + h, 1 + h], [1 + h + st, 1 + h], [mid, 1 + h + st]], caps = c0.map(c => id(...c)), W = s.tipo, O = [0, 0];
  const DI = [(a, b) => [a, b], (a, b) => [-a, b], (a, b) => [a, -b], (a, b) => [-a, -b], (a, b) => [b, a], (a, b) => [-b, a], (a, b) => [b, -a], (a, b) => [-b, -a]], K = (a, b) => (b + h) * P + a + h, cd = (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])), mir = t => id(2 * mid - t % N, Math.floor(t / N));
  const cells = []; for (let b = -h; b <= h; b++) for (let a = -h; a <= h; a++) cells.push([a, b]);
  for (let tries = 0; tries < 4000; tries++) {
    const F = [DI[0], DI[1], DI[Math.floor(rnd(s) * 8)]], at = (p, c) => { const q = F[p](...c); return id(c0[p][0] + q[0], c0[p][1] + q[1]); };
    const sites = caps.slice(), mine = [], want = P > 9 ? 9 : P > 7 ? 6 : 4;
    for (const c of shuffle(s, cells.filter(c => cd(c, O) >= 3))) { if (mine.length >= want) break; const o = [0, 1, 2].map(p => at(p, c)); if (sites.some(x => o.some(q => tp.d(q, x) < 3)) || tp.d(o[0], o[1]) < 3 || tp.d(o[0], o[2]) < 3 || tp.d(o[1], o[2]) < 3) continue; mine.push(c); sites.push(...o); }
    if (mine.length < want) continue;
    const expo = p => mine.reduce((n, c) => { const t = at(p, c); return n + Math.min(...caps.filter((_, q) => q !== p).map(x => tp.d(t, x))) - tp.d(t, caps[p]); }, 0), E = [expo(0), expo(1), expo(2)]; if (G.TIPOS[W].eq && Math.max(...E) - Math.min(...E) > (tries < 2000 ? 0 : 2)) continue;
    const e = Array(P * P), rs = Array(P * P).fill(''), dv = c => Math.min(...mine.map(m => cd(m, c)));
    for (const c of cells) { const q = tierra(s); e[K(...c)] = seco(s, cd(c, O), dv(c), cd(c, O) === h) ? dv(c) ? q : 'campo' : 'agua'; }
    // la capital tiene salida al mar por una ría recta
    const ring = shuffle(s, cells.filter(c => cd(c, O) === 1)), l1 = ring.find(c => !c[0] || !c[1]), l2 = ring.find(c => c !== l1 && Math.abs(c[0] - l1[0]) + Math.abs(c[1] - l1[1]) === 1);
    let corta = false; if (W !== 'tierra') for (let k = 2; k <= h; k++) { const c = [l1[0] * k, l1[1] * k]; if (!dv(c)) { corta = true; break; } e[K(...c)] = 'agua'; } if (corta) continue;
    for (const c of cells) if (cd(c, O) > 1 && dv(c)) rs[K(...c)] = recurso(s, e[K(...c)], Math.min(cd(c, O), dv(c)));
    corona(s, ring, l1, l2, (c, x, z) => { e[K(...c)] = x; rs[K(...c)] = z; }); e[K(0, 0)] = 'campo';
    const terr = Array(tp.T).fill(W === 'tierra' ? 'campo' : 'agua'), res = Array(tp.T).fill(''), vil = Array(tp.T).fill(0);
    if (W === 'tierra') for (let t = 0; t < tp.T; t++) if (t % N <= mid) terr[t] = terr[mir(t)] = tierra(s);
    for (let p = 0; p < 3; p++) { for (const c of cells) { terr[at(p, c)] = e[K(...c)]; res[at(p, c)] = rs[K(...c)]; } mine.forEach(c => { vil[at(p, c)] = 1; }); }
    const both = (t, x, z, v) => { for (const q of [t, mir(t)]) { terr[q] = x; res[q] = z || ''; if (v) vil[q] = v; } };
    // en el centro, a la misma distancia de todos, una isla con una ruina
    const ce = id(mid, st); terr[ce] = 'campo'; res[ce] = ''; vil[ce] = premio(s); if (W !== 'tierra') { terr[id(mid, st - 1)] = rnd(s) < .5 ? 'campo' : 'bosque'; if (rnd(s) < .6) both(id(mid - 1, st), rnd(s) < .5 ? 'campo' : 'bosque'); } else for (let x = mid - 1; x <= mid; x++) both(id(x, st), 'campo');
    // aldeas en las dos esquinas de abajo, para los mundos que no buscan igualdad
    const lado = []; for (let t = 0; t < tp.T; t++) if (t % N < mid - h - 1 && Math.floor(t / N) > st) lado.push(t);
    if (W !== 'continentes') { let n = P > 7 ? 2 : 1; for (const t of shuffle(s, lado)) { if (!n) break; const x = t % N, y = Math.floor(t / N); if (x < 1 || y > N - 2 || sites.some(q => tp.d(q, t) < 3)) continue; both(t, 'campo', '', 1); sites.push(t, mir(t)); n--; if (W !== 'tierra') for (const q of tp.nbr[t]) if (rnd(s) < (W === 'agua' ? .15 : .4)) both(q, tierra(s)); } }
    else { const iy = st + h + 1, ix = Math.max(1, Math.floor((mid - h - 1) / 2)); [[0, 0, 'bosque'], [1, 0, 'monte'], [0, 1, 'campo']].forEach(q => both(id(ix + q[0], iy + q[1]), q[2])); }
    // una ruina para cada uno en su comarca
    const op = shuffle(s, cells.filter(c => cd(c, O) > 1 && e[K(...c)] !== 'monte' && (W !== 'continentes' || e[K(...c)] !== 'agua') && dv(c) > 0 && (dv(c) > 1 || cd(c, O) > 2) && [0, 1, 2].every(p => tp.d(at(p, c), ce) > 2))); if (!op.length) continue; { const v = premio(s); [0, 1, 2].forEach(p => { const t = at(p, op[0]); vil[t] = v; terr[t] = 'campo'; res[t] = ''; }); }
    for (let t = 0; t < tp.T; t++) if (t % N <= mid && !res[t] && !vil[t] && !cells.some(c => at(0, c) === t || at(2, c) === t) && sites.some(x => tp.d(x, t) === 1)) { const z = recurso(s, terr[t], 1); for (const q of [t, mir(t)]) if (terr[q] === terr[t] && !vil[q]) res[q] = z; }
    // a pie se llega a todas las aldeas de tu continente
    if (W === 'continentes') { const w = [0, 1, 2].map(p => caminata(tp, terr, caps[p])); if (![0, 1, 2].every(p => mine.every(c => w[p][at(p, c)] !== undefined)) || caps.some((c, p) => caps.some((d, q) => p !== q && w[p][d] !== undefined))) continue; }
    if (W === 'tierra') { const w = caminata(tp, terr, caps[0]); if (!sites.every(x => w[x] !== undefined)) continue; }
    hondo(tp, terr, res);
    const pos = shuffle(s, [0, 1, 2]), reg = []; for (let t = 0; t < tp.T; t++) { let bd = 1e9, bp = 0; for (let k = 0; k < 3; k++) { const dx = t % N - c0[k][0], dy = Math.floor(t / N) - c0[k][1], d = Math.max(Math.abs(dx), Math.abs(dy)) * 100 + Math.hypot(dx, dy); if (d < bd) { bd = d; bp = k; } } reg.push(pos.indexOf(bp)); }
    const {tr, mv} = vuelta(s, N); return {terr: mv(terr), res: mv(res), vil: mv(vil), caps: [0, 1, 2].map(i => tr(caps[pos[i]])), reg: mv(reg), pos};
  }
  throw new Error('mapa'); }
/* uno contra uno: simetría central */
function mundo2(s) {
  const N = s.N, W = s.tipo, want = G.DUEL_SIZES[N] - (W === 'continentes' ? 1 : 0), tp = G.topo(N), T = tp.T, id = (x, y) => y * N + x, m = t => T - 1 - t, mid = (N - 1) / 2, ce = id(mid, mid), cap = id(3, 3), caps = [cap, m(cap)], X = t => t % N, Y = t => Math.floor(t / N), dg = t => N - 1 - X(t) - Y(t);
  const mitad = []; for (let t = 0; t < T; t++) if (dg(t) > 0 || (!dg(t) && X(t) < mid)) mitad.push(t);
  for (let tries = 0; tries < 4000; tries++) {
    const terr = Array(T).fill('campo'), res = Array(T).fill(''), vil = Array(T).fill(0), put = (a, t, v) => { a[t] = a[m(t)] = v; }, sites = caps.slice(), mine = [];
    for (const t of shuffle(s, mitad)) { if (mine.length >= want) break; const x = X(t), y = Y(t), o = m(t); if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || sites.some(q => tp.d(q, t) < 3 || tp.d(q, o) < 3) || tp.d(t, o) < 3 || tp.d(t, caps[0]) >= tp.d(t, caps[1]) || (W === 'continentes' && dg(t) < 3)) continue; sites.push(t, o); mine.push(t); }
    if (mine.length < want) continue; const dv = t => Math.min(...mine.map(x => tp.d(x, t)));
    for (const t of mitad) { const q = tierra(s), borde = !X(t) || !Y(t), z = seco(s, tp.d(t, cap), dv(t), dg(t) === 3 || borde); put(terr, t, W === 'continentes' && (dg(t) < 3 || (borde && dv(t))) ? 'agua' : z ? dv(t) ? q : 'campo' : 'agua'); }
    const ring = shuffle(s, tp.rings[cap][1]), l1 = ring.find(t => (X(t) === 2 && Y(t) === 3) || (X(t) === 3 && Y(t) === 2)), l2 = ring.find(t => t !== l1 && Math.abs(X(t) - X(l1)) + Math.abs(Y(t) - Y(l1)) === 1);
    let corta = false; if (W !== 'tierra') for (let k = 2; k <= 3; k++) { const t = id(3 + (X(l1) - 3) * k, 3 + (Y(l1) - 3) * k); if (!dv(t)) { corta = true; break; } put(terr, t, 'agua'); } if (corta) continue;
    for (const t of mitad) if (tp.d(t, cap) > 1 && dv(t)) put(res, t, recurso(s, terr[t], Math.min(tp.d(t, cap), dv(t))));
    corona(s, ring, l1, l2, (t, x, z) => { put(terr, t, x); put(res, t, z); }); put(terr, cap, 'campo'); put(res, cap, ''); mine.forEach(t => { put(terr, t, 'campo'); put(res, t, ''); put(vil, t, 1); });
    terr[ce] = 'campo'; res[ce] = ''; vil[ce] = premio(s); if (W !== 'tierra') { const q = pick(s, tp.nbr[ce].filter(t => !sites.some(x => tp.d(x, t) < 2))); if (q !== undefined) { put(terr, q, 'bosque'); put(res, q, ''); } }
    { const t = shuffle(s, mitad).find(t => !vil[t] && terr[t] !== 'monte' && tp.d(t, ce) > 2 && sites.every(x => tp.d(t, x) > 1) && (W !== 'continentes' || terr[t] !== 'agua')); if (t !== undefined) { put(vil, t, premio(s)); put(terr, t, 'campo'); put(res, t, ''); } }
    if (W === 'continentes') { const w = caminata(tp, terr, cap); if (!mine.every(t => w[t] !== undefined) || w[caps[1]] !== undefined) continue; }
    if (W === 'tierra') { const w = caminata(tp, terr, cap); if (!sites.every(t => w[t] !== undefined)) continue; }
    hondo(tp, terr, res);
    const reg = []; for (let t = 0; t < T; t++) { const d = k => tp.d(t, caps[k]) * 100 + Math.hypot(X(t) - X(caps[k]), Y(t) - Y(caps[k])); reg.push(d(0) <= d(1) ? 0 : 1); }
    const {tr, mv} = vuelta(s, N); return {terr: mv(terr), res: mv(res), vil: mv(vil), caps: caps.map(tr), reg: mv(reg)};
  }
  throw new Error('mapa'); }

/* dos contra dos: cuatro esquinas idénticas, reflejo unas de otras. Los aliados quedan en el mismo lado */
G.EQ_SIZES = {19: [4, 5], 23: [6, 6], 27: [9, 7]}; // aldeas por jugador y sitio de la capital
function mundo4(s) {
  const N = s.N, W = s.tipo, [want, C] = G.EQ_SIZES[N], tp = G.topo(N), T = tp.T, M = N - 1, mid = M / 2, id = (x, y) => y * N + x, X = t => t % N, Y = t => Math.floor(t / N), im = t => [t, id(M - X(t), Y(t)), id(X(t), M - Y(t)), id(M - X(t), M - Y(t))], cap = id(C, C), caps = im(cap), ce = id(mid, mid);
  const Q = []; for (let y = 0; y <= mid; y++) for (let x = 0; x <= mid; x++) Q.push(id(x, y)); const mar = W !== 'tierra';
  for (let tries = 0; tries < 4000; tries++) {
    const terr = Array(T).fill('campo'), res = Array(T).fill(''), vil = Array(T).fill(0), put = (a, t, v) => { for (const q of im(t)) a[q] = v; }, sites = caps.slice(), mine = [], dc = t => tp.d(t, cap);
    for (const t of shuffle(s, Q)) { if (mine.length >= want) break; const o = im(t); if (X(t) < 1 || Y(t) < 1 || X(t) > mid - 2 || Y(t) > mid - 2 || sites.some(q => tp.d(q, t) < 3) || (W === 'continentes' && X(t) > mid - 3)) continue; sites.push(...o); mine.push(t); }
    if (mine.length < want) continue; const dv = t => Math.min(...mine.map(x => tp.d(x, t))), foso = t => W === 'continentes' && mid - X(t) <= (N > 19 ? 2 : 1);
    for (const t of Q) { const q = tierra(s), borde = !X(t) || !Y(t), z = W === 'pangea' ? !borde || rnd(s) < .15 : seco(s, dc(t), dv(t), borde || (mid - X(t) <= 3)); put(terr, t, !dv(t) ? 'campo' : foso(t) || !z || (W === 'continentes' && borde) ? 'agua' : q); }
    if (W === 'pangea') for (let l = 0; l < (N > 23 ? 4 : N > 19 ? 3 : 2); l++) { const b = [pick(s, Q)], size = 3 + Math.floor(rnd(s) * 5); let g = 0; while (b.length < size && g++ < 60) { const n = pick(s, tp.nbr[pick(s, b)]); if (Q.includes(n) && !b.includes(n)) b.push(n); } b.forEach(t => { if (dc(t) > 1 && dv(t)) put(terr, t, 'agua'); }); }
    const ring = shuffle(s, tp.rings[cap][1]), rec = t => X(t) === C || Y(t) === C, hacia = t => X(t) < C || Y(t) < C, l1 = ring.find(t => rec(t) && (W === 'pangea' || hacia(t))), l2 = ring.find(t => t !== l1 && Math.abs(X(t) - X(l1)) + Math.abs(Y(t) - Y(l1)) === 1);
    let corta = false; if (mar && W !== 'pangea') for (let k = 2; k <= C; k++) { const t = id(C + (X(l1) - C) * k, C + (Y(l1) - C) * k); if (!dv(t)) { corta = true; break; } put(terr, t, 'agua'); } else if (mar) for (const t of [id(C + (X(l1) - C) * 2, C + (Y(l1) - C) * 2)]) if (dv(t)) put(terr, t, 'agua'); if (corta) continue;
    for (const t of Q) if (dc(t) > 1 && dv(t)) put(res, t, recurso(s, terr[t], Math.min(dc(t), dv(t))));
    corona(s, ring, l1, l2, (t, x, z) => { put(terr, t, x); put(res, t, z); }); put(terr, cap, 'campo'); put(res, cap, ''); mine.forEach(t => { put(terr, t, 'campo'); put(res, t, ''); put(vil, t, 1); });
    terr[ce] = 'campo'; res[ce] = ''; vil[ce] = premio(s); if (mar && W !== 'pangea') { put(terr, id(mid, mid - 1), 'bosque'); put(res, id(mid, mid - 1), ''); }
    { const t = shuffle(s, Q).find(t => !vil[t] && terr[t] !== 'monte' && X(t) < mid && Y(t) < mid && tp.d(t, ce) > 2 && !foso(t) && sites.every(x => tp.d(t, x) > 1) && (['agua', 'archipielago'].includes(W) || terr[t] !== 'agua')); if (t === undefined && tries < 3000) continue; if (t !== undefined) { put(vil, t, premio(s)); put(terr, t, 'campo'); put(res, t, ''); } }
    if (W === 'pangea' || W === 'tierra') { const w = caminata(tp, terr, cap); if (!sites.every(t => w[t] !== undefined) || w[caps[1]] > 2 * mid) continue; }
    if (W === 'continentes') { const w = caminata(tp, terr, cap); if (!mine.every(t => w[t] !== undefined) || w[caps[2]] === undefined || w[caps[1]] !== undefined) continue; }
    hondo(tp, terr, res);
    const lado = Math.floor(rnd(s) * 2), alto = Math.floor(rnd(s) * 2), sitio = [lado, 1 - lado, lado, 1 - lado].map((x, i) => caps[x + 2 * (i === 0 || i === 1 ? alto : 1 - alto)]);
    const reg = []; for (let t = 0; t < T; t++) { const o = caps[(X(t) > mid ? 1 : 0) + (Y(t) > mid ? 2 : 0)]; reg.push(sitio.indexOf(o)); }
    const {tr, mv} = vuelta(s, N); return {terr: mv(terr), res: mv(res), vil: mv(vil), caps: sitio.map(tr), reg: mv(reg)};
  }
  throw new Error('mapa'); }

/* ---------- Estado inicial ---------- cfg:{seed,N,mode:'conquista'|'gloria',limit,duo,libre,players:[{name,tribe,bot}]}. Cuatro jugadores van por parejas, salvo con libre, que es todos contra todos */
G.create = function (cfg) {
  const np = cfg.players.length, N = cfg.N || (np === 2 ? 15 : np === 4 ? 19 : 17), tp = G.topo(N);
  const v0 = cfg.v || G.VERSION; pon(v0); const s = {v: v0, ...(v0 > 3 ? {met: cfg.players.map(() => [])} : {}), N, rng: cfg.seed | 0, seed: cfg.seed | 0, mode: cfg.mode || 'conquista', limit: cfg.limit || 30, duo: cfg.duo !== false,
    turn: 0, cur: 0, over: null, nid: 1, cities: [], units: [], players: [], hits: [0, 0, 0], log: []};
  if (np === 4) { if (cfg.libre) s.libre = 1; else s.eq = [0, 1, 0, 1]; s.hits = [0, 0, 0, 0]; }
  for (let i = 0; i < 5; i++) rnd(s);
  if (v0 > 8 && G.isSq(N)) s.tipo = own(G.TIPOS, cfg.tipo) ? cfg.tipo : 'pangea';
  const m = np === 4 ? mundo4(s) : s.tipo && s.tipo !== 'pangea' ? (np === 2 ? mundo2(s) : mundo3(s)) : np === 2 ? makeDuel(s) : G.isSq(N) ? makeSquare(s) : makeMap(s); if (m.reg) s.reg = m.reg; if (m.pos) s.pos = m.pos; s.terr = m.terr; s.res = m.res; s.vil = m.vil;
  s.imp = Array(tp.T).fill(''); s.lvl = Array(tp.T).fill(0); s.road = Array(tp.T).fill(0); s.own = Array(tp.T).fill(-1); s.cub = Array(tp.T).fill(''); // hielo, cieno o marisma
  const used = {};
  cfg.players.forEach((p, i) => { let tr = p.tribe; if (!own(TRIBES, tr) || used[tr]) if (!cfg.dup) tr = G.TRIBE_KEYS.find(k => !used[k]); used[tr] = 1;
    s.players.push({name: p.name, tribe: tr, bot: !!p.bot, ...(p.bot && p.niv && p.niv !== 'normal' ? {niv: p.niv} : {}), stars: (v0 > 10 ? ST11 : v0 > 5 ? TRIBES[tr].st : ST5[tr]) + (v0 === 10 ? (G.AJUSTE[np + (s.tipo === 'pangea' || s.tipo === 'tierra' ? 'p' : 'c')] || {})[tr] || 0 : 0) + (np === 2 ? G.DUEL_BONUS[i] * (v0 > 5 ? 2 : 1) + (v0 > 9 ? 0 : (v0 > 5 ? G.DUEL_ST : G.DUEL_ST5)[tr] || 0) : np === 4 ? (s.eq ? G.EQ_BONUS : G.LIBRE_BONUS)[i] : G.SEAT_BONUS[i]) + (s.pos && s.mode === 'gloria' && s.pos[i] < 2 ? 1 : 0), tech: [TRIBES[tr].tech], ex: Array(tp.T).fill(0), alive: true, kills: 0, lost: 0, sac: 0}); });
  if (v0 > 9) s.players.forEach(p => { p.stars = Math.max(0, p.stars); });
  s.players.forEach((p, i) => { const c = addCity(s, m.caps[i], i, true); spawn(s, i, TRIBES[p.tribe].ini || G.rep(s, i, 'guerrero'), c.t, c.id, true); if (p.tribe === 'selvana') s.vil.forEach((v, t) => { if (v > 1) p.ex[t] = 1; }); });
  // en los mapas de mar, quien necesita puerto para embarcar empieza con uno al lado de la capital. En duelo y por parejas, Víspera no: ganaba casi 7 de cada 10
  if (v0 > 9 && s.tipo && G.TIPOS[s.tipo].mar) s.players.forEach((p, i) => { if (['abisal', 'escarcha', 'marea'].includes(p.tribe) || (np !== 3 && p.tribe === 'vispera')) return; const c = s.cities[i], ag = t => s.terr[t] === 'agua' || s.terr[t] === 'mar', t = tp.nbr[c.t].filter(t => s.terr[t] === 'agua' && !s.vil[t]).sort((a, b) => tp.nbr[b].filter(ag).length - tp.nbr[a].filter(ag).length || a - b)[0]; if (t === undefined) return; s.imp[t] = 'puerto'; s.lvl[t] = 1; s.res[t] = ''; c.pop = 1; });
  if (s.eq) s.players.forEach((p, i) => p.ex.forEach((x, t) => { if (x) for (const q of equipo(s, i)) s.players[q].ex[t] = 1; }));
  return s;
};
G.clone = s => JSON.parse(JSON.stringify(s));
G.rep = (s, p, u) => TRIBES[s.players[p].tribe].rep[u] || u;
const NAMES = ['Aldor', 'Brisa', 'Cumbre', 'Duna', 'Estero', 'Fragua', 'Gruta', 'Hondón', 'Islote', 'Jaral', 'Lumbre', 'Mirador', 'Nido', 'Orilla', 'Peñasco', 'Quiebro', 'Risco', 'Sauce', 'Tejar', 'Umbría', 'Vado', 'Yermo', 'Zarza', 'Atalaya', 'Bruma', 'Cobre', 'Dehesa', 'Encina', 'Fuente', 'Galerna', 'Helecho', 'Invernal'];
function addCity(s, t, p, cap) {
  const c = {id: s.cities.length, t, o: p, l: 1, pop: 0, cap: cap ? p : -1, wall: 0, ws: 0, park: 0, big: 0, pend: [], con: 0, riot: 0, n: NAMES[(s.cities.length * 7 + (s.seed & 31)) % NAMES.length]};
  s.cities.push(c); s.vil[t] = 0; s.res[t] = ''; claim(s, c, 1); see(s, p, t, 2); return c;
}
function claim(s, c, r) { for (const t of within(G.topo(s.N), c.t, r)) if (s.own[t] < 0) s.own[t] = c.id; }
/* por equipos: los aliados comparten lo que ven, no se atacan y ganan juntos */
const equipo = G.equipo = (s, p) => s.eq ? s.players.map((x, i) => i).filter(i => s.eq[i] === s.eq[p]) : [p];
const amigo = G.amigo = (s, a, b) => a === b || (!!s.eq && a >= 0 && b >= 0 && s.eq[a] === s.eq[b]);
function see(s, p, t, r) { for (const q of equipo(s, p)) { const ex = s.players[q].ex; for (const x of within(G.topo(s.N), t, r)) ex[x] = 1; } }
function spawn(s, p, k, t, home, ready) {
  const u = {id: s.nid++, o: p, k, t, hp: U[k].hp, mx: U[k].hp, mv: ready ? 0 : 1, at: ready ? 0 : 1, kl: 0, vet: 0, home}; s.units.push(u);
  see(s, p, t, s.terr[t] === 'monte' ? 2 : 1); return u;
}

/* ---------- Consultas ---------- */
const unitAt = G.unitAt = (s, t) => s.units.find(u => u.t === t);
const unit = G.unit = (s, id) => s.units.find(u => u.id === id);
const cityAt = G.cityAt = (s, t) => s.cities.find(c => c.t === t);
const has = G.has = (s, p, k) => s.players[p].tech.includes(k);
const ownerOf = G.ownerOf = (s, t) => s.own[t] < 0 ? -1 : s.cities[s.own[t]].o;
const agua0 = (s, t) => s.terr[t] === 'agua' || s.terr[t] === 'mar';
const isWater = G.isWater = (s, t) => agua0(s, t) && s.cub[t] !== 'hielo';
/* terreno que pisa una tropa: el agua helada se anda como un campo */
const suelo = G.suelo = (s, t) => s.cub[t] === 'hielo' && agua0(s, t) ? 'campo' : s.terr[t];
const es = (s, p, k) => p >= 0 && s.players[p].tribe === k;
const moja = G.moja = (s, t, p) => isWater(s, t) || (s.cub[t] === 'marisma' && es(s, p, 'abisal'));
const nada = G.nada = (s, u) => U[u.k].swim || (es(s, u.o, 'abisal') && !U[u.k].boat && !U[u.k].fly);
G.movOf = (s, u) => { const d = U[u.k]; return d.m + (es(s, u.o, 'escarcha') && s.cub[u.t] === 'hielo' ? d.glide || 1 : 0) + (es(s, u.o, 'abisal') && !d.boat && moja(s, u.t, u.o) ? s.v > 10 ? NX.nado : 1 : 0); };
G.atkOf = (u, s) => s && s.v > 7 && U[u.k].boat ? U[u.k].a : U[u.k].a + .4 * (u.gr || 0) + (s && s.v < 6 ? EC5 : NX).calor * (u.ht || 0);
G.hielos = s => s.cub.reduce((n, x) => n + (x === 'hielo'), 0);
const tiene = (s, p, k) => { for (let t = 0; t < s.imp.length; t++) if (s.imp[t] === k && ownerOf(s, t) === p) return true; return false; };
const cuantos = (s, p, k) => { let n = 0; for (let t = 0; t < s.imp.length; t++) if (s.imp[t] === k && ownerOf(s, t) === p) n++; return n; };
G.cuantos = cuantos;
G.isPas = (s, p, k) => s.players[p].tribe === k;
G.citiesOf = (s, p) => s.cities.filter(c => c.o === p);
G.capacity = c => c.l + 1;
G.support = (s, c) => s.units.filter(u => u.home === c.id && u.o === c.o).length;
G.seen = function (s, u, p) { if (amigo(s, u.o, p)) return true; if (!s.players[p].ex[u.t]) return false; if (!U[u.k].hide && !u.bur) return true;
  const tp = G.topo(s.N); return s.units.some(x => amigo(s, x.o, p) && tp.d(x.t, u.t) <= 1); };
/* como en Polytopia con una ciudad (5, 6 y 7 ★). Con más ciudades sube un 25% más deprisa, porque aquí todas las tribus tienen ingresos propios */
G.techCost = function (s, p, k) { const n = TECH[k].t * Math.max(1, G.citiesOf(s, p).length); let c = Math.floor(n * (s.v > 5 ? NX.tec : 1)) + 4;
  if (has(s, p, 'filosofia')) c = Math.ceil(c * 2 / 3); if (G.isPas(s, p, 'abaco')) c -= 1; return Math.max(1, c); };
G.canTech = (s, p, k) => !has(s, p, k) && (!TECH[k].p || has(s, p, TECH[k].p));
G.cityParts = function (s, c) {
  const e = unitAt(s, c.t); if ((e && !amigo(s, e.o, c.o)) || c.riot) return {};
  const p = c.o, tr = s.players[p].tribe, o = {ciudad: c.l + c.ws + c.park + (c.cap === p ? 1 : 0)}, add = (k, n) => { if (n) o[k] = (o[k] || 0) + n; };
  for (const t of within(G.topo(s.N), c.t, 2)) if (s.own[t] === c.id && s.imp[t]) { const k = s.imp[t]; if (k === 'mercado') add('mercado', marketLvl(s, t)); else if (B[k].tem && tr === 'cefira') add('templos', 1 + Math.floor(s.lvl[t] / 2) + (G.retiro(s, t) ? 1 : 0)); else if (k === 'puerto' && tr === 'marea' && s.v < 6 && (o.puertos || 0) < 1) add('puertos', 1);
    else if (k === 'perlera') add('perlas', perlas(s, p, t)); else if (k === 'claro') add('claros', animales(s, t)); else if (k === 'caldero' && s.v > 9) add('calderos', G.caldo(s.lvl[t])); }
  if (tr === 'duna') add('caravana', G.caravana(s, c));
  if (tr === 'calaca' && s.v < 6 && e && e.o === p) add('verbena', 1);
  if (tr === 'aurea' && c.con && s.v < 6) add('tributo', tiene(s, p, 'foro') ? 2 : 1);
  if (s.v > 7 && c.pop < 0) add('hueco', -Math.min(-c.pop, Object.values(o).reduce((a, x) => a + x, 0))); // con población negativa la ciudad da 1 ★ menos por cada punto, sin bajar de 0
  return o; };
function perlas(s, p, t) { return Math.min(ec(s).perlaT, Math.floor((adjCount(s, p, t, 'arrecife') + ec(s).perla0) / 2)); }
function animales(s, t) { return Math.min(ec(s).animal, G.topo(s.N).nbr[t].filter(x => s.res[x] === 'animal').length); }
G.perlas = perlas; G.animales = animales; G.caldo = n => Math.min(2, Math.floor(n / 2)); // ★ por turno de un caldero según las charcas que lo rodean
G.cityIncome = (s, c) => Object.values(G.cityParts(s, c)).reduce((a, x) => a + x, 0);
/* ingresos que no dependen de una ciudad concreta */
/* Panal: tamaño de cada racimo de celdas que se tocan */
G.racimos = (s, p) => { const v = {}, tp = G.topo(s.N), o = []; for (let t = 0; t < s.imp.length; t++) if (s.imp[t] === 'celda' && !v[t] && ownerOf(s, t) === p) { const q = [t]; v[t] = 1; for (let i = 0; i < q.length; i++) for (const x of tp.nbr[q[i]]) if (!v[x] && s.imp[x] === 'celda' && ownerOf(s, x) === p) { v[x] = 1; q.push(x); } o.push(q); } return o; };
G.miel = (s, p) => { if (s.v > 10) return G.flores(s, p).reduce((a, x) => a + x[1], 0); const top = tiene(s, p, 'jalea') ? ec(s).racimoR : ec(s).racimo; return G.racimos(s, p).reduce((a, q) => a + Math.min(top, Math.floor(q.length / ec(s).celda)), 0); };
/* Prisma: pares de prismas unidos por la luz [a, b]; el tablero cuadrado tiene filas y columnas */
G.rayos = (s, p) => { const N = s.N, ok = t => s.imp[t] === 'prisma' && ownerOf(s, t) === p, f = tiene(s, p, 'faro'), L = f ? ec(s).rayoF : ec(s).rayo, o = []; if (!G.isSq(N)) return o; for (let t = 0; t < N * N; t++) if (ok(t)) for (const [d, lim] of (x => s.v > 10 ? [[1, N - 1 - x], [N, N - 1 - Math.floor(t / N)], [N + 1, Math.min(N - 1 - x, N - 1 - Math.floor(t / N))], [N - 1, Math.min(x, N - 1 - Math.floor(t / N))]] : [[1, N - 1 - x], [N, N - 1 - Math.floor(t / N)]])(t % N)) for (let k = 1; k <= Math.min(L, lim); k++) { const x = t + d * k; if (ok(x)) { if (s.v < 11 || k >= NX.luzMin) o.push([t, x]); break; } if (s.terr[x] === 'monte' || (s.v > 10 && (s.imp[x] || s.vil[x] || cityAt(s, x)))) break; const e = unitAt(s, x); if (e && !amigo(s, e.o, p)) break; } return s.v > 10 ? o : o.slice(0, f ? ec(s).rayosF : ec(s).rayos); };
/* Duna: lo que trae la caravana de una ciudad */
G.caravana = (s, c) => { if (c.cap === c.o) return 0; const k = s.cities.find(x => x.cap === c.o && x.o === c.o); if (!k || within(G.topo(s.N), c.t, 1).some(t => { const e = unitAt(s, t); return e && !amigo(s, e.o, c.o); })) return 0; return (G.topo(s.N).d(c.t, k.t) >= ec(s).carD * 2 ? 2 : 1) + (s.v < 6 && tiene(s, c.o, 'caravasar') ? 1 : 0); };
/* Farándula: tipos de tropa distintos */
G.elenco = (s, p) => new Set(s.units.filter(u => u.o === p && !U[u.k].boat).map(u => u.k)).size;
/* Confite: qué hay en la despensa */
const DES = G.DES = ['fruta', 'animal', 'pez', 'cultivo', 'metal'];
function despensa(s, p, q) { const P = s.players[p]; if (P.tribe !== 'confite' || !DES.includes(q)) return false; const D = P.des = P.des || {}; D[q] = (D[q] || 0) + 1; const k = DES.filter(x => D[x] > 0); if (k.length < 3) return false; k.sort((a, b) => D[b] - D[a] || DES.indexOf(a) - DES.indexOf(b)).slice(0, 3).forEach(x => D[x]--); P.pas = (P.pas || 0) + 1; return true; }
const libre = (s, c) => { const e = unitAt(s, c.t); return !c.riot && !(e && !amigo(s, e.o, c.o)); };
G.interes = (s, p, cam) => Math.min(cam || tiene(s, p, 'camara') ? ec(s).interC : ec(s).interT, Math.floor(s.players[p].stars / ec(s).inter));
G.extras = function (s, p) { const P = s.players[p], o = {}, add = (k, n) => { if (n > 0) o[k] = n; };
  if (s.v > 5 && P.tribe === 'aurea') add('tributo', Math[s.v > 11 ? 'floor' : 'ceil'](G.citiesOf(s, p).filter(c => c.con && libre(s, c)).length / (tiene(s, p, 'foro') ? 1 : NX.tributo)));
  if (s.v > 5 && P.tribe === 'duna' && tiene(s, p, 'caravasar')) add('caravasar', Math.ceil(G.citiesOf(s, p).filter(c => G.caravana(s, c)).length / NX.caravasar));
  if (P.tribe === 'panal') add('miel', G.miel(s, p));
  if (P.tribe === 'prisma') add('rayos', G.rayos(s, p).length);
  if (P.tribe === 'farandula') { const f = tiene(s, p, 'teatro'); add('taquilla', Math.min(f ? ec(s).taqT : ec(s).taq, G.elenco(s, p) - ec(s).taq0 + (f ? 1 : 0))); }
  if (P.tribe === 'abaco') add('patentes', Math.floor(P.tech.length / ec(s).patente));
  if (s.v > 5 && P.tribe === 'marea') add('puertos', Math.ceil(G.citiesOf(s, p).filter(c => libre(s, c) && s.own.some((o, t) => o === c.id && s.imp[t] === 'puerto')).length / NX.puerto));
  if (s.v > 5 && P.tribe === 'calaca') add('verbena', (n => s.v > 10 ? Math.min(NX.verbenaT, Math.floor((n + NX.verbena0) / 2)) : Math.min(NX.verbena, n))(G.citiesOf(s, p).filter(c => { const e = unitAt(s, c.t); return !c.riot && e && e.o === p; }).length));
  if (P.tribe === 'musgo') add('intereses', G.interes(s, p));
  if (P.tribe === 'colmillo' && tiene(s, p, 'arena')) add('arena', Math.min(ec(s).arenaT, Math.floor(P.kills / ec(s).arena)));
  if (P.tribe === 'vispera' && tiene(s, p, 'osario')) add('osario', Math.min(ec(s).osarioT, Math.floor(P.sac / ec(s).osario)));
  if (P.tribe === 'escarcha' && tiene(s, p, 'glaciar')) add('glaciar', Math.min(ec(s).hieloT, Math.floor(G.hielos(s) / ec(s).hielo)));
  return o; };
G.income = (s, p) => { const x = G.extras(s, p); let n = G.citiesOf(s, p).reduce((a, c) => a + G.cityIncome(s, c), 0); for (const k in x) n += x[k]; return n; };
G.sources = (s, p) => { const o = {...G.extras(s, p)}; for (const c of G.citiesOf(s, p)) { const q = G.cityParts(s, c); for (const k in q) o[k] = (o[k] || 0) + q[k]; } return o; };
function marketLvl(s, t) { const p = ownerOf(s, t); let n = 0; for (const x of G.topo(s.N).nbr[t]) if (['serreria', 'molino', 'forja'].includes(s.imp[x]) && ownerOf(s, x) === p) n += s.lvl[x]; return Math.min(8, n); }
G.marketLvl = marketLvl;
G.buildCost = function (s, p, k) { let c = s.v < 6 && C5[k] || s.v < 10 && C9[k] || s.v < 11 && C10[k] || s.v < 12 && C11[k] || B[k].c; if (k === 'puerto' && s.v > 9 && s.tipo && G.TIPOS[s.tipo].mar) c = 5; { const d = duelo(s); if (d && d.b[k] !== undefined) c = d.b[k]; } if (s.v > 10 && s.v < 13 && DM[k] && s.players.length === 2 && s.tipo && G.TIPOS[s.tipo].mar) c = DM[k]; if (k === 'camino' && G.isPas(s, p, 'aurea')) c = s.v > 10 ? NX.caminoA : 2; if (B[k].tem && G.isPas(s, p, 'cefira')) c -= ec(s).temploD; if (k === 'inundar' && has(s, p, 'construccion')) c = 1; return c; };
function adjCount(s, p, t, k) { return G.topo(s.N).nbr[t].filter(x => s.imp[x] && (Array.isArray(k) ? k.includes(s.imp[x]) : s.imp[x] === k) && ownerOf(s, x) === p).length; }
const nivAdj = (s, p, t, b) => Math.min(b.max || 99, adjCount(s, p, t, b.adj) * b.mul);
/* ---------- Edificios que dependen de lo que los rodea (versión 11) ---------- */
const NV = {
  totem: (s, p, t) => Math.min(3, 1 + Math.floor(G.virgen(s, t) / 2)),
  altar: (s, p, t) => Math.max(1, Math.min(3, G.ofrendas(s, p, t) - NX.ofrenda)),
  iglu: (s, p, t) => adjCount(s, p, t, 'iglu') === 1 ? 2 : 1,
  musgal: (s, p, t) => Math.min(NX.musgal, Math.floor(G.hueco(s, t) / 2)),
  vivero: (s, p, t) => Math.max(1, Math.min(3, 1 + adjCount(s, p, t, 'puerto'))),
  villa: (s, p, t) => Math.min(3, G.calles(s, t)),
  oasis: (s, p, t) => Math.max(1, Math.min(3, G.lejos(s, p, t) - 1)),
  carpa: (s, p, t) => 1 + G.espejos(s, p, t),
  arrecife: (s, p, t) => adjCount(s, p, t, 'arrecife') === 2 ? 2 : 1,
  monasterio: (s, p, t) => G.topo(s.N).nbr[t].filter(x => s.imp[x]).length <= NX.retiro ? 3 : 2,
  carbonera: (s, p, t) => Math.min(3, 1 + Math.floor(G.topo(s.N).nbr[t].filter(x => s.terr[x] === 'bosque').length / 2))}; // esta cuenta solo al ponerla
const NV12 = ['vivero', 'villa', 'oasis', 'carpa', 'arrecife', 'monasterio', 'carbonera'];
const nuevo = (s, k) => s.v > 10 && own(NV, k) && (s.v > 11 || !NV12.includes(k));
/* Áurea: casillas con camino al lado */
G.calles = (s, t) => G.topo(s.N).nbr[t].filter(x => s.road[x]).length;
/* Duna: distancia al oasis propio más cercano */
G.lejos = (s, p, t) => { const tp = G.topo(s.N); let d = 99; for (let x = 0; x < s.imp.length; x++) if (x !== t && s.imp[x] === 'oasis' && ownerOf(s, x) === p) d = Math.min(d, tp.d(x, t)); return d; };
/* Farándula: parejas de edificios iguales, uno a cada lado de la carpa */
G.espejos = (s, p, t) => { const N = s.N, X = t % N, Y = Math.floor(t / N), en = (a, b) => { const c = X + a, d = Y + b; if (c < 0 || d < 0 || c >= N || d >= N) return ''; const x = d * N + c; return ownerOf(s, x) === p ? s.imp[x] : ''; }; let n = 0; for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const k = en(a, b); if (k && k !== 'carpa' && k === en(-a, -b)) n++; } return Math.min(3, n); };
/* Confite: filas de 3 o más edificios iguales que se completan al poner k en t. Cada casilla solo cuenta una vez por dirección */
G.combos = (s, p, t, k) => { const N = s.N, X = t % N, Y = Math.floor(t / N), L = s.players[p].lin || {}, o = []; [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(([a, b], i) => { const q = [t]; for (const g of [1, -1]) for (let n = 1; n < N; n++) { const c = X + a * n * g, d = Y + b * n * g; if (c < 0 || d < 0 || c >= N || d >= N) break; const x = d * N + c; if (s.imp[x] !== k || ownerOf(s, x) !== p) break; q.push(x); } if (q.length > 2 && !q.some(x => L[i + ':' + x])) o.push([i, q]); }); return o; }; G.NV = NV; G.nuevo = nuevo;
/* bosques sin edificio al lado */
G.virgen = (s, t) => G.topo(s.N).nbr[t].filter(x => s.terr[x] === 'bosque' && !s.imp[x]).length;
/* tipos distintos de edificio al lado, sin contar altares */
G.ofrendas = (s, p, t) => new Set(G.topo(s.N).nbr[t].filter(x => s.imp[x] && s.imp[x] !== 'altar' && ownerOf(s, x) === p).map(x => s.imp[x])).size;
/* casillas sin edificio ni ciudad al lado */
G.hueco = (s, t) => G.topo(s.N).nbr[t].filter(x => !s.imp[x] && !cityAt(s, x) && !s.vil[x]).length;
/* edificios que no pueden tocar a otro igual */
const SEP = G.SEP = {totem: 'tótem', cripta: 'cripta', villa: 'villa', oasis: 'oasis'};
/* Panal: casillas vacías rodeadas de celdas [casilla, ★] */
G.flores = (s, p) => { const o = [], tp = G.topo(s.N), j = tiene(s, p, 'jalea'); for (let t = 0; t < s.own.length; t++) { if (s.imp[t] || ownerOf(s, t) !== p || (s.terr[t] !== 'campo' && s.terr[t] !== 'bosque') || s.vil[t] || cityAt(s, t)) continue; let n = 0; for (const x of tp.nbr[t]) if (s.imp[x] === 'celda' && ownerOf(s, x) === p) n++; if (n < NX.flor) continue; const e = unitAt(s, t); if (e && !amigo(s, e.o, p)) continue; o.push([t, j && n >= NX.florJ ? 2 : 1]); } return o; };
/* Céfira: un templo apartado, con 2 edificios al lado como mucho */
G.retiro = (s, t) => s.v > 10 && G.topo(s.N).nbr[t].filter(x => s.imp[x]).length <= NX.retiro;
/* Víspera: criptas que tocan a la tropa que se sacrifica */
G.criptas = (s, p, t) => cityAt(s, t) ? 0 : Math.min(3, adjCount(s, p, t, 'cripta'));
/* Colmillo: ★ de más por una baja en la casilla t */
G.acecho = (s, p, t) => { const tp = G.topo(s.N); for (let x = 0; x < s.imp.length; x++) if (s.imp[x] === 'totem' && ownerOf(s, x) === p && tp.d(x, t) <= NX.acecho) return NX.botin; return 0; };
G.templosMax = (s, p) => G.isPas(s, p, 'cefira') ? s.v > 10 ? 3 : 4 : 1;
/* lo que da un edificio al ponerlo: población ahora y ★ por turno */
G.gain = function (s, p, t, k) { if (s.v > 10) return gana(s, p, t, k); return gain0(s, p, t, k); };
/* versión 11: cuenta también lo que ganan o pierden los edificios de alrededor (mas) */
function gana(s, p, t, k) { const b = B[k], tr = s.players[p].tribe, lin = tr === 'panal' ? G.miel : tr === 'prisma' ? (s, p) => G.rayos(s, p).length : null, tp = G.topo(s.N), q = lin || tr === 'cefira' || b.to || b.dem ? {pop: 0, inc: 0} : gain0(s, p, t, k); if (q.inc === undefined) q.inc = 0;
  if ((lin || tr === 'cefira') && !b.to && !b.dem) { const g = gain0(s, p, t, k); q.pop = g.pop; q.inc = k === 'celda' || k === 'jalea' || k === 'prisma' || k === 'faro' ? 0 : g.inc; }
  if (nuevo(s, k)) q.pop = k === 'musgal' ? 0 : NV[k](s, p, t); q.mas = 0; if (s.v > 11 && tr === 'confite' && b.b) q.oro = G.combos(s, p, t, k).length * NX.combo; if ((b.road && !(s.v > 11 && tr === 'aurea')) || b.un || b.take) return q;
  const nb = tp.nbr[t].filter(x => s.imp[x] && (B[s.imp[x]].adj || (nuevo(s, s.imp[x]) && s.imp[x] !== 'carbonera')) && s.own[x] >= 0 && ownerOf(s, x) === p), tem = tr === 'cefira' ? tp.nbr[t].filter(x => s.imp[x] && B[s.imp[x]].tem && ownerOf(s, x) === p && G.retiro(s, x)) : [], L0 = lin ? lin(s, p) : 0, i0 = s.imp[t], e0 = s.terr[t];
  if (k === 'oasis') for (let x = 0; x < s.imp.length; x++) if (s.imp[x] === 'oasis' && !nb.includes(x) && ownerOf(s, x) === p && tp.d(x, t) < 4) nb.push(x);
  if (b.road) s.road[t] = 1; else if (b.dem) s.imp[t] = ''; else if (b.to) s.terr[t] = b.to; else if (!b.cubre) { s.imp[t] = k; if (k === 'carbonera') s.terr[t] = 'campo'; }
  for (const x of nb) { const y = s.imp[x], z = nuevo(s, y) ? NV[y](s, p, x) : nivAdj(s, p, x, B[y]); q.mas += y === 'musgal' ? Math.min(0, z - s.lvl[x]) : z - s.lvl[x]; } for (const x of tem) if (!G.retiro(s, x)) q.inc--; if (b.tem && tr === 'cefira' && G.retiro(s, t)) q.inc++; if (lin) q.inc += lin(s, p) - L0; s.imp[t] = i0; s.terr[t] = e0; if (b.road) s.road[t] = 0; return q; }
function gain0(s, p, t, k) { const b = B[k], P = s.players[p], tr = P.tribe; let pop = b.pop || 0, inc = 0; if (b.adj) pop = nivAdj(s, p, t, b);
  if (b.mk) inc = marketLvl(s, t); if (k === 'puerto' && tr === 'marea') { if (s.v < 6) inc = G.cityParts(s, s.cities[s.own[t]]).puertos ? 0 : 1; else { const o = G.extras(s, p).puertos || 0; s.imp[t] = k; inc = (G.extras(s, p).puertos || 0) - o; s.imp[t] = ''; } } if (b.tem && tr === 'cefira') inc = 1; if (k === 'perlera') inc = perlas(s, p, t); if (k === 'claro') inc = animales(s, t); if (k === 'caldero' && s.v > 9) inc = G.caldo(pop);
  if (k === 'celda' || k === 'jalea') { const o = G.miel(s, p); s.imp[t] = k; inc = G.miel(s, p) - o; s.imp[t] = ''; } if (k === 'prisma' || k === 'faro') { const o = G.rayos(s, p).length; s.imp[t] = k; inc = Math.max(0, G.rayos(s, p).length - o); s.imp[t] = ''; } if (k === 'teatro') inc = 1; if (k === 'caravasar') inc = Math.ceil(G.citiesOf(s, p).filter(c => G.caravana(s, c)).length / ec(s).caravasar);
  if (k === 'foro') { const n = G.citiesOf(s, p).filter(c => c.con).length; inc = s.v < 6 ? n : n - Math[s.v > 11 ? 'floor' : 'ceil'](n / NX.tributo); } if (k === 'arena') inc = Math.min(ec(s).arenaT, Math.floor(P.kills / ec(s).arena)); if (k === 'osario') inc = Math.min(ec(s).osarioT, Math.floor(P.sac / ec(s).osario)); if (k === 'glaciar') inc = Math.min(ec(s).hieloT, Math.floor(G.hielos(s) / ec(s).hielo)); return {pop, inc}; };
/* población que se va al demoler lo que hay en una casilla */
G.pierde = (s, t) => { const b = B[s.imp[t]]; return !b || b.mk ? 0 : b.adj || b.crece || nuevo(s, s.imp[t]) ? s.lvl[t] : b.pop || 0; };
G.adjCount = adjCount;
/* hazañas de los monumentos: [llevas, meta]. P.haz guarda las conseguidas y P.mon los monumentos ya puestos */
G.MONS = Object.keys(B).filter(k => B[k].mon);
G.hazana = function (s, p, k) { const P = s.players[p], b = B[k]; let n = 0, m = b.meta;
  if (k === 'calma') n = P.paz || 0; else if (k === 'tesoro') n = P.stars; else if (k === 'arco') n = P.kills; else if (k === 'jardin') n = Math.max(0, ...G.citiesOf(s, p).map(c => c.l));
  else if (k === 'feria') { const c = G.citiesOf(s, p); n = c.filter(x => x.con).length; if (c.some(x => x.cap === p)) n++; } else if (k === 'ojo') { n = P.ex.reduce((a, x) => a + (x ? 1 : 0), 0); m = P.ex.length; } else { n = P.tech.length; m = G.TECHS.length; }
  return (P.haz || []).includes(k) ? [m, m] : [Math.min(n, m), m]; };
function hazanas(s, p) { const P = s.players[p]; if (!P.alive) return; for (const k of G.MONS) { if ((P.haz || []).includes(k) || (B[k].tarea && !has(s, p, B[k].tarea))) continue; const [n, m] = G.hazana(s, p, k); if (n >= m) { (P.haz = P.haz || []).push(k); if (EV) EV.push({x: 'hazana', p, k}); } } }
/* por qué no se puede construir ('' = se puede; null = no pinta nada aquí) */
G.buildCheck = function (s, p, t, k) {
  const b = B[k], c = s.own[t] < 0 ? null : s.cities[s.own[t]], e = s.terr[t], T = TRIBES[s.players[p].tribe];
  if (cityAt(s, t) || s.vil[t]) return null; if ((b.tr && b.tr !== s.players[p].tribe) || (T.no && T.no.includes(k)) || (b.v && s.v < b.v)) return null;
  if (b.mon) { const P = s.players[p]; return s.v < 6 || !c || c.o !== p || !(P.haz || []).includes(k) || (P.mon || []).includes(k) || s.imp[t] || s.road[t] || s.cub[t] === 'marisma' || !(suelo(s, t) === 'campo' || e === 'agua') || (unitAt(s, t) && !amigo(s, unitAt(s, t).o, p)) ? null : ''; }
  if (k === 'camino') { if (isWater(s, t) || s.road[t] || s.imp[t] === 'villa') return null; if (e === 'monte' && (s.v > 13 || !has(s, p, 'escalada'))) return null; /* desde la 14 no hay caminos en la montaña */ if (c && c.o !== p) return null; if (!s.players[p].ex[t]) return null;
    if (!c && !G.topo(s.N).nbr[t].some(x => s.road[x] || ownerOf(s, x) === p)) return null; }
  else { if (!c || c.o !== p) return null;
    if (b.dem) { if (!s.imp[t]) return null; }
    else { if (s.imp[t]) return null; if (b.res && s.res[t] !== b.res) return null; if (b.on && e !== b.on && !(k === 'charca' && e === 'bosque' && has(s, p, 'silvicultura')) && !(b.on === 'agua' && k === 'temploA' && e === 'mar')) return null;
      if (b.on === 'agua' && s.cub[t] === 'hielo') return null; if (b.on === 'campo' && s.cub[t] === 'marisma') return null;
      if (b.cub && s.cub[t] !== b.cub) return null; if (b.moja && (e === 'mar' || !moja(s, t, p))) return null; if (b.junto && !adjCount(s, p, t, b.junto)) return null;
      if (b.cubre) { if (e !== 'campo' || s.cub[t] === b.cubre || s.road[t]) return null; if (!has(s, p, 'construccion') && !G.topo(s.N).nbr[t].some(x => moja(s, x, p))) return null; }
      if (b.un && unitAt(s, t)) return null; if (b.uno && tiene(s, p, k)) return null; if (b.cub && s.res[t] && s.res[t] !== 'cultivo') return null;
      if (b.tem && s.own.reduce((n, o, x) => n + (o === c.id && s.imp[x] && B[s.imp[x]].tem ? 1 : 0), 0) >= G.templosMax(s, p)) return null; }
    if (b.adj && !adjCount(s, p, t, b.adj)) return null;
    if (b.mk && !marketLvl(s, t)) return null;
    if ((UNIQ.includes(k) || (k === 'claro' && s.v > 5)) && s.own.some((o, x) => o === c.id && s.imp[x] === k)) return null;
    if ((b.on === 'campo' || k === 'puerto') && s.res[t] && !b.res && k !== 'plantar' && b.b && !b.tem && k !== 'puerto' && s.res[t] === 'cultivo') { /* permitido: se pierde el cultivo */ }
    const e2 = unitAt(s, t); if (e2 && !amigo(s, e2.o, p)) return null; }
  if (s.v > 10 && SEP[k] && G.topo(s.N).nbr[t].some(x => s.imp[x] === k)) return 'Toca otr' + (k === 'totem' || k === 'oasis' ? 'o ' : 'a ') + SEP[k]; if (k === 'villa' && (s.road[t] || !G.calles(s, t))) return null; if (s.v > 10 && k === 'musgal' && G.hueco(s, t) < 2) return null;
  if (!has(s, p, b.tech)) return 'Necesitas ' + G.tinfo(s.players[p].tribe, b.tech).n;
  if (s.players[p].stars < G.buildCost(s, p, k)) return 'Te faltan estrellas';
  return ''; };
G.trainList = (s, p) => ['guerrero', 'arquero', 'defensor', 'jinete', 'espadachin', 'catapulta', 'caballero', 'monje', 'espia'].filter(k => !(TRIBES[s.players[p].tribe].sin || []).includes(k)).map(k => G.rep(s, p, k)).concat(TRIBES[s.players[p].tribe].mas || []);
G.trainCheck = function (s, p, c, k) {
  if (c.o !== p) return null; if (U[k].tech && !has(s, p, U[k].tech)) return 'Necesitas ' + G.tinfo(s.players[p].tribe, U[k].tech).n;
  if (unitAt(s, c.t)) return 'Hay una tropa en la ciudad'; if (G.support(s, c) >= G.capacity(c)) return 'Ciudad llena';
  if (s.players[p].stars < U[k].c) return 'Te faltan estrellas'; return ''; };

/* movimiento */
G.reach = function (s, u) {
  const d = U[u.k], p = u.o, tp = G.topo(s.N), out = {};
  if (u.mv || (u.at && !d.esc)) return out;
  const occ = {}; for (const x of s.units) if (x.id !== u.id) { if (x.o === p || G.seen(s, x, p)) occ[x.t] = x; }
  const zoc = t => tp.nbr[t].some(n => occ[n] && !amigo(s, occ[n].o, p));
  const m0 = G.movOf(s, u), boat = d.boat, best = {[u.t]: m0}, q = [[u.t, m0, 0]], amph = es(s, p, 'marea'), ab = es(s, p, 'abisal'), sw = nada(s, u), selv = es(s, p, 'selvana'), cef = es(s, p, 'cefira'), cie = es(s, p, 'cienaga');
  const roadOk = t => s.road[t] || (cityAt(s, t) && amigo(s, cityAt(s, t).o, p));
  while (q.length) {
    q.sort((a, b) => b[1] - a[1]); const [t, m] = q.shift(); if (m < best[t] || m <= 0) continue;
    for (const n of tp.nbr[t]) {
      if (occ[n] && !amigo(s, occ[n].o, p) && !d.jump) continue; let paso = 0;
      if (!s.players[p].ex[n] && s.v > 5) continue; // a la niebla no se entra: primero hay que verla
      const e = suelo(s, n), wat = isWater(s, n), ma = s.cub[n] === 'marisma'; let left = m - 1, kind = 1;
      if (e === 'mar' && !has(s, p, 'navegacion') && !d.fly) continue;
      if (d.fly) { /* sin límites de terreno */ }
      else if (d.jump) { if (wat && s.v > 9 && s.imp[n] === 'puerto' && amigo(s, ownerOf(s, n), p)) { left = 0; kind = 2; } else if (wat) { if (left <= 0) continue; paso = 1; } else if (e === 'monte' && !has(s, p, 'escalada')) continue; }
      else if (boat) { if (!wat && !(ma && ab)) { if (e === 'monte' && !has(s, p, 'escalada')) continue; left = 0; kind = 3; } }
      else if (wat) { if (sw) {} else { const port = s.imp[n] === 'puerto' && amigo(s, ownerOf(s, n), p); if (!port && !(amph && e === 'agua')) continue; left = 0; kind = 2; } }
      else { if (e === 'monte' && !has(s, p, 'escalada')) continue;
        const rd = !ab && roadOk(t) && roadOk(n) && (ownerOf(s, n) < 0 || amigo(s, ownerOf(s, n), p)) && !isWater(s, t);
        if (rd) left = m - .5; else if ((e === 'monte' && !cef) || (e === 'bosque' && !selv) || (ma && !ab) || (s.cub[n] === 'cieno' && !cie)) left = 0; }
      if (left < 0) left = 0; // con medio punto se puede dar un último paso
      if (left > 0 && !d.jump && zoc(n)) left = 0;
      if (best[n] !== undefined && best[n] >= left) continue;
      best[n] = left; if (!occ[n] && !paso) out[n] = {from: t, kind}; else out[n] = {from: t, kind, pass: 1};
      if (left > 0) q.push([n, left]);
    }
  }
  for (const t in out) { const o = s.units.find(x => x.t === +t && x.id !== u.id); if (o && (o.o === p || G.seen(s, o, p))) out[t].pass = 1; }
  delete out[u.t]; return out;
};
G.moves = (s, u) => { const r = G.reach(s, u), o = []; for (const t in r) if (!r[t].pass) o.push(+t); return o; };

/* combate */
G.defBonus = function (s, u) { const d = U[u.k], c = cityAt(s, u.t), e = suelo(s, u.t), p = u.o;
  if (c && c.o === p && d.fort) return c.wall ? 4 : 1.5;
  if ((e === 'bosque' && has(s, p, 'arqueria')) || (e === 'monte' && has(s, p, 'escalada')) || ((moja(s, u.t, p) || (s.cub[u.t] === 'hielo' && es(s, p, 'escarcha'))) && has(s, p, 'acuatismo'))) return 1.5; return 1; };
/* Farándula: casillas de las tropas con las que se puede cambiar el sitio */
G.papeles = (s, p, id) => { const u = unit(s, id), P = s.players[p], tp = G.topo(s.N), ok = x => !U[x.k].boat && !isWater(s, x.t) && !x.rt && !x.fz; if (P.tribe !== 'farandula' || P.pap === s.turn + 1 || !u || u.o !== p || !ok(u)) return []; return s.units.filter(x => x.o === p && x !== u && ok(x) && tp.d(x.t, u.t) <= NX.papel).map(x => x.t); };
const adjFriend = (s, p, t, not) => G.topo(s.N).nbr[t].some(n => { const x = unitAt(s, n); return x && x.o === p && x.id !== not; });
G.calc = function (s, a, b) {
  const A = U[a.k], D = U[b.k]; let atk = G.atkOf(a, s), dfb = G.defBonus(s, b); if (b.pz) dfb *= .6;
  if (G.isPas(s, a.o, 'colmillo') && adjFriend(s, a.o, b.t, a.id)) atk *= 1.1;
  if (G.isPas(s, b.o, 'aurea') && adjFriend(s, b.o, b.t, b.id)) dfb *= 1.15;
  if (s.duo && s.libre && dosAtacan(s, a, b)) dfb *= 1.25;
  if (s.duo && s.players.length === 3 && s.players.filter(p => p.alive).length === 3 && ((s.hits[b.o] | (1 << a.o)) & 7 & ~(1 << b.o)) === (7 & ~(1 << b.o))) dfb *= 1.25;
  const af = atk * a.hp / a.mx, df = D.d * b.hp / b.mx * dfb, tot = af + df || 1;
  let dmg = Math.round(af / tot * atk * 4.5), ret = Math.round(df / tot * D.d * 4.5);
  dmg = Math.min(dmg, b.hp); const kill = dmg >= b.hp;
  if (kill || D.stiff || A.sorp || G.topo(s.N).d(a.t, b.t) > D.r || !G.seen(s, a, b.o)) ret = 0;
  if (!kill && !ret && G.isPas(s, b.o, 'prisma') && !D.boat && G.topo(s.N).d(a.t, b.t) > 1) ret = b.k === 'espejo' ? NX.reflejoE : NX.reflejo;
  return {dmg, ret: Math.min(ret, a.hp), kill}; };
G.targets = function (s, u) {
  const d = U[u.k], tp = G.topo(s.N); if (u.at || (u.mv && !d.dash)) return [];
  const o = []; for (const x of s.units) if (!amigo(s, x.o, u.o) && tp.d(u.t, x.t) <= d.r && G.seen(s, x, u.o)) { if (d.conv || d.a > 0) o.push(x.t); }
  if (u.k === 'espia') for (const c of s.cities) if (!amigo(s, c.o, u.o) && tp.d(u.t, c.t) <= 1 && !o.includes(c.t)) o.push(c.t);
  return o; };
G.canCapture = function (s, u) { if (u.mv || u.at || U[u.k].boat) return false; if (s.vil[u.t]) return true; const c = cityAt(s, u.t); return !!c && !amigo(s, c.o, u.o); };
G.canHeal = (s, u) => !u.mv && !u.at && (u.hp < u.mx || !!u.pz);
/* sacrificio de Víspera: qué población daría, o 0 si no se puede */
G.sacVal = function (s, u, t = u.t) { if (!es(s, u.o, 'vispera') || u.mv || u.at || U[u.k].sup || U[u.k].boat || s.own[t] < 0) return 0; const c = s.cities[s.own[t]]; if (c.o !== u.o || c.sac === s.turn + 1) return 0; if (s.v > 10) return Math.max(1, Math.floor((U[u.k].c || 0) / 2)) + G.criptas(s, u.o, t); let n = 0; s.own.forEach((o, x) => { if (o === c.id && s.imp[x] === 'cripta') n++; }); return Math.max(1, Math.floor((U[u.k].c || 0) / 2)) + Math.min(ec(s).cripta, n); };
G.canVet = (s, u) => !u.vet && u.kl >= 3 && !U[u.k].stat;
G.canMedic = (s, u) => U[u.k].heal && !u.at && G.topo(s.N).nbr[u.t].some(n => { const x = unitAt(s, n); return x && x.o === u.o && x.hp < x.mx; });
G.boatUps = (s, u) => (u.k === 'balsa' || (es(s, u.o, 'abisal') && !U[u.k].boat && !U[u.k].sup && !u.at && moja(s, u.t, u.o))) && ownerOf(s, u.t) === u.o ? ['velero', 'ariete', 'bombardero'].map(k => G.rep(s, u.o, k)).filter(k => has(s, u.o, U[k].tech)) : [];

/* puntos */
G.score = function (s, p) { const P = s.players[p]; if (!P.alive) return 0; let n = 0;
  for (const u of s.units) if (u.o === p) n += U[u.k].sup || u.k === 'coloso' ? 50 : 5 * (U[u.k].c || (u.car ? U[u.car].c : 0));
  for (const c of G.citiesOf(s, p)) n += 100 + 50 * (c.l - 1) + 250 * c.park;
  for (let t = 0; t < s.own.length; t++) { if (P.ex[t]) n += 5; if (ownerOf(s, t) === p) { n += 20; if (s.imp[t] && B[s.imp[t]].tem) n += 100 + 50 * (s.lvl[t] - 1); else if (s.imp[t] && B[s.imp[t]].mon) n += 400; } }
  for (const k of P.tech) n += 100 * TECH[k].t; return n; };

/* ---------- Acciones ---------- */
function addPop(s, c, n) { c.pop += n; while (c.pop >= c.l + 1) { c.pop -= c.l + 1; c.l++; c.pend.push(c.l); } }
G.rewards = l => l === 2 ? ['taller', 'explorador'] : l === 3 ? ['muralla', 'estrellas'] : l === 4 ? ['poblacion', 'fronteras'] : ['parque', 'gigante'];
G.REW = {taller: ['Taller', '+1 ★ por turno'], explorador: ['Explorador', 'Descubre mapa'], muralla: ['Muralla', 'Defensa ×4 en la ciudad'], estrellas: ['Tesoro', '+5 ★ ahora'],
  poblacion: ['Crecimiento', '+3 de población'], fronteras: ['Fronteras', 'Territorio más grande'], parque: ['Parque', '+1 ★ por turno y 250 puntos'], gigante: ['Superunidad', 'Aparece en la ciudad']};
const valor = u => U[u.k].sup || u.k === 'coloso' ? 10 : (U[u.k].c || 2) + (u.car ? U[u.car].c || 0 : 0);
function kill(s, u, by) { if (by !== undefined && by >= 0 && by !== u.o) { const V = s.players[u.o], tp = G.topo(s.N);
    if (V.tribe === 'calaca' && !u.rv && !U[u.k].stat && !U[u.k].boat) (V.cola = V.cola || []).push(u.k);
    if (V.tribe === 'confite' || V.tribe === 'panal') { const K = s.units.find(x => x.id === ATACA); if (K && K.o === by && K !== u && tp.d(K.t, u.t) <= 1) { if (V.tribe === 'confite') { K.rt = 1; if (EV) EV.push({x: 'empacho', t: K.t}); } else if (K.hp > 1) { const n = Math.min(NX.aguijon, K.hp - 1); K.hp -= n; if (EV) EV.push({x: 'aguijon', t: K.t, n}); } } }
    if (U[u.k].migas) { s.units = s.units.filter(x => x !== u); let n = U[u.k].migas; for (const x of tp.nbr[u.t]) if (n && !unitAt(s, x) && !isWater(s, x) && !cityAt(s, x) && !s.vil[x] && s.terr[x] !== 'monte') { const g = spawn(s, u.o, 'galleta', x, -1); if (EV) EV.push({x: 'nace', t: x, u: g.id}); n--; } } } s.units = s.units.filter(x => x !== u); s.players[u.o].lost++; if (by !== undefined && by >= 0 && by !== u.o) { const K = s.players[by]; K.kills++;
    if (K.tribe === 'colmillo') { const n = (s.v > 5 ? Math.max(1, Math.floor(valor(u) / 2)) : Math.ceil(valor(u) / 2)) + (s.v > 10 ? G.acecho(s, by, u.t) : Math.min(3, cuantos(s, by, 'totem'))); K.stars += n; if (EV) EV.push({x: 'botin', t: u.t, n}); } }
  if (u.pz && !agua0(s, u.t) && !cityAt(s, u.t) && !s.vil[u.t] && !s.imp[u.t] && s.players.some((q, i) => q.tribe === 'cienaga' && q.alive && !amigo(s, i, u.o))) { s.cub[u.t] = 'cieno'; if (s.terr[u.t] === 'campo' && (s.v < 8 || !s.res[u.t])) s.res[u.t] = 'seta'; if (EV) EV.push({x: 'brota', t: u.t}); } }
/* congela la casilla y las de alrededor */
const helable = G.helable = (s, t, p) => s.cub[t] !== 'hielo' && s.terr[t] !== 'monte' && !cityAt(s, t) && !s.vil[t] && !(s.imp[t] && ownerOf(s, t) !== p) && !(s.terr[t] === 'mar' && !has(s, p, 'navegacion'));
function congelaSuelo(s, u) { const o = []; for (const t of [u.t, ...G.topo(s.N).nbr[u.t]]) { if (!helable(s, t, u.o)) continue; const y = unitAt(s, t); if (y && U[y.k].boat) continue; if (s.res[t] === 'seta') s.res[t] = ''; s.cub[t] = 'hielo'; o.push(t); } if (o.length && EV) EV.push({x: 'hiela', t: u.t, ts: o}); }
const deEq = (s, p, k) => equipo(s, p).some(q => es(s, q, k));
const envenena = (s, v, ev) => { if (!v.pz && !deEq(s, v.o, 'cienaga')) { v.pz = 1; ev.push({x: 'veneno', t: v.t}); } };
const congela = (s, v, ev) => { if (!v.fz && !v.im) { v.fz = 1; ev.push({x: 'congela', t: v.t}); } };
/* lo que pasa al terminar en una casilla */
function pisa(s, u, ev) { const d = U[u.k], t = u.t, c = s.cub[t]; if (!d.fly) { if (c === 'cieno' && !agua0(s, t) && !d.jump) envenena(s, u, ev); if (c === 'hielo' && !agua0(s, t) && !deEq(s, u.o, 'escarcha') && !(s.imp[t] && (s.v > 7 || ownerOf(s, t) !== u.o))) { s.cub[t] = ''; ev.push({x: 'derrite', t}); } }
  if (d.flood && s.terr[t] === 'campo' && !s.imp[t] && !cityAt(s, t) && !s.vil[t] && !s.road[t] && c !== 'marisma') { s.cub[t] = 'marisma'; s.res[t] = ''; ev.push({x: 'inunda', t}); }
  if (d.hiela) congelaSuelo(s, u); }
/* desplaza a v una casilla: lejos del atacante, o hacia él */
function mueveForzado(s, u, v, tira, ev) { if (U[v.k].sup) return; const tp = G.topo(s.N), d0 = tp.d(u.t, v.t), op = tp.nbr[v.t].filter(t => !unitAt(s, t) && !s.vil[t] && !(cityAt(s, t) && cityAt(s, t).o !== v.o) && (U[v.k].fly || (U[v.k].boat ? isWater(s, t) : !isWater(s, t) || nada(s, v))) && (suelo(s, t) !== 'monte' || U[v.k].fly) && (tira ? tp.d(u.t, t) < d0 : tp.d(u.t, t) > d0)); if (!op.length) return;
  const N = s.N, xy = t => [t % N, Math.floor(t / N)], a = xy(u.t), b = xy(v.t), k = tira ? -1 : 1, g = [b[0] + k * Math.sign(b[0] - a[0]), b[1] + k * Math.sign(b[1] - a[1])]; op.sort((p, q) => { const P = xy(p), Q = xy(q); return (Math.abs(P[0] - g[0]) + Math.abs(P[1] - g[1])) - (Math.abs(Q[0] - g[0]) + Math.abs(Q[1] - g[1])) || p - q; });
  const from = v.t; if (s.v > 7) v.bur = 0; place(s, v, op[0]); ev.push({x: 'empuja', u: v.id, path: [from, op[0]], tira: tira ? 1 : 0}); pisa(s, v, ev); }
function place(s, u, t) { u.t = t; see(s, u.o, t, Math.max(U[u.k].vis || 1, s.terr[t] === 'monte' && !U[u.k].boat ? (es(s, u.o, 'cefira') ? 3 : 2) : 1)); }
function land(s, u, t) { // ajusta el tipo según agua o tierra
  const d = U[u.k];
  if (isWater(s, t) && !d.boat && !d.fly && !nada(s, u)) { u.car = u.k; u.k = d.sup ? 'coloso' : 'balsa'; }
  else if (!moja(s, t, u.o) && d.boat) { u.k = u.car; delete u.car; return true; } return false; }
/* al cambiar de bando, una tropa que nadaba o iba en marisma se embarca o vuelve a tierra */
function aflote(s, u) { const d = U[u.k]; if (d.boat) { if (!moja(s, u.t, u.o)) { u.k = u.car; delete u.car; } } else if (isWater(s, u.t) && !d.fly && !nada(s, u)) { u.car = u.k; u.k = d.sup ? 'coloso' : 'balsa'; } }
/* vuelve a contar los edificios que suman por sus vecinos: al cambiar una casilla de dueño, ganan o pierden población */
function ajusta(s) { for (let t = 0; t < s.imp.length; t++) { const k = s.imp[t], b = k && B[k], w = b && nuevo(s, k); if (k === 'carbonera' || !b || !(b.adj || w) || s.own[t] < 0) continue; const c = s.cities[s.own[t]], q = s.lvl[t], z = w ? k === 'musgal' ? Math.min(q, NV[k](s, c.o, t)) : NV[k](s, c.o, t) : nivAdj(s, c.o, t, b); if (z === q) continue; s.lvl[t] = z; if (z > q) addPop(s, c, z - q); else c.pop -= q - z; } }
function pushAway(s, u) { const tp = G.topo(s.N), f = r => tp.rings[u.t][r].find(t => !unitAt(s, t) && !isWater(s, t) && !s.vil[t] && !cityAt(s, t) && (s.terr[t] !== 'monte' || has(s, u.o, 'escalada')));
  const t = f(1) !== undefined ? f(1) : f(2); if (t === undefined) kill(s, u); else place(s, u, t); }
function connect(s, p) { // ciudades unidas a la capital por caminos o puertos
  const tp = G.topo(s.N), cap = s.cities.find(c => c.cap === p && c.o === p), my = G.citiesOf(s, p), linked = new Set(), ab = es(s, p, 'abisal') && has(s, p, 'caminos');
  if (cap) { const seen = new Set([cap.t]), q = [cap.t], ports = []; for (let t = 0; t < s.imp.length; t++) if (s.imp[t] === 'puerto' && ownerOf(s, t) === p) ports.push(t);
    const ok = t => (s.road[t] && (ownerOf(s, t) < 0 || amigo(s, ownerOf(s, t), p))) || (cityAt(s, t) && cityAt(s, t).o === p) || (s.imp[t] === 'puerto' && ownerOf(s, t) === p) || (ab && moja(s, t, p) && (ownerOf(s, t) < 0 || ownerOf(s, t) === p));
    for (let h = 0; h < q.length; h++) { const t = q[h];
      for (const n of tp.nbr[t]) if (!seen.has(n) && ok(n)) { seen.add(n); q.push(n); }
      if (s.imp[t] === 'puerto') for (const n of ports) if (!seen.has(n) && tp.d(t, n) <= 4) { seen.add(n); q.push(n); } }
    for (const c of my) if (c !== cap && seen.has(c.t)) linked.add(c.id); }
  for (const c of my) { if (c === cap) continue; const l = linked.has(c.id) ? 1 : 0; if (l && !c.con) { c.con = 1; addPop(s, c, 1); if (cap) addPop(s, cap, 1); } else if (!l && c.con) { c.con = 0; c.pop -= 1; if (cap) cap.pop -= 1; } } }
function reward(s, c, i) {
  const l = c.pend.shift(), r = G.rewards(l)[i ? 1 : 0], tp = G.topo(s.N), p = c.o;
  if (r === 'taller') c.ws = 1; else if (r === 'muralla') c.wall = 1; else if (r === 'estrellas') s.players[p].stars += 5; else if (r === 'poblacion') addPop(s, c, 3);
  else if (r === 'fronteras') { c.big = 1; claim(s, c, 2); } else if (r === 'parque') c.park++;
  else if (r === 'gigante') { const u = unitAt(s, c.t); if (u) pushAway(s, u); spawn(s, p, G.rep(s, p, 'gigante'), c.t, c.id); }
  else if (r === 'explorador') explora(s, p, c.t); }
function explora(s, p, t) { const tp = G.topo(s.N), ex = s.players[p].ex; for (let k = 0; k < 15; k++) { let bs = -1, bt = t; for (const n of tp.nbr[t]) { if (isWater(s, n)) continue; const g = tp.nbr[n].filter(x => !ex[x]).length + rnd(s) * 2; if (g > bs) { bs = g; bt = n; } } t = bt; see(s, p, t, 1); } }
function checkDead(s, p) { if (p < 0 || !s.players[p].alive || G.citiesOf(s, p).length) return; s.players[p].alive = false; s.units = s.units.filter(u => u.o !== p); s.log.push({x: 'fin', p}); }
/* orden final: el ganador, los que siguen en pie por puntos y, detrás, los eliminados (cuanto más tarde cayó, mejor puesto) */
/* todos contra todos: a quien atacan dos o más en la misma ronda se defiende mejor, como cuando sois tres */
const dosAtacan = (s, a, b) => { let n = 0; for (let h = s.hits[b.o] | 1 << a.o, i = 0; i < 4; i++) if (i !== b.o && h >> i & 1) n++; return n > 1 && s.players.filter(p => p.alive).length > 2; };
G.puestos = s => { const caida = i => s.log.findIndex(x => x.x === 'fin' && x.p === i), w = s.over ? s.over.w : -1; return s.players.map((p, i) => i).sort((a, b) => (b === w) - (a === w) || (w >= 0 && s.eq ? amigo(s, b, w) - amigo(s, a, w) : 0) || vivo(s, b) - vivo(s, a) || (vivo(s, a) ? G.score(s, b) - G.score(s, a) : caida(b) - caida(a)) || a - b); };
/* monedas según el puesto (1, 2, 3): entre tres personas 2-1-0, uno contra uno 2-0 y contra bots solo 1 por ganar, o nada si son fáciles */
G.PREMIOS = {tres: [2, 1, 0], duelo: [2, 0], parejas: [2, 2, 0, 0], cuatro: [3, 2, 1, 0], bots: [1, 0, 0], parejasBots: [1, 1, 0, 0]}; G.monedas = (puesto, np, bots, niv, libre) => bots && niv === 'facil' ? 0 : G.PREMIOS[np === 4 && libre ? bots ? 'bots' : 'cuatro' : np === 4 ? bots ? 'parejasBots' : 'parejas' : bots ? 'bots' : np === 2 ? 'duelo' : 'tres'][puesto - 1] || 0;
/* si ha ganado, él o su equipo */
G.gano = (s, p) => !!s.over && amigo(s, s.over.w, p);
/* rendirse (reglas 16): solo en tu turno y a partir del 10. Cuentas como caído ese turno y un bot sigue con tus tropas para que los demás no se queden con la partida coja; si ya no queda ningún otro bando, o ninguna persona jugando, se acaba ahí */
G.RINDE = 10; G.puedeRendirse = s => s.v > 15 && !s.over && s.turn + 1 >= G.RINDE && !s.players[s.cur].bot;
function rinde(s, p) { const fuera = i => { const P = s.players[i]; P.rinde = s.turn + 1; P.bot = true; s.log.push({x: 'fin', p: i}); }; fuera(p); /* un equipo sin personas también se rinde */ if (s.eq && !equipo(s, p).some(i => !s.players[i].bot && s.players[i].alive)) equipo(s, p).forEach(i => { if (!s.players[i].rinde) fuera(i); });
  checkWin(s); if (!s.over && !s.players.some(x => !x.bot && x.alive)) s.over = {w: s.players.map((x, i) => i).filter(i => vivo(s, i)).sort((a, b) => G.score(s, b) - G.score(s, a) || a - b)[0]}; if (s.over) s.over.why = 'rendicion'; }
const vivo = (s, i) => s.players[i].alive && !s.players[i].rinde;
function checkWin(s) { const al = s.players.map((p, i) => i).filter(i => vivo(s, i)); if (al.length && al.every(i => amigo(s, i, al[0]))) s.over = {w: al[0], why: 'conquista'}; }
function takeCity(s, c, u) { const old = c.o, p = u.o; for (const x of s.units) if (x.home === c.id) x.home = -1;
  if (s.v > 7) { const cap = s.cities.find(x => x.cap === old && x.o === old); if (cap) for (const x of G.citiesOf(s, old)) if (x.con && (x === c || c === cap)) { x.con = 0; x.pop--; cap.pop--; } } // la unión con la capital se rompe y las dos pierden lo que ganaron
  c.o = p; c.pend = []; c.con = 0; c.riot = 0; u.home = c.id; if (es(s, p, 'colmillo')) s.players[p].stars += ec(s).toma; see(s, p, c.t, 2); s.log.push({x: 'toma', p, q: old, c: c.id}); if (s.v > 7) ajusta(s); connect(s, old); connect(s, p); checkDead(s, old); checkWin(s); }
function sweep(s, u) { // casilla de recursos que un edificio borra
}

/* daño a todos los enemigos junto a una casilla */
function area(s, u, t, skip, ev, k, name) { const hit = []; for (const x of G.topo(s.N).nbr[t]) { if (x === skip) continue; const y = unitAt(s, x); if (!y || amigo(s, y.o, u.o) || !G.seen(s, y, u.o)) continue; const q = Math.min(y.hp, Math.max(1, Math.floor(G.calc(s, u, y).dmg * k))); hit.push([y, q]); }
  for (const [y, q] of hit) { y.hp -= q; s.hits[y.o] |= 1 << u.o; ev.push({x: 'salpica', t: y.t, dmg: q, vk: y.k, vo: y.o, die: y.hp <= 0, by: name}); if (y.hp <= 0) { kill(s, y, u.o); u.kl++; } } if (hit.length || name !== 'pisoton') ev.push({x: name, t, n: hit.length}); }
/* Aplica una acción. Devuelve '' si vale o el motivo si no. ev recoge efectos para la animación. */
/* encuentros: la primera vez que ves tropas, ciudades o territorio de cada rival */
function encuentra(s, ev) { for (let p = 0; p < s.players.length; p++) { const m = s.met[p]; if (m.length > (s.libre ? 2 : 1) || !s.players[p].alive) continue; const ex = s.players[p].ex; for (let q = 0; q < s.players.length; q++) { if (amigo(s, q, p) || m.includes(q)) continue; let ve = s.units.some(u => u.o === q && G.seen(s, u, p)); if (!ve) for (let t = 0; t < s.own.length && !ve; t++) ve = ex[t] && s.own[t] >= 0 && s.cities[s.own[t]].o === q; if (ve) { const n = s.v > 6 ? G.premioEnc(s, q) : G.ENC[m.length]; if (s.v > 6) (s.players[p].enc = s.players[p].enc || []).push(n); m.push(q); s.players[p].stars += n; ev.push({x: 'conoce', p, q, n}); } } } }
G.sabe = (s, p, q) => !s.met || !!s.over || amigo(s, p, q) || s.met[p].includes(q);
G.apply = function (s, act, ev) { pon(s.v, s); ev = ev || []; const p = s.cur, r = aplica(s, act, ev); if (!r && s.met && act[0] !== 'L') encuentra(s, ev); if (!r && s.v > 5 && !s.over) { if (act[0] === 'A') s.players[p].paz = -1; hazanas(s, p); } return r; };
function aplica(s, act, ev) {
  if (s.over) return 'La partida ha terminado';
  ev = ev || []; EV = ev; ATACA = act[0] === 'A' ? act[1] : -1; const p = s.cur, P = s.players[p], [k, a, b] = act, tp = G.topo(s.N);
  if (k === 'E') { if (P.tribe === 'duna') for (const u of s.units) if (u.o === p) { const b = !u.mv && !u.at && !U[u.k].boat && s.terr[u.t] === 'campo' && !cityAt(s, u.t) ? 1 : 0; if (b && !u.bur) ev.push({x: 'entierra', t: u.t}); u.bur = b; } return endTurn(s, ev); }
  if (k === 'Y') { if (!G.puedeRendirse(s)) return 'Podrás rendirte a partir del turno ' + G.RINDE; ev.push({x: 'rinde', p}); rinde(s, p); return s.over ? '' : endTurn(s, ev); }
  if (k === 'W') { if (!G.papeles(s, p, a).includes(b)) return 'No se pueden cambiar'; const x = unit(s, a), y = unitAt(s, b), t = x.t; P.pap = s.turn + 1; place(s, x, b); place(s, y, t); x.mv = y.mv = 1; ev.push({x: 'papeles', t, to: b, u: x.id, w: y.id}); return ''; }
  if (k === 'R') { if (!own(TECH, a) || !G.canTech(s, p, a)) return 'No disponible'; const c = G.techCost(s, p, a); if (P.stars < c) return 'Te faltan estrellas'; P.stars -= c; P.tech.push(a); if (P.tribe === 'abaco' && tiene(s, p, 'laboratorio')) P.stars += 3; if (a === 'caminos' && P.tribe === 'abisal') connect(s, p);
    if (a === 'diplomacia') for (const x of s.cities) if (x.cap >= 0) see(s, p, x.t, 1); ev.push({x: 'tech', k: a}); return ''; }
  if (k === 'L') { const c = s.cities[a]; if (!c || c.o !== p || !c.pend.length) return 'Nada que elegir'; reward(s, c, b); ev.push({x: 'nivel', t: c.t, o: p}); return ''; }
  if (k === 'T') { const c = s.cities[a]; if (!c || !G.trainList(s, p).includes(b)) return 'No se puede'; const w = G.trainCheck(s, p, c, b); if (w !== '') return w || 'No se puede'; P.stars -= U[b].c; const u = spawn(s, p, b, c.t, c.id); ev.push({x: 'nace', t: c.t, u: u.id}); return ''; }
  if (k === 'B') { const d = own(B, b) && B[b]; if (!d) return 'No existe'; const w = G.buildCheck(s, p, a, b); if (w !== '') return w || 'No se puede aquí'; P.stars -= G.buildCost(s, p, b); const c = s.own[a] >= 0 ? s.cities[s.own[a]] : null;
    const hornea = q => { if (despensa(s, p, q)) { const n = tiene(s, p, 'obrador') ? ec(s).pastelO : ec(s).pastel; P.stars += n; ev.push({x: 'pastel', t: a, n}); } };
    if (d.road) { s.road[a] = 1; connect(s, p); }
    else if (d.dem) { const o = s.imp[a], bo = B[o]; const n = G.pierde(s, a); c.pop -= n; s.imp[a] = ''; s.lvl[a] = 0;
      for (const y of ADJ) if (cuenta(B[y], o)) for (const x of tp.nbr[a]) if (s.imp[x] === y && ownerOf(s, x) === p) { const q = s.lvl[x], z = nivAdj(s, p, x, B[y]); s.lvl[x] = z; s.cities[s.own[x]].pop -= q - z; }
      connect(s, p); }
    else if (d.to) { s.terr[a] = d.to; s.res[a] = d.gives || ''; if (s.cub[a] !== 'hielo') s.cub[a] = ''; }
    else if (d.cubre) { s.cub[a] = d.cubre; s.res[a] = ''; connect(s, p); }
    else if (d.un) { s.res[a] = ''; const u = spawn(s, p, d.un, a, -1); ev.push({x: 'encanta', t: a, u: u.id}); return ''; }
    else if (d.take) { const q = s.res[a]; s.res[a] = ''; addPop(s, c, d.pop); hornea(q); }
    else { if (d.res) hornea(s.res[a]); if (b === 'carbonera') s.terr[a] = 'campo'; s.imp[a] = b; s.lvl[a] = d.crece ? 0 : 1; if (d.mon) { (P.mon = P.mon || []).push(b); s.res[a] = ''; } if (d.on === 'campo' || d.on === 'bosque' || d.on === 'agua' || d.tem || d.moja || d.cub) s.res[a] = ''; if (b === 'charca') s.cub[a] = 'cieno';
      let n = d.pop || 0; if (d.adj) s.lvl[a] = n = nivAdj(s, p, a, d); else if (nuevo(s, b) && !d.crece) s.lvl[a] = n = NV[b](s, p, a);
      if (n) addPop(s, c, n);
      for (const y of ADJ) if (cuenta(B[y], b)) for (const x of tp.nbr[a]) if (x !== a && s.imp[x] === y && ownerOf(s, x) === p) { const q = s.lvl[x], z = nivAdj(s, p, x, B[y]); s.lvl[x] = z; if (z > q) addPop(s, s.cities[s.own[x]], z - q); }
      if (b === 'puerto') connect(s, p); }
    if (s.v > 10) ajusta(s); ev.push({x: 'obra', t: a, k: b});
    if (s.v > 11 && P.tribe === 'confite' && d.b) { const q = G.combos(s, p, a, b); for (const [i, l] of q) for (const x of l) (P.lin = P.lin || {})[i + ':' + x] = 1; if (q.length) { P.stars += q.length * NX.combo; ev.push({x: 'combo', t: a, n: q.length * NX.combo, l: q.map(x => x[1])}); } } return ''; }
  const u = unit(s, a); if (!u || u.o !== p) return 'Esa tropa no es tuya';
  if (k === 'M') { const r = G.reach(s, u); if (!r[b] || r[b].pass) return 'No llega hasta ahí';
    const path = [b]; let t = b, g = 0; while (r[t] && r[t].from !== u.t && g++ < 30) { t = r[t].from; path.unshift(t); } const from = u.t;
    let stop = b; for (const x of path) { const hid = s.units.find(y => y.t === x && !amigo(s, y.o, p) && (x === b || !G.seen(s, y, p))); if (hid) { stop = null; break; } see(s, p, x, 1); }
    if (stop === null) { u.mv = 1; ev.push({x: 'choca', t: from}); return ''; }
    u.bur = 0; const landed = land(s, u, b); place(s, u, b); u.mv = 1; if (landed) u.at = 1; ev.push({x: 'mueve', u: u.id, path: [from, ...path]}); pisa(s, u, ev); if (U[u.k].stomp) area(s, u, u.t, -1, ev, .5, 'pisoton'); return ''; }
  if (k === 'A') { if (!G.targets(s, u).includes(b)) return 'No puede atacar ahí'; const d = U[u.k], v = unitAt(s, b), hiddenBy = u.o;
    if (u.k === 'espia') { const c = cityAt(s, b); if (c && !amigo(s, c.o, p)) { const st = G.cityIncome(s, c); P.stars += st; c.riot = 1; kill(s, u); let n = Math.min(5, c.l); s.hits[c.o] |= 1 << p;
        for (const x of tp.nbr[b]) if (n > 0 && !unitAt(s, x) && !isWater(s, x) && s.terr[x] !== 'monte' && !cityAt(s, x)) { const g = spawn(s, p, 'daga', x, -1, false); g.home = -1; n--; } ev.push({x: 'revuelta', t: b, n: st}); return ''; } }
    if (d.boom) { s.hits[v.o] |= 1 << p; const r = G.calc(s, u, v), o = u.t; ev.push({x: 'ataca', u: u.id, k: u.k, o: p, from: o, t: b, dmg: r.dmg, ret: 0, kill: r.kill, vk: v.k, vo: v.o, boom: 1}); area(s, u, o, b, ev, .5, 'explota'); if (d.tox) for (const x of tp.nbr[o]) { const y = unitAt(s, x); if (y && !amigo(s, y.o, p)) envenena(s, y, ev); } if (d.bog) for (const x of [o, ...tp.nbr[o]]) if (!agua0(s, x) && s.terr[x] === 'campo' && !s.imp[x] && !cityAt(s, x) && !s.vil[x] && !(s.v > 7 && s.cub[x] === 'marisma')) s.cub[x] = 'cieno'; v.hp -= r.dmg; if (r.kill) kill(s, v, p); if (s.units.includes(u)) { s.units = s.units.filter(x => x !== u); P.lost++; } return ''; }
    if (d.conv) { v.o = p; v.home = -1; v.mv = v.at = 1; if (s.v > 7) { v.bur = 0; aflote(s, v); } u.at = u.mv = 1; s.hits[p] |= 0; see(s, p, v.t, 1); ev.push({x: 'convierte', t: b, from: u.t, o: p}); return ''; }
    const r = G.calc(s, u, v); s.hits[v.o] |= 1 << p; const from = u.t; u.bur = 0; if (P.tribe === 'brasa' && !d.boat) { u.ht = Math.min(3, (u.ht || 0) + 1); u.hq = 1; } v.hp -= r.dmg; u.at = 1; ev.push({x: 'ataca', u: u.id, k: u.k, o: p, from, t: b, dmg: r.dmg, ret: r.ret, kill: r.kill, vk: v.k, vo: v.o, w: v.id, die: !r.kill && r.ret >= u.hp});
    if (G.isPas(s, p, 'vispera') && tp.d(from, b) === 1 && d.r === 1 && !d.boat) { const o = u.hp; u.hp = Math.min(u.mx, u.hp + Math.floor(r.dmg / 2)); if (u.hp > o) ev.push({x: 'drena', from: b, t: from, n: u.hp - o}); }
    if (d.zap || d.quake) area(s, u, from, b, ev, d.zap ? 1 : .5, d.zap ? 'descarga' : 'terremoto');
    if (d.splash) for (const x of tp.nbr[b]) { const y = unitAt(s, x); if (y && !amigo(s, y.o, p)) { const q = Math.min(y.hp, Math.max(1, Math.floor(G.calc(s, u, y).dmg / 2))); y.hp -= q; if (d.tox && y.hp > 0) envenena(s, y, ev); ev.push({x: 'salpica', t: x, dmg: q, vk: y.k, vo: y.o, die: y.hp <= 0}); if (y.hp <= 0) { kill(s, y, p); u.kl++; } } }
    if (d.grow && !d.boat) { const n = (r.kill ? 1 : 0); if (n && (u.gr || 0) < 5) { u.gr = (u.gr || 0) + 1; u.mx += 6; u.hp = Math.min(u.mx, u.hp + 6); ev.push({x: 'crece', t: u.t, u: u.id}); } }
    if (!r.kill) { if (d.tox) envenena(s, v, ev); if (d.frio) congela(s, v, ev); if (d.raiz) { v.rt = 1; ev.push({x: 'raices', t: v.t}); } if ((d.push || d.pull) && u.hp > r.ret) mueveForzado(s, u, v, d.pull, ev); }
    if (r.kill) { kill(s, v, p); u.kl++; if (d.per) { u.at = 0; u.mv = 1; }
      if (d.r === 1 && tp.d(from, b) === 1) { const wat = isWater(s, b), e = suelo(s, b); const ok = d.fly || (d.boat ? moja(s, b, p) && (e !== 'mar' || has(s, p, 'navegacion')) : (!wat || nada(s, u)) && (e !== 'monte' || has(s, p, 'escalada')) && (e !== 'mar' || has(s, p, 'navegacion')));
        if (ok) { place(s, u, b); ev.push({x: 'avanza', u: u.id, path: [from, b]}); pisa(s, u, ev); } } }
    else { u.hp -= r.ret; if (u.hp <= 0) { kill(s, u, v.o); v.kl++; } }
    if (d.esc && !u.ra) u.mv = 0; else if (!d.per || !r.kill) u.mv = 1; return ''; }
  if (k === 'C') { if (!G.canCapture(s, u)) return 'Tiene que empezar el turno aquí'; const v = s.vil[u.t]; u.mv = u.at = 1;
    if (v === 1) { const c = addCity(s, u.t, p, false); u.home = c.id; if (P.tribe === 'colmillo') P.stars += ec(s).toma; connect(s, p); ev.push({x: 'funda', t: u.t}); }
    else if (v) { s.vil[u.t] = 0; const op = v === 4 ? G.TECHS.filter(x => G.canTech(s, p, x)) : [], q = {x: 'ruina', t: u.t, v, p}; if (v === 2 || (v === 4 && !op.length)) { P.stars += 10; q.v = 2; } else if (v === 4) { const x = pick(s, op); P.tech.push(x); q.k = x; ev.push({x: 'tech', k: x, gratis: 1}); if (x === 'diplomacia') for (const y of s.cities) if (y.cap >= 0) see(s, p, y.t, 1); if (x === 'caminos') connect(s, p); } else if (v === 5) explora(s, p, u.t); else { const c = s.cities.find(c => c.cap === p && c.o === p) || G.citiesOf(s, p)[0]; addPop(s, c, 3); q.c = c.n; } ev.push(q); }
    else { const c = cityAt(s, u.t); takeCity(s, c, u); ev.push({x: 'toma', t: u.t}); } return ''; }
  if (k === 'H') { if (!G.canHeal(s, u)) return 'No puede descansar'; const o = u.hp; if (u.pz) delete u.pz; else u.hp = Math.min(u.mx, u.hp + (ownerOf(s, u.t) === p ? 4 : 2)); u.mv = u.at = 1; ev.push({x: 'cura', t: u.t, n: u.hp - o}); return ''; }
  if (k === 'F') { if (!G.canMedic(s, u)) return 'Nadie que curar'; for (const n of tp.nbr[u.t]) { const x = unitAt(s, n); if (x && x.o === p && x.hp < x.mx) { const o = x.hp; delete x.pz; x.hp = Math.min(x.mx, x.hp + 4); ev.push({x: 'cura', t: n, n: x.hp - o}); } } u.at = u.mv = 1; return ''; }
  if (k === 'P') { if (!G.canVet(s, u)) return 'Aún no es veterano'; u.vet = 1; u.mx += 5; u.hp = u.mx; ev.push({x: 'cura', t: u.t, n: 5}); return ''; }
  if (k === 'S') { const n = G.sacVal(s, u); if (!n) return 'No se puede sacrificar'; const c = s.cities[s.own[u.t]], t = u.t; s.units = s.units.filter(x => x !== u); c.sac = s.turn + 1; P.sac++; addPop(s, c, n); ev.push({x: 'sacrificio', t, to: c.t, n, k: u.k, o: p}); return ''; }
  if (k === 'U') { if (!G.boatUps(s, u).includes(b)) return 'No se puede mejorar'; if (P.stars < U[b].c) return 'Te faltan estrellas'; P.stars -= U[b].c; if (!U[u.k].boat) u.car = u.k; u.k = b; u.mv = u.at = 1; ev.push({x: 'nace', t: u.t}); return ''; }
  if (k === 'X') { if (!has(s, p, 'espiritu')) return 'Necesitas Espíritu libre'; if (u.mv || u.at) return 'Ya ha actuado'; P.stars += Math.floor((U[u.k].c || 0) / 2); s.units = s.units.filter(x => x !== u); return ''; }
  return 'Acción desconocida';
}
function endTurn(s, ev) {
  const p = s.cur; for (const c of G.citiesOf(s, p)) { let g = 0; while (c.pend.length && g++ < 20) reward(s, c, 0); c.riot = 0; }
  s.hits[p] = 0; if (s.v > 5 && has(s, p, 'meditacion') && (s.v < 11 || s.turn >= NX.calma0)) s.players[p].paz = (s.players[p].paz || 0) + 1;
  let n = p, g = 0; do { n = (n + 1) % s.players.length; if (n === 0) s.turn++; } while (!s.players[n].alive && g++ < 4);
  if (s.mode === 'gloria' && s.turn >= s.limit) { const sc = s.players.map((x, i) => G.score(s, i)), eq = s.players.map((x, i) => equipo(s, i).reduce((a, q) => a + sc[q], 0)), vale = i => equipo(s, i).some(q => !s.players[q].rinde), top = Math.max(...eq.filter((v, i) => vale(i))); let w = -1; eq.forEach((v, i) => { if (v === top && !s.players[i].rinde && (w < 0 || (amigo(s, i, w) && sc[i] > sc[w]))) w = i; }); s.over = {w, why: 'gloria', sc}; return ''; }
  s.cur = n; startTurn(s, n); ev.push({x: 'turno', p: n}); return ''; }
function startTurn(s, p) { const PP = s.players[p], tn = G.topo(s.N), libre = x => !unitAt(s, x) && !isWater(s, x) && !s.vil[x] && s.terr[x] !== 'monte', nace = u => { if (EV) EV.push({x: 'nace', t: u.t, u: u.id}); };
  if (PP.tribe === 'brasa') for (const u of s.units) if (u.o === p) { if (!u.hq) u.ht = 0; u.hq = 0; }
  if (PP.tribe === 'panal') { for (const u of s.units.filter(x => x.o === p && U[x.k].balm)) for (const x of tn.nbr[u.t]) { const y = unitAt(s, x); if (y && y.o === p) y.hp = Math.min(y.mx, y.hp + 1); }
    if (s.turn > 0 && s.turn % 3 === 0) for (const u of s.units.filter(x => x.o === p && U[x.k].pone)) { const x = tn.nbr[u.t].find(t => libre(t) && !cityAt(s, t)); if (x !== undefined) nace(spawn(s, p, 'guerrero', x, -1)); } }
  if (s.turn > 0) s.players[p].stars += G.income(s, p);
  const N3 = s.turn > 0 && s.turn % 3 === 0; if (N3) for (let t = 0; t < s.imp.length; t++) if (s.imp[t] && ownerOf(s, t) === p) { const b = B[s.imp[t]]; if (b.tem && s.lvl[t] < 5) s.lvl[t]++; if (b.crece && s.lvl[t] < (s.v > 10 ? NV.musgal(s, p, t) : 3)) { s.lvl[t]++; addPop(s, s.cities[s.own[t]], 1); } }
  if (s.turn > 0 && s.turn % 4 === 0 && es(s, p, 'selvana')) for (let t = 0; t < s.imp.length; t++) if (s.imp[t] === 'claro' && ownerOf(s, t) === p && animales(s, t) < 3) { const h = G.topo(s.N).nbr[t].find(x => s.terr[x] === 'bosque' && !s.res[x] && !s.imp[x] && !cityAt(s, x) && !s.vil[x] && !unitAt(s, x)); if (h !== undefined) s.res[h] = 'animal'; }
  const mia = s.players.some((q, i) => !amigo(s, i, p) && q.alive && q.tribe === 'cienaga' && q.tech.includes('construccion'));
  for (const u of s.units) if (u.o === p) { u.mv = u.at = 0; delete u.im; if (u.fz) { u.mv = u.at = 1; delete u.fz; u.im = 1; } if (s.v > 7) u.ra = 0; if (u.rt) { u.mv = 1; delete u.rt; if (s.v > 7) u.ra = 1; }
    if (u.pz) u.hp = Math.max(1, u.hp - (mia ? 2 : 1)); else if (es(s, p, 'musgo') && u.hp < u.mx && ownerOf(s, u.t) === p) u.hp = Math.min(u.mx, u.hp + 2);
    const d = U[u.k]; if (d.ev) { u.ag = (u.ag || 0) + 1; if (u.ag >= d.ed) { const n = U[d.ev], l = u.mx - u.hp; u.k = d.ev; u.mx = n.hp; u.hp = Math.max(1, n.hp - l); } } }
  if (PP.cola && PP.cola.length && (s.v < 11 || s.turn % NX.vueltaT === 0)) { const c = s.cities.find(c => c.cap === p && c.o === p) || G.citiesOf(s, p)[0]; let n = tiene(s, p, 'panteon') ? 2 : 1; if (c) for (const x of [c.t, ...tn.nbr[c.t]]) { if (!n || !PP.cola.length) break; if (!libre(x) || (cityAt(s, x) && x !== c.t)) continue; const u = spawn(s, p, PP.cola.shift(), x, -1, true); u.hp = Math.ceil(u.mx * NX.vuelta); u.rv = 1; if (EV) EV.push({x: 'vuelve', t: x, u: u.id}); n--; } } }
G.hash = function (s) { let h = 7; const add = n => { h = (Math.imul(h, 31) + (n | 0)) | 0; }; add(s.turn); add(s.cur); add(s.rng); s.units.forEach(u => { add(u.t); add(Math.round(u.hp * 10)); add(u.o); }); s.cities.forEach(c => { add(c.o); add(c.l); add(c.pop); }); s.players.forEach(p => { add(p.stars); add(p.tech.length); }); return (h >>> 0).toString(36); };

pon(G.VERSION); root.TRI = G; if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
