"""Efectos propios de cada skin: son/t_<skin>.mp3, con los mismos nombres que los de las tribus (paso0-2, golpe, rompe, voz, pieza, listo).
Cada skin dice de qué material está hecha y qué voz tiene. Uso: python3 efectos_skins.py (después de efectos.py)"""
import sys
sys.path.insert(0, '/home/claude/mus/m')
from variaciones import *            # por las voces y ambientes de la música
import efectos as E
from efectos import *
esp = lambda n, d, f, s=.9, t0=.0, az_=.012: [(t0+i*d+R.uniform(0, az_), s*.92**i, f()) for i in range(n)]
env0 = lambda k: np.minimum(1, k*10)*(1-k)**1.5
# ---------- materiales: pisada(i), golpe, rotura ----------
def mat(paso, golpe, rompe): return paso, golpe, rompe
chorro = lambda d=.4, a=900, b_=2600: sopla(d, a, b_, .7, env0)
plast = lambda f=1000: mete(.12, (0, 1, madera(f, .014)), (0, .5, crac(1200, 5000, .006)))
lata = lambda f=900, d=.06: nrm(tubo(f, d)(0, 0, 1, R))[:int(SR*.4)]
bit = lambda f0, f1, d, a=.5: (lambda t: nrm(np.sign(np.sin(TAU*np.cumsum(f0*(f1/f0)**(t/d))/SR)+a-.5)*np.clip((d-t)/.01, 0, 1)))(T(d))
ruidobit = lambda d, c=12: np.repeat(R.standard_normal(int(d*SR)//c+1), c)[:int(d*SR)]*np.exp(-T(d)/(d/3))*.4
laser = lambda f0=2400, f1=300, d=.25: mete(d+.02, (0, 1, caida(f0, f1, d, d/2.2, (1, .5, .35, .25), 5)))
motor_ = lambda d=.6, f=70: (lambda t: nrm(np.tanh(3*sum(np.sin(TAU*np.cumsum(f*(1+.5*t/d))/SR*k)/k for k in range(1, 9)))*np.minimum(1, t/.04)*np.clip((d-t)/.15, 0, 1)))(T(d))
piston = lambda: mete(.28, (0, 1, bum(70, .14)), (0, .7, lata(420, .05)), (.05, .4, sopla(.2, 3500, 2000, .8, env0)))
papel = lambda d=.14: mete(d, *[(R.uniform(0, d*.6), R.uniform(.3, 1), crac(2500, 9000, .008)) for _ in range(6)])
blando = lambda f=300, d=.14: mete(d+.05, (0, 1, caida(f, f*.45, d, d/2.5, (1, .3))), (0, .4, sopla(d, 700, 300, .8, env0)))
M = {
 'madera': mat(lambda i: mete(.16, (0, 1, madera(230+i*25, .05)), (0, .4, bum(95, .1))), lambda: mete(.5, (0, 1, madera(190, .1)), (0, .8, crac(900, 6000, .03)), (.03, .5, madera(420, .05))), lambda: mete(.8, *esp(13, .045, lambda: madera(R.uniform(260, 900), .04)))),
 'hierro': mat(lambda i: mete(.2, (0, 1, lata(500+i*60, .05)), (0, .5, bum(90, .1))), lambda: mete(.7, (0, 1, metal(430, .2)), (0, .8, crac(1200, 7000, .02)), (0, .6, bum(70, .25))), lambda: mete(.9, *esp(12, .055, lambda: lata(R.uniform(450, 1500), .09)))),
 'armadura': mat(lambda i: mete(.18, (0, 1, bum(100, .1)), (0, .5, metal(1900+i*180, .03)[:5000])), lambda: mete(.7, (0, 1, metal(700, .18)), (0, .8, crac(1800, 8000, .012))), lambda: mete(.8, *esp(8, .06, lambda: metal(R.uniform(900, 2200), .07)[:12000]))),
 'piedra': mat(lambda i: mete(.24, (0, 1, bum(62+i*6, .2)), (0, .7, nrm(piedra(0, 0, 1, R)))), lambda: mete(.7, (0, 1, bum(42, .5)), *esp(9, .03, lambda: nrm(piedra(0, 0, 1, R)), .7)), lambda: mete(.95, (0, .9, bum(48, .4)), *esp(15, .05, lambda: nrm(piedra(0, 0, 1, R)), .9))),
 'barro': mat(lambda i: mete(.15, (0, 1, madera(700+i*70, .025)), (0, .5, bum(120, .08))), lambda: mete(.5, (0, 1, madera(480, .07)), (0, .8, crac(1500, 7000, .02))), lambda: mete(.9, (0, .8, crac(1200, 8000, .04)), *esp(16, .04, lambda: modal([(f, 1, .05), (f*1.83, .6, .035), (f*2.9, .4, .02)], .25) if (f := R.uniform(900, 2600)) else 0, .8))),
 'hueso': mat(lambda i: hueso(), lambda: mete(.5, (0, 1, madera(820, .05)), (.01, .9, hueso()), (.07, .6, hueso())), lambda: mete(.9, *esp(17, .045, lambda: madera(R.uniform(700, 2000), .025)))),
 'agua': mat(X['marea'][3], X['marea'][4], X['marea'][5]), 'nieve': mat(lambda i: mete(.16, *[(j*.022, .8, crac(900+i*150, 3800, .018)) for j in range(4)]), lambda: mete(.6, (0, 1, crac(500, 3500, .09)), (0, .8, bum(60, .3))), lambda: mete(.8, (0, 1, sopla(.7, 2200, 500, .7, env0)), *esp(8, .05, lambda: crac(1000, 4000, .03), .6))),
 'hielo': mat(X['escarcha'][3], X['escarcha'][4], X['escarcha'][5]), 'arena': mat(X['duna'][3], X['duna'][4], X['duna'][5]), 'hojas': mat(lambda i: mete(.18, *[(R.uniform(0, .09), R.uniform(.4, 1), crac(2600, 9500, .012)) for _ in range(5)]), X['selvana'][4], lambda: mete(.9, *esp(16, .045, lambda: crac(R.uniform(1500, 3500), 9500, .03), .7))),
 'galleta': mat(X['confite'][3], X['confite'][4], X['confite'][5]), 'vidrio': mat(X['prisma'][3], X['prisma'][4], X['prisma'][5]), 'fuego': mat(X['brasa'][3], lambda: mete(.8, (0, 1, E.B['fuego'][1][:30000]), (0, .8, bum(58, .35))), X['brasa'][5]), 'aire': mat(X['cefira'][3], X['cefira'][4], X['cefira'][5]), 'moco': mat(X['cienaga'][3], X['cienaga'][4], X['cienaga'][5]),
 'tela': mat(lambda i: sopla(.13, 900+i*120, 480, 1.6), lambda: mete(.5, (0, 1, sopla(.35, 2600, 500, 1.2, env0)), (0, .6, bum(80, .2))), lambda: mete(.7, (0, 1, sopla(.55, 1800, 300, 1.1, env0)), *esp(5, .07, papel, .5))),
 'papel': mat(lambda i: papel(.11), lambda: mete(.4, (0, 1, papel(.2)), (0, .8, blando(240)), (0, .6, crac(1500, 8000, .02))), lambda: mete(.8, *esp(9, .07, papel, .9))),
 'plastico': mat(lambda i: plast(900+i*140), lambda: mete(.45, (0, 1, plast(620)), (0, .7, bum(110, .15)), (.06, .6, plast(1100))), lambda: mete(.8, *esp(15, .042, lambda: plast(R.uniform(700, 1900))))),
 'blando': mat(lambda i: blando(260+i*40), lambda: mete(.45, (0, 1, blando(210, .25)), (0, .6, crac(400, 2500, .03))), lambda: mete(.8, *esp(8, .07, lambda: blando(R.uniform(200, 480), .1)))),
 'goma': mat(lambda i: elastico(300+i*50, 430+i*60, .12, 30, .05), lambda: mete(.5, (0, 1, elastico(160, 420, .4, 15, .3)), (0, .7, bum(80, .2))), lambda: mete(.8, *esp(6, .09, lambda: elastico(R.uniform(240, 500), R.uniform(300, 700), .15, 28, .1)))),
 'chip': mat(lambda i: bit(180+i*40, 90, .05), lambda: mete(.35, (0, 1, nrm(ruidobit(.28, 14))), (0, .7, bit(420, 60, .22))), lambda: mete(.7, *[(i*.07, .8, bit(700-i*70, 300-i*30, .06)) for i in range(8)], (0, .5, nrm(ruidobit(.5, 20))))),
 'mecha': mat(lambda i: piston(), lambda: mete(.8, (0, 1, laser(1500, 80, .5)), (0, .9, bum(48, .5)), (0, .7, lata(300, .15))), lambda: mete(1.0, *esp(8, .07, lambda: lata(R.uniform(250, 900), .12)), *esp(5, .11, lambda: crac(3000, 11000, .012), .8, .1))),
 'plasma': mat(lambda i: mete(.14, (0, 1, caida(500+i*80, 900+i*90, .1, .05, (1, .2)))), lambda: mete(.6, (0, 1, laser(1800, 120, .4)), (0, .5, bum(70, .3))), lambda: mete(.9, *[(i*.06, .7*.9**i, caida(R.uniform(600, 1800), R.uniform(1500, 3000), .07, .04, (1, .2))) for i in range(13)])),
 'oro': mat(lambda i: mete(.24, (0, 1, bum(85, .12)), (0, .6, metal(2600+i*260, .06)[:8000])), lambda: mete(.9, (0, 1, bum(50, .35)), *esp(7, .04, lambda: metal(R.uniform(2400, 4200), .12)[:16000], .8)), lambda: mete(1.1, *esp(18, .045, lambda: metal(R.uniform(2300, 4800), .1)[:14000], .8))),
 'cocina': mat(lambda i: mete(.16, (0, 1, lata(1500+i*200, .03)), (0, .4, blando(300))), lambda: mete(.7, (0, 1, metal(520, .22)), (0, .7, bum(90, .2))), lambda: mete(1.0, *esp(13, .055, lambda: lata(R.uniform(900, 2600), .06)))),
 'musgo': mat(X['musgo'][3], X['musgo'][4], X['musgo'][5]), 'planta': mat(lambda i: mete(.16, (0, .8, blando(200+i*30)), (0, .6, crac(2000, 8000, .014))), lambda: mete(.5, (0, 1, crac(500, 5000, .02)), (.02, .9, madera(700, .03)), (0, .7, blando(180, .25))), lambda: mete(.8, *esp(9, .06, lambda: blando(R.uniform(180, 420), .09), .8), *esp(6, .08, lambda: crac(2000, 8000, .03), .5))),
}
# ---------- lo de las cuatro rediseñadas ----------
def arco_(d=.5, f=100): t = T(d); return nrm((np.tanh(4*np.sin(TAU*f*t)+2*np.sin(TAU*f*2.01*t))*(.55+.45*np.sign(np.sin(TAU*37*t+3*np.sin(TAU*9*t))))+.6*sopla(d, 3000, 7000, .7)[:len(t)])*np.minimum(1, t/.01)*np.clip((d-t)/.1, 0, 1))
chisp_ = lambda: mete(.09, *[(R.uniform(0, .04), R.uniform(.5, 1), crac(2500, 12000, .004)) for _ in range(5)])
brillo_ = lambda ns, paso=.05: mete(len(ns)*paso+.55, *[(i*paso, .6, vidrio(m, .3)[:22000]) for i, m in enumerate(ns)])
M['electrico'] = mat(lambda i: mete(.2, (0, .9, nrm(piedra(0, 0, 1, R))[:6000]), (0, .8, chisp_()), (0, .6, bum(70+i*8, .12))), lambda: mete(.7, (0, 1, arco_(.3, 90)), (0, 1, crac(700, 7000, .03)), (0, 1, bum(48, .45))), lambda: mete(1.0, *esp(10, .07, lambda: nrm(piedra(0, 0, 1, R))[:5000], .9), *esp(7, .08, chisp_, .8), (0, .8, arco_(.6, 70))))
M['cosmico'] = mat(lambda i: mete(.22, (0, 1, caida(260+i*60, 420+i*80, .18, .1, (1, .2), 1)), (0, .3, vidrio(91+i*3, .08)[:5000])), lambda: mete(.8, (0, 1, bum(52, .6)), (0, .7, caida(1500, 180, .5, .2, (1, .3))), (.02, .5, brillo_([84, 91, 96], .03))), lambda: mete(1.0, *esp(13, .055, lambda: vidrio(R.integers(84, 106), .12)[:9000], .8), (0, .5, sopla(.8, 1800, 300, 1))))
M['feria'] = mat(lambda i: mete(.2, (0, 1, madera(330+i*45, .035)), (.02, .6, madera(820, .012)), (0, .4, bum(105, .09))), lambda: mete(.6, (0, 1, madera(210, .1)), (0, .8, crac(700, 5000, .03)), (.03, .7, banco(10, 77, .1, .3)), (0, .6, bum(80, .25))), lambda: mete(1.0, *esp(10, .07, lambda: madera(R.uniform(300, 1100), .04)), *[(i*.09, .5, banco(10, 84-i*2, .06, .15)) for i in range(8)]))
M['quitina'] = mat(lambda i: mete(.14, *[(j*.022, .9*.8**j, madera(1400+i*180+j*90, .01)) for j in range(3)], (0, .4, bum(120, .07))), lambda: mete(.5, (0, 1, madera(560, .05)), (0, .9, crac(900, 7000, .018)), (.03, .7, madera(980, .03)), (0, .6, bum(84, .2))), lambda: mete(.9, *esp(16, .043, lambda: mete(.06, (0, 1, madera(R.uniform(800, 2400), .014)), (0, .6, crac(2000, 9000, .008))))))
# ---------- voces ----------
def nota_(f0, f1, d, vib=.01): return pitido([(f0, f1, d)])
aullido = lambda: (lambda t: nrm(np.sin(TAU*np.cumsum(330*(1+.55*np.sin(np.pi*np.minimum(1, t/.9)**.6))*(1+.012*np.sin(TAU*6*t)))/SR)*np.minimum(1, t/.08)*np.clip((1.1-t)/.35, 0, 1)+.25*sopla(1.1, 500, 900, 2)[:len(t)]))(T(1.1))
def coro_(m, d=.7): return banco(53, m, d, .4)
def perc_(n, d=.1, c=.5): return banco(0, n, d, c, 100, 128)
trueno_ = lambda: nrm(premium_trueno(np.random.default_rng(3)))[:int(1.3*SR)]
from premium import trueno as premium_trueno
risa = lambda f=420, n=5, d=.1: np.concatenate([nrm(sum(np.sin(TAU*f*(1-.04*i)*k*T(d))*np.exp(-((f*k-1200)/700)**2) for k in range(1, 9))*np.hanning(int(d*SR))) for i in range(n)])
mordisco = lambda: mete(.5, (0, 1, crac(600, 5000, .012)), (0, .8, madera(520, .03)), (.16, 1, crac(600, 5000, .012)), (.16, .9, madera(430, .03)), (.2, .5, blando(200)))
campanilla = lambda m=96: banco(112, m, .3, .6) if 0 else mete(.9, (0, 1, metal(440*2**((m-69)/12), .35)[:38000]))
# material, instrumento de las piezas y el acorde, tónica, escala, voz
S_ = {
 'corsarios': ('madera', 21, 62, MEN, lambda: mete(1.0, (0, 1, coro_([50, 57], .22)), (.3, 1, coro_([53, 62], .5)))), 'fiordo': ('armadura', 60, 57, MEN, lambda: mete(1.1, (0, 1, banco(60, [45, 52], .75, .3)))), 'kraken': ('moco', 57, 50, MEN, lambda: mete(1.1, (0, 1, gru(46, 1.0, 420, 9)), *[(.1+i*.09, .5, nrm(burbuja(R))) for i in range(9)])),
 'chatarra': ('hierro', 25, 57, MEN, lambda: mete(.95, (0, 1, motor_(.9, 62)))), 'dinos': ('hueso', 75, 57, MEN, lambda: gru(120, .95, 1300, 19)), 'lunalobo': ('tela', 68, 57, MEN, aullido),
 'aquelarre': ('tela', 13, 60, MEN, lambda: risa(560, 7, .1)), 'oni': ('armadura', 107, 60, MEN, lambda: mete(.95, (0, 1, gru(66, .8, 620, 17)), (0, .8, banco(116, 36, .2, .6)))), 'vacio': ('plasma', 99, 60, MEN, lambda: mete(1.1, (0, 1, caida(40, 520, 1.0, 1.4, (1, .4, .2), 1)*np.linspace(.2, 1, int(1.0*SR))), (0, .5, sopla(1.0, 2500, 200, 1.2)))),
 'faraones': ('arena', 104, 67, HIJ, lambda: mete(.9, (0, 1, banco(111, 67, .18, .05)), (.2, 1, banco(111, 68, .12, .05)), (.34, 1, banco(111, 67, .35, .2)))), 'tercios': ('armadura', 24, 67, MEN, lambda: mete(.9, *[(i*.06, .5+.05*i, perc_(38)) for i in range(7)], (.45, 1, banco(56, 74, .25, .2)))), 'midas': ('oro', 8, 67, MEN, lambda: mete(1.1, *esp(14, .06, lambda: metal(R.uniform(2500, 4600), .14)[:18000], .8))),
 'juguetes': ('plastico', 10, 64, MEN, lambda: mete(.9, *[(i*.05, .7, madera(1900+(i % 2)*300, .008)) for i in range(9)], (.5, 1, banco(10, 88, .2, .2)))), 'retro': ('chip', 80, 64, MAY, lambda: np.concatenate([bit(f, f, .07) for f in (523, 659, 784, 1047, 784, 1047)])), 'mechas2': ('mecha', 81, 64, MEN, lambda: mete(1.0, (0, .8, motor_(.35, 90)), (.3, 1, bit(300, 1200, .3)), (.62, .9, bit(1200, 1200, .12)))),
 'cosmonautas': ('plasma', 99, 69, LID, lambda: np.concatenate([np.concatenate([nota_(1480, 1480, .07), np.zeros(int(.07*SR))]) for _ in range(5)])), 'aeronautas': ('madera', 71, 69, LID, lambda: (lambda t: nrm(ruido(len(t), R, 90, 600, 1)*np.maximum(0, np.sin(TAU*np.cumsum(9+22*t)/SR))**2*np.minimum(1, t/.1)*np.clip((1-t)/.2, 0, 1)))(T(1.0))), 'ballena': ('aire', 52, 69, LID, lambda: nrm(signal.resample(ballena(np.random.default_rng(9)), int(1.1*SR)))),
 'terracota': ('barro', 107, 58, MAY, lambda: mete(1.1, (0, 1, nrm(gong(55, .8, 1, R))[:int(1.1*SR)]))), 'moais': ('piedra', 12, 58, MAY, lambda: mete(1.0, (0, 1, coro_([46, 53], .6)), (0, .5, bum(60, .4)))), 'titanes': ('piedra', 60, 46, MEN, trueno_),
 'serpiente': ('hojas', 79, 55, MAY, lambda: mete(.9, *[(i*.035, .3+.5*np.sin(np.pi*i/20), crac(4500, 10500, .006)) for i in range(20)], (.25, .8, banco(79, 74, .4, .2)))), 'toxico': ('moco', 16, 55, MEN, lambda: mete(1.0, *[(i*.07+R.uniform(0, .03), 1, nrm(burbuja(R))) for i in range(12)], (0, .4, chorro(.6, 2000, 5000)))), 'voraces': ('planta', 12, 55, MEN, mordisco),
 'navidad': ('nieve', 9, 74, MAY, lambda: mete(1.0, *[(i*.14, .9, cascabel(5, 5400)) for i in range(5)])), 'pinguinos': ('hielo', 71, 74, MAY, lambda: mete(.75, (0, 1, croa(290, .2)), (.24, 1, croa(330, .2)), (.48, .8, croa(300, .24)))), 'ventisca': ('nieve', 48, 74, MEN, lambda: mete(1.1, (0, 1, gru(74, 1.0, 680, 15)), (0, .5, sopla(1.05, 600, 2200, 1.3)))),
 'buzos': ('hierro', 20, 64, MEN, lambda: mete(1.1, (0, 1, nrm(np.sin(TAU*1050*T(1.0))*np.exp(-T(1.0)/.25))), (.35, .5, sopla(.5, 1500, 700, 1)))), 'sushi': ('blando', 107, 64, MEN, lambda: mete(.6, (0, 1, madera(1500, .02)), (.1, 1, madera(1700, .02)), (.26, 1, coro_([69], .12)))), 'megalodon': ('agua', 57, 52, MEN, lambda: mete(1.0, (0, 1, banco(57, 40, .22, .05)), (.36, 1, banco(57, 41, .22, .05)), (.66, 1, mordisco()[:int(.3*SR)]))),
 'otono': ('hojas', 24, 57, MEN, lambda: mete(.7, (0, 1, nota_(900, 1500, .12)), (.18, 1, nota_(1000, 1600, .12)), (.36, .9, nota_(1100, 700, .2)))), 'setas': ('goma', 108, 57, MAY, lambda: mete(.9, *[(i*.09, .9, elastico(300*2**(s/12), 360*2**(s/12), .14, 24, .06)) for i, s in enumerate((0, 4, 7, 12, 7, 12))])), 'maldito': ('hojas', 43, 57, MEN, lambda: mete(1.1, (0, 1, sopla(1.0, 180, 420, 9)), *esp(7, .12, lambda: madera(R.uniform(150, 320), .06), .6), (0, .5, gru(58, .9, 500, 11)))),
 'versalles': ('tela', 6, 72, MAY, lambda: mete(1.0, *[(i*.07, .8, banco(6, m, .1, .1)) for i, m in enumerate((84, 86, 84, 83, 84, 88))], (.45, 1, banco(6, [72, 76, 79, 84], .3, .25)))), 'escarabajos': ('quitina', 12, 60, MEN, lambda: mete(.95, *[(i*.035, .4+.5*np.sin(np.pi*i/24), crac(2200+i*60, 9000, .005)) for i in range(25)], (.1, .5, zumbido(.7, 130)), (.3, .7, gru(120, .5, 1500, 40)))), 'avispas': ('armadura', 44, 72, MEN, lambda: mete(.95, (0, 1, zumbido(.9, 290)), (0, .8, zumbido(.9, 307)))),
 'fuegoazul': ('fuego', 14, 52, HIJ, lambda: mete(1.0, (0, 1, E.B['fuego'][1]), (0, .6, nrm(gong(64, .8, 1, R))[:int(.95*SR)]))), 'voltio': ('electrico', 30, 52, MEN, lambda: mete(1.2, (0, 1, trueno_()[:int(1.2*SR)]), (0, .7, arco_(.5, 70)), *[(R.uniform(.05, .8), R.uniform(.3, .8), chisp_()) for _ in range(6)])), 'fenixg': ('fuego', 61, 52, MEN, lambda: mete(1.1, (0, 1, pitido([(1500, 2700, .2), (2700, 1100, .55)])), (0, .7, E.B['fuego'][1]))),
 'milnoches': ('tela', 15, 62, HIJ, lambda: mete(1.1, *[(i*.05, .6, vidrio(m, .3)[:24000]) for i, m in enumerate((74, 75, 78, 79, 81, 82, 85, 86, 90))])), 'topos': ('arena', 22, 62, MAY, lambda: mete(.9, *[(i*.17, 1, mete(.16, (0, 1, metal(1700, .05)[:6000]), (0, .6, nrm(piedra(0, 0, 1, R))))) for i in range(4)], (.66, .7, risa(700, 2, .08)))), 'alien': ('plasma', 99, 62, HIJ, lambda: nrm(theremin(69, .9, 1, R)+.5*np.resize(theremin(75, .9, 1, R), len(theremin(69, .9, 1, R))))),
 'concierto': ('hierro', 30, 57, MEN, lambda: mete(1.1, (0, 1, banco(30, [45, 52, 57], .75, .3)))), 'mansion': ('tela', 19, 69, MEN, lambda: mete(1.1, (0, 1, nrm(theremin(64, .45, .9, R))), (.4, 1, nrm(theremin(57, .55, .9, R))), (0, .3, sopla(1.0, 400, 900, 2)))), 'inframundo': ('hueso', 52, 57, MEN, lambda: mete(1.1, (0, 1, coro_([45, 48], .8)), (0, .5, sopla(1.0, 900, 300, 1.6)))),
 'vidriera': ('vidrio', 19, 76, MAY, lambda: mete(1.1, (0, 1, banco(14, 76, .5, .5)), (0, .6, coro_([64, 71], .6)))), 'planetas': ('cosmico', 99, 64, LID, lambda: mete(1.1, (0, 1, nrm(theremin(76, .9, 1, R))[:int(1.05*SR)]), (.15, .6, brillo_([88, 92, 95, 100])))), 'unicornios': ('vidrio', 98, 76, MAY, lambda: mete(1.1, *[(i*.05, .5, vidrio(m, .3)[:26000]) for i, m in enumerate((76, 80, 83, 88, 92, 95))], (.25, .7, risa(880, 5, .09)))),
 'burger': ('blando', 66, 60, MAY, lambda: mete(.8, (0, 1, campanilla(98)), (.25, 1, campanilla(98)))), 'helados': ('galleta', 114, 72, MAY, lambda: mete(1.0, *[(i*.13, .9, banco(9, m, .1, .3)) for i, m in enumerate((84, 88, 91, 88, 96))])), 'desayuno': ('cocina', 13, 72, MAY, lambda: mete(.8, (0, .8, madera(1400, .01)), (.1, .8, madera(1400, .01)), (.2, .8, madera(1400, .01)), (.34, 1, elastico(260, 900, .2, 30, .1)), (.36, .9, campanilla(100)[:16000]))),
 'cinemudo': ('papel', 3, 65, MAY, lambda: mete(1.0, *[(i*.045, .35, madera(1500, .006)) for i in range(20)], *[(i*.11, .8, banco(3, m, .08, .1)) for i, m in enumerate((77, 81, 84, 81, 89))])), 'horrores': ('feria', 10, 65, MEN, lambda: mete(1.15, (0, 1, risa(330, 8, .12)), (.05, .5, banco(82, [53, 54], .8, .2)))), 'ajedrez': ('madera', 6, 65, MEN, lambda: mete(.9, (0, 1, madera(360, .07)), (.22, 1, madera(300, .08)), (.4, .8, banco(6, [65, 68, 72], .3, .2)))),
}
ALTOS = {'midas': 12, 'mechas2': 0, 'kraken': 12, 'fiordo': 0}
def skin_(k):
    m, prog, ton, esc, vo = S_[k]; pi, go, ro = M[m]; D = {f'paso{i}': (-24.5, pi(i)) for i in range(3)}; D['golpe'] = -19, go(); D['rompe'] = -20, ro(); D['voz'] = -18.5 if k not in ('concierto', 'avispas', 'chatarra') else -20.5, sala_(vo(), .6, .18)
    chip_ = k == 'retro'; n1 = lambda q, d, c: np.concatenate([bit(hz(q), hz(q), d+.06)]) if chip_ else banco(prog, q, d, c); tn = ton if ton > 60 else ton+12; D['pieza'] = -23, n1(tn, .16, .28)
    tr = [0, 4, 7, 12] if esc in (MAY, LID, HIJ) else [0, 3, 7, 12]; b0 = tn-12 if prog in (57, 60, 61, 43, 30, 20, 19) else tn; D['listo'] = -21.5 if prog in (56, 57, 60, 61, 30, 22, 66, 19, 20, 16, 48, 52, 81) else -18.5, sala_(mete(1.25, *[(i*.07, .7, n1(b0+q, .5 if i < 3 else .6, .35)) for i, q in enumerate(tr)]), .9, .25); return D
# ---------- disparos nuevos ---------- van en son/base2.mp3
B2 = {}
B2['rayo_t'] = -28, caida(200, 1500, .34, .8, (1, .3), 1.2)*np.linspace(.2, 1, int(.34*SR)); B2['rayo'] = -19, mete(.4, (0, 1, laser(2600, 260, .28)), (0, .5, crac(2000, 9000, .012)))
B2['laser8_t'] = -30, np.concatenate([bit(300+i*120, 300+i*120, .045) for i in range(7)]); B2['laser8'] = -21, bit(1800, 160, .24)
B2['chorro_t'] = -29, mete(.34, *[(i*.07, .8, nrm(burbuja(R))) for i in range(5)]); B2['chorro'] = -20, mete(.45, (0, 1, chorro(.38, 700, 3200)), (0, .7, blando(420)))
B2['soplo_t'] = -30, sopla(.34, 500, 1600, 1.4, lambda k: k**1.5*(1-k)**.3); B2['soplo'] = -21, mete(.4, (0, 1, sopla(.12, 1200, 500, .9, env0)), (0, .7, caida(620, 380, .1, .04)), (.03, .5, sopla(.25, 3600, 1500, 2.2)))
B2['corcho_t'] = -29, elastico(260, 700, .32, 34, .05)*np.linspace(.3, 1, int(.32*SR)); B2['corcho'] = -20, mete(.35, (0, 1, caida(260, 900, .06, .03)), (0, .8, madera(520, .03)), (.03, .5, sopla(.24, 2800, 1200, 2)))
B2['hum'] = -28, (lambda t: nrm(np.sin(TAU*np.cumsum(150+40*np.sin(np.pi*t/1.1))/SR)+.4*np.sin(TAU*np.cumsum(302+80*np.sin(np.pi*t/1.1))/SR))*np.hanning(len(t))**.5)(T(1.1))
B2['motor'] = -25, motor_(1.05, 58)*np.hanning(int(1.05*SR))**.3
if __name__ == '__main__':
    import canciones_skins as CS
    f = AQ.parent/'son-datos.js'; J = json.loads(re.search(r'SON_D=(\{.*\});', f.read_text())[1]); falta = set(CS.AR)-set(S_); assert not falta, falta
    if not sys.argv[1:]: J['base2'] = tira(B2, 'base2', '80k')
    for v_ in ('mariposas', 'bomberos', 'disco', 'magia'): J['tribu'].pop(v_, 0); J['esc'].pop(v_, 0)
    for k in sys.argv[1:] or S_: J['tribu'][k] = tira(skin_(k), 't_'+k, '80k'); J['esc'][k] = S_[k][3]
    f.write_text('/* Dónde empieza y cuánto dura cada sonido dentro de su archivo. Lo escriben sonido/efectos.py y sonido/efectos_skins.py */\nconst SON_D='+json.dumps(J, separators=(',', ':'))+';\n')
