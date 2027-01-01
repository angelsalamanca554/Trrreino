"""Una variación por skin: la melodía de su tribu con otros instrumentos, otro ritmo y a veces otra escala."""
from motor import *
import motor, temas
T = {}
def skin(f): T[f.__name__] = f; return f
class _Oye(Tema):
    """lee la partitura de una tribu sin tocarla"""
    def __init__(s, *a, **k): super().__init__(*a, **k); s.leido = []
    def lee(s, *a, **k): r = Tema.lee(s, *a, **k); s.leido.append([list(q) for q in r]); return r
    def sf(s, *a, **k): pass
    syn = sf
    def fondo(s, *a, **k): pass
def V(id, tribu, tempo=1, modo='', ac=None, swing=None, rev=(2.0, .22, 5500), human=.007, n=2):
    g = temas.T[tribu].__globals__; v = g['Tema']; g['Tema'] = _Oye
    try: b = temas.T[tribu]()
    finally: g['Tema'] = v
    u_, c, k, acs, sw = b.datos; t = Tema(id, u_*tempo, c, k, ac or acs, sw if swing is None else swing, rev, human)
    f = lambda q: (PC[q[0]]+{'#': 1, 'b': -1}.get(q[1:], 0)) % 12; M = {f(a): (f(z)-f(a)+6) % 12-6 for a, z in (p.split('>') for p in modo.split())}
    L = [[[x, d, m+M.get(m % 12, 0), w] for x, d, m, w in N] for N in b.leido]
    if M and not ac: o = Tema.en; t.en = lambda x: (lambda R, P, B: ((R+M.get(R, 0)) % 12, [(p+M.get(p, 0)) % 12 for p in P], (B+M.get(B, 0)) % 12))(*o(t, x))
    if tribu == 'farandula': A, B, C = L[:3]; A, C = t.cruza(A, C, 4); return t, A, B, C
    if tribu == 'confite': return t, L[0]+L[2], L[1]
    if tribu in ('cefira', 'musgo', 'escarcha', 'abisal', 'brasa', 'prisma'): h = t.U/2; A, B = [q for q in L[0] if q[0] < h], [q for q in L[0] if q[0] >= h]
    else: A, B = L[:2]
    return (t, *t.cruza(A, B, n))
largo = lambda N, d=2: [q for q in N if q[1] >= d]
def perc(t, pat, f, db, pan=0, rev=.3, bars=None, vel=78, paso=1, eco=None): t.syn(t.golpes({0: pat}, bars, vel, paso), f, db, pan, rev, eco=eco, nom='perc')
def kit(t, mapa, db, prog=0, pan=0, rev=.25, bars=None, vel=70, eq=None): t.sf(t.golpes(mapa, bars, vel), prog, db, pan, rev, 128, eq=eq)
def cama(t, prog, db, cen=57, vel=56, pan=0, rev=.7, bars=None, eq=None, bank=0): t.sf(t.comp('x'+'-'*(t.n-1), cen, bars, vel, dur=1.04), prog, db, pan, rev, bank=bank, ancho=.7, eq=eq, nom=f'cama {prog}')
def junta(a, b): o = np.zeros(max(len(a), len(b))); o[:len(a)] += a; o[:len(b)] += b; return o
SUAVE = ('bell', 2900, -4, 1)

# ---------- Marea
@skin
def corsarios():
    """Canción de piratas en menor: concertina, coro grave y pisotones en cubierta"""
    t, A, B = V('corsarios', 'marea', 1.04, 'f#>f b>bb c#>c', rev=(1.7, .2, 5000))
    t.sf(A, 21, -18.5, .15, .45, bank=8, leg=.88, nom='concertina'); t.sf(A, 53, -23, -.2, .6, oct=-1, leg=.9, nom='coro'); t.sf(B, 110, -18.5, -.1, .5, leg=.92, eq=SUAVE, nom='violín'); t.sf(largo(B), 53, -21.5, .2, .6, oct=-1, leg=.95, nom='coro'); t.sf(B, 6, -25, .4, .4, nom='clave')
    t.sf(t.comp('X.xx.x', 55, ras=.014), 25, -25, -.45, .35, eq=('hp', 130)); t.sf(t.bajo('R - . 5 - .', 38), 32, -22, 0, .15); perc(t, 'X..x..', parche(64, .24, 1.5, .3, 1200), -21.5, 0, .4); perc(t, '...X..', tek(210, .06), -26, .25, .5); kit(t, {54: '..x..x'}, -34, pan=.5, vel=58)
    t.fondo(mar(t.N, t.r), -33); t.fondo(esparce(t.N, t.r, 6, lambda r: AMB.maderas(r, 0)), -38, .4); return t
@skin
def fiordo():
    """Canto vikingo: cuernos, violas ásperas, coro y tambores de remo"""
    t, A, B = V('fiordo', 'marea', 1.16, 'f#>f c#>c', rev=(3.0, .28, 4200))
    t.sf(A, 60, -18.5, -.1, .6, oct=-1, leg=.95, nom='cuernos'); t.sf(A, 41, -22, .3, .5, leg=.95, eq=SUAVE, nom='viola'); t.sf(B, 53, -18.5, .1, .7, oct=-1, leg=.96, nom='coro'); t.sf(B, 41, -20.5, -.25, .5, leg=.96, eq=SUAVE, nom='viola'); t.sf(largo(B), 52, -26, .3, .9, leg=1)
    t.sf(t.arp('0 . 2 1 . 2', 57, vel=64), 15, -25, .45, .5, nom='salterio'); t.sf(t.lee(' | '.join(['d2:6']*32), vel=70), 42, -25, 0, .4, leg=1.02, nom='bordón'); t.sf(t.lee(' | '.join(['a2:6']*32), vel=62), 41, -28, .2, .4, leg=1.02)
    perc(t, 'X.....', parche(52, .4, 1.4, .15, 800), -21, 0, .6, vel=90); perc(t, '...x.x', parche(88, .2, 1.3, .3, 1500), -25, -.3, .5); perc(t, '...x..', ruidito(300, 1600, .12, .05), -33, .3, .5); t.fondo(viento(t.N, t.r, 200, 900, .5), -36); return t
# ---------- Colmillo
@skin
def chatarra():
    """Desierto oxidado: guitarra sucia, bidones y armónica"""
    t, A, B = V('chatarra', 'colmillo', .98, rev=(1.4, .18, 4800), n=1)
    t.sf(A, 29, -20, -.1, .4, oct=-1, leg=.9, eq=('lp', 3200), nom='guitarra sucia'); t.sf(A, 22, -22.5, .25, .55, leg=.92, eq=SUAVE, nom='armónica'); t.sf(B, 22, -18.5, .1, .55, leg=.94, eq=SUAVE, nom='armónica'); t.sf(largo(B), 29, -25, -.35, .5, oct=-1, leg=.95, eq=('lp', 3000))
    t.sf(t.comp('X..x..X.xx..', 45, vel=74, dur=.7), 28, -24, -.45, .25, nom='guitarra'); t.sf(t.arp('0 . . 2 . . 1 . . 2 . .', 57, vel=60), 25, -27, .45, .4); t.sf(t.bajo('R - - . R . R - - 5 - .', 33), 34, -21.5, 0, .1)
    perc(t, 'X.....x..x..', tubo(118, .22), -23, .1, .4); perc(t, '...x..x..xo.', tubo(305, .09), -27, .5, .4); perc(t, '...X.....X..', tubo(520, .13), -28, -.5, .5); perc(t, 'X..x..X..x..', parche(60, .25, 1.6, .3), -22, 0, .2); perc(t, 'xoxxoxxoxxox', ruidito(3000, 8000, .025), -35, -.3, .2, vel=56); t.fondo(viento(t.N, t.r, 250, 1300, .4), -38); return t
@skin
def dinos():
    """Selva prehistórica: caracolas, flautas de hueso y pasos enormes"""
    t, A, B = V('dinos', 'colmillo', 1.12, rev=(2.4, .26, 3800), n=1)
    t.sf(A, 60, -19, 0, .6, oct=-1, leg=.95, nom='caracola'); t.sf(A, 58, -22, -.3, .5, oct=-2, leg=.9, nom='tuba'); t.sf(B, 77, -18.5, .15, .7, leg=.95, nom='flauta de hueso'); t.sf(largo(B, 3), 79, -24, -.35, .8); t.sf(B, 53, -25, .3, .8, oct=-1)
    t.sf(t.arp('0 . 1 . 2 . 1 . 3 . 2 .', 52, vel=70), 12, -23, .4, .4); t.sf(t.comp('x-----------', 50, vel=54, dur=1.03), 44, -29, 0, .6, ancho=.8, eq=('lp', 2200)); t.sf(t.bajo('R - - - - - R - - . . .', 33), 43, -23, 0, .3)
    perc(t, 'X.....x.....', parche(38, .5, 1.7, .2, 600), -19.5, 0, .5, vel=94); t.sf(t.golpes({38: '...x.x...xxo'}, vel=80), 116, -24, -.35, .5); perc(t, 'x..x..xx.x..', parche(140, .11, 1.3, .6, 2400), -26, .45, .4); perc(t, 'o.xo.xo.xo.x', ruidito(2500, 7000, .04, .012), -34, -.55, .3)
    t.fondo(esparce(t.N, t.r, 4, lambda r: AMB.pajaros(r, 0)), -40, .7); t.fondo(grillos(t.N, t.r), -48); return t
# ---------- Víspera
@skin
def aquelarre():
    """Noche de brujas: fagot de puntillas, theremin y huesos de xilófono"""
    t, A, B = V('aquelarre', 'vispera', .92, swing=.12, rev=(2.2, .24, 5200))
    t.sf(A, 70, -19, -.15, .4, oct=-1, leg=.6, nom='fagot'); t.sf(A, 45, -20, .2, .4, nom='pizzicato'); t.sf(largo(A), 13, -25, .4, .5, nom='xilófono'); t.syn(B, theremin, -19, .1, .7, nom='theremin'); t.sf(B, 8, -24, -.35, .7, nom='celesta')
    t.sf(t.comp('..x.x.', 57, vel=64, dur=.4), 45, -25, .4, .4); t.sf(t.bajo('R . . . 5 .', 38), 45, -22.5, 0, .3); cama(t, 16, -31, 57, eq=('lp', 2200)); t.sf(t.arp('. . . 4 3 2', 62, [3, 7, 11, 15, 19, 23, 27, 31], 58), 13, -28, .5, .5)
    kit(t, {76: 'x...x.', 77: '..x..x'}, -31, pan=-.4, vel=60); perc(t, 'x.....', parche(62, .2, 1.4, .2, 900), -25); kit(t, {42: '..x.xo'}, -33, 40, .3, vel=56); t.fondo(viento(t.N, t.r, 220, 800, .8), -37); t.fondo(esparce(t.N, t.r, 9, lambda r: AMB.buho(r, 1)), -38, .8); return t
@skin
def oni():
    """Demonios japoneses: koto, shakuhachi y tambores taiko"""
    t, A, B = V('oni', 'vispera', 1.02, rev=(2.5, .26, 5000))
    t.sf(A, 107, -18.5, -.15, .45, nom='koto'); t.sf(largo(A, 3), 77, -24, .3, .8, leg=.95, nom='shakuhachi'); t.sf(B, 77, -18.5, .1, .7, leg=.97, nom='shakuhachi'); t.sf(B, 106, -22.5, -.3, .4, oct=-1, nom='shamisen')
    t.sf(t.arp('0 2 1 3 2 1', 57, vel=62), 107, -25, .4, .5); t.sf(t.comp('x.....', 48, vel=66), 106, -27, -.45, .4); t.sf(t.bajo('R - - - - .', 36), 43, -25, 0, .4); cama(t, 49, -31, 55, eq=('lp', 1600))
    t.sf(t.golpes({36: 'X...x.', 43: '..x..x'}, vel=88), 116, -20.5, 0, .5); perc(t, 'X.....', parche(46, .4, 1.5, .15, 700), -22, 0, .5); perc(t, 'x.ox.o', tek(760, .02), -30, .45, .5, vel=62); t.syn(t.lee('c3:6', 9)+t.lee('c3:6', 25), gong, -30, -.3, .9, nom='perc'); t.fondo(viento(t.N, t.r, 180, 700, .4), -39); return t
# ---------- Áurea
@skin
def faraones():
    """Procesión por el Nilo: oboe del desierto, arpa y crótalos"""
    t, A, B = V('faraones', 'aurea', 1.06, 'a>ab e>eb f#>f', rev=(2.6, .27, 4800), n=1)
    t.sf(A, 68, -19, .1, .6, leg=.94, nom='oboe'); t.sf(A, 46, -22, -.3, .5, nom='arpa'); t.sf(B, 48, -18.5, 0, .6, leg=1, nom='cuerdas'); t.sf(B, 111, -24, .3, .6, leg=.94, eq=('lp', 3000), nom='chirimía'); t.sf(largo(B), 53, -26, -.3, .8, oct=-1)
    t.sf(t.arp('0 1 2 1 3 2 1 2', 55, vel=64), 46, -24, .4, .5); t.sf(t.comp('x-------', 50, vel=56, dur=1.03), 53, -28, 0, .8, ancho=.7); t.sf(t.bajo('R - . R 5 - . .', 38), 32, -23, 0, .2)
    perc(t, 'X..x..x.', parche(84, .24, 1.35, .3, 1700), -22, 0, .4); perc(t, '.x..xo.x', tek(410, .05), -27, .25, .4); perc(t, 'x...x...', lambda m, d, v, r: modal([(3100, 1, .3), (4680, .7, .2), (7200, .3, .1)], .9)*v, -34, .5, .6); kit(t, {54: 'o.xoo.xo'}, -35, pan=-.5, vel=54); t.fondo(viento(t.N, t.r, 300, 1500, .3), -40); return t
@skin
def tercios():
    """Siglo de Oro: vihuela, pífano y caja de guerra"""
    t, A, B = V('tercios', 'aurea', .97, 'b>bb e>eb', ac='Gm F Cm Gm Gm F Cm D Eb D Cm Gm Am Cm F D'.replace('Am', 'Cm'), rev=(1.8, .2, 5600), n=1)
    t.sf(A, 72, -20, .1, .55, leg=.85, nom='pífano'); t.sf(A, 24, -18.5, -.2, .35, nom='vihuela'); t.sf(B, 56, -19, 0, .55, leg=.9, eq=SUAVE, nom='trompeta'); t.sf(B, 74, -23, .3, .5, leg=.9); t.sf(B, 24, -23, -.3, .35)
    t.sf(t.comp('X.xxX.xo', 55, ras=.011, dur=.6), 24, -24, .4, .3, nom='rasgueo'); t.sf(t.bajo('R - . 5 R - . .', 38), 32, -23, 0, .2); cama(t, 42, -30, 50, eq=('lp', 1800))
    kit(t, {38: 'X.ooX.x.'}, -26, 48, .1, vel=72, eq=('lp', 5500)); kit(t, {38: '..oooooo'}, -31, 48, .1, bars=[3, 7, 11, 15], vel=58, eq=('lp', 5500)); perc(t, 'X...X...', parche(60, .3, 1.4, .2, 900), -23.5, 0, .4); kit(t, {85: '..x...xx'}, -32, pan=.5, vel=60); return t
# ---------- Ábaco
@skin
def juguetes():
    """Caja de juguetes: caja de música, trompetilla y tambor de hojalata"""
    t, A, B = V('juguetes', 'abaco', .95, rev=(1.0, .14, 7000))
    t.sf(A, 10, -18.5, -.15, .4, nom='caja de música'); t.sf(A, 13, -23, .3, .35); t.sf(B, 59, -19.5, .1, .4, leg=.7, oct=0, nom='trompetilla'); t.sf(B, 8, -22, -.3, .5); t.sf(largo(B, 2), 74, -25, .4, .5, leg=.8)
    t.sf(t.arp('0 . 2 . 1 . 3', 64, vel=58), 8, -26, .45, .4); t.sf(t.comp('..x.x.x', 62, dur=.4), 45, -25.5, -.4, .3); t.sf(t.bajo('R . 5 . R . a', 41), 58, -23, 0, .2, leg=.5)
    kit(t, {38: 'x.o.x.o'}, -29, 48, .2, vel=58, eq=('hp', 300)); perc(t, 'x...x..', parche(120, .08, 1.4, .3), -27); kit(t, {81: '....x..'}, -35, pan=.5, bars=range(1, 32, 4), vel=54); perc(t, 'oooooox', ruidito(4500, 11000, .006), -36, -.5, .1, vel=54); return t
@skin
def retro():
    """Consola de 8 bits: ondas cuadradas y ruido de cartucho"""
    t, A, B = V('retro', 'abaco', .9, rev=(.7, .08, 7000), human=0)
    H = dict(hu=0); t.syn(A, chip(.25), -19, -.1, .2, eq=('lp', 5200), leg=.85, eco=(3, .3, .3), nom='cuadrada', **H); t.syn(B, chip(.5), -18.5, .1, .25, eq=('lp', 4800), leg=.92, eco=(3, .3, .35), nom='cuadrada', **H); t.syn(t.tercera(largo(B, 3), 'e f# g a b c d#'), chip(.125), -25, .35, .2, eq=('lp', 4500), nom='segunda', **H)
    t.syn(t.arp('0 1 2 3 2 1 2 0 1 2 3 2 1 3', 64, vel=56, paso=.5, dur=.7), chip(.125, .12), -26, .4, .15, eq=('lp', 4200), nom='arpegio', **H); t.syn(t.bajo('R R 8 R R 8 5', 41), lambda m, d, v, r: junta(chip(.5)(m, d, v, r)*.4, subg(m, d, v, r)), -21, 0, .02, eq=('lp', 1500), leg=.8, nom='bajo', **H)
    perc(t, 'X...x..', parche(80, .07, 2.6, .2), -23, 0, .05); perc(t, '..x...x', ruidito(900, 7000, .05), -28, 0, .1); perc(t, 'xoxoxox', ruidito(6000, 13000, .012), -34, .2, .05, vel=58); return t
# ---------- Céfira
@skin
def aeronautas():
    """Pioneros del vuelo: clarinete, piano de salón y motor de hélice"""
    t, A, B = V('aeronautas', 'cefira', .8, swing=.1, rev=(1.8, .2, 5400))
    t.sf(A, 71, -18.5, .1, .45, leg=.93, nom='clarinete'); t.sf(A, 40, -24, -.3, .55, leg=.95, eq=SUAVE); t.sf(B, 48, -18.5, 0, .5, leg=1, nom='cuerdas'); t.sf(B, 59, -22.5, .3, .5, leg=.9, nom='trompeta con sordina'); t.sf(t.tercera(largo(B, 3), 'd e f# g a b c#'), 60, -26, -.3, .6, oct=-1)
    t.sf(t.comp('..x...x.', 62, vel=62, dur=.6), 0, -24, -.35, .35, nom='piano'); t.sf(t.arp('0 . 2 . 3 . 2 .', 55, vel=58), 0, -26, -.35, .35); t.sf(t.bajo('R - . . 5 - . .', 38), 32, -22.5, 0, .2); t.sf(t.arp('4 5 6 5 4 5 6 7', 62, [3, 7, 11, 15], 54), 46, -28, .45, .7)
    kit(t, {38: 'x.xox.xo', 42: '..x...x.'}, -30, 40, .2, vel=56); perc(t, 'x...x...', parche(66, .2, 1.3, .15, 800), -27); f = round(11*t.L)/t.L; q = np.arange(t.N)/SR; m = np.maximum(0, np.sin(TAU*f*q))**3; t.fondo(np.stack([circ(ruido(t.N, t.r, 90, 420, 1)*m*(.35+ola(t.N, t.r, .1)), ('lp', 700)) for _ in (0, 1)]), -38, .2); return t
@skin
def cosmonautas():
    """Carrera espacial: theremin, vibráfono con eco y señales de satélite"""
    t, A, B = V('cosmonautas', 'cefira', .98, rev=(3.8, .33, 5200))
    t.syn(A, theremin, -18.5, .1, .7, eco=(3, .35, .3), nom='theremin'); t.sf(largo(A), 11, -24, -.35, .7, eco=(3, .4, .5)); t.sf(B, 11, -18.5, -.1, .55, eco=(3, .4, .45), nom='vibráfono'); t.syn(largo(B, 3), theremin, -23, .3, .8, nom='theremin')
    t.syn(t.comp('x-------', 57, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 900, 1.0), -25, 0, .6, ancho=1, nom='colchón'); t.syn(t.arp('0 1 2 3 2 1 2 1', 52, vel=62, dur=.6), lambda m, d, v, r: pulsa(m, d, v, r, 1100), -24.5, .35, .4, eco=(1.5, .35, .35), hu=.001, nom='pulso'); t.syn(t.bajo('R - - - R - 5 -', 33), subg, -21.5, 0, .05, nom='grave')
    kit(t, {42: '..x...x.'}, -34, 40, .3, vel=54); perc(t, 'x.......', parche(50, .3, 1.6, .1, 600), -26, 0, .3); pi = lambda r: np.concatenate([np.sin(TAU*1480*t_)*np.hanning(len(t_))*.6 if k % 2 == 0 else np.zeros(int(.09*SR)) for k in range(5) for t_ in [np.arange(int(.05*SR))/SR]]); t.fondo(esparce(t.N, t.r, 7, pi), -41, .9); return t
# ---------- Musgo
@skin
def moais():
    """Isla del Pacífico: ukelele, coro y troncos huecos, con olas"""
    t, A, B = V('moais', 'musgo', .82, 'eb>e bb>b ab>a', ac='Cmaj7 F Cmaj7 G Em G7 F C Am G7 Em G', rev=(2.0, .22, 5000))
    t.sf(A, 75, -18.5, .1, .6, leg=.95, nom='flauta'); t.sf(largo(A), 53, -25, -.25, .7, oct=-1); t.sf(B, 53, -18.5, 0, .65, leg=.97, nom='coro'); t.sf(t.tercera(largo(B, 3), 'c d e f g a b'), 53, -23, .3, .7, leg=.97); t.sf(B, 114, -24, -.35, .5, nom='tambor de acero')
    t.sf(t.comp('X.xx.xxo', 62, ras=.013, dur=.7), 24, -23.5, .4, .3, bank=8, nom='ukelele'); t.sf(t.arp('0 . 2 1 . 2 . 1', 52, vel=64), 12, -25, -.4, .35); t.sf(t.bajo('R - . 5 - . R .', 38), 32, -22.5, 0, .15)
    perc(t, 'X..x..x.', parche(76, .22, 1.35, .25, 1300), -23, 0, .35); perc(t, '..x.xo.x', tek(300, .06), -28, .45, .4); perc(t, 'x..x.xo.', tek(225, .07), -29, -.45, .4); t.fondo(mar(t.N, t.r), -34); return t
@skin
def terracota():
    """Ejército bajo tierra: guzheng, erhu, flauta de bambú y gong"""
    t, A, B = V('terracota', 'musgo', .94, rev=(2.8, .28, 4800))
    t.sf(A, 107, -18.5, -.15, .5, nom='guzheng'); t.sf(largo(A, 3), 73, -24, .3, .7, leg=.95); t.sf(B, 40, -18.5, .1, .6, leg=.98, eq=[('hp', 250), ('bell', 1400, 3, 1), SUAVE], nom='erhu'); t.sf(B, 107, -23, -.35, .5); t.sf([q for q in A if q[0] >= t.n*2], 77, -25, .35, .8, oct=0)
    t.sf(t.arp('0 1 2 3 4 3 2 1', 55, vel=58), 15, -26, .4, .5, nom='salterio'); t.sf(t.comp('x-------', 53, vel=52, dur=1.05), 49, -29, 0, .7, ancho=.8, eq=('lp', 1700)); t.sf(t.bajo('R - - - 5 - - .', 38), 43, -24.5, 0, .4)
    perc(t, 'X.....x.', parche(50, .42, 1.4, .15, 800), -22, 0, .5); t.sf(t.golpes({40: '...x..xx'}, [1, 3, 5, 7, 9, 11], 74), 116, -26, -.3, .5); perc(t, '..x...x.', tek(880, .02), -31, .4, .5); t.syn(t.lee('g2:8', 2)+t.lee('g2:8', 8), gong, -28, .3, .9, nom='perc'); return t
# ---------- Ciénaga
@skin
def serpiente():
    """Templo en la selva: ocarinas de barro, troncos y palo de lluvia"""
    t, A, B = V('serpiente', 'cienaga', 1.04, swing=0, rev=(2.1, .24, 4600))
    t.sf(A, 79, -18.5, .1, .6, leg=.88, nom='ocarina'); t.sf(A, 12, -22, -.3, .4, oct=-1, nom='marimba'); t.sf(B, 77, -18.5, .1, .65, leg=.94, nom='flauta de barro'); t.sf(largo(B), 60, -24, -.25, .6, oct=-1, leg=.95, nom='caracola'); t.sf(largo(B, 3), 79, -25, .4, .8)
    t.sf(t.arp('0 . 1 2 . 1 3 .', 50, vel=68), 12, -24, .4, .4); t.sf(t.bajo('R - . R 5 - . .', 36), 32, -24, 0, .2); perc(t, 'X..x.xx.', parche(72, .26, 1.35, .3, 1400), -21, 0, .4, vel=88); perc(t, 'x.xx..x.', tek(260, .08), -26, -.45, .4); perc(t, '..x..x.x', tek(347, .07), -27, .45, .4)
    perc(t, 'oxoxoxox', ruidito(3500, 9000, .035, .012), -35, .3, .3); t.fondo(np.stack([ruido(t.N, t.r, 2500, 7000, 0)*ola(t.N, t.r, .12)**4 for _ in (0, 1)]), -40, .4); t.fondo(esparce(t.N, t.r, 4, lambda r: AMB.pajaros(r, 0)), -41, .7); t.fondo(grillos(t.N, t.r), -48); return t
@skin
def toxico():
    """Serie B: guitarra surf, órgano, theremin y burbujas"""
    t, A, B = V('toxico', 'cienaga', .82, swing=0, rev=(1.8, .22, 5200))
    t.sf(A, 27, -18.5, -.1, .55, trem=(6.2, .5), oct=0, nom='guitarra surf'); t.sf(A, 27, -23, .3, .5, oct=-1); t.syn(B, theremin, -19, .15, .6, nom='theremin'); t.sf(B, 16, -23, -.3, .35, leg=.8, nom='órgano')
    t.sf(t.comp('.x.x.x.x', 60, dur=.45), 16, -26, .4, .25, eq=('lp', 3500)); t.sf(t.bajo('R . R 5 R . R a', 36), 34, -21, 0, .1); kit(t, {36: 'X...x.x.', 38: '..X..xX.', 46: 'x.x.x.x.'}, -24.5, 0, rev=.25, vel=74)
    perc(t, 'x.o.....', lambda m, d, v, r: chispa(r)*v, -36, .5, .3); t.fondo(esparce(t.N, t.r, .6, burbuja), -34, .4); return t
# ---------- Escarcha
@skin
def navidad():
    """Escaparate nevado en mayor: campanas, cascabeles y coro"""
    t, A, B = V('navidad', 'escarcha', .86, 'd>d# g>g# a>a#', ac='B B G#m G#m D#m F# F# F# B B G#m E F# F# G#m F# E E B B G#m G#m Bsus4 F#', rev=(2.6, .28, 7000))
    t.sf(A, 8, -18.5, -.1, .6, nom='celesta'); t.sf(A, 10, -24, .35, .6); t.sf(largo(A, 3), 48, -25, 0, .6, leg=1); t.sf(B, 48, -18.5, 0, .6, leg=1, nom='cuerdas'); t.sf(B, 8, -21.5, -.3, .6); t.sf(B, 60, -24, .3, .6, oct=-1, leg=.96)
    t.sf(t.arp('0 1 2 3 2 1', 59, vel=58), 46, -25, .4, .5); cama(t, 52, -27, 59); t.sf(t.comp('..x.x.', 57, dur=.5, vel=58), 45, -27, -.4, .4); t.sf(t.bajo('R - - - 5 -', 38), 43, -24, 0, .4); t.sf(t.bajo('R - - - - -', 59, [2, 6, 11, 14, 18, 22], 54), 14, -30, .5, .9)
    kit(t, {83: 'x.x.x.'}, -30, pan=.45, vel=62); kit(t, {83: '.o.o.o'}, -35, pan=.45, vel=50); kit(t, {81: '....x.'}, -36, pan=-.5, vel=50, bars=range(1, 24, 2)); t.fondo(viento(t.N, t.r, 300, 1000, .3), -41); return t
@skin
def pinguinos():
    """Desfile imperial con andares torpes: tuba, fagot y clarinete"""
    t, A, B = V('pinguinos', 'escarcha', .84, swing=.1, rev=(1.6, .19, 5800))
    t.sf(A, 70, -18.5, -.15, .4, oct=-1, leg=.75, nom='fagot'); t.sf(A, 13, -23.5, .3, .45); t.sf(B, 71, -18.5, .1, .45, leg=.85, nom='clarinete'); t.sf(B, 59, -23, -.3, .45, leg=.8, nom='trompeta con sordina'); t.sf(largo(A), 72, -26, .4, .6, leg=.8)
    t.sf(t.comp('..x.x.', 59, dur=.4, vel=62), 45, -24.5, .4, .35); t.sf(t.bajo('R . 5 . 5 .', 35), 58, -21, 0, .2, leg=.6, nom='tuba'); t.sf(t.comp('..o.o.', 57, dur=.45), 60, -28, -.35, .4); t.sf(t.arp('. 4 . 3 . 5', 64, range(1, 24, 2), 52), 8, -28, -.45, .6)
    kit(t, {38: 'x.oxo.'}, -29, 48, .1, vel=58, eq=('lp', 6000)); perc(t, 'x.....', parche(62, .2, 1.4, .2), -25); perc(t, '..x.x.', ruidito(1500, 5000, .05, .015), -33, .3, .3); kit(t, {83: '....x.'}, -36, pan=.5, vel=50); t.fondo(viento(t.N, t.r, 260, 1000, .6), -38); return t
# ---------- Abisal
@skin
def buzos():
    """Submarino de latón: armonio, chelo, sonar y casco que cruje"""
    t, A, B = V('buzos', 'abisal', 1.06, rev=(3.0, .3, 3800))
    t.sf(A, 42, -18.5, -.1, .55, oct=-1, leg=1, nom='chelo'); t.sf(A, 20, -24, .3, .5, leg=.97, nom='armonio'); t.sf(B, 20, -20, .1, .5, leg=.97, eq=('lp', 3500), nom='armonio'); t.sf(B, 69, -20, -.25, .6, leg=.97, nom='corno inglés'); t.sf(largo(B, 3), 42, -24, .3, .6, oct=-1, leg=1)
    t.sf(t.arp('0 2 3 2 4 3 2 1', 52, vel=58), 46, -24, .35, .6); cama(t, 49, -28, 52, eq=('lp', 1500)); t.sf(t.bajo('R - - - - - 5 -', 33), 43, -23, 0, .4)
    perc(t, 'x...x...', ruidito(400, 1500, .16, .09), -31, -.2, .5); perc(t, 'X.......', parche(46, .4, 1.4, .1, 500), -24, 0, .4); perc(t, '....x..o', tubo(190, .18), -31, .45, .8); t.syn(t.golpes({88: 'x.......'}, [1, 5, 9, 13], 70), lambda m, d, v, r: modal([(1320, 1, .5)], 1.6)*v, -31, .3, 1, eco=(4, .5, .6), nom='perc'); t.fondo(esparce(t.N, t.r, 1.2, burbuja), -37, .5); return t
@skin
def sushi():
    """Barra de sushi: koto con ritmo de ciudad, piano eléctrico y palillos"""
    t, A, B = V('sushi', 'abisal', .88, rev=(1.5, .18, 6000))
    t.sf(A, 107, -18.5, -.1, .4, nom='koto'); t.sf(largo(A, 3), 77, -25, .35, .7, leg=.94); t.sf(B, 77, -19, .1, .6, leg=.95, nom='shakuhachi'); t.sf(B, 106, -21.5, -.3, .35, nom='shamisen'); t.sf(t.arp('. 5 . 4 . . 3 .', 62, vel=54), 107, -28, .45, .4)
    t.sf(t.comp('x--.x-.x', 60, vel=60, dur=.8), 4, -23.5, .3, .3, trem=(4.2, .3), ancho=.4); t.sf(t.bajo('R - . R . 5 8 .', 38), 33, -21, 0, .05); kit(t, {36: 'X..x..x.', 38: '..X...X.', 42: 'xoxoxoxx'}, -25.5, 0, vel=66); perc(t, '...x.x..', tek(1150, .015), -30, .5, .3); perc(t, '.......x', gota_(), -34, -.5, .6); return t
# ---------- Selvana
@skin
def otono():
    """Paseo de octubre: guitarra, clarinete y acordeón cálido"""
    t, A, B = V('otono', 'selvana', 1.06, rev=(1.9, .21, 5000))
    t.sf(A, 71, -18.5, .1, .5, leg=.95, nom='clarinete'); t.sf(largo(A), 42, -25, -.3, .5, oct=-1, leg=.98); t.sf(B, 21, -19.5, .1, .45, leg=.94, eq=('lp', 4200), nom='acordeón'); t.sf(B, 40, -21, -.25, .5, leg=.97, eq=SUAVE, nom='violín')
    t.sf(t.arp('0 2 3 2 4 2 3 2 0 2 3 2 4 3 2 1', 53, vel=60, paso=.5, dur=1.6), 25, -23, -.4, .35); t.sf(t.comp('x-------', 55, vel=54, dur=1.03), 42, -28, .3, .5, ancho=.5); t.sf(t.bajo('R - - . 5 - . .', 38), 32, -22.5, 0, .2)
    perc(t, '..x...x.', ruidito(1200, 5200, .05, .015), -31, .3, .3); perc(t, 'x..x....', parche(78, .16, 1.3, .2, 1000), -27); kit(t, {54: '......x.'}, -36, pan=.5, vel=50); t.fondo(viento(t.N, t.r, 900, 3800), -38); t.fondo(esparce(t.N, t.r, 6, lambda r: AMB.pajaros(r, 0)), -42, .8); return t
@skin
def setas():
    """Hongos que brillan: caja de música, kalimba y niebla de sintetizador"""
    t, A, B = V('setas', 'selvana', .98, swing=.14, rev=(3.0, .3, 6000))
    t.sf(A, 10, -18.5, -.1, .6, eco=(3, .35, .3), nom='caja de música'); t.sf(A, 45, -23, .3, .45); t.sf(B, 79, -18.5, .1, .65, leg=.9, nom='ocarina'); t.sf(B, 108, -21.5, -.3, .5, eco=(3, .35, .3), nom='kalimba')
    t.sf(t.arp('0 . 2 1 . 3 2 .', 60, vel=60), 108, -24.5, .4, .5); t.syn(t.comp('x-------', 57, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 800, .8), -26, 0, .6, ancho=1, nom='colchón'); t.sf(t.bajo('R . . 5 . . 8 .', 40), 45, -23, 0, .3); t.syn(t.arp('. . 4 . . 5 . 3', 69, [(6, 18)], 52), cristal, -30, .5, .8, eco=(3, .4, .5), nom='destellos')
    perc(t, 'x...x.x.', parche(94, .12, 1.4, .2, 1200), -27, 0, .3); perc(t, '..x....x', lambda m, d, v, r: burbuja(np.random.default_rng(int(r.integers(4))))*v, -30, -.45, .5); kit(t, {76: '...x..x.'}, -34, pan=.4, vel=52); t.fondo(grillos(t.N, t.r), -46); t.fondo(esparce(t.N, t.r, 2, gota), -41, .8); return t
# ---------- Panal
@skin
def escarabajos():
    """Marcha de caparazones: marimba, kalimba y tambores de tronco"""
    t, A, B = V('escarabajos', 'panal', 1.06, 'e>eb b>bb', rev=(1.5, .19, 5200), human=.006, n=3)
    t.sf(A, 12, -18, -.1, .35, nom='marimba'); t.sf(A, 108, -22, .35, .4, nom='kalimba'); t.sf(B, 70, -19, .1, .4, leg=.82, nom='fagot'); t.sf(B, 12, -20.5, -.25, .35); t.sf(largo(B), 75, -24, .4, .6, leg=.9, nom='flauta de caña')
    t.sf(t.arp('0 2 1 2 0 2 1 2', 55, vel=58, dur=.5), 12, -25.5, .45, .35); t.sf(t.comp('..x...x.', 57, dur=.3, vel=58), 45, -27, -.4, .3); t.sf(t.bajo('R . . 5 R . 3 .', 36), 32, -21.5, 0, .12, nom='contrabajo')
    perc(t, 'X..xX.x.', parche(74, .22, 1.5, .28, 1300), -21.5, 0, .35); perc(t, '..x..x.x', tek(300, .05), -27, -.35, .35); kit(t, {75: 'x..x..x.', 77: '..x...x.'}, -30, pan=.4, vel=60); kit(t, {70: 'oxoxoxox'}, -33, pan=-.5, vel=52); perc(t, '.......x', lambda m, d, v, r: gota(r)*v, -33, .3, .5)
    t.fondo(esparce(t.N, t.r, 4, lambda r: AMB.pajaros(r, int(r.integers(4)))), -43, .7); return t
@skin
def versalles():
    """Baile en palacio: clave, violines y oboe barrocos"""
    t, A, B = V('versalles', 'panal', 1.12, rev=(1.9, .23, 6400), human=.005, n=3)
    t.sf(A, 6, -18.5, -.2, .4, nom='clave'); t.sf(A, 40, -21.5, .25, .5, leg=.75, eq=SUAVE, nom='violín'); t.sf(t.tercera(largo(A), 'c d e f g a b'), 40, -26, .4, .5, leg=.8, eq=SUAVE); t.sf(B, 68, -19, .1, .5, leg=.93, nom='oboe'); t.sf(B, 48, -20.5, -.1, .5, leg=.96); t.sf(largo(B), 74, -25, .35, .5, leg=.9)
    t.sf(t.arp('0 2 1 2 0 2 1 2', 60, vel=58), 6, -25, -.4, .35); t.sf(t.comp('x-x-x-x-', 57, dur=.7, vel=56), 48, -27, 0, .5, ancho=.5); t.sf(t.bajo('R - 3 - 5 - a -', 41), 42, -22.5, .1, .35, leg=.85, nom='continuo'); t.sf(t.bajo('R - 3 - 5 - a -', 41, vel=66), 70, -26, .1, .35, leg=.7)
    perc(t, 'x.......', parche(90, .25, 1.1, .1, 900), -30, 0, .4, range(0, 24, 2)); return t
# ---------- Brasa
@skin
def voltio():
    """Tormenta negra: coro grave, cuerdas en trémolo, guitarra sucia, timbales y truenos de verdad"""
    from premium import trueno
    t, A, B = V('voltio', 'brasa', .84, rev=(3.0, .3, 5200), human=.005)
    t.sf(A, 30, -21, -.1, .45, oct=-1, leg=.9, eq=('lp', 3200), nom='guitarra sucia'); t.sf(A, 44, -21, .3, .6, leg=1, nom='cuerdas en trémolo'); t.sf(B, 52, -19, 0, .8, leg=1, nom='coro'); t.sf(B, 58, -23, -.3, .5, oct=-1, leg=.95, nom='tuba'); t.syn(largo(B, 3), theremin, -27, .35, .7, nom='zumbido')
    t.sf(t.arp('0 . 0 1 0 . 2 1 0 . 0 1 0 . 3 2', 50, vel=62, paso=.5, dur=.35), 45, -26, .4, .4); cama(t, 48, -29, 48, eq=('lp', 1800)); t.sf(t.bajo('R R . R R . R 5', 31), 38, -20, 0, .05, leg=.55, eq=('lp', 1600), nom='bajo que gruñe')
    perc(t, 'X..x..X.', parche(58, .34, 1.5, .3, 1200), -22, 0, .5); perc(t, '...x...x', parche(92, .2, 1.4, .3, 1700), -27, .3, .5); kit(t, {36: 'X.....X.', 38: '....X...'}, -24, 24, vel=72); perc(t, '..x...x.', lambda m, d, v, r: ruidito(2500, 11000, .05, .01)(m, d, v, r), -33, .4, .3)
    t.fondo(esparce(t.N, t.r, 5.5, trueno), -29, .6); t.fondo(esparce(t.N, t.r, .6, chispa), -40, .3); t.fondo(viento(t.N, t.r, 120, 600, .2), -38); return t
@skin
def fuegoazul():
    """Volcán de noche: metalófonos de gamelán y gongs hondos"""
    t, A, B = V('fuegoazul', 'brasa', 1.1, rev=(3.4, .32, 5200))
    t.sf(A, 11, -18.5, -.15, .6, eco=(2, .3, .25), nom='metalófono'); t.sf(A, 12, -23, .3, .5, oct=-1); t.sf(B, 77, -19, .1, .75, leg=.96, nom='suling'); t.sf(B, 11, -21, -.3, .6, oct=0); t.sf(largo(B, 3), 53, -25, .3, .9, oct=-1)
    t.sf(t.arp('0 1 2 1 3 1 2 1 0 1 2 1 3 2 1 2', 64, vel=56, paso=.5, dur=.8), 11, -25, .4, .55, eq=('bell', 2400, 4, 1)); t.sf(t.arp('1 0 1 2 1 3 1 2 1 0 1 2 1 3 2 1', 64, vel=50, paso=.5, dur=.8), 8, -28, -.45, .6); t.syn(t.comp('x-------', 52, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 600, .9), -26, 0, .6, ancho=1, nom='colchón')
    t.syn(t.bajo('R - - - - - - -', 40, range(1, 16, 2)), gong, -23, 0, .7, nom='gong'); t.syn(t.bajo('. . . . R . . .', 52, vel=64), gong, -29, .3, .7, nom='gong'); perc(t, 'X..x..xo', parche(82, .22, 1.35, .3, 1500), -24.5, 0, .4); perc(t, '.xo.xox.', tek(380, .05), -29, -.35, .4); t.fondo(fuego_(t.N, t.r), -38, .3); return t
# ---------- Duna
@skin
def milnoches():
    """Cuento de palacio: cuerdas grandes, oboe y salterio"""
    t, A, B = V('milnoches', 'duna', 1.08, rev=(2.8, .29, 5600))
    t.sf(A, 68, -18.5, .1, .6, leg=.95, nom='oboe'); t.sf(A, 15, -23, -.35, .5, nom='salterio'); t.sf(B, 48, -18, 0, .6, leg=1, nom='cuerdas'); t.sf(B, 42, -22.5, -.25, .5, oct=-1, leg=1); t.sf(B, 73, -24, .35, .7, leg=.96)
    t.sf(t.arp('0 1 2 3 4 5 4 3 2 1 2 3 4 3 2 1', 55, vel=54, paso=.5), 46, -25, .4, .6); t.sf(t.comp('x-------', 57, vel=56, dur=1.05), 49, -27, 0, .7, ancho=.8); cama(t, 52, -30, 57); t.sf(t.bajo('R - . 5 R - - .', 38), 43, -23.5, 0, .35)
    perc(t, 'X..x..x.', parche(92, .22, 1.35, .25, 1600), -24.5, 0, .4); perc(t, '.x..xo.x', tek(430, .05), -29, .25, .4, vel=68); kit(t, {54: 'o.x.oxo.'}, -34, pan=.5, vel=52); kit(t, {81: 'x.......'}, -36, pan=-.5, vel=48, bars=range(1, 16, 2)); return t
@skin
def topos():
    """Galería minera: armónica, banjo, picos y pasos en la mina"""
    t, A, B = V('topos', 'duna', .94, 'eb>e f#>f', ac='Dm Dm Gm Dm Dm Gm C7 Dm Gm Gm C7 Dm Gm Dm C7 Gm', swing=.2, rev=(2.0, .23, 4600))
    t.sf(A, 22, -18.5, .1, .55, leg=.93, eq=SUAVE, nom='armónica'); t.sf(A, 25, -22.5, -.3, .4, oct=-1); t.sf(B, 53, -19.5, 0, .7, oct=-1, leg=.94, nom='coro de mineros'); t.sf(B, 22, -21, .3, .6, leg=.94, eq=SUAVE)
    t.sf(t.arp('0 . 2 3 . 2 1 2', 60, vel=60), 105, -24.5, .45, .35, nom='banjo'); t.sf(t.comp('x...x...', 53, ras=.015, vel=62), 25, -26, -.45, .3); t.sf(t.bajo('R - . . 5 - . a', 38), 32, -21.5, 0, .2)
    perc(t, 'X...X...', parche(70, .2, 1.4, .3, 1100), -22, 0, .5); perc(t, '..x...x.', lambda m, d, v, r: yunque(m, d, v, r)[:SR]*np.linspace(1, 0, SR), -29, .35, .7); perc(t, '...o...x', piedra, -31, -.45, .8); t.fondo(esparce(t.N, t.r, 2.2, gota), -39, 1); return t
# ---------- Calaca
@skin
def concierto():
    """Concierto eterno: guitarras eléctricas a dos voces y batería a tope"""
    t, A, B = V('concierto', 'calaca', .9, rev=(1.3, .15, 5200), human=.004, n=4)
    esc = 'a b c d e f g'; Q = ('lp', 3800); t.sf(A, 29, -18.5, -.2, .35, leg=.92, eq=Q, nom='guitarra'); t.sf(t.tercera(A, esc), 29, -21, .25, .35, leg=.92, eq=Q, nom='guitarra 2'); t.sf(B, 30, -19, .1, .4, leg=.95, eq=Q, nom='guitarra solista'); t.sf(B, 29, -23, -.3, .35, oct=-1, leg=.95, eq=Q)
    ac5 = [q for q in t.comp('XxxXxx', 45, dur=.55, vel=76)]; raiz = [q for q in ac5 if q[2] % 12 in (t.en(q[0])[0], (t.en(q[0])[0]+7) % 12)]; t.sf(raiz, 30, -24, -.55, .15, eq=('lp', 3000), nom='base'); t.sf(raiz, 30, -24, .55, .15, eq=('lp', 2700), hu=.012, nom='base 2'); t.sf(t.bajo('R R R R R R', 33), 34, -21, 0, .03, leg=.8)
    kit(t, {36: 'X.xx.o', 38: '...X..', 42: 'x.x.x.'}, -21.5, 16, vel=82); kit(t, {49: 'x.....'}, -31, 16, .3, bars=[4, 12, 20, 28], vel=66); kit(t, {45: '...x..', 43: '....x.', 41: '.....x'}, -26, 16, bars=[7, 15, 23, 30], vel=78); return t
@skin
def mansion():
    """Casa encantada: órgano, theremin y un reloj parado"""
    t, A, B = V('mansion', 'calaca', 1.12, rev=(3.2, .31, 4600), n=4)
    t.sf(A, 19, -20, 0, .6, leg=.95, eq=('lp', 3600), nom='órgano'); t.sf(A, 6, -21, -.3, .5, nom='clave'); t.syn(B, theremin, -19, .15, .7, nom='theremin'); t.sf(B, 45, -21.5, -.25, .45); t.sf(largo(B, 3), 53, -26, .35, .9)
    t.sf(t.arp('0 . 2 . 1 .', 57, vel=58), 8, -26, .45, .6); t.sf(t.comp('..x..x', 57, dur=.4, vel=58), 45, -26, .35, .45); cama(t, 49, -30, 54, eq=('lp', 1500)); t.sf(t.bajo('R - - 5 - -', 36), 43, -23, 0, .4)
    kit(t, {77: 'x.....', 76: '...x..'}, -29, pan=.4, vel=64, rev=.5); perc(t, 'x.....', parche(54, .3, 1.3, .1, 600), -26, 0, .4); t.sf(t.lee('a3:6', 6)+t.lee('a3:6', 22), 14, -31, -.45, 1); t.fondo(viento(t.N, t.r, 200, 850, .8), -36); t.fondo(esparce(t.N, t.r, 9, lambda r: AMB.maderas(r, 0)), -39, .6); return t
# ---------- Prisma
@skin
def planetas():
    """Las esferas girando: theremin, celesta y un colchón que da vueltas"""
    t, A, B = V('planetas', 'prisma', 1.16, rev=(4.4, .36, 6400), human=.006)
    t.syn(A, theremin, -18, .05, .7, nom='theremin'); t.sf(A, 8, -22.5, -.35, .7, eco=(3, .35, .4), nom='celesta'); t.sf(B, 48, -19, 0, .7, leg=1.02, nom='cuerdas'); t.sf(B, 8, -23, .3, .7, oct=1); t.syn(largo(B, 3), cristal, -25, -.4, .8, eco=(3, .4, .4), nom='estrellas')
    t.sf(t.arp('0 1 2 4 3 2 1 2', 60, vel=54), 46, -24.5, .4, .65, nom='arpa'); cama(t, 89, -31, 55, pan=-.2); cama(t, 91, -28, 62, pan=.3); t.sf(t.bajo('R - - - 5 - - -', 36, dur=1.02), 43, -23, 0, .4, nom='contrabajos'); t.syn(t.arp('5 . . 7 . . 6 .', 72, [(6, 18)], 46), cristal, -31, .5, .9, eco=(3, .4, .4))
    perc(t, 'x...o...', parche(52, .5, 1.2, .1, 700), -25, 0, .5); kit(t, {81: 'x.......'}, -36, pan=.5, vel=44); return t
@skin
def vidriera():
    """Catedral de cristal: órgano, coro y campanas entre columnas"""
    t, A, B = V('vidriera', 'prisma', 1.1, rev=(4.6, .4, 5200), human=.008)
    t.sf(A, 52, -18.5, 0, .8, leg=1.02, nom='coro'); t.sf(A, 19, -23, .2, .7, leg=.98, eq=('lp', 4500)); t.sf(B, 19, -19.5, 0, .7, leg=.98, eq=('lp', 4500), nom='órgano'); t.sf(B, 52, -20.5, -.2, .8, leg=1.02); t.sf(largo(B, 3), 14, -28, .4, .9, oct=-1, nom='campanas')
    t.sf(t.arp('0 1 2 3 4 3 2 1', 59, vel=54), 46, -24.5, .35, .7); cama(t, 53, -26, 52); cama(t, 19, -28, 52, eq=('lp', 1600)); t.sf(t.bajo('R - - - - - - -', 35, dur=1.03), 19, -24, 0, .5, eq=('lp', 900), nom='pedal'); t.syn(t.arp('4 . . 5 . . 3 .', 69, [(6, 18)], 50), cristal, -30, -.5, .9, eco=(3, .4, .4), nom='destellos'); return t
# ---------- Confite
@skin
def burger():
    """Hamburguesería de los 50: saxo, piano y bajo que camina"""
    t, A, B = V('burger', 'confite', .82, swing=.3, rev=(1.1, .14, 5600))
    t.sf(A, 66, -18.5, .1, .35, oct=0, leg=.85, eq=SUAVE, nom='saxo'); t.sf(A, 0, -22.5, -.3, .3, oct=1); t.sf(B, 26, -18.5, -.1, .4, leg=.9, nom='guitarra'); t.sf(B, 67, -22, .3, .35, oct=-1, leg=.85); t.sf(t.comp('.x.x.x.x', 62, vel=58, dur=.45), 0, -24, -.35, .25, nom='piano')
    t.sf(t.bajo('R - 3 - 5 - a -', 38), 32, -20.5, 0, .1, nom='bajo'); t.sf(t.comp('...x...x', 60, dur=.4), 61, -29, .4, .35, eq=('lp', 3800)); kit(t, {36: 'X...x...', 38: '..X...X.', 51: 'x.xxx.xx'}, -23.5, 32, vel=70); kit(t, {39: '..x...x.'}, -31, pan=.2, vel=58, bars=[(8, 16)]); return t
@skin
def helados():
    """Carrito de la playa: campanitas, tambor de acero y guitarra suave"""
    t, A, B = V('helados', 'confite', 1.0, swing=0, rev=(1.6, .19, 6600))
    t.sf(A, 10, -18.5, -.1, .5, nom='carrito'); t.sf(A, 114, -22.5, .3, .45, nom='tambor de acero'); t.sf(B, 114, -18.5, .1, .45, nom='tambor de acero'); t.sf(B, 78, -24, -.3, .6, leg=.92); t.sf(largo(B, 3), 11, -25, .4, .6)
    t.sf(t.comp('x.x..x.x', 60, dur=.6, vel=62), 24, -23.5, -.4, .3, nom='guitarra'); t.sf(t.arp('. 3 . 4 . . 5 .', 60, vel=52), 11, -27, .45, .5); t.sf(t.bajo('R - . 5 5 - . R', 38), 32, -21.5, 0, .1)
    kit(t, {37: '..x..x..', 70: 'xoxxxoxx'}, -29, pan=.25, vel=58); perc(t, 'x..xx..x', parche(74, .14, 1.4, .15, 900), -25); kit(t, {81: '....x...'}, -36, pan=-.5, vel=50); t.fondo(mar(t.N, t.r), -38); return t
# ---------- Farándula
@skin
def cinemudo():
    """Cine de 1920: pianola sola, algo de violín y la película crujiendo"""
    t, A, B, C = V('cinemudo', 'farandula', .98, rev=(.9, .13, 4200))
    Q = [('hp', 170), ('lp', 4200)]; t.sf(A+C, 3, -18, -.1, .3, eq=Q, nom='pianola'); t.sf(B, 3, -19.5, -.1, .3, eq=Q); t.sf(B, 40, -20.5, .2, .4, leg=.92, eq=Q, nom='violín'); t.sf(largo(C), 71, -24, .25, .4, leg=.85, eq=Q)
    t.sf(t.bajo('R . 5 .', 41), 3, -21, -.15, .25, eq=Q); t.sf(t.comp('.x.x', 59, dur=.5), 3, -23, 0, .25, eq=Q); kit(t, {76: 'x.x.'}, -33, pan=.35, vel=54, bars=[(18, 50)]); kit(t, {38: '.x.o'}, -33, 40, .2, vel=52)
    f = round(18*t.L)/t.L; q = np.arange(t.N)/SR; t.fondo(np.stack([ruido(t.N, t.r, 1200, 4000, 0)*np.maximum(0, np.sin(TAU*f*q))**8 for _ in (0, 1)]), -44, .1); t.fondo(esparce(t.N, t.r, .25, chispa), -45, .1); return t@skin
@skin
def horrores():
    """Feria abandonada: órgano desafinado, caja de música y risas de tuba"""
    t, A, B, C = V('horrores', 'farandula', 1.14, 'a>ab d>db c#>c', ac='Fm Fm C7 C7 C7 C7 Fm Fm Fm Fm Bbm Bbm Fm C7 Fm C7  Db Db C7 C7 C7 C7 Db Fm Bbm Bbm Fm Bbm G7 G7 C7 C7  Bbm Bbm Fm Fm C7 C7 Fm Fm Bbm Bdim Fm F#sus2 G7 G7 C7 C7', rev=(3.0, .3, 4600), human=.012)
    t.sf(A, 82, -19.5, -.1, .55, leg=.8, trem=(5.5, .25), nom='órgano de feria'); t.sf(A, 10, -23, .4, .7, oct=1, nom='caja de música'); t.syn(B, theremin, -21, .15, .7, nom='theremin'); t.sf(B, 70, -19.5, -.25, .5, leg=.7, nom='fagot'); t.sf(C, 19, -20.5, 0, .7, leg=.95, eq=('lp', 3600), nom='órgano'); t.sf(C, 10, -22, .35, .7, oct=1)
    t.sf(t.bajo('R . 5 .', 34), 58, -20, 0, .3, leg=.6, nom='tuba'); t.sf(t.comp('.x.x', 57, dur=.3, vel=58), 45, -26, -.4, .5); t.sf(t.comp('.x.x', 62, dur=.25, vel=50), 82, -29, .4, .5); cama(t, 44, -29, 58, pan=.2); t.sf(t.arp('0 1 2 3 4 5 6 7', 66, [15, 31, 47], 50, .5), 10, -27, -.45, .8)
    perc(t, 'x...', parche(58, .3, 1.3, .2, 700), -23.5, 0, .5); kit(t, {37: '.x.x'}, -32, pan=-.4, vel=54); kit(t, {81: '...x'}, -37, pan=.5, vel=42); t.fondo(esparce(t.N, t.r, 7, lambda r: AMB.maderas(r, 0)), -40, .6); return t

import ambiente as AMB
fuego_ = AMB.fuego
def gota_(): return lambda m, d, v, r: gota(r)*v
