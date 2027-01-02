// Amigos de Prolitopia: lista mutua, invitaciones a salas y cómo van las partidas de cada uno.
const DIAS = 7 * 864e5, MAX = 30;
const lista = (p, k) => (p[k] = Array.isArray(p[k]) ? p[k] : []);
/* partidas online jugadas y ganadas. Los perfiles de antes no lo llevaban aparte: se cuenta lo que queda en su historial */
export const online = p => p.on || (p.ult || []).filter(x => x.d === 'online').reduce((a, x) => ({ j: a.j + 1, g: a.g + (x.g ? 1 : 0) }), { j: 0, g: 0 });
const favorita = p => { const n = {}; for (const x of p.ult || []) if (x.t) n[x.t] = (n[x.t] || 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || ''; };

/* una sala sin sus jugadas: ajustes, sitios, cuántos turnos lleva y cómo quedó el último */
export async function vistazo(store, code) {
  const { blobs } = await store.list({ prefix: code + '/' }), K = blobs.map(b => b.key.slice(6)); if (!K.includes('meta')) return null;
  const T = K.filter(k => k.startsWith('turn-')).sort(), get = k => store.get(code + '/' + k, { type: 'json' });
  const [meta, ult, ...S] = await Promise.all([get('meta'), T.length ? get(T[T.length - 1]) : null, ...K.filter(k => k.startsWith('seat-')).map(async k => [Number(k.slice(5)), await get(k)])]);
  return { meta, seats: Object.fromEntries(S), n: T.length, e: ult && ult.e || null, fin: K.includes('fin') };
}
const plazas = meta => [2, 4].includes(meta.np) ? meta.np : 3;
const resumen = (code, v, yo) => { const np = plazas(v.meta), ids = [0, 1, 2, 3].slice(0, np), llena = ids.every(i => v.seats[i]), mio = ids.find(i => v.seats[i] && v.seats[i].p === yo), e = v.e;
  const primero = ids.find(i => v.seats[i] && !v.seats[i].bot), cur = !llena ? -1 : e ? e.c : primero;
  return { c: code, np, libre: !!v.meta.libre, tipo: v.meta.tipo || '', modo: v.meta.mode, lim: v.meta.limit || 30, n: ids.map(i => v.seats[i] ? v.seats[i].name : ''), p: ids.map(i => v.seats[i] && v.seats[i].p || ''), llena, mio: mio ?? -1, turno: e ? e.t : 1, cur, pts: e && e.s || null, fin: v.fin || !!(e && e.o) }; };

export async function avisos(store, q, conPartidas) {
  const inv = [], ahora = Date.now();
  for (const x of q.p.inv || []) { if (ahora - x.f > DIAS) continue; const v = await vistazo(store, x.c); if (!v || v.fin) continue; const r = resumen(x.c, v, q.id); if (r.mio >= 0 || r.llena) continue; inv.push({ ...r, de: x.n, f: x.f }); }
  const par = conPartidas ? (await Promise.all((q.p.sa || []).slice(0, 12).map(async c => { const v = await vistazo(store, c); return v ? resumen(c, v, q.id) : null; }))).filter(x => x && !x.fin) : undefined;
  return { so: q.p.so || [], inv, par };
}

export async function amigos(op, b, q, store, { cambia, clave, slug, err }) {
  const lee = id => store.get(clave(id), { type: 'json' }), yo = { id: q.id, n: q.p.n };
  if (op === 'avisos') return { body: await avisos(store, q, !!b.par) };
  if (op === 'amigos') {
    const A = (await Promise.all((q.p.am || []).map(async a => { const p = await lee(a.id); if (!p) return null; const o = online(p), v = (q.p.vs || {})[a.id] || { j: 0, g: 0, p: 0 }; return { id: a.id, n: p.n, j: o.j, g: o.g, t: favorita(p), tribus: (p.t || []).length, vs: { j: v.j, g: v.g, p: v.p }, ult: (p.ult || []).filter(x => x.d === 'online').slice(0, 3) }; }))).filter(Boolean);
    const o = online(q.p), son = new Set([q.id, ...A.map(a => a.id), ...(q.p.pe || []).map(a => a.id), ...(q.p.so || []).map(a => a.id)]);
    return { body: { yo: { id: q.id, n: q.p.n, j: o.j, g: o.g, t: favorita(q.p) }, am: A, pe: q.p.pe || [], quiza: Object.entries(q.p.vs || {}).filter(([id]) => !son.has(id)).map(([id, v]) => ({ id, n: v.n })).slice(0, 6), ...await avisos(store, q, true) } };
  }
  if (op === 'amigo') { const id = slug(b.n); if (!id) return err('Escribe el nombre de tu amigo'); if (id === q.id) return err('Ese eres tú'); if ((q.p.am || []).some(a => a.id === id)) return err('Ya sois amigos', 409); const otro = await lee(id); if (!otro) return err('No hay ningún perfil con ese nombre. Pídele que te lo diga tal como lo escribió.', 404);
    const ya = (q.p.so || []).some(a => a.id === id); if (!ya && ((q.p.am || []).length >= MAX || (otro.so || []).length >= MAX)) return err('No caben más amigos');
    const r = await cambia(store, id, p => { if (ya) { if (!lista(p, 'am').some(a => a.id === q.id)) p.am.push(yo); p.pe = lista(p, 'pe').filter(a => a.id !== q.id); p.so = lista(p, 'so').filter(a => a.id !== q.id); } else { if (lista(p, 'so').some(a => a.id === q.id)) return false; p.so.push(yo); } }); if (r.error) return r.error;
    const m = await cambia(store, q.id, p => { const x = { id, n: otro.n }; p.so = lista(p, 'so').filter(a => a.id !== id); if (ya) { p.pe = lista(p, 'pe').filter(a => a.id !== id); if (!lista(p, 'am').some(a => a.id === id)) p.am.push(x); } else if (!lista(p, 'pe').some(a => a.id === id)) p.pe.push(x); else return false; }); return m.error || { body: { ok: true, ya, n: otro.n } }; }
  /* quitar a un amigo, rechazar a quien lo pide o retirar lo que pediste: desaparece en los dos */
  if (op === 'noamigo') { const id = String(b.id || ''), quita = (p, x) => { for (const k of ['am', 'so', 'pe']) p[k] = lista(p, k).filter(a => a.id !== x); }; if (!/^[a-z0-9-]{2,20}$/.test(id)) return err('Perfil no válido'); await cambia(store, id, p => quita(p, q.id)); const r = await cambia(store, q.id, p => quita(p, id)); return r.error || { body: { ok: true } }; }
  if (op === 'invita') { const code = String(b.code || ''), id = String(b.id || ''); if (!/^[A-Z0-9]{5}$/.test(code)) return err('Sala no válida'); if (!(q.p.am || []).some(a => a.id === id)) return err('Solo puedes invitar a tus amigos', 403); const v = await vistazo(store, code); if (!v) return err('Esa sala no existe', 404); const S = Object.values(v.seats); if (!S.some(s => s.p === q.id)) return err('Siéntate antes en la sala', 403); if (S.some(s => s.p === id)) return err('Ya está en la sala', 409); if (S.length >= plazas(v.meta)) return err('La sala está llena', 409);
    const r = await cambia(store, id, p => { p.inv = [{ c: code, id: q.id, n: q.p.n, f: Date.now() }, ...lista(p, 'inv').filter(x => x.c !== code && Date.now() - x.f < DIAS)].slice(0, 10); }); return r.error || { body: { ok: true } }; }
  if (op === 'noinv') { const r = await cambia(store, q.id, p => { const n = lista(p, 'inv').length; p.inv = p.inv.filter(x => x.c !== b.code); if (p.inv.length === n) return false; }); return r.error || { body: { ok: true } }; }
  return null;
}
/* al sentarse en una sala: se apunta entre las suyas y se borra la invitación */
export const sientate = (p, code) => { p.sa = [code, ...lista(p, 'sa').filter(c => c !== code)].slice(0, 20); p.inv = lista(p, 'inv').filter(x => x.c !== code); };
export const levanta = (p, code) => { p.sa = lista(p, 'sa').filter(c => c !== code); };
