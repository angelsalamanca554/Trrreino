"""El tema del juego: el que suena al abrirlo. Cinco notas que dicen «Pro-li-to-pia» y se las van pasando instrumentos de tribus distintas."""
from motor import *
T = {}
def tema(f): T[f.__name__] = f; return f
def perc(t, pat, f, db, pan=0, rev=.3, bars=None, vel=84): t.syn(t.golpes({0: pat}, bars, vel), f, db, pan, rev, nom='perc')
@tema
def prolitopia():
    """Aventura de tablero: ocarina y marimba, metales, cuerdas y un puente con instrumentos de medio mundo"""
    t = Tema('prolitopia', .258, 8, 40, 'D D/F# G A Bm G Em A  D D/F# G A Bm G A D  G A F#m Bm G A D D7  G A F#m Bm C G A A  Bm F#m G D Em G A A', rev=(2.0, .21, 6200))
    A1 = t.lee('''d5 e5 a5:3 f#5:3 | e5 d5 e5:2 f#5:2 d5:2 | b4 d5 g5:3 d5:3 | c#5 d5 e5:4 -:2 | d5 e5 b5:3 f#5:3 | g5 f#5 g5:2 a5:2 b5:2 | a5 g5 e5:3 g5:3 | f#5 e5 e5:4 a4:2''')
    A2 = t.lee('''d5 e5 a5:3 f#5:3 | e5 d5 e5:2 f#5:2 a5:2 | b5 a5 g5:3 b5:3 | a5 g5 a5:4 -:2 | b5 a5 f#5:3 d5:3 | e5 f#5 g5:2 b5:2 g5:2 | a5 e5 c#5:2 e5:2 g5:2 | f#5 e5 d5:4 -:2''', 8)
    B = t.lee('''b5:3 a5 g5:4 | a5:3 g5 e5:4 | a5:3 f#5 c#5:4 | d5:2 f#5:2 b5:4 | b5:3 a5 g5:2 d5:2 | c#5:3 e5 a5:4 | f#5:6 a5:2 | f#5:2 d5:2 c5:4
      | b4:2 d5:2 g5:4 | a5:3 e5 c#5:4 | c#5:2 f#5:2 a5:4 | b5:3 a5 f#5:4 | g5:3 e5 c5:2 e5:2 | d5:2 g5:2 b5:4 | a5:4 e5:2 g5:2 | a5:6 -:2''', 16)
    C = t.lee('''f#5 d5 b4:2 f#5 d5 b4:2 | a4 c#5 f#5:4 -:2 | g5 d5 b4:2 g5 d5 b4:2 | a4 d5 f#5:4 -:2 | g5 e5 b4:2 g5 a5 b5:2 | d5 g5 b5:4 -:2 | e5 f#5 g5 a5 e5:2 c#5:2 | a5:2 g5 e5 c#5:2 a4:2''', 32)
    R = t.lee('''-:8 | -:4 f#5 a5 c#6:2 | -:8 | -:4 d5 f#5 a5:2 | -:8 | -:4 b4 d5 g5:2 | -:8 | -:8''', 32)
    en = lambda N, a, b: [q for q in N if a*8 <= q[0] < b*8]; esc = 'd e f# g a b c#'
    # primera vuelta: ocarina y marimba; el acordeón contesta en las notas largas
    t.sf(A1, 79, -18.5, -.08, .55, leg=.95, nom='ocarina'); t.sf(A1, 12, -21, .25, .4, nom='marimba'); t.sf(t.tercera([q for q in A1 if q[1] >= 2], esc), 73, -26, -.35, .6, leg=.95, nom='flauta')
    t.sf(t.lee('-:8 | -:8 | -:8 | -:4 a4 b4 c#5:2 | -:8 | -:8 | -:8 | -:4 g4 a4 b4 c#5'), 21, -24, .4, .5, leg=.93, eq=('hp', 200), nom='acordeón')
    # segunda: trompetas y trompas
    t.sf(A2, 56, -18.5, -.1, .5, leg=.92, eq=[('bell', 3000, -4, 1), ('lp', 9000)], nom='trompeta'); t.sf(A2, 60, -21.5, .3, .6, oct=-1, leg=.95, nom='trompas'); t.sf(t.tercera([q for q in A2 if q[1] >= 2], esc), 56, -26, -.4, .6, leg=.92, eq=('lp', 6000), nom='trompeta 2'); t.sf(A2, 12, -25, .45, .4, nom='marimba')
    # el vuelo: cuerdas y coro
    t.sf(B, 48, -18, 0, .55, leg=1.02, nom='cuerdas'); t.sf(B, 73, -23.5, .25, .6, leg=.97, nom='flauta'); t.sf([q for q in B if q[1] >= 2], 52, -25, -.2, .8, oct=-1, leg=1.02, nom='coro'); t.sf(en(B, 24, 32), 60, -22.5, -.3, .6, oct=-1, leg=.95, nom='trompas')
    t.sf(t.lee('''-:8 | -:8 | -:8 | -:8 | -:8 | -:8 | -:2 d5 e5 a5:2 f#5:2 | -:8 | -:8 | -:8 | -:8 | -:8 | -:8 | -:8 | -:8 | -:4 a4 b4 c#5 e5''', 16), 56, -24, .35, .6, leg=.9, eq=('lp', 7000), nom='llamada')
    # el puente: cada frase, un rincón del mapa
    t.sf(en(C, 32, 34), 108, -18.5, -.2, .45, nom='kalimba'); t.sf(en(C, 34, 36), 15, -19, .2, .45, nom='dulcémele'); t.sf(en(C, 36, 38), 75, -19, -.1, .6, leg=.93, nom='flauta de pan'); t.sf(en(C, 38, 40), 79, -19.5, 0, .55, leg=.95, nom='ocarina'); t.sf(R, 13, -22, .4, .6, nom='xilófono'); t.sf(R, 10, -27, -.4, .8, oct=1, nom='caja de música')
    # acompañamiento
    t.sf(t.comp('X.xo.xxo', 57, ras=.013, octava=True, vel=72), 25, -25, -.45, .35, eq=('hp', 140), nom='guitarra'); t.sf(t.comp('..x...x.', 62, [(0, 16), (32, 40)], 62, dur=.5), 45, -26, .4, .4, nom='pizzicato')
    t.sf(t.arp('0 1 2 3 4 3 2 1', 57, [(16, 32)], 60), 46, -25, .45, .55, nom='arpa'); t.sf(t.comp('x.ox.ox.', 57, [(8, 16), (24, 32)], 62, dur=.6), 48, -27.5, -.25, .4, nom='cuerdas cortas'); t.sf(t.comp('x-------', 57, [(0, 8), (16, 40)], 54, dur=1.03), 49, -29, .1, .6, nom='colchón')
    t.sf(t.bajo('R - . R 5 - R .', 38), 32, -21.5, 0, .15, nom='bajo'); t.sf(t.bajo('R - - - 5 - - -', 38, [(8, 32)]), 43, -25, 0, .3, nom='contrabajo')
    # percusión: entra poco a poco y nunca marca fuerte la costura
    t.sf(t.golpes({43: 'x..x..x.'}, [(0, 8), (32, 40)], 70), 116, -25, -.1, .4); t.sf(t.golpes({38: 'X..x..X.', 45: '...x...x'}, [(8, 32)], 86), 116, -21.5, -.1, .45, nom='taiko')
    perc(t, '..x...x.', parche(190, .08, 1.35, .6, 2800), -27, .4, .3); perc(t, 'x.ox.oxo', parche(260, .055, 1.25, .7, 3600), -30, -.45, .3); perc(t, 'xoxoxoxo', ruidito(4200, 11000, .026, .006), -36, .55, .25, vel=62)
    t.sf(t.golpes({39: '..x...x.'}, [(8, 16), (24, 32)], 70), 0, -30, .1, .4, 128); t.sf(t.golpes({54: '..x...x.'}, [(16, 24)], 62), 0, -33, .45, .4, 128); t.sf(t.bajo('R . . . . . R R', 40, [7, 15, 23, 31], 80), 47, -24, -.2, .6, nom='timbal')
    t.sf(t.golpes({49: 'x.......'}, [8, 16, 24], 58), 0, -33, .3, .7, 128); t.fondo(mar(t.N, t.r), -40); return t
