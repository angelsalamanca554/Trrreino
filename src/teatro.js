/* Prolitopia: el teatro. Pone en el tablero las tropas 3D y sus animaciones (src/tres). Las reglas no saben nada de esto: la jugada ya está hecha cuando empieza la función.
   Una función es {t0, d, ...}: desde cuándo y cuántos ms dura, quién sale (u y, en un combate, v) y el trozo de animación que se enseña.
   Las animaciones están escritas en su propio suelo (un duelo va de −x a +x; un paso, en diagonal): «marco» las coloca entre las casillas que toca. */
window.TRI_TEATRO = K => {
const G = TRI, U = G.UNITS, D = TRI_DRAW, {store, calm} = K, E = {on: false, ciu: {}, sx: 0, sy: 0, puede: typeof MOTOR !== 'undefined' && MOTOR.ok && !calm}, X = K.X;
if (!E.puede) return {...E, prepara() {}, vacia() {}, activa() {}, ocupa: () => 0, sinRotulo: () => false};
const {min, max, sin, cos, abs, PI, hypot, atan2, round, ceil} = Math, UT = ACC.util, {SP, CP} = MOTOR, lim = (v, a = 0, b = 1) => min(b, max(a, v)), sv = k => k * k * (3 - 2 * k), mez = (a, b, k) => a + (b - a) * k, arco = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;
const ESCALA = u => (U[u.k].sup ? .74 : .62), PASO = D.HW * Math.SQRT2; /* lado de una casilla, en píxeles del juego sin aplastar */
let F = [], fant = [], ciu = {}, rumbo = {}, malos = new Set(), q3 = 1, hoja = null, celdas = new Map(), lentos = 0, nf = 0;
E.on = store.get('anima', true); E.activa = v => { E.on = v; store.set('anima', v); E.vacia(); };
E.vacia = () => { F = []; fant = []; ciu = {}; rumbo = {}; PO.clear(); };

/* ---------- Actores ---------- */
const ACT = new Map(), limpia = a => { a.corte = a.tinte = null; a.sinSombra = a.puesta = false; a.pose = {}; a.x = a.y = a.z = a.yaw = a.flash = 0; a.s = a.a = 1; a.roto = null; a.oculto = false; return a; };
const actor = (clave, id) => { const k = clave + '|' + id; let a = ACT.get(k); if (!a) { if (ACT.size > 160) ACT.delete(ACT.keys().next().value); a = T3.actor(id); ACT.set(k, a); } return limpia(a); };
const cara = o => D.look(K.s().players[o].tribe), idDe = u => (u.k === 'hidra' && u.gr ? 'hidra' + min(3, u.gr) : u.k) + ':' + cara(u.o), kDe = u => u.k + ':' + cara(u.o);
/* hay modelo de esta tropa? si uno falla, esa tropa se queda con su dibujo de siempre */
const vale = id => { if (malos.has(id)) return false; try { return T3.modelo(id).nv > 0; } catch (e) { console.warn('sin modelo', id, e); malos.add(id); return false; } };
E.vale = u => E.on && vale(idDe(u));
/* los modelos se fabrican poco a poco al abrir la partida, para que el primero no dé un tirón */
let turnoP = 0; E.prepara = tribus => { if (!E.on) return; SON3.prepara(tribus); const yo = ++turnoP, L = tribus.flatMap(t => [...T3.tropasDe(T3.skins[t] || t)].map(k => k + ':' + t)); const fuera = id => { const t = id.split(':')[1]; return t && !tribus.includes(t); }; T3.olvida(fuera); MOTOR.suelta(fuera); for (const k of [...ACT.keys()]) if (fuera(k.split('|')[1])) ACT.delete(k); const sig = () => { if (yo !== turnoP) return; if (!L.length) return vivos(); const id = L.shift(); if (vale(id)) try { MOTOR.precalienta(id); } catch (e) { malos.add(id); } setTimeout(sig, 40); };
  /* los jefes que se mueven por dentro son 24 modelos: se hacen de uno en uno cuando no pasa nada en el tablero, para que no tiemble la primera vez que salen */
  const C = [], vivos = () => { for (const t of tribus) for (const k of T3.tropasDe(T3.skins[t] || t)) { const id = k + ':' + t; if (T3.viva(k, t) && vale(id)) { const m = T3.modelo(id); if (m.cuadro) for (let i = 1; i < 24; i++) C.push(() => m.cuadro((i + .01) / 24)); } } paso(); }, paso = () => { if (yo !== turnoP || !C.length) return; if (!document.hidden && !E.activo(performance.now())) C.shift()(); setTimeout(paso, 160); }; setTimeout(sig, 900); };

/* ---------- Marco ---------- de las medidas de la animación al suelo del tablero. Todo en unidades de tropa; o es el punto de partida en el mapa */
/* en un ataque de lejos (de = dónde se planta quien dispara), lo que pasa a su lado no se estira: se queda en su casilla y el disparo sale de su arma */
const marco = (A, B, esc, tipo, l = 32, de = 0) => { const u = 1.55 * esc, dx = (B[0] - A[0]) / u, dz = (B[1] - A[1]) / SP / u, L = hypot(dx, dz), al = atan2(dz, dx), gira = tipo === 'paso' ? al - PI / 4 : al, c = cos(gira), s = sin(gira), ca = cos(al), sa = sin(al), m = {A, B, u, L, al, gira, tipo};
  m.x = tipo === 'paso' ? x => x * L / 94.75 : tipo === 'duelo' && de ? x => x >= 0 ? L + x - l : x < 24 - de ? x + de : mez(24, L - l, (x + de - 24) / (de - 24)) : tipo === 'duelo' ? x => x >= 0 ? L + x - l : x < -l ? x + l : (x + l) * (L - l) / l : x => x;
  m.en = (x, z) => { let a = x, b = z; if (tipo === 'paso') { a = ((x + 33.5) + (z + 30)) * Math.SQRT1_2; b = ((z + 30) - (x + 33.5)) * Math.SQRT1_2; } a = m.x(a); return [a * ca - b * sa, a * sa + b * ca, a]; };
  m.alto = [0, 0]; m.y = a => L ? mez(m.alto[0], m.alto[1], lim(a / L)) / u / CP : m.alto[0] / u / CP;
  m.px = (x, y, z) => { const p = m.en(x, z); return [A[0] + p[0] * u, A[1] + (p[1] * SP - (y + m.y(p[2])) * CP) * u]; }; return m; };
const coloca = (m, a) => { const p = m.en(a.x, a.z); a.x = p[0]; a.z = p[1]; a.y += m.y(p[2]); a.yaw -= m.gira; };
const NADA = {x: 0, z: 0};
/* acerca un actor a su sitio de reposo (x, z en unidades desde A) */
const posa = (a, x, z, yaw, k) => { if (k <= 0) return; a.x = mez(a.x, x, k); a.z = mez(a.z, z, k); a.yaw = arco(a.yaw, yaw, k); };

const nuevoE = (f, u, v, C, CB) => { let n = 0; return {u, v, C, CB, trozos: [], num: [], onda: [], suelo: [], cielo: [], frente: [], velo: null, cam: null, sx: 0, sy: 0, dir: [1, 0], ciu: null, extra: [], detras: [], aux(k, i = 0, atras) { const a = actor('x' + f.n + '.' + i, k); (atras ? this.detras : this.extra).push(a); return a; }}; };

/* ---------- Ensayo ---------- mira una vez cada animación de golpe para saber cuándo da (H) */
const ENS = {}; const ensayo = (acc, u, tr, v) => { const k = acc + u + tr; if (ENS[k]) return ENS[k]; const A = accion(acc, tr, u), C = CARACTER[tr], d = A.d(C, u); let H = 0, pr = 0; const a = actor('ens', u + ':' + tr), b = actor('ens2', v), f = {n: 'e'}; for (let t = .1; t < d; t += .025) { limpia(a); limpia(b); const e = nuevoE(f, a, b, C, C); try { A.f(t, e); } catch (x) { break; } if (e.num.length > pr) { H = t; break; } } const l = acc === 'catapulta' || acc === 'lanzar' ? 50 : JEFES[tr] === A ? 32 : acc === 'golpear' ? 32 : TRI_GR(a) ? 50 : 45; return ENS[k] = {A, d, H: H || d * .55, l, de: acc === 'catapulta' ? 36 : l > 32 ? l : 0}; };
const TRI_GR = a => UT.info(a).gr;
const ataqueDe = (k, tr) => { const L = accionesDe(k, tr); return ['golpear', 'disparar', 'catapulta', 'curar'].find(a => L.includes(a)) || 'golpear'; };

/* un jefe que pega a dos casillas va corriendo hasta el rival. Si por medio hay agua, una montaña u otra tropa y no vuela, lanza algo desde su sitio */
const cruza = (e, ku, tr) => { const s = K.s(), N = s.N, T = G.topo(N); if (!esJefe(ku, tr) || !JEFES[tr] || T.d(e.from, e.t) < 2 || SUELTOS_J.includes(tr) || UT.info(actor('m', ku + ':' + tr)).vuela) return false; const c = ensayo('golpear', ku, tr, ku + ':' + tr); if (c.corre === undefined) { const a = actor('ens', ku + ':' + tr), b = actor('ens2', ku + ':' + tr), C = CARACTER[tr]; let x0, mx = -99; for (let t = .02; t < c.d; t += .05) { limpia(a); limpia(b); try { c.A.f(t, nuevoE({n: 'e'}, a, b, C, C)); } catch (x) { break; } x0 = x0 ?? a.x; mx = max(mx, a.x); } c.corre = mx - x0 > 14; } if (!c.corre) return false;
  const ve = t => t % N, fi = t => Math.floor(t / N), x = (ve(e.from) + ve(e.t)) / 2, y = (fi(e.from) + fi(e.t)) / 2, L = [[Math.floor(x), Math.floor(y)], [ceil(x), ceil(y)], [Math.floor(x), ceil(y)], [ceil(x), Math.floor(y)]].map(([a, b]) => b * N + a).filter(t => t !== e.from && t !== e.t), malo = t => G.isWater(s, t) && !(s.cub[t] === 'hielo') || s.terr[t] === 'monte' || !!G.unitAt(s, t);
  return G.isWater(s, e.t) || L.some(malo); };

/* ---------- Programa ---------- */
let num = 0; const mete = f => { f.n = ++num % 12; f.t1 = f.t0 + f.d; /* la misma tropa no sale en dos funciones a la vez: la de antes se corta */ for (const g of F) for (const id of [f.iu, f.iv]) if (id && (g.iu === id || g.iv === id) && g.t1 > f.t0) { if (g.iu === id) g.fu = min(g.fu || g.t1, f.t0); if (g.iv === id) g.fv = min(g.fv || g.t1, f.t0); if (g.iu === id && g.tipo !== 'duelo') g.t1 = f.t0; } F.push(f); return f; };
/* hasta cuándo está ocupada una tropa: lo que se puede cortar no cuenta */
E.ocupa = id => F.reduce((m, f) => f.iu === id || f.iv === id ? max(m, f.libre || f.t1) : m, 0);
E.activo = now => F.some(f => f.t1 > now) || fant.length;
const P = t => K.pos(t), alza = t => K.alza(t), mira = (a, b) => { const p = P(a), q = P(b); return atan2(q[0] - p[0], (q[1] - p[1]) / SP); };
/* después de mirar hacia un lado, se queda de frente o casi, para que siempre se le vea la cara */
const frente = y => { const a = atan2(sin(y), cos(y)); return sin(a) >= 0 ? PI / 4 : -PI / 4; };
const reposo = u => rumbo[u.id] ?? -PI / 4, suena = (acc, id, T, o) => SON3.programa(acc, id, {en: max(0, (T - performance.now()) / 1000), ...o});
const copia = (u, t, hp) => ({id: u.id, k: u.k, o: u.o, t: t ?? u.t, gr: u.gr, hp: hp ?? u.hp, mx: u.mx || U[u.k].hp, fant: 1});

/* andar por un camino de casillas. Devuelve cuánto tarda */
E.mueve = (u, via, T, o = {}) => { const tr = cara(u.o), A = accion('mover', tr, u.k), n = via.length - 1, gr = UT.info(actor('m', idDe(u))).gr, propia = UNICAS[tr] && UNICAS[tr].mover === A, kd = (o.lento ? 1.12 : 1) * (A.r && A.r < 1.15 && !gr ? 1.18 : 1); T = max(T, E.ocupa(u.id));
  const d = (propia ? 820 + 130 * (n - 1) : gr ? 660 + 330 * (n - 1) : 400 + 190 * (n - 1)) * kd; rumbo[u.id] = rumbo[u.id] ?? -PI / 4; const de = rumbo[u.id], a = frente(mira(via[n - 1], via[n])); rumbo[u.id] = a;
  mete({tipo: propia ? 'paso' : 'camino', t0: T, d, iu: u.id, u: copia(u, via[n]), via, A, de, a, gr}); if (propia) { const H = A.D0 / 2 - .26; suena('mover', kDe(u), T, {hasta: A.re(H), vel: A.re(H) * 1000 / d, vol: o.lento ? .7 : .85}); } else { const np = max(2, round((gr ? 1.9 : 2.4) * n * (d / 1000) / (.4 * n + .05))); for (let i = 0; i < np; i++) SON3.toca(gr ? 'paso_g' : 'paso' + i % 3, tr, {v: (gr ? .75 : .6) * (o.lento ? .7 : 1), r: gr ? 1 : .95 + (i % 2) * .1, en: max(0, (T - performance.now()) / 1000) + d / 1000 * (i + .6) / np}); } return {T, d}; };

/* un ataque. Devuelve los ms hasta el impacto y hasta que puede pasar lo siguiente */
E.ataca = (e, T, o) => { const s = K.s(), ua = G.unit(s, e.u), va = G.unit(s, e.w), ku = e.k, tr = cara(e.o), acc = cruza(e, ku, tr) ? 'lanzar' : ataqueDe(ku, tr), u = copia(ua || {id: e.u, k: ku, o: e.o, hp: 0}, e.from), v = copia(va || {id: o.iv, k: e.vk, o: e.vo, hp: 0}, e.t), n = ensayo(acc, ku, tr, idDe(v)), A = n.A; T = max(T, E.ocupa(e.u));
  /* los golpes largos se aceleran un poco: el ritmo manda */
  const vel = (o.lento ? 1 : 1.06) * (n.H > 1.1 ? 1.16 : 1), H = n.H * 1000 / vel, sigue = o.avanza !== undefined, d = e.kill || sigue ? min(n.d * 1000 / vel, H + 620) : n.d * 1000 / vel, yu = mira(e.from, e.t), fu = frente(yu), fv = frente(yu + PI);
  const f = mete({tipo: 'duelo', t0: T, d, iu: e.u, iv: v.id, u, v, A, acc, vel, l: n.l, ld: G.topo(s.N).d(e.from, e.t) > 1 || n.l > 32 ? n.de : 0, H, de: rumbo[e.u] ?? -PI / 4, dv: rumbo[v.id] ?? -PI / 4, a: fu, av: fv, libre: T + H + (sigue ? 560 : 260), mata: e.kill, avanza: o.avanza}); rumbo[e.u] = fu; rumbo[v.id] = fv; suena(acc, ku + ':' + tr, T, {vel, hasta: d / 1000 * vel, vol: o.lento ? .85 : 1});
  if (e.kill) { f.fv = T + H + 40; E.muere(v, e.t, T + H + 40, fv); } return {T, H, d, fin: H + (sigue ? 560 : e.kill ? 340 : 300)}; };

/* el que recibe se revuelve: un golpe corto */
E.contra = (e, T, o) => { const s = K.s(), va = G.unit(s, e.w) || {id: o.iv, k: e.vk, o: e.vo, hp: 0}, ua = G.unit(s, e.u), u = copia(va, e.t), v = copia(ua || {id: e.u, k: e.k, o: e.o, hp: 0}, e.from), tr = cara(e.vo), H = 230, lejos = U[e.vk].r > 1 || G.topo(s.N).d(e.from, e.t) > 1, yu = mira(e.t, e.from);
  const f = mete({tipo: 'contra', t0: T, d: 560, iu: u.id, iv: v.id, u, v, H, lejos, de: rumbo[u.id] ?? -PI / 4, dv: rumbo[v.id] ?? -PI / 4, a: frente(yu), av: frente(yu + PI), libre: T + H + 220}); rumbo[u.id] = f.a; rumbo[v.id] = f.av; const en = max(0, (T - performance.now()) / 1000); SON3.toca(lejos ? 'silba' : 'giro', tr, {v: .5, r: 1.3, en: en + .08}); SON3.toca('golpe', tr, {v: .75, r: 1.1, en: en + H / 1000});
  if (e.die) { f.fv = T + H + 40; E.muere(v, e.from, T + H + 40, f.av); } return {H}; };

E.muere = (v, t, T, yaw) => { const tr = cara(v.o), A = accion('caer', tr, v.k), propia = UNICAS[tr] && UNICAS[tr].caer === A, o = (propia ? .3 / 1.2 : .5 / ACC.caer.r) + .04, d = (A.d(CARACTER[tr], v.k) - o) * 1000; v.t = t; fant = fant.filter(q => q.id !== v.id); fant.push({...v, t, hasta: T, yaw}); mete({tipo: 'sitio', t0: T, d, iu: 'm' + v.id, u: v, A, o, sz: propia ? 0 : 6, yaw, muerto: 1}); suena('caer', v.k + ':' + tr, T, {o, vol: .8}); return d; };
/* una víctima sin combate propio (salpicaduras, pisotones): se queda quieta hasta que le toca caer */
E.cae = (k, o, t, T, id) => E.muere({id: id || 'c' + t, k, o, hp: 0, mx: U[k].hp}, t, T, rumbo[id] ?? -PI / 4);
E.sigueViva = (k, o, t, hasta, id) => { if (!fant.some(q => q.id === id)) fant.push({id, k, o, t, hp: 0, mx: U[k].hp, fant: 1, hasta}); };

E.nace = (u, T) => { const tr = cara(u.o), A = accion('aparecer', tr, u.k), propia = UNICAS[tr] && UNICAS[tr].aparecer === A, fin = (propia ? 1.75 : 1.85) / 1.2; rumbo[u.id] = -PI / 4; mete({tipo: 'sitio', t0: T, d: fin * 1000 + 180, iu: u.id, u: copia(u), A, o: 0, sz: 16, yaw: -PI / 4, nace: 1}); suena('aparecer', kDe(u), T, {hasta: fin, vol: .8}); return fin * 1000; };

/* tomar una ciudad: entera y con canción si es tuya; si es de otro, solo la caída */
E.toma = (u, t, T, o) => { const tr = cara(u.o), A = accion('tomar', tr, u.k), C = CARACTER[tr], S = .5 + 2 * C.baile.p / C.v, D1 = A.d(C, u.k), ini = o.mia ? 0 : max(0, S - .45), fin = o.mia ? D1 - .05 : min(D1, S + 1.5); T = max(T, E.ocupa(u.id)); const yaw = rumbo[u.id] = rumbo[u.id] ?? -PI / 4; mete({tipo: 'sitio', t0: T, d: (fin - ini) * 1000, iu: u.id, u: copia(u, t), A, o: ini, sz: 0, dz: 6, yaw, toma: 1, t, antes: o.antes, S, libre: T + (S - ini) * 1000 + 500}); suena('tomar', kDe(u), T, {o: ini, hasta: fin, canta: o.mia}); if (o.mia && K.baja) K.baja(fin + .5); return (S - ini) * 1000; };
E.gesto = (u, acc, T) => { const tr = cara(u.o), n = ensayo('curar', u.k, tr, kDe(u)); mete({tipo: 'sitio', t0: T, d: 900, iu: u.id, u: copia(u), A: {f: (t, e) => { const q = e.u; UT.respira(q, t, e); UT.alza(q, UT.K(t, [0, 0, .25, 1, .6, 1, .9, 0]), t); q.y += 7 * sin(lim(t / .5) * PI); }}, o: 0, sz: 0, yaw: reposo(u)}); };
/* empujones y demás: se desliza dando tumbos */
E.empuja = (u, via, T, d) => { mete({tipo: 'camino', t0: T, d, iu: u.id, u: copia(u, via[via.length - 1]), via, A: ACC.mover, de: reposo(u), a: reposo(u), tumbo: 1}); };

/* ---------- Un fotograma ---------- */
const pinta = []; /* lo que hay que dibujar en la lámina: {clave, cx, cy (mapa), w, h (mapa), u (escala), actores, trozos, halo} */
const celda = q => { pinta.push(q); return q; };
const efectos = (q, e, m) => { q.e = e; q.m = m; };
/* dónde está y cómo se ve ahora cada tropa. Devuelve {x, y, tapada, celda} */
E.sitio = (u, now) => { let pr = null, ult = null; for (const f of F) { const soy = f.iu === u.id, suyo = f.iv === u.id; if (!soy && !suyo) continue; const fin = soy ? f.fu || f.t1 : f.fv || f.t1; if (now >= f.t0 && now < fin) return {f, soy}; if (now < f.t0 && (!pr || f.t0 < pr.f.t0)) pr = {f, soy}; } if (pr) return {t: pr.soy ? pr.f.via ? pr.f.via[0] : pr.f.u.t : pr.f.v.t, yaw: pr.soy ? pr.f.de ?? pr.f.yaw : pr.f.dv, oculta: pr.f.nace && pr.soy, espera: 1}; return null; };

/* al pasar de una animación a otra, la postura no salta: durante un momento se mezcla con la última que se dibujó */
const PO = new Map(), FUNDE = 190; const funde = (a, q, k) => { const R = a.m.rep; a.y += (q.y - a.y) * k; for (const h of new Set([...Object.keys(a.pose), ...Object.keys(q.pose)])) { if (h === 'ojos' || h.startsWith('hel') && h !== 'hel0') continue; const A = q.pose[h] || R[h] || {}, B = a.pose[h] || R[h] || {}, o = {...B}; for (const c of new Set([...Object.keys(A), ...Object.keys(B)])) { const d = c[0] === 's' ? 1 : 0, x = A[c] ?? d, z = B[c] ?? d; if (typeof x !== 'number' || typeof z !== 'number') continue; o[c] = z + (c[0] === 'r' ? atan2(sin(x - z), cos(x - z)) : x - z) * k; } a.pose[h] = o; } };
const suaviza = (id, a, modo, now) => { let q = PO.get(id); if (!q || q.m !== a.m || now - q.now > 400) q = {m: a.m, modo, de: null}; else if (q.modo !== modo) { q.de = {pose: q.pose, y: q.y, t0: now}; q.modo = modo; } const k = q.de ? 1 - (now - q.de.t0) / FUNDE : 0; if (k > 0) funde(a, q.de, sv(k)); else q.de = null; q.pose = a.pose; q.y = a.y; q.now = now; PO.set(id, q); if (PO.size > 200) PO.delete(PO.keys().next().value); };
const quieta = (u, x, y, now, o) => { const id = idDe(u), a = actor('q' + u.id, id), esc = ESCALA(u), C = CARACTER[cara(u.o)], yaw = o.yaw ?? reposo(u), e = nuevoE({n: 'q'}, a, null, C, C), t = o.fija ? .6 : now / 1000 + (String(u.id).charCodeAt(0) * 1.7 + (+u.id || 0) * 2.31) % 9; if (o.fija) UT.respira(a, .6, e, .3); else ACC.esperar.f(t, e); /* sin vueltas: cada balanceo tiene su ritmo y cortarlo cada pocos segundos daba un salto */ a.x = a.z = 0; a.yaw = yaw; suaviza(u.id, a, o.fija ? 'f' : 'q', now); if (o.bur) { a.corte = [0]; a.y -= a.m.alto * .55; } const g = 1.55 * esc; a.flash = o.flash || 0; T3.posa(a); a.puesta = true; const [x0, x1, y0, y1] = MOTOR.ocupa(a) || [-20, 20, -40, 10], m = 7; /* la celda se ajusta a la postura de ahora mismo, arma incluida; m deja sitio al halo */
  return celda({n: u.id, cx: x + (x0 + x1) / 2 * g, cy: y + (y0 + y1) / 2 * g, w: (x1 - x0) * g + m * 2, h: (y1 - y0) * g + m * 2, ox: x, oy: y, u: g, A: [a], T: [], halo: o.halo, son: 1}); };
E.quieta = quieta;

/* prepara los actores de una función en el segundo que toca */
const monta = (f, now) => { const q = now - f.t0, C = CARACTER[cara(f.u.o)], esc = ESCALA(f.u); let m, e, a = actor('a' + f.n, idDe(f.u)), b = f.v && actor('b' + f.n, idDe(f.v)), ent = lim(q / 130), sal = lim((f.d - q) / 200);
  if (f.tipo === 'camino') { const n = f.via.length - 1, k = lim(q / f.d), ka = f.gr ? mez(k, sv(k), .35) : mez(k, sv(k), .6), v = ka * n, i = min(n - 1, Math.floor(v)), r = v - i, A = P(f.via[i]), B = P(f.via[i + 1]), u = 1.55 * esc; m = marco(A, B, esc, 'plano'); m.alto = [0, 0]; e = nuevoE(f, a, null, C, C); const t = q / 1000, c = lim(k * 7) * lim((1 - k) * 6), dist = v * m.L; UT.respira(a, t, e); let yaw = mira(f.via[i], f.via[i + 1]); if (r > .75 && i < n - 1) yaw = arco(yaw, mira(f.via[i + 1], f.via[i + 2]), (r - .75) * 2); if (r < .25 && i > 0) yaw = arco(yaw, mira(f.via[i - 1], f.via[i]), (.25 - r) * 2);
      if (f.tumbo) { a.yaw = f.a; a.y += sin(k * PI) * 12; UT.todo(a, {rx: -.5 * sin(k * PI)}); } else { const I = UT.info(a), fase = dist / (I.gr ? 15 : I.patas ? 7.5 : 6.2); UT.corre(a, UT.tic(fase, {tic: C.tic ? .8 : 0}), c * (C.desl ? .5 : 1), C); if (C.rol) UT.todo(a, {rz: sin(fase * .5) * C.rol * c}); if (I.rueda) UT.P(a, 'rueda', {rx: dist / (15 * a.m.k)}); if (I.barco) { UT.todo(a, {rx: -.12 * c, rz: sin(t * 7) * .06 * c}); } a.yaw = arco(arco(f.de, yaw, sv(lim(k * n * 5))), f.a, sv(lim((k - 1) * n * 4 + 1)));
        const N = I.gr ? 4 : 6; for (let j = 0; j < N * n; j++) { const s0 = (j + .5) / (N * n), g = s0 * n, h = min(n - 1, Math.floor(g)), p = P(f.via[h]), z = P(f.via[h + 1]), x = (mez(p[0], z[0], g - h) - A[0]) / u, y = (mez(p[1], z[1], g - h) - A[1]) / SP / u; UT.polvo(e, k * f.d / 1000, s0 * f.d / 1000, x, y, I.barco ? 5 : I.gr ? 5 : 3, I.barco ? 15 : I.gr ? 14 : 7, j * 5, I.barco ? UT.AGUA : null); } if (I.gr && !I.vuela && !I.barco) UT.tiembla(e, (fase / PI) % 1, 0, 1.6, .3); }
      a.x = (B[0] - A[0]) * r / u; a.z = (B[1] - A[1]) * r / SP / u; const y0 = mez(alza(f.via[i]), alza(f.via[i + 1]), r) / u / CP; a.y += y0; for (const z of e.trozos) z.y += y0; f.px = A[0] + a.x * u; f.py = A[1] + a.z * SP * u; return {m, e, a, yn: f.py, libre: 1}; }
  if (f.tipo === 'paso') { const A = P(f.via[0]), B = P(f.via[f.via.length - 1]); m = marco(A, B, esc, 'paso'); m.alto = [alza(f.via[0]), alza(f.via[f.via.length - 1])]; e = nuevoE(f, a, a, C, C); const H = f.A.D0 / 2 - .26; f.A.f(f.A.re(.03 + (H - .03) * lim(q / f.d)), e); coloca(m, a); posa(a, 0, 0, f.de, 1 - sv(lim(q / 160))); posa(a, (B[0] - A[0]) / m.u, (B[1] - A[1]) / SP / m.u, f.a, 1 - sv(lim((f.d - q) / 150))); return {m, e, a, yn: mez(A[1], B[1], lim(q / f.d)), pasa: [a]}; }
  if (f.tipo === 'duelo' || f.tipo === 'contra') { const A = P(f.u.t), B = P(f.v.t), CB = CARACTER[cara(f.v.o)]; m = marco(A, B, esc, 'duelo', f.l || 32, f.ld); m.alto = [alza(f.u.t), alza(f.v.t)]; e = nuevoE(f, a, b, C, CB); b.oculto = false; const t = q / 1000 * (f.vel || 1);
    if (f.tipo === 'duelo') f.A.f(min(t, f.A.d(C, f.u.k) - .001), e); else contra(f, e, t); const esB = ESCALA(f.v) / esc; b.s *= esB; if (f.mata || f.fv) { if (now >= (f.fv || 1e15)) b.oculto = true; }
    if (f.fu && now >= f.fu) a.oculto = true; const av = f.avanza !== undefined ? sv(lim((q - f.H - 180) / 380)) : 0; coloca(m, a); coloca(m, b); const Bx = (B[0] - A[0]) / m.u, Bz = (B[1] - A[1]) / SP / m.u; posa(a, 0, 0, f.de, 1 - ent); posa(b, Bx, Bz, f.dv, 1 - ent); if (av) { posa(a, Bx, Bz, a.yaw, av); if (av < 1) UT.corre(a, q / 1000 * 22, .7 * sin(av * PI), C); a.y += sin(av * PI) * 5; } posa(a, f.avanza !== undefined ? Bx : 0, f.avanza !== undefined ? Bz : 0, f.a, 1 - sal); posa(b, Bx, Bz, f.av, 1 - sal); return {m, e, a, b, yn: max(A[1], B[1]) + 1}; }
  /* en el sitio: nacer, caer, tomar una ciudad */
  const A = P(f.u.t); m = marco(A, A, esc, 'sitio'); m.L = 0; m.alto = [alza(f.u.t), 0]; m.gira = 0; const z0 = f.sz, dz = f.dz || 0; m.en = (x, z) => [x, z - z0 + dz, 0]; e = nuevoE(f, a, a, C, C); f.A.f(f.o + q / 1000, e); const yc = a.yaw; coloca(m, a); if (!f.toma) { if (f.nace) posa(a, 0, 0, f.yaw, 1); else { a.yaw += f.yaw - .45; } } else { posa(a, 0, 0, f.yaw, 1 - sv(lim(q / 260))); posa(a, 0, 0, f.yaw, 1 - sv(lim((f.d - q) / 320))); if (e.ciu) ciu[f.t] = {...e.ciu, antes: f.o + q / 1000 < f.S ? f.antes : 0}; } return {m, e, a, yn: A[1] + (f.toma ? 24 : 1)}; };
/* el contraataque: amaga, pega y vuelve */
const contra = (f, e, t) => { const {u, v} = e, H = f.H / 1000, I = UT.info(u); u.x = -32; v.x = 32; u.z = v.z = 0; u.yaw = 1.2; v.yaw = -1.15; UT.respira(u, t, e); const C0 = e.C; e.C = e.CB; UT.respira(v, t, e); e.C = C0; const g = UT.K(t, [0, 0, .12, -1, H, 1, UT.entra, H + .12, .8, .52, 0]); UT.tajo(u, g); if (!f.lejos) { u.x = UT.K(t, [.05, -32, H, 32 - 15 - min(22, u.m.frente), UT.entra, H + .08, 32 - 15 - min(22, u.m.frente), .54, -32]); u.y += sin(lim((t - .05) / (H - .03)) * PI) * 9 * I.peso; } else { const k = (t - .1) / (H - .1); if (k > 0 && k < 1) for (let i = 0; i < 4; i++) { const p = k - i * .09; if (p > 0) e.trozos.push({x: mez(-18, 26, p), y: 20 + sin(p * PI) * 5, z: 0, r: 6 - i * 1.2, g: p * 9, c: C0.cols.map(UT.col)[i % 2]}); } } UT.encaja(e, t, H, .7); UT.estalla(e, t, H, v.x - 4, 16, 0, 9, C0.cols.map(UT.col), 48, 3, .6, 3.2, 50); UT.onda(e, t, H, v.x - 3, 0, 24, .3, '#ffffff'); };

/* primero se montan todas las celdas del fotograma (empieza … quieta … acaba) y luego se dibujan de una vez */
E.empieza = now => { pinta.length = 0; ciu = {}; F = F.filter(f => { if (f.t1 <= now) { if (f.muerto) fant = fant.filter(q => q.id !== f.u.id); return false; } return true; }); fant = fant.filter(q => q.hasta > now); E.ciu = ciu; const L = []; E.sx = E.sy = 0;
  for (const f of F) { if (now < f.t0) continue; let r; try { r = monta(f, now); } catch (x) { console.warn('función', f.tipo, x); f.t1 = 0; continue; } const {m, e, a, b} = r; if (f.tipo !== 'paso' && !f.muerto && !f.nace) { suaviza(f.iu, a, f.n, now); if (b && b !== a && !b.oculto) suaviza(f.iv, b, f.n, now); } E.sx += e.sx; E.sy += e.sy; if (!f.v0) { f.v0 = 1; f.ve = K.ve(f); } if (!f.ve[0]) a.oculto = true; if (b && !f.ve[1]) b.oculto = true;
    const aux = [...e.extra, ...e.detras]; if (r.libre) { /* ya está colocado en el suelo */ } else { for (const x of aux) coloca(m, x); for (const z of e.trozos) { const p = m.en(z.x, z.z); z.x = p[0]; z.z = p[1]; z.y += m.y(p[2]); if (z.g !== undefined && z.d) z.g -= m.gira; } }
    /* lo que ocupa: de un extremo al otro más lo que sobresale */
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const mete = (x, y, z, w, h) => { const X = x * m.u, Y = (z * SP - y * CP) * m.u; x0 = min(x0, X - w); x1 = max(x1, X + w); y0 = min(y0, Y - h); y1 = max(y1, Y + h); }; for (const x of [a, b, ...aux]) if (x && !x.oculto) { T3.posa(x); x.puesta = true; const q = MOTOR.ocupa(x); if (q) { x0 = min(x0, q[0] * m.u - 6); x1 = max(x1, q[1] * m.u + 6); y0 = min(y0, q[2] * m.u - 6); y1 = max(y1, q[3] * m.u + 6); } } for (const z of e.trozos) { const r = (z.r || 0) * 2.2 * m.u * max(1, ...(z.d || [1])) * .5 + 6; mete(z.x, z.y, z.z, r, r); }; if (x0 > x1) { x0 = y0 = -4; x1 = y1 = 4; } const w = min(1400, x1 - x0), h = min(1200, y1 - y0);
    const c = celda({n: 'f' + f.n, cx: m.A[0] + (x0 + x1) / 2, cy: m.A[1] + (y0 + y1) / 2, w, h, ox: m.A[0], oy: m.A[1], u: m.u, A: [...e.detras, b, a, ...e.extra].filter(Boolean), T: e.trozos, son: 1}); L.push({y: r.yn, c, e, m, f, a, b}); }
  E.fs = L; return L; };
E.fantasmas = () => fant;
/* la ciudad sigue siendo lo que era mientras no empiece la función que la cambia */
/* el nombre de la ciudad espera a que la ciudad salga */
E.sinRotulo = t => { const n = performance.now(); return F.some(f => f.toma && f.t === t && n < f.t0 + (f.S - f.o) * 1000); };
E.antes = t => { const n = performance.now(), f = F.find(f => f.toma && f.t === t && n < f.t0); return f && f.antes; };
/* reparte las celdas en la lámina por estantes y dibuja */
E.acaba = (dpr, zoom) => { const esc = min(dpr, 2) * zoom * q3, t0 = performance.now(); celdas.clear(); if (!pinta.length) return; const L = pinta.slice().sort((a, b) => b.h - a.h); let W = 1024, k = esc, H = 0; for (let n = 0; n < 6; n++) { W = max(1024, ceil(max(...L.map(c => c.w)) * k) + 2); let x = 0, y = 0, f = 0; for (const c of L) { c.pw = ceil(c.w * k); c.ph = ceil(c.h * k); if (x + c.pw > W) { x = 0; y += f + 1; f = 0; } c.px = x; c.py = y; x += c.pw + 1; f = max(f, c.ph); } H = y + f; if (H <= 2048 && W <= 2048) break; k *= .8; }
  if (!MOTOR.limpia(W, H)) return; for (const c of L) { MOTOR.celda(c.px, c.py, c.pw, c.ph, {x: (c.cx - c.ox) * 1.55 / c.u, y: (c.cy - c.oy) * 1.55 / c.u, e: k * c.u / 1.55}, c.A, c.T, c.halo && [...c.halo, max(2, 2.6 * k)]); celdas.set(c.n, c); } hoja = MOTOR.copia(W, H); const ms = performance.now() - t0; nf++; E.ms = (E.ms || ms) * .95 + ms * .05; };
E.pega = n => { const c = celdas.get(n); if (!c) return false; X.drawImage(hoja, c.px, c.py, c.pw, c.ph, c.cx - c.w / 2, c.cy - c.h / 2, c.w, c.h); return true; };
/* lo que no es 3D de una función: manchas del suelo debajo; ondas, rayos y carteles encima */
const suave = f => { X.save(); X.lineCap = X.lineJoin = 'round'; f(); X.restore(); X.globalAlpha = 1; };
E.debajo = L => { for (const {e, m} of L) { for (const f of e.cielo) suave(() => f(X, m.px, m.u)); for (const f of e.suelo) suave(() => { X.translate(m.A[0], m.A[1]); X.scale(m.u, m.u * SP); if (m.tipo === 'sitio') { const p = m.en(0, 0); X.translate(p[0], p[1]); } else { X.rotate(m.al); if (m.tipo === 'paso') { X.scale(m.L / 94.75, 1); X.rotate(-PI / 4); X.translate(33.5, 30); } else { X.scale(m.L / 64, 1); X.translate(32, 0); } } f(X); }); for (const o of e.onda) { const [x, y] = m.px(o.x, 0, o.z); X.globalAlpha = max(0, o.a); X.beginPath(); X.ellipse(x, y, o.r * m.u, o.r * m.u * SP, 0, 0, 7); X.strokeStyle = o.c; X.lineWidth = max(.1, o.w * .6); X.stroke(); } X.globalAlpha = 1; } };
E.encima = L => { for (const {e, m} of L) for (const f of e.frente) suave(() => f(X, m.px, m.u)); };
E.velo = L => L.reduce((v, {e}) => e.velo && e.velo.a > 0 && (!v || e.velo.a > v.a) ? e.velo : v, null);
/* si al móvil le cuesta, primero baja la finura y, si no basta, vuelve a las tropas quietas */
E.fino = v => { q3 = v; };
E.mide = ms => { lentos = ms > 42 ? lentos + 1 : max(0, lentos - 2); if (lentos > 40) { lentos = 0; if (q3 > .7) q3 = .65; else { E.on = false; E.vacia(); K.toast('A este móvil le cuestan las animaciones, así que dejo las tropas quietas. Puedes volver a activarlas en el menú.', 7000); } } };
return E;
};
