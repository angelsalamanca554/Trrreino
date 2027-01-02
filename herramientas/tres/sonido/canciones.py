"""Las 18 canciones de conquista. Cada una sale del tema de su tribu y va a compás del bailecito: dos pasos de entrada,
la ciudad cae en el primer golpe fuerte, baila y remata con el gesto final. Uso: python3 canciones.py [tribu…]"""
import sys, pathlib, subprocess, json, math
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parents[2]/'musica'))
from motor import *
import soundfile as sf
AQ = pathlib.Path(__file__).resolve().parent; OUT = AQ.parent/'son'
C = {}; PASO = {}
def cancion(paso, pasos):
    def d(f): C[f.__name__] = f; PASO[f.__name__] = (paso, pasos); return f
    return d
class Son(Tema):
    """n: unidades por compás · div: unidades por paso · acordes de los compases 0 (entrada) a F (final)"""
    def __init__(s, id, n, div, acordes, rev, swing=0, human=.004):
        p, k = PASO[id]; b = (k-2)*div/n; assert b == int(b), id; s.F = int(b)+1; L = [q.split() for q in acordes.split('|')]; assert len(L) == s.F+1, (id, len(L), s.F+1)
        m = max(len(q) for q in L); L = [q*(m//len(q)) for q in L]; u = p/div; col = max(1, math.ceil((2.2+rev[0]+1.2)/(n*u))); L += [L[-1]]*col
        super().__init__(id, u, n, len(L), ' '.join(' '.join(q) for q in L), swing, rev, human); s.m = (1, s.F); s.x0 = n-2*div; s.div = div
    def t(s, tx): return s.lee(tx, 0, 96)
    def en1(s, N): return [q for q in N if q[0] < s.F*s.n]
    def fin(s, N): return [q for q in N if q[0] >= s.F*s.n]
    def golpe(s, plato=-27, timbal=-22, caja=None):
        """el golpe de la conquista y el del remate"""
        x = [1, s.F]; s.sf(s.golpes({49: 'X'}, x, 92), 0, plato, .2, .5, 128, cola=5)
        if timbal: s.sf(s.bajo('R', 41, x, 100), 47, timbal, -.15, .6); s.syn(s.golpes({0: 'X'}, x, 100), parche(58, .32, 1.6, .25), timbal-1, 0, .4, nom='perc')
        if caja: s.sf([[s.x0+i*s.div/4, .25, 38, 46+i*6.5] for i in range(8)], 48, caja, .1, .4, 128, eq=('lp', 7500))
    def acordef(s, prog, db, cen=60, pat='X', dur=1, **k): s.sf(s.comp(pat.ljust(1), cen, [s.F], 92, dur), prog, db, **k)
    def guarda(s):
        m, lim = s.mezcla(-15.5); p, k = PASO[s.id]; i0 = int(s.seg(s.x0)*SR); m = np.roll(m, -i0, 1); N = int((k*p+(3.1 if s.id == 'confite' or getattr(s, 'cola3', 0) else 2.6))*SR); N = min(N, m.shape[1]-i0+int(.0*SR)); m = m[:, :N]; f = int(1.1*SR); m[:, -f:] *= np.cos(np.linspace(0, np.pi/2, f))**1.5; m[:, :60] *= np.linspace(0, 1, 60)
        sf.write(f'/tmp/c_{s.id}.wav', m.T, SR); OUT.mkdir(exist_ok=True); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/c_{s.id}.wav', '-c:a', 'libmp3lame', '-b:a', '96k', '-joint_stereo', '1', '-map_metadata', '-1', OUT/f'c_{s.id}.mp3'], check=True)
        return round(N/SR, 2), round(float(lim), 2), (OUT/f'c_{s.id}.mp3').stat().st_size

T8 = 'X...............'
@cancion(.42, 10)
def marea():
    """Jiga de taberna, con violín, silbato y acordeón"""
    t = Son('marea', 6, 3, 'A7 | D | G | D | A7 | D', (1.4, .17, 6200))
    A = t.t('a4:2 b4 c#5 d5 e5 | f#5:2 d5 a5:2 f#5 | g5:2 e5 b5:2 g5 | a5 b5 a5 f#5:2 d5 | e5:2 g5 c#5 d5 e5 | d5 f#5 a5 d6:3')
    t.sf(A, 110, -18, -.15, .5, leg=.92, eq=[('hp', 180), ('bell', 3000, -3, 1)]); t.sf(A, 78, -23, .3, .6, oct=1 if 0 else 0, leg=.9); t.sf(t.tercera([q for q in A if q[0] >= 6], 'd e f# g a b c#'), 110, -24, -.4, .6, leg=.9)
    t.sf(t.comp('x-.x-.', 60, [*t.compas([t.m])], 74), 21, -24, .2, .4, eq=('hp', 180)); t.sf(t.comp('X.xx.x', 57, [t.m], ras=.012, octava=True), 25, -24, -.45, .3, eq=('hp', 130)); t.sf(t.bajo('R - . 5 - .', 41, [t.m]), 32, -21, 0, .15)
    t.acordef(21, -21, 62, 'X-----', .95, pan=.2, rev=.5); t.acordef(25, -23, 57, 'X-----', ras=.0 if 0 else None) if 0 else None; t.sf(t.comp('X--X--', 57, [t.F], ras=.014, octava=True), 25, -23, -.4, .4); t.sf(t.bajo('R - - R - -', 41, [t.F]), 32, -21, 0, .2)
    t.syn(t.golpes({0: 'X.ox.o'}, [t.m]), parche(82, .2, 1.5, .3), -23, .1, .3, nom='perc'); t.sf(t.golpes({54: 'x..X..', 39: '...x..'}, [t.m], 66), 0, -30, .4, .35, 128); t.golpe(-28, -23); return t
@cancion(.2857, 14)
def colmillo():
    """Canto de caza, con coro, cuernos y tambores"""
    t = Son('colmillo', 8, 2, 'Am | Am | G | C G | Am', (1.7, .2, 4800))
    A = t.t('-:4 e4:2 g4:2 | a4:3 a4 c5:2 a4:2 | d5:3 c5 b4:2 g4:2 | c5:2 e5:2 d5:2 b4:2 | a4:2 e4:2 a4:4'); R = t.t('-:8 | -:4 e5 d5 c5:2 | -:4 d5 b4 g4:2 | -:6 d5 e5 | a5:2 e5:2 a5:4')
    t.sf(A, 53, -17, -.1, .6, oct=-1, leg=.9); t.sf(A, 53, -21, .25, .7, leg=.85); t.sf(A, 60, -21, -.3, .5, oct=-1, leg=.9); t.sf(R, 75, -19.5, .3, .6, leg=.9); t.sf([q for q in A if q[0] >= 8], 52, -22, .1, .7, oct=-1)
    t.sf(t.arp('0 2 1 3 2 0 1 2', 57, [t.m], 74), 12, -23, .4, .3); t.sf(t.golpes({40: 'X..X..x.', 45: '......xx'}, [t.m], 98), 116, -18, -.1, .4); t.syn(t.golpes({0: 'x.xxo.xx'}, [t.m]), parche(168, .1, 1.35, .6, 2600), -23, -.45, .3, nom='perc'); t.syn(t.golpes({0: '..x..x.x'}, [t.m]), parche(235, .07, 1.3, .8, 3400), -25, .5, .3, nom='perc')
    t.sf([[4+i*.5, .5, 40, 60+i*8] for i in range(8)], 116, -20, 0, .4); t.sf(t.golpes({36: 'X.X.X...'}, [t.F], 110), 116, -16, 0, .5); t.sf(t.comp('X.X.X---', 52, [t.F], 96), 53, -19, 0, .7); t.syn(t.bajo('R - - - - - - -', 33), aus, -25, 0, .25, nom='tubo') if 0 else None; t.golpe(-29, -22); return t
@cancion(.5, 8)
def vispera():
    """Vals de medianoche, con clave, violín y órgano"""
    t = Son('vispera', 6, 2, 'G7 | Cm Cm | Fm G7 | Cm', (2.6, .26, 5400))
    A = t.t('-:2 g4 c5 d5 eb5 | g5:3 f5 eb5 d5 | ab5:2 c6 b5 g5 f5 | eb5 g5 c6:4')
    t.sf(A, 6, -18, -.15, .45); t.sf([q for q in A if q[0] >= 2], 40, -18.5, .2, .6, leg=.98, eq=('bell', 3200, -3, 1)); t.sf(A, 10, -25, .4, .8, oct=1); t.sf(t.comp('..x.x.', 58, [t.m]), 6, -24, -.4, .4); t.sf(t.comp('..x.x.', 58, [t.m]), 45, -24, .4, .45)
    t.sf(t.comp('x--x--', 55, [t.m], 64, 1), 19, -25, 0, .7, eq=[('hp', 120), ('lp', 3000)]); t.sf(t.bajo('R - - R - -', 38, [t.m]), 43, -21, 0, .4); t.acordef(19, -20, 57, 'X-----', 1, rev=.8, eq=('hp', 90)); t.acordef(6, -21, 60, 'X-----', 1, pan=-.2); t.sf(t.bajo('R - - - - -', 38, [t.F]), 43, -21, 0, .4)
    t.sf([[6, 6, 48, 80], [18, 6, 48, 92]], 14, -22, -.3, 1); t.golpe(-32, -25); return t
@cancion(.4, 10)
def aurea():
    """Fanfarria imperial, con trompetas, trompas y tambor de legión"""
    t = Son('aurea', 8, 2, 'D | G | C D | G', (2.0, .22, 6000))
    A = t.t('-:4 d5:1.5 d5:.5 d5:2 | g5:3 a5 b5:2 g5:2 | c6:3 b5 a5 b5 a5 f#5 | g5:2 d5 b5 d6:4')
    t.sf(A, 56, -17, -.1, .5, leg=.88, eq=('bell', 2800, -3, 1)); t.sf(t.tercera(A, 'g a b c d e f#'), 56, -20.5, -.35, .5, leg=.88); t.sf(A, 60, -20, .3, .6, oct=-1, leg=.93); t.sf(A, 48, -24, .1, .5)
    t.sf(t.comp('x.ox.ox.', 57, [t.m], 74, .6), 48, -24, -.2, .4); t.sf(t.comp('x---x---', 55, [t.m], 74, .95), 57, -24, .2, .45); t.sf(t.bajo('R - . 5 R - 5 .', 38, [t.m]), 58, -21, 0, .3); t.sf(t.golpes({38: 'x.ooxoxo'}, [t.m], 84), 48, -24, .1, .4, 128, eq=('lp', 7000)); t.syn(t.golpes({0: 'X...x...'}, [t.m]), parche(66, .3, 1.4, .25), -21, 0, .4, nom='perc')
    t.acordef(57, -20, 57, 'X-------', 1, rev=.5); t.acordef(48, -21, 62, 'X-------', 1, rev=.6); t.sf(t.bajo('R - - - - - - -', 38, [t.F]), 58, -21, 0, .3); t.golpe(-24, -20, -23); return t
@cancion(.4, 9)
def abaco():
    """Marcha de engranajes en compás de siete, con xilófono, fagot y campanillas"""
    t = Son('abaco', 14, 2, 'B7 | Em D | E', (1.1, .15, 7000))
    A = t.t('-:10 b4 b4 d#5 f#5 | e5 b4 g4 b4 e5:2 g5 f#5 d5 a4 d5 f#5 a5 b5 | g#5 b5 e6 b5 g#5 b5 e6:2 -:6')
    t.sf(A, 13, -18.5, .2, .4); t.sf(A, 45, -19, -.2, .4); t.sf(A, 71, -21, .35, .4, leg=.7); t.sf(A, 9, -26, -.4, .6, oct=1); t.sf(t.arp('0 2 1 2 3 2 1', 57, [t.m], 66)+t.arp('. . . . . . . 0 2 1 2 3 2 1', 57, [t.m], 66), 12, -23, .45, .3)
    t.sf(t.bajo('R - 5 - R . 5 R - 5 - R . a', 41, [t.m]), 70, -20, -.1, .3, leg=.75); t.sf(t.comp('X.....X.......', 57, [t.F], 90, .9), 45, -21, 0, .3); t.sf(t.bajo('R . . . . . R . . . . . . .', 38, [t.F]), 58, -21, 0, .2)
    t.sf(t.golpes({76: 'x...x..x...x..', 77: '..x..xo..x..xo'}, [t.m], 72), 0, -25, .35, .25, 128); t.syn(t.golpes({0: 'xoxoxoxoxoxoxo'}, [0, t.m], 60), ruidito(5500, 13000, .008), -30, -.5, .15, nom='perc'); t.syn(t.golpes({0: 'x...x..x...x..'}, [t.m]), parche(105, .09, 1.4, .3), -23, 0, .2, nom='perc'); t.sf([[28+6, 1, 84, 90]], 14, -27, .3, .8); t.syn([[28+6, 1, 0, 100]], ruidito(900, 6200, .16, .02), -28, .4, .5, nom='perc'); t.golpe(-31, -25); return t
@cancion(.46, 10)
def cefira():
    """Himno de las alturas, con flauta de pan, arpa y coro"""
    t = Son('cefira', 8, 2, 'A | D E | Bm7 A | D', (3.2, .32, 6200), human=.007)
    A = t.t('-:4 a4 b4 d5 e5 | f#5:3 a5 g#5:2 e5:2 | f#5 a5 b5 c#6 d6:2 c#6:2 | a5 f#5 a5 d6:5')
    t.sf(A, 75, -17.5, -.1, .7, leg=.97); t.sf(A, 73, -21, .25, .7, leg=.97); t.sf(t.arp('0 1 2 3 4 3 2 1', 57, [t.m], 70), 46, -21, .35, .6); t.sf(t.comp('x---x---', 59, [t.m], 70, 1.05), 52, -22, -.2, .8, ancho=.6); t.sf(t.comp('x---x---', 57, [t.m], 60, 1.05), 49, -24, .2, .7, ancho=.8); t.sf(t.bajo('R - - - R - - -', 40, [t.m, t.F], 70), 43, -23, 0, .5)
    t.acordef(52, -20, 62, 'X-------', 1, rev=.9, ancho=.6); t.sf([[24+i*.33, 3, m, 80-i*2] for i, m in enumerate((62, 66, 69, 74, 78, 81, 86, 90))], 46, -20, .2, .8); t.sf([[8, 4, 74, 60], [24, 4, 86, 72]], 14, -28, .4, 1); t.fondo(np.stack([c for c in esparce(t.N, t.r, 4, lambda r: modal([(f, .5, .7) for f in r.choice([1760, 2217, 2960, 3520], 2, False)], 2)*.4)]), -38, .9) if 0 else None; t.golpe(-34, -27); return t
@cancion(.625, 6)
def musgo():
    """Danza de piedra, con ocarina, marimba y pisotones"""
    t = Son('musgo', 16, 4, 'Bb | Eb Eb F Bb | Eb', (2.6, .26, 4600), human=.007)
    A = t.t('-:8 g4:2 bb4:2 c5:2 d5:2 | eb5:3 c5 bb4:2 eb5:2 f5:3 eb5 f5:2 d5:2 | g5:3 f5 g5:2 bb5:10')
    t.sf(A, 79, -17, .1, .6, leg=.96); t.sf(A, 69, -22, -.3, .6, oct=-1, leg=.96); t.sf(t.arp('0 . 2 1 . 3 2 . 0 . 2 1 . 3 2 .', 50, [t.m, t.F], 74), 12, -20, .35, .4); t.sf(t.arp('. . 4 . . 5 . 3 . . 4 . . 5 . 3', 55, [t.m], 62), 108, -22, -.45, .5); t.sf(t.comp('x---x---x---x---', 51, [t.m], 66, 1), 43, -24, -.2, .5)
    t.sf(t.bajo('R - - - R - - - R - - - R - - -', 39, [t.m]), 32, -22, 0, .3); t.syn(t.golpes({0: 'X...X...X...X...'}, [t.m], 96), parche(50, .4, 1.5, .25, 900), -18, 0, .5, nom='perc'); t.syn(t.golpes({0: '..x...xx..x...xx'}, [0, t.m], 84), piedra, -24, -.4, .5, nom='perc'); t.syn(t.golpes({0: 'X..X..X.........'}, [t.F], 100), parche(50, .4, 1.5, .25, 900), -18, 0, .5, nom='perc'); t.syn(t.golpes({0: 'X..X..X.........'}, [t.F], 100), piedra, -23, .3, .6, nom='perc')
    t.acordef(49, -23, 58, 'X---------------', .7, rev=.7, ancho=.6); t.sf(t.bajo('R - - - - - - - - - - -', 39, [t.F]), 43, -22, 0, .4); t.golpe(-35, -24); return t
def croa(f0=150):
    def g(m, d, v, r):
        n = int(.24*SR); t = np.arange(n)/SR; f = f0*(1+.25*t/.24); w = sum(np.sin(TAU*np.cumsum(np.full(n, 1.)*f*k)/SR)*np.exp(-((f0*k-800)/430)**2) for k in range(1, 14)); return w*(.5+.5*signal.square(TAU*42*t))*np.hanning(n)**.6*v
    return g
@cancion(.34, 10)
def cienaga():
    """Charanga de ranas, con clarinete, tuba y banjo"""
    t = Son('cienaga', 8, 2, 'D7 | G7 | C7 D7 | G', (1.1, .15, 5200), swing=.3)
    A = t.t('-:4 d4 f4 f#4 g4 | bb4 b4 d5:2 - f5 d5:2 | c5 eb5 e5 g5 a5 g5 f#5 d5 | g5:2 d5 b4 g4:2 g5:2')
    t.sf(A, 71, -18, .15, .4, leg=.8); t.sf(A, 70, -20, -.2, .35, oct=-1, leg=.75); t.sf(A, 59, -21, .3, .45, leg=.85); t.sf(t.comp('..x...xo', 60, [t.m], ras=.012, dur=.5), 105, -22, .45, .3); t.sf(t.arp('0 . 2 3 . 2 1 .', 60, [t.m], 66), 105, -23, .4, .3); t.sf(t.bajo('R - . . 5 - . a', 36, [t.m]), 58, -18.5, 0, .2, leg=.7); t.sf(t.bajo('R - . . . . R -', 36, [t.F]), 58, -18.5, 0, .2)
    t.sf(t.comp('X.....X.', 60, [t.F], ras=.01), 105, -20, .4, .3); t.sf(t.golpes({38: '..x...x.', 42: 'x..ox..o', 36: 'x...x...'}, [t.m], 80), 40, -23, 0, .3, 128); t.syn(t.golpes({0: '..x...x.'}, [t.m], 90), croa(170), -23, -.5, .3, nom='perc'); t.syn(t.golpes({0: 'x...x...'}, [t.m], 90), croa(115), -24, .5, .3, nom='perc'); t.syn([[24+9.5, 1, 0, 110]], croa(95), -19, 0, .3, hu=0, nom='perc'); t.golpe(-29, -24); return t
@cancion(.46, 8)
def escarcha():
    """Vals sobre hielo, con celesta, copas de cristal y cascabeles"""
    t = Son('escarcha', 6, 2, 'A | D D | G A | D', (3.0, .3, 8000), human=.006)
    A = t.t('-:2 f#5 a5 b5 c#6 | d6:3 c#6 b5 a5 | g5 b5 d6 e6 c#6:2 | d6 f#6 a6:4')
    t.sf(A, 8, -16.5, -.1, .6); t.sf(A, 73, -20, .2, .6, oct=-1 if 0 else 0, leg=.95); t.syn([q for q in A if q[1] >= 1 and q[0] >= 6], cristal, -23, .35, .7); t.sf(t.arp('0 2 1 3 2 4', 59, [t.m], 66), 46, -21, -.35, .5); t.sf(t.comp('..x.x.', 62, [t.m], 66), 45, -23, .4, .4); t.sf(t.comp('x--x--', 62, [t.m], 62, 1.05), 92, -24, .2, .7, ancho=.8); t.sf(t.bajo('R - - R - -', 40, [t.m, t.F], 72), 43, -22, 0, .4)
    t.sf(t.golpes({83: 'x.x.x.'}, [0, t.m], 64), 0, -28, .5, .5, 128); t.acordef(92, -22, 64, 'X-----', 1, rev=.9, ancho=.8); t.acordef(49, -24, 62, 'X-----', 1, rev=.8, ancho=.8); t.sf([[18+i*.25, 2, m, 70] for i, m in enumerate((74, 78, 81, 86, 90, 93, 98, 102))], 10, -23, .3, .9); t.golpe(-31, -27); return t
@cancion(.5, 10)
def abisal():
    """Canción del arrecife, con vibráfono, voces y burbujas"""
    t = Son('abisal', 8, 2, 'D | Em7 | Cmaj7 D | G', (3.0, .28, 4600), human=.007)
    A = t.t('-:4 b4 d5 e5 f#5 | g5:3 e5 b5:3 a5 | a5 g5 e5 c5 d5:2 f#5:2 | g5 b5 d6 b5 g5:4')
    t.sf(A, 11, -16.5, -.15, .5, eco=(1.5, .35, .35)); t.sf([q for q in A if q[0] >= 8], 53, -20.5, .2, .7, leg=1, ancho=.5); t.syn(A, cristal, -27, .4, .6, oct=0) if 0 else None; t.sf(t.comp('x..xx..x', 57, [t.m], 72, .9), 4, -21, .3, .4, trem=(3.1, .4), ancho=.5); t.syn(t.comp('x---x---', 55, [t.m, t.F], 70, 1), lambda m, d, v, r: colchon(m, d, v, r, 800, .25), -24, 0, .5, ancho=1)
    t.syn(t.bajo('R - . R R - 5 -', 33, [t.m]), subg, -18.5, 0, .05); t.sf(t.bajo('R - . R R - 5 -', 40, [t.m], 74), 35, -23, 0, .2); t.syn(t.bajo('R - - - - -', 33, [t.F]), subg, -19, 0, .05); t.syn(t.golpes({0: 'X..x.x..'}, [t.m]), parche(54, .2, 1.8, .1, 700), -21, 0, .15, nom='perc'); t.syn(t.golpes({0: '..x...x.'}, [t.m], 76), ruidito(700, 2600, .05), -27, .1, .6, nom='perc')
    for i, (p, b) in enumerate(((-.5, 3), (.5, 11), (.1, 7))): t.syn(t.golpes({0: 'x.xxo.x.'}, [0, t.m], 90) if i < 2 else [[24+j*.6, .5, 0, 100-j*8] for j in range(8)], lambda m, d, v, r: burbuja(r)*v, -25, p, .3, nom='perc')
    t.golpe(-35, -25); return t
@cancion(.3333, 14)
def selvana():
    """Ronda del bosque, con flauta, guitarra y violín"""
    t = Son('selvana', 8, 2, 'E | Am | D | G D | A', (2.0, .22, 6400))
    A = t.t('-:4 a4 b4 c5 d5 | e5:3 g5 e5 d5 c5:2 | d5 f#5 a5 f#5 d5:2 a4:2 | g5 a5 b5 g5 a5 f#5 d5 f#5 | a5:2 e5 a5 c#6:4')
    t.sf(A, 73, -17, .1, .55, leg=.93); t.sf(A, 74, -23, .35, .5, oct=1, leg=.85) if 0 else t.sf(A, 40, -20, -.3, .55, leg=.95, eq=('bell', 3000, -3, 1)); t.sf(t.arp('0 2 3 2 1 2 3 4 0 2 3 2 1 2 3 2', 54, [t.m], 70, .5, 1.6), 24, -20, -.35, .4); t.sf(t.comp('X..x.xx.', 57, [t.m], ras=.012, vel=70), 24, -23, .4, .35); t.sf(t.bajo('R - - 5 - - 8 -', 40, [t.m]), 32, -20.5, 0, .2)
    t.syn(t.golpes({0: 'X..x..x.'}, [t.m], 84), parche(92, .18, 1.4, .25, 1500), -22, 0, .35, nom='perc'); t.syn(t.golpes({0: '..x.x..x'}, [t.m], 74), tek(360, .045), -27, .35, .4, nom='perc'); t.syn(t.golpes({0: 'oxoxoxox'}, [0, t.m], 60), ruidito(4500, 11000, .022, .008), -31, -.5, .3, nom='perc')
    t.sf(t.comp('X-------', 57, [t.F], 92, 1, ras=.03, octava=True), 24, -20, -.2, .4); t.acordef(49, -24, 60, 'X-------', 1, rev=.6, ancho=.8); t.sf([[32+i*.25, 2, m, 72] for i, m in enumerate((57, 61, 64, 69, 73, 76, 81))], 46, -22, .4, .6); t.sf(t.bajo('R - - - - - - -', 40, [t.F]), 32, -21, 0, .2); t.golpe(-32, -26); return t
@cancion(.268, 14)
def panal():
    """Galope de abejas, con pizzicatos, marimba y un clarinete que zumba"""
    t = Son('panal', 8, 2, 'G | C | F | G | C', (1.3, .17, 6600))
    A = t.t('-:4 g4 a4 b4 d5 | e5 g5 - e5 c5 - g4:2 | f5 a5 - f5 c5 - a4:2 | b4 d5 g5 b5 a5 g5 f5 d5 | c6 g5 e5 g5 c6:2 c5:2'); Z = t.t('-:8 | -:4 e5:.5 f5:.5 e5:.5 eb5:.5 d5:.5 eb5:.5 e5:.5 f5:.5 | -:4 a5:.5 ab5:.5 g5:.5 gb5:.5 f5:.5 gb5:.5 g5:.5 ab5:.5 | -:8 | -:8')
    t.sf(A, 45, -16.5, -.15, .4); t.sf(A, 12, -18, .2, .35); t.sf(Z, 71, -20, .4, .4, leg=1); t.sf([q for q in A if q[0] >= 24], 71, -20.5, .3, .4, leg=.8); t.sf(t.comp('x-------', 60, [t.m], 66, 1), 44, -23, .1, .5, ancho=.7); t.sf(t.arp('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1', 64, [t.m], 58, .5), 45, -24, .45, .4); t.sf(t.bajo('R - 5 - R - 5 a', 41, [t.m]), 32, -19.5, 0, .15)
    t.sf(t.comp('X.....X.', 60, [t.F], 92), 45, -19, 0, .4); t.sf(t.bajo('R - . . . . R -', 41, [t.F]), 32, -20, 0, .2); t.sf(t.golpes({70: 'xoxoxoxo'}, [0, t.m], 62), 0, -28, .55, .2, 128); t.syn(t.golpes({0: 'x..x..x.'}, [t.m]), parche(88, .12, 1.5, .25), -22, 0, .2, nom='perc'); t.sf(t.golpes({76: '..x...xo'}, [t.m], 66), 0, -27, -.5, .3, 128); t.golpe(-30, -25); return t
@cancion(.379, 10)
def brasa():
    """Himno de la fragua, con trombones, coro y yunque"""
    t = Son('brasa', 8, 2, 'E | Am | F E | E', (1.9, .22, 4800))
    A = t.t('-:4 e4 e4 f4 g#4 | a4:3 b4 c5:2 a4:2 | c5:3 a4 b4:2 g#4:2 | e5:2 e5 e5 e5:4')
    t.sf(A, 57, -17, -.15, .5, oct=-1 if 0 else 0, leg=.92); t.sf(A, 57, -19, .15, .5, oct=-1, leg=.92); t.sf(A, 60, -19, .25, .55, leg=.93); t.sf([q for q in A if q[0] >= 8], 53, -20, .1, .8, leg=1, ancho=.6); t.sf(t.arp('0 0 1 0 0 1 0 1 0 0 1 0 2 1 0 1', 52, [t.m], 74, .5, .7), 48, -22, .35, .4); t.sf(t.comp('XxoxXxox', 45, [t.m], 80, .45), 28, -23, -.45, .2); t.sf(t.comp('x---x---', 45, [t.m], 66, 1), 30, -27, .4, .4, eq=('lp', 2600))
    t.sf(t.bajo('R - R . R - 5 .', 31, [t.m]), 58, -20, 0, .2, leg=.8); t.sf(t.golpes({36: 'X..x..x.', 43: '......xx'}, [t.m], 100), 116, -18, -.1, .4); t.syn(t.golpes({0: '..x...x.'}, [0, t.m], 92), yunque, -23, .4, .5, nom='perc'); t.syn([[24, 1, 0, 110], [26, 1, 0, 90], [27, 1, 0, 90], [28, 1, 0, 110]], yunque, -21, .2, .6, nom='perc'); t.sf(t.comp('X.xxX---', 48, [t.F], 96), 57, -20, 0, .5); t.sf(t.comp('X.xxX---', 52, [t.F], 96), 53, -20, 0, .8); t.sf(t.golpes({36: 'X.xxX...'}, [t.F], 110), 116, -18, 0, .5); t.golpe(-25, -21); return t
@cancion(.42, 10)
def duna():
    """Fiesta de la caravana, con laúd, chirimía y darbuka"""
    t = Son('duna', 8, 2, 'D | Gm | Eb D | D', (1.8, .21, 5800))
    A = t.t('-:4 a4 bb4 c5 a4 | d5:2 d5 eb5 d5 c5 bb4 d5 | g4 bb4 eb5 bb4 f#4 a4 c5 eb5 | d5 f#4 a4 c5 d5:4')
    t.sf([w for x, d, m, v in A for w in ([[x+k*.5, .5, m, v*(1 if k == 0 else .7)] for k in range(int(d*2))] if d >= 2 else [[x, d, m, v]])], 24, -17.5, -.2, .35, oct=-1, eq=('bell', 1800, 4, .8)); t.sf([q for q in A if q[0] >= 8], 111, -18.5, .15, .5, leg=.96, eq=[('hp', 200), ('bell', 3000, -5, .7)]); t.sf(A, 15, -22, .35, .5)
    t.sf(t.arp('0 . 1 2 . 1 2 .', 50, [t.m], 68), 24, -23, -.4, .35); t.sf(t.comp('x-------', 50, [t.m, t.F], 60, 1), 49, -25, .1, .6, ancho=.8, eq=('lp', 2000)); t.sf(t.bajo('R - . 5 R - . .', 38, [t.m, t.F]), 32, -20.5, 0, .15); t.syn(t.golpes({0: 'X...x.x.'}, [t.m], 98), parche(98, .2, 1.35, .3, 2200), -18, 0, .3, nom='perc'); t.syn(t.golpes({0: '.xx..x.x.xx.xxxx'}, [t.m], 84, .5), tek(430, .05), -22, .2, .35, nom='perc')
    t.syn([[4+i*.5, .5, 0, 56+i*7] for i in range(8)], tek(430, .05), -24, .2, .35, nom='perc'); t.syn(t.golpes({0: 'X.xxX...'}, [t.F], 100), parche(98, .2, 1.35, .3, 2200), -18, 0, .3, nom='perc'); t.sf(t.golpes({54: 'o.x.o.xo'}, [t.m], 66), 0, -28, .5, .35, 128); t.golpe(-31, -26); return t
@cancion(.31, 14)
def calaca():
    """Mariachi de los que vuelven, con trompetas a dos voces y vihuela"""
    t = Son('calaca', 8, 2, 'E7 | A | D | E7 | A', (1.6, .19, 6400))
    A = t.t('-:4 e5 e5 e5 g#5 | a5:2 e5 c#5 a4:2 c#5 e5 | f#5:2 d5 f#5 a5:2 f#5:2 | e5 d5 b4 d5 g#5 f#5 e5 d5 | c#5 e5 a5:2 -:2 a5:2'); esc = 'a b c# d e f# g#'
    t.sf(A, 56, -16.5, -.2, .42, leg=.85, eq=('bell', 2800, -3, 1)); t.sf(t.tercera(A, esc), 56, -18, .2, .42, leg=.85, eq=('bell', 2800, -3, 1)); t.sf(A, 12, -22, .35, .35); t.sf([q for q in A if 8 <= q[0] < 32], 40, -23, -.4, .5)
    t.sf(t.comp('.xXx.xXx', 60, [t.m], ras=.009, dur=.6, octava=True), 24, -20.5, -.4, .3, bank=8); t.sf(t.comp('X.x.X.x.', 53, [t.m], ras=.012, dur=.7, vel=68), 24, -23, .45, .3); t.sf(t.bajo('R - 5 - R - 5 -', 40, [t.m]), 32, -18.5, 0, .15); t.sf(t.comp('X...XxX.', 60, [t.F], 96, .6, ras=.01, octava=True), 24, -19, -.3, .3, bank=8); t.sf(t.bajo('R - . . 5 . R -', 40, [t.F]), 32, -19, 0, .2)
    t.sf(t.golpes({85: 'x..x.xx.'}, [0, t.m], 74), 0, -25, .5, .35, 128); t.syn(t.golpes({0: 'x...x...'}, [t.m]), parche(100, .14, 1.4, .4), -23, 0, .25, nom='perc'); t.syn(t.golpes({0: 'oxxooxxo'}, [t.m], 62), ruidito(4500, 11000, .022, .006), -30, -.5, .25, nom='perc'); t.golpe(-28, -25); return t
@cancion(.36, 10)
def prisma():
    """Acorde de luz, con campanas de vidrio y ecos electrónicos"""
    t = Son('prisma', 8, 2, 'B | Emaj7 | F#/E B | E', (2.6, .27, 9500), human=.002)
    A = t.t('-:4 b4 d#5 f#5 g#5 | b5:3 d#6:3 e6:2 | c#6:3 a#5:3 f#5:2 | g#5 b5 e6 g#6 b6:4')
    t.syn(A, cristal, -16.5, -.1, .5, eco=(1.5, .35, .3)); t.sf(A, 8, -21, .3, .6, oct=-1); t.syn(t.arp('0 2 3 1 2 4 3 2 5 4 2 3 1 3 2 4', 57, [0, t.m], 74, .5, .6), lambda m, d, v, r: pulsa(m, d, v, r, 2300), -20, .3, .4, eco=(1.5, .4, .35), hu=.001); t.syn(t.comp('x-------', 57, [t.m, t.F], 74, 1), lambda m, d, v, r: colchon(m, d, v, r, 1700, .2), -22, 0, .5, ancho=1)
    t.syn(t.bajo('R - - R - - 5 -', 35, [t.m, t.F]), subg, -19, 0, .05); t.syn(t.golpes({0: 'X...x...'}, [t.m], 92), parche(52, .16, 2.2, .1, 900), -20, 0, .1, nom='perc'); t.syn(t.golpes({0: '..x...x.'}, [t.m], 74), ruidito(6000, 14000, .03), -27, .3, .4, nom='perc'); t.syn([[24+i*.25, 1, m, 84] for i, m in enumerate((76, 80, 83, 88, 92, 95, 100))], cristal, -23, .4, .8); t.golpe(-32, -27); return t
@cancion(.36, 10)
def confite():
    """Cumpleaños de galleta, con caja de música, silbido y tuba"""
    t = Son('confite', 8, 2, 'G7 | C A7 | D7 G7 | C', (1.1, .15, 7400), swing=.28)
    A = t.t('-:4 g5 e5 f5 f#5 | g5 e5 c5 e5 a5:2 c#6 a5 | f#5 a5 c6 a5 b5 g5 d5 b4 | c6:2 g5 g5 a5:2 g5:2')
    A += [[24+10, 1, midi('b5'), 100], [24+12, 2, midi('c6'), 108]]
    t.sf(A, 10, -17, -.15, .45); t.sf(A, 78, -19, .15, .5, leg=.9); t.sf(A, 13, -22, .4, .35); t.sf(t.comp('..x...xo', 62, [t.m], ras=.012, dur=.7), 24, -20.5, -.4, .3, bank=8); t.sf(t.comp('x.x.x.x.', 62, [t.m], ras=.012, dur=.6, vel=64), 24, -23, .4, .3, bank=8); t.sf(t.bajo('R - . . 5 - . a', 37, [t.m]), 58, -18.5, 0, .2, leg=.6)
    t.sf([[24, 2, 36, 96], [34, 1, 43, 90], [36, 1.5, 36, 104]], 58, -18.5, 0, .2); t.sf([[36, 1.5, m, 90] for m in (60, 64, 67, 72)], 24, -20, -.3, .3, bank=8); t.sf(t.golpes({36: 'x...x...', 38: '..x...x.', 42: 'o.xoo.xo'}, [t.m], 76), 40, -22.5, 0, .25, 128); t.sf(t.golpes({39: '..x...x.'}, [t.m], 70), 0, -26, .2, .3, 128); t.syn([[34, 1, 0, 90], [36, 1, 0, 110]], parche(90, .14, 1.6, .5), -20, 0, .2, nom='perc'); t.syn([[q, 1, 0, 100] for q in (11, 19, 37.4)], lambda m, d, v, r: burbuja(np.random.default_rng(5))*v, -23, .4, .4, hu=0, nom='perc'); t.sf([[36, 1, 81, 90]], 0, -28, .4, .6, 128); t.golpe(-29, -25); return t
@cancion(.35, 14)
def farandula():
    """Gran final de circo, con órgano de feria, trompetas y redoble"""
    t = Son('farandula', 8, 2, 'C7 | F | Bb | F C7 | F', (1.5, .18, 6600))
    A = t.t('-:4 c5 c5 d5 e5 | f5 f5 a5 f5 c6:2 a5:2 | bb5 bb5 d6 bb5 g5:2 bb5:2 | a5 c6 a5 f5 g5 bb5 g5 e5 | f5 a5 c6 a5 f5:2 f6:2')
    t.sf(A, 82, -17, -.1, .42, leg=.83); t.sf(A, 56, -18, .15, .42, leg=.83, eq=('bell', 2800, -3, 1)); t.sf(A, 13, -21, .35, .35); t.sf(t.tercera([q for q in A if q[1] >= 2], 'f g a bb c d e'), 56, -21, -.35, .42, leg=.85); t.sf(t.comp('.x.x.x.x', 60, [t.m], 74, .55), 3, -22, .4, .3); t.sf(t.comp('.x.x.x.x', 57, [t.m], 74, .5), 60, -22, -.35, .4); t.sf(t.bajo('R . 5 . R . 5 .', 37, [t.m]), 58, -18, 0, .2, leg=.8)
    t.sf(t.comp('X...X.X.', 57, [t.F], 96, .7), 57, -19, 0, .4); t.sf(t.bajo('R . . . 5 . R .', 37, [t.F]), 58, -18, 0, .2); t.sf(t.golpes({38: '.x.x.x.x'}, [t.m], 78), 48, -24, .1, .3, 128, eq=('lp', 7000)); t.syn(t.golpes({0: 'x.x.x.x.'}, [t.m]), parche(64, .16, 1.5, .25), -21, 0, .2, nom='perc'); t.sf([[38, 1, 49, 100]], 0, -25, -.2, .5, 128); t.syn([[38, 1, 0, 110]], parche(60, .3, 1.5, .25), -20, 0, .3, nom='perc')
    t.sf([[38, .5, 86, 80]], 0, -60, 0, 0, 128) if 0 else None; t.golpe(-26, -24, -21); return t

def una(k): t = C[k](); return (k, *t.guarda(), round(PASO[k][0]*PASO[k][1], 2))
if __name__ == '__main__':
    import multiprocessing as mp
    with mp.Pool(2, maxtasksperchild=3) as p:
        for r in p.imap(una, sys.argv[1:] or list(C)): print(*r, flush=True)
