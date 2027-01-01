/* Pinta las tropas 3D en un único lienzo WebGL oculto y las copia a los lienzos normales de la página (así funcionaría dentro del tablero del juego). */
const MOTOR = (() => {
const P = Math.asin(30 / 52), SP = Math.sin(P), CP = Math.cos(P), PX = 1.55; /* píxeles de juego por unidad de tropa */
const lienzo = document.createElement('canvas'), gl = lienzo.getContext('webgl', {alpha: true, antialias: true, stencil: true, depth: true, premultipliedAlpha: true});
if (!gl) return {ok: false};
const VS = `attribute vec3 p,n;attribute vec3 c;attribute vec2 g;uniform vec4 B[60];uniform vec4 V;uniform float S;uniform vec3 K;varying vec3 o;varying float yy;
void main(){int i=int(g.y)*3;vec4 q=vec4(p,1.);vec3 w=vec3(dot(B[i],q),dot(B[i+1],q),dot(B[i+2],q));vec3 N=normalize(vec3(dot(B[i].xyz,n),dot(B[i+1].xyz,n),dot(B[i+2].xyz,n)));yy=w.y;const vec3 L=vec3(-.5433,.7409,.3951);
if(S>.5){float h=max(w.y,0.);w=vec3(w.x+h*.5,.05,w.z-h*.3);}
gl_Position=vec4((w.x-V.z)*V.x,(w.y*${CP.toFixed(5)}-w.z*${SP.toFixed(5)}-V.w)*V.y,-(w.z*${CP.toFixed(5)}+w.y*${SP.toFixed(5)})/400.,1.);
float k=g.x>.5?1.12:.6+.55*max(0.,dot(N,L));o=c*K*k;if(k<.8)o.b+=.055;}`;
const FS = `precision mediump float;varying vec3 o;varying float yy;uniform vec2 Y;uniform vec4 T;uniform float A;uniform highp float S;void main(){if(yy<Y.x||yy>Y.y)discard;if(S>.5)gl_FragColor=vec4(.05,.14,.2,1.)*.22*A;else gl_FragColor=vec4(mix(min(o,1.),T.rgb,T.a),1.)*A;}`;
let pr, U, at, buf; const prepara = () => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }; pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr); U = {}; for (const k of ['B', 'V', 'S', 'K', 'T', 'A', 'Y']) U[k] = gl.getUniformLocation(pr, k); at = ['p', 'n', 'c', 'g'].map(k => gl.getAttribLocation(pr, k)); at.forEach(i => gl.enableVertexAttribArray(i)); buf = {}; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
prepara(); let perdido = false; lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; }); lienzo.addEventListener('webglcontextrestored', () => { prepara(); perdido = false; atado = null; });
let atado = null; const ata = m => { if (atado === m.id) return; atado = m.id; if (!buf[m.id]) { buf[m.id] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf[m.id]); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, buf[m.id]); [[3, 0], [3, 12], [3, 24], [2, 36]].forEach(([n, o], i) => gl.vertexAttribPointer(at[i], n, gl.FLOAT, false, 44, o)); };
const B = new Float32Array(240), manda = W => { let j = 0; for (const w of W) for (let i = 0; i < 12; i++) B[j++] = w[i]; gl.uniform4fv(U.B, j === 240 ? B : B.subarray(0, j)); };
const cubo = T3.modelo('cubo'), luzC = T3.modelo('cubol'); /* corte: [suelo, techo] entre los que se ve; tinte: [r, g, b, cuánto] */
const corte = a => { const c = a.corte; gl.uniform2f(U.Y, c ? c[0] : -1e4, c ? c[1] ?? 1e4 : 1e4); }, vivo = a => a.m.cuadro ? a.m.cuadro(performance.now() / 3240) : a.m; const st = {ms: 0, n: 0, tri: 0};
/* una lámina oculta donde se dibujan muchas tropas de una vez, cada una en su celda; después se pasa de golpe a un lienzo normal (copia) y de ahí al tablero */
const hoja = document.createElement('canvas'), hx = hoja.getContext('2d'); let alto = 0;
const limpia = (w, h) => { if (perdido) return false; if (lienzo.width < w || lienzo.height < h) { lienzo.width = Math.max(lienzo.width, w); lienzo.height = Math.max(lienzo.height, h); } alto = lienzo.height; gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); return true; };
const copia = (w, h) => { if (hoja.width < w || hoja.height < h) { hoja.width = Math.max(hoja.width, w); hoja.height = Math.max(hoja.height, h); } hx.globalCompositeOperation = 'copy'; hx.drawImage(lienzo, 0, 0, w, h, 0, 0, w, h); return hoja; };
/* dibuja actores y cubitos sueltos en el lienzo 2D x, de w × h píxeles reales. cam: {x, y, e} centro en píxeles de juego y píxeles reales por píxel de juego */
function pinta(x, w, h, cam, actores, trozos) { if (!limpia(w, h)) return; const t0 = performance.now(); celda(0, 0, w, h, cam, actores, trozos); x.drawImage(lienzo, 0, 0, w, h, 0, 0, w, h); st.ms += performance.now() - t0; st.n++; }
/* halo: [r, g, b, ancho en píxeles] para las que pueden jugar */
function celda(X, Y, w, h, cam, actores, trozos, halo) { gl.viewport(X, alto - Y - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(X, alto - Y - h, w, h);
  gl.uniform4f(U.V, 2 * cam.e * PX / w, 2 * cam.e * PX / h, cam.x / PX, -cam.y / PX); gl.uniform3f(U.K, 1, 1, 1); gl.uniform4f(U.T, 1, 1, 1, 0);
  const A = actores.filter(a => a && !a.oculto); for (const a of A) T3.posa(a);
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.uniform1f(U.S, 1);
  for (const a of A) if (!a.sinSombra && !((a.a ?? 1) < .02)) { ata(vivo(a)); manda(a.W); corte(a); gl.uniform1f(U.A, a.a ?? 1); gl.drawArrays(gl.TRIANGLES, 0, a.m.nv); }
  gl.disable(gl.STENCIL_TEST); gl.uniform1f(U.S, 0);
  if (halo) { const r = halo[3]; gl.uniform4f(U.T, halo[0] / 255, halo[1] / 255, halo[2] / 255, 1); for (const [R, al] of [[r, .16], [r * .6, .5]]) for (let i = 0; i < 8; i++) { const g = i * .785; gl.viewport(X + Math.round(Math.cos(g) * R), alto - Y - h + Math.round(Math.sin(g) * R), w, h); for (const a of A) { ata(vivo(a)); manda(a.W); corte(a); gl.uniform1f(U.A, al); gl.drawArrays(gl.TRIANGLES, 0, a.m.nv); } } gl.viewport(X, alto - Y - h, w, h); gl.uniform4f(U.T, 1, 1, 1, 0); }
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1f(U.S, 0);
  const claro = a => (a.a ?? 1) < .999; for (const a of A.some(claro) ? [...A.filter(a => !claro(a)), ...A.filter(a => claro(a) && a.a > .02)] : A) { ata(vivo(a)); manda(a.W); corte(a); gl.uniform1f(U.A, a.a ?? 1); if (a.tinte && !a.flash) gl.uniform4f(U.T, a.tinte[0] / 255, a.tinte[1] / 255, a.tinte[2] / 255, a.tinte[3]); else gl.uniform4f(U.T, 1, 1, 1, a.flash || 0); gl.drawArrays(gl.TRIANGLES, 0, a.m.nv); st.tri += a.m.nv / 3; }
  gl.uniform2f(U.Y, -1e4, 1e4); if (trozos.length) { ata(cubo); let luz = false; gl.uniform4f(U.T, 1, 1, 1, 0); for (const q of trozos) { if (!!q.b !== luz) { luz = !!q.b; ata(luz ? luzC : cubo); } if (q.d) { const m = T3.girar(q.rx || 0, q.g || 0, q.rz || 0), [dx, dy, dz] = q.d, r = q.r; manda([[m[0] * dx * r, m[1] * dy * r, m[2] * dz * r, q.x, m[4] * dx * r, m[5] * dy * r, m[6] * dz * r, q.y, m[8] * dx * r, m[9] * dy * r, m[10] * dz * r, q.z]]); gl.uniform1f(U.A, q.a ?? 1); gl.uniform3f(U.K, q.c[0] / 255, q.c[1] / 255, q.c[2] / 255); gl.drawArrays(gl.TRIANGLES, 0, cubo.nv); continue; } const c = Math.cos(q.g || 0), s = Math.sin(q.g || 0), r = q.r, c2 = Math.cos((q.g || 0) * .7), s2 = Math.sin((q.g || 0) * .7); manda([[c * r, s * s2 * r, s * c2 * r, q.x, 0, c2 * r, -s2 * r, q.y, -s * r, c * s2 * r, c * c2 * r, q.z]]); gl.uniform1f(U.A, q.a ?? 1); gl.uniform3f(U.K, q.c[0] / 255, q.c[1] / 255, q.c[2] / 255); gl.drawArrays(gl.TRIANGLES, 0, cubo.nv); } }
}
/* suelta de la tarjeta gráfica los modelos que digan */
const suelta = f => { for (const id in buf) if (id.includes(':') && f(id)) { gl.deleteBuffer(buf[id]); delete buf[id]; if (atado === id) atado = null; } };
return {ok: true, suelta, pinta, limpia, celda, copia, precalienta: id => { const m = T3.modelo(id); (m.cuadro ? [m.cuadro(0)] : [m]).forEach(ata); }, SP, CP, PX, st};
})();
