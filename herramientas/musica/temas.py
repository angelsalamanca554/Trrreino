"""Los 18 temas. Cada función escribe la partitura y reparte los instrumentos. El último compás siempre deja la frase
abierta hacia el primero, y ningún golpe fuerte marca el comienzo: así no se nota dónde empieza la vuelta."""
from motor import *
T = {}
def tema(f): T[f.__name__] = f; return f
def u(neg): return 30/neg      # corchea con la negra a «neg»

@tema
def marea():
    """Taberna de puerto: violín, acordeón y guitarra en compás de seis por ocho, con el mar detrás"""
    t = Tema('marea', .202, 6, 32, 'D D C G D Bm G A  D D C G Bm G A A  Bm Bm G D Em G A A  Bm A G D C G A A7', rev=(1.5, .17, 6000))
    A = t.lee('''d5:2 a4 d5 e5 f#5 | a5:2 f#5 e5:2 d5 | e5:2 c5 g4:2 c5 | d5:3 b4:2 c5 | d5:2 a4 d5 e5 f#5 | b5:2 a5 f#5:2 d5 | g5 f#5 e5 d5:2 b4 | a4:3 -:2 a4
      | d5:2 a4 d5 e5 f#5 | a5:2 b5 a5 f#5 d5 | e5:2 g5 e5:2 c5 | d5:2 b4 g4:2 b4 | d5:2 f#5 b5:2 a5 | g5:2 e5 d5:2 b4 | c#5:2 e5 a5:2 g5 | e5:3 -:2 f#5''')
    B = t.lee('''f#5:3 b5:3 | a5:2 f#5 d5:3 | g5:2 f#5 g5:2 b5 | a5:3 f#5:2 d5 | g5:2 e5 b4:2 e5 | d5:2 g5 b5:2 g5 | a5:2 e5 c#5:2 e5 | a5:3 -:2 a5
      | b5:2 a5 f#5:2 b5 | a5:2 e5 c#5:3 | g5:2 f#5 e5:2 d5 | f#5:2 d5 a4:3 | c5:2 e5 g5:2 e5 | d5:2 b4 d5:2 g5 | e5:2 c#5 a4:2 b4 | c#5:2 a4 b4:2 c#5''', 16)
    A, B = t.cruza(A, B, 2)
    t.sf(A, 110, -18, -.15, .5, leg=.92, eq=[('hp', 180), ('bell', 3000, -3, 1)], nom='violín'); t.sf([q for q in A if q[0] >= 48], 78, -26, .3, .7, nom='silbato')
    t.sf(B, 21, -18.5, .2, .45, leg=.94, eq=('hp', 160), nom='acordeón'); t.sf(t.tercera([q for q in B if q[1] >= 2], 'd e f# g a b c#'), 110, -25, -.35, .6, leg=.95, nom='violín 2')
    t.sf(t.comp('X.xx.x', 57, ras=.014, octava=True), 25, -25.5, -.45, .35, eq=('hp', 130), nom='guitarra'); t.sf(t.comp('x-----', 60, [(4, 16), (24, 34)], 60), 21, -30, .4, .5, eq=('hp', 200), nom='fuelle')
    t.sf(t.bajo('R - . 5 - .', 41), 32, -22, 0, .15, nom='bajo'); t.syn(t.golpes({0: 'X.ox.o'}), parche(82, .2, 1.5, .3), -25, .1, .3, nom='perc'); t.syn(t.golpes({0: '..x..x'}, vel=60), ruidito(4000, 11000, .03), -36, .5, .3, nom='perc')
    t.sf(t.golpes({54: '...x..'}, [(18, 34)], 60), 0, -34, .45, .4, 128); t.fondo(mar(t.N, t.r), -34); return t

@tema
def colmillo():
    """Hoguera de caza: tambores, balafón y un coro que se contesta"""
    t = Tema('colmillo', .19, 12, 16, 'Am Am G Am Am C G Am F G Am Am F G Em Em', rev=(1.7, .2, 4500))
    A = t.lee('''a4:3 c5:3 d5:2 c5 a4:3 | -:6 g4:2 a4 c5:3 | d5:3 d5:2 c5 b4:3 g4:3 | a4:9 -:3 | a4:3 c5:3 e5:2 d5 c5:3 | g5:3 e5:3 d5:2 c5 e5:3 | d5:3 b4:2 c5 d5:2 b4 g4:3 | a4:9 -:3''')
    B = t.lee('''c5:2 d5 c5:3 a4:3 f4:3 | d5:2 e5 d5:3 b4:3 g4:3 | e5:2 g5 e5:3 d5:2 c5 a4:3 | -:6 a4:2 c5 e5:3 | f5:3 e5:2 c5 a4:3 c5:3 | g5:3 e5:2 d5 b4:3 d5:3 | e5:6 d5:2 b4 g4:3 | e4:3 g4:3 a4:2 b4 d5:3''', 8)
    R = t.lee('''-:12 | a4 c5 d5 e5:3 -:6 | -:12 | -:3 e5 d5 c5 a4:2 g4 a4:3 | -:12 | -:12 | -:12 | -:3 c5 d5 e5 g5:2 e5 d5:3''')
    A, B = t.cruza(A, B, 1)
    t.sf(A, 53, -18, -.1, .6, oct=-1, leg=.95, nom='coro'); t.sf(A, 53, -23, .25, .7, leg=.9, nom='coro agudo'); t.sf(A, 60, -25, -.3, .5, oct=-1, leg=.9, nom='cuernos')
    t.sf(B, 75, -18.5, .15, .6, leg=.93, nom='flauta'); t.sf(R, 75, -21, .35, .8, nom='respuesta'); t.sf(B, 53, -25, -.3, .7, oct=-1, nom='coro bajo')
    t.sf(t.arp('0 2 . 1 3 . 0 2 . 1 . 2', 57, vel=74), 12, -23, .4, .3, nom='balafón'); t.sf(t.arp('0 . . 2 . 1 . . 2 . 0 .', 45, vel=70), 12, -25, -.4, .3, nom='balafón grave')
    t.syn(t.lee(' | '.join(['a2:5.5 -:.5 a2:5.5 -:.5']*16)), aus, -25, 0, .25, hu=.01, nom='tubo'); t.sf(t.bajo('R - - . . 5 R - - . . .', 38), 32, -25, 0, .1, nom='bajo')
    t.sf(t.golpes({40: 'X....ox..x..'}, vel=90), 116, -21, -.1, .45, nom='taiko'); t.syn(t.golpes({0: '..x.x..x..xo', }), parche(168, .1, 1.35, .6, 2600), -25, -.45, .3, nom='perc'); t.syn(t.golpes({0: 'x..x..x.xx.x'}, vel=70), parche(235, .07, 1.3, .8, 3400), -27, .5, .3, nom='perc')
    t.sf(t.golpes({67: 'x.x.xx.x.x.x'}, vel=58), 0, -33, .6, .4, 128); t.syn(t.golpes({0: 'xoxxoxxoxxox'}, vel=60), ruidito(3500, 9000, .028, .008), -34, -.6, .2, nom='perc'); t.fondo(grillos(t.N, t.r), -46); return t

@tema
def vispera():
    """Vals de castillo a medianoche: clave, violín y órgano"""
    t = Tema('vispera', .222, 6, 32, 'Cm Cm Fm Fm G7 G7 Cm G7  Cm Cm/Bb Ab Fm Ddim G7 Cm C7  Fm Bb7 Eb Ab Ddim G7 Cm C7  Fm Bb7 Eb Ab Fm Ddim G7 G7', rev=(2.8, .27, 5200))
    A = t.lee('''c5:4 d5 eb5 | g5:4 f5 eb5 | ab5:4 g5 f5 | c5:4 -:2 | b4:4 c5 d5 | f5:4 eb5 d5 | eb5:2 d5:2 c5:2 | b4:2 g4:2 b4:2
      | c5:4 d5 eb5 | g5:4 c6 bb5 | ab5:4 g5 ab5 | c6:3 ab5 f5:2 | ab5:2 f5:2 d5:2 | g5 f5 eb5 d5 b4:2 | c5:4 g4:2 | e5:2 g5:2 bb5:2''')
    B = t.lee('''ab5:4 c6:2 | bb5:3 ab5 g5 f5 | g5:4 bb5:2 | ab5:3 g5 f5 eb5 | f5:4 ab5:2 | g5:3 f5 d5 b4 | c5:2 eb5:2 g5:2 | bb5:4 g5:2
      | ab5:4 c6:2 | d6:3 c6 bb5 ab5 | bb5:4 g5:2 | c6:3 bb5 ab5 g5 | f5:4 ab5:2 | d5:4 f5:2 | g5 ab5 g5 f5 eb5 d5 | b4:2 d5:2 b4:2''', 16)
    A, B = t.cruza(A, B, 2)
    t.sf(A, 6, -18.5, -.15, .45, nom='clave'); t.sf(A, 10, -25, .35, .8, oct=1, nom='caja de música'); t.sf([q for q in A if q[0] >= 48], 40, -24, .3, .6, nom='violín'); t.sf(B, 40, -18, .1, .6, leg=.98, eq=('bell', 3200, -3, 1), nom='violín'); t.sf([q for q in B if q[1] >= 2], 10, -27, -.4, .8, oct=1, nom='caja de música')
    t.sf(t.tercera([q for q in B if q[1] >= 2], 'c d eb f g ab bb'), 42, -25, -.3, .55, leg=.98, nom='chelo'); t.sf(t.comp('..x.o.', 58), 6, -27, -.4, .4, nom='clave'); t.sf(t.comp('..x.x.', 58, [(18, 34)], 62), 45, -26, .4, .45, nom='pizzicato')
    t.sf(t.bajo('R - 5 - 5 -', 38), 45, -23, 0, .35, nom='bajo'); t.sf(t.bajo('R - - - - -', 40, vel=60), 43, -27, 0, .4, nom='contrabajo'); t.sf(t.comp('x-----', 55, vel=58, dur=1.02), 19, -30, 0, .7, eq=[('hp', 120), ('lp', 2600)], nom='órgano')
    t.sf(t.lee('c3:6', 4)+t.lee('g2:6', 21), 14, -30, -.5, 1, nom='campana'); t.sf(t.bajo('R . . . . .', 40, [5, 13, 21, 29], 62, 2), 47, -29, .2, .7, nom='timbal'); t.fondo(viento(t.N, t.r, 200, 700, .5), -38); return t

@tema
def aurea():
    """Marcha del imperio: trompetas, liras y tambor de legión"""
    t = Tema('aurea', u(100), 8, 16, 'G F C G G F C D Em D C G Am C F D', rev=(2.1, .22, 5600))
    A = t.lee('''g4:3 g4 d5:2 b4 d5 | c5:3 a4 f4:2 a4 c5 | e5:3 d5 c5:2 g4:2 | d5:6 -:2 | g4:3 g4 d5:2 b4 d5 | f5:3 e5 c5:2 a4:2 | e5:2 c5 e5 g5:2 e5:2 | d5:3 e5 f#5:2 d5:2''')
    B = t.lee('''g5:4 f#5:2 e5:2 | f#5:3 e5 d5:4 | e5:3 d5 c5:2 e5:2 | d5:4 b4:2 g4:2 | c5:3 d5 e5:2 c5:2 | g5:4 e5:2 c5:2 | a5:3 g5 f5:2 c5:2 | f#5:2 d5 e5 d5:2 a4:2''', 8)
    A, B = t.cruza(A, B, 1)
    t.sf(A, 56, -18.5, -.1, .55, leg=.9, eq=('bell', 2800, -3, 1), nom='trompeta'); t.sf(t.tercera([q for q in A if q[1] >= 1 and q[0] > 31], 'g a b c d e f#'), 56, -25, -.35, .6, leg=.9, nom='trompeta 2'); t.sf(A, 60, -23, .3, .6, oct=-1, leg=.95, nom='trompas')
    t.sf(B, 48, -18.5, 0, .5, leg=1, nom='cuerdas'); t.sf(B, 68, -23, .25, .5, leg=.96, nom='oboe'); t.sf([q for q in B if q[0] >= 96], 60, -23, -.3, .6, oct=-1, leg=.95, nom='trompas')
    t.sf(t.arp('0 1 2 3 4 3 2 1', 58, vel=68), 46, -24, .4, .5, nom='lira'); t.sf(t.comp('x.ox.ox.', 57, [(2, 10)], 66, dur=.6), 48, -27, -.2, .4, nom='cuerdas'); t.sf(t.comp('x-------', 57, [(10, 18)], 60, dur=1.02), 60, -28, -.2, .6, nom='trompas')
    t.sf(t.bajo('R - . 5 R - 5 .', 38), 58, -24, 0, .3, nom='tuba'); t.sf(t.bajo('R - - - 5 - - -', 38), 43, -24.5, 0, .3, nom='contrabajo')
    t.sf(t.golpes({38: 'x.oox.o.' }, [(0, 8), (12, 16)], 70), 48, -28, .1, .4, 128, eq=('lp', 6000)); t.syn(t.golpes({0: 'X...x...'}), parche(66, .3, 1.4, .25), -24, 0, .4, nom='perc'); t.sf(t.bajo('R . . . . . R .', 41, [3, 7, 11, 13], 74), 47, -26, -.2, .6, nom='timbal'); t.syn(t.golpes({0: '..x...x.'}, [(8, 16)], 60), ruidito(5000, 12000, .05), -37, .5, .5, nom='perc'); return t

@tema
def abaco():
    """Taller de engranajes: compás cojo de siete, xilófono, fagot y tictac"""
    t = Tema('abaco', .184, 7, 32, 'Em Em A A Em Em C D  Em Em A A C C B7 B7  G G D D Am Am Em Em  C C G G Am Am B7 B7', rev=(1.2, .15, 6500))
    A = t.lee('''e5 b4 g4 b4 e5:2 f#5 | g5:2 f#5 e5 b4:3 | e5 c#5 a4 c#5 e5:2 f#5 | g5:2 e5 c#5 a4:3 | b5:2 g5 e5 g5:2 f#5 | e5:2 b4 e5 g5:3 | g5 e5 c5 e5 g5:2 a5 | a5:2 f#5 d5 f#5:3
      | e5 b4 g4 b4 e5:2 f#5 | g5:2 f#5 e5 b5:3 | a5 e5 c#5 e5 a5:2 b5 | c#6:2 a5 e5 a5:3 | g5:2 e5 c5 e5:2 g5 | c6:2 b5 g5 e5:3 | f#5 d#5 b4 d#5 f#5:2 a5 | b5:2 a5 f#5 d#5:3''')
    B = t.lee('''d5:4 b4:3 | g4:2 b4:2 d5:3 | f#5:4 d5:3 | a4:2 d5:2 f#5:3 | e5:4 c5:3 | a4:2 c5:2 e5:3 | g5:4 f#5:3 | e5:2 b4:2 g4:3
      | e5:4 g5:3 | c5:2 e5:2 g5:3 | b5:4 a5:3 | g5:2 d5:2 b4:3 | c5:2 e5:2 a5:3 | g5:2 e5:2 c5:3 | b4:2 d#5:2 f#5:3 | a5:2 f#5 d#5 b4:3''', 16)
    A, B = t.cruza(A, B, 2)
    t.sf(A, 45, -18.5, -.2, .4, nom='pizzicato'); t.sf(A, 13, -23, .25, .4, nom='xilófono'); t.sf(B, 71, -18.5, .1, .45, leg=.96, nom='clarinete'); t.sf([q for q in B if q[1] <= 3], 8, -27, -.3, .6, oct=1, nom='carillón'); t.sf([q for q in A if q[0] >= 56], 71, -25, .4, .5, leg=.8, nom='clarinete')
    t.sf(t.arp('0 2 1 2 3 2 1', 57, vel=66), 12, -24, .45, .3, nom='marimba'); t.sf(t.arp('. . 4 . . 5 4', 57, [(18, 34)], 56), 8, -30, -.5, .6, nom='celesta')
    t.sf(t.bajo('R - 5 - R . a', 41), 70, -22.5, -.1, .3, leg=.75, nom='fagot'); t.sf(t.bajo('R - . . 5 - .', 38, vel=66), 45, -25, 0, .25, nom='bajo')
    t.sf(t.golpes({76: 'x...x..', 77: '..x..xo'}, vel=66), 0, -29, .35, .25, 128); t.syn(t.golpes({0: 'xoxoxox'}, vel=56), ruidito(5500, 13000, .008), -35, -.5, .15, nom='perc'); t.syn(t.golpes({0: '....x..'}, [(0, 8), (12, 24), (28, 32)], 70), ruidito(900, 5200, .06, .02), -32, .55, .4, nom='perc')
    t.syn(t.golpes({0: 'x...x..'}), parche(105, .09, 1.4, .3), -26, 0, .2, nom='perc'); t.sf(t.golpes({85: '.....xx'}, [7, 15, 19, 23, 31], 62), 0, -33, -.35, .3, 128); return t

@tema
def cefira():
    """Templos en el viento: flauta de pan, arpa y coro lejano"""
    t = Tema('cefira', u(84), 8, 16, 'Dmaj7 E/D Dmaj7 E/D Bm7 A Gmaj7 A Bm7 F#m7 Gmaj7 Dmaj7 Em7 Bm7 Gmaj7 Asus4', rev=(3.6, .34, 5600), human=.01)
    M = t.lee('''a5:3 f#5 e5:4 | g#5:3 e5 b4:4 | f#5:2 e5 d5 a4:4 | b4:4 e5:2 g#5:2 | f#5:3 d5 b4:4 | c#5:2 e5:2 a5:4 | b5:3 a5 f#5:2 d5:2 | e5:6 -:2
      | d5:3 f#5 b5:4 | a5:2 c#6:2 a5:4 | b5:2 a5 f#5 d5:4 | f#5:6 e5 d5 | e5:3 g5 b5:4 | a5:2 f#5:2 d5:4 | b4:2 d5:2 g5:2 f#5:2 | e5:4 d5:2 e5:2''')
    A, B = t.cruza([q for q in M if q[0] < 64], [q for q in M if q[0] >= 64])
    t.sf(A, 75, -18.5, -.1, .75, leg=.97, nom='flauta de pan'); t.sf(B, 73, -18.5, .1, .75, leg=.98, nom='flauta'); t.sf([q for q in M if q[1] >= 3 and q[0] >= 32], 77, -27, .35, .9, oct=-1, nom='shakuhachi')
    t.sf(t.arp('0 1 2 3 4 3 2 1', 57, vel=62), 46, -23.5, .35, .6, nom='arpa'); t.sf(t.arp('. . . 5 . . 6 .', 57, [(6, 18)], 50), 46, -28, -.45, .8, nom='arpa')
    t.sf(t.comp('x-------', 59, vel=58, dur=1.05), 52, -26, -.2, .8, ancho=.6, nom='coro'); t.sf(t.comp('x-------', 57, vel=56, dur=1.08), 49, -26, .2, .7, ancho=.8, nom='cuerdas'); t.sf(t.bajo('R - - - - - - -', 40, vel=62, dur=1.05), 43, -26, 0, .5, nom='contrabajo')
    t.sf(t.lee('b5:8', 3)+t.lee('c#6:8', 9)+t.lee('f#5:8', 13), 14, -34, .5, 1, nom='campana'); t.syn(t.golpes({0: 'x.....o.'}, vel=60), parche(62, .35, 1.2, .1, 700), -29, 0, .5, nom='perc')
    t.fondo(esparce(t.N, t.r, 5.5, lambda r: modal([(f*r.uniform(.98, 1.02), r.uniform(.3, 1), .9) for f in r.choice([1760, 2217, 2637, 2960, 3520, 4435], 3, False)], 2.5)*.4), -39, .9); t.fondo(viento(t.N, t.r, 250, 1300, .6), -36); return t

@tema
def musgo():
    """Piedra que respira: ocarina, marimba grave y chelo, sin prisa"""
    t = Tema('musgo', u(74), 8, 12, 'Cm7 F Cm7 Gm Eb Bb F Cm7 Ab Bb Gm Gsus4', rev=(2.9, .28, 4000), human=.011)
    M = t.lee('''g4:3 bb4 c5:4 | a4:2 c5:2 f4:4 | g4:3 bb4 c5:2 eb5:2 | d5:6 c5:2 | bb4:3 g4 eb5:4 | d5:2 c5 bb4 f4:4 | a4:3 c5 f5:4 | eb5:2 d5:2 c5:4 | eb5:3 c5 ab4:4 | f5:3 d5 bb4:4 | d5:3 bb4 g4:2 bb4:2 | c5:4 d5:2 bb4:2''')
    C = t.lee('''eb3:8 | f3:4 c3:4 | g3:6 f3:2 | d3:8 | g3:6 bb3:2 | f3:8 | c4:4 a3:4 | g3:4 eb3:4 | c4:6 bb3:2 | d4:4 bb3:4 | g3:4 d3:4 | c3:4 d3:4''')
    t.sf(M, 79, -18.5, .1, .65, leg=.97, nom='ocarina'); t.sf([q for q in M if q[0] >= 32], 69, -25, -.3, .6, oct=-1, leg=.98, nom='corno inglés'); t.sf(C, 42, -22, -.25, .5, leg=1, eq=('hp', 60), nom='chelo')
    t.sf(t.arp('0 . 2 1 . 3 2 .', 50, vel=68), 12, -22.5, .35, .4, nom='marimba'); t.sf(t.arp('. 4 . . 5 . . 3', 55, [1, 3, 4, 5, 7, 8, 9, 10], 58), 108, -24.5, -.45, .55, nom='kalimba')
    t.sf(t.bajo('R - - - - 5 - .', 39, vel=70), 32, -23.5, 0, .3, nom='contrabajo'); t.sf(t.comp('x-------', 55, vel=52, dur=1.05), 49, -30, .1, .7, ancho=.8, eq=('lp', 1800), nom='cuerdas')
    t.syn(t.golpes({0: 'x.....x.'}, vel=80), parche(58, .38, 1.35, .15, 900), -24, 0, .5, nom='perc'); t.syn(t.golpes({0: '..x..x.o'}, vel=66), piedra, -30, -.4, .5, nom='perc'); t.syn(t.golpes({0: '....x..x'}, vel=62), parche(150, .1, 1.25, .4, 1500), -29, .4, .45, nom='perc')
    t.fondo(esparce(t.N, t.r, 1.5, gota), -36, .8); t.fondo(viento(t.N, t.r, 120, 500), -42); return t

@tema
def cienaga():
    """Orquesta de ranas: fagot, tuba, banjo y birimbao con ritmo cojeante"""
    t = Tema('cienaga', u(106), 8, 16, 'G7 G7 C7 G7 G7 Eb7 D7 G7 Cm Cm G7 G7 Eb7 C7 D7 D7', swing=.3, rev=(1.1, .15, 4800))
    A = t.lee('''g4 bb4 b4 d5 - f5 d5:2 | bb4 g4:2 - f4 g4:3 | c5 eb5 e5 g5 - bb5 g5:2 | f5 d5:2 - bb4 b4 g4:2 | g4 bb4 b4 d5 - f5 g5:2 | bb5 g5 eb5 db5 - bb4 g4:2 | a4 c5 d5 f#5 - a5 f#5:2 | g5:2 - d5 b4 g4:3''')
    B = t.lee('''eb5:3 d5 c5:2 g4:2 | c5 d5 eb5:2 - c5 g4:2 | d5:3 b4 g4:2 d4:2 | f4 g4 bb4:2 b4 d5:3 | eb5:3 db5 bb4:2 g4:2 | e5:3 d5 c5:2 bb4:2 | a4 c5 d5:2 f#5:2 a5:2 | ab5 f#5 d5 c5 a4 f#4:2 a4''', 8)
    A, B = t.cruza(A, B, 2)
    t.sf(A, 70, -19, -.15, .35, oct=-1, leg=.75, nom='fagot'); t.sf(A, 71, -20.5, .15, .4, leg=.75, nom='clarinete'); t.sf(B, 59, -18.5, .1, .45, leg=.9, nom='trompeta con sordina'); t.sf([q for q in B if q[1] >= 2], 70, -24, -.3, .4, oct=-1, nom='fagot')
    t.sf(t.comp('..x...xo', 60, ras=.012, dur=.5), 105, -25, .45, .3, nom='banjo'); t.sf(t.arp('0 . 2 3 . 2 1 .', 60, [(10, 18)], 62), 105, -26, .45, .3, nom='banjo'); t.sf(t.bajo('R - . . 5 - . a', 36), 58, -21.5, 0, .2, leg=.7, nom='tuba')
    t.syn(t.golpes({38: 'x-.xx-x.'}, [(0, 8), 10, 11, 14, 15], 80), lambda m, d, v, r: arpaboca(43, d*1.5, v, r), -26, -.5, .3, nom='birimbao'); t.sf(t.golpes({38: '..x...x.', 42: 'x..ox..o', 36: 'x...x...'}, vel=66), 40, -27, 0, .3, 128)
    t.sf(t.golpes({73: '....x...'}, [1, 3, 5, 9, 11, 13], 66), 0, -31, .5, .3, 128); t.sf(t.golpes({77: '...x..x.', 76: '.......x'}, vel=60), 0, -32, -.4, .4, 128); t.fondo(esparce(t.N, t.r, 2.1, rana), -34, .5); t.fondo(grillos(t.N, t.r), -46); t.fondo(esparce(t.N, t.r, 1.4, burbuja), -40, .4); return t

@tema
def escarcha():
    """Hielo que canta: celesta, copas de cristal y cascabeles sobre el viento"""
    t = Tema('escarcha', u(98), 6, 24, 'Bm Bm G G D D A A Bm Bm G Em F#m F#m G A Em Em Bm Bm G G Bsus4 F#', rev=(3.4, .33, 7500), human=.008)
    M = t.lee('''b5:4 a5 f#5 | d5:4 f#5:2 | b5:3 a5 g5:2 | d5:6 | a5:4 f#5 d5 | e5:2 f#5:2 a5:2 | e5:4 c#5:2 | a4:4 -:2 | b5:4 a5 f#5 | d5:2 f#5:2 b5:2 | d6:3 b5 g5:2 | e5:2 g5:2 b5:2 | a5:4 c#6:2 | a5:2 f#5:2 c#5:2 | d5:2 g5:2 b5:2 | c#6:3 b5 a5:2
      | g5:4 e5:2 | b4:2 e5:2 g5:2 | f#5:4 d5:2 | b4:2 d5:2 f#5:2 | g5:3 f#5 d5:2 | b4:2 d5:2 g5:2 | f#5:4 e5:2 | c#5:2 a#4:2 c#5:2''')
    t.sf(M, 8, -18, -.1, .65, nom='celesta'); t.sf([q for q in M if q[0] >= 48 and q[1] >= 2], 10, -27, .4, .8, oct=1, nom='carillón'); t.sf(t.cruza([q for q in M if q[0] < 96], [q for q in M if q[0] >= 96], 3)[1], 73, -23, .2, .7, leg=.98, nom='flauta'); t.syn([q for q in M if q[0] < 96 and q[1] >= 3], cristal, -28, .35, .8, nom='cristal')
    t.sf(t.arp('0 2 1 3 2 1', 59, vel=62), 12, -25, .4, .55, eq=('bell', 2500, 3, 1), nom='marimba'); t.sf(t.arp('0 . 2 . 4 .', 54, vel=58), 46, -26, -.4, .6, nom='arpa')
    t.sf(t.comp('x-----', 62, vel=54, dur=1.08), 92, -28, .2, .7, ancho=.8, nom='copas'); t.sf(t.comp('x-----', 59, [(10, 26)], 54, dur=1.08), 53, -27, -.2, .8, ancho=.6, nom='coro'); t.sf(t.bajo('R - - - - -', 40, vel=60, dur=1.05), 43, -26, 0, .5, nom='contrabajo')
    t.sf(t.golpes({83: 'x.o.o.'}, [(6, 26)], 52), 0, -36, .5, .6, 128); t.fondo(esparce(t.N, t.r, 3, lambda r: modal([(r.uniform(3000, 7000), .6, .12) for _ in range(5)], .8)), -40, .9); t.fondo(viento(t.N, t.r, 260, 1100, .8), -33); return t

@tema
def abisal():
    """Bajo el agua: vibráfono con eco, bajo hondo, burbujas y una ballena a lo lejos"""
    t = Tema('abisal', u(92), 8, 16, 'Em7 Em7 Fmaj7 Fmaj7 Em7 Em7 Am7 Fmaj7 Cmaj7 Bm7 Am7 Am7 Cmaj7 D Fmaj7 Fmaj7', rev=(3.2, .3, 3600), human=.009)
    M = t.lee('''b4:3 e5 g5:4 | f#5:2 e5 d5 b4:4 | c5:3 e5 a5:4 | g5:2 e5 c5 a4:4 | b4:3 e5 g5:2 b5:2 | a5:2 g5 f#5 e5:4 | e5:3 c5 a4:2 c5:2 | a4:4 -:4
      | g5:4 e5:2 b4:2 | f#5:4 d5:2 a4:2 | e5:3 g5 c6:4 | b5:2 a5 g5 e5:4 | g5:3 e5 b5:4 | a5:3 f#5 d5:4 | c5:2 e5 a5 g5:4 | e5:2 c5 a4 c5:4''')
    A, B = t.cruza([q for q in M if q[0] < 64], [q for q in M if q[0] >= 64]); t.sf(A, 11, -18.5, -.15, .5, eco=(3, .42, .5), nom='vibráfono'); t.sf([q for q in M if q[0] >= 64], 11, -21, -.25, .5, eco=(3, .42, .5), nom='vibráfono'); t.sf(B, 53, -21.5, .15, .8, leg=1, ancho=.5, nom='voz')
    t.sf(t.comp('x---..x-', 57, vel=60), 4, -24, .3, .4, trem=(3.1, .4), ancho=.5, nom='piano eléctrico'); t.syn(t.comp('x-------', 55, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 650, 1.0), -27, 0, .5, ancho=1, nom='colchón')
    t.syn(t.bajo('R - - . . R 5 -', 33), subg, -20.5, 0, .05, nom='grave'); t.sf(t.bajo('R - - . . R 5 -', 40, vel=66), 35, -27, 0, .2, nom='bajo')
    t.syn(t.golpes({0: 'x....x..'}), parche(54, .2, 1.8, .1, 700), -24, 0, .15, nom='perc'); t.syn(t.golpes({0: '....x...'}, vel=70), ruidito(700, 2600, .05), -30, .1, .8, eco=(3, .5, .7), nom='perc'); t.syn(t.golpes({0: '..o.x.oo'}, vel=58), parche(210, .06, 1.3, .5, 2200), -31, -.5, .5, nom='perc')
    t.syn(t.arp('. 4 . . 3 . 5 .', 62, [2, 3, 6, 7, 10, 11, 14, 15], 54), cristal, -31, .5, .8, eco=(3, .5, .6), nom='gotas'); t.fondo(esparce(t.N, t.r, .9, burbuja), -35, .5); t.fondo(esparce(t.N, t.r, 9, ballena), -33, 1); t.fondo(np.stack([circ(c, ('lp', 420)) for c in mar(t.N, t.r)]), -37); return t

@tema
def selvana():
    """Claro del bosque: flauta, guitarra de cuerda suave y pájaros"""
    t = Tema('selvana', u(92), 8, 16, 'Am G D Am Am C G Em C G D Am C D G Em', rev=(2.2, .24, 6000), human=.008)
    A = t.lee('''e5:3 d5 c5 b4 a4:2 | b4:2 d5:2 g4:4 | a4:2 d5 e5 f#5:2 a5:2 | e5:6 d5 c5 | e5:3 d5 c5 d5 e5:2 | g5:3 e5 c5:4 | d5:2 b4 d5 g5:2 f#5:2 | e5:6 -:2''')
    B = t.lee('''g5:3 a5 g5 e5 c5:2 | d5:3 e5 d5 b4 g4:2 | f#5:3 g5 a5:2 f#5:2 | e5:4 c5:2 a4:2 | c5:2 e5 g5 c6:2 b5 g5 | a5:3 f#5 d5:4 | g5:2 f#5 e5 b4:4 | b4:2 d5 e5 g5:2 f#5:2''', 8)
    A, B = t.cruza(A, B, 2)
    t.sf(A, 73, -18.5, .1, .6, leg=.96, nom='flauta'); t.sf(B, 74, -19, .1, .6, leg=.95, nom='flauta dulce'); t.sf(B, 40, -23, -.3, .6, leg=.98, eq=('bell', 3000, -3, 1), nom='violín'); t.sf(t.lee('-:4 e5 d5 e5 g5 | -:8 | -:8 | -:4 c5 d5 e5 g5', 4), 79, -26, .5, .9, nom='ocarina')
    t.sf(t.arp('0 2 3 2 1 2 3 4 0 2 3 2 1 2 3 2', 54, vel=62, paso=.5, dur=1.6), 24, -23, -.35, .4, nom='guitarra'); t.sf(t.arp('4 . 3 . . 5 . 3', 57, [(6, 18)], 56), 46, -26, .45, .6, nom='arpa')
    t.sf(t.comp('x-------', 54, vel=54, dur=1.05), 49, -29, 0, .6, ancho=.8, nom='cuerdas'); t.sf(t.bajo('R - - 5 - - 8 -', 40, vel=70), 32, -23.5, 0, .2, nom='contrabajo'); t.sf(t.bajo('R - - - - - - -', 47, [(10, 18)], 56, dur=1.03), 42, -26, .2, .5, nom='chelo')
    t.syn(t.golpes({0: 'x..x..x.'}, vel=72), parche(92, .18, 1.4, .25, 1500), -26, 0, .35, nom='perc'); t.syn(t.golpes({0: '..x.x..x'}, vel=62), tek(360, .045), -32, .35, .4, nom='perc'); t.syn(t.golpes({0: 'oxoxoxox'}, vel=50), ruidito(4500, 11000, .022, .008), -37, -.5, .3, nom='perc')
    t.fondo(esparce(t.N, t.r, 2.6, pajaro), -37, .9); t.fondo(viento(t.N, t.r, 500, 3000), -42); return t

@tema
def panal():
    """Colmena en marcha: pizzicatos que no paran, marimba y un zumbido que va y viene"""
    t = Tema('panal', u(136), 8, 24, 'C C F F G G C C Am Am F F D7 D7 G G F F C A7 Dm Dm G G7', rev=(1.4, .17, 6000))
    A = t.lee('''e5 g5 - e5 c5 - g4:2 | c5 d5 e5 g5 - e5 c5:2 | f5 a5 - f5 c5 - a4:2 | c5 d5 f5 a5 - f5 c5:2 | d5 g5 - d5 b4 - g4:2 | b4 c5 d5 g5 - f5 d5:2 | e5 g5 c6 g5 e5 g5 c5:2 | e5 d5 c5 b4 c5:4
      | c5 e5 - c5 a4 - e4:2 | a4 b4 c5 e5 - a5 e5:2 | f5 a5 - f5 c5 - a4:2 | a4 c5 f5 a5 - c6 a5:2 | f#5 a5 - f#5 d5 - a4:2 | c5 d5 f#5 a5 - c6 a5:2 | b5 g5 d5 g5 b4 d5 g4:2 | g4 a4 b4 c5 d5 e5 f5 d5''')
    B = t.lee('''a5:4 g5:2 f5:2 | c5:4 f5:2 a5:2 | g5:4 e5:2 c5:2 | e5:4 a5:2 g5:2 | f5:4 e5:2 d5:2 | a4:4 d5:2 f5:2 | g5:2 f5:2 d5:2 b4:2 | d5 e5 f5 g5 a5 g5 f5 d5''', 16)
    Z = t.lee('''-:8 | -:4 e5:.5 f5:.5 e5:.5 eb5:.5 d5:.5 eb5:.5 e5:.5 f5:.5 | -:8 | -:4 a5:.5 ab5:.5 g5:.5 gb5:.5 f5:.5 e5:.5 eb5:.5 d5:.5 | -:8 | -:4 d5:.5 eb5:.5 e5:.5 f5:.5 gb5:.5 g5:.5 gb5:.5 f5:.5 | -:8 | -:4 g4:.5 ab4:.5 a4:.5 bb4:.5 b4:.5 c5:.5 db5:.5 d5:.5
      | -:8 | -:4 e5:.5 f5:.5 e5:.5 eb5:.5 e5:.5 f5:.5 gb5:.5 g5:.5 | -:8 | -:4 c6:.5 b5:.5 bb5:.5 a5:.5 ab5:.5 g5:.5 gb5:.5 f5:.5 | -:8 | -:4 a5:.5 bb5:.5 a5:.5 ab5:.5 a5:.5 ab5:.5 g5:.5 gb5:.5 | -:8 | -:8''')
    A, B = t.cruza(A, B, 3)
    t.sf(A, 45, -18, -.15, .4, nom='pizzicato'); t.sf(A, 12, -21.5, .2, .35, nom='marimba'); t.sf(Z, 71, -24, .4, .4, leg=1, nom='clarinete'); t.sf(B, 48, -18.5, 0, .5, leg=1, nom='cuerdas'); t.sf(B, 71, -21.5, .3, .45, leg=.97, nom='clarinete')
    t.sf(t.arp('0 2 1 2 3 2 1 2', 60, vel=62), 12, -25, -.45, .3, nom='marimba'); t.sf(t.arp('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1', 64, [(18, 26)], 54, .5), 45, -25, .45, .4, nom='pizzicato'); t.sf(t.comp('x-------', 60, [(2, 18)], 50, dur=1.02), 44, -29, .1, .5, ancho=.7, nom='trémolo')
    t.sf(t.bajo('R - 5 - R - 5 a', 41), 32, -22, 0, .15, nom='bajo'); t.sf(t.golpes({70: 'xoxoxoxo'}, vel=54), 0, -34, .55, .2, 128); t.syn(t.golpes({0: 'x..x..x.'}), parche(88, .12, 1.5, .25), -26, 0, .2, nom='perc'); t.sf(t.golpes({76: '..x...xo'}, vel=58), 0, -32, -.5, .3, 128)
    z = []; e = ola(t.N, t.r, .16); q = np.arange(t.N)/SR
    for c in (0, 1):
        f = 232+14*np.sin(TAU*q*round(.35*t.L)/t.L)+6*np.sin(TAU*q*round(5*t.L)/t.L); f += (round(f.mean()*t.L)/t.L-f.mean()); ph = TAU*np.cumsum(f)/SR; z.append(sum(np.sin(ph*k)/k**.8 for k in range(1, 9))*(np.roll(e, int(c*t.N*.31)))**2)
    t.fondo(np.stack([circ(c, ('lp', 1500)) for c in z]), -39, .3); return t

@tema
def brasa():
    """Fragua dentro del volcán: yunque, tambores grandes y trombones"""
    t = Tema('brasa', u(90), 8, 16, 'E5 E5 F5 E5 E5 G5 F5 E5 Am G F E5 Am Bb C F5', rev=(2.0, .23, 4200))
    M = t.lee('''e4:3 f4 e4:2 b3:2 | e4:2 g4:2 f4 e4 d4:2 | c4:3 f4 a4:2 g4 f4 | e4:6 -:2 | e4:3 f4 g4:2 e4:2 | b4:3 a4 g4:2 d4:2 | a4:2 g4 f4 c4:2 f4:2 | e4:6 b3 d4 | e4:3 a4 c5:4 | b4:3 a4 g4:4 | a4:3 g4 f4:2 a4:2 | b4:4 g4:2 e4:2 | a4:3 b4 c5:2 e5:2 | d5:3 c5 bb4:4 | c5:2 g4:2 e4:2 g4:2 | f4:4 a4:2 f4:2''')
    t.sf(M, 57, -18.5, -.15, .5, oct=-1, leg=.95, nom='trombón'); t.sf(M, 60, -20.5, .2, .55, leg=.96, nom='trompas'); t.sf([q for q in M if q[0] >= 64], 53, -23, .1, .8, leg=1, ancho=.6, nom='coro')
    t.sf(t.arp('0 0 1 0 0 1 0 1 0 0 1 0 2 1 0 1', 52, vel=66, paso=.5, dur=.7), 48, -25, .35, .4, nom='cuerdas'); t.sf(t.comp('XxoxXxox', 45, vel=74, dur=.45), 28, -26.5, -.45, .2, nom='guitarra'); t.sf(t.comp('x-------', 45, [3, 7, 11, 15], 60, dur=1), 30, -31, .4, .4, eq=('lp', 2600), nom='guitarra 2')
    t.sf(t.bajo('R - R . R - 5 .', 31), 58, -24, 0, .2, leg=.8, nom='tuba'); t.syn(t.bajo('R - R . R - 5 .', 33), lambda m, d, v, r: pulsa(m, d, v, r, 420), -23, 0, .05, nom='bajo')
    t.sf(t.golpes({36: 'X..x..x.', 43: '......xx'}, vel=92), 116, -20.5, -.1, .4, nom='taiko'); t.syn(t.golpes({0: 'X..x..x.'}), parche(48, .3, 1.7, .2, 900), -23, 0, .25, nom='perc'); t.syn(t.golpes({0: '..x...x.'}, vel=76)+t.golpes({0: '.......o'}, [1, 3, 5, 7, 9, 11, 13], 70), yunque, -27.5, .4, .55, nom='perc')
    t.syn(t.golpes({0: 'oxoxoxox'}, vel=60), ruidito(1800, 6000, .035, .01), -35, -.5, .3, nom='perc'); t.fondo(esparce(t.N, t.r, .07, chispa), -37, .25); t.fondo(np.stack([ruido(t.N, t.r, 50, 260, 1.5)*(.5+ola(t.N, t.r, .3)) for _ in (0, 1)]), -36); return t

@tema
def duna():
    """Caravana al atardecer: laúd, chirimía, darbuka y cencerros"""
    t = Tema('duna', u(98), 8, 16, 'D D Eb D D Gm Eb D Gm Gm Cm D Gm D Eb Gm', rev=(1.9, .21, 5400), human=.008)
    A = t.lee('''a4:3 bb4 a4 g4 f#4:2 | g4 a4:2 bb4 a4:4 | bb4:3 c5 bb4 a4 g4:2 | f#4 g4 a4 g4 f#4 eb4 d4:2 | d5:3 c5 bb4 a4 bb4:2 | bb4 c5:2 bb4 a4 g4:3 | g4:3 a4 bb4 g4 eb4:2 | f#4:2 eb4:2 d4:4''')
    B = t.lee('''d5:4 eb5 d5 c5:2 | bb4:2 c5 d5 g4:4 | eb5:3 d5 c5 bb4 c5:2 | a4:4 f#4:2 a4:2 | bb4:3 a4 g4:2 bb4:2 | a4 bb4 c5:2 d5:4 | eb5:2 d5 c5 bb4:2 g4:2 | d5:2 c5 bb4 d5 bb4 g4:2''', 8)
    A, B = t.cruza(A, B, 2)
    tr = {0: [], 1: []}                         # el laúd repica las notas largas
    for w, x, d, m, v in [(0, *q) for q in A]+[(1, *q) for q in B]: tr[w] += [[x, d, m, v]]+([[x+k*.5, .5, m, v*.62] for k in range(3, int(d*2))] if d >= 3 else [])
    t.sf(tr[0], 24, -18, -.15, .35, oct=-1, eq=('bell', 1800, 4, .8), nom='laúd'); t.sf(tr[0], 15, -23.5, .3, .5, nom='salterio'); t.sf(B, 111, -20, .12, .55, leg=.97, eq=[('hp', 200), ('bell', 3000, -5, .7)], nom='chirimía'); t.sf(tr[1], 24, -22, -.3, .4, oct=-1, nom='laúd')
    t.sf([q for q in A if q[0] >= 32], 77, -25, .25, .7, nom='ney'); t.sf(t.arp('0 . 1 2 . 1 2 .', 50, vel=62), 24, -26, -.4, .35, nom='laúd grave'); t.sf(t.comp('x-------', 50, vel=52, dur=1.05), 49, -30, .1, .6, ancho=.8, eq=('lp', 1700), nom='cuerdas')
    t.sf(t.bajo('R - . 5 R - . .', 38, vel=76), 32, -23, 0, .15, nom='bajo'); t.syn(t.golpes({0: 'X...x...'}, vel=92), parche(98, .2, 1.35, .3, 2200), -21.5, 0, .3, nom='perc'); t.syn(t.golpes({0: '.x.x..xo'}, vel=74), tek(430, .05), -26, .2, .35, nom='perc')
    t.sf(t.golpes({54: 'o.x.o.xo'}, vel=54), 0, -34, .5, .35, 128); t.fondo(esparce(t.N, t.r, 2.4, lambda r: modal([(1180*k, a, .22) for k, a in ((1, 1), (1.52, .7), (2.41, .4), (3.9, .2))], .9)*r.uniform(.3, 1)), -39, .7); t.fondo(viento(t.N, t.r, 300, 1800, .4), -38); return t

@tema
def calaca():
    """Verbena de los que vuelven: trompetas a dos voces, vihuela y marimba"""
    t = Tema('calaca', .2, 6, 32, 'Am Am E7 E7 E7 E7 Am Am Dm Dm Am Am E7 E7 Am A7 F F C C E7 E7 Am Am Dm Dm Am Am E7 E7 E7 E7', rev=(1.7, .2, 6000))
    A = t.lee('''e5:2 e5 f5:2 e5 | c5:2 e5 a5:3 | g#5:2 g#5 a5:2 g#5 | e5:3 d5:3 | b4:2 d5 e5:2 f5 | e5:2 d5 b4:3 | c5:2 b4 a4:2 c5 | e5:3 -:3 | f5:2 f5 g5:2 f5 | d5:2 f5 a5:3 | a5:2 g5 e5:2 c5 | e5:3 c5:3 | b4:2 c5 d5:2 e5 | g#5:2 f5 e5:2 d5 | c5:2 b4 a4:3 | a4:2 c#5 e5:2 g5''')
    B = t.lee('''a5:3 f5:3 | c5:2 f5 a5:3 | g5:3 e5:3 | c5:2 e5 g5:3 | g#5:3 e5:3 | b4:2 e5 g#5:3 | a5:2 g5 e5:2 c5 | a4:3 c5:2 e5 | f5:2 e5 d5:2 f5 | a5:2 g5 f5:3 | e5:2 d5 c5:2 e5 | a5:3 e5:3 | d5:2 c5 b4:2 d5 | f5:2 e5 d5:3 | b4:2 c5 d5:2 b4 | g#4:2 b4 d5:2 d#5''', 16)
    A, B = t.cruza(A, B, 4)
    esc = 'a b c d e f g'; t.sf(A, 56, -18.5, -.2, .45, leg=.88, eq=('bell', 2800, -3, 1), nom='trompeta'); t.sf(t.tercera(A, esc), 56, -21, .2, .45, leg=.88, eq=('bell', 2800, -3, 1), nom='trompeta 2')
    t.sf(B, 12, -18.5, .15, .35, nom='marimba'); t.sf(t.tercera(B, esc), 12, -22, .3, .35, nom='marimba 2'); t.sf([q for q in B if q[1] >= 3], 40, -23, -.3, .6, leg=.97, nom='violín'); t.sf(t.tercera([q for q in B if q[1] >= 3], esc), 40, -25, -.45, .6, leg=.97, nom='violín 2')
    t.sf(t.comp('X.xxox', 60, ras=.01, dur=.6, octava=True), 24, -24, -.4, .3, bank=8, nom='vihuela'); t.sf(t.comp('X.x.x.', 53, ras=.013, dur=.7, vel=62), 24, -27, .45, .3, nom='guitarra'); t.sf(t.bajo('R - 5 - 5 -', 40), 32, -21.5, 0, .15, nom='guitarrón')
    t.sf(t.golpes({85: 'x..x.x'}, vel=62), 0, -31, .5, .35, 128); t.syn(t.golpes({0: 'x..o..'}), parche(100, .14, 1.4, .4), -27, 0, .25, nom='perc'); t.syn(t.golpes({0: 'oxxoxx'}, vel=52), ruidito(4500, 11000, .022, .006), -36, -.5, .25, nom='perc'); t.sf(t.comp('x-----', 60, [(10, 34)], 50, dur=1.05), 53, -31, 0, .9, ancho=.8, nom='coro'); t.fondo(grillos(t.N, t.r), -47); return t

@tema
def prisma():
    """Luz que rebota: campanas de vidrio y púas electrónicas con eco"""
    t = Tema('prisma', u(104), 8, 16, 'Emaj7 Emaj7 F#/E F#/E C#m7 C#m7 B B G#m7 G#m7 Emaj7 Emaj7 C#m7 B F# C#m7', rev=(2.8, .28, 9000), human=.003)
    M = t.lee('''g#5:3 b5:3 d#6:2 | b5:6 a#5:2 | a#5:3 c#6:3 f#5:2 | a#5:8 | g#5:3 b5:3 e6:2 | d#6:6 c#6:2 | d#6:3 b5:3 f#5:2 | b5:6 -:2 | b5:3 d#6:3 g#5:2 | b5:3 a#5:3 g#5:2 | g#5:3 b5:3 e6:2 | d#6:3 b5:5 | c#6:3 e6:3 g#5:2 | f#5:3 b5:3 d#6:2 | a#5:3 c#6:3 f#5:2 | g#5:3 b5:3 c#6:2''')
    t.syn(M, cristal, -18.5, -.1, .55, eco=(1.5, .4, .4), nom='campanas'); t.sf([q for q in M if q[1] >= 3], 8, -26, .3, .7, oct=-1, nom='celesta')
    t.syn(t.arp('0 2 3 1 2 4 3 2 5 4 2 3 1 3 2 4', 57, vel=66, paso=.5, dur=.6), lambda m, d, v, r: pulsa(m, d, v, r, 1900), -23, .3, .4, eco=(1.5, .45, .45), hu=.001, nom='púas'); t.syn(t.arp('0 . . 1 . . 2 .', 69, [(6, 18)], 58), cristal, -28, -.5, .7, eco=(3, .4, .5), nom='destellos')
    t.syn(t.comp('x-------', 57, vel=70, dur=1), lambda m, d, v, r: colchon(m, d, v, r, 1300, .8), -26, 0, .5, ancho=1, nom='colchón'); t.sf(t.comp('x-------', 64, [(10, 18)], 52, dur=1.05), 92, -30, .2, .8, ancho=.8, nom='copas')
    t.syn(t.bajo('R - - R - - 5 -', 35), subg, -21, 0, .05, nom='grave'); t.syn(t.golpes({0: 'x...x...'}, vel=80), parche(52, .16, 2.2, .1, 900), -25, 0, .1, nom='perc'); t.syn(t.golpes({0: '..x...x.'}, vel=62), ruidito(6000, 14000, .03), -34, .3, .4, nom='perc'); t.syn(t.golpes({0: '...x..xo'}, vel=58), piedra, -33, -.45, .5, eco=(1.5, .4, .5), nom='perc')
    t.fondo(esparce(t.N, t.r, 2.8, lambda r: modal([(f, .5, .5) for f in r.choice([2489, 2960, 3322, 3951, 4978, 5920], 3, False)], 1.8)), -39, .9); return t

@tema
def confite():
    """Pastelería de juguete: caja de música, silbido, ukelele y tuba saltarina"""
    t = Tema('confite', u(120), 8, 20, 'C A7 D7 G7 C A7 D7 G7 F C G7 C F C D7 G7 C E7 F G7', swing=.28, rev=(1.1, .15, 7000))
    A = t.lee('''g5 e5 c5 e5 g5:2 a5 g5 | e5 c#5 a4 c#5 e5:4 | f#5 a5 f#5 d5 c5:2 d5:2 | b4 d5 g5 f5 d5:4 | g5 e5 c5 e5 g5:2 c6:2 | a5 g5 e5 c#5 a4:4 | d5 f#5 a5 c6 a5:2 f#5:2 | g5:2 f5 d5 b4:4''')
    B = t.lee('''a5:3 f5 c5:2 f5:2 | g5:3 e5 c5:4 | f5:3 d5 b4:2 d5:2 | e5:3 g5 e5:4 | a5:3 c6 a5:2 f5:2 | g5:3 e5 c5:4 | f#5:3 d5 a4:2 c5:2 | b4 c5 d5 e5 f5:4''', 8)
    C = t.lee('''g5 e5 c5 e5 g5:4 | g#5 e5 b4 e5 g#5:4 | a5 f5 c5 f5 a5:2 c6:2 | b5 a5 g5 f5 d5:2 b4 d5''', 16)
    t.sf(A+C, 10, -18.5, -.15, .5, nom='caja de música'); t.sf([q for q in A if q[0] >= 32]+C, 74, -22, .25, .45, leg=.7, nom='flauta dulce'); t.sf(B, 78, -19, .1, .55, leg=.95, nom='silbido'); t.sf([q for q in B if q[1] >= 2], 8, -27, -.4, .6, oct=1, nom='carillón'); t.sf(A+C, 13, -27, .4, .35, nom='xilófono')
    t.sf(t.comp('..x...xo', 62, ras=.012, dur=.7), 24, -23.5, -.4, .3, bank=8, nom='ukelele'); t.sf(t.comp('x.......', 62, ras=.016, dur=.7, vel=60), 24, -28, -.4, .3, bank=8, nom='ukelele'); t.sf(t.bajo('R - . . 5 - . a', 37), 58, -22, 0, .2, leg=.6, nom='tuba'); t.sf(t.bajo('R . . . 5 . . .', 41, vel=66), 45, -25, 0, .25, nom='bajo')
    t.sf(t.golpes({36: 'x...x...', 38: '..x...x.', 42: 'o.xoo.xo'}, vel=62), 40, -27, 0, .25, 128); t.sf(t.golpes({81: '....x...'}, [1, 3, 5, 7, 9, 11, 13, 15, 17], 56), 0, -34, .55, .6, 128)
    t.syn(t.golpes({0: '.......x'}, [3, 7, 9, 11, 13, 17], 80), lambda m, d, v, r: burbuja(np.random.default_rng(5))*v, -29, .4, .4, nom='perc'); t.sf(t.golpes({39: '..x...x.'}, [(8, 16)], 56), 0, -32, .2, .3, 128); return t

@tema
def farandula():
    """La carpa se llena: órgano de feria, trombones y redoble"""
    t = Tema('farandula', u(134), 4, 48, 'F F C7 C7 C7 C7 F F F F7 Bb Bb F C7 F A7  Dm Dm A7 A7 A7 A7 Dm Dm Gm Gm Dm Dm G7 G7 C7 C7  Bb Bb F F C7 C7 F F7 Bb Bdim F D7 G7 G7 C7 C7', rev=(1.5, .17, 6200))
    A = t.lee('''c5 f5 a5 f5 | g5 f5 c5:2 | bb4 e5 g5 e5 | f5 e5 c5:2 | c5 e5 bb5 g5 | a5 g5 e5:2 | f5 g5 a5 bb5 | c6:2 a5:2 | c6 a5 f5 a5 | c6 a5 eb5:2 | d5 f5 bb5 f5 | d5 f5 bb5:2 | a5 f5 c5 f5 | g5 e5 c5 e5 | f5 a5 g5 f5 | e5 c#5 a4:2''')
    B = t.lee('''a5:3 f5 | d5:2 f5:2 | g5:3 e5 | c#5:2 e5:2 | g5:2 a5 g5 | e5:2 c#5:2 | d5 e5 f5 g5 | a5:4 | bb5:3 g5 | d5:2 g5:2 | a5:3 f5 | d5:2 f5:2 | b4 d5 g5 f5 | d5:2 b4:2 | c5 d5 e5 f5 | g5 a5 bb5 g5''', 16)
    C = t.lee('''f5:2 d5:2 | bb4:2 d5:2 | c5:3 d5 | c5:2 a4:2 | bb4:2 c5:2 | e5:2 g5:2 | a5:3 g5 | f5:2 eb5:2 | d5:2 f5:2 | ab5:2 f5:2 | a5:2 f5:2 | f#5:2 a5:2 | b5 a5 g5 f5 | d5:2 g5:2 | e5 g5 bb5 a5 | g5 e5 d5 b4''', 32)
    A, C = t.cruza(A, C, 4)
    t.sf(A, 82, -18.5, -.1, .45, leg=.85, nom='órgano de feria'); t.sf(A, 13, -24, .35, .4, nom='xilófono'); t.sf(B, 71, -19, .15, .45, leg=.9, nom='clarinete'); t.sf(B, 21, -22, -.25, .4, leg=.9, nom='acordeón'); t.sf(C, 56, -18.5, -.1, .45, leg=.88, eq=('bell', 2800, -3, 1), nom='trompeta'); t.sf([q for q in C if q[1] >= 2], 57, -22, .25, .45, oct=-1, leg=.95, nom='trombón')
    t.sf(t.arp('3 4 5 4 3 4 5 4', 65, [(34, 50)], 56, .5), 72, -27, .45, .5, leg=.8, nom='flautín'); t.sf(t.comp('.x.x', 60, dur=.55), 3, -25, .4, .3, nom='pianola'); t.sf(t.comp('.x.x', 57, [(18, 50)], 60, dur=.5), 60, -27, -.35, .4, nom='trompas'); t.sf(t.bajo('R . 5 .', 37), 58, -21, 0, .2, leg=.8, nom='tuba')
    t.sf(t.golpes({38: '.x.x'}, vel=62), 48, -29, .1, .3, 128, eq=('lp', 7000)); t.sf(t.golpes({38: 'x.oox.oo'}, [7, 15, 23, 31, 39], 62, .5), 48, -30, .1, .3, 128, eq=('lp', 7000)); t.syn(t.golpes({0: 'x.x.'}), parche(64, .16, 1.5, .25), -25, 0, .2, nom='perc'); t.sf(t.golpes({54: '...x'}, vel=54), 0, -35, .5, .3, 128)
    g = lambda m, d, v, r: (lambda n: np.sin(TAU*np.cumsum(500*2**(1.5*np.sin(np.pi*np.arange(n)/n*.9)))/SR)*np.hanning(n)*v)(int(.5*SR)); t.syn(t.golpes({0: '..x.'}, [11, 27, 43], 70), g, -31, .5, .5, nom='perc'); return t
