"""La canción de conquista de cada skin: la partitura de la de su tribu tocada por los arreglos de la música de esa skin
(herramientas/musica/variaciones.py y premium.py). Uso: python3 canciones_skins.py [skin…]"""
import sys
from canciones import *
import canciones as K, variaciones, premium, temas
TEMA_N = {'marea': 6, 'colmillo': 12, 'vispera': 6, 'abaco': 7, 'escarcha': 6, 'calaca': 6, 'farandula': 4}
class _Mira(Son):
    """apunta la partitura de la tribu sin tocarla"""
    def __init__(s, id, n, div, acordes, rev, swing=0, human=.004): super().__init__(id, n, div, acordes, rev, swing, human); s.dat = (n, div, acordes, swing); s.mel = []
    def t(s, tx): r = Son.t(s, tx); s.mel.append(r); return r
    def sf(s, *a, **k): pass
    syn = fondo = sf
def partitura(tribu):
    K.Son = _Mira
    try: m = C[tribu]()
    finally: K.Son = Son
    return m.dat, m.mel[0]
class SonV(Son):
    def __init__(s, id, tribu, acordes, n, div, rev, swing, human): s.tn = TEMA_N.get(tribu, 8); s.arreglo = 0; super().__init__(id, n, div, acordes, rev, swing, human); s.arreglo = 1
    def _pat(s, P, paso):
        L = len(P)*paso
        if abs(L-s.n) < 1e-6: return P, paso
        if s.n == 16 and s.tn == 8: return P, paso*2
        k = int(round(s.n/paso)); P = list(P)
        while len(P) < k: P = P+P
        return P[:k], paso
    def compas(s, bars): return range(1, s.F+1) if s.arreglo else super().compas(bars)
    def _fin(s, N, todo=0):
        """en el compás final cada instrumento da solo su primer golpe y lo deja sonar"""
        x0 = s.F*s.n; R = [q for q in N if q[0] < x0 or q[0] >= x0+s.n]; F_ = [q for q in N if x0 <= q[0] < x0+s.n]
        if todo: return R+[q for q in F_ if q[0] < x0+s.n*.5]
        return R+[[x, max(d, s.n*.8), m, v*1.08] for x, d, m, v in F_ if x < x0+.3]
    def arp(s, pat, cen=62, bars=None, vel=70, paso=1, dur=1.0): P, paso = s._pat(pat.split(), paso); return s._fin(super().arp(' '.join(P), cen, bars, vel, paso, dur), 1)
    def comp(s, pat, cen=60, bars=None, vel=70, dur=.9, paso=1, ras=0, octava=False): P, paso = s._pat(pat.replace(' ', ''), paso); return s._fin(super().comp(''.join(P), cen, bars, vel, dur, paso, ras, octava))
    def bajo(s, pat, cen=41, bars=None, vel=84, dur=.92, paso=1): P, paso = s._pat(pat.split(), paso); return s._fin(super().bajo(' '.join(P), cen, bars, vel, dur, paso))
    def golpes(s, mapa, bars=None, vel=84, paso=1):
        R = []
        for m, pat in mapa.items(): P, p2 = s._pat(pat.replace(' ', ''), paso); R += s._fin(Son.golpes(s, {m: ''.join(P)}, bars, vel, p2))
        return [[x, .5, m, v] for x, d, m, v in R]
    def lee(s, tx, ini=0, vel=88, oct=0):
        if not s.arreglo: return super().lee(tx, ini, vel, oct)
        L = [b.split()[0].partition(':')[0].rstrip('>') for b in tx.replace('\n', ' ').split('|') if b.strip()]; f = lambda p, b: [[b*s.n, s.n*.98, midi(k)+12*oct, vel] for k in p.split('+') if k != '-']
        return f(L[0], s.F) if ini else [q for b in range(1, s.F+1) for q in f(L[b % len(L)], b)]
def V2(id, tribu, tempo=1, modo='', ac=None, swing=None, rev=(2.0, .22, 5500), human=.007, n=2):
    (n_, div, acs, sw), mel = partitura(tribu); PASO[id] = PASO[tribu]; t = SonV(id, tribu, acs, n_, div, (min(rev[0], 3.4), rev[1], rev[2]), sw if swing is None else min(swing, .3) if n_ == 8 else 0, min(human, .005))
    f = lambda q: (PC[q[0]]+{'#': 1, 'b': -1}.get(q[1:], 0)) % 12; M = {f(a): (f(z)-f(a)+6) % 12-6 for a, z in (p.split('>') for p in modo.split())}
    N = [[x, d, m+M.get(m % 12, 0), w] for x, d, m, w in mel]
    if M: o = Tema.en; t.en = lambda x: (lambda R, P, B: ((R+M.get(R, 0)) % 12, [(p+M.get(p, 0)) % 12 for p in P], (B+M.get(B, 0)) % 12))(*o(t, x))
    h = (1+round((t.F-1)/2))*t.n; A = [q for q in N if q[0] < h]; B = [q for q in N if q[0] >= h]; t.cola3 = tribu == 'confite'; t.todo = N
    return (t, A, B, B) if tribu == 'farandula' else (t, A, B)
variaciones.V = premium.V = V2
AR = {**variaciones.T, **premium.T}
def una(k):
    t = AR[k](); t.arreglo = 0
    # la melodía entera va además por debajo, para que se reconozca aunque los instrumentos se turnen
    g = t.golpes; t.golpes = lambda m, b=None, v=84, p=1: Son.golpes(t, m, b, v, p); t.bajo = lambda *a, **q: Tema.bajo(t, *a, **q); t.compas = lambda b: Tema.compas(t, b)
    t.golpe(-30, -24); return (k, *t.guarda())
if __name__ == '__main__':
    import multiprocessing as mp
    with mp.Pool(2, maxtasksperchild=3) as p:
        for r in p.imap(una, sys.argv[1:] or list(AR)): print(*r, flush=True)
