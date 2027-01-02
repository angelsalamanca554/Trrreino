/* Prolitopia: el test que dice qué tribu va contigo. Cada respuesta suma rasgos y gana la tribu cuyo reparto se parece más.
   AJUSTE iguala las tribus: contestando al azar, todas salen más o menos las mismas veces (herramientas/equilibrio/test.cjs lo calcula) */
(function (root) {
'use strict';
const T = {};
/* A atacar · E paciencia y ahorro · P planear · V moverse rápido · D aguantar · T trucos · M mar y explorar · C alegría · G ir en grupo · I inventar · R arriesgar · N naturaleza */
T.PREG = [
  ['Es sábado y no tienes ningún plan. ¿Qué haces?', ['Llamo a todo el mundo hasta juntar un grupo', {G: 2, C: 1}], ['Salgo sin rumbo, a ver qué encuentro', {M: 2, V: 1}], ['Me pongo con algo que tengo a medias', {I: 2, P: 1}], ['Nada, que para eso es sábado', {D: 1, E: 1, N: 1}]],
  ['En los juegos de mesa, ¿quién eres?', ['Quien ataca primero', {A: 2, R: 1}], ['Quien no molesta a nadie hasta que ya ha ganado', {E: 2, P: 1}], ['Quien siempre se guarda una carta', {T: 2, R: 1}], ['Quien se lo pasa bien aunque pierda', {C: 2, D: 1}]],
  ['Te toca montar un mueble.', ['Leo las instrucciones enteras antes de empezar', {P: 2, E: 1}], ['Empiezo, y ya veremos qué piezas sobran', {R: 1, C: 1, V: 1}], ['Seguro que hay una forma mejor de montarlo', {I: 2, T: 1}], ['Entre varios: uno sujeta y otro atornilla', {G: 2, D: 1}]],
  ['Tu rival tiene un ejército más grande que el tuyo.', ['Le ataco antes de que crezca más', {A: 2, R: 2}], ['Me encierro y que se estrelle contra mí', {D: 3}], ['Lo rodeo y voy a por sus ciudades', {V: 2, M: 1}], ['Le preparo una trampa', {T: 2, P: 1}]],
  ['Tienes diez estrellas para gastar.', ['Tropas, todas las que salgan', {A: 1, G: 2}], ['Un edificio que se pague solo dentro de unos turnos', {E: 2, P: 1}], ['Una tecnología nueva, a ver qué trae', {I: 2, M: 1}], ['Lo que me haga falta ahora mismo', {V: 2, R: 1}]],
  ['¿Dónde te irías a vivir?', ['A una casa frente al mar', {M: 3}], ['A una cabaña en el bosque', {N: 3}], ['Al centro de una ciudad enorme', {G: 1, I: 1, C: 1}], ['A lo alto de una montaña nevada', {D: 1, E: 2}]],
  ['¿Qué es lo que más te gusta de una partida?', ['Una jugada que nadie ha visto venir', {T: 2, C: 1}], ['Que cada edificio encaje en su sitio', {P: 3}], ['Tomar una ciudad detrás de otra', {A: 3}], ['Ver cómo crecen mis ahorros', {E: 3}]],
  ['El plan se tuerce a última hora.', ['Cambio de idea sobre la marcha', {V: 2, I: 1}], ['Sacrifico lo que haga falta para salvar lo importante', {R: 3}], ['Aguanto, que ya se arreglará', {D: 2, N: 1}], ['Me río y ya tengo algo que contar', {C: 3}]],
  ['Elige un superpoder.', ['Ser invisible', {T: 3}], ['Respirar bajo el agua', {M: 3}], ['Hablar con los animales', {N: 3}], ['Otra oportunidad cada vez que algo sale mal', {D: 2, C: 1}]],
  ['¿Cuánto has jugado a algo parecido?', ['Nunca', {}, -2], ['Alguna vez', {}, -1], ['Bastante', {}, 1], ['Me sé Polytopia de memoria', {}, 2]]
];
/* rasgos de cada tribu y lo que se le dice a quien le sale */
T.TRIB = {
  marea: [{M: 3, E: 2, V: 1, G: 1}, 'Ves el mar como un camino, no como una frontera. Con Marea tus tropas embarcan desde cualquier costa y cada puerto te hace ganar más.'],
  colmillo: [{A: 3, G: 2, N: 1}, 'Prefieres pegar primero y en grupo. Con Colmillo cada tropa que tumbas te paga, así que atacar es tu forma de crecer.'],
  vispera: [{R: 3, T: 1, A: 1}, 'Tomas decisiones difíciles sin que te tiemble la mano. Con Víspera sacrificas tropas para que tus ciudades crezcan, y recuperas vida golpeando.'],
  aurea: [{P: 3, E: 1, D: 1, G: 1}, 'Te gusta que todo esté ordenado y conectado. Con Áurea unes tus ciudades con caminos y cobras por cada una.'],
  abaco: [{I: 3, P: 2}, 'Siempre hay una manera mejor de hacerlo y tú la buscas. Con Ábaco investigar te sale más barato y cada invento te da dinero.'],
  cefira: [{E: 3, V: 1, M: 1}, 'Sabes esperar. Con Céfira empiezas despacio, tus templos valen más cada turno y al final de la partida no hay quien te siga.'],
  musgo: [{D: 2, E: 3, N: 1}, 'Ni prisas ni sustos. Con Musgo ahorrar te da intereses, tus tropas se curan solas y las prisas son cosa de los demás.'],
  cienaga: [{N: 2, G: 2, T: 1, A: 1}, 'Creces donde nadie más querría y desgastas al rival poco a poco. Con Ciénaga llenas el mapa de charcas y envenenas a quien se acerca.'],
  escarcha: [{D: 2, P: 1, T: 2}, 'Te gusta que la partida se juegue a tu ritmo. Con Escarcha congelas el terreno y a las tropas rivales, y ellos se adaptan a ti.'],
  abisal: [{M: 3, T: 2, R: 1}, 'Te mueves bien donde los demás se ahogan. Con Abisal inundas la tierra, atacas desde el agua y cambias de forma.'],
  selvana: [{N: 3, V: 2}, 'Los animales son mejor compañía que mucha gente. Con Selvana los conviertes en tropas, y los bosques no te frenan.'],
  panal: [{G: 3, D: 1, P: 1}, 'Nadie gana en solitario. Con Panal juegas con muchas tropas baratas que van juntas y hacen daño hasta cuando caen.'],
  brasa: [{A: 2, R: 2, P: 1}, 'Lo quieres todo y lo quieres ya. Con Brasa quemas tu propio bosque para crecer, y cuanto más seguido atacas más fuerte pegas.'],
  duna: [{T: 3, V: 1, E: 1, M: 1}, 'Te gusta que no te vean venir. Con Duna tus tropas se esconden bajo la arena y tus ciudades más lejanas son las que más pagan.'],
  calaca: [{D: 2, C: 2, G: 1}, 'Te caes y te levantas, y encima con buen humor. Con Calaca las tropas que pierdes vuelven a casa para seguir la fiesta.'],
  prisma: [{P: 3, I: 2, T: 1}, 'Ves líneas donde los demás ven casillas sueltas. Con Prisma unes tus edificios con rayos de luz, y cada rayo te paga.'],
  confite: [{C: 3, D: 2}, 'Has venido a pasarlo bien. Con Confite cocinas pasteles que dan estrellas, tus tropas aguantan mucho y el rival se empacha.'],
  farandula: [{C: 2, T: 1, I: 1, V: 1, G: 1}, 'Contigo nunca se sabe qué viene ahora. Con Farándula llevas una tropa de cada tipo y las cambias de sitio cuando nadie lo espera.']
};
T.RASGO = {A: 'Vas al ataque', E: 'Tienes paciencia', P: 'Lo planeas todo', V: 'Siempre en movimiento', D: 'Aguantas lo que sea', T: 'Engañas a cualquiera', M: 'Quieres ver qué hay más allá', C: 'Te lo tomas con humor', G: 'Mejor en grupo', I: 'Inventas soluciones', R: 'Arriesgas', N: 'Te llevas bien con la naturaleza'};
T.DIF = {marea: 0, colmillo: 1, vispera: 2, aurea: 1, abaco: 1, cefira: 0, musgo: 0, cienaga: 1, escarcha: 2, abisal: 2, selvana: 1, panal: 0, brasa: 2, duna: 2, calaca: 0, prisma: 2, confite: 0, farandula: 2};
T.AJUSTE = {"marea":-0.085,"colmillo":0.057,"vispera":0.016,"aurea":-0.003,"abaco":0.099,"cefira":-0.041,"musgo":-0.076,"cienaga":0.031,"escarcha":-0.016,"abisal":-0.041,"selvana":0.058,"panal":0.11,"brasa":-0.003,"duna":-0.048,"calaca":-0.021,"prisma":0.044,"confite":0.014,"farandula":-0.094};
const norma = v => Math.sqrt(Object.values(v).reduce((a, x) => a + x * x, 0)) || 1;
/* r: la opción elegida en cada pregunta. Devuelve las tribus de más a menos afines: [tribu, parecido de 0 a 1] */
T.puntua = r => { const u = {}; let ex = 0; r.forEach((i, n) => { const o = T.PREG[n][i + 1]; if (!o) return; for (const k in o[1]) u[k] = (u[k] || 0) + o[1][k]; ex += o[2] || 0; }); const nu = norma(u);
  return Object.keys(T.TRIB).map(t => { const v = T.TRIB[t][0]; let s = 0; for (const k in v) s += v[k] * (u[k] || 0); const c = s / nu / norma(v); return [t, c + (T.AJUSTE[t] || 0) + (T.DIF[t] - 1) * ex * .035, c]; }).sort((a, b) => b[1] - a[1]); };
/* los rasgos tuyos que más pesan en esa tribu */
T.rasgos = (r, t) => { const u = {}; r.forEach((i, n) => { const o = T.PREG[n][i + 1]; if (o) for (const k in o[1]) u[k] = (u[k] || 0) + o[1][k]; }); const v = T.TRIB[t][0]; return Object.keys(v).filter(k => u[k]).sort((a, b) => u[b] * v[b] - u[a] * v[a]).slice(0, 3).map(k => T.RASGO[k]); };

/* ---------- Pantallas ---------- */
T.monta = K => { const {$, TR, G, PF, VIS, MUS, SKT, store} = K; let r = [], volver = null;
  const sig = () => { const n = r.length, [q, ...O] = T.PREG[n]; K.page(`<h2>¿Cuál es tu tribu?</h2><div class="tpr" role="progressbar" aria-valuemin="0" aria-valuemax="${T.PREG.length}" aria-valuenow="${n}"><i style="width:${n / T.PREG.length * 100}%"></i></div><p class="tpg">${q}</p><div class="opc top">${O.map((o, i) => `<button class="b w" data-o="${i}">${o[0]}</button>`).join('')}</div>`); $('setup').scrollTop = 0;
    $('bk').onclick = () => { if (r.length) { r.pop(); sig(); } else fuera(); }; $('setupIn').querySelector('.top').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; K.SON.toca('toca'); r.push(+b.dataset.o); if (r.length < T.PREG.length) sig(); else fin(); }; };
  const fuera = () => { if (volver) volver(); else K.home(); };
  const pie = t => { const ya = PF.tiene(t); return `<button class="b" id="tJu" style="width:100%">${!PF.usa() || ya ? `Jugar con ${TR[t].n}` : `Conseguir ${TR[t].n}`}</button>`; };
  const fin = ver => { const L = T.puntua(r), t = ver || L[0][0], c = k => Math.round(Math.max(.35, Math.min(.98, .5 + (L.find(x => x[0] === k)[2] - .35) * .75)) * 100); store.set('test', t); VIS.tema(t); MUS.pon(t, 'menu', 0, SKT.mia(t));
    K.page(`<h2>${ver ? 'Otra que te va' : 'Tu tribu'}</h2><div class="losa" id="tLo"><canvas></canvas></div><h3 class="tno">${TR[t].n}</h3><p class="tes">${TR[t].est}</p><p class="tpq">${T.TRIB[t][1]}</p><div class="fichas ras">${T.rasgos(r, t).map(x => `<span>${x}</span>`).join('')}</div><p class="hint" style="text-align:center">Os parecéis un ${c(t)} %. Dificultad: ${K.I.dif(t).toLowerCase()}.</p><label>También te van</label><div class="fichas">${L.map(x => x[0]).filter(x => x !== t).slice(0, 3).map(x => `<button data-v="${x}">${TR[x].n} · ${c(x)} %</button>`).join('')}</div><div class="row"><button class="b w" id="tOt">Repetir</button><button class="b w" id="tMa">Cómo se juega</button></div>`, pie(t)); $('setup').scrollTop = 0;
    const sk = SKT.mia(t); VIS.losa($('tLo'), t, sk && K.TRI_SKIN.lista(sk) ? sk : '', () => K.cvUnit(TR[t].rep.guerrero || 'guerrero', t));
    $('bk').onclick = fuera; $('tOt').onclick = () => { r = []; sig(); }; $('tMa').onclick = () => K.ficha(t); $('setupIn').querySelector('.fichas:not(.ras)').onclick = e => { const b = e.target.closest('[data-v]'); if (b) fin(b.dataset.v); };
    $('tJu').onclick = () => K.conPerfil0(() => { if (PF.tiene(t)) { store.set('tribe', t); K.juega(); } else K.compra(t, () => { store.set('tribe', t); K.juega(); }); }); };
  return v => { r = []; volver = v || null; sig(); }; };
root.TRI_TEST = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof globalThis !== 'undefined' ? globalThis : this);
