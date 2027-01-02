"""Efectos de sonido de Prolitopia 2.0. son/base.mp3 lleva los comunes y son/t_<tribu>.mp3 los propios de cada tribu: pisadas,
golpe, piezas que llegan, rotura, voz y acorde de llegada. Uso: python3 efectos.py → escribe también ../son-datos.js"""
import sys, pathlib, subprocess, json, re, zlib
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parents[2]/'musica'))
from motor import *
from motor import _S, _F
import soundfile as sfi
AQ = pathlib.Path(__file__).resolve().parent; OUT = AQ.parent/'son'; OUT.mkdir(exist_ok=True); R = np.random.default_rng(7)
# ---------- piezas ----------
def T(d): return np.arange(int(d*SR))/SR
def mete(d, *L):
    """capas: (segundo, ganancia, sonido)"""
    o = np.zeros(int(d*SR))
    for t, g, a in L:
        i = int(t*SR); k = min(len(a), len(o)-i)
        if k > 0: b = a[:k]*g; f = min(400, k//3); b[-f:] *= np.linspace(1, 0, f); o[i:i+k] += b
    return o
def nrm(a): return a/max(1e-9, np.abs(a).max())
def sopla(d, f0, f1, q=1.2, forma=None, color=1):
    """aire: ruido con un filtro que se desplaza de f0 a f1"""
    t = T(d); n = len(t); z = R.standard_normal(n); f = f0*(f1/f0)**(t/d); ph = TAU*np.cumsum(f)/SR; bw = f/q
    a = np.exp(-TAU*400/SR); lp = signal.butter(2, max(60, min(f0, f1)/q/1.6), fs=SR); i = signal.lfilter(*lp, z*np.cos(ph)); j = signal.lfilter(*lp, z*np.sin(ph)); o = i*np.cos(ph)+j*np.sin(ph)
    e = np.sin(np.pi*(t/d)**.7)**1.5 if forma is None else forma(t/d); return nrm(o*e)
def caida(f0, f1, d, dec=None, h=(1, .25, .1), curva=3):
    """tono que resbala de f0 a f1"""
    t = T(d); f = f1+(f0-f1)*np.exp(-curva*t/d*1.6); ph = TAU*np.cumsum(f)/SR; o = sum(a*np.sin(ph*(k+1)) for k, a in enumerate(h)); return nrm(o*np.exp(-t/(dec or d/3.5))*np.minimum(1, t/.002)*np.clip((d-t)/.01, 0, 1))
def bum(f=60, d=.5, cae=2.4): return caida(f*cae, f, d, d/3.2, (1, .18, .06), 9)
def crac(lo, hi, dec): return nrm(ruidito(lo, hi, dec)(0, 0, 1, R))
def madera(f, dec=.05): return nrm(modal([(f, 1, dec), (f*2.57, .6, dec*.6), (f*4.1, .35, dec*.35), (f*.52, .5, dec*.8)], .3))
def metal(f, dec=.35): return nrm(modal([(f, 1, dec), (f*1.51, .8, dec*.8), (f*2.37, .7, dec*.6), (f*3.18, .5, dec*.4), (f*4.73, .35, dec*.25)], dec*5))
def vidrio(m, d=.5): return nrm(cristal(m, d, .9, R))
def elastico(f0, f1, d, vib=18, prof=.25):
    t = T(d); f = f0*(f1/f0)**(t/d)*(1+prof*np.sin(TAU*vib*t)*np.exp(-t/(d*.5))); ph = TAU*np.cumsum(f)/SR; return nrm((np.sin(ph)+.5*np.sin(2*ph)+.22*np.sin(3*ph))*np.exp(-t/(d*.45))*np.minimum(1, t/.004)*np.clip((d-t)/.02, 0, 1))
def banco(prog, m, d=.4, cola=.6, v=105, bank=0):
    """una nota (o varias) de los mismos instrumentos que la música"""
    _S.program_select(0, _F, bank, prog, bank == 128); M = m if isinstance(m, (list, tuple)) else [m]
    for q in M: _S.noteon(0, q, v)
    a = np.frombuffer(_S.generate(int(d*SR)), np.float32); a = a[0::2]+a[1::2]
    for q in M: _S.noteoff(0, q)
    b = np.frombuffer(_S.generate(int(cola*SR)), np.float32); b = b[0::2]+b[1::2]; _S.sounds_off(0); _S.generate(4096); o = np.concatenate([a, b]); o[-2000:] *= np.linspace(1, 0, 2000); i = np.argmax(np.abs(o) > .02*np.abs(o).max()); return nrm(o[max(0, i-60):].astype(float))
def gru(f=85, d=.7, br=900, temb=27):
    """gruñido: garganta grave que se abre y se cierra"""
    t = T(d); f1 = f*(1+.35*np.sin(np.pi*t/d))*(1+.03*signal.lfilter(*signal.butter(1, 40, fs=SR), R.standard_normal(len(t)))*8); ph = TAU*np.cumsum(f1)/SR; o = sum(np.sin(ph*k+k)*k**-.4*(np.exp(-((f*k-br*.55)/260)**2)+.7*np.exp(-((f*k-br*1.3)/330)**2)+.1) for k in range(1, 30)); z = signal.sosfilt(signal.butter(2, [400, 2600], 'bandpass', fs=SR, output='sos'), R.standard_normal(len(t)))
    return nrm((nrm(o)*(1+.6*np.sin(TAU*temb*t))+z*.35)*np.minimum(1, t/.05)*np.clip((d-t)/(d*.45), 0, 1))
def sala_(a, rt=.5, mz=.2, dark=5000):
    ir = sala(rt, dark, 3)[0]; n = len(a)+int(rt*.9*SR); w = signal.fftconvolve(a, ir)[:n]; o = np.zeros(n); o[:len(a)] += a; o[:len(w)] += nrm(w)*np.abs(a).max()*mz; o[-1500:] *= np.linspace(1, 0, 1500); return o
# ---------- comunes ---------- nombre: (volumen en dB, sonido)
B = {}
B['salto'] = -27, mete(.34, (0, 1, sopla(.3, 420, 1500, 1.4)), (0, .5, caida(210, 420, .16, .09)))
B['salto_g'] = -25, mete(.5, (0, 1, sopla(.48, 160, 600, 1.2)), (0, .5, caida(90, 170, .25, .12)))
B['cae'] = -25, mete(.28, (0, 1, bum(85, .2)), (0, .45, crac(300, 2400, .03)))
B['cae_g'] = -21, mete(.6, (0, 1, bum(46, .5, 2.6)), (0, .5, crac(150, 1500, .07)), (.05, .2, crac(800, 3000, .09)))
B['aplasta'] = -18, mete(.62, (0, 1, bum(62, .45, 3)), (0, .6, crac(250, 3200, .045)), (.005, .45, caida(520, 120, .2, .07, (1, .5, .3))), (.03, .25, crac(1200, 6000, .08)))
B['aplasta_g'] = -15.5, sala_(mete(.9, (0, 1.1, bum(40, .8, 3)), (0, .7, crac(120, 2400, .1)), (.01, .4, caida(300, 60, .35, .12, (1, .5, .3))), (.04, .3, crac(700, 4500, .16)), (.13, .35, bum(52, .3)))  , .7, .22)
B['recupera'] = -25, elastico(170, 430, .36, 17, .3)
B['golpe'] = -20, mete(.35, (0, 1, bum(95, .22, 2.4)), (0, .8, crac(600, 4200, .025)), (.003, .4, madera(430, .05)))
B['golpe_g'] = -17, mete(.6, (0, 1, bum(54, .45, 3)), (0, .8, crac(250, 3000, .07)), (.02, .3, crac(900, 5000, .1)))
B['arco_t'] = -33, mete(.34, *[(.02+i*.034+R.uniform(0, .008), .4+.06*i, madera(300+i*24, .02)) for i in range(9)], (0, .5, sopla(.32, 500, 1100, 4)))
B['arco'] = -22, mete(.42, (0, 1, caida(330, 185, .22, .07, (1, .6, .4, .25, .15))), (0, .7, crac(1800, 7000, .01)), (.02, .55, sopla(.24, 3800, 1400, 2.2)))
B['ballesta_t'] = -30, mete(.36, *[(i*.055, .6+.06*i, mete(.05, (0, 1, madera(900+i*50, .012)), (0, .6, crac(2500, 8000, .004)))) for i in range(6)])
B['ballesta'] = -20.5, mete(.42, (0, 1, madera(240, .07)), (0, .8, crac(900, 6000, .018)), (0, .5, caida(210, 120, .16, .05, (1, .7, .5, .3))), (.02, .5, sopla(.22, 4200, 1600, 2.2)))
B['fusil_t'] = -28, mete(.3, (0, 1, metal(1500, .03)[:4000]), (.13, .9, metal(1150, .04)[:5000]), (.13, .6, crac(1500, 6000, .01)))
B['fusil'] = -17, sala_(mete(.5, (0, 1, crac(500, 9000, .03)), (0, .9, bum(85, .22, 3.5)), (.01, .5, crac(200, 1800, .09))), .6, .3)
B['tirachinas_t'] = -29, elastico(190, 520, .34, 30, .07)[::1]*np.linspace(.3, 1, int(.34*SR))
B['tirachinas'] = -21, mete(.4, (0, 1, caida(780, 210, .15, .05, (1, .6, .35))), (0, .8, crac(1500, 6500, .012)), (.02, .6, sopla(.24, 2200, 900, 2)), (.06, .35, elastico(240, 210, .22, 26, .2)))
B['cuchillos_t'] = -30, mete(.3, *[(i*.07, .8, metal(2600+i*350, .05)[:5000]) for i in range(3)])
B['cuchillos'] = -23, mete(.46, *[(i*.055, 1, mete(.3, (0, 1, sopla(.16, 5200, 2100, 2.5)), (0, .35, metal(3100+i*400, .06)[:9000]))) for i in range(3)])
B['magia_t'] = -28, mete(.42, *[(i*.05, .4+.08*i, vidrio(72+[0, 4, 7, 12, 16, 19, 24][i], .1)[:9000]) for i in range(7)])
B['magia'] = -20, sala_(mete(.55, (0, 1, caida(1900, 320, .34, .12, (1, .5, .3, .2))), (0, .6, sopla(.36, 5200, 1100, 1.5)), (.01, .5, vidrio(91, .3)[:22000])), .7, .3, 9000)
B['canon'] = -15.5, sala_(mete(.9, (0, 1.1, bum(48, .7, 3.6)), (0, .8, crac(200, 4200, .05)), (.02, .6, crac(90, 900, .2))), .8, .25)
B['fuego'] = -19, mete(.8, (0, 1, sopla(.75, 300, 1500, .8, lambda k: np.minimum(1, k*9)*(1-k)**1.3)), (0, .6, bum(70, .35)), *[(R.uniform(.05, .6), R.uniform(.2, .5), nrm(chispa(R))) for _ in range(14)])
B['cat_t'] = -27, mete(.85, *[(i*.085, .7+.03*i, mete(.08, (0, 1, madera(560+i*22, .02)), (0, .5, crac(2000, 7000, .004)))) for i in range(9)], *[(i*.17, .25, sopla(.17, 320+i*30, 420+i*40, 7)) for i in range(5)])
B['cat'] = -17, mete(.6, (0, 1, madera(150, .11)), (0, .9, bum(75, .3, 2.5)), (0, .6, crac(700, 5000, .025)), (.02, .6, sopla(.42, 500, 1900, 1.4)), (.15, .25, madera(210, .05)), (.24, .15, madera(190, .05)))
t_ = T(.62); B['silba'] = -29, nrm(np.sin(TAU*np.cumsum(1750*(520/1750)**(t_/.62)*(1+.012*np.sin(TAU*9*t_)))/SR)*np.sin(np.pi*(t_/.62)**.8)**.8+.12*sopla(.62, 2500, 900, 2)[:len(t_)])
B['explota'] = -14.5, sala_(mete(1.1, (0, 1.1, bum(40, .9, 3.4)), (0, .8, crac(180, 5000, .09)), (.03, .7, crac(100, 1100, .24)), *[(R.uniform(.1, .6), R.uniform(.08, .22), madera(R.uniform(400, 1200), .03)) for _ in range(12)]), .9, .25)
B['rompe'] = -19, mete(.55, (0, 1, crac(400, 5000, .05)), (0, .7, bum(80, .25)), *[(.02+i*.022+R.uniform(0, .01), .6*.88**i, madera(R.uniform(450, 1500), .025)) for i in range(14)])
B['rebota'] = -27, mete(.16, (0, 1, madera(620, .03)), (0, .4, crac(900, 4000, .008)))
B['encaja'] = -26, mete(.12, (0, 1, madera(980, .016)), (0, .6, crac(2200, 8000, .004)))
B['encoge'] = -27, mete(.3, (0, 1, caida(760, 190, .2, .1, (1, .2))), (.2, .8, caida(300, 900, .05, .03)))
B['cura'] = -21, sala_(mete(1.0, *[(i*.07, .8, vidrio(m, .4)[:30000]) for i, m in enumerate((76, 80, 83, 88, 92))], (0, .25, sopla(.7, 1500, 5000, 1.2))), 1.1, .4, 9000)
B['casco'] = -26, mete(.13, (0, 1, madera(520, .022)), (0, .5, bum(120, .1)), (0, .3, crac(800, 3000, .008)))
B['paso_g'] = -20.5, mete(.4, (0, 1, bum(48, .34, 2.4)), (0, .45, crac(150, 1300, .05)))
B['ala'] = -28, sopla(.15, 420, 900, 1.3); B['ala_g'] = -24, mete(.32, (0, 1, sopla(.3, 170, 420, 1.1)), (0, .3, crac(200, 900, .05)))
B['rueda'] = -25, mete(1.05, (0, .5, sopla(1.02, 260, 420, .9)), *[(i*.085, .6, metal(700, .03)[:3500]) for i in range(12)])
B['carro'] = -25, mete(.95, (0, .5, sopla(.92, 180, 300, .9)), *[(i*.11+R.uniform(0, .02), .55, madera(R.uniform(260, 420), .03)) for i in range(8)], *[(.1+i*.3, .25, sopla(.2, 700, 950, 9)) for i in range(3)])
B['rema'] = -24, mete(1.1, *[(i*.3, 1, mete(.45, (0, 1, sopla(.4, 380, 1500, .8)), *[(R.uniform(.05, .3), .25, nrm(burbuja(R))) for _ in range(4)])) for i in range(3)])
B['agua'] = -21, mete(.65, (0, 1, sopla(.5, 700, 2600, .7, lambda k: np.minimum(1, k*14)*(1-k)**1.8)), (0, .6, bum(90, .25)), *[(R.uniform(.08, .5), .3, nrm(gota(R))) for _ in range(8)])
B['frena'] = -27, sopla(.32, 1900, 600, .9, lambda k: np.minimum(1, k*10)*(1-k)**1.2); B['giro'] = -28, mete(.46, (0, .8, sopla(.24, 600, 1500, 1.5)), (.2, .8, sopla(.24, 700, 1900, 1.5)))
B['ciudad'] = -20, mete(.7, (0, 1, bum(70, .4, 2.6)), (0, .5, crac(300, 2600, .05)), *[(.02+i*.03, .45, madera(420+i*60, .03)) for i in range(7)], (.02, .3, sopla(.5, 700, 3200, 1)))
B['bot'] = -23, mete(.14, (0, 1, madera(640, .024)), (0, .5, bum(170, .08)), (0, .25, crac(2000, 7000, .004))); B['atras'] = -24, mete(.16, (0, 1, madera(430, .026)), (0, .5, bum(130, .08)))
B['juega'] = -19, sala_(mete(.7, (0, .7, madera(520, .03)), *[(i*.075, .8, banco(12, m, .2, .35)) for i, m in enumerate((72, 76, 79, 84))], (.225, .5, banco(8, 96, .2, .4))), .6, .25)
B['turno'] = -20, sala_(mete(.6, (0, .8, bum(95, .2)), (0, .7, madera(330, .05)), (.05, .7, banco(12, 67, .2, .35)), (.17, .7, banco(12, 72, .25, .4))), .6, .2)
# ---------- por tribu ---------- instrumento, tónica y escala de las piezas que llegan · pisada · golpe · rotura · voz
def cascabel(n=6, f=5200): return mete(.3, *[(R.uniform(0, .05), R.uniform(.4, 1), metal(f*R.uniform(.9, 1.15), .05)[:9000]) for _ in range(n)])
def hueso(): return mete(.2, *[(i*.022+R.uniform(0, .006), .9*.75**i, madera(R.uniform(1100, 1900), .016)) for i in range(4)])
def galleta(): return mete(.14, *[(R.uniform(0, .05), R.uniform(.4, 1), crac(1400, 6500, .006)) for _ in range(5)], (0, .4, madera(500, .015)))
def zumbido(d=.5, f=215):
    t = T(d); q = f*(1+.18*np.sin(TAU*3.1*t/d/1.4)+.02*np.sin(TAU*31*t)); ph = TAU*np.cumsum(q)/SR; return nrm(sum(np.sin(ph*k)/k**.7 for k in range(1, 14))*np.sin(np.pi*t/d)**.6)
def bocina(f=310): t = T(.17); ph = TAU*f*t*(1+.03*np.sin(t*40)); return nrm(sum(np.sin(ph*k)*(np.exp(-((f*k-1100)/500)**2)+.15) for k in range(1, 16))*np.minimum(1, t/.008)*np.clip((.17-t)/.03, 0, 1))
def croa(f0=150, d=.24): t = T(d); w = sum(np.sin(TAU*np.cumsum(f0*k*(1+.25*t/d))/SR)*np.exp(-((f0*k-800)/430)**2) for k in range(1, 14)); return nrm(w*(.5+.5*signal.square(TAU*42*t))*np.hanning(len(t))**.6)
def pitido(L): return np.concatenate([nrm(np.sin(TAU*np.cumsum(f0*(f1/f0)**(T(d)/d)*(1+.01*np.sin(TAU*22*T(d))))/SR)*np.hanning(int(d*SR))**.35) for f0, f1, d in L])
def junta(f, n=3): return [f(i) for i in range(n)]
MAY = [0, 2, 4, 7, 9]; MEN = [0, 3, 5, 7, 10]; HIJ = [0, 1, 4, 5, 7]; LID = [0, 2, 4, 6, 9]
X = {
 'marea': (105, 62, MAY, lambda i: mete(.2, (0, 1, sopla(.15, 800+i*130, 2100, .8, lambda k: np.minimum(1, k*9)*(1-k)**1.6)), (.02, .4, nrm(gota(R)))), lambda: B['agua'][1], lambda: mete(.5, (0, 1, B['agua'][1][:20000]), (.05, .5, madera(300, .05))), lambda: pitido([(1500, 2300, .16), (2300, 2250, .22), (2250, 1500, .2)])),
 'colmillo': (12, 57, MEN, lambda i: mete(.18, (0, 1, bum(88+i*9, .14)), (0, .5, crac(400, 2500, .018))), lambda: mete(.4, (0, 1, madera(190, .09)), (0, .6, bum(70, .3)), (.01, .4, hueso())), lambda: mete(.5, *[(i*.05, .8**i, madera(R.uniform(500, 1100), .035)) for i in range(7)]), lambda: gru(92, .8, 950, 25)),
 'vispera': (6, 60, MEN, lambda i: sopla(.13, 900+i*120, 480, 1.6), lambda: mete(.5, (0, 1, sopla(.35, 2600, 500, 1.2, lambda k: np.minimum(1, k*12)*(1-k)**1.5)), (0, .5, banco(14, 48, .2, .3))), lambda: sopla(.55, 1800, 300, 1.1, lambda k: np.minimum(1, k*8)*(1-k)), lambda: mete(.9, (0, 1, nrm(theremin(67, .35, .9, R))), (.28, 1, nrm(theremin(60, .4, .9, R))), (0, .25, sopla(.85, 700, 1500, 1.5)))),
 'aurea': (46, 67, MAY, lambda i: mete(.16, (0, 1, bum(105, .1)), (0, .4, metal(1700+i*160, .03)[:5000]), (0, .3, crac(1200, 4500, .01))), lambda: mete(.7, (0, 1, metal(620, .16)), (0, .7, crac(1500, 7000, .015))), lambda: mete(.6, *[(i*.06, .8**i, metal(R.uniform(900, 1900), .07)[:12000]) for i in range(6)]), lambda: mete(.95, (0, .8, banco(56, 67, .09, .05)), (.13, .8, banco(56, 67, .09, .05)), (.26, 1, banco(56, 74, .35, .25)))),
 'abaco': (13, 64, MEN, lambda i: mete(.1, (0, 1, madera(1500 if i % 2 else 1150, .014)), (0, .5, metal(2400, .02)[:3000])), lambda: mete(.6, (0, 1, metal(480, .1)), (0, .6, crac(900, 5000, .02)), (.06, .4, sopla(.35, 3000, 5500, .8, lambda k: (1-k)**1.5))), lambda: mete(.7, *[(i*.045, .88**i, metal(R.uniform(1100, 2800), .05)[:9000]) for i in range(12)]), lambda: mete(.9, *[(i*.06, .6, madera(1300 if i % 2 else 1000, .012)) for i in range(6)], (.36, .45, sopla(.3, 2600, 6000, .8, lambda k: (1-k)**1.2)), (.38, .8, banco(14, 88, .2, .4)))),
 'cefira': (46, 69, LID, lambda i: mete(.16, (0, 1, sopla(.13, 1500+i*200, 2800, 1.1)), (0, .25, vidrio(93+i*3, .05)[:5000])), lambda: mete(.55, (0, 1, sopla(.4, 900, 3200, .9, lambda k: np.minimum(1, k*10)*(1-k)**1.4)), (0, .5, banco(46, 69, .2, .3))), lambda: mete(.8, *[(i*.05, .85**i, vidrio(100-i*2, .1)[:12000]) for i in range(9)], (0, .5, sopla(.6, 2200, 700, 1))), lambda: mete(1.0, (0, .6, sopla(.9, 700, 2300, 1.3)), *[(.15+i*.1, .5, vidrio(m, .3)[:20000]) for i, m in enumerate((93, 97, 100, 105))])),
 'musgo': (108, 58, MAY, lambda i: mete(.22, (0, 1, bum(66+i*6, .2)), (0, .6, nrm(piedra(0, 0, 1, R)))), lambda: mete(.6, (0, 1, bum(44, .5)), *[(i*.03, .5*.85**i, nrm(piedra(0, 0, 1, R))) for i in range(8)]), lambda: mete(.8, (0, .8, bum(52, .4)), *[(i*.05+R.uniform(0, .02), .8*.9**i, nrm(piedra(0, 0, 1, R))) for i in range(13)]), lambda: mete(1.0, (0, 1, gru(52, .95, 420, 14)), *[(.1+i*.11, .25, nrm(piedra(0, 0, 1, R))) for i in range(7)])),
 'cienaga': (105, 55, MAY, lambda i: mete(.18, (0, 1, caida(190+i*40, 480+i*50, .09, .05)), (0, .5, sopla(.14, 500, 1200, .8))), lambda: mete(.5, (0, 1, caida(420, 95, .25, .1, (1, .4, .2))), (0, .7, sopla(.35, 400, 1500, .7, lambda k: np.minimum(1, k*12)*(1-k)**1.5)), (.12, .4, nrm(burbuja(R)))), lambda: mete(.6, (0, .8, sopla(.4, 1200, 300, .7)), *[(i*.05, .6, nrm(burbuja(R))) for i in range(10)]), lambda: mete(.72, (0, .9, croa(140)), (.3, 1, croa(165, .34)))),
 'escarcha': (8, 74, MAY, lambda i: mete(.14, (0, 1, crac(2600, 9000, .014)), (.012, .6, crac(1600, 6000, .012)), (0, .3, vidrio(98+i*2, .05)[:4000])), lambda: mete(.6, (0, 1, crac(1800, 9000, .05)), *[(i*.02, .5*.85**i, vidrio(R.integers(92, 106), .1)[:9000]) for i in range(8)]), lambda: mete(.9, (0, .7, crac(1500, 9000, .08)), *[(i*.04, .7*.9**i, vidrio(R.integers(90, 108), .1)[:10000]) for i in range(14)]), lambda: mete(1.0, *[(i*.06, .6, vidrio(m, .3)[:26000]) for i, m in enumerate((86, 90, 93, 98, 102, 98, 105))])),
 'abisal': (11, 64, MEN, lambda i: mete(.16, *[(j*.04, .8, nrm(burbuja(R))) for j in range(2)], (0, .4, sopla(.13, 350, 700, .9))), lambda: mete(.6, (0, 1, caida(260, 70, .35, .14)), *[(i*.04, .5, nrm(burbuja(R))) for i in range(9)]), lambda: mete(.8, (0, .6, sopla(.6, 900, 250, .8)), *[(i*.05+R.uniform(0, .02), .7, nrm(burbuja(R))) for i in range(13)]), lambda: nrm(signal.resample(ballena(np.random.default_rng(4)), int(1.0*SR)))*1),
 'selvana': (24, 57, MEN, lambda i: mete(.13, (0, 1, crac(2200, 7500, .016)), (.03, .7, crac(3000, 9000, .014)), (0, .3, bum(130, .07))), lambda: mete(.5, (0, 1, madera(330, .08)), (0, .8, crac(1800, 8000, .05)), (.05, .5, crac(2500, 9000, .07))), lambda: mete(.6, *[(i*.04, .7*.92**i, crac(R.uniform(1200, 3000), 9000, .03)) for i in range(12)], (0, .7, madera(260, .07))), lambda: mete(.8, (0, .9, nrm(pajaro(np.random.default_rng(12)))), (.4, .8, nrm(pajaro(np.random.default_rng(5)))))),
 'panal': (45, 72, MAY, lambda i: mete(.08, (0, 1, madera(1250+i*130, .012)), (0, .4, zumbido(.07, 240))), lambda: mete(.4, (0, 1, caida(900, 260, .12, .05, (1, .6, .4))), (.02, .7, zumbido(.34, 260))), lambda: mete(.7, (0, .7, zumbido(.6, 300)), *[(i*.045, .6, madera(R.uniform(700, 1500), .02)) for i in range(10)]), lambda: zumbido(.85, 225)),
 'brasa': (12, 52, HIJ, lambda i: mete(.2, (0, 1, bum(80+i*8, .15)), *[(R.uniform(0, .1), .5, nrm(chispa(R))) for _ in range(5)]), lambda: mete(.9, (0, .8, nrm(yunque(0, 0, 1, R))[:36000]), (0, .7, bum(60, .35)), (0, .5, B['fuego'][1][:22000])), lambda: mete(.8, (0, .7, B['fuego'][1]), *[(i*.05, .6, nrm(piedra(0, 0, 1, R))) for i in range(9)]), lambda: mete(.95, (0, 1, gru(70, .85, 760, 21)), (.1, .4, B['fuego'][1]))),
 'duna': (15, 62, HIJ, lambda i: sopla(.13, 2600+i*300, 1500, .7, lambda k: np.minimum(1, k*7)*(1-k)**1.3), lambda: mete(.6, (0, 1, sopla(.5, 3200, 900, .7, lambda k: np.minimum(1, k*14)*(1-k)**1.6)), (0, .8, nrm(parche(98, .2, 1.35, .3, 2200)(0, 0, 1, R))[:20000])), lambda: sopla(.75, 3600, 800, .7, lambda k: np.minimum(1, k*10)*(1-k)**1.2), lambda: mete(.9, (0, .7, sopla(.85, 500, 1700, 1.4)), *[(.1+i*.035, .25+.35*np.sin(np.pi*i/16), crac(4000, 10000, .006)) for i in range(17)])),
 'calaca': (12, 69, MAY, lambda i: hueso(), lambda: mete(.5, (0, 1, madera(820, .05)), (.01, .9, hueso()), (.07, .6, hueso())), lambda: mete(.9, *[(i*.045+R.uniform(0, .015), .9*.92**i, madera(R.uniform(700, 2000), .025)) for i in range(17)]), lambda: mete(.95, *[(i*.05, .5, madera(1000+i*110, .022)) for i in range(7)], (.36, .8, banco(56, [76, 73], .1, .05)), (.5, .9, banco(56, [81, 76], .22, .2)))),
 'prisma': (98, 76, MAY, lambda i: vidrio(88+[0, 4, 7][i], .04)[:6500], lambda: mete(.7, *[(i*.035, .8, vidrio(m, .3)[:24000]) for i, m in enumerate((76, 83, 92))], (0, .4, crac(3000, 10000, .02))), lambda: mete(.9, *[(i*.035, .7*.93**i, vidrio(R.integers(84, 104), .1)[:11000]) for i in range(18)]), lambda: mete(1.0, *[(i*.045, .5, vidrio(m, .3)[:28000]) for i, m in enumerate((76, 80, 83, 87, 92, 95, 99, 104))])),
 'confite': (10, 72, MAY, lambda i: galleta(), lambda: mete(.5, (0, 1, galleta()), (.02, .9, galleta()), (0, .6, caida(620, 170, .2, .08))), lambda: mete(.7, *[(i*.04, .8*.93**i, galleta()) for i in range(13)]), lambda: mete(.7, (0, .9, elastico(900, 1500, .16, 40, .06)), (.2, 1, elastico(1000, 1900, .2, 40, .06)), (.44, .9, caida(300, 1100, .07, .05)))),
 'farandula': (13, 65, MAY, lambda i: mete(.2, (0, .8, cascabel(3, 4600+i*300)), (0, .4, bum(140, .08))), lambda: mete(.6, (0, 1, bocina(260)), (0, .6, banco(0, 49, .1, .45, 90, 128))), lambda: mete(.8, *[(i*.07, .8*.9**i, cascabel(3)) for i in range(8)], (0, .5, caida(1200, 250, .5, .25, (1, .2)))), lambda: mete(.62, (0, 1, bocina(330)), (.22, 1, bocina(415)), (0, .4, cascabel(6)), (.3, .5, cascabel(7)))),
}
ACL = {'marea': (110, [62, 66, 69, 74]), 'colmillo': (53, [57, 64, 69, 76]), 'vispera': (6, [60, 63, 67, 72]), 'aurea': (56, [67, 71, 74, 79]), 'abaco': (13, [64, 68, 71, 76]), 'cefira': (46, [69, 73, 76, 81]), 'musgo': (12, [55, 58, 63, 67]), 'cienaga': (105, [55, 59, 62, 67]), 'escarcha': (8, [74, 78, 81, 86]), 'abisal': (11, [67, 71, 74, 79]), 'selvana': (73, [69, 73, 76, 81]), 'panal': (45, [72, 76, 79, 84]), 'brasa': (57, [52, 56, 59, 64]), 'duna': (24, [62, 66, 69, 74]), 'calaca': (56, [69, 73, 76, 81]), 'prisma': (98, [76, 80, 83, 88]), 'confite': (10, [72, 76, 79, 84]), 'farandula': (82, [65, 69, 72, 77])}
def tribu(k):
    prog, ton, esc, pi, go, ro, vo = X[k]; D = {f'paso{i}': (-24.5, pi(i)) for i in range(3)}; D['golpe'] = -19, go(); D['rompe'] = -20, ro(); D['voz'] = -18.5, sala_(vo(), .6, .18)
    D['pieza'] = -23, (vidrio(ton if ton > 70 else ton+12, .15)[:16000] if prog == 98 else banco(prog, ton if ton > 60 else ton+12, .16, .28)); p, M = ACL[k]; D['listo'] = -21.5 if ACL[k][0] in (56, 57) else -18.5, sala_(mete(1.25, *[(i*.07, .7, (vidrio(m, .4)[:36000] if p == 98 else banco(p, m, .5 if i < 3 else .6, .35))) for i, m in enumerate(M)]), .9, .25); return D
def nivel(a):
    k = kpeso(np.concatenate([a, np.zeros(SR//2)])[None])[0]; w = int(.12*SR); c = np.cumsum(np.concatenate([[0], k*k])); return 10*np.log10(((c[w:]-c[:-w])/w).max()+1e-12)
def tira(D, nom, kb):
    """todos seguidos en un archivo; empieza con un clic de referencia para saber qué retraso mete cada navegador"""
    o = [np.zeros(int(.1*SR))]; o[0][int(.05*SR):int(.05*SR)+30] = .8; t = .1; I = {}
    for k, (db, a) in D.items():
        a = np.asarray(a, float).copy(); a = a*10**((db+6-nivel(a))/20); pk = np.abs(a).max(); a = a if pk < .95 else np.tanh(a/pk*1.4)/np.tanh(1.4)*.95; a[:30] *= np.linspace(0, 1, 30); f = min(600, len(a)//4); a[-f:] *= np.linspace(1, 0, f); I[k] = [round(t, 4), round(len(a)/SR, 3)]; h = np.zeros(int(.07*SR)); o += [a, h]; t = sum(map(len, o))/SR
    m = np.concatenate(o); sfi.write(f'/tmp/{nom}.wav', m, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/{nom}.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', kb, '-map_metadata', '-1', OUT/f'{nom}.mp3'], check=True); print(nom, round(t, 1), 's', (OUT/f'{nom}.mp3').stat().st_size); return I
if __name__ == '__main__':
    J = {'base': tira(B, 'base', '80k'), 'tribu': {k: tira(tribu(k), 't_'+k, '80k') for k in X}, 'esc': {k: X[k][2] for k in X}}
    (AQ.parent/'son-datos.js').write_text('/* Dónde empieza y cuánto dura cada sonido dentro de su archivo. Lo escribe sonido/efectos.py */\nconst SON_D='+json.dumps(J, separators=(',', ':'))+';\n')
