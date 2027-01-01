/* Prolitopia: música. Un tema por tribu, en musica/<tribu>.mp3; se descarga solo cuando hace falta.
   En los menús suena el de tu tribu sin parar; al empezar a jugar con ella da unas vueltas y se apaga sola, como en Polytopia.
   Cada archivo lleva un trozo del propio bucle antes y después (MARGEN); se repite por dentro, así que da igual el hueco que añada el códec. */
(function (root) {
'use strict';
const X = root.TRI_MUS = {}, SON = root.TRI_SON, L = root.TRI_MUS_L || {};
const VER = '?1'; /* cada móvil guarda los audios un año: súbelo si cambias uno ya publicado */
const VUELTAS = 3, MARGEN = .35, ENTRA = .2, SALIDA = 8, NIVEL = {menu: .42, juego: .27};
let on = true, cur = null, quiere = null; const B = new Map();
try { on = JSON.parse(localStorage.getItem('tri.musica')) !== false; } catch (e) {}
const activa = () => on && SON.on();
/* deja en memoria solo los dos últimos temas */
const carga = (c, t) => { if (!B.has(t)) { const p = fetch('musica/' + t + '.mp3' + VER).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => new Promise((si, no) => { const q = c.decodeAudioData(a, si, no); if (q && q.catch) q.catch(no); })); p.catch(() => B.delete(t)); B.set(t, p); }
  const p = B.get(t); B.delete(t); B.set(t, p); for (const k of B.keys()) { if (B.size <= 2) break; B.delete(k); } return p; };
const suelta = d => { const m = cur; cur = null; if (!m) return; const n = m.c.currentTime, g = m.f.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(0, n + d); m.s.stop(n + d + .05); };
/* apaga poco a poco al acabar la vuelta número v contando desde ahora */
const plazo = (m, v) => { const n = m.c.currentTime, l = L[m.t], fin = m.t0 + l * (Math.floor(Math.max(0, n - m.t0) / l) + v), g = m.f.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(1, n + .7); g.setValueAtTime(1, fin - SALIDA); g.linearRampToValueAtTime(.4, fin - SALIDA * .45); g.linearRampToValueAtTime(0, fin); m.s.stop(fin + .05); m.fin = fin; };
const suena = (c, b, q) => { const s = c.createBufferSource(), f = c.createGain(), v = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = ENTRA; s.loopEnd = ENTRA + L[q.t]; f.gain.value = 0; v.gain.value = NIVEL[q.sitio]; s.connect(f); f.connect(v); v.connect(c.destination);
  const m = cur = {t: q.t, c, s, f, v, t0: c.currentTime + .03}; s.start(m.t0, MARGEN); plazo(m, q.vueltas); s.onended = () => { v.disconnect(); if (cur === m) { cur = null; if (quiere === q || quiere && quiere.t === m.t) quiere = null; } }; };
const arranca = () => { const q = quiere; if (!q || !activa()) return; const c = SON.ctx(); if (!c) return;
  if (cur && cur.t === q.t) { cur.v.gain.setTargetAtTime(NIVEL[q.sitio], c.currentTime, .4); plazo(cur, q.vueltas); return; }
  suelta(.6); carga(c, q.t).then(b => { if (quiere === q && activa() && !cur) suena(c, b, q); }).catch(() => { if (quiere === q) quiere = null; }); };
/* pon('marea') en el menú; pon('marea', 'juego', 0, 'corsarios') al jugar con esa skin, que tiene su propia variación. Si ya está sonando, sigue sin volver a empezar */
X.pon = (t, sitio, vueltas, sk) => { if (sk && L[sk]) t = sk; if (!L[t]) { X.calla(); return; } quiere = {t, sitio: sitio || 'menu', vueltas: vueltas || (sitio === 'juego' ? VUELTAS : 200) /* en los menús no para */}; try { arranca(); } catch (e) {} };
X.calla = d => { quiere = null; try { suelta(d || 1.2); } catch (e) {} };
/* se aparta un rato mientras suena una canción de conquista */
X.baja = seg => { const m = cur; if (!m) return; const n = m.c.currentTime, v = m.v.gain; v.cancelScheduledValues(n); v.setTargetAtTime(NIVEL.juego * .12, n, .12); v.setTargetAtTime(NIVEL.juego, n + seg, .7); };
X.on = () => on; X.activa = v => { on = v; try { localStorage.setItem('tri.musica', JSON.stringify(v)); } catch (e) {} v ? arranca() : suelta(.3); };
SON.cambia = v => { try { if (v) arranca(); else { suelta(.15); paraAmb(.15); } } catch (e) {} };
/* ---------- Ambiente ---------- cuando la música se apaga: un lecho muy suave que viene y se va, y sonidos sueltos cada mucho.
   Todo sale al azar, con silencios largos, y se espacia más cuanto más dura la partida: acompaña sin cansar. */
const DA = root.TRI_AMB_D || {lechos: {}, sueltos: {}}, A = {
  marea: ['mar', {olas: 3, gaviota: 3, maderas: 2, pajaros: 1}], colmillo: ['hojas', {pajaros: 3, bichos: 2, piedras: 1, olas: 1}], vispera: ['noche', {buho: 3, telas: 1, maderas: 1, olas: 1}], aurea: ['hojas', {pajaros: 4, cencerros: 1, telas: 2, olas: 1}], abaco: ['brisa', {engranajes: 3, pajaros: 2, piedras: 1, olas: 1}], cefira: ['brisa', {campanillas: 3, pajaros: 2, telas: 2, olas: 1}],
  musgo: ['hojas', {gotas: 3, piedras: 2, pajaros: 2, olas: 1}], cienaga: ['noche', {ranas: 4, burbujas: 2, bichos: 2, gotas: 1}], escarcha: ['helado', {hielo: 3, olas: 2, campanillas: 1, destellos: 1}], abisal: ['hondo', {burbujas: 4, ballenas: 2, olas: 1}], selvana: ['hojas', {pajaros: 5, gotas: 1, bichos: 1, buho: 1}], panal: ['hojas', {abejas: 3, pajaros: 3, olas: 1}],
  brasa: ['fuego', {chispas: 3, lava: 2, piedras: 1, olas: 1}], duna: ['brisa', {cencerros: 3, telas: 1, pajaros: 1, olas: 1, bichos: 1}], calaca: ['noche', {campanillas: 2, bichos: 2, buho: 1, telas: 1, olas: 1}], prisma: ['brisa', {destellos: 4, gotas: 1, pajaros: 1, olas: 1}], confite: ['brisa', {pajaros: 3, burbujas: 2, campanillas: 2, olas: 1}], farandula: ['hojas', {telas: 3, pajaros: 3, campanillas: 1, olas: 1}], campo: ['hojas', {pajaros: 3, olas: 3, gotas: 1}],
  /* skins a las que no les pega el de su tribu */
  cosmonautas: ['hondo', {destellos: 3, campanillas: 1}], vacio: ['hondo', {destellos: 3, campanillas: 1}], planetas: ['hondo', {destellos: 4, campanillas: 1}], voltio: ['noche', {chispas: 3, piedras: 1}], horrores: ['noche', {telas: 2, maderas: 2, buho: 1}], escarabajos: ['noche', {bichos: 4, gotas: 1}], vidriera: ['noche', {campanillas: 3, destellos: 1, telas: 1}], kraken: ['mar', {olas: 4, maderas: 3, gaviota: 1}], moais: ['mar', {olas: 3, pajaros: 2, gaviota: 1, piedras: 1}], pinguinos: ['mar', {olas: 3, hielo: 3, gaviota: 1}], alien: ['noche', {destellos: 2, bichos: 2, telas: 1}], maldito: ['noche', {buho: 3, maderas: 2, bichos: 1}], juguetes: ['brisa', {engranajes: 4, campanillas: 2}], helados: ['mar', {olas: 3, gaviota: 2, campanillas: 1}], lunalobo: ['noche', {buho: 3, bichos: 2, piedras: 1}], ballena: ['brisa', {ballenas: 3, telas: 2, pajaros: 2}], mechas2: ['brisa', {engranajes: 4, piedras: 1, chispas: 1}], voraces: ['noche', {ranas: 2, burbujas: 3, bichos: 2, gotas: 2}]};
const VL = .15, VS = .2, az = (a, b) => a + Math.random() * (b - a); let amb = true, lugar = null, R = null, reloj = 0;
try { amb = JSON.parse(localStorage.getItem('tri.ambiente')) !== false; } catch (e) {}
const trae = (c, n) => fetch('musica/ambiente/' + n + '.mp3' + VER).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => new Promise((si, no) => { const q = c.decodeAudioData(a, si, no); if (q && q.catch) q.catch(no); }));
const paraAmb = d => { const r = R; R = null; if (!r) return; const n = r.c.currentTime, g = r.g.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(0, n + d); setTimeout(() => { try { r.s && r.s.stop(); } catch (e) {} r.g.disconnect(); }, d * 1000 + 200); };
const nace = (c, t) => { const g = c.createGain(), m = R = {c, t, g, v: c.createGain(), b: {}, ini: c.currentTime, prox: c.currentTime + az(3, 6), aire: c.currentTime + 1, ult: ''}; g.gain.value = 1; m.v.gain.value = 0; m.v.connect(g); g.connect(c.destination); B.clear();
  const [l, f] = A[t]; trae(c, l).then(b => { if (R !== m) return; const s = m.s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = ENTRA; s.loopEnd = ENTRA + DA.lechos[l]; s.connect(m.v); s.start(0, ENTRA + Math.random() * 20); }).catch(() => 0);
  /* de uno en uno, para que descomprimirlos no dé un tirón */
  Object.keys(f).reduce((p, n) => p.then(() => R === m && trae(c, n).then(b => { m.b[n] = b; }).catch(() => 0)), Promise.resolve()); };
const suelto = m => { const L = []; for (const n in m.b) if (n !== m.ult) for (let i = 0; i < A[m.t][1][n]; i++) L.push(n); const n = L[Math.floor(Math.random() * L.length)] || Object.keys(m.b)[0]; if (!n) return; m.ult = n;
  const T = DA.sueltos[n], [a, d] = T[Math.floor(Math.random() * T.length)], c = m.c, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, x = az(-.7, .7), t = c.currentTime + .05; s.buffer = m.b[n]; s.playbackRate.value = az(.94, 1.05); g.gain.value = VS * az(.4, 1); s.connect(g);
  if (p) { p.pan.setValueAtTime(x, t); if (n === 'abejas' || n === 'gaviota') p.pan.linearRampToValueAtTime(-x, t + d); g.connect(p); p.connect(m.g); } else g.connect(m.g); s.start(t, Math.max(0, a - .06), d + .14); s.onended = () => (p || g).disconnect(); };
const vigila = () => { const c = SON.mira(), debe = lugar && amb && SON.on() && !cur && !(quiere && activa()) && !document.hidden; if (!debe) { if (R && !document.hidden) paraAmb(1.5); return; } if (!c || c.state !== 'running') return;
  if (R && R.t !== lugar) paraAmb(1.5); if (!R) { nace(c, lugar); return; } const m = R, n = c.currentTime, lento = 1 + Math.min(1, (n - m.ini) / 300);
  if (n > m.aire) { m.v.gain.setTargetAtTime(Math.random() < .35 ? 0 : VL * az(.45, 1), n, 4); m.aire = n + az(14, 28); }
  if (n > m.prox) { suelto(m); m.prox = n + az(6, 17) * lento; } };
/* empieza la partida (o se sale, con null) */
X.juego = (t, sk) => { lugar = sk && A[sk] ? sk : t && A[t] ? t : null; clearInterval(reloj); reloj = lugar ? setInterval(() => { try { vigila(); } catch (e) {} }, 1000) : 0; if (L[t]) X.pon(t, 'juego', 0, sk); else X.calla(); if (!lugar) try { paraAmb(1.2); } catch (e) {} };
X.amb = () => amb; X.pAmb = v => { amb = v; try { localStorage.setItem('tri.ambiente', JSON.stringify(v)); } catch (e) {} if (!v) paraAmb(.4); };
X.ambEstado = () => R && {t: R.t, lecho: R.v.gain.value, listos: Object.keys(R.b), ult: R.ult, prox: R.prox - R.c.currentTime};
X.estado = () => cur && {t: cur.t, quedan: cur.fin - cur.c.currentTime, va: cur.c.currentTime - cur.t0, nivel: cur.v.gain.value * cur.f.gain.value, c: cur.c.state};
})(globalThis);
