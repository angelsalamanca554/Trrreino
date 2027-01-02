/* Prolitopia: la escuela. Diez lecciones cortas sobre partidas de verdad en mapas preparados.
   No sabe nada de cómo es la interfaz: todo lo que señala se lo pide a K.sitio (en ui.js), así que al cambiar los menús solo hay que tocar esa tabla.

   Una lección es {id, n: título, d: qué se aprende, ic: dibujo, hace(M): {pasos, sabes, rival}}
   Un paso es {ok, deja, ve, ini, sal, mal, bien}:
     ok()    ya está hecho            deja(a)  qué jugadas admite
     ve()    {t: texto, mas: explicación larga, c: casillas, el: botón, btn: 'Seguir', ab: el texto va arriba aunque el árbol esté abierto, gesto}
     mal(a)  qué decir si intenta otra cosa      bien  qué decir al conseguirlo */
window.TRI_TUTO = K => {
const G = TRI, U = G.UNITS, D = TRI_DRAW, {$, store, cvUnit, cvObj, cvCity} = K, calma = K.calm;
const YO = 'confite', ELLOS = 'duna', N = 15, CX = 8, CY = 8, tp = G.topo(N), at = (x, y) => (CY + y) * N + CX + x;

/* ---------- Mapas ---------- la capital está en (0, 0) y hacia arriba en la pantalla es (-1, -1) */
function escena(o) {
  const s = G.create({v: G.VERSION, mode: 'gloria', limit: o.limite || 30, N, tipo: 'pangea', duo: true, seed: 7, players: [{name: (K.PF.d && K.PF.d.n) || 'Tú', tribe: YO}, {name: 'Rival', tribe: ELLOS, bot: true}]});
  for (let t = 0; t < tp.T; t++) { const x = t % N, y = Math.floor(t / N), h = D.H(t * 3 + 5), mar = x < 1 || y < 1 || x > 12 || y > 12; s.terr[t] = mar ? 'agua' : h < .26 ? 'bosque' : h > .94 ? 'monte' : 'campo'; s.res[t] = ''; s.vil[t] = 0; s.own[t] = -1; s.imp[t] = ''; s.lvl[t] = 0; s.road[t] = 0; s.cub[t] = ''; }
  s.cities = []; s.units = []; s.nid = 1; s.log = [];
  const pon = (x, y, e, r) => { s.terr[at(x, y)] = e; s.res[at(x, y)] = r || ''; };
  const ciudad = (x, y, p, l, q) => { const t = at(x, y), c = {id: s.cities.length, t, o: p, l, pop: 0, cap: -1, wall: 0, ws: 0, park: 0, big: 0, pend: [], con: 0, riot: 0, n: ['Mazapán', 'Dunal', 'Oasia', 'Turrón'][s.cities.length], ...q}; s.cities.push(c); s.terr[t] = 'campo'; s.res[t] = ''; for (const k of G.within(tp, t, c.big ? 2 : 1)) if (s.own[k] < 0) s.own[k] = c.id; return c; };
  const tropa = (x, y, p, k, hp) => { const u = {id: s.nid++, o: p, k, t: at(x, y), hp: hp || U[k].hp, mx: U[k].hp, mv: 0, at: 0, kl: 0, vet: 0, home: p ? -1 : 0}; s.units.push(u); return u.id; };
  const ve = (x, y, r) => { for (const t of G.within(tp, at(x, y), r)) s.players[0].ex[t] = 1; };
  s.players.forEach((p, i) => { p.ex = p.ex.map(() => i); p.haz = G.MONS.slice(); p.mon = G.MONS.slice(); p.stars = i ? 0 : o.estrellas || 0; if (o.tec && !i) p.tech = [...p.tech, ...o.tec]; }); // los monumentos no salen en las lecciones
  for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) pon(x, y, 'campo');
  ciudad(0, 0, 0, 1, {cap: 0, ...o.capital}); ciudad(4, -7, 1, 1, {cap: 1}); // la capital rival queda lejos, para que la partida no acabe a mitad de lección
  ve(0, 0, 2); if (!o.encuentro) s.met = [[1], [0]];
  o.monta({s, pon, ciudad, tropa, ve, at});
  const suyas = s.cities.filter(c => c.o === 1); if (s.reg) s.reg = s.reg.map((_, t) => suyas.some(c => tp.d(t, c.t) < 3) ? 1 : 0);
  return s;
}

/* ---------- Lecciones ---------- */
const gal = 'galleta', A = (x, y) => at(x, y);
const LEC = [
  {id: 'mapa', n: 'Moverte por el mapa', d: 'Mirar alrededor, mover una tropa y pasar turno', ic: () => cvUnit(gal, YO), hace: h => {
    let a; h.escena({estrellas: 0, monta: m => { a = m.tropa(0, 0, 0, gal); m.pon(-1, -1, 'campo'); m.pon(-2, -2, 'campo'); m.pon(-3, -3, 'campo'); m.pon(-2, -1, 'bosque'); m.pon(-1, -2, 'monte'); m.s.vil[m.at(-3, -3)] = 1; }});
    const dedo = matchMedia('(pointer:coarse)').matches; let c0;
    return {pasos: [
      {ini: () => { c0 = {...K.cam}; }, ok: () => Math.hypot(K.cam.x - c0.x, K.cam.y - c0.y) * K.cam.z > 90, ve: () => ({t: dedo ? 'Arrastra un dedo por la pantalla para mirar el mapa.' : 'Arrastra con el ratón para mirar el mapa.', gesto: 'arrastra'}), bien: '¡Eso es!'},
      {ini: () => { c0 = {...K.cam}; }, ok: () => Math.abs(Math.log(K.cam.z / c0.z)) > .13, sal: () => K.recenter(true), ve: () => ({t: dedo ? 'Junta dos dedos para alejarte. Sepáralos para acercarte.' : 'Gira la rueda del ratón para alejarte o acercarte.', gesto: dedo ? 'pellizca' : '', btn: 'Saltar'}), bien: 'Así ves el mapa entero cuando quieras.'},
      h.mueve(a, A(-1, -1), `Esto es una ${U[gal].n}, tu primera tropa. Tócala.`, 'Los círculos azules son las casillas a las que llega. Toca la que brilla.', {bien: 'Al andar se va quitando la niebla.', mas: 'Cada tropa tiene su alcance. La Galleta anda una casilla; los jinetes, dos. Los bosques frenan, y a las montañas no se sube sin investigar Escalada.'}),
      h.fin('Cada tropa se mueve una vez por turno. Pulsa «Terminar» para acabar el tuyo.', {mas: 'Un turno es: mueves, construyes, entrenas y atacas lo que puedas, en el orden que quieras. Al terminar juegan tus rivales y vuelve a tocarte.'}),
      h.mueve(a, A(-2, -2), 'Vuelve a ser tu turno. Toca tu Galleta otra vez.', 'Sigue explorando: llévala a la casilla que brilla.', {bien: '¡Has descubierto algo!'}),
      h.charla('Es una aldea: una ciudad vacía que puedes quedarte. Lo harás en la lección 3.', {c: [A(-3, -3)]})],
    sabes: ['Con un dedo mueves el mapa y con dos lo acercas o alejas.', 'Cada tropa actúa una vez por turno.', 'Explora pronto: bajo la niebla hay aldeas, recursos y rivales.']}; }},

  {id: 'ciudad', n: 'Hacer crecer tu ciudad', d: 'Ganar ★, recoger recursos y subir de nivel', ic: () => cvCity({l: 3, wall: 0, cap: 0}, YO), hace: h => {
    h.escena({estrellas: 5, monta: m => { m.pon(-1, 0, 'campo', 'fruta'); m.pon(0, -1, 'campo', 'fruta'); m.pon(1, 1, 'bosque'); m.pon(1, -1, 'bosque', 'animal'); m.tropa(-1, -1, 0, gal); }});
    const C = A(0, 0), fr = [A(-1, 0), A(0, -1)], quedan = () => fr.filter(t => h.s.res[t]), cap = () => h.s.cities[0];
    return {pasos: [
      h.charla('Las ★ son tu dinero: con ellas pagas tropas, edificios y tecnologías.', {el: () => K.sitio.marcador()}),
      {ok: () => h.me.tile === C && !h.me.sel, ve: () => ({t: 'Salen de tus ciudades. Toca tu capital.', c: [C]})},
      h.charla('Aquí ves las ★ que da por turno, su población y cuántas tropas tiene.', {el: () => K.sitio.panel(), mas: 'De izquierda a derecha: ★ por turno, población que lleva para subir de nivel y, con el casco, tropas que tiene y cuántas le caben.'}),
      {ok: () => quedan().length < 2, deja: q => q[0] === 'B' && q[2] === 'fruta', ve: () => h.obra(quedan(), 'Recoger fruta', 'Para que crezca necesita población, y la fruta la da. Toca una de las dos.', {mas: 'Solo puedes recoger lo que está dentro de la línea de puntos: es el territorio de tu ciudad.'}), bien: 'Mira la barra bajo la ciudad: ha subido.'},
      {ok: () => cap().l > 1, deja: q => q[0] === 'B' && q[2] === 'fruta', ve: () => h.obra(quedan(), 'Recoger fruta', 'Recoge la otra y llenarás la barra.')},
      h.premio(() => cap(), 0, null, 'Al subir de nivel eliges un premio. El Taller da 1 ★ más cada turno; el Explorador descubre mapa. Coge el que quieras.'),
      h.fin('Termina el turno y fíjate en tu ciudad al empezar el siguiente.'),
      h.charla(() => `Has cobrado ${G.income(h.s, 0)} ★. Cuanto más nivel tengan tus ciudades, más cobras cada turno.`, {el: () => K.sitio.marcador()})],
    sabes: ['La población llena la barra; la barra llena sube de nivel la ciudad.', 'Cada nivel da más ★ por turno y un premio a elegir.', 'Al principio, casi todas tus ★ rinden más en crecer.']}; }},

  {id: 'aldea', n: 'Conquistar ciudades vacías', d: 'Quedarte con una aldea sin perder el turno', ic: () => cvObj('aldea', YO), hace: h => {
    let a; const V = A(-3, -3); h.escena({estrellas: 2, capital: {l: 2, ws: 1}, monta: m => { a = m.tropa(-2, -2, 0, gal); m.pon(-3, -3, 'campo'); m.s.vil[V] = 1; m.pon(-4, -3, 'campo', 'fruta'); m.pon(-3, -4, 'campo', 'cultivo'); m.pon(-4, -4, 'bosque', 'animal'); m.pon(-2, -3, 'campo'); m.pon(-3, -2, 'bosque'); m.ve(-2, -2, 1); }});
    return {pasos: [
      h.mueve(a, V, 'Las aldeas no son de nadie: la primera tropa que llegue se la queda. Toca tu Galleta.', 'Ahora toca la aldea para ponerte encima.'),
      h.fin('Aún no es tuya: hay que empezar el turno encima. Termina el turno.', {mas: 'Por eso se tarda un turno en tomar cualquier ciudad, vacía o rival. Si te echan antes de que vuelva a tocarte, la pierdes.'}),
      h.charla('¿Ves la bandera? Esa tropa puede quedarse la ciudad en este turno. No la muevas: si se va, pierdes la ocasión.', {c: [V], btn: 'Entendido'}),
      h.toma(a, V, 'Fundar ciudad', 'Toca tu Galleta, la de la bandera.'),
      h.charla('¡Segunda ciudad! Las casillas de alrededor y sus recursos ya son tuyos.', {c: [V], mas: 'Cada ciudad tiene su propio territorio, su barra de población y sus tropas.'}),
      h.charla(() => `Y desde el próximo turno cobras de las dos: ${G.income(h.s, 0)} ★.`, {el: () => K.sitio.marcador()})],
    sabes: ['Ponte encima, termina el turno y fúndala al empezar el siguiente.', 'La bandera dorada te dice quién puede tomar una ciudad ahora mismo.', 'Las aldeas son lo primero que hay que buscar: quien tiene más ciudades cobra más.']}; }},

  {id: 'tec', n: 'Investigar tecnologías', d: 'Abrir el árbol, aprender algo y usarlo', ic: () => cvObj('granja', YO), hace: h => {
    const X = A(-1, -1); h.escena({estrellas: 13, capital: {l: 2, ws: 1}, monta: m => { m.pon(-1, -1, 'campo', 'cultivo'); m.pon(1, 0, 'campo', 'cultivo'); m.pon(-1, 0, 'bosque', 'animal'); m.tropa(0, -2, 0, gal); }});
    const tec = 'agricultura', nom = G.tinfo(YO, tec).n;
    return {pasos: [
      h.charla('Tienes un campo con cultivo, pero aún no sabes qué hacer con él.', {c: [X]}),
      {ok: () => h.s.players[0].tech.includes(tec), sal: () => K.sitio.cierraArbol(), deja: q => q[0] === 'R' && q[1] === tec, mal: () => `Ahora mismo te conviene ${nom}.`, bien: `¡Ya sabes ${nom}!`,
        ve: () => !K.sitio.arbolAbierto() ? {t: 'Para eso están las tecnologías. Abre el árbol.', el: K.sitio.tec()} : K.sitio.investigar(tec) ? {t: 'Aquí ves lo que trae y lo que cuesta. Pulsa «Investigar».', el: K.sitio.investigar(tec), ab: 1} : {t: `Se empieza por el centro y cada una abre la siguiente. Toca «${nom}».`, el: K.sitio.nodo(tec), arbol: 1, mas: 'Cuanto más lejos del centro, más cara. Las que llevan una estrella amarilla le vienen bien a tu tribu.'}},
      {ok: () => h.s.imp[X] === 'granja', deja: q => q[0] === 'B' && q[1] === X && q[2] === 'granja', ve: () => h.obra([X], 'Granja', 'Ahora sí puedes construir una granja. Toca el cultivo.'), bien: '+2 de población de una vez.'},
      h.charla('Con cada ciudad nueva las tecnologías se encarecen. Investiga lo que vayas a usar ya, no por coleccionar.', {el: () => K.sitio.tec()})],
    sabes: ['El juego no te ofrece nada que no hayas investigado.', 'Cada tecnología trae tropas, edificios o recursos nuevos.', 'Mira qué tienes cerca y elige según eso: cultivos, animales, peces o montañas.']}; }},

  {id: 'tropas', n: 'Invertir en tropas', d: 'Entrenar, elegir bien y cuánto gastar', ic: () => cvUnit('arquero', YO), hace: h => {
    let a; const C = A(0, 0); h.escena({estrellas: 8, capital: {l: 2, ws: 1}, tec: ['caza', 'arqueria', 'estrategia'], monta: m => { a = m.tropa(0, 0, 0, gal); m.pon(1, 1, 'bosque'); }});
    const mia = k => h.s.units.find(u => u.o === 0 && u.k === k), def = 'gominola';
    return {pasos: [
      h.mueve(a, A(-1, -1), 'Las tropas se entrenan en las ciudades, pero la tuya está ocupada. Toca tu Galleta.', 'Sácala a la casilla que brilla.', {mas: 'En cada casilla cabe una sola tropa, y las nuevas aparecen encima de la ciudad.'}),
      h.entrena(C, 'arquero', 'Ahora toca tu capital: abajo salen las tropas que sabes entrenar.', {mas: 'Cada tropa sirve para una cosa. La Galleta vale para todo, el Arquero dispara a dos casillas pero aguanta poco y la Gominola apenas pega, pero resiste muchísimo.'}),
      h.fin('Las tropas nuevas no actúan hasta el turno siguiente. Termina el turno.'),
      h.mueve(() => mia('arquero').id, A(-1, 0), 'Tu Arquero ya puede salir. Tócalo.', 'Déjalo detrás de la Galleta: es quien aguanta los golpes.'),
      h.entrena(C, def, `Con la ciudad libre, entrena una ${U[def].n}: se queda dentro y la defiende.`),
      h.charla(() => `Ciudad llena: el casco marca ${G.support(h.s, h.s.cities[0])} de ${G.capacity(h.s.cities[0])} tropas. Cada vez que suba de nivel, le cabrá una más.`, {ini: () => { h.me.sel = null; h.me.tile = C; K.ui(); }, el: () => K.sitio.tropas(), mas: 'También ganas sitio con cada ciudad nueva. Y si pierdes una tropa, su hueco queda libre para entrenar otra.'}),
      h.charla('¿Cuánto gastar en tropas? Sin rivales a la vista, lo justo para explorar y tomar aldeas. En cuanto aparezca uno, una buena defensa y luego el ataque.')],
    sabes: ['Ciudad libre + ★ = tropa nueva, que actúa al turno siguiente.', 'Cada ciudad tiene un límite de tropas, que crece con su nivel. Lo ves junto al casco.', 'Mezcla: quien aguanta delante, quien dispara detrás y alguien en casa.']}; }},

  {id: 'combate', n: 'Combatir', d: 'Leer los números, pegar sin que te peguen y curarte', ic: () => cvUnit('guerrero', ELLOS), hace: h => {
    let a, q, e1, e2; const R = A(-2, -2), R2 = A(-3, -3); h.escena({estrellas: 2, capital: {l: 2, ws: 1}, tec: ['caza', 'arqueria'], encuentro: 1, monta: m => { a = m.tropa(-1, -1, 0, gal); q = m.tropa(0, -1, 0, 'arquero'); e1 = m.tropa(-2, -2, 1, 'guerrero'); e2 = m.tropa(-4, -4, 1, 'guerrero'); for (const [x, y] of [[-2, -2], [-3, -3], [-4, -4], [-1, -2], [-2, -1]]) m.pon(x, y, 'campo'); m.s.players[1].stars = 0; }});
    return {rival: () => h.s.turn === 0 ? [['M', e2, R2], ['A', e2, R], ['E']] : [['E']], pasos: [
      {ok: () => h.me.sel === a, ve: () => ({t: '¡Un rival! Antes de pegar, mira qué pasaría. Toca tu Galleta.', c: [A(-1, -1)]})},
      h.charla(() => { const r = G.calc(h.s, h.u(a), h.u(e1)); return `El número rojo: le quitarías ${r.dmg}, pero él te devuelve el golpe y pierdes ${r.ret}. Hay una forma mejor.`; }, {c: [R], ini: () => { h.me.sel = a; h.me.tile = A(-1, -1); K.ui(); }, mas: 'Cada tropa tiene vida, ataque y defensa. Cuanto más herida está, menos pega y menos aguanta.'}),
      h.ataca(q, R, 'Empieza por el Arquero: dispara desde lejos y no le pueden responder. Tócalo.', 'Toca al rival para disparar.', {bien: 'Sin un rasguño.'}),
      h.ataca(a, R, 'Está herido. Remátalo con la Galleta.', 'Si pone «Muere», no hay golpe de vuelta. Toca al rival.', {bien: 'Al vencer cuerpo a cuerpo, tu tropa avanza a su casilla.'}),
      h.fin('Los dos han actuado ya. Termina el turno.'),
      h.mueve(q, A(-1, -1), 'Había otro y ha pegado a tu Galleta. Toca el Arquero.', 'Acércalo primero: casi todas las tropas pueden moverse y atacar en el mismo turno.'),
      h.ataca(q, R2, 'Toca el Arquero otra vez.', 'Y ahora dispara.'),
      {ok: () => h.u(a).hp > 5 || h.u(a).at, deja: z => z[0] === 'H' && z[1] === a, ve: () => h.boton(a, 'Descansar', 'Tu Galleta está herida. Si no se mueve ni ataca, puede descansar. Tócala.', 'Pulsa «Descansar».'), mal: () => 'Si la mueves no podrá descansar este turno.', bien: 'Recupera 2 de vida, o 4 si descansa en tu territorio.'},
      h.charla('Dentro de una ciudad tuya, tus tropas defienden mucho mejor. Y si tiene muralla, casi no hay quien las saque.', {c: [A(0, 0)]})],
    sabes: ['Toca tu tropa y lee el número rojo antes de atacar.', 'Primero quien dispara, después quien remata.', 'Retira a los heridos y déjalos descansar en tu territorio.']}; }},

  {id: 'conquista', n: 'Conquistar una ciudad rival', d: 'Vencer al defensor, entrar y quedártela', ic: () => cvCity({l: 3, wall: 0, cap: -1}, ELLOS), hace: h => {
    let a, q, e, c; const V = A(-3, -3); h.escena({estrellas: 3, capital: {l: 3, ws: 1}, tec: ['caza', 'arqueria'], monta: m => { a = m.tropa(-2, -2, 0, gal); q = m.tropa(-1, -2, 0, 'arquero'); for (const [x, y] of [[-2, -2], [-1, -2], [-2, -1], [-2, -3], [-3, -2]]) m.pon(x, y, 'campo'); m.pon(-4, -3, 'campo', 'cultivo'); m.pon(-3, -4, 'campo', 'fruta'); c = m.ciudad(-3, -3, 1, 2); e = m.tropa(-3, -3, 1, 'guerrero', 6); m.ve(-3, -3, 1); }});
    return {pasos: [
      h.charla('Esa ciudad es de tu rival. Para tomarla hay que vencer a quien la defiende y ponerse encima.', {c: [V], mas: 'Dentro de la ciudad el defensor aguanta la mitad más de lo normal. Por eso conviene llegar con varias tropas, no de una en una.'}),
      h.ataca(q, V, 'Ablanda al defensor con el Arquero. Tócalo.', 'Dispara a la ciudad.'),
      h.ataca(a, V, 'Casi está. Toca tu Galleta.', 'Remátalo y entrarás en la ciudad.', {bien: '¡Estás dentro!'}),
      h.fin('Igual que con la aldea: hay que aguantar encima hasta tu próximo turno. Termina.', {mas: 'Mientras estés encima, tu rival no cobra de esa ciudad ni puede entrenar en ella. Pero sí puede venir a echarte.'}),
      h.charla('Ahí está la bandera. Ya sabes lo que significa: esa tropa no se mueve.', {c: [V], btn: 'Entendido'}),
      h.toma(a, V, 'Tomar ciudad', 'Toca tu Galleta, la de la bandera.'),
      h.charla(() => `${c.n} es tuya, con su nivel y sus tierras. Tú cobras más y él cobra menos: por eso vale tanto.`, {c: [V], mas: 'Si un rival se queda sin ciudades, queda eliminado y todas sus tropas desaparecen.'})],
    sabes: ['Vence al defensor, entra, aguanta un turno y toma la ciudad.', 'Con una tropa encima, esa ciudad ya no da ★ a su dueño.', 'Deja a alguien dentro: lo que has tomado tú te lo pueden volver a tomar.']}; }},

  {id: 'gigante', n: 'Sacar un gigante', d: 'Conseguirlo, moverlo y arrasar con él', ic: () => cvUnit('tarta', YO), hace: h => {
    let e1, e2, e3, V = A(-3, -3), c; const C = A(0, 0), fr = [A(-1, 0), A(0, -1)], quedan = () => fr.filter(t => h.s.res[t]), cap = () => h.s.cities[0], T = () => h.s.units.find(u => u.k === 'tarta'), n = U.tarta.n;
    h.escena({estrellas: 6, capital: {l: 4, pop: 3, ws: 1, big: 1}, tec: ['agricultura'], monta: m => { m.pon(-1, 0, 'campo', 'fruta'); m.pon(0, -1, 'campo', 'fruta'); m.pon(1, 0, 'campo'); m.pon(0, 1, 'campo'); m.pon(1, 1, 'campo'); for (const t of [[1, 0], [0, 1], [1, 1]]) { m.s.imp[m.at(...t)] = 'granja'; m.s.lvl[m.at(...t)] = 1; } for (const [x, y] of [[-1, -1], [-2, -2], [-3, -3], [-1, -2], [-2, -1], [-2, -3], [-3, -2]]) m.pon(x, y, 'campo'); m.tropa(1, -1, 0, gal); m.pon(1, -1, 'campo'); c = m.ciudad(-3, -3, 1, 2); e3 = m.tropa(-3, -3, 1, 'guerrero'); e1 = m.tropa(-2, -2, 1, 'guerrero'); e2 = m.tropa(-2, -3, 1, 'guerrero'); m.ve(-3, -3, 1); }});
    return {rival: () => h.s.turn === 0 ? [['M', e1, A(-1, -1)], ['A', e1, C], ['M', e2, A(-1, -2)], ['E']] : [['E']], pasos: [
      h.charla(() => `Tu capital es de nivel ${cap().l}. Al llegar al 5, y en cada nivel desde ahí, puedes pedir un gigante gratis.`, {c: [C], mas: 'Por eso merece la pena concentrar los recursos en una ciudad en vez de repartirlos.'}),
      {ok: () => cap().l > 4, deja: q => q[0] === 'B' && q[2] === 'fruta', ve: () => h.obra(quedan(), 'Recoger fruta', quedan().length > 1 ? 'Le faltan 2 de población. Recoge la fruta.' : 'Una más y llegas.')},
      h.premio(() => cap(), 1, () => `El Parque también es buen premio, pero hoy toca la ${n}.`, `El Parque da 1 ★ más por turno y puntos. La ${n} es tu gigante: elígela.`),
      h.charla(() => `${U.tarta.hp} de vida, cuando una Galleta tiene ${U[gal].hp}. No se puede entrenar: solo sale así.`, {c: [C]}),
      h.fin('Como cualquier tropa nueva, actúa al turno siguiente. Y los rivales ya vienen… Termina el turno.', {bien: '¡Te ha atacado y ha caído él solo!'}),
      h.charla(() => `Le ha quitado ${U.tarta.hp - T().hp} a tu ${n}, y el golpe de vuelta ha acabado con él.`, {c: [C]}),
      h.mueve(() => T().id, A(-1, -1), `Queda otro. Toca tu ${n}.`, 'Anda despacio, una casilla, y no puede pegar en el turno en que se mueve. Llévala hacia él.', {mas: 'Los gigantes pegan o andan, pero no las dos cosas. Piensa un turno por delante y acompáñalos con tropas pequeñas.'}),
      h.salto('El resto del camino es igual: avanzar, pegar y descansar si te han herido.', 'Pasar 2 turnos', () => { const t = T(); h.s.units = h.s.units.filter(u => u.id !== e2); t.t = A(-2, -2); t.mv = t.at = 0; t.hp = t.mx; h.mira(-2, -2, 1); }),
      h.ataca(() => T().id, V, `Ya estás a las puertas de ${c.n}. Toca tu ${n}.`, 'El defensor está en su ciudad, a tope de vida. Da igual: «Muere».', {bien: 'Y de un solo golpe estás dentro.'}),
      h.fin('Los gigantes también toman ciudades. Aguanta encima: termina el turno.'),
      h.toma(() => T().id, V, 'Tomar ciudad', 'Bandera lista. Toca tu gigante.')],
    sabes: ['Desde el nivel 5, cada subida de una ciudad te ofrece un gigante.', 'Aguanta y pega como nadie, pero o anda o ataca.', 'Cuando veas venir uno, únete varias tropas contra él: entre todas cae.']}; }},

  {id: 'mar', n: 'Navegar', d: 'Construir un puerto y cruzar a una isla', ic: () => cvObj('puerto', YO), hace: h => {
    let a; const P = A(-1, -1), V = A(-4, -4), O = A(-3, -3); h.escena({estrellas: 7, capital: {l: 2, ws: 1}, tec: ['pesca'], monta: m => { for (let y = -7; y < 8; y++) for (let x = -7; x < 8; x++) if (A(x, y) >= 0 && A(x, y) < N * N && CX + x < N && x + y < -1 && Math.abs(x - y) < 7) m.pon(x, y, D.H(A(x, y)) > .8 ? 'agua' : 'agua', D.H(A(x, y) + 3) > .84 ? 'pez' : ''); for (const [x, y] of [[-4, -4], [-5, -4], [-4, -5], [-5, -5], [-5, -3], [-3, -5]]) m.pon(x, y, 'campo'); m.pon(-5, -4, 'campo', 'fruta'); m.pon(-5, -5, 'bosque'); m.pon(-1, -1, 'agua'); m.pon(-2, -2, 'agua'); m.pon(-3, -3, 'agua'); m.pon(-1, 0, 'campo'); m.pon(0, -1, 'campo'); m.s.vil[V] = 1; a = m.tropa(-1, 0, 0, gal); m.ve(-2, -2, 1); m.ve(-4, -4, 1); }});
    return {pasos: [
      h.charla('Hay una aldea en esa isla, pero tus tropas no saben nadar.', {c: [V]}),
      {ok: () => h.s.imp[P] === 'puerto', deja: q => q[0] === 'B' && q[1] === P && q[2] === 'puerto', ve: () => h.obra([P], 'Puerto', 'Con la tecnología Pesca puedes construir un puerto. Toca el agua junto a tu ciudad.'), bien: 'Además, da población a tu ciudad.'},
      h.mueve(a, P, 'Toca tu Galleta.', 'Métela en el puerto y se subirá a una balsa.', {bien: '¡A bordo!'}),
      h.fin('Embarcar gasta el turno. Termina.'),
      h.mueve(a, O, 'Por el agua se va más rápido: dos casillas. Toca la balsa.', 'Cruza hasta la casilla que brilla.', {mas: 'La balsa casi no se defiende y no ataca. Investigando Vela, Embestida o Navegación puedes convertirla en un barco de guerra.'}),
      h.fin('Un turno más y llegas.'),
      h.mueve(a, V, 'Toca la balsa.', 'Desembarca encima de la aldea.', {bien: 'Al pisar tierra deja la balsa.'}),
      h.fin('Ya sabes lo que toca: aguantar encima hasta el próximo turno.'),
      h.toma(a, V, 'Fundar ciudad', 'Bandera lista. Toca tu Galleta.')],
    sabes: ['Pesca → puerto → balsa: así cruza cualquier tropa.', 'Embarcar y desembarcar acaban el movimiento de ese turno.', 'En mapas de islas, quien navega antes se queda con las aldeas.']}; }},

  {id: 'reto', n: 'Ahora, tú', d: 'Sin flechas: crece y toma la ciudad rival', ic: () => cvCity({l: 5, wall: 1, cap: 0}, YO), hace: h => {
    let a, c; const V = A(-3, 0), R = A(-4, -4); h.escena({estrellas: 8, limite: 99, monta: m => { for (let y = -5; y < 2; y++) for (let x = -5; x < 2; x++) if (m.s.terr[m.at(x, y)] === 'monte') m.pon(x, y, 'campo'); a = m.tropa(0, 0, 0, gal); m.pon(-1, 0, 'campo', 'fruta'); m.pon(0, -1, 'campo', 'fruta'); m.pon(1, 0, 'campo', 'cultivo'); m.pon(1, -1, 'bosque', 'animal'); m.pon(-1, 1, 'bosque', 'animal'); m.pon(-3, 0, 'campo'); m.pon(-4, 0, 'campo', 'fruta'); m.pon(-3, 1, 'campo', 'cultivo'); m.pon(-2, 0, 'campo'); m.pon(-2, -2, 'campo'); m.pon(-3, -3, 'campo'); m.s.vil[V] = 1; c = m.ciudad(-4, -4, 1, 1); m.tropa(-4, -4, 1, 'guerrero'); m.ve(-2, 0, 1); m.ve(-4, -4, 1); }});
    /* el rival se queda en su ciudad: responde si te acercas y repone al defensor cada tres turnos */
    const rival = () => { const o = [], z = G.clone(h.s), hace = x => { if (!G.apply(z, x, [])) o.push(x); }; z.players[1].stars = z.turn % 3 === 2 ? 2 : 0; if (z.turn % 3 === 2) h.s.players[1].stars = 2; else h.s.players[1].stars = 0;
      for (const u of z.units.filter(u => u.o === 1)) { const L = G.targets(z, u).map(t => G.unitAt(z, t)).sort((p, q) => p.hp - q.hp); if (L.length) hace(['A', u.id, L[0].t]); else if (u.t !== R && !G.unitAt(z, R) && G.moves(z, u).includes(R)) hace(['M', u.id, R]); }
      const k = z.cities[c.id]; if (k.o === 1 && !G.unitAt(z, R)) hace(['T', c.id, 'guerrero']); o.push(['E']); return o; };
    const y = () => h.s.players[0], mias = () => h.s.units.filter(u => u.o === 0), metas = [['Capital a nivel 2', () => h.s.cities[0].l > 1], ['Funda en la aldea', () => h.s.cities.some(q => q.t === V && q.o === 0)], ['Investiga algo', () => y().tech.length > 1], ['Reúne 4 tropas', () => mias().length > 3], ['Toma la ciudad rival', () => h.s.cities[c.id].o === 0]], hechas = metas.map(() => 0);
    /* la pista mira la partida y dice lo más urgente */
    const pista = () => { const s = h.s, M = mias(), f = G.within(tp, A(0, 0), 1).concat(G.within(tp, V, 1)).filter(t => G.ownerOf(s, t) === 0 && s.res[t] === 'fruta'), d = (u, t) => tp.d(u.t, t), cerca = (L, t) => L.slice().sort((p, q) => d(p, t) - d(q, t))[0], libres = M.filter(u => G.moves(s, u).length), toma = M.find(u => G.canCapture(s, u)), ciu = G.citiesOf(s, 0).find(q => !G.unitAt(s, q.t) && G.support(s, q) < G.capacity(q));
      if (toma) return {t: 'La tropa de la bandera puede tomar la ciudad. Tócala y pulsa su botón, sin moverla.', c: [toma.t]};
      const at1 = M.find(u => G.targets(s, u).some(t => G.calc(s, u, G.unitAt(s, t)).kill)) || (M.filter(u => d(u, R) < 3).length > 2 ? M.find(u => G.targets(s, u).length) : null); if (at1) return G.targets(s, at1).some(t => G.calc(s, at1, G.unitAt(s, t)).kill) ? {t: 'Esta tropa puede rematar a un rival. Tócala.', c: [at1.t]} : {t: 'Estáis juntos frente a la ciudad: es el momento de atacar.', c: [at1.t]};
      if (!hechas[1] && !M.some(u => u.t === V) && libres.length) return {t: 'Hay una aldea vacía. Lleva una tropa encima.', c: [cerca(libres, V).t, V]};
      if (f.length && y().stars >= 2) return {t: 'Tienes fruta sin recoger: dos frutas suben de nivel la ciudad.', c: [f[0]]};
      if (ciu && y().stars >= 2 && M.length < 5) return {t: 'Tienes ★ y sitio en la ciudad. Entrena una tropa.', c: [ciu.t]};
      if (ciu === undefined && y().stars >= 2) { const q = G.citiesOf(s, 0).map(z => G.unitAt(s, z.t)).find(u => u && G.moves(s, u).length && G.support(s, G.cityAt(s, u.t)) < G.capacity(G.cityAt(s, u.t))); if (q) return {t: 'La ciudad está ocupada. Saca a esta tropa y podrás entrenar otra.', c: [q.t]}; }
      if (!hechas[2] && G.techCost(s, 0, 'caza') <= y().stars) return {t: 'Te llega para investigar. Caza te deja cazar animales y abre los arqueros.', el: K.sitio.tec()};
      if (hechas[1] && libres.length && M.length > 2) return {t: 'Acerca tus tropas a la ciudad rival, mejor juntas que de una en una.', c: [cerca(libres, R).t, R]};
      return {t: 'No te queda nada urgente. Termina el turno y cobra tus ★.', el: K.sitio.fin()}; };
    return {rival, libre: 1, pista, metas, hechas, pasos: [h.charla(() => `Te toca a ti. Crece, quédate la aldea y toma ${c.n}, la ciudad rival. Si te atascas, pide una pista.`, {c: [R], btn: '¡Vamos!'}), {libre: 1, ok: () => metas[4][1](), deja: () => true, ve: () => ({t: ''})}],
    sabes: ['Crecer, expandirte, investigar y atacar: una partida es esto mismo, con más mapa.', 'Se gana con más puntos al llegar al turno 30, o siendo el último en pie.', 'Si dudas con algo, tócalo y pulsa la «i».']}; }}];

/* ---------- Motor ---------- */
const hechas = () => store.get('lecciones', []), caja = $('tuto'), carta = $('escuela'), dedo = $('dedo'), gesto = $('gesto'); let alSalir = null, para = null;
const lista = (id, L) => { const e = carta.querySelector(id); L.forEach(c => e.append(c)); };

function empieza(i) {
  const L = LEC[i]; let sc = null, me = null; carta.hidden = true; if (para) para(); K.leave();
  const u = id => G.unit(me.s, typeof id === 'function' ? id() : id), id = x => typeof x === 'function' ? x() : x, mov = {M: 1, A: 1, W: 1, X: 1};
  const h = {get s() { return me ? me.s : sc; }, get me() { return me; }, u, escena: o => { sc = escena(o); }, mira: (x, y, r) => { for (const t of G.within(tp, at(x, y), r)) me.s.players[0].ex[t] = 1; },
    charla: (t, o = {}) => ({...o, tipo: 'charla', hecho: 0, ok() { return this.hecho; }, deja: () => false, ve: () => ({t: id(t), mas: o.mas, c: o.c, el: o.el && o.el(), btn: o.btn || 'Seguir'})}),
    salto: (t, btn, f) => ({tipo: 'charla', hecho: 0, ok() { return this.hecho; }, deja: () => false, sal: () => { f(); me.sel = null; me.tile = -1; K.ui(); K.funde(); }, ve: () => ({t, btn})}),
    mueve: (q, a, t1, t2, o = {}) => ({...o, ok: () => u(q).t === a, deja: z => z[0] === 'M' && z[1] === id(q) && z[2] === a, mal: z => z[0] === 'M' && z[1] === id(q) ? 'Hoy vamos a la casilla que brilla.' : '', ve: () => me.sel === id(q) ? {t: t2, c: [a], mas: o.mas} : {t: t1, c: [u(q).t], mas: o.mas}}),
    ataca: (q, a, t1, t2, o = {}) => { let n0 = null; const hp = () => { const v = G.unitAt(me.s, a); return v && v.o === 1 ? v.hp : 0; }; return {...o, ini: () => { n0 = hp(); }, ok: () => hp() < n0, deja: z => z[0] === 'A' && z[1] === id(q) && z[2] === a, mal: z => z[0] === 'M' ? 'Ya la tienes a tiro: no hace falta moverla.' : '', ve: () => me.sel === id(q) ? {t: t2, c: [a], mas: o.mas} : {t: t1, c: [u(q).t], mas: o.mas}}; },
    boton: (q, b, t1, t2) => me.sel === id(q) && K.sitio.carta(b) ? {t: t2, el: K.sitio.carta(b)} : {t: t1, c: [u(q).t]},
    toma: (q, a, b, t1) => ({ok: () => G.cityAt(me.s, a) && G.cityAt(me.s, a).o === 0, deja: z => z[0] === 'C', mal: z => mov[z[0]] ? '¡Quieta! Si la mueves ahora, pierdes la ciudad.' : z[0] === 'E' ? 'Todavía no: antes quédate la ciudad.' : '', ve: () => h.boton(q, b, t1, `Pulsa «${b}».`), bien: '¡Ciudad tuya!'}),
    fin: (t, o = {}) => { let t0 = 0; return {...o, ini: () => { t0 = me.s.turn; }, ok: () => me.s.turn > t0 && me.s.cur === 0 && !me.busy, deja: z => z[0] === 'E', mal: () => 'Ese turno ya está. Pulsa «Terminar».', ve: () => ({t, el: K.sitio.fin(), mas: o.mas})}; },
    obra: (ts, b, t, o = {}) => K.sitio.confirma() ? {t: 'La ficha te cuenta qué hace y cuánto cuesta. Confirma.', el: K.sitio.confirma(), modal: 1} : ts.includes(me.tile) && !me.sel && K.sitio.carta(b) ? {t: `Pulsa «${b}».`, el: K.sitio.carta(b)} : {t, c: ts, mas: o.mas},
    entrena: (c, k, t, o = {}) => ({ok: () => { const x = G.unitAt(me.s, c); return x && x.k === k; }, deja: z => z[0] === 'T' && z[2] === k, mal: z => z[0] === 'T' ? `Buena idea, pero ahora prueba con: ${U[k].n}.` : '', ve: () => h.obra([c], U[k].n, t, o), bien: `¡${U[k].n} en camino!`}),
    premio: (c, i, mal, t) => ({ok: () => !c().pend.length, deja: z => z[0] === 'L' && (!mal || z[2] === i), mal, ve: () => ({t, modal: 1, el: mal ? K.sitio.premio(i) : null})})};
  const R = L.hace(h), P = R.pasos, pl = sc.players.map(p => ({name: p.name, tribe: p.tribe, bot: !!p.bot}));
  store.set('g.tuto', {id: 'tuto', kind: 'Lección ' + (i + 1), net: 'solo', code: '', mine: [0], pf: '', tuto: 1, vistos: R.pasos && sc.met[0].length ? {0: 1} : {}, cfg: {v: sc.v, mode: 'gloria', limit: sc.limit, N, tipo: 'pangea', duo: true, seed: 7, players: pl}, turns: [], draft: [], sent: 0, snap: sc, snapN: 0}); K.open('tuto'); store.del('open'); store.del('g.tuto'); me = K.g;
  let k = 0, listo = 0, ult = '', luz = null, quieto = performance.now(), cams = 0, pis = null, fuera = false, dicho = 0; P[0].ini && P[0].ini();
  me.tuto = {deja: a => { const p = P[k]; if (fuera || !p || listo) return false; return p.deja ? !!p.deja(a) : false; }, mal: a => { const p = P[k], t = p && p.mal && p.mal(a) || (p && p.tipo === 'charla' ? `Lee esto y pulsa «${caja.querySelector('.adel').textContent}».` : 'Primero, lo que te señala la flecha.'); K.toast(t, 2600); caja.classList.remove('no'); void caja.offsetWidth; caja.classList.add('no'); }, rival: () => R.rival ? R.rival() : [['E']]};
  const q = caja.querySelector('p'), mas = caja.querySelector('.mas'), bm = caja.querySelector('.bmas'), bs = caja.querySelector('.adel'), pr = caja.querySelector('.prog'), ul = caja.querySelector('ul');
  caja.querySelector('h4').textContent = `${i + 1}. ${L.n}`; caja.querySelector('.cara').replaceChildren(cvUnit(gal, YO)); pr.innerHTML = P.length > 1 ? P.map(() => '<i></i>').join('') : ''; ul.innerHTML = ''; 
  const apaga = () => { if (luz) luz.classList.remove('pulsa'); luz = null; dedo.hidden = true; }, acaba = () => { fuera = true; clearInterval(tic); apaga(); gesto.hidden = caja.hidden = true; if (K.g === me) me.guiaT = null; document.body.classList.remove('entuto'); para = null; }; para = acaba;
  caja.querySelector('.sale').onclick = () => { const sig = LEC[i + 1]; K.saltar(sig && sig.n, () => { acaba(); K.cierraTodo(); K.leave(); empieza(i + 1); }, () => { acaba(); K.cierraTodo(); if (alSalir) sal(alSalir); else { carta.hidden = true; K.home(); } }); };
  bs.onclick = () => { const p = P[k]; if (!p || listo) return; if (p.tipo === 'charla') p.hecho = 1; else { p.ok = () => true; } K.SON.toca('paso'); mira(); };
  bm.onclick = () => { if (P[k].libre) { pis = {...R.pista(), h: G.hash(me.s), sel: me.sel, en: performance.now()}; ult = ''; mira(); return; } mas.hidden = !mas.hidden; bm.textContent = mas.hidden ? 'Explícamelo más' : 'Menos'; mira(); };
  const pinta = (w, hecho) => { const c = k + '|' + w.t + '|' + hecho; if (c !== ult) { ult = c; quieto = performance.now(); cams = 0; q.textContent = w.t; q.hidden = !w.t; mas.textContent = w.mas || ''; mas.hidden = true; const li = !!(P[k] && P[k].libre); ul.hidden = !li || !!w.t; bm.hidden = !w.mas && !li; bm.textContent = li ? 'Dame una pista' : 'Explícamelo más'; bs.hidden = !w.btn; bs.textContent = w.btn || ''; caja.classList.toggle('bien', !!hecho); [...pr.children].forEach((e, j) => { e.className = j < k || (hecho && j === k) ? 'on' : j === k ? 'ya' : ''; }); caja.classList.remove('sal', 'no'); void caja.offsetWidth; caja.classList.add('sal'); } };
  const senala = w => { const c = w.c || null; if (JSON.stringify(c) !== JSON.stringify(me.guiaT && me.guiaT.c)) { me.guiaT = c && {c, foco: 1}; K.dirty(); } const now = performance.now(); if (c && now - cams > 1600 && !me.busy) { cams = now; encuadra(c); }
    if (luz !== (w.el || null)) { apaga(); luz = w.el || null; if (luz) { luz.classList.add('pulsa'); if (luz.closest('#cards,#mbox')) luz.scrollIntoView({block: 'nearest', inline: 'center'}); } } if (luz && luz.isConnected) { const r = luz.getBoundingClientRect(), ab = r.top < 150; dedo.hidden = !r.width; dedo.style.left = r.left + r.width / 2 + 'px'; dedo.style.top = (ab ? r.bottom + 4 : r.top - 4) + 'px'; dedo.classList.toggle('sub', ab); } else dedo.hidden = true;
    gesto.hidden = !w.gesto; if (w.gesto) gesto.className = w.gesto; };
  /* que lo señalado no quede debajo del texto ni del panel; si el jugador se pierde por el mapa, vuelve */
  const encuadra = c => { if (K.tocando()) return; const L = c.map(t => K.pos(t)), x = L.reduce((a, p) => a + p[0], 0) / L.length, y = L.reduce((a, p) => a + p[1], 0) / L.length, z = K.cam.z, px = (x - K.cam.x) * z + innerWidth / 2, py = (y - K.cam.y) * z + innerHeight / 2, r = caja.getBoundingClientRect(), lado = innerHeight <= 480, aba = innerHeight - K.sitio.pie() - 40 * z, arr = lado ? 150 : r.bottom + Math.min(122 * z, Math.max(34 * z, aba - r.bottom - 24)), izq = lado ? r.right + 50 : 56; if (px < izq || px > innerWidth - 56 || py < arr || py > aba) K.vuela(x - (lado ? (r.right / 2) / z : 0), y - ((arr + Math.max(arr, aba)) / 2 - innerHeight / 2) / z); };
  const mira = () => { if (fuera) return; if (K.sitio.saltando()) { caja.hidden = true; senala({}); return; } if (me.dead || K.g !== me) { acaba(); if ($('home').hidden === false) menu(); return; } const now = performance.now(); let p = P[k];
    if (p && !listo && p.ok()) { listo = now; if (p.sal) p.sal(); if (p.bien) dicho = now; if (p.tipo === 'charla') listo = -1e9; }
    if (listo) { const espera = me.busy || (now < (me.fxEnd || 0) + 120 && now - listo < 3500) || K.sitio.encuentro() || (p.bien && now - Math.max(listo, 0) < 1500 && listo > 0);
      if (espera) { const sg = K.sitio.encuentro(); if (sg) { const w = {t: 'Has encontrado a otra tribu. La primera vez que ves a cada una ganas ★.', el: sg}; pinta(w); senala(w); } else { pinta({t: p.bien || '¡Bien!'}, 1); senala({}); } tapa(); return; }
      listo = 0; k++; p = P[k]; if (p && p.ini) p.ini(); if (!p) { gana(); return; } }
    if (R.libre) R.metas.forEach((m, j) => { if (!R.hechas[j] && m[1]()) { R.hechas[j] = 1; K.SON.toca('conoce'); } });
    let w; const sg = K.sitio.encuentro(), xs = K.sitio.sobra(); if (me.busy) w = {t: 'Juega tu rival…'}; else if (sg) w = {t: 'Has encontrado a otra tribu. La primera vez que ves a cada una ganas ★.', el: sg}; else { w = p.ve(); if (p.libre) { if (pis && (pis.h !== G.hash(me.s) || now - pis.en > 9000 || K.sitio.hayVentana() || K.sitio.arbolAbierto())) pis = null; if (pis) w = {...w, t: pis.t, c: me.sel === pis.sel ? pis.c : null, el: pis.el}; const c = R.hechas.join(); if (ul.dataset.k !== c) { ul.dataset.k = c; ul.innerHTML = R.metas.map((m, j) => `<li class="${R.hechas[j] ? 'on' : ''}">${m[0]}</li>`).join(''); } }
      else if (xs && !w.modal) w = {t: 'Cierra esta ventana para seguir.', el: xs}; else if (K.sitio.arbolAbierto() && !w.arbol && !w.ab) w = {t: 'Cierra el árbol para volver al mapa.', el: K.sitio.cierra(), ab: 1}; }
    pinta(w); tapa(w); senala(w); bm.classList.toggle('late', !bm.hidden && mas.hidden && now - quieto > 14000); };
  /* en el reto, con una ventana o el árbol abiertos la lista estorba */
  const tapa = (w = {}) => { caja.hidden = !!(R.libre && P[k] && P[k].libre && (K.sitio.hayVentana() || K.sitio.arbolAbierto())); caja.classList.toggle('abajo', !!w.arbol); document.documentElement.style.setProperty('--tb', caja.getBoundingClientRect().bottom + 'px'); };
  const gana = () => { acaba(); K.cierraTodo(); const H = hechas(); if (!H.includes(L.id)) store.set('lecciones', [...H, L.id]); K.SON.toca('gana'); const sig = LEC[i + 1], todo = LEC.every(x => hechas().includes(x.id));
    abre(`<div class="hoja"><div class="foto"></div><h2>${sig ? '¡Lección superada!' : '¡Ya sabes jugar!'}</h2><h3>Quédate con esto</h3><ol>${R.sabes.map(t => `<li>${t}</li>`).join('')}</ol>${sig ? `<button class="blq ro" id="eSig"><small>Siguiente lección</small>${sig.n}</button>` : `<button class="blq ro" id="eJue">${alSalir ? 'Elegir mi tribu' : 'Jugar contra bots fáciles'}</button>`}<button class="blq" id="eLis">${todo || sig ? 'Ver las lecciones' : 'Ver las que me faltan'}</button></div>`);
    lista('.foto', [L.ic()]); if (sig) $('eSig').onclick = () => empieza(i + 1); else $('eJue').onclick = () => sal(alSalir || K.bots); $('eLis').onclick = () => { K.leave(); menu(); }; };
  document.body.classList.add('entuto'); const tic = setInterval(mira, 110); mira(); }

/* ---------- Pantallas ---------- */
const abre = html => { carta.innerHTML = html; carta.hidden = false; carta.scrollTop = 0; };
const sal = f => { const x = f; alSalir = null; carta.hidden = true; if (K.g) K.leave(); store.set('tutoHecho', 1); x(); };
function menu() { const H = hechas(), j = LEC.findIndex(x => !H.includes(x.id)), prox = j < 0 ? -1 : j; K.show('home'); K.musica();
  abre(`<div class="aula"><header><button class="blq cua" id="eX" aria-label="Volver"><svg viewBox="0 0 24 24"><path d="M15.500 3L18 5.500 11.500 12l6.500 6.500-2.500 2.500-9-9z"/></svg></button><h2>Aprende a jugar</h2><b>${H.length}/${LEC.length}</b></header><p>${j < 0 ? 'Las tienes todas. Repite la que quieras.' : H.length ? 'Sigue por donde ibas o salta a la que te interese.' : 'Lecciones cortas, jugando de verdad. Hazlas seguidas o ve a la que te interese.'}</p>${alSalir ? '<button class="blq" id="eJug">Dejarlo y empezar a jugar</button>' : ''}<div class="lecs">${LEC.map((x, n) => `<button class="blq${n === prox ? ' ro' : ''}${H.includes(x.id) ? ' ok' : ''}" data-l="${n}"><span class="ic"></span><span><b>${n + 1}. ${x.n}</b><small>${x.d}</small></span>${H.includes(x.id) ? '<svg viewBox="0 0 24 24" aria-label="Hecha"><path d="M9.300 20.500L1.500 12.600l3-3 4.800 4.900L19.500 3.500l3 3z"/></svg>' : ''}</button>`).join('')}</div></div>`);
  carta.querySelectorAll('[data-l]').forEach(b => { b.querySelector('.ic').append(LEC[b.dataset.l].ic()); b.onclick = () => empieza(+b.dataset.l); });
  $('eX').onclick = () => { if (alSalir) sal(alSalir); else { carta.hidden = true; K.home(); } }; if ($('eJug')) $('eJug').onclick = () => sal(alSalir); }
return {menu: () => { alSalir = null; menu(); }, nuevo: f => { alSalir = f; empieza(0); }, empieza, n: LEC.length, LEC, atras: () => { if (carta.hidden) return false; $(carta.querySelector('#eX') ? 'eX' : 'eLis').click(); return true; }};
};
