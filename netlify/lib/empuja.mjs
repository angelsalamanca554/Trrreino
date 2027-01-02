// El aviso de «te toca» en el móvil. Cada perfil guarda en av los móviles que lo han pedido; las llaves del servidor se crean solas la primera vez y se quedan en la base.
const MAX = 4;
export async function llaves(store) {
  const k = await store.get('avisos/llaves', { type: 'json' }); if (k) return k;
  const w = (await import('web-push')).default, n = w.generateVAPIDKeys(), r = await store.setJSON('avisos/llaves', n, { onlyIfNew: true });
  return r && r.modified === false ? store.get('avisos/llaves', { type: 'json' }) : n;
}
/* solo los servicios de avisos de los navegadores: así nadie puede usar el servidor para llamar a otra dirección */
const SITIOS = /(^|\.)(fcm\.googleapis\.com|googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
export const vale = s => { try { const u = new URL(s.endpoint); return u.protocol === 'https:' && SITIOS.test(u.hostname) && s.endpoint.length < 1000 && typeof s.keys.p256dh === 'string' && s.keys.p256dh.length < 200 && typeof s.keys.auth === 'string' && s.keys.auth.length < 100; } catch { return false; } };

export async function avisos(op, b, q, store, cambia) {
  if (op === 'llave') return { body: { k: (await llaves(store)).publicKey } };
  if (op === 'avisa') { if (!vale(b.s)) return { status: 400, body: { error: 'Este navegador no puede recibir avisos' } }; const s = { endpoint: b.s.endpoint, keys: { p256dh: b.s.keys.p256dh, auth: b.s.keys.auth } }; const r = await cambia(store, q.id, p => { if ((p.av || [])[0] && p.av[0].endpoint === s.endpoint && p.av[0].keys.auth === s.keys.auth) return false; p.av = [s, ...(p.av || []).filter(x => x.endpoint !== s.endpoint)].slice(0, MAX); }); return r.error || { body: { ok: true } }; }
  if (op === 'noavisa') { const r = await cambia(store, q.id, p => { const n = (p.av || []).length; p.av = (p.av || []).filter(x => x.endpoint !== b.e); if (p.av.length === n) return false; }); return r.error || { body: { ok: true } }; }
  return null;
}
/* manda un aviso a todos los móviles de un perfil y olvida los que ya no existen. Nunca estropea la jugada: si falla, no pasa nada */
export async function empuja(store, id, msg, cambia, envia) {
  try {
    const p = await store.get('perfil/' + id, { type: 'json' }); if (!p || !(p.av || []).length) return 0; const k = await llaves(store);
    if (!envia) { const w = (await import('web-push')).default; envia = (s, t) => w.sendNotification(s, t, { vapidDetails: { subject: 'https://prolitopia.netlify.app', ...k }, TTL: 43200, urgency: 'high', topic: msg.c, timeout: 4000 }); }
    const mal = []; let n = 0; await Promise.all(p.av.map(async s => { try { await envia(s, JSON.stringify(msg)); n++; } catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) mal.push(s.endpoint); } }));
    if (mal.length) await cambia(store, id, q => { q.av = (q.av || []).filter(s => !mal.includes(s.endpoint)); });
    return n;
  } catch { return 0; }
}
