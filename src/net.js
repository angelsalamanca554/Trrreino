/* Trirreino: conexión entre móviles. Solo viajan las acciones de cada turno; cada móvil calcula la partida. */
(function (root) {
'use strict';
const NET = {}, pad = n => String(n).padStart(4, '0');
NET.newCode = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let o = ''; const r = crypto.getRandomValues(new Uint8Array(5)); for (const x of r) o += a[x % a.length]; return o; };

/* --- Servidor propio en Netlify --- */
const web = {id: 'web', label: 'servidor propio'};
const api = async (path, body) => { const r = await fetch('/api/' + path, body ? {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)} : {cache: 'no-store'}); if (!r.ok && r.status !== 409) { let m = ''; try { m = (await r.json()).error; } catch (e) {} throw new Error(m || 'El servidor no responde (' + r.status + ')'); } return r.json(); };
web.create = (c, meta) => api(c + '/meta', meta).then(r => r.ok);
web.seat = (c, i, v) => api(c + '/seat-' + i, v).then(r => r.ok);
web.turn = (c, n, v) => api(c + '/turn-' + pad(n), v).then(r => r.ok || r.igual);
web.read = (c, from) => api(c + '?desde=' + (from || 0));
web.watch = function (c, cb, bad, from) { let stop = false, tm; const loop = async () => { if (stop) return;
    if (!document.hidden) try { const r = await web.read(c, from()); if (!stop) cb(r); } catch (e) { bad(e); } tm = setTimeout(loop, document.hidden ? 15000 : 4000); };
  const wake = () => { if (!document.hidden) { clearTimeout(tm); loop(); } }; document.addEventListener('visibilitychange', wake); loop(); return () => { stop = true; clearTimeout(tm); document.removeEventListener('visibilitychange', wake); }; };

/* --- Base de datos del artefacto de Claude --- */
function dbAdapter(db) {
  const D = {id: 'db', label: 'Claude'}, once = async (path, v) => { const d = db.doc(path), h = Math.random().toString(36).slice(2), a = await d.acquire({holder: h, ttlMs: 4000}); if (!a.acquired) return false;
    const s = await d.get(), x = s.data(); if (x && x.v) return JSON.stringify(x.v) === JSON.stringify(v); await d.set({v}); return true; };
  D.create = (c, m) => once('salas/' + c, m); D.seat = (c, i, v) => once('salas/' + c + '/sitios/' + i, v); D.turn = (c, n, v) => once('salas/' + c + '/turnos/' + pad(n), v);
  const list = (q, n) => { const o = {}; q.docs.forEach(d => { const x = d.data(); if (x && x.v) o[+d.id] = x.v; }); return o; };
  D.read = async c => { const [m, s, t] = await Promise.all([db.doc('salas/' + c).get(), db.collection('salas/' + c + '/sitios').get(), db.collection('salas/' + c + '/turnos').limit(1000).get()]); const x = m.data(); return {meta: x && x.v || null, seats: list(s), turns: list(t)}; };
  D.watch = function (c, cb, bad) { const st = {seats: {}, turns: {}}; const e = x => bad(new Error('Se ha perdido la conexión (' + x.code + ')'));
    const a = db.collection('salas/' + c + '/sitios').onSnapshot(q => { st.seats = list(q); cb({seats: st.seats, turns: st.turns}); }, e), b = db.collection('salas/' + c + '/turnos').limit(1000).onSnapshot(q => { st.turns = list(q); cb({seats: st.seats, turns: st.turns}); }, e); return () => { a(); b(); }; };
  return D; }

NET.online = null; NET.why = '';
NET.ready = (async () => {
  if (root.claude && root.claude.use) { try { const [db, user] = await Promise.all([root.claude.use('db'), root.claude.use('user')]); if (db) { const w = user ? await user.can('data.write') : null; if (w === false) NET.why = 'Tu cuenta solo puede mirar aquí. Pide a quien creó el juego que te invite como Editor, o usad el modo por mensajes.'; else NET.online = dbAdapter(db); } else NET.why = 'Entra con tu cuenta de Claude para jugar en salas, o usad el modo por mensajes.'; } catch (e) { NET.why = 'Las salas no están disponibles aquí. Podéis usar el modo por mensajes.'; } return NET.online; }
  try { const r = await fetch('/api/hola', {cache: 'no-store'}); if (r.ok && (await r.json()).ok) NET.online = web; } catch (e) {} if (!NET.online) NET.why = 'Esta copia no tiene servidor de salas. Podéis usar el modo por mensajes.'; return NET.online; })();

/* --- Por mensajes: textos que se pegan en el grupo --- */
const enc = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
NET.pack = (kind, code, n, v) => 'TRI.' + kind + '.' + code + '.' + n + '.' + enc(v) + '.';
NET.unpack = txt => { const o = [], re = /TRI\.([IT])\.([A-Z0-9]{5})\.(\d+)\.([\w-]+)\./g; let m; while ((m = re.exec(txt.replace(/\s+/g, '')))) { try { o.push({kind: m[1], code: m[2], n: +m[3], v: dec(m[4])}); } catch (e) {} } return o; };
root.TRI_NET = NET;
})(globalThis);
