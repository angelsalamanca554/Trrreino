// Salas de Trirreino. Cada dato se escribe una sola vez: sala, sitios y turnos.
import { getStore } from '@netlify/blobs';
export const config = { path: ['/api/*'] };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function handle(req, store) {
  const url = new URL(req.url), [code, key] = url.pathname.replace(/^\/api\//, '').split('/');
  if (code === 'hola') return json({ ok: true });
  if (!/^[A-Z0-9]{5}$/.test(code || '')) return json({ error: 'sala no válida' }, 400);
  if (req.method === 'GET') {
    const from = Number(url.searchParams.get('desde')) || 0, out = { meta: null, seats: {}, turns: {} };
    const { blobs } = await store.list({ prefix: code + '/' });
    await Promise.all(blobs.map(async ({ key: k }) => { const n = k.slice(6), t = n.startsWith('turn-') ? Number(n.slice(5)) : -1; if (t >= 0 && t < from) return;
      const v = await store.get(k, { type: 'json' }); if (n === 'meta') out.meta = v; else if (n.startsWith('seat-')) out.seats[Number(n.slice(5))] = v; else if (t >= 0) out.turns[t] = v; }));
    return json(out);
  }
  if (req.method !== 'POST' || !/^(meta|seat-[0-2]|turn-\d{4})$/.test(key || '')) return json({ error: 'petición no válida' }, 400);
  const txt = await req.text(); if (txt.length > 60000) return json({ error: 'demasiado grande' }, 413);
  let v; try { v = JSON.parse(txt); } catch { return json({ error: 'json' }, 400); }
  if (key !== 'meta' && !(await store.get(code + '/meta', { type: 'json' }))) return json({ error: 'esa sala no existe' }, 404);
  const r = await store.setJSON(code + '/' + key, v, { onlyIfNew: true });
  if (r && r.modified === false) { const old = await store.get(code + '/' + key, { type: 'json' }); return json({ ok: false, igual: JSON.stringify(old) === JSON.stringify(v) }, 409); }
  return json({ ok: true });
}
export default req => handle(req, getStore({ name: 'trirreino', consistency: 'strong' }));
