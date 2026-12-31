/* Trirreino: música. Un tema por tribu, en musica/<tribu>.mp3; se descarga solo cuando hace falta.
   Suena al elegir la tribu y al empezar a jugar con ella: da unas vueltas y se apaga sola, como en Polytopia.
   Cada archivo lleva un trozo del propio bucle antes y después (MARGEN); se repite por dentro, así que da igual el hueco que añada el códec. */
(function (root) {
'use strict';
const X = root.TRI_MUS = {}, SON = root.TRI_SON, L = root.TRI_MUS_L || {};
const VUELTAS = 3, MARGEN = .35, ENTRA = .2, SALIDA = 8, NIVEL = {menu: .42, juego: .27};
let on = true, cur = null, quiere = null; const B = new Map();
try { on = JSON.parse(localStorage.getItem('tri.musica')) !== false; } catch (e) {}
const activa = () => on && SON.on();
/* deja en memoria solo los tres últimos temas */
const carga = (c, t) => { if (!B.has(t)) { const p = fetch('musica/' + t + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => new Promise((si, no) => { const q = c.decodeAudioData(a, si, no); if (q && q.catch) q.catch(no); })); p.catch(() => B.delete(t)); B.set(t, p); }
  const p = B.get(t); B.delete(t); B.set(t, p); for (const k of B.keys()) { if (B.size <= 3) break; B.delete(k); } return p; };
const suelta = d => { const m = cur; cur = null; if (!m) return; const n = m.c.currentTime, g = m.f.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(0, n + d); m.s.stop(n + d + .05); };
/* apaga poco a poco al acabar la vuelta número v contando desde ahora */
const plazo = (m, v) => { const n = m.c.currentTime, l = L[m.t], fin = m.t0 + l * (Math.floor(Math.max(0, n - m.t0) / l) + v), g = m.f.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(1, n + .7); g.setValueAtTime(1, fin - SALIDA); g.linearRampToValueAtTime(.4, fin - SALIDA * .45); g.linearRampToValueAtTime(0, fin); m.s.stop(fin + .05); m.fin = fin; };
const suena = (c, b, q) => { const s = c.createBufferSource(), f = c.createGain(), v = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = ENTRA; s.loopEnd = ENTRA + L[q.t]; f.gain.value = 0; v.gain.value = NIVEL[q.sitio]; s.connect(f); f.connect(v); v.connect(c.destination);
  const m = cur = {t: q.t, c, s, f, v, t0: c.currentTime + .03}; s.start(m.t0, MARGEN); plazo(m, q.vueltas); s.onended = () => { v.disconnect(); if (cur === m) { cur = null; if (quiere === q || quiere && quiere.t === m.t) quiere = null; } }; };
const arranca = () => { const q = quiere; if (!q || !activa()) return; const c = SON.ctx(); if (!c) return;
  if (cur && cur.t === q.t) { cur.v.gain.setTargetAtTime(NIVEL[q.sitio], c.currentTime, .4); plazo(cur, q.vueltas); return; }
  suelta(.6); carga(c, q.t).then(b => { if (quiere === q && activa() && !cur) suena(c, b, q); }).catch(() => 0); };
/* pon('marea') en el menú; pon('marea', 'juego') al jugar. Si ya está sonando, sigue sin volver a empezar */
X.pon = (t, sitio, vueltas) => { if (!L[t]) { X.calla(); return; } quiere = {t, sitio: sitio || 'menu', vueltas: vueltas || VUELTAS}; try { arranca(); } catch (e) {} };
X.calla = d => { quiere = null; try { suelta(d || 1.2); } catch (e) {} };
X.on = () => on; X.activa = v => { on = v; try { localStorage.setItem('tri.musica', JSON.stringify(v)); } catch (e) {} v ? arranca() : suelta(.3); };
SON.cambia = v => { try { v ? arranca() : suelta(.15); } catch (e) {} };
X.estado = () => cur && {t: cur.t, quedan: cur.fin - cur.c.currentTime, va: cur.c.currentTime - cur.t0, nivel: cur.v.gain.value * cur.f.gain.value, c: cur.c.state};
})(globalThis);
