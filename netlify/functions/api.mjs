// Salas de Prolitopia. Cada dato se escribe una sola vez: sala, sitios y turnos. La excepción es «vivo»: lo que lleva hecho quien está jugando ahora, que se va pisando.
import { getStore } from '@netlify/blobs';
import { perfiles, quien, skinDe, apuntaSala, avisaTurno } from '../lib/perfiles.mjs';
export const config = { path: ['/api/*'] };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
/* todo lo de una sala: ajustes, sitios y turnos */
async function lee(store, code, from = 0) {
  const out = { meta: null, seats: {}, turns: {} }, { blobs } = await store.list({ prefix: code + '/' });
  await Promise.all(blobs.map(async ({ key: k }) => { const n = k.slice(6), t = n.startsWith('turn-') ? Number(n.slice(5)) : -1; if (t >= 0 && t < from) return;
    const v = await store.get(k, { type: 'json' }); if (n === 'meta') out.meta = v; else if (n === 'vivo') { if (v && v.n >= from) out.vivo = v; } else if (n.startsWith('seat-')) out.seats[Number(n.slice(5))] = v; else if (t >= 0) out.turns[t] = v; }));
  return out;
}
/* lo que pregunta quien ya está jugando: solo el turno que espera y lo que va haciendo el rival. Son dos lecturas a la vez, sin listar la sala; si el turno ha llegado, entonces sí se mira si hay más */
async function mira(store, code, from) {
  const [t, v] = await Promise.all([store.get(code + '/turn-' + String(from).padStart(4, '0'), { type: 'json' }), store.get(code + '/vivo', { type: 'json' })]), out = { turns: {} }; if (v && v.n >= from) out.vivo = v;
  for (let n = from, q = t; q && n < from + 60; q = await store.get(code + '/turn-' + String(++n).padStart(4, '0'), { type: 'json' })) { out.turns[n] = q; if (out.vivo && out.vivo.n <= n) delete out.vivo; }
  return out;
}
export async function handle(req, store, envia) {
  const url = new URL(req.url), [code, key] = url.pathname.replace(/^\/api\//, '').split('/');
  if (code === 'hola') return json({ ok: true });
  if (code === 'perfil') { if (req.method !== 'POST') return json({ error: 'petición no válida' }, 400); const t = await req.text(); let b; try { if (t.length > 4000) throw 0; b = JSON.parse(t) || {}; } catch { return json({ error: 'petición no válida' }, 400); } const r = await perfiles(key, b, store, c => lee(store, c)); return json(r.body, r.status || 200); }
  if (!/^[A-Z0-9]{5}$/.test(code || '')) return json({ error: 'sala no válida' }, 400);
  if (req.method === 'GET' && url.searchParams.has('j')) return json(await mira(store, code, Math.min(9999, Math.max(0, Number(url.searchParams.get('desde')) | 0))));
  if (req.method === 'GET') return json(await lee(store, code, Number(url.searchParams.get('desde')) || 0));
  if (req.method !== 'POST' || !/^(meta|vivo|seat-[0-3]|turn-\d{4})$/.test(key || '')) return json({ error: 'petición no válida' }, 400);
  const txt = await req.text(); if (txt.length > 60000) return json({ error: 'demasiado grande' }, 413);
  let v; try { v = JSON.parse(txt); } catch { return json({ error: 'json' }, 400); }
  if (key !== 'meta' && !(await store.get(code + '/meta', { type: 'json' }))) return json({ error: 'esa sala no existe' }, 404);
  if (key === 'vivo') { if (!v || !Number.isInteger(v.n) || v.n < 0 || v.n > 9999 || !Array.isArray(v.a) || v.a.length > 600 || !v.a.every(Array.isArray)) return json({ error: 'petición no válida' }, 400); await store.setJSON(code + '/vivo', { n: v.n, a: v.a, r: v.r | 0 }); return json({ ok: true }); }
  /* cada sitio va a nombre de un perfil, con una tribu suya (o prestada si le han quitado todas) */
  if (key.startsWith('seat-')) { if (v.bot) v = { name: String(v.name).slice(0, 14), tribe: String(v.tribe), bot: true }; else { const q = await quien(store, v.tk); if (!q) return json({ error: 'Entra en tu perfil para jugar online' }, 401); const { seats } = await lee(store, code), cogidas = Object.values(seats).map(x => x.tribe); if (Object.values(seats).some(x => x.p === q.id)) return json({ error: 'Ya tienes un sitio en esta sala' }, 409);
      if (!q.p.t.includes(v.tribe) && q.p.t.some(t => !cogidas.includes(t))) return json({ error: 'Todavía no tienes esa tribu' }, 403); { const skin = skinDe(q.p, String(v.tribe), v.skin); v = { name: q.p.n, tribe: String(v.tribe), p: q.id, ...(skin ? { skin } : {}) }; } } }
  const r = await store.setJSON(code + '/' + key, v, { onlyIfNew: true });
  if (r && r.modified === false) { const old = await store.get(code + '/' + key, { type: 'json' }); return json({ ok: false, igual: JSON.stringify(old) === JSON.stringify(v) }, 409); }
  if (key.startsWith('seat-') && v.p) await apuntaSala(store, v.p, code);
  /* ?a=sitio: a quién le toca ahora, para avisarle en el móvil */
  if (key.startsWith('turn-') && /^([0-3]|fin)$/.test(url.searchParams.get('a') || '')) { const a = url.searchParams.get('a'); await avisaTurno(store, code, a === 'fin' ? a : Number(a), Number.isInteger(v.p) ? v.p : -1, envia); }
  return json({ ok: true });
}
export default req => handle(req, getStore({ name: 'trirreino', consistency: 'strong' }));
