/* Junta lo escrito en premium5*.js con lo que queda de premium4.js */
(() => {
const {DEF, SON} = P5;
for (const s in DEF) { const antes = UNICAS[s] || {}; PREM.U(s, DEF[s]); UNICAS[s] = {...antes, ...UNICAS[s]}; SON_P[s] = {...SON_P[s], ...SON[s]};
  /* andar suena a andar: fuera los golpes, las voces y los estallidos del final, que parecían ataques */
  if (SON_P[s].M) SON_P[s].M = SON_P[s].M.split(';').filter(x => !/ (golpe|golpe_g|aplasta|aplasta_g|rompe|explota|voz|frena|magia|magia_t|encaja|cae_g|giro) /.test(x + ' ')).map(x => { const q = x.split(' '); q[2] = String(Math.round((+q[2] || 1) * .6 * 100) / 100); if (q[1] === 'paso_g') q[1] = 'paso1'; return q.join(' '); }).join(';') || '.3*4/.14 paso1 .5'; }
})();
