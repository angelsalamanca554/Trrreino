"""Sonido ambiente para cuando se apaga la música. Uso: python3 ambiente.py
Dos cosas: lechos (aire, mar, hojas…: bucles muy suaves) y sueltos (un pájaro, una ola, una rana: varias versiones de cada uno en una tira).
El juego los reparte al azar con silencios largos, así que nunca suena dos veces igual. Escribe public/musica/ambiente/*.mp3 y src/ambiente-datos.js"""
import subprocess, pathlib, json, zlib
import numpy as np, soundfile as sf
from motor import *
RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent; OUT = RAIZ/'public/musica/ambiente'; OUT.mkdir(parents=True, exist_ok=True); TMP = pathlib.Path('/tmp/amb'); TMP.mkdir(exist_ok=True)
t_ = lambda s: np.arange(int(s*SR))/SR
sil = lambda s: np.zeros(int(s*SR))
def pinta(P, r, rug=.0):
    """silbido que pasa por puntos (segundos, Hz, volumen), con curvas suaves"""
    from scipy.interpolate import PchipInterpolator as I
    p = np.array(P, float); t = t_(p[-1, 0]); f = np.exp(I(p[:, 0], np.log(p[:, 1]))(t)); a = np.maximum(0, I(p[:, 0], p[:, 2])(t)); f = f*(1+rug*np.sin(TAU*t*r.uniform(24, 34))); ph = TAU*np.cumsum(f)/SR
    return (np.sin(ph)+.1*np.sin(2*ph+.4)+.03*np.sin(3*ph))*a
def lejos(a, r, rt=1.6, wet=.5, lp=4200):
    """lo aleja: menos agudos y eco de espacio abierto"""
    a = signal.sosfilt(signal.butter(2, lp, fs=SR, output='sos'), a); ir = sala(rt, 4500, int(r.integers(4)))[0]*2; o = np.concatenate([a, sil(rt*.9)]); w = signal.fftconvolve(a, ir)[:len(o)]; k = np.sqrt((a**2).mean()/((w**2).mean()+1e-12)); o[:len(w)] += w*k*wet; o[-int(.4*SR):] *= np.linspace(1, 0, int(.4*SR)); return o
# ---- sueltos
def mirlo(r):
    o = []; f = r.uniform(1500, 2100)
    for _ in range(r.integers(3, 6)): d = r.uniform(.12, .3); g = f*2**(r.choice([-5, -3, 0, 2, 4, 7])/12); o += [pinta([(0, g*r.uniform(.9, 1.08), 0), (d*.25, g, 1), (d*.7, g*r.uniform(.88, 1.14), .8), (d, g*r.uniform(.85, 1.15), 0)], r), sil(r.uniform(.03, .13))]
    return lejos(np.concatenate(o), r, 1.9, .6)
def carbonero(r):
    a = r.uniform(3000, 3500); b = a*.79; o = []
    for _ in range(r.integers(2, 4)): o += [pinta([(0, a, 0), (.02, a, 1), (.09, a*.99, .8), (.12, a, 0)], r), sil(.04), pinta([(0, b, 0), (.02, b, .8), (.12, b*.99, .6), (.16, b, 0)], r), sil(.07)]
    return lejos(np.concatenate(o), r, 1.6, .7, 3600)
def pinzon(r):
    f = r.uniform(3000, 3500); o = []; n = r.integers(6, 9)
    for i in range(n): d = .1-.045*i/n; g = f*(1-.36*i/n); o += [pinta([(0, g*1.15, 0), (d*.3, g, .5+.5*i/n), (d, g*.86, 0)], r), sil(.035-.015*i/n)]
    o.append(pinta([(0, f*.7, 0), (.04, f*.95, .9), (.13, f*.62, .8), (.19, f*.7, 0)], r)); return lejos(np.concatenate(o), r, 1.7, .7, 3600)
def gorrion(r):
    o = []
    for _ in range(r.integers(2, 5)): f = r.uniform(2700, 3500); d = r.uniform(.05, .08); o += [pinta([(0, f*.8, 0), (d*.35, f*1.12, .9), (d, f*.8, 0)], r), sil(r.uniform(.1, .3))]
    return lejos(np.concatenate(o), r, 1.4, .8, 3400)
def pajaros(r, i): return [mirlo, carbonero, pinzon, gorrion][i % 4](r)
def buho(r, i):
    h = lambda d, f, a: pinta([(0, f*.93, 0), (d*.25, f, a), (d*.75, f*.985, a*.85), (d, f*.92, 0)], r)
    f = r.uniform(340, 400); return lejos(np.concatenate([h(.42, f, 1), sil(.32)]+([h(.13, f, .5), sil(.1), h(.6, f*.98, .9)] if i % 2 else [h(.5, f*.96, .7)])), r, 2.6, .7)
def gaviota(r, i):
    o = []
    for q in range(r.integers(2, 4)):
        d = r.uniform(.3, .5); t = t_(d); x = t/d; f = r.uniform(820, 980)*(1+.42*np.sin(np.pi*np.minimum(1, x*1.25))**1.5-.18*x); ph = TAU*np.cumsum(f*(1+.012*np.sin(TAU*31*t)))/SR; o += [sum(np.sin(k*ph)*a for k, a in ((1, .7), (2, 1), (3, .45), (4, .2)))*np.sin(np.pi*x)**.8*(1-.18*q), sil(r.uniform(.1, .28))]
    return lejos(np.concatenate(o), r, 2.4, 1.1, 2300)
def olas(r, i):
    d = r.uniform(6.5, 9); t = t_(d); x = t/d; z = r.standard_normal(len(t)); b = lambda lo, hi: signal.sosfilt(signal.butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), z); p = r.uniform(.3, .4); e = np.where(x < p, (x/p)**2.2, np.exp(-(x-p)*4.2)); esp = np.where(x < p, 0, np.exp(-(x-p)*5.5)*np.minimum(1, (x-p)/.04))
    o = b(110, 600)*2.2*e+b(400, 1800)*1.1*e**1.4+b(1500, 5200)*.55*esp; return o*np.minimum(1, (1-x)/.25)*np.minimum(1, x/.05)
def ranas(r, i): return lejos(rana(r), r, 1.2, .6, 1700)
def burbujas(r, i): return lejos(np.concatenate([np.concatenate([burbuja(r)*r.uniform(.4, 1), sil(r.uniform(.02, .16))]) for _ in range(r.integers(3, 7))]), r, 1.8, .6, 2600)
def gotas(r, i):
    o = sil(1.9); g = gota(r)*1.2
    for k in range(4): suma(o, int((.01+k*.27)*SR), g*.45**k)
    return lejos(o, r, 2.4, .8)
def hielo(r, i):
    if i % 2: o = sil(1.6); [suma(o, int(r.uniform(.02, 1.1)**1.3*SR), modal([(r.uniform(1800, 4200), r.uniform(.2, 1), .035)], .2)) for _ in range(r.integers(5, 10))]; return lejos(o, r, 2.2, .8)
    f0 = r.uniform(1700, 2400); t = t_(.55); f = 190+f0*np.exp(-t/.045); return lejos(np.sin(TAU*np.cumsum(f)/SR)*np.exp(-t/.13)*np.minimum(1, t/.004), r, 3.2, 1.3, 3000)
def campanillas(r, i):
    o = sil(2.6); E = [1175, 1319, 1568, 1760, 2093, 2349]
    for k in range(r.integers(3, 6)): f = r.choice(E); suma(o, int(r.uniform(0, 1.3)*SR), modal([(f, 1, .8), (f*2.76, .35, .3), (f*5.4, .1, .1)], 1.2)*r.uniform(.3, 1))
    return lejos(o, r, 2.6, .7, 4600)
def cencerros(r, i):
    o = sil(2.2); f = r.uniform(620, 860)
    for k in range(r.integers(2, 5)): suma(o, int((k*r.uniform(.3, .42)+.01)*SR), modal([(f, 1, .2), (f*1.52, .7, .16), (f*2.41, .35, .1), (f*3.9, .12, .05)], .8)*r.uniform(.4, 1))
    return lejos(o, r, 1.8, .7, 3000)
def ballenas(r, i): return lejos(ballena(r), r, 4, 1.2, 1500)
def abejas(r, i):
    d = r.uniform(2.4, 3.6); t = t_(d); x = t/d; f = r.uniform(185, 225)*(1.07-.13/(1+np.exp(-(x-.5)*14)))*(1+.02*np.sin(TAU*t*r.uniform(3, 6))); ph = TAU*np.cumsum(f)/SR; a = sum(np.sin(ph*k)/k**.9 for k in range(1, 8)); return signal.sosfilt(signal.butter(2, 1300, fs=SR, output='sos'), a)*np.exp(-((x-.5)/.2)**2)
def chispas(r, i):
    o = sil(1.5)
    for _ in range(r.integers(8, 18)): suma(o, int(r.beta(1.4, 3)*1.3*SR), chispa(r))
    return lejos(o, r, .9, .3, 6500)
def lava(r, i):
    o = sil(1.4)
    for k in range(r.integers(1, 4)): n = int(r.uniform(.14, .24)*SR); x = np.arange(n)/n; f = r.uniform(75, 130); suma(o, int((k*r.uniform(.2, .4)+.01)*SR), (np.sin(TAU*np.cumsum(f*(1+1.6*x**2))/SR)+.3*np.sin(TAU*2*np.cumsum(f*(1+1.6*x**2))/SR))*np.hanning(n)*r.uniform(.5, 1))
    return lejos(o, r, 1.6, .7, 1600)
def maderas(r, i):
    d = r.uniform(.7, 1.3); t = t_(d); x = t/d; f = r.uniform(26, 40)*(1+.6*np.sin(np.pi*x)); p = np.diff(np.floor(np.cumsum(f)/SR), prepend=0)*r.uniform(.5, 1, len(t)); o = sum(signal.sosfilt(signal.butter(1, [q*.93, q*1.07], 'bandpass', fs=SR, output='sos'), p)*a for q, a in ((340, 1), (610, .8), (980, .5), (1500, .25))); return lejos(o*np.sin(np.pi*x)**.7, r, 1.3, .5, 2400)
def piedras(r, i):
    o = sil(1.5); x = .01
    for k in range(r.integers(2, 6)): suma(o, int(x*SR), piedra(0, 1, .9**k*r.uniform(.5, 1), r)); x += r.uniform(.07, .28)
    return lejos(o, r, 2.2, .8, 2600)
def engranajes(r, i):
    o = sil(1.8); p = r.uniform(.11, .16)
    for k in range(r.integers(5, 9)): suma(o, int((.01+k*p)*SR), modal([(r.uniform(1900, 2100), 1, .012), (3300, .5, .008), (820, .6, .02)], .12)*(1 if k % 2 else .6))
    if i % 2: suma(o, int(1.1*SR), ruidito(700, 3200, .09, .05)(0, 1, .5, r))
    return lejos(o, r, 1.2, .5, 3200)
def destellos(r, i):
    o = sil(2.4); E = [71, 75, 78, 80, 83, 87]
    for k in range(r.integers(2, 5)): g = cristal(int(r.choice(E)), .3, r.uniform(.3, .8), r); suma(o, int(r.uniform(0, .9)*SR), g[:int(1.4*SR)]*np.linspace(1, 0, min(len(g), int(1.4*SR))))
    return lejos(o, r, 3, .9, 4600)
def telas(r, i):
    d = r.uniform(1.1, 1.8); t = t_(d); z = signal.sosfilt(signal.butter(2, [120, 1100], 'bandpass', fs=SR, output='sos'), r.standard_normal(len(t))); w = np.abs(np.sin(TAU*np.cumsum(r.uniform(4, 5.5)*(1+.5*np.sin(TAU*t*.8)))/SR))**3; return z*w*np.sin(np.pi*t/d)
def bichos(r, i):
    d = r.uniform(1.2, 2.2); t = t_(d); f = r.uniform(3500, 3900); return lejos(np.sin(TAU*f*t)*np.maximum(0, np.sin(TAU*r.uniform(17, 22)*t))**2*np.clip(np.sin(TAU*1.9*t)*3, 0, 1)*np.sin(np.pi*t/d), r, .9, .5, 4200)
SUELTOS = {f.__name__: (f, n) for f, n in ((pajaros, 12), (buho, 4), (gaviota, 6), (olas, 5), (ranas, 8), (burbujas, 6), (gotas, 6), (hielo, 8), (campanillas, 6), (cencerros, 5), (ballenas, 5), (abejas, 5), (chispas, 8), (lava, 6), (maderas, 6), (piedras, 6), (engranajes, 6), (destellos, 6), (telas, 5), (bichos, 5))}
# ---- lechos
LL = next_fast_len(int(27*SR))
def baja(st, lp): return np.stack([circ(c, ('lp', lp)) for c in st])
def fuego(N, r): return np.stack([ruido(N, r, 45, 240, 1.4)*(.5+.5*ola(N, r, .35)) for _ in (0, 1)])+esparce(N, r, .16, chispa)*1.1
LECHOS = {'mar': lambda r: baja(mar(LL, r), 2600), 'brisa': lambda r: baja(viento(LL, r, 220, 1000), 2200), 'hojas': lambda r: viento(LL, r, 700, 2800)*.8+viento(LL, r, 200, 700)*.5, 'noche': lambda r: baja(viento(LL, r, 150, 600), 1500)+baja(grillos(LL, r), 4300)*.09,
          'helado': lambda r: baja(viento(LL, r, 260, 900, .45), 2600), 'hondo': lambda r: baja(mar(LL, r), 380)+baja(viento(LL, r, 90, 300), 500)*.6, 'fuego': lambda r: fuego(LL, r)}
def mp3(a, nom, kb):
    sf.write(TMP/'x.wav', a.T, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', TMP/'x.wav', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-map_metadata', '-1', OUT/f'{nom}.mp3'], check=True); return (OUT/f'{nom}.mp3').stat().st_size//1024
def fuerza(a):
    k = kpeso(np.concatenate([a, sil(.4)])[None])[0]; w = int(.4*SR); return 10*np.log10(max(np.convolve(k*k, np.ones(w)/w)[::800])+1e-12)
if __name__ == '__main__':
    J = {'lechos': {}, 'sueltos': {}}; tot = 0
    for n, f in LECHOS.items():
        m = f(np.random.default_rng(zlib.crc32(n.encode()))); m = np.stack([circ(c, ('hp', 70)) for c in m]); m = m*10**((-23-lufs(m))/20); m = np.tanh(m*1.1)/1.1; p = int(.35*SR); kb = mp3(np.concatenate([m[:, -p:], m, m[:, :p]], 1), n, 64); J['lechos'][n] = round(LL/SR, 6); tot += kb; print(n, kb, 'KB pico', round(float(abs(m).max()), 2))
    for n, (f, c) in SUELTOS.items():
        r = np.random.default_rng(zlib.crc32(n.encode())); o = [sil(.15)]; T = []; x = .15; pk = 0
        for i in range(c):
            a = np.asarray(f(r, i)); a = a*10**((-19-fuerza(a))/20); q = abs(a).max(); a = a*min(1, .8/q); a[-600:] *= np.linspace(1, 0, 600); a[:60] *= np.linspace(0, 1, 60); T.append([round(x, 3), round(len(a)/SR, 3)]); o += [a, sil(.2)]; x += len(a)/SR+.2; pk = max(pk, abs(a).max())
        s = np.concatenate(o)[None]; kb = mp3(s, n, 48); J['sueltos'][n] = T; tot += kb; print(n, c, kb, 'KB', round(x, 1), 's pico', round(float(pk), 2))
    (RAIZ/'src/ambiente-datos.js').write_text('/* lo escribe herramientas/musica/ambiente.py: duración de cada lecho y [inicio, duración] de cada sonido suelto */\nglobalThis.TRI_AMB_D = '+json.dumps(J, separators=(',', ':'))+';\n'); print('total', tot, 'KB')
