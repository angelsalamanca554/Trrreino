/* Actores y posturas: convierte una postura (giros por hueso) en la matriz de cada pieza. */
(() => {
const {mul, girar, nrm, cross, dot, sub, modelo} = T3, ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mover = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z], escalar = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
const alinea = (a, c) => { const u = nrm(a), v = nrm(c), x = cross(u, v), co = dot(u, v); if (co < -.999) return girar(0, Math.PI, 0); const f = 1 / (1 + co); return [co + x[0] * x[0] * f, x[0] * x[1] * f - x[2], x[0] * x[2] * f + x[1], 0, x[0] * x[1] * f + x[2], co + x[1] * x[1] * f, x[1] * x[2] * f - x[0], 0, x[0] * x[2] * f - x[1], x[1] * x[2] * f + x[0], co + x[2] * x[2] * f, 0]; };
const estira = (v, s) => { const [x, y, z] = nrm(v), k = s - 1; return [1 + k * x * x, k * x * y, k * x * z, 0, k * x * y, 1 + k * y * y, k * y * z, 0, k * x * z, k * y * z, 1 + k * z * z, 0]; };
const entre = (A, B, k) => { const c = i => nrm([0, 4, 8].map(r => A[r + i] * (1 - k) + B[r + i] * k)), y = c(1), z0 = c(2), x = nrm(cross(y, z0)), z = cross(x, y); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0]; };
const rotDe = m => { const s = Math.hypot(m[0], m[4], m[8]) || 1; return [m[0] / s, m[1] / s, m[2] / s, 0, m[4] / s, m[5] / s, m[6] / s, 0, m[8] / s, m[9] / s, m[10] / s, 0]; };
const gesto = q => { const py = q.py || 0, s = q.s ?? 1; let m = mul(mover(q.x || 0, (q.y || 0) + py, q.z || 0), girar(q.rx, q.ry, q.rz)); if (py) m = mul(m, mover(0, -py, 0)); return s === 1 && q.sx === undefined && q.sy === undefined && q.sz === undefined ? m : mul(m, escalar(s * (q.sx ?? 1), s * (q.sy ?? 1), s * (q.sz ?? 1))); };
T3.posa = a => { const m = a.m, W = a.W, P = a.pose, k = m.k * (a.s ?? 1); const base = mul(mul(mover(a.x, a.y, a.z), girar(0, a.yaw, 0)), escalar(k, k, k));
  m.H.forEach((h, i) => { const q = P[h.n] || m.rep[h.n], par = h.par < 0 ? base : W[h.par]; let r;
    if (h.vec) { const p = [h.rest[3], h.rest[7], h.rest[11]], d = q && q.aim ? sub(q.aim, p) : null, R = d ? alinea(h.vec, d) : q ? girar(q.rx, q.ry, q.rz) : ID, st = d ? Math.hypot(...d) / Math.hypot(...h.vec) : q && q.st || 1, B = mul(mul(par, mover(...p)), R); a.T[i] = [B, h.vec.map(v => v * st), par]; r = st === 1 ? B : mul(B, estira(h.vec, st)); }
    else if (h.de >= 0) { const [B, v, tor] = a.T[h.de], t = mul(B, mover(...v)), pos = [t[3], t[7], t[11]], esc = Math.hypot(tor[0], tor[4], tor[8]), up = q && q.up || 0; let R = rotDe(mul(B, h.rest)); if (up) R = entre(R, rotDe(tor), up); r = mul(mover(...pos), mul(R, escalar(esc, esc, esc))); if (q) r = mul(r, gesto(q)); }
    else { r = mul(par, h.rest); if (q) r = mul(r, gesto(q)); }
    W[i] = r; });
  if (a.roto) m.H.forEach((h, i) => { const c = m.cen[i]; if (!c) return; const w = W[i], g = [0, 4, 8].map(r => w[r] * c[0] + w[r + 1] * c[1] + w[r + 2] * c[2] + w[r + 3]), o = a.roto(i, g); W[i] = mul(mul(mover(...o.p), mul(girar(o.rx, o.ry, o.rz), escalar(o.s, o.s, o.s))), mul(mover(-g[0], -g[1], -g[2]), w)); });
  return W; };
/* dónde está un punto del muñeco (en sus medidas) una vez colocado */
T3.punto = (a, p) => { const k = a.m.k * (a.s ?? 1), c = Math.cos(a.yaw), s = Math.sin(a.yaw), x = p[0] * k, z = p[2] * k; return [a.x + x * c + z * s, a.y + p[1] * k, a.z - x * s + z * c]; };
T3.actor = id => ({m: modelo(id), W: [], T: [], pose: {}, x: 0, y: 0, z: 0, yaw: 0});
})();
