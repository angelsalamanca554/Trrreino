/* Trirreino: skins. Cambian solo el dibujo de una tribu (tropas, ciudad, bosque, suelo, montañas y un edificio); las reglas no se tocan.
   Cada una vive en skins/<id>.webp y se descarga cuando hace falta. Las medidas están en skins-datos.js.
   D.viste(jugadores) decide qué tribus van disfrazadas en la partida abierta; desde ahí, pedir el dibujo de «marea» devuelve el de su skin. */
(function (root) {
'use strict';
const D = root.TRI_DRAW, G = root.TRI, K = root.TRI_SKINS || {}, Z = D.piezas, BIO = D.BIO, IM = {}, PIDE = {}, CS = {}, Q = 2.5;
const S = root.TRI_SKIN = {todas: K, ids: Object.keys(K), de: t => Object.keys(K).filter(k => K[k].t === t), vale: (k, t) => Object.hasOwn(K, String(k)) && K[k].t === t, lista: k => !!IM[k],
  url: (k, m) => 'skins/' + k + (m ? '-m' : '') + '.webp',
  /* descarga la lámina de una skin; si falla, la tribu se queda con su aspecto de siempre */
  carga: k => PIDE[k] = PIDE[k] || new Promise(ok => { const i = new Image(); i.onload = () => { IM[k] = i; ok(true); }; i.onerror = () => { delete PIDE[k]; ok(false); }; i.src = S.url(k); })};
for (const k in K) { const q = K[k], b = BIO[q.t]; BIO[k] = {...b, g: q.g, r: q.r}; if (q.g2) BIO[k + '~'] = {...BIO[k], g: q.g2}; const m = Z.MON[q.t]; Z.MON[k] = {p: m.p, ru: m.ru, ...q.m}; Z.ANI[k] = Z.ANI[q.t]; Z.FRU[k] = Z.FRU[q.t]; }
if (K.cinemudo) { Z.ANI.cinemudo = () => Z.bicho({c: '#e8e8ea', cu: 14, l: 12, crin: '#2b2b2f', cola: '#77777d', pan: '#a9a9ae', mo: '#c4c4c6'}); Z.FRU.cinemudo = ['#77777d', '#f4f4f6']; BIO.cinemudo.f = ['#77777d', '#8c8c90']; }
let puesta = {};
/* aspecto que toca para una tribu: su skin si la lleva y ya ha cargado */
const look = D.look = t => { const k = puesta[t]; return k && IM[k] ? k : t; };
D.viste = (ps, al) => { puesta = {}; for (const p of ps || []) if (S.vale(p.skin, p.tribe)) { puesta[p.tribe] = p.skin; if (!IM[p.skin]) S.carga(p.skin).then(ok => { if (ok && al) al(); }); } };
D.sello = () => Object.keys(puesta).map(look).join('.');
const corta = (k, r, f) => { const id = k + r[0] + '_' + r[1]; let c = CS[id]; if (!c) { c = CS[id] = document.createElement('canvas'); c.width = r[2]; c.height = r[3]; c.getContext('2d').drawImage(IM[k], r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); c.w = r[2] * f; c.h = r[3] * f; c.ax = r[4] * f; c.ay = r[5] * f; } return c; };
const pega = (x, c, px, py, s) => x.drawImage(c, px - c.ax * s, py - c.ay * s, c.w * s, c.h * s);

/* ---------- Tropas ---------- */
const uS = D.unitSprite, uH = D.unitHalo;
D.unitSprite = (k, tr, v) => { const l = look(tr), q = K[l]; if (!q) return uS(k, tr, v); const r = IM[l] && q.u[k === 'hidra' && v ? k + v : k]; return r ? corta(l, r, 1.55 / 5 * (G.UNITS[k].boat ? 1.06 : 1)) : uS(k, q.t, v); };
D.unitHalo = (x, k, tr, ...a) => uH(x, k, look(tr), ...a);
/* ---------- Suelo ---------- las de cuadros (juguetes, hamburguesería…) alternan dos colores */
const gr = D.ground;
D.ground = (x, N, t, px, py, f, terr, bio) => { let l = look(bio); if (K[l] && K[l].g2 && (t % N + Math.floor(t / N)) % 2) l += '~'; gr(x, N, t, px, py, f, terr, l); };
/* ---------- Bosques, montañas y edificios ---------- */
const ob = D.obj, BOS = {bosque: 0, bosque2: 1, bosqueT: 2, bosque2T: 3};
D.obj = (x, k, px, py, bio, sc, halo) => { const l = look(bio), q = K[l]; if (q && IM[l] && k in BOS) { pega(x, corta(l, q.b[BOS[k]], 1 / Q), px, py, sc || 1); return; }
  const b = G.BUILD[k], e = b && b.tr && (K[bio] && K[bio].t === b.tr ? bio : look(b.tr)); if (e && K[e] && K[e].e === k && IM[e]) { pega(x, corta(e, K[e].k, 1 / Q), px, py, (sc || 1) * 1.02); return; } ob(x, k, px, py, l, sc, halo); };
/* ---------- Ciudades ---------- la muralla y la bandera son las mismas para todos, con el color de la tribu */
const ciu = D.city, {lam, pon, b, palo, at, mix} = Z;
const muro = () => { const c = '#c9c5ba', r = 35; b(0, 0, r, 2 * r, 13, 5, c); b(r, 0, 0, 5, 13, 2 * r, c); for (let i = 0; i < 7; i++) { b(-29 + i * 9.7, 13, r, 5, 4, 5, '#dedacf'); b(r, 13, -29 + i * 9.7, 5, 4, 5, '#dedacf'); } [[-r, r], [r, r], [r, -r]].forEach(q => { b(q[0], 0, q[1], 10, 20, 10, '#bdb9ad'); b(q[0], 20, q[1], 12, 4, 12, '#dedacf'); }); b(0, 0, r + 2.4, 13, 11, 1.6, '#5b3d25'); b(0, 0, r + 3, 1.4, 11, 1, '#3a2616', {raw: 1}); };
const bande = (col, h) => { palo([0, 0, 0], [0, h, 0], 1.1, '#7a4f2e'); at({p: [0, h, 0], ry: .5, k: .95}, () => { b(7, -11, 0, 14, 10, 1.4, col, {raw: 1}); b(16, -10, 0, 5, 8, 1.4, mix(col, -.18), {raw: 1}); }); };
D.city = (x, c, tr, px, py, sc) => { const l = look(tr), q = K[l]; if (!q || !IM[l]) return ciu(x, c, q ? q.t : tr, px, py, sc); sc = sc || 1; const r = q.c[Math.min(8, c.l) - 1];
  if (c.cap >= 0) { const h = r[6] ? 27 : 44; pon(x, lam('bska' + q.t + h, () => bande(G.TRIBES[q.t].col, h), {plano: 1}), px, py - Math.max(0, r[6] - 5) * Z.CP * sc, sc); }
  pega(x, corta(l, r, 1 / Q), px, py, sc); if (c.wall) pon(x, lam('muro', muro), px, py, sc); };
})(globalThis);
