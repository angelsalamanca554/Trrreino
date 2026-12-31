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
