// iguala el test de tribus: contestando al azar, cada tribu debe salir 1 de cada 18 veces. Imprime AJUSTE
require('vm').runInThisContext(require('fs').readFileSync(require('path').join(__dirname, '../../src/test.js'), 'utf8')); const T = globalThis.TRI_TEST, K = Object.keys(T.TRIB), Q = T.PREG.length; T.AJUSTE = Object.fromEntries(K.map(k => [k, 0]));
let x = 7; const rr = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }, M = Array.from({length: 24000}, () => T.PREG.map(p => Math.floor(rr() * 4))); let c;
for (let v = 0; v < 120; v++) { c = Object.fromEntries(K.map(k => [k, 0])); for (const r of M) c[T.puntua(r)[0][0]]++; for (const k of K) T.AJUSTE[k] -= (c[k] / M.length - 1 / 18) * (v < 60 ? .5 : .2); }
console.log(JSON.stringify(Object.fromEntries(K.map(k => [k, +T.AJUSTE[k].toFixed(3)])))); console.log(K.map(k => k + ' ' + (c[k] / M.length * 100).toFixed(1)).join(' '));
