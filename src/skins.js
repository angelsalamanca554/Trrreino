/* Prolitopia: skins. Cambian solo el dibujo de una tribu (tropas, ciudad, bosque, suelo, montañas y un edificio); las reglas no se tocan.
   Cada una vive en skins/<id>.webp y se descarga cuando hace falta. Las premium (p en skins-datos.js) cuestan más y traen movimiento y mundo propio; con «no» viajan en el juego pero no se venden todavía. Las medidas están en skins-datos.js.
   D.viste(jugadores) decide qué tribus van disfrazadas en la partida abierta; desde ahí, pedir el dibujo de «marea» devuelve el de su skin. */
(function (root) {
'use strict';
const D = root.TRI_DRAW, G = root.TRI, K = root.TRI_SKINS || {}, Z = D.piezas, BIO = D.BIO, IM = {}, PIDE = {}, CS = {}, Q = 2.5;
const S = root.TRI_SKIN = {todas: K, ids: Object.keys(K).filter(k => !K[k].no), de: t => Object.keys(K).filter(k => K[k].t === t && !K[k].no), precio: k => K[k].p || 2, vale: (k, t) => Object.hasOwn(K, String(k)) && K[k].t === t, lista: k => !!IM[k],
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
/* ---------- Movimiento ---------- las premium traen, además de la lámina quieta, una tira de NF fotogramas por nivel de ciudad y otra para el gigante.
   Se descargan solo cuando salen en pantalla y se guardan como mucho TOPE a la vez (si hay más a la vista, las que sobran se quedan quietas), para no llenar la memoria del móvil. Con S.mueve en falso todo se queda quieto */
const NF = 24, MS = 135, TOPE = 12, TI = new Map(), VI = {}; S.mueve = true; S.tiras = () => TI.size;
const tira = n => { let q = TI.get(n); const ya = performance.now(); if (q) { q.u = ya; TI.delete(n); TI.set(n, q); return q.ok ? q.i : null; } if (TI.size >= TOPE) { const v = TI.keys().next().value; if (ya - TI.get(v).u < 3000) return null; TI.get(v).i.removeAttribute('src'); TI.delete(v); } q = {i: new Image(), ok: false, u: ya}; TI.set(n, q); q.i.onload = () => { q.ok = true; }; q.i.onerror = () => { setTimeout(() => { if (TI.get(n) === q) TI.delete(n); }, 20000); }; q.i.decoding = 'async'; q.i.src = 'skins/' + n + '.webp'; return null; };
const foto = () => Math.floor(performance.now() / MS) % NF;
/* la ciudad: su lámina quieta con el trozo que se mueve cambiado */
const viva = (k, l, c) => { const a = S.mueve && K[k].an && K[k].an['c' + l], im = a && tira(k + '-c' + l); if (!im) return c; const f = foto(), id = k + l; let v = VI[id]; if (!v) { v = VI[id] = document.createElement('canvas'); v.width = c.width; v.height = c.height; ['w', 'h', 'ax', 'ay'].forEach(q => { v[q] = c[q]; }); v.f = -1; } if (v.f !== f) { v.f = f; const x = v.getContext('2d'); x.clearRect(0, 0, v.width, v.height); x.drawImage(c, 0, 0); x.clearRect(a[0], a[1], a[2], a[3]); x.drawImage(im, f % a[4] * a[2], Math.floor(f / a[4]) * a[3], a[2], a[3], a[0], a[1], a[2], a[3]); } return v; };
const vivoG = k => { const a = S.mueve && K[k].an && K[k].an.g, im = a && tira(k + '-g'); if (!im) return null; const f = foto(); let v = VI[k]; if (!v) { v = VI[k] = document.createElement('canvas'); v.width = a[0]; v.height = a[1]; const e = 1.55 / 3.6; v.w = a[0] * e; v.h = a[1] * e; v.ax = a[2] * e; v.ay = a[3] * e; v.f = -1; } if (v.f !== f) { v.f = f; const x = v.getContext('2d'); x.clearRect(0, 0, a[0], a[1]); x.drawImage(im, f % a[4] * a[0], Math.floor(f / a[4]) * a[1], a[0], a[1], 0, 0, a[0], a[1]); } return v; };
const HL = {}, brillo = (id, c) => { let h = HL[id]; if (!h) { const m = 24; h = HL[id] = document.createElement('canvas'); h.width = c.width + m * 2; h.height = c.height + m * 2; const x = h.getContext('2d'); x.shadowColor = '#4ff2ff'; for (const q of [22, 12, 6, 3]) { x.shadowBlur = q; x.drawImage(c, m, m); } const e = c.w / c.width; h.w = h.width * e; h.h = h.height * e; h.ax = c.ax + m * e; h.ay = c.ay + m * e; } return h; };
const pega = (x, c, px, py, s) => x.drawImage(c, px - c.ax * s, py - c.ay * s, c.w * s, c.h * s);

/* ---------- Tropas ---------- */
const uS = D.unitSprite, uH = D.unitHalo;
D.unitSprite = (k, tr, v) => { const l = look(tr), q = K[l]; if (!q) return uS(k, tr, v); const r = IM[l] && q.u[k === 'hidra' && v ? k + v : k]; return r ? corta(l, r, 1.55 / 5 * (G.UNITS[k].boat ? 1.06 : 1)) : uS(k, q.t, v); };
/* en el tablero el gigante se mueve; en las fichas se usa el quieto */
const uD = D.unit; D.unit = (x, k, tr, v, px, py, sc, dr) => { const l = look(tr), q = K[l], c = q && q.gk === k && !v && IM[l] && vivoG(l); if (!c) return uD(x, k, tr, v, px, py, sc, dr); sc = sc || 1; if (dr > 0) { x.save(); x.translate(px, py); x.scale(-sc, sc); x.drawImage(c, -c.ax, -c.ay, c.w, c.h); x.restore(); } else x.drawImage(c, px - c.ax * sc, py - c.ay * sc, c.w * sc, c.h * sc); };
const HG = {}; D.unitHalo = (x, k, tr, v, px, py, sc, dr) => { const l = look(tr), q = K[l]; if (!(S.mueve && q && q.gk === k && !v && IM[l])) { uH(x, k, l, v, px, py, sc, dr); return; } const u = D.unitSprite(k, tr, v); let h = HG[l]; if (!h) { h = HG[l] = brillo('g' + l, u); const y = h.getContext('2d'); y.shadowColor = 'transparent'; y.globalCompositeOperation = 'destination-out'; y.drawImage(u, 24, 24); } sc = sc || 1; x.save(); x.translate(px, py); x.scale(dr > 0 ? -sc : sc, sc); x.drawImage(h, -h.ax, -h.ay, h.w, h.h); x.restore(); };
/* ---------- Suelo ---------- las de cuadros (juguetes, hamburguesería…) alternan dos colores */
const gr = D.ground;
D.ground = (x, N, t, px, py, f, terr, bio) => { let l = look(bio); if (K[l] && K[l].g2 && (t % N + Math.floor(t / N)) % 2) l += '~'; gr(x, N, t, px, py, f, terr, l); };
/* ---------- Bosques, montañas y edificios ---------- */
const ob = D.obj, BOS = {bosque: 0, bosque2: 1, bosqueT: 2, bosque2T: 3};
D.obj = (x, k, px, py, bio, sc, halo) => { const l = look(bio), q = K[l]; if (q && IM[l] && k in BOS) { pega(x, corta(l, q.b[BOS[k]], 1 / Q), px, py, sc || 1); return; }
  if (q && q.o && q.o[k] && IM[l]) { const c = corta(l, q.o[k], 1 / Q); pega(x, halo ? brillo(l + k, c) : c, px, py, (sc || 1) * (k === 'animal' ? .8 : 1)); return; }
  const b = G.BUILD[k], e = b && b.tr && (K[bio] && K[bio].t === b.tr ? bio : look(b.tr)); if (e && K[e] && K[e].e === k && IM[e]) { pega(x, corta(e, K[e].k, 1 / Q), px, py, (sc || 1) * 1.02); return; } ob(x, k, px, py, l, sc, halo); };
/* ---------- Ciudades ---------- la muralla y la bandera son las mismas para todos, con el color de la tribu */
const ciu = D.city, {lam, pon, b, palo, at, mix} = Z;
const muro = () => { const c = '#c9c5ba', r = 35; b(0, 0, r, 2 * r, 13, 5, c); b(r, 0, 0, 5, 13, 2 * r, c); for (let i = 0; i < 7; i++) { b(-29 + i * 9.7, 13, r, 5, 4, 5, '#dedacf'); b(r, 13, -29 + i * 9.7, 5, 4, 5, '#dedacf'); } [[-r, r], [r, r], [r, -r]].forEach(q => { b(q[0], 0, q[1], 10, 20, 10, '#bdb9ad'); b(q[0], 20, q[1], 12, 4, 12, '#dedacf'); }); b(0, 0, r + 2.4, 13, 11, 1.6, '#5b3d25'); b(0, 0, r + 3, 1.4, 11, 1, '#3a2616', {raw: 1}); };
const bande = (col, h) => { palo([0, 0, 0], [0, h, 0], 1.1, '#7a4f2e'); at({p: [0, h, 0], ry: .5, k: .95}, () => { b(7, -11, 0, 14, 10, 1.4, col, {raw: 1}); b(16, -10, 0, 5, 8, 1.4, mix(col, -.18), {raw: 1}); }); };
D.city = (x, c, tr, px, py, sc) => { const l = look(tr), q = K[l]; if (!q || !IM[l]) return ciu(x, c, q ? q.t : tr, px, py, sc); sc = sc || 1; const r = q.c[Math.min(8, c.l) - 1];
  if (c.cap >= 0) { const h = r[6] ? 27 : 44; pon(x, lam('bska' + q.t + h, () => bande(G.TRIBES[q.t].col, h), {plano: 1}), px, py - Math.max(0, r[6] - 5) * Z.CP * sc, sc); }
  { const n = Math.min(8, c.l), q0 = corta(l, r, 1 / Q); pega(x, c.quieta ? q0 : viva(l, n, q0), px, py, sc); } if (c.wall) pon(x, lam('muro', muro), px, py, sc); };
/* ---------- Ambiente ---------- lluvia, nieve, ascuas… sobre el territorio de quien lleva una premium: como mucho una mota por casilla */
const AMB = {lluvia: [1, 90, 950, ['#bfe6ff', '#e6f6ff'], 1], nieve: [1, 80, 5200, ['#ffffff', '#dff3ff'], 0, 3], hojas: [1, 78, 5600, ['#c4203a', '#e8741f', '#7f1230'], 2, 4.2], oro: [-1, 52, 4600, ['#ffcf45', '#fff0a0'], 0, 2.6], chispa: [-1, 56, 2600, ['#7fe6ff', '#e0fbff'], 0, 2.4], chispav: [-1, 56, 4200, ['#b46bff', '#ffb84a'], 0, 2.6], luz: [-1, 56, 4400, ['#b6ff7a', '#ff6ad8'], 0, 2.6], burbujas: [-1, 62, 5000, ['#d8f4ff', '#ffffff'], 0, 3.2], cereales: [1, 80, 4600, ['#ff5a7a', '#ffd23a', '#4fb3e8', '#8fe07a'], 2, 3.6], ascuas: [-1, 70, 3400, ['#ff5a1a', '#ffb02a', '#fff2a8'], 0, 2.8], almas: [-1, 60, 5400, ['#6fffd0', '#c9fff0'], 0, 4], estrellas: [-1, 58, 4800, ['#ff9ad8', '#ffe45a', '#8fe0ff', '#c9a2ff'], 3, 3.4]};
D.ambiente = (x, t, px, py, tr, now) => { const q = K[look(tr)], a = S.mueve && q && AMB[q.fx]; if (!a) return; const h = D.H(t * 5 + 17); if (h > .55) return; const p = (now / a[2] + D.H(t + 71)) % 1, dx = (D.H(t * 3 + 5) - .5) * 76 + Math.sin(p * 6.283 + h * 20) * (a[4] === 1 ? 0 : 7), y = py + (D.H(t * 7 + 3) - .5) * 30 - (a[0] > 0 ? a[1] * (1 - p) : a[1] * p), al = Math.min(1, Math.min(p, 1 - p) * 5); x.globalAlpha = al * .9; x.fillStyle = x.strokeStyle = a[3][t % a[3].length];
  if (a[4] === 1) { x.lineWidth = 1.5; x.beginPath(); x.moveTo(px + dx + 3, y - 9); x.lineTo(px + dx, y); x.stroke(); } else if (a[4] === 2) { x.beginPath(); x.ellipse(px + dx, y, a[5], a[5] * (.35 + .5 * Math.abs(Math.sin(p * 14))), p * 9, 0, 7); x.fill(); } else if (a[4] === 3) { const e = a[5]; x.beginPath(); for (let i = 0; i < 10; i++) { const g = i * .6283 + p * 3, m = i % 2 ? e * .5 : e * 1.25; x[i ? 'lineTo' : 'moveTo'](px + dx + Math.cos(g) * m, y + Math.sin(g) * m); } x.closePath(); x.fill(); } else { const e = a[5] * (a[0] < 0 ? 1.1 - p * .5 : 1); x.fillRect(px + dx - e / 2, y - e / 2, e, e); } x.globalAlpha = 1; };
S.ambiental = tr => { const q = K[look(tr)]; return !!(S.mueve && q && q.fx); };
})(globalThis);
