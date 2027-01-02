/* Prolitopia: jugador automático. Sin azar propio, así todos los móviles calculan el mismo turno. */
(function (root) {
'use strict';
const G = root.TRI || require('./engine.js'), U = G.UNITS, B = G.BUILD, TECH = G.TECH;
const AI = {};
/* forma de jugar: cuánto pesan atacar, el peligro, la ciudad a tomar, explorar, reclutar, construir e investigar. Todo a 1 (y 0 en foc y exp) es el bot normal */
const BASE = {atk: 1, ris: 1, foc: 0, exp: 0, mil: 1, eco: 1, tec: 1}; let W = BASE;
/* el fácil gasta poco cada turno, deja tropas paradas y ataca sin pensar mucho */
const TORPE = {...BASE, atk: .7, ris: .5, torpe: 1}, FORMAS = {facil: TORPE};
const cost = u => U[u.k].sup || u.k === 'coloso' ? 16 : (U[u.k].c || 3) + (u.car ? U[u.car].c || 16 : 0);
const power = k => { const d = U[k]; const hp = d.hp || 10; return (d.a * 1.25 * (d.r > 1 ? 1.2 + .2 * d.r : 1) + d.d * .75) * Math.pow(hp / 10, .7) * (1 + .13 * (d.m - 1)) * (d.per ? 1.15 : 1) * (d.fly ? 1.08 : 1) * (d.splash || d.quake ? 1.2 : d.zap ? 1.4 : 1) * (d.boom ? .62 : 1) + (d.frio ? 1 : 0) + (d.tox ? .35 : 0) + (d.push || d.pull || d.raiz ? .5 : 0) + (d.grow ? 1 : 0) + (d.jump ? .2 : 0) + (d.ev ? 3 : 0); };
AI.power = power;

/* mundos en los que hay que cruzar el mar para llegar a los demás */
const naval = s => !!s.tipo && s.tipo !== 'pangea' && s.tipo !== 'tierra';
/* pasos hasta la meta embarcando en un puerto propio: se entra al agua solo por ahí y se desembarca en cualquier orilla */
function seaMap(s, p, goal) { const tp = G.topo(s.N), m = new Float32Array(tp.T).fill(99), q = [goal], clm = G.has(s, p, 'escalada'), sea = G.has(s, p, 'navegacion'), mr = G.isPas(s, p, 'marea'); m[goal] = 0;
  for (let h = 0; h < q.length; h++) { const t = q[h], wt = G.isWater(s, t); if (wt && s.terr[t] === 'mar' && !sea) continue; const entra = !wt || (mr && s.terr[t] === 'agua') || (s.imp[t] === 'puerto' && G.amigo(s, G.ownerOf(s, t), p));
    for (const n of tp.nbr[t]) { if (m[n] < 99) continue; const wn = G.isWater(s, n); if (!wn && s.terr[n] === 'monte' && !clm) continue; if (!wn && !entra) continue; m[n] = m[t] + 1; q.push(n); } }
  return m; }
function walkMap(s, p, goal, mode) { // pasos desde cada casilla hasta la meta
  if (mode === 'barco') return seaMap(s, p, goal);
  const tp = G.topo(s.N), m = new Float32Array(tp.T).fill(99), q = [goal], clm = G.has(s, p, 'escalada'), sea = G.has(s, p, 'navegacion'); m[goal] = 0;
  for (let h = 0; h < q.length; h++) { const t = q[h]; for (const n of tp.nbr[t]) { if (m[n] < 99) continue; const e = s.terr[n];
    if (mode === 'land') { if (e === 'monte' && !clm) continue; if (G.isWater(s, n)) continue; }
    else if (mode === 'amph') { if (e === 'monte' && !clm) continue; if (e === 'mar' && !sea && G.isWater(s, n)) continue; }
    m[n] = m[t] + 1; q.push(n); } }
  return m; }

function ctx(s, p) {
  const c = {foes: s.units.filter(u => !G.amigo(s, u.o, p) && G.seen(s, u, p)), mine: G.citiesOf(s, p), maps: {}, goals: [], taken: {}}, tp = G.topo(s.N), ex = s.players[p].ex;
  c.threat = {}; for (const m of c.mine) c.threat[m.id] = c.foes.filter(f => tp.d(f.t, m.t) <= 3).reduce((a, f) => a + power(f.k) * f.hp / f.mx / (tp.d(f.t, m.t) + .5), 0);
  for (let t = 0; t < tp.T; t++) if (ex[t]) { if (s.vil[t] === 1) c.goals.push({t, v: 12, solo: 1}); else if (s.vil[t]) c.goals.push({t, v: 8, solo: 1}); }
  // objetivo principal: la ciudad rival más a mano
  let bestV = -1e9, focus = null; const army = s.units.filter(u => u.o === p);
  for (const e of s.cities) if (!G.amigo(s, e.o, p) && ex[e.t]) { const near = c.mine.length ? Math.min(...c.mine.map(m => tp.d(m.t, e.t))) : 9; const def = c.foes.filter(f => tp.d(f.t, e.t) <= 2).reduce((a, f) => a + power(f.k) * f.hp / f.mx, 0);
    const v = 14 - near * 1.6 + (e.o === s.lastFoe ? 1 : 0) - def * .35 + (e.cap >= 0 ? 2 : 0) + e.l * .7 - e.wall * 2 + (e.cap === p ? 5 : 0); if (v > bestV) { bestV = v; focus = e; } }
  c.focus = focus; if (focus) { const def = c.foes.filter(f => tp.d(f.t, focus.t) <= 2).reduce((a, f) => a + power(f.k) * f.hp / f.mx * (f.t === focus.t ? 1.4 : 1), 0) + 2;
    const att = army.filter(u => tp.d(u.t, focus.t) <= 5).reduce((a, u) => a + power(u.k) * u.hp / u.mx, 0); const mass = army.reduce((a, u) => a + power(u.k) * u.hp / u.mx, 0), foeMass = c.foes.filter(f => f.o === focus.o).reduce((a, f) => a + power(f.k) * f.hp / f.mx, 0) + 1; c.bold = Math.min(1.6, mass / foeMass * .8) + Math.min(.5, s.turn / 60) + Math.min(.6, s.players[p].stars / 60); c.go = att * c.bold > def; c.goals.push({t: focus.t, v: c.go ? 14 : 8, foc: 1}); }
  for (const m of c.mine) if (c.threat[m.id] > 0) c.goals.push({t: m.t, v: 4 + Math.min(8, c.threat[m.id] * 1.2) + m.l * .5, def: 1});
  if (s.eq) for (const e of s.cities) if (e.o !== p && G.amigo(s, e.o, p)) { const th = c.foes.filter(f => tp.d(f.t, e.t) <= 2).reduce((a, f) => a + power(f.k) * f.hp / f.mx / (tp.d(f.t, e.t) + .5), 0); if (th > 0) c.goals.push({t: e.t, v: 3 + Math.min(6, th), def: 1, ali: 1}); } // echar una mano al aliado
  // frontera sin explorar
  let fr = []; for (let t = 0; t < tp.T; t++) if (ex[t] && tp.nbr[t].some(n => !ex[n]) && (!G.isWater(s, t) || G.isPas(s, p, 'abisal') || (naval(s) && s.terr[t] === 'agua'))) fr.push(t);
  c.fr = fr; return c; }
const mapFor = (s, p, c, g, mode) => { const k = g + mode; return c.maps[k] || (c.maps[k] = walkMap(s, p, g, mode)); };

function danger(s, p, c, t, u) { const tp = G.topo(s.N); let n = 0; for (const f of c.foes) { const d = U[f.k], dd = tp.d(f.t, t); if (f.hp > 0 && dd <= d.r + (d.dash ? d.m : 0)) n += power(f.k) * f.hp / f.mx * .3; } return n / (1 + (U[u.k].d || .3) * u.hp / 14) / (s.terr[t] === 'bosque' && G.has(s, p, 'arqueria') || s.terr[t] === 'monte' ? 1.3 : 1); }

function unitStep(s, p, c, u, run) {
  const tp = G.topo(s.N), d = U[u.k];
  if (G.canVet(s, u) && u.hp < u.mx * .8) run(['P', u.id]);
  if (G.canCapture(s, u)) return run(['C', u.id]);
  if (u.k === 'semilla') { const ct = G.cityAt(s, u.t); if (ct) { const m = G.moves(s, u).filter(t => G.ownerOf(s, t) === p && !G.isWater(s, t)).sort((a, b) => danger(s, p, c, a, u) - danger(s, p, c, b, u) || a - b); if (m.length) run(['M', u.id, m[0]]); } return; }
  const sv = G.sacVal(s, u); if (sv) { const m = s.cities[s.own[u.t]], th = c.threat[m.id] || 0, army = s.units.filter(x => x.o === p).length, left = (s.mode === 'gloria' ? s.limit : 60) - s.turn; if (th < 1 && left > 3 && army > c.mine.length * (s.v > 10 ? 1.4 : .8) + (s.turn < 12 ? 1 + Math.min(2, c.goals.filter(x => x.solo).length) : 2) && (U[u.k].c <= 3 || u.hp < u.mx * .4) && sv * popVal(m) > (U[u.k].c || 2) * 1.6) return run(['S', u.id]); }
  if (G.canMedic(s, u) && tp.nbr[u.t].some(n => { const x = G.unitAt(s, n); return x && x.o === p && x.mx - x.hp >= 4; })) return run(['F', u.id]);
  const nav = naval(s) && !d.fly, mode = nav && d.hiela ? 'amph' : nav && !G.nada(s, u) ? 'barco' : d.fly || d.boat ? 'air' : G.nada(s, u) || G.isPas(s, p, 'marea') ? 'amph' : 'land', spots = [u.t, ...G.moves(s, u)];
  { const up = G.boatUps(s, u).sort((a, b) => power(b) - power(a)); if (!d.boat && (u.mv || s.players[p].stars < 9 || !c.foes.some(f => tp.d(f.t, u.t) <= 4 && tp.nbr[f.t].some(n => G.moja(s, n, p))))) up.length = 0; while (up.length && U[up[0]].c > s.players[p].stars) up.shift(); if (up.length && s.players[p].stars >= 5 && (c.foes.some(f => tp.d(f.t, u.t) < 5) || (nav && d.boat && s.players[p].stars >= 9))) { if (!run(['U', u.id, up[0]])) return; } }
  // meta de esta tropa
  let goal = null, gv = -1e9; for (const g of c.goals) { if (g.solo && c.taken[g.t] && c.taken[g.t] !== u.id) continue; const m = mapFor(s, p, c, g.t, mode)[u.t]; if (m >= 99) continue; const v = g.v + (g.foc ? W.foc : g.solo ? W.exp : 0) - m * (g.solo ? 1.7 : g.def ? 2 : .55) + (g.def && d.d >= 2 ? 1 : 0) - (g.def ? 2.5 * (c.taken['d' + g.t] || 0) : 0); if (v > gv) { gv = v; goal = g; } }
  let frt = -1; if (c.fr.length && (!goal || gv < 3)) { let bd = 99; for (const f of c.fr) { const x = tp.d(f, u.t) + (c.taken['f' + f] ? 3 : 0); if (x < bd) { bd = x; frt = f; } } if (frt >= 0) for (const n of G.within(tp, frt, 2)) c.taken['f' + n] = 1; }
  if (goal && goal.solo) c.taken[goal.t] = u.id; if (goal && goal.def) c.taken['d' + goal.t] = (c.taken['d' + goal.t] || 0) + 1;
  const gm = goal && (gv >= 3 || frt < 0) ? mapFor(s, p, c, goal.t, mode) : null, home = G.cityAt(s, u.t);
  let best = null, bs = -1e9; const t0 = u.t, mv0 = u.mv;
  for (const t of spots) {
    let ps = 0; if (gm) ps -= Math.min(gm[t], 30) * 1.5; else if (frt >= 0) ps -= tp.d(t, frt) * 1.2;
    const vil = s.vil[t], ct = G.cityAt(s, t);
    if (vil) ps += vil === 1 ? 7 : 4; if (ct && !G.amigo(s, ct.o, p)) ps += 9 + ct.l; else if (ct && ct.o !== p) ps -= 2; if (ct && ct.o === p && c.threat[ct.id] > 1) ps += 3 + Math.min(6, c.threat[ct.id]) * (d.fort ? 1 : .6); else if (ct && ct.o === p) ps -= 1.2;
    if (s.v > 10 && G.isPas(s, p, 'vispera') && d.c <= 3 && !d.boat) { const q = G.criptas(s, p, t); if (q && G.ownerOf(s, t) === p && !(s.cities[s.own[t]].sac === s.turn + 1)) ps += q * 1.8; }
    if (d.hiela) { let n = 0; for (const x of [t, ...tp.nbr[t]]) if (G.helable(s, x, p)) n += G.ownerOf(s, x) === p ? 1 : G.ownerOf(s, x) < 0 ? .75 : .4; ps += n * 1.1; }
    if (!d.fly && !d.jump && s.cub[t] === 'cieno' && !G.isPas(s, p, 'cienaga')) ps -= 1.5; if (d.flood && s.terr[t] === 'campo' && G.ownerOf(s, t) === p) ps += .5;
    const dg = danger(s, p, c, t, u) * W.ris; ps -= dg * (d.r > 1 ? 1.5 : .8) * (cost(u) / 5) * .8 * (c.go && goal && goal.foc ? .3 : 1 / Math.max(.8, c.bold || 1));
    if (!d.boat && !G.nada(s, u) && !d.fly && G.isWater(s, t)) ps -= nav && (gm || frt >= 0) ? .3 : 2.5;
    const mvd = t !== t0; let as = 0, at = -1;
    if (!u.at && (!mvd || d.dash) && (d.a > 0 || d.conv) && !(mvd && d.boat && !G.moja(s, t, p)) && !(mvd && !d.boat && !d.fly && !G.nada(s, u) && G.isWater(s, t))) {
      u.t = t; for (const f of c.foes) { if (f.hp <= 0 || f.o === p || tp.d(t, f.t) > d.r || G.unitAt(s, f.t) !== f) continue; let v;
        if (d.conv) v = cost(f) * 1.3; else { const r = G.calc(s, u, f), fc = G.cityAt(s, f.t);
          v = r.dmg / f.hp * cost(f) * .8 + (r.kill ? cost(f) * .5 + 2 : 0) - r.ret / u.hp * cost(u) * .7 - (r.ret >= u.hp ? cost(u) * .5 + 1 : 0);
          if (d.splash || d.zap || d.quake || d.boom) for (const x of tp.nbr[d.splash ? f.t : t]) { const y = x !== f.t && G.unitAt(s, x); if (y && !G.amigo(s, y.o, p) && G.seen(s, y, p)) { const q = G.calc(s, u, y).dmg * (d.zap ? 1 : .5); v += Math.min(1, q / y.hp) * cost(y) * .8 + (q >= y.hp ? cost(y) * .5 + 1 : 0); } } if (d.boom) v -= cost(u) * .9; if (!r.kill) { if (d.frio && !f.fz && !f.im) v += cost(f) * .3; if (d.tox && !f.pz) v += cost(f) * .12; if (d.raiz || d.push || d.pull) v += 1; } if (r.kill && G.isPas(s, p, 'colmillo')) v += cost(f) * .4;
          if (fc && fc.o !== p) v += r.kill ? 6 : 1.5; if (fc && fc.o === p) v += 5; else if (c.mine.some(m => tp.d(m.t, f.t) <= 2)) v += 1; if (r.kill && d.r === 1) v -= 0; }
        if (v > as) { as = v; at = f.t; } } u.t = t0; }
    if (u.k === 'espia' && !u.at) for (const e of s.cities) if (!G.amigo(s, e.o, p) && tp.d(t, e.t) <= 1) { const v = 5 + e.l * 3 ; if (v > as) { as = v; at = e.t; } }
    const sc = ps + as * 1.35 * W.atk - (mvd ? .05 : 0); if (sc > bs + 1e-6) { bs = sc; best = {t, at}; } }
  u.t = t0; u.mv = mv0; if (!best) return;
  if (best.t !== u.t) { run(['M', u.id, best.t]); u = G.unit(s, u.id); if (!u) return; }
  if (best.at >= 0) { if (G.targets(s, u).includes(best.at)) run(['A', u.id, best.at]); }
  else if (G.canHeal(s, u) && u.hp <= u.mx * .75) run(['H', u.id]); }

/* versión 11: lo que una casilla promete aunque todavía no dé nada */
function sitio(s, p, t, k, tp, pv, hz) { const tr = s.players[p].tribe, N = s.N; let v = 0; const mia = x => G.ownerOf(s, x) === p, vacia = x => !s.imp[x] && !s.vil[x] && !G.cityAt(s, x), cel = x => tp.nbr[x].filter(y => s.imp[y] === 'celda' && mia(y)).length;
  if (k === 'totem') { let d = 99; for (let x = 0; x < s.imp.length; x++) if (s.imp[x] === 'totem' && mia(x)) d = Math.min(d, tp.d(x, t)); v += d > 3 ? 5 * hz : 0; }
  if (k === 'cripta') { let b = 0; for (const x of tp.nbr[t]) if (mia(x) && vacia(x) && !G.isWater(s, x) && s.terr[x] !== 'monte') b = Math.max(b, G.criptas(s, p, x)); v += [4, 6, 6, 0][b] * hz; }
  if (tr === 'panal') { if (k === 'celda') { const l = tp.nbr[t].filter(x => mia(x) && vacia(x) && (s.terr[x] === 'campo' || s.terr[x] === 'bosque')).map(cel).filter(n => n < 2).sort((a, b) => b - a).slice(0, 2); for (const n of l) v += (n ? 2.6 : 1.3) * hz; } else if (G.BUILD[k].b && cel(t) === 2) v -= 4 * hz; if (k === 'celda' && cel(t) === 2) v -= 3 * hz; }
  if (k === 'prisma') { let n = 0; const X = t % N, Y = Math.floor(t / N); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) for (let q = 1; q <= 5; q++) { const c = X + a * q, d = Y + b * q; if (c < 0 || d < 0 || c >= N || d >= N) break; const x = d * N + c; if (!vacia(x) || s.terr[x] === 'monte') break; if (q >= G.NX.luzMin && mia(x) && s.terr[x] === 'campo') { n++; break; } } v += Math.min(2, n) * 2.2 * hz; }
  if (s.v > 11 && tr === 'confite' && G.BUILD[k].b && !gg0(k)) { let n = 0; for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const X = t % N, Y = Math.floor(t / N), en = q => { const c = X + a * q, d = Y + b * q; return c < 0 || d < 0 || c >= N || d >= N ? '' : mia(d * N + c) ? s.imp[d * N + c] : ''; }; if (en(1) === k || en(-1) === k || en(2) === k || en(-2) === k) n++; } v += Math.min(2, n) * .7 * hz; }
  return v; }
const gg0 = k => !!G.BUILD[k].uno;
const popVal = c => { const l = c.l + 1, rew = l === 2 ? 11 : l === 3 ? 6 : l === 4 ? 9 : 17; return (9 + rew) / l; };
function econ(s, p, c, run) {
  const tp = G.topo(s.N), P = s.players[p], cap = c.mine.length;
  for (let g = 0; g < (W.torpe ? 2 + Math.floor(s.turn / 6) : 40); g++) {
    for (const m of c.mine) while (m.o === p && m.pend.length) { const l = m.pend[0]; run(['L', m.id, l === 2 ? 0 : l === 3 ? (c.threat[m.id] > 2 ? 0 : 1) : l === 4 ? 0 : 1]); }
    const inc = G.income(s, p), rich = Math.min(1.5, Math.max(0, P.stars - inc * 1.3) / 25), opts = [], army = s.units.filter(u => u.o === p), left = Math.max(4, (s.mode === 'gloria' ? s.limit : 60) - s.turn), hz = Math.min(1, left / 12);
    const spots = {}, mares = naval(s), puertos = mares ? G.cuantos(s, p, 'puerto') : 0, solos = mares ? c.goals.filter(x => x.solo).length : 0, prisa = mares ? (puertos ? puertos < 1 + cap / 4 ? 4 : 0 : s.turn > 2 ? 16 : 8) : 0; // sitios útiles por edificio
    for (let t = 0; t < tp.T; t++) { if (G.ownerOf(s, t) !== p) continue; const m = s.cities[s.own[t]], pv = popVal(m) * hz;
      for (const k in B) { const b = B[k]; if (b.road || b.dem || b.to || b.tem || b.un || b.cubre) continue; const w = G.buildCheck(s, p, t, k); if (w === null || w.startsWith('Toca')) continue; const co = G.buildCost(s, p, k); if (b.mon) { opts.push({a: ['B', t, k], c: 0, v: 20 + 3 * pv - (s.res[t] ? 3 : 0) - (s.terr[t] === 'agua' ? 0 : 1)}); continue; } const gg = G.gain(s, p, t, k); let n = gg.pop + (gg.mas || 0); if (b.adj && n < 2) continue; if (k === 'perlera' && gg.inc < 1) continue; if (k === 'glaciar' && gg.inc < 1 && s.turn < 20) continue;
        let v = n * pv + gg.inc * 8 * hz;
        if (k === 'totem' && s.v < 11) v += (G.cuantos(s, p, 'totem') < 3 ? 5 : 0) * hz; if (k === 'cripta' && s.v < 11) { let q = 0; s.own.forEach((o, x) => { if (o === m.id && s.imp[x] === 'cripta') q++; }); v += (q < 2 ? 6 : 0) * hz; } if (k === 'arena' || k === 'osario') v += 8 * hz; if (k === 'laboratorio') v += Math.max(0, 20 - P.tech.length) * 1.4 * hz;
        if (['teatro', 'jalea', 'faro', 'panteon', 'obrador'].includes(k)) v += 5 * hz; if ((k === 'celda' || k === 'prisma' || k === 'altar') && s.v < 11) v += 1.2; if (k === 'musgal') v = Math.min(s.v > 10 ? G.NV.musgal(s, p, t) : 3, Math.floor(left / 3)) * popVal(m) * .8 * hz + (gg.mas || 0) * pv; if (s.v > 10) v += sitio(s, p, t, k, tp, pv, hz) + (gg.oro || 0); if (k === 'camara') v += 12 * hz; if (k === 'claro') v += (3 - gg.inc) * 3 * hz; if (k === 'arrecife' && G.has(s, p, 'agricultura')) v += 2; if (k === 'charca' && G.has(s, p, 'agricultura')) v += 1.5; if (k === 'vivero') v += 1; if (k === 'puerto') v += prisa - 1; if (s.res[t] && !b.res && k !== 'puerto') v -= s.res[t] === 'cultivo' && G.BUILD.granja && !G.buildCheck(s, p, t, 'granja') === false ? 1 : 4; if (k === 'cabana' && s.res[t] === 'animal' && G.has(s, p, 'caza')) v -= 3; if (G.isPas(s, p, 'selvana') && b.on === 'campo' && tp.nbr[t].some(x => s.imp[x] === 'claro')) v -= 1;
        if (b.pop && m.pop + n >= m.l + 1) v *= 1.25;
        v *= W.eco; if (w === '' || w === 'Te faltan estrellas') opts.push({a: ['B', t, k], c: co, v}); else (spots[b.tech] = spots[b.tech] || []).push([v, co]); }
      if (G.isPas(s, p, 'selvana') && s.res[t] === 'animal') { const w = G.buildCheck(s, p, t, 'encantar'), near = tp.nbr[t].filter(x => s.imp[x] === 'claro').length, army = s.units.filter(u => u.o === p).length; if (w === '' || w === 'Te faltan estrellas') opts.push({a: ['B', t, 'encantar'], c: 3, v: 9.5 * (army < cap * 2 + 3 || (c.threat[m.id] || 0) > 1 ? 1 : .5) - near * 9 * hz}); }
      if (G.isPas(s, p, 'abisal') && G.has(s, p, 'pesca')) { const w = G.buildCheck(s, p, t, 'inundar'); if (w !== null) { let free = 0; s.own.forEach((o, x) => { if (o === m.id && G.buildCheck(s, p, x, 'arrecife') !== null) free++; }); const co = G.buildCost(s, p, 'inundar'), v = free > 1 ? 0 : (pv - 2.2 + tp.nbr[t].filter(x => s.imp[x] === 'arrecife').length * .8 - (s.res[t] ? 4 : 0)); if (v > 0) { if (w === '' || w === 'Te faltan estrellas') opts.push({a: ['B', t, 'inundar'], c: co, v}); else (spots.caminos = spots.caminos || []).push([v * 1.3, co]); } } } }
      for (const k of ['templo', 'temploM', 'temploB', 'temploA']) if (G.isPas(s, p, 'cefira') || s.mode === 'gloria') { if (!G.isPas(s, p, 'cefira') && inc < 8 && P.stars < 30) break; for (let t = 0; t < tp.T; t++) if (G.ownerOf(s, t) === p && !s.res[t]) { const w = G.buildCheck(s, p, t, k); if (w === '' || w === 'Te faltan estrellas') { const m = s.cities[s.own[t]]; opts.push({a: ['B', t, k], c: G.buildCost(s, p, k), v: popVal(m) * hz + (G.isPas(s, p, 'cefira') ? 15 * hz : 0) + (s.mode === 'gloria' ? 12 : 0)}); break; } } }
    const war = c.foes.length ? Math.min(1, c.foes.reduce((a, f) => a + 1 / Math.max(1, Math.min(...c.mine.map(m => tp.d(m.t, f.t)))), 0)) : 0;
    const bestNow = Math.max(...G.trainList(s, p).filter(k => k !== 'helador' && (!U[k].tech || G.has(s, p, U[k].tech)) && !U[k].conv && k !== 'espia').map(power));
    for (const k of G.TECHS) if (G.canTech(s, p, k)) { const co = G.techCost(s, p, k); let v = 0;
      const val = kk => (spots[kk] || []).map(x => x[0] - x[1] * .85).filter(x => x > 0).sort((a, b) => b - a).slice(0, 5).reduce((a, x) => a + x, 0); v += val(k); for (const ch of G.TECHS) if (TECH[ch].p === k) v += val(ch) * .35;
      for (const ty of G.trainList(s, p)) if (U[ty].tech === k) { const pw = power(ty); v += Math.max(0, pw - bestNow * .8) * (.8 + war * 1.6) + (ty === 'defensor' ? war * 3 : 0); }
      if (k === 'equitacion' && s.turn < 8) v += 2; if (k === 'filosofia') v += cap * 1.6; if (k === 'caminos') v += cap * (G.isPas(s, p, 'aurea') ? 12 : 2); if (G.isPas(s, p, 'abaco')) v += 2.2 * hz; if (G.isPas(s, p, 'cefira') && ['meditacion', 'espiritu', 'espiritualidad'].includes(k)) v += 9; if (G.isPas(s, p, 'cefira') && k === 'arqueria') v += 3; if (G.isPas(s, p, 'colmillo') && ['equitacion', 'arqueria', 'herreria'].includes(k)) v += 4; if (G.isPas(s, p, 'escarcha') && k === 'navegacion') v += Math.min(6, G.hielos(s) / 9) * 7; if (G.isPas(s, p, 'cienaga') && k === 'construccion') v += war * 4; if (G.isPas(s, p, 'cienaga') && k === 'silvicultura') { let n = 0; s.own.forEach((o, t) => { if (o >= 0 && s.cities[o].o === p && s.terr[t] === 'bosque' && !s.imp[t]) n++; }); v += Math.min(8, n) * 3.5 * hz; } if (G.isPas(s, p, 'cienaga') && k === 'agricultura') v += G.cuantos(s, p, 'charca'); if (k === 'escalada') v += 2; if (k === 'arqueria') v += war * 2;
      if (mares && !G.isPas(s, p, 'escarcha')) { if (k === 'pesca' && !G.has(s, p, 'puerto')) v += 6; if (k === 'navegacion') v += puertos || G.isPas(s, p, 'abisal') ? 12 : 2; if (k === 'embestida' && puertos) v += 3 + war * 4; } opts.push({a: ['R', k], c: co, v: (v + (P.stars > co * 1.5 ? 4 : 0) + rich * 8) * hz * (1 + rich) * W.tec}); }
    if (G.has(s, p, 'caminos') && cap > 1) { const cp = c.mine.find(m => m.cap === p); if (cp) { const m = c.mine.filter(x => x !== cp && !x.con).sort((a, b) => tp.d(a.t, cp.t) - tp.d(b.t, cp.t) || a.id - b.id)[0];
      if (m) { const path = roadPath(s, p, m.t, cp.t); if (path && path.length <= 5) { const co = path.length * G.buildCost(s, p, 'camino'), v = popVal(m) * hz + popVal(cp) * hz + (G.isPas(s, p, 'aurea') ? 16 * hz : 0); const f = path.find(t => G.buildCheck(s, p, t, 'camino') === '' || G.buildCheck(s, p, t, 'camino') === 'Te faltan estrellas'); if (f !== undefined) opts.push({a: ['B', f, 'camino'], c: G.buildCost(s, p, 'camino'), v: v / Math.max(1, co) * G.buildCost(s, p, 'camino')}); } } } }
    const want = c.goals.filter(x => x.solo).length * .8 + cap * 1.2 + war * 4 + s.turn * .25 + (c.focus ? 2 : 0), need = Math.max(.25, 1.35 + (want - army.length) * .22) * (s.turn < 10 && army.length < 1 + cap + Math.min(3, c.goals.filter(x => x.solo).length) ? 1.6 : 1);
    for (const m of c.mine) { const th = c.threat[m.id] || 0; const cnt = {}; army.forEach(u => cnt[u.k] = (cnt[u.k] || 0) + 1);
      for (const k of G.trainList(s, p)) { const w = G.trainCheck(s, p, m, k); if (w !== '' && w !== 'Te faltan estrellas') continue; if (k === 'espia' || (U[k].conv && (cnt[k] || army.length < 6))) continue; const d = U[k];
        let v = (power(k) * 1.15 - 1.2) * need * (1 - Math.min(.6, (cnt[k] || 0) / (army.length + 3) * .9)) * (1 + rich) * W.mil; if (d.m > 1 && s.turn < 7) v += 1.5; if (th > 0) v = v * 1.25 + d.d * .8; if (k === 'helador') { let n = 0; for (const x of G.within(tp, m.t, 3)) if (P.ex[x] && G.helable(s, x, p)) n++; v = (cnt.helador || 0) > cap * .7 + 1 ? 0 : 3 + n * .55 * hz; } if (G.isPas(s, p, 'vispera') && d.c <= 3 && th < 1 && left > 4) v += popVal(m) * hz * (d.c === 2 ? 1.05 : .85); if (d.stiff && army.filter(u => U[u.k].stiff).length > army.length * .3) v *= .35; opts.push({a: ['T', m.id, k], c: d.c, v}); } }
    opts.forEach((o, i) => { o.r = o.v / (o.c + .5); o.i = i; }); opts.sort((a, b) => b.r - a.r || a.i - b.i);
    const ahorro = G.isPas(s, p, 'musgo') && s.turn > 3 && left > 5 && !c.mine.some(m => c.threat[m.id] > 2) ? Math.min(G.cuantos(s, p, 'camara') ? 30 : 15, Math.floor(s.turn * 1.2)) : 0, disp = P.stars - ahorro;
    const top = opts[0]; const thr = rich > .3 ? .02 : rich > .1 ? .4 : .8; if (!top || top.r < thr) break;
    const can = opts.find(o => o.c <= disp && o.r >= thr); if (!can) break;
    const threat = c.mine.some(m => c.threat[m.id] > 2);
    if (can !== top && !threat && top.r > can.r * 1.35 && top.c <= P.stars + inc && top.c > P.stars - can.c + inc) break; // ahorra para el siguiente turno
    if (run(can.a)) break; } }
function roadPath(s, p, a, b) { const tp = G.topo(s.N), pr = {[a]: -1}, q = [a]; for (let h = 0; h < q.length; h++) { const t = q[h]; if (t === b) { const o = []; let x = t; while (x !== -1) { if (!G.cityAt(s, x) && !s.road[x]) o.unshift(x); x = pr[x]; } return o; }
  for (const n of tp.nbr[t]) if (pr[n] === undefined && !G.isWater(s, n) && !s.vil[n] && (s.terr[n] !== 'monte' || s.v < 14 && G.has(s, p, 'escalada')) && (G.ownerOf(s, n) < 0 || G.ownerOf(s, n) === p) && s.players[p].ex[n]) { pr[n] = t; q.push(n); } } return null; }

/* ---------- Niveles ---------- */
G.NIVELES = {facil: 'Fácil', normal: 'Normal', pro: 'Pro'};
/* cuánto vale una posición para p: ciudades, ingresos, ejército y ★, restando lo del mejor rival. Cerca del final por puntos, lo que cuenta son los puntos */
function valora(s, p) { if (s.over) return G.gano(s, p) ? 1e6 : -1e6; const n = s.players.length, fin = s.mode === 'gloria' ? s.limit - s.turn : 99, f = i => { const P = s.players[i]; if (!P.alive) return 0; const Z = AI.Z || [.6, 6, 3, 1.1, 22, 6]; let v = P.stars * Z[0] + G.income(s, i) * Math.min(Z[1], fin) + P.tech.length * Z[2]; for (const u of s.units) if (u.o === i) v += cost(u) * (.35 + .65 * u.hp / u.mx) * Z[3]; for (const c of s.cities) if (c.o === i) { const e = G.unitAt(s, c.t); v += (Z[4] + c.l * Z[5] + c.pop / (c.l + 1) * 4 + (c.cap === i ? 8 : 0)) * (e && !G.amigo(s, e.o, i) ? .45 : 1); } return fin < 8 ? v * fin / 8 + G.score(s, i) / 22 * (1 - fin / 8) : v; };
  let yo = 0, el = 0, k = 0; for (let i = 0; i < n; i++) { const v = f(i); if (G.amigo(s, i, p)) yo += i === p ? v : v * .7; else { el += v; k++; } } return yo - el / Math.max(1, k) * (n === 2 ? 1 : n === 4 ? 1.7 : .8); }
/* lo que p sabe: sin las tropas rivales que no ve */
function supone(s, p) { const c = G.clone(s); c.units = c.units.filter(u => G.amigo(s, u.o, p) || G.seen(s, u, p)); return c; }
/* el bot pro juega el turno entero en una copia con cada plan, imagina dos rondas y se queda con el mejor: primero cómo mover las tropas y luego en qué gastar */
const TACTICA = [{ris: .45, atk: 1.4, foc: 3}, {ris: 1.8, foc: -3}, {exp: 6}], GASTO = [{mil: 1.6}, {mil: .6, eco: 1.3}, {tec: .4}, {tec: 1.8}, {mil: .1, tec: .1}];
function* piensa(s) { const p = s.cur, H = AI.H || 2, ve = w => { const c = supone(s, p); juega(c, w); for (let k = 0; k < H && !c.over; k++) { for (let q = 0; q < c.players.length && !c.over && c.cur !== p; q++) juega(c, BASE); if (k < H - 1 && !c.over && c.cur === p) juega(c, w); } return valora(c, p); };
  let best = BASE, bv = ve(BASE); for (const L of [AI.T || TACTICA, AI.E || GASTO]) { const b0 = best; for (const x of L) { yield; const w = {...b0, ...x}, v = ve(w); if (v > bv + 1e-6) { bv = v; best = w; } } } return best; }
function planea(s) { const g = piensa(s); let r; do r = g.next(); while (!r.done); return r.value; }

/* Juega el turno entero sobre s. Devuelve la lista de acciones. onAct(acción, efectos) es opcional. */
AI.turn = function (s, onAct) { G.pon(s.v, s); const n = s.players[s.cur].niv; return juega(s, n === 'pro' ? planea(s) : (AI.W || FORMAS)[n] || BASE, onAct); };
/* lo mismo sin congelar la pantalla: entre plan y plan deja respirar al móvil */
const porPartes = async (s, pausa) => { G.pon(s.v, s); if (s.players[s.cur].niv !== 'pro') return AI.turn(s); const g = piensa(s); let r; for (;;) { r = g.next(); if (r.done) break; await pausa(); } return juega(s, r.value); };
/* el turno se piensa en un hilo aparte, con el mismo código de reglas y de bots que ya lleva la página, para que el tablero no se pare mientras tanto. Si el móvil no deja abrir el hilo, falla o tarda demasiado, se piensa aquí por partes */
let hilo = null, nh = 0; const pide = new Map(), cierra = () => { if (hilo) hilo.terminate(); hilo = false; for (const f of pide.values()) f(null); pide.clear(); };
const abre = () => { if (hilo !== null) return hilo; hilo = false; try { const L = [...document.scripts].map(x => x.textContent), de = t => L.find(x => x.startsWith(t)), m = de('/* Prolitopia: motor de reglas'), i = de('/* Prolitopia: jugador automático'); if (!m || !i) return hilo;
  const url = URL.createObjectURL(new Blob([m, '\n;', i, '\n;onmessage = e => { let a = null; try { a = TRI_AI.turn(e.data.s); } catch (x) {} postMessage({n: e.data.n, a}); };'], {type: 'text/javascript'})); hilo = new Worker(url);
  hilo.onmessage = e => { const f = pide.get(e.data.n); pide.delete(e.data.n); if (f) f(e.data.a); }; hilo.onerror = cierra; } catch (x) { hilo = false; } return hilo; };
AI.calienta = () => { if (typeof Worker !== 'undefined' && typeof document !== 'undefined') abre(); };
AI.turnoSuave = async function (s, pausa) { const h = typeof Worker !== 'undefined' && typeof document !== 'undefined' && abre();
  if (h) { const a = await new Promise(ok => { const n = ++nh, fin = a => { clearTimeout(r); ok(a); }, r = setTimeout(cierra, 15000); pide.set(n, fin); try { h.postMessage({n, s}); } catch (x) { cierra(); } }); if (a) return a; }
  return porPartes(s, pausa); };
function juega(s, w, onAct) { W = w;
  const p = s.cur, acts = [], run = a => { const ev = []; const e = G.apply(s, a, ev); if (!e) { acts.push(a); if (onAct) onAct(a, ev); } return e; };
  let c = ctx(s, p); for (const m of c.mine) while (m.pend.length) run(['L', m.id, m.pend[0] >= 5 || (m.pend[0] === 3 && !(c.threat[m.id] > 2)) ? 1 : 0]);
  /* Farándula: saca del frente a la tropa más tocada y mete una sana */
  if (G.isPas(s, p, 'farandula')) { const tp = G.topo(s.N), cerca = t => tp.nbr[t].some(x => { const e = G.unitAt(s, x); return e && !G.amigo(s, e.o, p) && G.seen(s, e, p); }), mal = s.units.filter(u => u.o === p && u.hp <= u.mx * .45 && cerca(u.t)).sort((x, y) => cost(y) - cost(x) || x.id - y.id)[0];
    if (mal) { const m = G.papeles(s, p, mal.id).map(t => G.unitAt(s, t)).filter(u => u.hp > u.mx * .7 && !cerca(u.t) && U[u.k].d >= 1).sort((x, y) => U[y.k].d - U[x.k].d || x.id - y.id)[0]; if (m) run(['W', mal.id, m.t]); } }
  for (let pass = 0; pass < (W.torpe ? 2 : 3) && !s.over; pass++) { const tp = G.topo(s.N);
    const us = s.units.filter(u => u.o === p && (!u.mv || (!u.at && U[u.k].dash))).sort((a, b) => U[b.k].r - U[a.k].r || U[b.k].a - U[a.k].a || a.id - b.id); if (!us.length) break;
    for (const u0 of us) { if (s.over) break; const u = G.unit(s, u0.id); if (!u || u.o !== p || (W.torpe && (u.id * 7 + s.turn * 5) % 6 === 0 && !G.canCapture(s, u))) continue; c.foes = c.foes.filter(f => f.hp > 0 && f.o !== p && s.units.includes(f)); unitStep(s, p, c, u, run); if (acts.length && ['C', 'A'].includes(acts[acts.length - 1][0])) { const tk = c.taken; c = ctx(s, p); c.taken = tk; } } }
  if (!s.over) { c = ctx(s, p); econ(s, p, c, run); }
  if (!s.over) run(['E']); return acts; };
root.TRI_AI = AI; if (typeof module !== 'undefined') module.exports = AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
