"""Las variaciones de las skins premium: más grandes, con más orquesta y su propio efecto."""
from variaciones import *
T = {}
def skin(f): T[f.__name__] = f; return f
def trueno(r):
    n = int(r.uniform(2.6, 4)*SR); t = np.arange(n)/SR; z = signal.sosfilt(signal.butter(2, [35, 260], 'bandpass', fs=SR, output='sos'), r.standard_normal(n)); return z*np.minimum(1, t/r.uniform(.04, .3))*np.exp(-t/.8)*(1+.6*np.sin(TAU*t*r.uniform(2, 5)))*r.uniform(.5, 1)*3
def moneda(r):
    o = np.zeros(int(1.2*SR))
    for k in range(r.integers(2, 6)): suma(o, int((k*r.uniform(.05, .12)+.01)*SR), modal([(f*r.uniform(.97, 1.03), a, q) for f, a, q in ((3650, 1, .16), (5480, .7, .1), (7900, .35, .05))], .7)*r.uniform(.3, 1)*.6)
    return o
@skin
def kraken():
    """Tormenta en alta mar: metales graves, coro, timbales y truenos"""
    t, A, B = V('kraken', 'marea', 1.02, 'f#>f b>bb c#>c', rev=(2.8, .28, 4800))
    t.sf(A, 60, -18.5, .1, .55, oct=-1, leg=.94, nom='trompas'); t.sf(A, 57, -20, -.2, .5, oct=-2, leg=.92, nom='trombones'); t.sf(B, 52, -18.5, 0, .75, leg=1, nom='coro'); t.sf(B, 40, -21, .25, .5, leg=.96, eq=SUAVE, nom='violín'); t.sf(largo(B), 56, -23, -.25, .6, oct=-1, leg=.94, eq=SUAVE)
    t.sf(t.arp('0 1 2 0 1 2 1 2 3 1 2 3', 50, vel=62, paso=.5, dur=.8), 48, -23.5, .35, .4, nom='cuerdas'); t.sf(t.comp('x-----', 57, vel=56, dur=1.03), 44, -27, -.3, .6, ancho=.8, nom='trémolo'); t.sf(t.bajo('R - . R 5 .', 33), 58, -23, 0, .25, leg=.85); t.sf(t.bajo('R - - - - -', 36), 43, -25, 0, .3)
    t.sf(t.golpes({36: 'X..x..', 43: '....xx'}, vel=88), 116, -21, -.1, .5); perc(t, 'X..x..', parche(44, .35, 1.6, .2, 700), -21.5, 0, .4); t.sf(t.bajo('R . . . 5 5', 40, [3, 7, 11, 15, 19, 23, 27, 30], 74), 47, -27, .3, .6); t.fondo(mar(t.N, t.r), -31); t.fondo(esparce(t.N, t.r, 9, trueno), -30, .5); return t
@skin
def vacio():
    """Agujero negro: órgano que gira sin fin, voces y un grave que tira hacia dentro"""
    t, A, B = V('vacio', 'vispera', 1.08, rev=(5.0, .42, 5000))
    t.sf(A, 19, -19.5, 0, .6, leg=1, eq=('lp', 4200), nom='órgano'); t.syn(A, cristal, -24, .35, .8, eco=(4, .45, .5), nom='cristal'); t.sf(B, 52, -18.5, 0, .85, leg=1.03, nom='coro'); t.syn(B, theremin, -23, -.2, .9, nom='theremin'); t.sf(B, 48, -23, .2, .7, leg=1.02)
    t.syn(t.arp('0 1 2 3 2 1 0 1 2 3 2 1', 58, vel=60, paso=.5, dur=.7), lambda m, d, v, r: pulsa(m, d, v, r, 1000), -23.5, .3, .5, eco=(3, .45, .5), hu=.001, nom='remolino'); t.syn(t.comp('x-----', 50, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 520, .9), -24, 0, .5, ancho=1, nom='colchón'); t.syn(t.bajo('R - - - - -', 30, dur=1), subg, -20.5, 0, .05, nom='grave')
    perc(t, 'x.....', parche(42, .4, 1.8, .1, 500), -24, 0, .4); perc(t, '....x.', ruidito(500, 3000, .05, .3), -33, .3, .9); t.fondo(np.stack([ruido(t.N, t.r, 60, 300, 1.4)*(.3+ola(t.N, t.r, .09)) for _ in (0, 1)]), -34, .3); return t
@skin
def midas():
    """Castillo que chorrea oro: arpas, celesta, metales oscuros y monedas"""
    t, A, B = V('midas', 'aurea', 1.04, 'b>bb e>eb', ac='Gm F Cm Gm Gm F Cm D Eb D Cm Gm Cm Cm F D', rev=(2.8, .29, 5800), n=1)
    t.sf(A, 60, -19, -.1, .55, oct=0, leg=.93, nom='trompas'); t.sf(A, 8, -21, .3, .6, nom='celesta'); t.sf(A, 57, -23, -.3, .5, oct=-1, leg=.9); t.sf(B, 48, -18.5, 0, .6, leg=1, nom='cuerdas'); t.sf(B, 52, -23, .2, .8, leg=1); t.sf(largo(B), 56, -23, -.3, .55, leg=.93, eq=SUAVE)
    t.sf(t.arp('0 1 2 3 4 5 6 5 4 3 2 3 4 3 2 1', 53, vel=58, paso=.5), 46, -23.5, .4, .6, nom='arpa'); t.sf(t.comp('x.x.x.x.', 55, dur=.5, vel=60), 48, -26, -.25, .4); t.sf(t.bajo('R - . 5 R - 5 .', 38), 58, -24, 0, .3); t.sf(t.bajo('R - - - 5 - - -', 38), 43, -24.5, 0, .35)
    perc(t, 'X...x.x.', parche(56, .32, 1.4, .2, 900), -22, 0, .45); kit(t, {38: 'x.ox..xo'}, -30, 48, .1, vel=58, eq=('lp', 5000)); t.sf(t.bajo('. . . . R . R R', 41, [3, 7, 11, 15], 76), 47, -26, .25, .6); t.fondo(esparce(t.N, t.r, 2.2, moneda), -36, .6); return t
@skin
def titanes():
    """Gigantes de tormenta: tambores inmensos, trompas y relámpagos"""
    t, A, B = V('titanes', 'musgo', .84, rev=(3.4, .32, 4400))
    t.sf(A, 60, -18, 0, .6, leg=.97, oct=0, nom='trompas'); t.sf(A, 57, -20.5, -.25, .55, oct=-1, leg=.95, nom='trombones'); t.sf(B, 52, -18.5, .1, .8, leg=1, nom='coro'); t.sf(B, 60, -20.5, -.1, .6, leg=.97); t.sf(largo(B, 3), 48, -23, .25, .6, leg=1, oct=0)
    t.sf(t.arp('0 1 2 1 0 1 2 1 0 1 2 1 3 2 1 2', 48, vel=62, paso=.5, dur=.75), 48, -24, .35, .4, nom='cuerdas'); cama(t, 49, -27, 53); t.sf(t.bajo('R - - - R - 5 -', 33), 58, -23, 0, .3); t.syn(t.bajo('R - - - R - 5 -', 31), subg, -23, 0, .05)
    perc(t, 'X..x..x.', parche(40, .5, 1.7, .25, 700), -18.5, 0, .55, vel=94); t.sf(t.golpes({36: 'X.....x.', 41: '...x..xx'}, vel=92), 116, -21, .2, .55); perc(t, '..x..x.o', piedra, -29, -.4, .7); t.fondo(esparce(t.N, t.r, 6, trueno), -28, .6); t.fondo(viento(t.N, t.r, 150, 800, .3), -36); return t
@skin
def ventisca():
    """Señores de la ventisca: cuerdas heladas, coro y golpes de alud"""
    t, A, B = V('ventisca', 'escarcha', .82, rev=(3.4, .32, 6600))
    t.sf(A, 52, -18.5, 0, .75, leg=1, nom='coro'); t.sf(A, 8, -21.5, .3, .6, nom='celesta'); t.sf(A, 60, -23.5, -.2, .6, oct=-1, leg=.97); t.sf(B, 48, -18, 0, .6, leg=1, nom='cuerdas'); t.sf(B, 52, -22, .1, .8, leg=1); t.sf(largo(B), 56, -24, -.3, .6, leg=.94, eq=SUAVE)
    t.sf(t.arp('0 1 2 3 2 1 0 1 2 3 2 1', 59, vel=60, paso=.5, dur=.7), 45, -23, .35, .45, nom='pizzicato'); t.sf(t.arp('2 1 0 1 2 1 3 2 1 2 1 0', 57, vel=54, paso=.5, dur=.8), 48, -25, -.35, .45); t.sf(t.bajo('R - - R 5 -', 35), 43, -22.5, 0, .35); t.sf(t.bajo('R - - - - -', 31), 58, -26, 0, .3)
    perc(t, 'X..x.x', parche(48, .36, 1.5, .2, 800), -21, 0, .5); t.sf(t.golpes({40: '...x.x'}, vel=78), 116, -25, .25, .5); kit(t, {83: 'x.x.x.'}, -36, pan=.5, vel=48); t.fondo(viento(t.N, t.r, 280, 1300, .9), -31); return t
@skin
def maldito():
    """Bosque maldito: caja de música rota, violines helados y madera que cruje"""
    t, A, B = V('maldito', 'selvana', 1.12, 'f#>f b>bb', rev=(3.4, .33, 4800), human=.012)
    t.sf(A, 10, -18.5, -.1, .65, nom='caja de música'); t.sf(A, 40, -24.5, .3, .75, leg=.98, eq=('lp', 3800)); t.sf(B, 77, -18.5, .1, .75, leg=.96, nom='flauta honda', oct=-1); t.sf(B, 53, -22, -.25, .85, oct=0, leg=1); t.syn(largo(B, 3), theremin, -25, .35, .9, nom='theremin')
    t.sf(t.arp('0 . 2 . 1 . 3 .', 52, vel=58), 46, -24.5, -.4, .6); t.sf(t.comp('x-------', 54, vel=54, dur=1.04), 44, -27.5, 0, .7, ancho=.9, eq=('lp', 2400)); t.sf(t.bajo('R - - - - 5 - -', 38), 43, -23, 0, .4); t.sf(t.arp('. . . 5 . . . 4', 57, [(6, 18)], 50), 8, -29, .5, .9)
    perc(t, 'x.....x.', parche(50, .35, 1.3, .1, 600), -25, 0, .5); perc(t, '...x...o', tek(240, .06), -32, .4, .8); t.fondo(esparce(t.N, t.r, 6, lambda r: AMB.maderas(r, 0)), -35, .6); t.fondo(esparce(t.N, t.r, 11, lambda r: AMB.buho(r, 0)), -38, .8); t.fondo(viento(t.N, t.r, 180, 900, .7), -37); return t
@skin
def fenixg():
    """Fénix de guerra: cuerdas al galope, trompetas, coro y ascuas"""
    t, A, B = V('fenixg', 'brasa', .72, rev=(2.2, .24, 5000))
    t.sf(A, 56, -18.5, -.1, .5, leg=.9, eq=SUAVE, nom='trompetas'); t.sf(A, 57, -20.5, .25, .5, oct=-1, leg=.92, nom='trombones'); t.sf(B, 52, -18, 0, .75, leg=1, nom='coro'); t.sf(B, 48, -20.5, .1, .5, leg=1); t.sf(B, 60, -22, -.25, .55, oct=-1, leg=.95)
    t.sf(t.arp('0 0 1 0 2 0 1 0 0 0 1 0 2 1 0 1', 52, vel=70, paso=.5, dur=.6), 48, -22.5, .35, .35, nom='galope'); t.sf(t.comp('X..x..x.', 52, dur=.5, vel=66), 61, -27, -.35, .4, eq=('lp', 4000)); t.sf(t.bajo('R R R R R R 5 5', 33), 43, -23, 0, .25, leg=.75); t.syn(t.bajo('R - . R . . R -', 31), subg, -23.5, 0, .05)
    t.sf(t.golpes({36: 'X..x..x.', 43: '..xx.xxx'}, vel=90), 116, -20, -.1, .45); perc(t, 'X..x..x.', parche(46, .32, 1.7, .2, 800), -21, 0, .3); perc(t, '....x...', yunque, -29, .4, .6); t.fondo(esparce(t.N, t.r, .06, chispa), -36, .25); return t
@skin
def alien():
    """Invasión en el desierto: theremin, pulsos y darbuka electrónica"""
    t, A, B = V('alien', 'duna', .92, rev=(2.6, .27, 5400), human=.004)
    t.syn(A, theremin, -18.5, .1, .65, eco=(3, .35, .3), nom='theremin'); t.syn(A, chip(.3, .25), -26, -.35, .4, eq=('lp', 3000), hu=.002); t.syn(B, lambda m, d, v, r: pulsa(m, d+.2, v, r, 2600), -19, 0, .5, eco=(1.5, .35, .35), nom='púas'); t.syn(B, theremin, -21.5, .25, .8, nom='theremin'); t.sf(B, 111, -26, -.3, .6, leg=.95, eq=('lp', 2800))
    t.syn(t.arp('0 1 2 1 0 2 1 2 0 1 2 1 3 2 1 2', 50, vel=62, paso=.5, dur=.6), lambda m, d, v, r: pulsa(m, d, v, r, 900), -24, .4, .35, eco=(1.5, .3, .3), hu=.001, nom='pulsos'); t.syn(t.comp('x-------', 53, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 700, .8), -25.5, 0, .5, ancho=1); t.syn(t.bajo('R - . R . R - .', 34), subg, -20.5, 0, .05)
    perc(t, 'X...x.x.', parche(58, .2, 2.2, .1, 900), -22, 0, .15); perc(t, '.x.x..xo', tek(620, .035), -27, .3, .5, eco=(1.5, .4, .4)); perc(t, '..x...x.', ruidito(2500, 9000, .05), -31, -.3, .5); f = lambda r: (lambda n: np.sin(TAU*np.cumsum(600+350*np.sin(TAU*r.uniform(5, 9)*np.arange(n)/SR))/SR)*np.hanning(n))(int(r.uniform(.5, 1.1)*SR)); t.fondo(esparce(t.N, t.r, 7, f), -39, .9); t.fondo(viento(t.N, t.r, 300, 1500, .4), -40); return t
@skin
def inframundo():
    """Al otro lado: marimba honda, coro de almas y guitarra lenta"""
    t, A, B = V('inframundo', 'calaca', 1.18, rev=(3.6, .34, 5000), n=4)
    esc = 'a b c d e f g'; t.sf(A, 12, -18.5, -.1, .55, oct=-1, nom='marimba'); t.sf(t.tercera(A, esc), 12, -22, .25, .55, oct=-1); t.sf(largo(A), 53, -24, .1, .9, leg=1); t.sf(B, 52, -18.5, 0, .8, leg=1, nom='coro'); t.sf(B, 56, -22.5, .2, .8, leg=.92, eq=('lp', 2600), nom='trompeta lejana'); t.sf(t.tercera(largo(B, 3), esc), 56, -25.5, -.25, .8, leg=.92, eq=('lp', 2600))
    t.sf(t.arp('0 1 2 3 2 1', 54, vel=60), 24, -23, -.4, .4, nom='guitarra'); cama(t, 49, -27, 54); t.sf(t.bajo('R - - 5 - -', 36), 43, -22.5, 0, .35); t.sf(t.arp('. . 4 . . 5', 64, [(8, 34)], 50), 8, -28, .5, .9)
    perc(t, 'X..x..', parche(52, .36, 1.35, .15, 700), -23, 0, .5); perc(t, 'oxxoxx', ruidito(3000, 8000, .03, .012), -36, -.4, .4, vel=52); t.fondo(esparce(t.N, t.r, 5, lambda r: AMB.campanillas(r, 0)), -39, .9); t.fondo(np.stack([circ(c, ('lp', 700)) for c in viento(t.N, t.r, 150, 600)]), -39); return t
@skin
def unicornios():
    """Reino de unicornios: arpas, campanitas, coro y galope suave"""
    t, A, B = V('unicornios', 'prisma', .9, rev=(2.6, .27, 7500))
    t.sf(A, 8, -18.5, -.1, .55, eco=(3, .3, .3), nom='celesta'); t.sf(A, 73, -21.5, .2, .65, leg=.97, nom='flauta'); t.sf(B, 48, -18.5, 0, .55, leg=1, nom='cuerdas'); t.sf(B, 52, -21.5, .1, .8, leg=1); t.sf(B, 8, -23.5, -.3, .6, eco=(3, .3, .3))
    t.sf(t.arp('0 1 2 3 4 5 4 3 2 3 4 5 6 5 4 3', 56, vel=56, paso=.5), 46, -23, .4, .55, nom='arpa'); t.syn(t.comp('x-------', 57, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 1200, .7), -26.5, 0, .5, ancho=1); t.sf(t.bajo('R - . R - . 5 -', 38), 33, -22, 0, .1); t.sf(t.comp('x..x..x.', 62, dur=.6, vel=54), 45, -27, -.4, .4)
    kit(t, {36: 'X..x..x.', 38: '....X...', 42: 'x.xxx.xx'}, -26.5, 40, .3, vel=62); kit(t, {81: 'x...o...'}, -36, pan=.5, vel=48); t.fondo(esparce(t.N, t.r, 2.4, lambda r: modal([(f, .5, .5) for f in r.choice([2489, 2960, 3322, 3951, 4978], 3, False)], 1.8)), -37, .9); return t
@skin
def ajedrez():
    """Partida de reyes: clave, pizzicato y tic tac de reloj"""
    t, A, B, C = V('ajedrez', 'farandula', 1.1, rev=(1.9, .22, 5800), human=.004)
    t.sf(A, 6, -18.5, -.15, .4, nom='clave'); t.sf(A, 45, -21.5, .25, .45, nom='pizzicato'); t.sf(B, 70, -19.5, -.1, .45, oct=-1, leg=.8, nom='fagot'); t.sf(B, 45, -20, .2, .45); t.sf(C, 48, -18.5, 0, .55, leg=.97, nom='cuerdas'); t.sf(C, 60, -21.5, -.25, .55, oct=-1, leg=.93, nom='trompas'); t.sf([[x+2, d, m-12, v*.8] for x, d, m, v in A if d <= 1], 6, -26, .4, .4, nom='respuesta')
    t.sf(t.arp('0 2 1 2', 58, vel=58), 6, -25, .35, .35); t.sf(t.comp('.x.x', 56, dur=.45, vel=60), 48, -26, -.3, .4); t.sf(t.bajo('R . 5 .', 38), 42, -21.5, 0, .3, leg=.7); t.sf(t.bajo('R . . .', 38, vel=66), 45, -25, 0, .3)
    kit(t, {76: 'x.x.', 77: '.x.x'}, -30, pan=.3, vel=56); t.sf(t.golpes({38: 'x.oox.oo'}, [7, 15, 23, 31, 39, 46], 56, .5), 48, -31, .1, .3, 128, eq=('lp', 5500)); perc(t, 'x...', parche(60, .22, 1.4, .2, 900), -25, 0, .35); return t
def aullido(r):
    n = int(r.uniform(1.8, 2.8)*SR); x = np.arange(n)/n; f = r.uniform(300, 380)*(1+.55*np.sin(np.pi*np.minimum(1, x*1.5))**.7-.25*x); ph = TAU*np.cumsum(f*(1+.008*np.sin(TAU*5*np.arange(n)/SR)))/SR; return AMB.lejos((np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*np.sin(np.pi*x)**.6, r, 3.2, 1.1, 1800)
@skin
def lunalobo():
    """Manada bajo la luna: chelos, coro grave, tambores y aullidos lejanos"""
    t, A, B = V('lunalobo', 'colmillo', 1.02, rev=(3.2, .3, 4400), n=1)
    t.sf(A, 42, -18.5, -.1, .5, oct=-1, leg=.95, nom='chelos'); t.sf(A, 53, -20.5, .15, .75, oct=-1, leg=.95, nom='coro'); t.sf(A, 60, -24, -.3, .6, oct=-1, leg=.92); t.sf(B, 40, -18.5, .1, .6, leg=.96, eq=SUAVE, nom='violín'); t.sf(B, 52, -21, 0, .85, leg=1, nom='voces'); t.sf(largo(B, 3), 60, -23, -.3, .6, oct=-1, leg=.95)
    t.sf(t.arp('0 1 2 1 0 1 2 1 3 2 1 2', 50, vel=62, dur=.7), 48, -24, .35, .4, nom='cuerdas'); t.sf(t.comp('x-----------', 52, vel=54, dur=1.03), 49, -28, 0, .7, ancho=.8, eq=('lp', 1700)); t.sf(t.bajo('R - - - . R R - - 5 - .', 33), 43, -22.5, 0, .3)
    t.sf(t.golpes({36: 'X..x..X..x.x', 43: '....xx....xx'}, vel=88), 116, -20.5, -.1, .5); perc(t, 'X.....X.....', parche(46, .36, 1.6, .2, 800), -21.5, 0, .4); perc(t, '..x..x..x.xx', parche(170, .1, 1.3, .5, 2400), -27, .45, .4); t.fondo(esparce(t.N, t.r, 11, aullido), -33, .7); t.fondo(viento(t.N, t.r, 180, 800, .4), -38); return t
@skin
def mechas2():
    """Robots de asalto: guitarras, sintetizadores y pistones a compás"""
    t, A, B = V('mechas2', 'abaco', .86, rev=(1.5, .18, 5600), human=.002)
    Q = ('lp', 3600); t.syn(A, lambda m, d, v, r: pulsa(m, d+.15, v, r, 3200), -19, -.1, .35, eco=(3, .3, .3), nom='sintetizador'); t.sf(A, 29, -22, .25, .3, oct=-1, leg=.85, eq=Q, nom='guitarra'); t.sf(B, 29, -18.5, 0, .4, leg=.95, eq=Q, nom='guitarra solista'); t.sf(B, 61, -21.5, -.25, .45, oct=-1, leg=.88, eq=SUAVE, nom='metales'); t.sf(B, 48, -23.5, .3, .5, leg=.97)
    ac5 = t.comp('Xx.xX.x', 45, dur=.5, vel=76); raiz = [q for q in ac5 if q[2] % 12 in (t.en(q[0])[0], (t.en(q[0])[0]+7) % 12)]; t.sf(raiz, 30, -24.5, -.55, .15, eq=('lp', 2800)); t.sf(raiz, 30, -24.5, .55, .15, eq=('lp', 2600), hu=.01)
    t.syn(t.arp('0 1 2 3 2 1 2 0 1 2 3 2 1 3', 57, vel=54, paso=.5, dur=.6), lambda m, d, v, r: pulsa(m, d, v, r, 1500), -26, .4, .3, hu=.001); t.syn(t.bajo('R R . R R . R', 33), lambda m, d, v, r: junta(pulsa(m, d, v, r, 500), subg(m, d, v, r)), -20.5, 0, .02, leg=.8)
    kit(t, {36: 'X..xX.x', 38: '..X..X.', 42: 'xxxxxxx'}, -22, 16, vel=76); perc(t, '....x..', tubo(150, .12), -28, .35, .4); perc(t, '..o....', ruidito(1200, 6000, .09, .02), -32, -.4, .4); return t
@skin
def ballena():
    """A lomos de la ballena: cuerdas anchas, arpa, coro y su canto entre nubes"""
    t, A, B = V('ballena', 'cefira', 1.04, rev=(4.4, .38, 5200), human=.01)
    t.sf(A, 48, -18.5, 0, .65, leg=1.02, nom='cuerdas'); t.sf(A, 73, -22.5, .2, .8, leg=.98, nom='flauta'); t.sf(B, 52, -18.5, 0, .85, leg=1.02, nom='coro'); t.sf(B, 60, -21.5, -.2, .7, oct=-1, leg=.98, nom='trompas'); t.sf(B, 48, -22, .15, .7, leg=1.02)
    t.sf(t.arp('0 1 2 3 4 5 6 5 4 3 4 3 2 3 2 1', 52, vel=54, paso=.5), 46, -23.5, .4, .65, nom='arpa'); cama(t, 49, -25.5, 55); t.sf(t.bajo('R - - - - - 5 -', 38, dur=1.03), 43, -23.5, 0, .45); t.syn(t.comp('x-------', 57, vel=64, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 800, 1.1), -28, 0, .6, ancho=1)
    perc(t, 'X.......', parche(46, .5, 1.3, .1, 500), -25, 0, .6); perc(t, '....x...', ruidito(300, 1400, .3, .25), -32, -.2, .7); t.fondo(esparce(t.N, t.r, 8, ballena_), -30, 1); t.fondo(viento(t.N, t.r, 240, 1300, .5), -35); return t
ballena_ = motor.ballena
@skin
def voraces():
    """Plantas con hambre: marimba, clarinete goloso, tambores de selva y mordiscos"""
    t, A, B = V('voraces', 'cienaga', .92, swing=.16, rev=(2.0, .23, 5000))
    t.sf(A, 12, -18.5, -.15, .4, oct=0, nom='marimba'); t.sf(A, 71, -20, .2, .45, leg=.7, oct=-1, nom='clarinete'); t.sf(A, 57, -24, -.3, .45, oct=-2, leg=.7); t.sf(B, 48, -19, 0, .5, leg=.97, nom='cuerdas'); t.sf(B, 59, -20.5, .25, .45, leg=.85, nom='trompeta con sordina'); t.sf(largo(B), 53, -24, -.25, .7, oct=-1)
    t.sf(t.arp('0 2 1 3 2 1 3 2', 55, vel=60), 12, -24.5, .4, .4); t.sf(t.comp('..x..x.x', 57, dur=.4, vel=60), 45, -26, -.4, .4); t.sf(t.bajo('R - . R 5 . a .', 34), 58, -22, 0, .2, leg=.7); t.sf(t.bajo('R - . R 5 . a .', 36), 32, -24, 0, .15)
    perc(t, 'X..x..x.', parche(66, .24, 1.5, .3, 1300), -21, 0, .35, vel=86); perc(t, 'x.xo.xxo', tek(270, .07), -26, -.45, .4); perc(t, '..x..x.x', parche(190, .09, 1.3, .6, 2800), -27, .45, .4); perc(t, 'oxoxoxox', ruidito(3500, 9000, .03, .01), -35, .3, .3, vel=54)
    moc = lambda m, d, v, r: junta(tek(180, .04)(m, d, v, r), np.concatenate([np.zeros(int(.07*SR)), tek(300, .03)(m, d, v*.8, r)])); perc(t, '.......x', moc, -27, .3, .5, range(1, 16, 2)); t.fondo(esparce(t.N, t.r, 1.3, burbuja), -37, .4); t.fondo(grillos(t.N, t.r), -48); return t
@skin
def megalodon():
    """Tiburón gigante: dos notas que se acercan, metales hondos y presión de fondo"""
    t, A, B = V('megalodon', 'abisal', .86, rev=(3.0, .29, 4000))
    t.sf(A, 57, -18.5, -.1, .5, oct=-1, leg=.93, nom='trombones'); t.sf(A, 42, -20.5, .2, .5, oct=-1, leg=1, nom='chelos'); t.sf(B, 52, -18.5, 0, .8, leg=1, nom='coro'); t.sf(B, 60, -20, -.2, .6, oct=-1, leg=.96, nom='trompas'); t.sf(largo(B, 3), 48, -23, .25, .6, leg=1)
    G = []                                     # raíz y nota vecina, cada vez más juntas dentro de cada frase de cuatro compases
    for b in range(t.c):
        P = ['0.......', '0...0.1.', '0.1.0.1.', '01010101'][b % 4]
        for i, c in enumerate(P):
            if c != '.': R0 = cerca(t.en(b*t.n+i)[2], 34); G.append([b*t.n+i, .8, R0+(12 if c == '1' and b % 4 == 3 and i % 4 == 3 else 7 if c == '1' else 0), 84+3*(b % 4)])
    t.sf(G, 43, -20, 0, .25, leg=.8, nom='acecho'); t.sf(G, 42, -23, .1, .3, leg=.8); cama(t, 44, -28, 53, eq=('lp', 2400)); t.syn(t.bajo('R - - - - - - -', 28, dur=1), subg, -23, 0, .05); t.sf(t.arp('0 2 3 2 0 2 3 2', 52, range(2, 16, 4), 56), 48, -26, .35, .5)
    perc(t, 'X.....x.', parche(40, .45, 1.6, .15, 600), -21, 0, .45); t.sf(t.golpes({40: '....x.xx'}, [3, 7, 11, 15], 84), 116, -23, -.25, .5); perc(t, '...x....', tubo(105, .3), -31, .4, .9); t.fondo(esparce(t.N, t.r, 1.1, burbuja), -37, .5); t.fondo(np.stack([circ(c, ('lp', 420)) for c in mar(t.N, t.r)]), -34); return t
@skin
def avispas():
    """Golpe de estado en la colmena: violines que pican, metales y un zumbido furioso"""
    t, A, B = V('avispas', 'panal', .94, 'e>eb a>ab b>bb', ac='Cm Cm Fm Fm Gm Gm Cm Cm Ab Ab Fm Fm D7b Dm7b5 Gm Gm Fm Fm Cm Ab Ddim Ddim Gm G7'.replace('D7b', 'Dm7b5'), rev=(1.9, .22, 5600), n=3)
    t.sf(A, 45, -18.5, -.15, .4, nom='pizzicato'); t.sf(A, 40, -20.5, .2, .45, leg=.6, eq=SUAVE, nom='violín'); t.sf(A, 13, -26, .4, .4); t.sf(B, 56, -18.5, .1, .5, leg=.9, eq=SUAVE, nom='trompeta'); t.sf(B, 48, -19.5, 0, .5, leg=1, nom='cuerdas'); t.sf(B, 57, -22.5, -.25, .5, oct=-1, leg=.92)
    t.sf(t.arp('0 1 0 1 2 1 2 1 0 1 0 1 2 1 2 1', 58, vel=60, paso=.5, dur=.6), 48, -24, .35, .4, nom='enjambre'); t.sf(t.comp('x-------', 62, vel=56, dur=1.02), 44, -26.5, -.2, .5, ancho=.7, nom='trémolo'); t.sf(t.bajo('R . R 5 . R 5 a', 38), 58, -23, 0, .2, leg=.7); t.sf(t.bajo('R - R 5 - R 5 a', 38), 43, -23.5, 0, .2)
    kit(t, {38: 'x.xoxoxo'}, -27.5, 48, .1, vel=64, eq=('lp', 5500)); perc(t, 'X..x..x.', parche(58, .2, 1.5, .2, 900), -22.5, 0, .3); perc(t, '..x...x.', tek(700, .025), -30, -.4, .3)
    z = []; e = ola(t.N, t.r, .22); q = np.arange(t.N)/SR
    for c in (0, 1): f = 186+26*np.sin(TAU*q*round(.45*t.L)/t.L)+9*np.sin(TAU*q*round(9*t.L)/t.L); f += round(f.mean()*t.L)/t.L-f.mean(); ph = TAU*np.cumsum(f)/SR; z.append(sum(np.sin(ph*k)/k**.7 for k in range(1, 11))*np.roll(e, int(c*t.N*.31))**2)
    t.fondo(np.stack([circ(c, ('lp', 1900)) for c in z]), -34, .3); return t
@skin
def desayuno():
    """Desayuno que se amotina: xilófono, tuba, banjo, cucharas y una tostadora que salta"""
    t, A, B = V('desayuno', 'confite', .84, swing=.24, rev=(1.1, .14, 6400))
    t.sf(A, 13, -18.5, -.15, .35, nom='xilófono'); t.sf(A, 71, -20.5, .2, .35, leg=.7, nom='clarinete'); t.sf(B, 57, -18.5, .1, .4, leg=.8, oct=-1, nom='trombón'); t.sf(B, 74, -21.5, -.3, .45, leg=.75, nom='flauta dulce'); t.sf(largo(B, 3), 10, -26, .4, .5)
    t.sf(t.comp('.x.x.x.x', 62, ras=.008, dur=.4, vel=62), 105, -24.5, .4, .25, nom='banjo'); t.sf(t.comp('..x...x.', 59, dur=.35), 45, -26, -.4, .3); t.sf(t.bajo('R . 5 . R . 5 a', 36), 58, -21, 0, .2, leg=.6, nom='tuba')
    kit(t, {36: 'X...X...', 38: '..x...xo'}, -25.5, 40, vel=68); cu = lambda m, d, v, r: modal([(2350*r.uniform(.97, 1.03), 1, .05), (3900, .6, .04), (6300, .3, .02)], .3)*v; perc(t, 'x.xoxxxo', cu, -31, .5, .3, vel=62); perc(t, '....x...', tubo(610, .1), -30, -.45, .35)
    sal = lambda m, d, v, r: junta(modal([(1760, 1, .35), (3520, .4, .2)], 1)*v, tek(240, .05)(m, d, v, r)); perc(t, '......x.', sal, -29, .3, .5, [3, 7, 11, 15, 19]); return t


# ---------- la segunda vuelta (2.2): más fieras ----------
# cada fila: tribu, tempo, cambio de modo, instrumentos del tema A y B, el dibujo que corre por debajo, los golpes y el fondo
def patron(t, s, k=1):
    """ajusta un dibujo a lo que dura el compás de cada tribu (k: golpes por tiempo)"""
    n = t.n*k; L = s.split() if ' ' in s else list(s)
    while len(L) < n: L = L+L
    L = L[:n]; return ' '.join(L) if ' ' in s else ''.join(L)
def fiera(id, tribu, tempo, A_, B_, corre, golpe, fondo, modo='', rev=(2.8, .28, 5000), bajo='R - . R . R 5 .', marca='x..x..x.', n=2, sint=None, cen=52, doc=''):
    def f():
        q = V(id, tribu, tempo, modo, rev=rev, n=n); t, A, B = q[0], q[1], q[2]
        for N, L in ((A, A_), (B, B_)):
            for i, x in enumerate(L):
                pr, oc, db, pan = x[:4]; eq = x[4] if len(x) > 4 else None
                if callable(pr): t.syn(N, pr, db, pan, .6, eco=(3, .3, .3))
                else: t.sf(N, pr, db, pan, .6 if i else .5, oct=oc, leg=.95 if i else .92, **({'eq': eq} if eq else {}))
        if len(q) > 3: t.sf(q[3], B_[0][0], -18.5, 0, .6, oct=B_[0][1], leg=.95)
        t.sf(largo(B), 56, -24, -.25, .6, leg=.93, eq=SUAVE)
        pr, dib, db = corre; t.sf(t.arp(patron(t, dib, 2), cen, vel=64, paso=.5, dur=.7), pr, db, .35, .4)
        t.sf(t.comp(patron(t, marca), cen, dur=.5, vel=64), 48, -26.5, -.35, .4); t.sf(t.bajo(patron(t, bajo), 35), 43, -23, 0, .3, leg=.85); t.sf(t.bajo(patron(t, 'R - - - - - - -'), 35), 58, -25.5, 0, .3)
        if sint: t.syn(t.bajo(patron(t, 'R . R . R . 5 .'), 33), sint, -22.5, 0, .05)
        bom, seco, extra = golpe; t.sf(t.golpes({36: patron(t, bom), 43: patron(t, seco)}, vel=90), 116, -20.5, -.1, .5); perc(t, patron(t, bom), parche(46, .36, 1.7, .2, 800), -21, 0, .35)
        if extra: perc(t, patron(t, extra[0]), extra[1], extra[2], .35, .6)
        fondo(t); return t
    f.__doc__ = doc; T[id] = f
VI = lambda lo, hi, db, s=.5: lambda t: t.fondo(viento(t.N, t.r, lo, hi, s), db)
def y_(*F):
    def f(t):
        for g in F: g(t)
    return f
ES = lambda c, g, db, p=.7: lambda t: t.fondo(esparce(t.N, t.r, c, g), db, p)
fiera('acorazados', 'marea', .96, [(57, -1, -18.5, -.1), (60, -1, -20.5, .25)], [(61, -1, -18.5, 0, SUAVE), (52, 0, -21, .1)], (48, '0 0 1 0 2 0 1 0', -23), ('X..x..X.', '..xx..xx', ('..x...x.', tubo(150, .12), -28)), y_(lambda t: t.fondo(mar(t.N, t.r), -33), ES(6, lambda r: modal([(146, 1, 1.1), (219, .6, .9), (292, .4, .6)], 1.6), -36)), modo='f#>f b>bb c#>c', doc='Flota de acero: metales graves, tambores y el casco que resuena')
fiera('dragones', 'colmillo', .94, [(60, 0, -18.5, -.1), (57, -1, -20, .25)], [(52, 0, -18.5, 0), (48, 0, -20.5, .1)], (48, '0 1 2 1 0 1 3 1', -23), ('X..X..x.', '...xx..x', ('x.......', lambda m, d, v, r: gong(50, 1.4, v, r), -31)), y_(VI(140, 700, -36), ES(7, trueno, -34)), n=1, rev=(3.2, .31, 4600), doc='Clan del dragón: trompas, coro y gongs')
fiera('verdugos', 'vispera', 1.1, [(19, 0, -19.5, 0, ('lp', 3600)), (42, -1, -20, -.2)], [(52, 0, -18.5, 0), (57, -1, -21.5, .2)], (48, '0 . 1 . 2 . 1 .', -24), ('X...x...', '......xx', ('....x...', yunque, -30)), VI(120, 600, -36, .8), rev=(4.2, .37, 4400), bajo='R - - . R - 5 -', marca='x...x...', doc='Los verdugos: órgano, coro y un yunque que marca el paso')
fiera('solares', 'aurea', .98, [(56, 0, -18.5, -.1, SUAVE), (60, 0, -21, .25)], [(52, 0, -18.5, 0), (48, 0, -20, .1)], (46, '0 1 2 3 4 3 2 1', -23), ('X..x..x.', '....x.xx', ('x...x...', lambda m, d, v, r: cristal(84, .5, v, r), -33)), ES(2.6, lambda r: modal([(f, .5, .6) for f in r.choice([2489, 2960, 3322, 3951], 2, False)], 1.8), -37), rev=(3, .3, 6400), doc='Colosos del sol: trompetas, coro y arpa')
fiera('tiempo', 'abaco', .9, [(6, 0, -19, -.15), (11, 0, -20.5, .2)], [(48, 0, -18.5, 0), (60, -1, -21, -.2)], (45, '0 2 1 2 0 2 1 3', -22.5), ('X...x...', '..x...x.', ('x.x.x.x.', tek(1500, .02), -29)), y_(ES(8, lambda r: modal([(523, 1, 1.6), (784, .6, 1.2), (1318, .4, .8)], 2.4), -35)), rev=(2.2, .24, 5800), doc='Amos del tiempo: clave, cuerdas, tictac y campanadas')
fiera('filos', 'cefira', .86, [(77, 0, -18.5, -.1), (107, 0, -22, .25)], [(40, 0, -18.5, 0, SUAVE), (52, 0, -21, .1)], (107, '0 1 2 0 1 2 3 2', -23.5), ('X..x.x..', '...x..xx', ('x.xxx.xx', ruidito(3000, 9000, .03), -34)), VI(260, 1500, -32, 1), rev=(3.2, .3, 6200), doc='Filos del viento: flauta, koto y tambores')
fiera('estampida', 'musgo', .8, [(60, 0, -18.5, 0), (57, -1, -20, -.25)], [(61, -1, -18.5, .1, SUAVE), (52, 0, -21, 0)], (48, '0 0 1 0 0 2 0 1', -22.5), ('X.xXX.xX', 'x.xx..xx', ('x..x..x.', piedra, -28)), VI(150, 800, -37, .3), rev=(2.8, .28, 4600), bajo='R R . R R . 5 .', doc='La estampida: tambores al galope y metales')
fiera('jade', 'musgo', .92, [(107, 0, -18.5, -.15), (77, -1, -20.5, .2)], [(48, 0, -18.5, 0), (60, 0, -21, -.2)], (104, '0 . 2 . 1 . 3 .', -24.5), ('X...x.x.', '..xx...x', ('x.......', lambda m, d, v, r: gong(57, 1.6, v, r), -29)), y_(ES(5, lambda r: AMB.campanillas(r, 0), -38), VI(200, 900, -40)), rev=(3.2, .31, 5600), doc='Guardianes de jade: koto, flauta honda y gong')
fiera('peste', 'cienaga', 1.04, [(70, -1, -19, -.15), (42, -1, -20.5, .2)], [(53, 0, -18.5, 0), (40, 0, -22, .2, ('lp', 3600))], (45, '0 . 1 . 2 . 1 2', -23.5), ('X....x..', '...x...x', ('x.......', lambda m, d, v, r: modal([(220, 1, 2), (331, .6, 1.5), (529, .4, 1)], 2.6)*v, -29)), y_(VI(160, 700, -36, .8), ES(6, lambda r: AMB.maderas(r, 0), -37)), rev=(3.8, .35, 4400), marca='x.......', doc='Cuervos de la peste: fagot, campana de entierro y cuerdas frías')
fiera('mamuts', 'escarcha', .9, [(58, -1, -18.5, -.1), (60, -1, -20, .2)], [(52, 0, -18.5, 0), (48, 0, -20.5, 0)], (48, '0 1 0 2 0 1 0 2', -23.5), ('X..X..X.', '.x..x..x', ('x...x...', lambda m, d, v, r: parche(38, .6, 1.8, .2, 500)(m, d, v, r), -22)), VI(260, 1300, -32, .9), rev=(3.4, .32, 5200), doc='Mamuts de hierro: tuba, coro y pasos que hacen temblar el hielo')
fiera('coraza', 'abisal', .9, [(57, -1, -18.5, -.1), (68, 0, -21.5, .25)], [(48, 0, -18.5, 0), (60, -1, -20.5, -.2)], (47, '0 . 0 1 . 0 2 .', -24), ('X..xx..x', '..x..xx.', ('xx.xx.x.', tek(900, .025), -29)), y_(lambda t: t.fondo(mar(t.N, t.r), -33), ES(2, burbuja, -38)), rev=(2.6, .27, 5000), doc='Coraza carmesí: trombones, castañeteo de pinzas y mar')
fiera('espinas', 'selvana', 1.0, [(40, 0, -18.5, -.1, SUAVE), (6, 0, -22, .2)], [(52, 0, -18.5, 0), (42, -1, -20.5, .15)], (46, '0 1 2 3 2 1 2 1', -23), ('X..x....', '.....xx.', ('....x...', lambda m, d, v, r: modal([(1400, 1, .04), (2600, .6, .03)], .2)*v, -31)), VI(180, 900, -37), modo='f#>f b>bb', rev=(3.4, .32, 5600), doc='Reina de las espinas: violín, clave y coro')
fiera('hormigas', 'panal', .84, [(68, 0, -19, -.15), (12, 0, -20, .2)], [(61, -1, -18.5, 0, SUAVE), (48, 0, -21, .1)], (12, '0 1 0 2 0 1 0 3', -23), ('X.x.X.x.', 'x.xxx.xx', ('xxxxxxxx', tek(700, .02), -32)), ES(3, lambda r: AMB.bichos(r, 0), -40), rev=(1.8, .2, 5400), bajo='R . R . 5 . R .', marca='.x.x.x.x', doc='El hormiguero: marcha rápida de marimba y oboe')
fiera('obsidiana', 'brasa', .76, [(57, -1, -18.5, -.1), (29, -1, -22.5, .25, ('lp', 3200))], [(52, 0, -18.5, 0), (60, -1, -20, .2)], (48, '0 0 1 0 0 1 0 2', -22.5), ('X.xX..xX', '..x.xx.x', ('....x...', yunque, -29)), y_(ES(.06, chispa, -36, .25), VI(90, 500, -37)), rev=(2.2, .24, 4600), sint=subg, bajo='R R R . R R 5 .', doc='Bestias de obsidiana: trombones, guitarra grave y fuego')
fiera('arena', 'duna', .96, [(111, 0, -20.5, -.1, ('lp', 3600)), (42, -1, -20, .2)], [(52, 0, -18.5, 0), (48, 0, -20, .1)], (104, '0 1 0 2 0 1 3 1', -24.5), ('X..x..xx', '..x.xx..', ('.x.xx.x.', parche(170, .1, 1.3, .5, 2400), -27)), VI(300, 2200, -33, .6), rev=(3, .3, 5000), doc='Reyes de arena: duduk, coro y tormenta de arena')
fiera('apocalipsis', 'calaca', 1.06, [(19, -1, -20, 0, ('lp', 3200)), (57, -1, -19.5, -.2)], [(52, 0, -18.5, 0), (42, -1, -20.5, .2)], (48, '0 1 2 0 1 2 0 1', -23), ('X..x..', '..xx.x', ('x.....', lambda m, d, v, r: modal([(174, 1, 2.2), (262, .6, 1.7), (415, .4, 1.1)], 2.8)*v, -28)), VI(130, 700, -35, .8), modo='', rev=(4, .36, 4400), doc='Jinetes del apocalipsis: órgano, metales, coro y campana')
fiera('dragoncristal', 'prisma', .88, [(8, 0, -19, -.15), (60, 0, -20, .2)], [(52, 0, -18.5, 0), (48, 0, -20, 0)], (46, '0 1 2 3 4 5 4 2', -23), ('X..x..x.', '...xx..x', ('x...x...', lambda m, d, v, r: cristal(88, .6, v, r), -32)), ES(2.2, lambda r: modal([(f, .5, .5) for f in r.choice([2489, 3322, 3951, 4978], 3, False)], 1.8), -37, .9), rev=(3.2, .31, 7000), doc='Dragones de cristal: celesta, trompas y coro')
fiera('salchichas', 'confite', .94, [(58, -1, -18.5, -.1), (21, 0, -21.5, .25)], [(56, 0, -18.5, 0, SUAVE), (57, -1, -20.5, -.2)], (21, '0 . 1 . 2 . 1 .', -25), ('X..xX..x', '..x...xx', ('.x.x.x.x', tubo(420, .06), -29)), ES(.05, chispa, -35, .25), rev=(1.6, .19, 5400), bajo='R . 5 . R . 5 .', marca='.x.x.x.x', doc='La fiesta de las salchichas: banda de metales, acordeón y brasas')
fiera('peluches', 'farandula', 1.1, [(10, 0, -18.5, -.1), (42, -1, -21, .2)], [(53, 0, -19, 0), (40, 0, -21, .2, ('lp', 3600))], (45, '0 . 2 . 1 . 2 .', -23.5), ('X...x...', '......x.', ('..x...x.', lambda m, d, v, r: modal([(1500, 1, .03), (2400, .6, .02)], .15)*v, -32)), y_(ES(7, lambda r: AMB.maderas(r, 0), -37), VI(170, 800, -39, .7)), modo='', rev=(3.4, .33, 4800), marca='x...x...', doc='Peluches descosidos: caja de música, chelo y costuras que crujen')
