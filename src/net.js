/* Prolitopia: conexión entre móviles. Solo viajan las acciones de cada turno; cada móvil calcula la partida. */
(function (root) {
'use strict';
const NET = {}, pad = n => String(n).padStart(4, '0');
NET.newCode = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let o = ''; const r = crypto.getRandomValues(new Uint8Array(5)); for (const x of r) o += a[x % a.length]; return o; };

/* --- Servidor propio en Netlify --- */
const web = {id: 'web', label: 'servidor propio'};
const api = async (path, body) => { const r = await fetch('/api/' + path, body ? {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)} : {cache: 'no-store'}); if (!r.ok && r.status !== 409) { let m = ''; try { m = (await r.json()).error; } catch (e) {} throw new Error(m || 'El servidor no responde (' + r.status + ')'); } return r.json(); };
web.create = (c, meta) => api(c + '/meta', meta).then(r => r.ok);
web.seat = (c, i, v) => api(c + '/seat-' + i, v).then(r => r.ok);
/* a: a quién le toca después, para que el servidor le avise */
web.turn = (c, n, v) => api(c + '/turn-' + pad(n) + (v.e ? '?a=' + (v.e.o ? 'fin' : v.e.c) : ''), v).then(r => r.ok || r.igual);
web.vivo = (c, v) => api(c + '/vivo', v);
/* ya: dentro de la partida basta con el turno que se espera y lo que va haciendo el rival, que al servidor le cuesta mucho menos */
web.read = (c, from, ya) => api(c + '?desde=' + (from || 0) + (ya ? '&j=1' : ''));
/* cada: cuántos ms hasta volver a preguntar. Lo que devuelve sirve para dejar de mirar, y su .ya para mirar ahora mismo */
web.watch = function (c, cb, bad, from, cada, ya) { let stop = false, tm, va = 0; const loop = async () => { if (stop || va) return; va = 1;
    if (!document.hidden) try { const r = await web.read(c, from(), ya); if (!stop) cb(r); } catch (e) { bad(e); } va = 0; clearTimeout(tm); if (!stop) tm = setTimeout(loop, document.hidden ? 15000 : cada ? cada() : 4000); };
  const wake = () => { if (!document.hidden) { clearTimeout(tm); loop(); } }; document.addEventListener('visibilitychange', wake); loop(); return Object.assign(() => { stop = true; clearTimeout(tm); document.removeEventListener('visibilitychange', wake); }, {ya: wake}); };

/* --- Base de datos del artefacto de Claude --- */
function dbAdapter(db) {
  const D = {id: 'db', label: 'Claude'}, once = async (path, v) => { const d = db.doc(path), h = Math.random().toString(36).slice(2), a = await d.acquire({holder: h, ttlMs: 4000}); if (!a.acquired) return false;
    const s = await d.get(), x = s.data(); if (x && x.v) return JSON.stringify(x.v) === JSON.stringify(v); await d.set({v}); return true; };
  D.create = (c, m) => once('salas/' + c, m); D.seat = (c, i, v) => once('salas/' + c + '/sitios/' + i, v); D.turn = (c, n, v) => once('salas/' + c + '/turnos/' + pad(n), v);
  D.vivo = (c, v) => db.doc('salas/' + c + '/vivo/ahora').set({v});
  const list = (q, n) => { const o = {}; q.docs.forEach(d => { const x = d.data(); if (x && x.v) o[+d.id] = x.v; }); return o; };
  D.read = async c => { const [m, s, t] = await Promise.all([db.doc('salas/' + c).get(), db.collection('salas/' + c + '/sitios').get(), db.collection('salas/' + c + '/turnos').limit(1000).get()]); const x = m.data(); return {meta: x && x.v || null, seats: list(s), turns: list(t)}; };
  D.watch = function (c, cb, bad) { const st = {seats: {}, turns: {}}; const e = x => bad(new Error('Se ha perdido la conexión (' + x.code + ')'));
    const a = db.collection('salas/' + c + '/sitios').onSnapshot(q => { st.seats = list(q); cb({seats: st.seats, turns: st.turns}); }, e), b = db.collection('salas/' + c + '/turnos').limit(1000).onSnapshot(q => { st.turns = list(q); cb({seats: st.seats, turns: st.turns}); }, e), v = db.doc('salas/' + c + '/vivo/ahora').onSnapshot(s => { const x = s.data(); if (x && x.v) cb({seats: st.seats, turns: st.turns, vivo: x.v}); }, () => {}); return () => { a(); b(); v(); }; };
  return D; }

NET.online = null; NET.why = '';
NET.ready = (async () => {
  if (root.claude && root.claude.use) { try { const [db, user] = await Promise.all([root.claude.use('db'), root.claude.use('user')]); if (db) { const w = user ? await user.can('data.write') : null; if (w === false) NET.why = 'Tu cuenta solo puede mirar aquí. Pide a quien creó el juego que te invite como Editor.'; else NET.online = dbAdapter(db); } else NET.why = 'Entra con tu cuenta de Claude para jugar en salas.'; } catch (e) { NET.why = 'Las salas no están disponibles aquí.'; } return NET.online; }
  try { const r = await fetch('/api/hola', {cache: 'no-store'}); if (r.ok && (await r.json()).ok) NET.online = web; } catch (e) {} if (!NET.online) NET.why = 'Esta copia no tiene servidor de salas.'; return NET.online; })();

root.TRI_NET = NET;
})(globalThis);
