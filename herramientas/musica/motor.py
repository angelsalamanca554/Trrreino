"""Motor de la música de Prolitopia. Todo se fabrica en círculo: lo que suena después del final (colas, reverberación,
ecos) se suma al principio, así que el tema no tiene corte al repetirse."""
import sys, types, re, os, zlib
sys.modules.setdefault('pyaudio', types.ModuleType('pyaudio'))
import tinysoundfont, numpy as np
from scipy import signal
from scipy.fft import next_fast_len, rfft, irfft
SR = 44100; TAU = 2*np.pi
BANCO = os.environ.get('BANCO', '/home/claude/mus/flu.sf3')
PC = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
def midi(n):
    m = re.fullmatch(r'([a-g])(#|b)?(-?\d)', n); return PC[m[1]] + {'#': 1, 'b': -1, None: 0}[m[2]] + 12*(int(m[3])+1)
hz = lambda m: 440*2**((m-69)/12)
ACO = {'': (0,4,7), 'm': (0,3,7), '7': (0,4,7,10), 'm7': (0,3,7,10), 'maj7': (0,4,7,11), 'dim': (0,3,6), 'm7b5': (0,3,6,10), 'sus4': (0,5,7), 'sus2': (0,2,7), '5': (0,7), 'm9': (0,3,7,10,14), 'add9': (0,4,7,14), '6': (0,4,7,9)}
def acorde(s):
    m = re.fullmatch(r'([A-G])(#|b)?([^/]*)(?:/([A-G](?:#|b)?))?', s); f = lambda q: (PC[q[0].lower()] + {'#': 1, 'b': -1}.get(q[1:], 0)) % 12
    r = f(m[1]+(m[2] or '')); return r, [(r+i) % 12 for i in ACO[m[3]]], f(m[4]) if m[4] else r
cerca = lambda pc, c: c-6+((pc-(c-6)) % 12)

_S = tinysoundfont.Synth(gain=-8, samplerate=SR); _F = _S.sfload(BANCO)

class Tema:
    def __init__(s, id, u, n, compases, acordes, swing=0, rev=(2.2, .22, 5500), human=.006):
        s.datos = (u, n, compases, acordes, swing)
        """u = segundos por unidad (corchea), n = unidades por compás"""
        s.id, s.u, s.n, s.c, s.sw, s.rev, s.hu = id, u, n, compases, swing, rev, human
        s.ac = acordes.replace('|', ' ').split(); s.por = len(s.ac)//compases; assert s.por*compases == len(s.ac), (id, len(s.ac))
        s.U = n*compases; s.N = next_fast_len(int(round(s.U*u*SR))); s.L = s.N/SR; s.u = s.L/s.U; s.r = np.random.default_rng(zlib.crc32(id.encode())); s.pistas = []; s.voz = {}
    def seg(s, x):
        if s.sw: b = np.floor(x/2)*2; f = x-b; x = b + (f*(1+s.sw) if f <= 1 else 1+s.sw+(f-1)*(1-s.sw))
        return x*s.u
    def en(s, x): return acorde(s.ac[int((x % s.U)//(s.n/s.por))])
    # ---- escritura
    def lee(s, tx, ini=0, vel=88, oct=0):
        """'g5:2 e5 -:2 | ...' con comprobación de compases"""
        R = []; x = ini*s.n
        for i, b in enumerate(q for q in tx.replace('\n', ' ').split('|') if q.strip()):
            x0 = x
            for t in b.split():
                p, _, d = t.partition(':'); d = float(d or 1); ac = p.endswith('>'); p = p.rstrip('>')
                if p != '-':
                    for k in p.split('+'): R.append([x, d, midi(k)+12*oct, vel*(1.14 if ac else 1)*(1.06 if (x-x0) == 0 else .97 if x % 1 == 0 else .9)])
                x += d
            assert abs(x-x0-s.n) < 1e-6, (s.id, 'compás', ini+i+1, b, x-x0)
        return R
    def tercera(s, N, esc, n=2):
        """segunda voz por debajo dentro de la escala"""
        E = sorted(midi(k+'4') % 12 for k in esc.split()); R = []
        for x, d, m, v in N:
            for j in range(3, 10):
                if (m-j) % 12 in s.en(x)[1] and j > 2 and (d >= 1): R.append([x, d, m-j, v*.86]); break
            else:
                k = m; q = 0
                while q < n:
                    k -= 1; q += k % 12 in E
                R.append([x, d, k, v*.86])
        return R
    def cruza(s, A, B, n=2, v=.74):
        """quien toca al principio ya asoma en los últimos n compases y quien toca al final sigue en los n primeros: el relevo no cae en la costura"""
        f = lambda N, a, b: [[x, d, m, q*v] for x, d, m, q in N if a*s.n <= x < b*s.n]; return A+f(B, s.c-n, s.c), B+f(A, 0, n)
    def compas(s, bars):
        return range(s.c) if bars is None else [b % s.c for a in bars for b in (range(*a) if isinstance(a, tuple) else [a])]
    def arp(s, pat, cen=62, bars=None, vel=70, paso=1, dur=1.0):
        """pat: índices de nota del acorde ('.' silencio); más allá del acorde sube octava"""
        P = pat.split(); R = []
        for b in s.compas(bars):
            for i, t in enumerate(P):
                if i*paso >= s.n: break
                if t == '.': continue
                x = b*s.n+i*paso; ac = sorted(cerca(p, cen) for p in s.en(x)[1])
                for q in t.split('+'): k = int(q); R.append([x, dur*paso, ac[k % len(ac)]+12*(k//len(ac)), vel*(1.1 if i == 0 else .92+.08*((i*paso) % 2 == 0))])
        return R
    def comp(s, pat, cen=60, bars=None, vel=70, dur=.9, paso=1, ras=0, octava=False):
        """acordes con ritmo: X fuerte, x normal, o suave; ras = segundos de rasgueo"""
        P = pat.replace(' ', ''); R = []
        for b in s.compas(bars):
            for i, t in enumerate(P):
                if t in '.-': continue
                x = b*s.n+i*paso; j = i+1
                while j < len(P) and P[j] == '-': j += 1
                ac = sorted(cerca(p, cen) for p in s.en(x)[1]); ac = [m for m in ac if not (len(ac) > 3 and m % 12 == s.en(x)[0] and (m-1 in ac or m+1 in ac))]; ac = ac+[ac[0]+12] if octava else ac
                ac = ac if (i % 2 == 0) else ac[::-1]
                for k, m in enumerate(ac): R.append([x+k*ras/s.u, (j-i)*paso*dur, m, vel*{'X': 1.15, 'x': 1, 'o': .72}[t]])
        return R
    def bajo(s, pat, cen=41, bars=None, vel=84, dur=.92, paso=1):
        """R raíz, 5 quinta, 8 octava, 3 tercera, a aproximación al acorde siguiente, - alarga"""
        P = pat.split(); R = []
        for b in s.compas(bars):
            for i, t in enumerate(P):
                if t in '.-': continue
                x = b*s.n+i*paso; r, pcs, bj = s.en(x); j = i+1
                while j < len(P) and P[j] == '-': j += 1
                R0 = cerca(bj, cen); m = {'R': R0, '8': R0+12, '5': cerca((r+7) % 12 if len(pcs) < 3 or pcs[2] == (r+7) % 12 else pcs[2], cen), '3': cerca(pcs[1], cen)}.get(t)
                if t == 'a': z = cerca(s.en((b+1)*s.n)[2], cen); m = z-1 if z >= R0 else z+1 if z != R0 else R0
                R.append([x, (j-i)*paso*dur, m, vel*(1.08 if i == 0 else .94)])
        return R
    def golpes(s, mapa, bars=None, vel=84, paso=1):
        """{nota: 'X..x..o.'}"""
        R = []
        for m, pat in mapa.items():
            P = pat.replace(' ', '')
            for b in s.compas(bars):
                for i, t in enumerate(P):
                    if t not in '.-': R.append([b*s.n+i*paso, .5, m, vel*{'X': 1.18, 'x': .95, 'o': .6}[t]])
        return R
    # ---- sonido
    def _mide(s, a):
        """volumen percibido de los tramos fuertes (dB)"""
        k = kpeso(np.concatenate([a, a])[None])[0][len(a):]; w = int(.4*SR); c = np.cumsum(np.concatenate([[0], k*k, (k*k)[:w]])); e = np.maximum(0, (c[w:]-c[:-w])[::SR//10]/w); return 10*np.log10(e[e >= e.max()/16].mean()+1e-12)
    def _pon(s, a, db, pan, rev, eq, eco, ancho, trem, nom):
        """a: mono de longitud N ya cerrado en círculo"""
        if eq: a = circ(a, eq)
        a = a*10**((db-s._mide(a))/20)
        if trem: f, h = trem; t = np.arange(s.N)/SR; f = round(f*s.L)/s.L; a = a*(1-h/2+h/2*np.sin(TAU*f*t))
        th = (pan+1)*np.pi/4; g = np.array([np.cos(th), np.sin(th)])[:, None]*1.2; e = a*g
        if ancho: d = int(ancho*.011*SR)+90; e = np.stack([e[0]*.8+.34*np.roll(a, d)*g[0], e[1]*.8+.34*np.roll(a, int(d*1.62))*g[1]])
        if eco:
            q, fb, mx = eco; D = int(q*s.u*SR); w = np.zeros((2, s.N)); m = circ(a, ('lp', 3200)); 
            for k in range(1, 7): w[(k+(pan > 0)) % 2] += np.roll(m, k*D)*fb**(k-1); w[(k+1+(pan > 0)) % 2] += .3*np.roll(m, k*D)*fb**(k-1)
            e = e+w*mx
        s.pistas.append((e, rev, nom)); return a
    def sf(s, N, prog, db, pan=0, rev=.5, bank=0, eq=None, eco=None, ancho=0, trem=None, leg=1, oct=0, hu=None, cola=5, nom=''):
        """toca con un instrumento del banco"""
        hu = s.hu if hu is None else hu; ev = []
        for x, d, m, v in N:
            t = s.seg(x)+s.r.normal(0, hu)+.02; t %= s.L; e = max(.05, (s.seg(x+d)-s.seg(x))*leg-.012); v = float(np.clip(v*s.r.uniform(.93, 1.05), 12, 124))
            ev += [(t, 1, m+12*oct, v), (t+e, 0, m+12*oct, 0)]
        ev.sort(key=lambda q: (q[0], q[1])); T = s.N+cola*SR; out = np.zeros(T); p = 0
        _S.program_select(0, _F, bank, prog, bank == 128); on = {}
        for t, k, m, v in ev:
            q = min(int(t*SR), T)
            if q > p: b = np.frombuffer(_S.generate(q-p), np.float32); out[p:q] = b[0::2]+b[1::2]; p = q
            if k: 
                if on.get(m): _S.noteoff(0, m)
                _S.noteon(0, m, int(v)); on[m] = on.get(m, 0)+1
            else:
                on[m] = on.get(m, 1)-1
                if on[m] <= 0: _S.noteoff(0, m); on[m] = 0
        if p < T: b = np.frombuffer(_S.generate(T-p), np.float32); out[p:] = b[0::2]+b[1::2]
        _S.sounds_off(0); _S.generate(4096)
        s.voz.setdefault('n', []).append((nom or str(prog), N, oct)) if bank != 128 else 0
        return s._pon(cierra(out, s.N), db, pan, rev, eq, eco, ancho, trem, nom or str(prog))
    def syn(s, N, f, db, pan=0, rev=.5, eq=None, eco=None, ancho=0, trem=None, leg=1, hu=None, nom='syn'):
        """toca con un sonido fabricado: f(nota, segundos, fuerza 0-1, azar) -> mono"""
        hu = s.hu if hu is None else hu; o = np.zeros(s.N)
        for x, d, m, v in N:
            t = (s.seg(x)+s.r.normal(0, hu)+.02) % s.L; suma(o, int(t*SR), f(m, (s.seg(x+d)-s.seg(x))*leg, v/110*s.r.uniform(.92, 1.05), s.r))
        s.voz.setdefault('n', []).append((nom, N, 0)) if nom != 'perc' else 0
        return s._pon(o, db, pan, rev, eq, eco, ancho, trem, nom)
    def fondo(s, st, db, rev=.1, nom='fondo'):
        """ambiente estéreo ya cerrado en círculo"""
        l = max(s._mide(st[0]), s._mide(st[1])); s.pistas.append((st*10**((db-l)/20), rev, nom))
    def mezcla(s, lufs=-17):
        rt, wet, dark = s.rev; seco = np.zeros((2, s.N)); env = np.zeros((2, s.N))
        for e, r, _ in s.pistas: seco += e; env += e*r
        ir = sala(rt, dark, zlib.crc32(s.id.encode()) & 0xffff); M = np.stack([conv(env[i], ir[i]) for i in (0, 1)]); m = seco+M*wet*4.2
        m = np.stack([circ(circ(c, ('hp', 34)), ('lp', 15500)) for c in m]); return master(m, lufs)

# ---------- herramientas en círculo ----------
def cierra(o, N):
    r = o[:N].copy(); t = o[N:]
    if len(t): f = min(len(t), int(.4*SR)); t = t.copy(); t[-f:] *= np.linspace(1, 0, f)
    while len(t): k = min(N, len(t)); r[:k] += t[:k]; t = t[k:]
    return r
def suma(o, i, g):
    N = len(o); i %= N
    while len(g): k = min(N-i, len(g)); o[i:i+k] += g[:k]; g = g[k:]; i = 0
def conv(a, ir): return irfft(rfft(a)*rfft(ir, len(a)), len(a))
def circ(a, eq):
    """filtro sin principio ni fin: ('hp'|'lp', Hz) o ('bell', Hz, dB, Q); admite lista"""
    if isinstance(eq, list):
        for q in eq: a = circ(a, q)
        return a
    f = np.fft.rfftfreq(len(a), 1/SR); A = rfft(a)
    if eq[0] == 'hp': r = (f/eq[1])**2; A *= r/np.sqrt(1+r*r)
    elif eq[0] == 'lp': A *= 1/np.sqrt(1+(f/eq[1])**4)
    else: g = 10**(eq[2]/20); A *= 1+(g-1)*np.exp(-.5*(np.log2(np.maximum(f, 1)/eq[1])*eq[3]*1.6)**2)
    return irfft(A, len(a))
def kpeso(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]; b2, a2 = [1, -2, 1], [1, -1.99004745483398, .99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x))
def theremin(m, d, v, r):
    """onda que canta con vibrato y llega resbalando a la nota"""
    f = hz(m); n = int((d+.18)*SR); t = np.arange(n)/SR; g = 1-.045*np.exp(-t/.05)+.009*np.sin(TAU*5.6*t)*np.clip(t/.35, 0, 1); ph = TAU*np.cumsum(f*g)/SR; o = np.sin(ph)+.24*np.sin(2*ph)+.09*np.sin(3*ph)+.03*np.sin(4*ph); return o*np.minimum(1, t/.05)*np.clip((d+.18-t)/.16, 0, 1)*v
def chip(ancho=.25, dec=0):
    """consola antigua: onda cuadrada sin aristas digitales"""
    def g(m, d, v, r):
        f = hz(m); n = int((d+.02)*SR); t = np.arange(n)/SR; o = sum(np.sin(np.pi*k*ancho)/k*np.cos(TAU*f*k*t*(1+.0016*np.sin(TAU*6*t))) for k in range(1, max(2, int(9000/f)))); return o*np.minimum(1, t/.003)*np.clip((d+.02-t)/.015, 0, 1)*(np.exp(-t/dec) if dec else 1)*v
    return g
def gong(m, d, v, r): f = hz(m); return modal([(f, 1, 1.5), (f*1.52, .7, 1.2), (f*2.03, .6, .9), (f*2.74, .5, .6), (f*3.9, .3, .3), (f*5.2, .15, .18)], 4)*np.minimum(1, np.arange(4*SR)/SR/.012)*v
def tubo(f=310, dec=.16):
    """chatarra: tubo o bidón golpeado"""
    def g(m, d, v, r): q = f*r.uniform(.98, 1.02); return modal([(q, 1, dec), (q*2.32, .8, dec*.7), (q*3.87, .6, dec*.45), (q*6.1, .35, dec*.25)], .9)*v
    return g
def lufs(m):
    k = kpeso(np.concatenate([m, m], 1))[:, m.shape[1]:]; w = int(.4*SR); h = w//4; P = np.array([sum(np.mean(c[i:i+w]**2) for c in k) for i in range(0, k.shape[1]-w, h)]); L = -.691+10*np.log10(P+1e-12)
    a = L > -70; g = -.691+10*np.log10(P[a].mean())-10; a &= L > g; return -.691+10*np.log10(P[a].mean())
_salas = {}
def sala(rt, dark, sem):
    """reverberación estéreo: reflejos sueltos y cola que se apaga antes en los agudos"""
    r = np.random.default_rng(sem); n = next_fast_len(int((rt*1.25+.1)*SR)); t = np.arange(n)/SR; o = np.zeros((2, n)); f = np.fft.rfftfreq(n, 1/SR)
    for c in (0, 1):
        w = rfft(r.standard_normal(n))
        for lo, hi, k in ((90, 350, .95), (350, 1200, 1), (1200, 3500, .82), (3500, 9000, .5)):
            if lo > dark: break
            b = irfft(w*np.exp(-.5*(np.log2(np.maximum(f, 1)/np.sqrt(lo*hi))/(.5*np.log2(hi/lo)))**2*1.4), n); o[c] += b*np.exp(-6.9*t/(rt*k))*(.55 if lo > 3000 else 1)
        sub = np.clip((t-.012)/.05, 0, 1); o[c] *= sub
        for q in range(9): i = int(r.uniform(.009, .075)*SR); o[c, i:i+40] += r.choice([-1, 1])*r.uniform(1, 2.6)*np.hanning(40)*(1-i/SR*8)
        o[c] /= np.sqrt((o[c]**2).sum())
    return o*.5
def master(m, obj):
    T = np.concatenate([m, m, m], 1); N = m.shape[1]
    # pegamento suave
    e = np.sqrt(signal.sosfiltfilt(signal.butter(2, 6, 'lp', fs=SR, output='sos'), np.maximum((kpeso(T)**2).mean(0), 0)).clip(1e-12)); db = 20*np.log10(e); ref = np.percentile(db, 70)-3; g = -np.clip(db-ref, 0, 24)*.38; T = T*10**(g/20)
    T = T*10**((obj-lufs(T[:, N:2*N]))/20)
    # limitador que mira por delante
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    te = .84; p = np.abs(signal.resample_poly(T, 2, 1, axis=1)).max(0).reshape(-1, 2).max(1)[:T.shape[1]]; q = np.minimum(1, te/np.maximum(p, 1e-9)); w = int(.006*SR); q = uniform_filter1d(minimum_filter1d(q, 2*w+1), w); T = T*q
    return T[:, N:2*N], q[N:2*N].min()

# ---------- sonidos fabricados ----------
def env(n, a, d, p=1): t = np.arange(n)/SR; return np.minimum(1, t/max(a, 1e-4))*np.exp(-np.maximum(0, t-a)/d)**p
def modal(P, dur, soplo=0, dec=1):
    """P: [(Hz, fuerza, caída)]"""
    n = int(dur*SR); t = np.arange(n)/SR; o = sum(a*np.sin(TAU*f*t)*np.exp(-t/(d*dec)) for f, a, d in P)
    o[:44] *= np.linspace(0, 1, 44); o[-400:] *= np.linspace(1, 0, 400); return o
def cristal(m, d, v, r, mod=3.51):
    f = hz(m); n = int((1.6+d)*SR); t = np.arange(n)/SR; i = 1.6*v*np.exp(-t/.16); c = np.sin(TAU*f*t+i*np.sin(TAU*f*mod*t))+.35*np.sin(TAU*f*2.003*t+.6*i*np.sin(TAU*f*5.1*t))*np.exp(-t/.5)+.1*np.sin(TAU*f*6.27*t)*np.exp(-t/.09)
    c = c*np.exp(-t/(.55+300/f*.5))*np.minimum(1, t/.002)*v; c[-2000:] *= np.linspace(1, 0, 2000); return c
def pulsa(m, d, v, r, br=2600):
    """púa de sintetizador: sierra con filtro que se cierra"""
    f = hz(m); n = int((d+.35)*SR); t = np.arange(n)/SR; o = np.zeros(n)
    for k in range(1, min(26, int(9000/f)+1)): o += np.sin(TAU*f*k*t*(1+.0006*np.sin(k)))/k*np.exp(-t*(k*f/br)*5)*np.exp(-t/.28)
    o *= np.minimum(1, t/.003)*v; o[-1500:] *= np.linspace(1, 0, 1500); return o
def colchon(m, d, v, r, br=1100, a=.5, rel=1.1):
    """acorde tendido: varias sierras desafinadas muy filtradas"""
    f = hz(m); n = int((d+rel)*SR); t = np.arange(n)/SR; o = np.zeros(n)
    for de in (-.0032, 0, .0036):
        ph = r.uniform(0, TAU)
        for k in range(1, 12):
            if f*k > 7000: break
            o += np.sin(TAU*f*(1+de)*k*t+ph*k)/k/(1+(f*k/br)**2)
    e = np.minimum(1, t/a)*np.where(t < d, 1, np.exp(-(t-d)/(rel/4))); o *= e*v; o[-2000:] *= np.linspace(1, 0, 2000); return o
def subg(m, d, v, r):
    f = hz(m); n = int((d+.12)*SR); t = np.arange(n)/SR; o = np.sin(TAU*f*t)+.28*np.sin(TAU*2*f*t)+.1*np.sin(TAU*3*f*t); e = np.minimum(1, t/.012)*np.where(t < d, np.exp(-t/1.6), np.exp(-d/1.6)*np.exp(-(t-d)/.03)); return o*e*v
def parche(f=95, dec=.22, cae=1.7, pal=.35, br=1800):
    """tambor de piel: grave que baja de tono y golpe de mano"""
    def g(m, d, v, r):
        n = int(min(1.6, dec*6)*SR); t = np.arange(n)/SR; ph = TAU*np.cumsum(f*(1+(cae-1)*np.exp(-t/.022)))/SR; o = np.sin(ph)*np.exp(-t/dec)+.3*np.sin(ph*1.59+1)*np.exp(-t/dec*2)+.15*np.sin(ph*2.3)*np.exp(-t/dec*3)
        z = r.standard_normal(n)*np.exp(-t/.012); z = signal.lfilter(*signal.butter(2, br, fs=SR), z); o = o+z*pal*2.4; o *= np.minimum(1, t/.0012); o[-800:] *= np.linspace(1, 0, 800); return o*v
    return g
def ruidito(lo, hi, dec, a=.001):
    def g(m, d, v, r):
        n = int((a+dec*7)*SR); t = np.arange(n)/SR; z = signal.sosfilt(signal.butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), r.standard_normal(n)); return z*np.minimum(1, t/a)*np.exp(-np.maximum(0, t-a)/dec)*v
    return g
def tek(f=420, dec=.05):
    z = ruidito(1500, 6500, .018)
    def g(m, d, v, r): a = modal([(f, 1, dec), (f*1.72, .6, dec*.7), (f*2.6, .4, dec*.5)], .35); b = z(m, d, v, r); a[:len(b)] += b[:len(a)]*1.3; return a*v
    return g
def yunque(m, d, v, r): return modal([(f*r.uniform(.997, 1.003), a, q) for f, a, q in ((587, .5, .5), (1318, .8, .7), (2093, 1, .55), (3170, .8, .4), (4430, .55, .25), (6100, .4, .12))], 2.2)*v+0
def piedra(m, d, v, r): f = r.uniform(.92, 1.1); return modal([(780*f, 1, .025), (1490*f, .8, .018), (2700*f, .5, .012)], .25)*v
def arpaboca(m, d, v, r):
    """birimbao de boca: nota fija con la boca abriéndose"""
    f = hz(m); n = int((d+.25)*SR); t = np.arange(n)/SR; o = np.zeros(n); fo = 700+1300*(.5-.5*np.cos(TAU*np.minimum(1, t/max(.12, d))*r.choice([1, 1, .5])))
    for k in range(1, 40):
        if f*k > 5200: break
        o += np.sin(TAU*f*k*t)*(np.exp(-((f*k-fo)/260)**2)+.07/k**.5)
    return o*np.minimum(1, t/.004)*np.exp(-t/.34)*v*(1-np.clip((t-d-.15)/.1, 0, 1))
def aus(m, d, v, r):
    """soplido grave de tubo largo"""
    f = hz(m); n = int((d+.3)*SR); t = np.arange(n)/SR; o = np.zeros(n); w = np.sin(TAU*t*(2.9+r.uniform(-.4, .4))+r.uniform(0, 6)); fo = 620+380*w
    for k in range(1, 30): o += np.sin(TAU*f*k*t+k)*(np.exp(-((f*k-fo)/230)**2)*.8+.9*np.exp(-f*k/170))
    return o*np.minimum(1, t/.12)*np.clip((d+.3-t)/.3, 0, 1)*v

# ---------- ambientes en círculo ----------
def ruido(N, r, lo, hi, tilt=1.0):
    f = np.fft.rfftfreq(N, 1/SR); A = (r.standard_normal(len(f))+1j*r.standard_normal(len(f)))*np.maximum(f, 20)**(-tilt/2); A *= 1/np.sqrt(1+(lo/np.maximum(f, 1))**6)/np.sqrt(1+(f/hi)**6); A[0] = 0; a = irfft(A, N); return a/a.std()
def ola(N, r, f=.12):
    """vaivén lento 0..1, sin principio ni fin"""
    k = np.fft.rfftfreq(N, 1/SR); A = (r.standard_normal(len(k))+1j*r.standard_normal(len(k)))*np.exp(-.5*((k-f)/(f*.4))**2); a = irfft(A, N); return .5+.5*np.tanh(a/a.std()*.9)
def mar(N, r): 
    o = []; e = ola(N, r, .13); 
    for c in range(2): z = .25*ruido(N, r, 80, 500)+ruido(N, r, 250, 3200, .9)*np.roll(e, int(c*.25*SR))**2+.35*ruido(N, r, 2500, 9000, 0)*np.roll(e, int((.35+c*.2)*SR))**4; o.append(z)
    return np.stack(o)
def viento(N, r, lo=180, hi=900, silba=0):
    o = []; e = ola(N, r, .1)
    for c in range(2):
        z = ruido(N, r, lo, hi, 1.4)*(.25+np.roll(e, int(c*.6*SR)))
        if silba: z = z+silba*ruido(N, r, hi*1.1, hi*1.5, 0)*np.roll(e, int(c*.5*SR))**3
        o.append(z)
    return np.stack(o)
def esparce(N, r, cada, f):
    """sonidos sueltos repartidos al azar por el estéreo"""
    o = np.zeros((2, N)); t = r.uniform(0, cada)*SR
    while t < N-SR*.2:
        g = f(r); p = r.uniform(.15, .85); suma(o[0], int(t), g*np.cos(p*np.pi/2)); suma(o[1], int(t), g*np.sin(p*np.pi/2)); t += r.exponential(cada)*SR*.8+cada*.2*SR
    return o
def burbuja(r): f = r.uniform(320, 900); n = int(r.uniform(.05, .13)*SR); t = np.arange(n)/n; return np.sin(TAU*np.cumsum(f*(1+.9*t**2))/SR)*np.hanning(n)*r.uniform(.3, 1)
def gota(r): f = r.uniform(900, 1900); n = int(.09*SR); t = np.arange(n)/SR; return np.sin(TAU*np.cumsum(f*(1+.5*t/.09))/SR)*np.exp(-t/.02)*r.uniform(.3, 1)
def chispa(r): n = int(r.uniform(.002, .012)*SR); z = r.standard_normal(n)*np.exp(-np.arange(n)/n*4); return z*r.uniform(.15, 1)**2*2
def pajaro(r):
    f = r.uniform(2300, 4200); o = []
    for _ in range(r.integers(2, 5)): n = int(r.uniform(.05, .12)*SR); t = np.arange(n)/n; o += [np.sin(TAU*np.cumsum(f*(1+r.uniform(-.25, .25)*t+.06*np.sin(TAU*t*r.uniform(1, 4))))/SR)*np.hanning(n), np.zeros(int(r.uniform(.03, .09)*SR))]
    return np.concatenate(o)*r.uniform(.3, 1)
def rana(r):
    f = r.uniform(140, 260); o = []
    for _ in range(r.integers(1, 4)): n = int(r.uniform(.14, .22)*SR); t = np.arange(n)/SR; w = sum(np.sin(TAU*f*k*t)*np.exp(-((f*k-750)/420)**2) for k in range(1, 12)); o += [w*(.55+.45*signal.square(TAU*38*t))*np.hanning(n), np.zeros(int(.1*SR))]
    z = np.concatenate(o); return signal.lfilter(*signal.butter(2, 2600, fs=SR), z)*r.uniform(.4, 1)
def ballena(r):
    n = int(r.uniform(1.8, 3)*SR); t = np.arange(n)/n; f = r.uniform(190, 320)*(1+.5*np.sin(np.pi*t*r.uniform(.8, 1.6))*r.choice([1, -.5])); ph = TAU*np.cumsum(f)/SR; return (np.sin(ph)+.3*np.sin(2*ph))*np.hanning(n)*r.uniform(.5, 1)
def grillos(N, r):
    o = []
    for c in range(2):
        f = round(r.uniform(4100, 4600)*N/SR)*SR/N; t = np.arange(N)/SR; p = round(r.uniform(13, 16)*N/SR)*SR/N; q = round(r.uniform(.7, 1.1)*N/SR)*SR/N; o.append(np.sin(TAU*f*t)*np.maximum(0, np.sin(TAU*p*t))**2*np.clip(np.sin(TAU*q*t)*3+.3, 0, 1))
    return np.stack(o)
