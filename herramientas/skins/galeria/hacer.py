import json,subprocess,html
from PIL import Image
T=[('marea','Marea','Kraken',[
 ('ola','La gran ola','Guerreros hechos de agua y un pueblo de tejados azules alrededor de un faro.','Gigante de mar con dos olas por puños','El mar rompe en corro alrededor del faro.'),
 ('patitos','Patitos de goma','Un ejército de patitos con cepillo, flotador y gorro de ducha.','Pato gigante con gafas de sol','La capital es una bañera con el grifo abierto y un patito dando vueltas.')]),
('colmillo','Colmillo','La manada de la luna',[
 ('dragones','Clan del dragón','Cazadores vestidos con cabezas de dragón, entre huesos y tejados de escamas.','Dragón rojo','Un dragón pequeño vuela alrededor de la torre, que echa fuego.'),
 ('gorilas','Reino gorila','Gorilas con armadura de oro en una selva llena de plátanos.','Rey gorila de espalda plateada','Un gorila se golpea el pecho en lo alto del templo.')]),
('vispera','Víspera','Agujero negro',[
 ('caidos','Ángeles caídos','Plumas negras, halos rotos y espadas de luz violeta.','Serafín de seis alas','Dos halos giran sobre la catedral y caen plumas.'),
 ('pesadillas','Pesadillas','Lo que hay debajo de la cama: sombras con ojos y gorro de dormir.','El Cuco, que sale de su cama','El ojo del reloj te sigue y hay gente roncando por todo el pueblo.')]),
('aurea','Áurea','Rey Midas',[
 ('leones','Reino del león','Leones con armadura de oro y capa roja en plena sabana.','Rey león con espadón','Un sol dorado gira sobre el palacio y arden los fuegos de la entrada.'),
 ('camelot','Camelot','Caballeros de la mesa redonda en un castillo blanco, verde y oro.','Caballero gigante con Excalibur','La espada de luz flota y gira encima del castillo.')]),
('abaco','Ábaco','Mechas de asalto',[
 ('expreso','El gran expreso','Maquinistas y revisores con una estación por capital.','Locomotora convertida en robot','Un tren de verdad da vueltas a la estación, y el reloj anda.'),
 ('laboratorio','El laboratorio','Científicos chiflados, ayudantes de cristal y mocos con casco.','Un cerebro en un tarro que pilota una máquina','La criatura se mueve en su tanque y saltan chispas de las bobinas.')]),
('cefira','Céfira','La ballena del cielo',[
 ('origami','Origami','Todo es papel doblado: las tropas, las casas, los árboles y las montañas.','Dragón de papel','Giran los molinillos, y vuelan grullas y aviones de papel.'),
 ('buhos','Búhos hechiceros','Una escuela de magia llevada por búhos, con casas hechas de libros.','Gran búho con gafas y sombrero','Los libros vuelan, el observatorio gira y cae una estrella fugaz.')]),
('musgo','Musgo','Titanes de tormenta',[
 ('fortaleza','La fortaleza andante','Soldados con torres por casco y un castillo de piedra de toda la vida.','Un castillo que camina y pelea','La capital tiene cuatro patas y da pasos en el sitio.'),
 ('estampida','La estampida','Rinocerontes y elefantes con armadura de piedra y cuerno.','Rinoceronte con una torre encima','Suena un tambor enorme y pasan nubes de polvo.')]),
('cienaga','Ciénaga','Jardín voraz',[
 ('ranas','Clan de la rana','Ranas ninja con catanas, sombreros de paja y estrellas.','Sapo gigante con pergamino','La rana de oro hincha la garganta y los nenúfares flotan.'),
 ('caimanes','La ley del caimán','Caimanes de pantano con sombrero de paja, en cabañas sobre el agua.','Caimán enorme con su casa a cuestas','La cabeza de la entrada abre la boca y gira la noria.')]),
('escarcha','Escarcha','Señores de la ventisca',[
 ('osos','Osos acorazados','Osos polares con corazas de hierro, hachas y fraguas en la nieve.','Gran oso blindado','Nieva y la cabeza de oso de la torre echa vaho.'),
 ('esqui','Estación de esquí','Los yetis han tomado una estación de esquí y se lo pasan bien.','Yeti gigante en tabla','Sube y baja el telesilla y un esquiador baja haciendo eses.')]),
('abisal','Abisal','Megalodón',[
 ('leviatan','Leviatán','Guerreros con escamas y aletas que adoran a una serpiente marina.','Serpiente marina','La serpiente está enroscada en la torre y mueve la cabeza.'),
 ('ermitanos','Los ermitaños','Cangrejos que viven en lo que pillan: conchas, latas y botas viejas.','Ermitaño con un faro en la concha','El faro gira y los cangrejos pasean con la casa puesta.')]),
('selvana','Selvana','Bosque maldito',[
 ('espiritus','Espíritus del bosque','Espíritus blancos con cuernos de rama que brillan en la oscuridad.','Gran ciervo con árboles por cuernos','Luces verdes dan vueltas a un árbol gigante con casas.'),
 ('zorros','El clan del zorro','Zorros guerreros con fuego azul, templos rojos y bosque de otoño.','Zorro blanco de nueve colas','Arde fuego azul alrededor del templo y caen hojas.')]),
('panal','Panal','La reina avispa',[
 ('hormigas','El hormiguero','Hormigas soldado y cortadoras de hojas en un pueblo de tierra.','Hormiga reina','Una fila de hormigas sube hojas por la torre.'),
 ('aranas','La telaraña','Arañas con armadura morada, redes por todas partes y capullos colgando.','Araña reina','Las arañas suben y bajan de sus hilos entre las patas de la torre.')]),
('brasa','Brasa','Fénix de guerra',[
 ('forja','La gran forja','Enanos herreros con martillos al rojo dentro de una montaña.','Gólem de hierro con horno en el pecho','Un martillo enorme golpea el yunque y corre la lava.'),
 ('minotauros','Minotauros de lava','Toros con hachas dobles que viven en un laberinto.','Minotauro con dos hachas','Un río de lava rodea el laberinto y la cabeza de toro echa humo.')]),
('duna','Duna','Invasión alienígena',[
 ('esfinge','Guardianes de la esfinge','Chacales de negro, oro y turquesa que protegen una pirámide.','Esfinge con alas','La punta de la pirámide flota y gira.'),
 ('escorpion','Imperio escorpión','Soldados con caparazón morado y veneno verde en el desierto.','Escorpión gigante','La cola de la fortaleza se balancea y gotea veneno.')]),
('calaca','Calaca','Inframundo',[
 ('fantasmas','Flota fantasma','Piratas esqueleto con llamas verdes y un pueblo de barcos hundidos.','Capitán esqueleto en su propio barco','Las velas rotas se mueven y hay almas dando vueltas.'),
 ('moteros','Moteros de la muerte','Calaveras con cuero, cadenas y motos con el escape en llamas.','Motero gigante en su moto','Dos motos dan vueltas a la taberna por una pista vertical.')]),
('prisma','Prisma','Unicornios',[
 ('gemas','Corte de las gemas','Caballeros de rubí, esmeralda y zafiro en un palacio de joyas.','Gólem de diamante','Un diamante enorme gira sobre el palacio con cuatro gemas alrededor.'),
 ('pavos','La corte del pavo real','Nobles con plumas de pavo real, oro y cúpulas turquesa.','Pavo real con la cola abierta','El palacio abre y cierra su abanico de plumas.')]),
('confite','Confite','Desayuno en guerra',[
 ('pizzeria','La pizzería','Cocineros con cortapizzas, porciones con cara y cajas que pelean.','Una pizza gigante muy contenta','Una torre de pizzas inclinada que chorrea queso.'),
 ('huerta','La huerta rebelde','Zanahorias, cebollas y calabazas hartas de que se las coman.','Don Tomate','Un tomate con malas pulgas crece encima del invernadero.')]),
('farandula','Farándula','Ajedrez viviente',[
 ('naipes','Corte de naipes','Cartas, comodines y reyes en un castillo de naipes.','Reina de Corazones con falda de cartas','Vuelan las cartas y el castillo tiembla sin caerse.'),
 ('peluches','Peluches descosidos','Ositos y conejos remendados, entre monos e inquietantes.','Oso gigante con un brazo medio suelto','Un oso salta de una caja sorpresa en lo alto del castillo.')])]
def col(id):
    im=Image.open(f'/tmp/gal/pub/{id}_c0.webp').convert('RGBA');import colorsys
    return None
gr=json.loads(subprocess.run(['node','-e',"process.env.PRUEBA='1';const X=require('/home/claude/copia/herramientas/skins/gen.cjs');const o={};for(const k in X.SK_)o[k]=[X.SK_[k].gr,X.SK_[k].c,X.SK_[k].gl];console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
import colorsys
def fondo(id):
    r,g,b=[int(gr[id][0][i:i+2],16)/255 for i in(1,3,5)];h,l,s=colorsys.rgb_to_hls(r,g,b);r,g,b=colorsys.hls_to_rgb((h+.0)%1,.2,min(.5,max(.18,s*.8)));return '#%02x%02x%02x'%tuple(round(v*255) for v in(r,g,b))
E=html.escape
def sz(f):
    return 'width="%d" height="%d"'%Image.open('/tmp/gal/pub/'+f).size
def op(t,n,o):
    id,nom,d,jefe,mov=o
    tro=''.join(f'<img src="{id}_{k}.webp" {sz(id+"_"+k+".webp")} alt="{a}" loading="lazy" decoding="async">' for k,a in(('g','Guerrero'),('a','Arquero'),('d','Defensor')))
    return f'''<article class="op" data-k="{id}" style="--f:{fondo(id)}"><img class="ciu" src="{id}_c0.webp" data-an="{id}_c.webp" {sz(id+"_c0.webp")} alt="La capital de {E(nom)}, con su terreno y tres tropas" loading="lazy" decoding="async">
<div class="tx"><h3>{E(nom)}</h3><p>{E(d)}</p>
<div class="tro"><div class="peq">{tro}</div><img class="jef" src="{id}_G0.webp" data-an="{id}_G.webp" {sz(id+"_G0.webp")} alt="{E(jefe)}" loading="lazy" decoding="async"></div>
<dl><dt>Gigante</dt><dd>{E(jefe)}.</dd><dt>Se mueve</dt><dd>{E(mov)}</dd></dl>
<button class="eli" aria-pressed="false"><span>Elegir {E(nom)}</span></button></div></article>'''
nav=''.join(f'<a href="#{t}" data-t="{t}"><img src="{o[0][0]}_G0.webp" alt="" width="60" height="60" loading="lazy">{n}</a>' for t,n,_,o in T)
sec=''.join(f'''<section class="tr" id="{t}"><header><h2>{n}</h2><p>Ya tiene {E(p)}</p></header><div class="dos">{op(t,n,o[0])}{op(t,n,o[1])}</div>
<div class="otra"><button class="nin" aria-pressed="false">Ninguna de las dos</button><label for="n-{t}">Cambios o ideas para {n}<textarea id="n-{t}" rows="2" placeholder="Opcional. Por ejemplo: me gusta, pero con más rojo"></textarea></label></div></section>
''' for t,n,p,o in T)
N={o[0]:o[1] for _,_,_,L in T for o in L}
TR={t:[L[0][0],L[1][0]] for t,_,_,L in T}
H=f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Skins premium nuevas de Prolitopia</title><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="claude:search" content="Galería para elegir la segunda skin premium de cada tribu de Prolitopia: dos propuestas animadas por tribu, con su capital, tres tropas y el gigante.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto+Condensed:wght@500;800&family=Roboto:wght@400;700&display=swap">
<style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth;overflow-x:clip}}
body{{margin:0;background:#102a45;color:#fff;font:17px/1.48 Roboto,system-ui,sans-serif;overflow-x:clip;padding-bottom:84px}}
h1,h2,h3,button,dt,.pie b,nav{{font-family:"Roboto Condensed","Arial Narrow",sans-serif;font-weight:800;line-height:1.08;margin:0}}
p,dl,dd{{margin:0}}button{{color:inherit;cursor:pointer}}:focus-visible{{outline:3px solid #ffd257;outline-offset:2px}}img{{display:block;height:auto;max-width:100%}}
.in{{max-width:1180px;margin:auto;padding:0 16px}}
.cab{{background:radial-gradient(120% 90% at 50% 0,#2f6699,#173a5e 62%,#102a45);padding:26px 0 20px}}.cab h1{{font-size:clamp(33px,8.4vw,52px)}}.cab p{{max-width:56ch;margin-top:10px}}
nav{{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin-top:18px}}nav a{{color:#fff;text-decoration:none;text-align:center;font-size:13px;display:grid;justify-items:center;align-content:end;gap:4px;border-radius:12px;padding:6px 0 7px;border:2px solid transparent}}
nav img{{width:52px;height:54px;object-fit:contain;object-position:bottom}}nav a[data-v=si]{{background:#24784a}}nav a[data-v=no]{{border-color:#fff}}
@media(min-width:760px){{nav{{grid-template-columns:repeat(9,minmax(0,1fr))}}nav img{{width:76px;height:76px}}nav a{{font-size:15px}}}}
.tr{{scroll-margin-top:0;padding-top:26px}}.tr>header{{max-width:1180px;margin:0 auto 12px;padding:0 16px;display:flex;align-items:baseline;justify-content:space-between;gap:14px}}.tr h2{{font-size:clamp(36px,9.6vw,52px)}}.tr>header p{{font-size:16px;text-align:right;color:#cfe0ef}}
.dos{{display:grid;max-width:1180px;margin:auto}}
.op{{background:var(--f);padding:12px 16px 20px;display:flex;flex-direction:column;border:0 solid #3fbf78;border-left-width:0;transition:box-shadow .15s}}
.op.si{{box-shadow:inset 0 0 0 5px #46c97f}}.op .ciu{{width:100%;max-width:560px;margin:0 auto}}
.op h3{{font-size:clamp(29px,7.6vw,38px);text-wrap:balance;margin-top:4px}}.op .tx{{display:flex;flex-direction:column;flex:1;max-width:560px;width:100%;margin:0 auto}}.op .tx>p{{margin-top:6px}}
.tro{{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin:14px 0 4px}}.peq{{display:flex;align-items:flex-end;gap:8px;flex:0 1 54%}}.peq img{{flex:1 1 0;max-height:92px;object-fit:contain;object-position:bottom}}.jef{{flex:0 1 44%;max-height:176px;object-fit:contain;object-position:bottom right}}
dl{{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:10px 0 16px;font-size:16px;line-height:1.4}}dt{{font-size:16px;line-height:1.4}}
.eli{{margin-top:auto;min-height:54px;border-radius:12px;border:2px solid #fff;background:#0003;font-size:20px;padding:8px 14px}}.eli[aria-pressed=true]{{background:#2f9a5c;border-color:#fff}}
.otra{{max-width:1180px;margin:auto;padding:16px 16px 26px;display:grid;gap:14px}}.nin{{min-height:48px;border-radius:12px;border:2px solid #9fbdd8;background:none;font-size:18px}}.nin[aria-pressed=true]{{background:#fff;color:#102a45;border-color:#fff}}
.otra label{{font-size:16px}}textarea{{display:block;width:100%;margin-top:6px;border-radius:12px;border:2px solid #7d9dba;background:#0b1f34;color:#fff;font:16px/1.4 Roboto,sans-serif;padding:10px 14px;resize:vertical}}textarea::placeholder{{color:#b9cde0;opacity:1}}
@media(min-width:820px){{.dos{{grid-template-columns:1fr 1fr;gap:16px;padding:0 16px}}.op{{border-radius:18px;padding:16px 22px 22px}}.op .ciu{{aspect-ratio:1.15;object-fit:contain;object-position:bottom}}.otra{{grid-template-columns:280px 1fr;align-items:start}}}}
.pie{{position:fixed;left:0;right:0;bottom:0;background:linear-gradient(#214468,#132b46);border-top:2px solid #5f97c9;z-index:5;padding:9px 0 calc(9px + env(safe-area-inset-bottom,0px))}}.pie .in{{display:flex;align-items:center;justify-content:space-between;gap:12px}}
.pie b{{font-size:19px}}.pie span+span{{display:block;font:14px/1.3 Roboto,sans-serif;color:#d3e4f3;margin-top:3px}}.pie button{{flex:none;min-height:48px;border-radius:10px;border:2px solid #ffe6a6;background:linear-gradient(#b87c1c,#8a570a);font-size:18px;padding:0 18px}}.pie button[hidden]{{display:none}}
@media(prefers-reduced-motion:reduce){{*{{transition:none!important;scroll-behavior:auto!important}}}}
</style></head><body>
<header class="cab"><div class="in"><h1>Elige la segunda premium de cada tribu</h1><p>Hay dos propuestas por tribu. Elige una, las dos o ninguna, y escribe lo que cambiarías. Las que elijas pasan al juego con todas sus tropas, sus animaciones y su música.</p><nav aria-label="Tribus">{nav}</nav></div></header>
<main>{sec}</main>
<div class="pie"><div class="in"><b><span id="res">0 de 18 tribus decididas</span><span id="gua" role="status">Se guarda solo</span></b><button id="sig">Siguiente</button></div></div>
<script>{{
const N={json.dumps(N,ensure_ascii=False)},TR={json.dumps(TR)},K=Object.keys(TR),V={{}},id=k=>document.getElementById(k),LS='prolitopia-premium-4';
let db=null;const pend={{}},tm={{}},cola={{}},g=k=>V[k]||{{}},eleg=k=>g(k).si||[],hecha=k=>eleg(k).length>0||!!g(k).no,di=t=>{{id('gua').textContent=t}};
const pinta=()=>{{let a=0;for(const k of K){{const s=eleg(k),no=!!g(k).no;a+=hecha(k);id(k).querySelectorAll('.op').forEach(o=>{{const v=s.includes(o.dataset.k),b=o.querySelector('.eli');o.classList.toggle('si',v);b.setAttribute('aria-pressed',v);b.firstChild.textContent=(v?'Elegida: ':'Elegir ')+N[o.dataset.k]}});id(k).querySelector('.nin').setAttribute('aria-pressed',no);const i=id('n-'+k);if(document.activeElement!==i)i.value=g(k).nota||'';document.querySelector('[data-t="'+k+'"]').dataset.v=s.length?'si':no?'no':''}}
id('res').textContent=a+' de 18 tribus decididas';id('sig').hidden=a===18;if(a===18)di('Listo. Vuelve al chat y dímelo')}};
const local=()=>{{try{{localStorage.setItem(LS,JSON.stringify(V))}}catch(e){{}}}};
const sube=k=>{{if(!db){{pend[k]=1;return}}cola[k]=(cola[k]||Promise.resolve()).then(()=>db.doc('elegidas/'+k).set({{si:eleg(k),no:!!g(k).no,nota:g(k).nota||''}})).then(()=>{{if(K.some(x=>!hecha(x)))di('Guardado')}},()=>di('Sin conexión: guardado solo en este móvil'))}};
const pon=(k,o)=>{{V[k]={{...g(k),...o}};local();pinta();clearTimeout(tm[k]);tm[k]=setTimeout(()=>sube(k),o.nota===undefined?0:600)}};
try{{Object.assign(V,JSON.parse(localStorage.getItem(LS)||'{{}}'))}}catch(e){{}}
for(const k of K){{id(k).querySelectorAll('.op').forEach(o=>o.querySelector('.eli').onclick=()=>{{const q=o.dataset.k,s=eleg(k);pon(k,{{si:s.includes(q)?s.filter(x=>x!==q):[...s,q],no:false}})}});id(k).querySelector('.nin').onclick=()=>pon(k,{{no:!g(k).no,si:[]}});id('n-'+k).oninput=e=>pon(k,{{nota:e.target.value}})}}
id('sig').onclick=()=>{{const y=scrollY+60,L=K.filter(k=>!hecha(k)),k=L.find(q=>id(q).offsetTop>y)||L[0];if(k)id(k).scrollIntoView()}};
pinta();
/* las animaciones solo se cargan y se mueven cerca de la pantalla */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){{const ob=new IntersectionObserver(es=>es.forEach(({{target:i,isIntersecting:s}})=>{{const q=i.dataset;if(!s){{if(q.on&&q.quieta)i.src=q.quieta;q.on='';return}}q.quieta=q.quieta||i.getAttribute('src');q.on=1;const p=new Image();p.onload=()=>{{if(q.on)i.src=q.an}};p.src=q.an}}),{{rootMargin:'200px 0px'}});document.querySelectorAll('[data-an]').forEach(i=>ob.observe(i))}}
(async()=>{{try{{const d=window.claude&&await claude.use('db');if(!d)return;const s=await d.collection('elegidas').get();s.docs.forEach(x=>{{if(TR[x.id]&&!pend[x.id])V[x.id]={{...x.data()}}}});db=d;local();pinta();Object.keys(pend).forEach(sube)}}catch(e){{}}}})();
}}</script></body></html>'''
import re,base64,os,shutil
W='/tmp/gal/web';shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
B=sorted(set(re.findall(r'src="(\w+_(?:c0|G0|g|a|d)\.webp)"',H)),key=lambda f:([k for k in N].index(f.rsplit('_',1)[0]),f))
H=re.sub(r'src="(\w+_(?:c0|G0|g|a|d))\.webp"',r'data-i="\1"',H)
n=len(B)//4+1
for i in range(4):
    open(f'{W}/figuras{i+1}.js','w').write('ponFiguras({'+','.join('"%s":"data:image/webp;base64,%s"'%(f[:-5],base64.b64encode(open('/tmp/gal/pub/'+f,'rb').read()).decode()) for f in B[i*n:(i+1)*n])+'})')
for k in N:
    for x in 'cG':shutil.copy(f'/tmp/gal/pub/{k}_{x}.webp',W)
H=H.replace('</style></head>','img:not([src]){visibility:hidden}</style><script>const FIG={},ponFiguras=g=>{for(const n in g){FIG[n]=g[n];document.querySelectorAll(\'[data-i="\'+n+\'"]\').forEach(i=>{if(!i.src)i.src=g[n]})}}</script>'+''.join(f'<script defer src="figuras{i+1}.js"></script>' for i in range(4))+'</head>')
H=H.replace("if(q.on&&q.quieta)i.src=q.quieta;","if(q.on&&FIG[q.i])i.src=FIG[q.i];").replace("q.quieta=q.quieta||i.getAttribute('src');","").replace(' loading="lazy"','')
open(W+'/index.html','w').write(H);print(len(H),len(N))
json.dump([[t,n,p,o] for t,n,p,o in T],open('/home/claude/copia/herramientas/skins/propuestas-2.1.json','w'),ensure_ascii=False,indent=0)
