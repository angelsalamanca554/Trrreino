"""Comprobaciones de oído… con números: empalmes, notas que chocan, equilibrio entre voces y espectro. Uso: python3 revisa.py [tribu…]"""
import sys, numpy as np
import principal, temas, variaciones, premium
T = {**principal.T, **temas.T, **variaciones.T, **premium.T}
from motor import *
NN = 'C C# D Eb E F F# G Ab A Bb B'.split(); nota = lambda m: NN[m % 12]+str(m//12-1)
for k in sys.argv[1:] or T:
    t = T[k](); m, lim = t.mezcla(); N = t.N
    # salto en el empalme comparado con lo normal en el resto del tema
    d = np.abs(np.diff(np.concatenate([m, m[:, :1]], 1), axis=1)).max(0); emp = d[-1]/np.percentile(d, 99.9)
    w = int(.05*SR); e = np.array([10*np.log10((m[:, i:i+w]**2).mean()+1e-9) for i in range(0, N-w, w)]); cambio = abs(e[:6].mean()-e[-6:].mean())
    P = np.abs(np.fft.rfft(m.mean(0)))**2; f = np.fft.rfftfreq(N, 1/SR); b = [10*np.log10(P[(f >= a) & (f < c)].sum()/P.sum()) for a, c in ((30, 120), (120, 400), (400, 1200), (1200, 3500), (3500, 15000))]
    print(f'== {k} {t.L:.1f}s empalme {emp:.2f} nivel {cambio:.1f} dB | bandas', ' '.join(f'{x:.0f}' for x in b), '| dinámica', f'{np.percentile(e,95)-np.percentile(e,5):.0f}', '| lim', f'{lim:.2f}')
    print('   ', ' · '.join(f'{n} {20*np.log10(np.sqrt((x**2).mean())+1e-9):.0f}' for x, r, n in t.pistas))
    # choques: semitonos entre la melodía y las demás voces que suenan a la vez
    V = t.voz['n']; mel = [(x, d, q+12*o, n) for n, L, o in V[:4] for x, d, q, v in L if d >= 1.5]; ch = {}
    for x, d, q, n in mel:
        for n2, L, o in V:
            for x2, d2, q2, v in L:
                s = min(x+d, x2+d2)-max(x, x2); q3 = q2+12*o
                if s >= 1.4 and abs(q-q3) in (1, 13): ch.setdefault((int(x//t.n)+1, t.ac[int((x % t.U)//(t.n/t.por))]), set()).add(f'{n} {nota(q)}/{n2} {nota(q3)}')
    for c in sorted(ch): print('    choque', c, sorted(ch[c])[:4])
