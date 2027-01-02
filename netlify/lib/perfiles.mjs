// Perfiles de Prolitopia: nombre y contraseña, monedas, tribus compradas e historial.
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import '../../src/engine.js';
import '../../src/ai.js';
import { SKINS, CARAS } from './skins.mjs';
import { amigos, online, sientate, levanta } from './amigos.mjs';
import { avisos, empuja } from './empuja.mjs';
const G = globalThis.TRI, AI = globalThis.TRI_AI;
export const INICIO = 2, PRECIO = 1, PRECIO_SKIN = 2; // monedas al empezar y lo que cuesta una tribu y una skin normal (las premium, en CARAS); lo que da cada puesto está en G.PREMIOS (src/engine.js)
const err = (error, status = 400) => ({ status, body: { error } });
export const slug = n => String(n || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = (c, sal) => scryptSync(String(c), sal, 32).toString('hex'), sha = t => createHash('sha256').update(t).digest('hex');
const igual = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const clave = id => 'perfil/' + id;
/* lo que ve el propio jugador; la contraseña y las sesiones no salen nunca */
// en la 2.0 cuatro skins se cambiaron por otras: quien tenía la vieja tiene la nueva
export const CAMBIO = { bomberos: 'voltio', disco: 'planetas', magia: 'horrores', mariposas: 'escarabajos' }, susSkins = p => [...new Set((p.k || []).map(k => CAMBIO[k] || k))];
const vista = p => ({ n: p.n, m: p.m, t: p.t, k: susSkins(p), j: p.j, g: p.g, vs: p.vs, ult: p.ult });
/* cambia un perfil sin pisar otro cambio simultáneo; f devuelve un error, o false para no guardar */
async function cambia(store, id, f) { for (let i = 0; i < 6; i++) { const r = await store.getWithMetadata(clave(id), { type: 'json' }); if (!r) return { error: err('Ese perfil no existe', 404) }; const p = r.data, e = f(p); if (e && e.status) return { error: e }; if (e === false) return { p }; const w = await store.setJSON(clave(id), p, { onlyIfMatch: r.etag }); if (!w || w.modified !== false) return { p }; await new Promise(k => setTimeout(k, 40 + Math.random() * 120)); } return { error: err('Prueba otra vez', 409) }; }
/* perfil al que pertenece una sesión */
export async function quien(store, tk) { const [id, s] = String(tk || '').split('.'); if (!/^[a-z0-9-]{2,20}$/.test(id || '') || !s) return null; const p = await store.get(clave(id), { type: 'json' }); return p && p.s.includes(sha(s)) ? { id, p } : null; }
const sesion = p => { const s = randomBytes(24).toString('hex'); p.s = [sha(s), ...p.s].slice(0, 8); return s; };
/* apunta una partida terminada, una sola vez por partida */
const apunta = (p, id, x) => { if (p.ids.includes(id)) return false; p.ids = [id, ...p.ids].slice(0, 400); if (x.donde === 'online') { const o = online(p); p.on = { j: o.j + 1, g: o.g + (x.gano ? 1 : 0) }; levanta(p, id); } p.j++; if (x.gano) p.g++; p.m += G.monedas(x.puesto, x.con.length + 1, x.bots, x.niv, x.libre);
  for (const r of x.rivales) { const v = p.vs[r.id] = p.vs[r.id] || { n: r.n, j: 0, g: 0, p: 0 }; v.n = r.n; v.j++; if (x.gano) v.g++; else if (r.gano) v.p++; }
  p.ult = [{ f: x.f, g: x.gano ? 1 : 0, o: x.puesto, t: x.tribu, d: x.donde, c: x.con, w: x.ganador, ...(x.libre ? { li: 1 } : {}) }, ...p.ult].slice(0, 20); };
const asientos = meta => [0, 1, 2, 3].slice(0, meta && [2, 4].includes(meta.np) ? meta.np : 3);
/* repite una sala entera con las reglas del juego para saber quién ganó de verdad */
export function repite(meta, seats, turns) { const u = [], ids = asientos(meta), cfg = { ...meta, players: ids.map(k => { let t = seats[k].tribe; if (!G.TRIBES[t] || u.includes(t)) { const L = G.TRIBE_KEYS.filter(q => !ids.some(z => seats[z].tribe === q) && !u.includes(q)); t = L[Math.abs(meta.seed | 0) % L.length]; } u.push(t); return { name: String(seats[k].name).slice(0, 14), tribe: t, bot: !!seats[k].bot, ...(seats[k].bot && meta.niv ? { niv: String(meta.niv) } : {}) }; }) };
  const s = G.create(cfg); let n = 0, nb = 0, tope = 0; while (!s.over && tope++ < 3000) { if (s.players[s.cur].bot) { /* lo que pensó un bot pro viene ya hecho en el siguiente turno de una persona: rehacerlo aquí tardaría demasiado */ const p = s.cur, L = s.players[p].niv === 'pro' && turns[n] && Array.isArray(turns[n].b) ? turns[n].b[nb++] : null; if (Array.isArray(L)) for (const a of L) { if (s.over || s.cur !== p) break; G.apply(s, a, []); } if (!s.over && s.cur === p) { if (s.players[p].niv === 'pro' && Array.isArray(L)) G.apply(s, ['E'], []); else AI.turn(s); } continue; } nb = 0; const v = turns[n++]; if (!v || !Array.isArray(v.a)) return null; for (const a of v.a) { if (s.over) break; G.apply(s, a, []); } } return s.over ? { w: s.over.w, tribus: u, orden: G.puestos(s), gan: ids.filter(i => G.gano(s, i)) } : null; }

/* avisa a quien le toca (o a todos, si la partida ha acabado) después de subir un turno */
export async function avisaTurno(store, code, sitio, quita, envia) {
  const ids = sitio === 'fin' ? [0, 1, 2, 3] : [sitio], S = await Promise.all([0, 1, 2, 3].map(i => store.get(code + '/seat-' + i, { type: 'json' }))), otros = i => S.filter((x, k) => x && k !== i).map(x => x.name);
  await Promise.all(ids.filter(i => i !== quita && S[i] && S[i].p).map(i => empuja(store, S[i].p, { c: code, t: sitio === 'fin' ? 'La partida ha terminado' : 'Te toca', b: 'Contra ' + otros(i).join(otros(i).length > 2 ? ', ' : ' y ') }, cambia, envia)));
}
/* quien se sienta en una sala la tiene entre las suyas */
export const apuntaSala = (store, id, code) => cambia(store, id, p => sientate(p, code));
/* la skin con la que se sienta alguien: solo si es suya y es de la tribu que lleva */
export const skinDe = (p, tribu, k) => { k = typeof k === 'string' ? CAMBIO[k] || k : ''; return k && susSkins(p).includes(k) && SKINS[k] === tribu ? k : ''; };

export async function perfiles(op, b, store, sala) {
  if (op === 'crear') { const n = String(b.n || '').trim().replace(/\s+/g, ' ').slice(0, 14), id = slug(n), c = String(b.c || ''); if (id.length < 2 || id.length > 20) return err('El nombre necesita al menos 2 letras o números'); if (c.length < 4 || c.length > 100) return err('La contraseña necesita al menos 4 caracteres');
    const sal = randomBytes(16).toString('hex'), p = { n, sal, h: hash(c, sal), s: [], m: INICIO, t: [], k: [], j: 0, g: 0, vs: {}, ult: [], ids: [], mal: 0, hasta: 0 }, s = sesion(p), r = await store.setJSON(clave(id), p, { onlyIfNew: true }); if (r && r.modified === false) return err('Ese nombre ya está cogido. Si es tuyo, entra con tu contraseña.', 409); return { body: { tk: id + '.' + s, ...vista(p) } }; }
  if (op === 'entrar') { const id = slug(b.n); if (!id) return err('Escribe tu nombre'); let s = null, falla = null; const r = await cambia(store, id, p => { falla = null; if (p.hasta > Date.now()) return err('Demasiados intentos. Espera unos minutos.', 429); if (!igual(p.h, hash(b.c, p.sal))) { falla = err('La contraseña no es correcta', 401); if (++p.mal >= 8) { p.mal = 0; p.hasta = Date.now() + 300000; } return; } p.mal = 0; s = sesion(p); }); if (r.error) return r.error; return falla || { body: { tk: id + '.' + s, ...vista(r.p) } }; }
  const q = await quien(store, b.tk); if (!q) return err('Vuelve a entrar en tu perfil', 401);
  const am = await amigos(op, b, q, store, { cambia, clave, slug, err }); if (am) return am;
  const av = await avisos(op, b, q, store, cambia); if (av) return av;
  if (op === 'yo') return { body: vista(q.p) };
  if (op === 'salir') { const h = sha(String(b.tk).split('.')[1]); await cambia(store, q.id, p => { p.s = p.s.filter(x => x !== h); }); return { body: { ok: true } }; }
  /* una skin: hace falta tener ya su tribu. Los perfiles antiguos no traen la lista k */
  if (op === 'compra' && b.k !== undefined) { const k = String(b.k); if (!Object.hasOwn(SKINS, k)) return err('Esa skin no existe'); const pr = Object.hasOwn(CARAS, k) ? CARAS[k] : PRECIO_SKIN; const r = await cambia(store, q.id, p => { p.k = susSkins(p); if (p.k.includes(k)) return false; if (!p.t.includes(SKINS[k])) return err('Primero necesitas la tribu de esa skin', 403); if (p.m < pr) return err(pr > 1 ? `Cuesta ${pr} monedas y tienes ${p.m}.` : 'No tienes monedas. Gana una partida para conseguir más.', 402); p.m -= pr; p.k.push(k); }); return r.error || { body: vista(r.p) }; }
  if (op === 'compra') { if (!Object.hasOwn(G.TRIBES, String(b.t))) return err('Esa tribu no existe'); const r = await cambia(store, q.id, p => { if (p.t.includes(b.t)) return false; if (p.m < PRECIO) return err('No tienes monedas. Gana una partida para conseguir más.', 402); p.m -= PRECIO; p.t.push(b.t); }); return r.error || { body: vista(r.p) }; }
  if (op === 'fin' && b.code) { const code = String(b.code); if (!/^[A-Z0-9]{5}$/.test(code)) return err('Sala no válida'); const { meta, seats, turns } = await sala(code); const ids = asientos(meta), rival = (i, k) => k !== i && (ids.length !== 4 || !!(meta && meta.libre) || (k - i) % 2 !== 0); if (!meta || !ids.every(i => seats[i])) return err('Esa sala no existe', 404); if (!ids.some(i => seats[i].p === q.id)) return { body: { ...vista(q.p), cuenta: false } };
    let f = await store.get(code + '/fin', { type: 'json' }); if (!f) { f = repite(meta, seats, turns); if (!f) return err('La partida no ha terminado todavía', 409); f.f = Date.now(); await store.setJSON(code + '/fin', f, { onlyIfNew: true }); }
    /* se apunta a todos, aunque alguno no llegue a abrir el final */
    let mio = null; for (const i of ids) if (seats[i].p) { const r = await cambia(store, seats[i].p, p => apunta(p, code, { gano: f.gan ? f.gan.includes(i) : f.w === i, puesto: f.orden ? f.orden.indexOf(i) + 1 : f.w === i ? 1 : 3, bots: !ids.some(k => rival(i, k) && !seats[k].bot), niv: meta.niv, libre: !!meta.libre, tribu: f.tribus[i], donde: 'online', f: f.f, ganador: seats[f.w].name, con: ids.filter(k => k !== i).map(k => seats[k].name), rivales: ids.filter(k => rival(i, k) && seats[k].p && seats[k].p !== seats[i].p).map(k => ({ id: seats[k].p, n: seats[k].name, gano: f.gan ? f.gan.includes(k) : f.w === k })) })); if (seats[i].p === q.id && r.p) mio = r.p; }
    return { body: vista(mio || q.p) }; }
  /* contra bots no hay sala que repetir: lo cuenta el propio móvil */
  if (op === 'fin') { const id = String(b.id || ''); if (!/^[a-z0-9]{6,20}$/i.test(id)) return err('Partida no válida'); const r = await cambia(store, q.id, p => apunta(p, id, { gano: b.g === true, puesto: b.g === true ? 1 : b.o === 2 && b.con?.length === 2 ? 2 : 4, bots: true, niv: b.niv, tribu: Object.hasOwn(G.TRIBES, String(b.t)) ? b.t : '', donde: 'bots', f: Date.now(), ganador: String(b.w || '').slice(0, 14), con: (Array.isArray(b.con) ? b.con : []).slice(0, 3).map(x => String(x).slice(0, 14)), rivales: [] })); return r.error || { body: vista(r.p) }; }
  return err('Petición no válida');
}
