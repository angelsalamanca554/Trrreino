# Prolitopia

Juego web de estrategia por turnos de dos a cuatro jugadores, en el móvil (Android y iPhone). Dieciocho tribus con economías distintas, mapa isométrico igualado, duelo 1 contra 1, tres, cuatro o 2 contra 2, cinco tipos de mapa en tres tamaños, salas online con código, contra bots (fácil, normal o pro) o pasándose un solo móvil.

**Jugar:** https://prolitopia.netlify.app

## Cómo está hecho

- `src/`: el juego. `engine.js` son las reglas, `ai.js` los bots, `net.js` la conexión entre móviles, `draw.js` y `draw2.js` el tablero, `mapa3d.js` las montañas, bosques, recursos, edificios y ciudades en bloques 3D, `skins.js` y `skins-datos.js` las skins, `sonido.js` los sonidos (sintetizados), `musica.js` la música de cada tribu, `tropas.js` las láminas de las tropas talladas, `info.js` los textos de las fichas, `tutorial.js` las lecciones para aprender a jugar y `ui.js` las pantallas.
- El tutorial son diez lecciones sobre mapas preparados. No sabe cómo es la interfaz: lo que señala se lo pide a la tabla `SITIO`, en `ui.js`. Al cambiar los menús hay que revisar esa tabla y pasar `herramientas/tutorial/juega.py`, que las juega tocando solo lo que el tutorial señala (`python3 juega.py 390 844 1,2,3`, con `public/` servido en el puerto 8123).
- `public/`: lo que se publica. Lo genera `python3 build.py` a partir de `src/`: un único `index.html` más los iconos y el manifiesto para instalarlo en el móvil.
- `netlify/functions/api.mjs`: el servidor de salas. Guarda las partidas en Netlify Blobs, sin base de datos aparte.
- `netlify/lib/perfiles.mjs`: los perfiles. Nombre y contraseña (cifrada con scrypt), monedas, tribus compradas e historial. Al acabar una sala, el servidor repite la partida con las reglas del juego para comprobar quién ha ganado. Arriba del todo están las monedas iniciales, el precio de cada tribu; lo que se lleva cada puesto (entre tres personas 2, 1 y 0; en duelo 2 y 0; por parejas 2 a cada ganador; contra bots normales o pro, 1 por ganar; contra bots fáciles y en un mismo móvil, nada) está en `G.PREMIOS`, en `src/engine.js`.
- `public/skins/`: las láminas de las 36 skins normales, dos por tribu, y las 18 premium, una por tribu. Cada una se descarga solo cuando alguien la lleva o la mira en la tienda. Cambian el dibujo y nada más; cuestan dos monedas y hay que tener antes su tribu.
- Skins premium: `public/skins/<id>-c1…c8.webp` (la parte de la ciudad que se mueve, por nivel), `-g.webp` (el gigante), `-v.webp` (la muestra animada de la tienda). Cuestan 4 monedas, traen montañas, granja, puerto, fruta y animal propios y se pueden probar gratis contra bots. Todas están a la venta; para retirar una basta con quitarla de `VENTA`, en `herramientas/skins/empaqueta.py`: sigue en el juego con `no`, pero no sale en la tienda. El movimiento se quita en el menú de la partida, con el ajuste de calma del móvil, o solo si el móvil va lento.
- `herramientas/skins/`: su generador. `node gen.cjs [skin]` dibuja y `python3 empaqueta.py` junta las láminas y escribe las medidas y la lista del servidor.
- `public/musica/`: un tema en bucle por tribu. Cada skin tiene su variación (`musica/<skin>.mp3`); si a una le falta, suena el de la tribu. Suena al elegirla y al empezar a jugar, da tres vueltas y se apaga. Al encontrar a un rival suena el suyo una vez. En un solo móvil no suena durante la partida, para no delatar a nadie.
- `public/musica/ambiente/`: lo que se oye cuando la música se apaga. Un lecho muy suave (mar, brisa, hojas…) que viene y se va, y sonidos sueltos (pájaros, olas, ranas…) repartidos al azar según la tribu.
- `herramientas/musica/`: donde se fabrican. `temas.py` son las partituras y el reparto de instrumentos, `variaciones.py` y `premium.py` las versiones para las skins, `motor.py` el sonido y la mezcla en círculo, `python3 hacer.py [tribu]` los rehace (necesita el banco FluidR3Mono_GM.sf3) y `ambiente.py` hace el ambiente y `revisa.py` mide empalmes y notas que chocan. Instrumentos: FluidR3 (Mono) GM, de Frank Wen y Michael Cowgill, licencia MIT; ver `LICENCIA-INSTRUMENTOS.md`.
- `public/guia/`: la guía de tribus que se abre desde el juego, en láminas y en PDF. La rehace `python3 herramientas/guia/publica.py` con los números de `engine.js`.
- `herramientas/equilibrio/`: simulaciones. `ritmo.cjs` compara lo que crecen las tribus con unas tribus de reglas normales de Polytopia y `victorias.cjs` cuenta cuánto gana cada una. `ajusta.cjs` busca las ★ iniciales (`G.AJUSTE`) que igualan las victorias en cada mapa y número de jugadores, y `techo.cjs` calcula cuánta población cabe en una ciudad de cada tribu y a qué precio. Desde las reglas 11 (y 12, con un puzle propio para cada tribu) todas empiezan con las mismas ★ (`G.ST11`) y el equilibrio está en lo que cuestan edificios y tropas (`C10`/`G.BUILD`, `G.U12`, `G.N12`, `G.M12`). `puzle.cjs` mide, sin jugar partidas, cuánto importa la casilla al construir, y `formula.cjs` calcula lo que crece cada tribu turno a turno.
- `herramientas/tropas/`: el generador de las tropas talladas (bloques en 3D dibujados a imagen).

Mapas: `makeSquare` y `makeDuel` hacen la Pangea de tres y de dos, `mundo3` y `mundo2` los demás tipos y `mundo4` los del 2 contra 2, siempre con las mismas opciones para cada jugador. El bot pro (`piensa`, en `ai.js`) juega el turno en una copia con varios planes, sin las tropas que no ve, y se queda con el mejor; en las salas, lo que decide viaja con el turno siguiente (`b`) para que el servidor no tenga que repetirlo.

Las reglas llevan versión (`G.VERSION`): una partida empezada con una versión anterior, desde la 3, se sigue jugando con las suyas.

El juego es determinista: por la red solo viajan las jugadas, y cada móvil calcula el mismo resultado.

## Publicar

Netlify publica solo cada cambio de la rama `main`. No hay que rellenar nada: `netlify.toml` lo indica todo.

Las letras del juego son Lilita One y Baloo 2 (licencia SIL Open Font), metidas dentro de `src/index.html`.

## La 2.0

- **Interfaz Bloques**: `src/bloques.css` viste todas las pantallas; el color lo pone `TRI_VISTA.tema` (`src/vista.js`) según la tribu o la skin. La tribu en 3D del selector es `TRI_VISTA.losa`.
- **Tropas en 3D y animaciones**: el motor está en `src/tres/` y `src/teatro.js` decide qué animación toca con cada jugada y la encaja en las casillas. Si el móvil no llega, baja la calidad y después vuelve al dibujo de siempre; también se quita en el menú («Tropas animadas»).
- **Sonidos**: `public/son/`, los programa `src/tres/sonido.js` en sincronía con cada animación. Al tomar una ciudad suena la canción de la tribu.
- **Reglas 14**: no se hacen caminos en las montañas. Las partidas empezadas antes siguen con sus reglas.
- **Skins cambiadas**: bomberos → voltio, disco → planetas, magia → horrores, mariposas → escarabajos. Quien tenía la vieja tiene la nueva (`CAMBIO` en `netlify/lib/perfiles.mjs`, `vieja` en `src/skins.js`).
- **Subir de nivel**: «Mirar el mapa antes» cierra la ventana y deja pasear; no se puede jugar hasta elegir (`mira` en `src/ui.js`).
- **Pruebas**: `herramientas/tutorial/juega.py` juega las lecciones tocando solo lo señalado; `partida.py` juega partidas enteras; `cmp.cjs` compara las reglas viejas con las nuevas.

## La 2.2

- **19 skins premium nuevas**: una más por tribu y dos en Musgo. El dibujo está en `herramientas/skins/premium/` (`p6.js` a `p16.js`, `monturas3.js` y `monturas4.js`); tras tocarlo, `elige.cjs` rehace `elegidas.js` y luego van `gen.cjs`, `empaqueta.py` y `herramientas/tres/build.py`, en ese orden.
- **Sus animaciones**: `src/tres/premium4.js`, con moldes para mover, golpear, disparar, tomar y caer, y un ataque propio para cada gigante.
- **Las 19 de la 2.2** tienen todo hecho a mano, una por una: `premium5.js` (cuerpo a cuerpo con su arma, flechas y espera), `premium5b.js` (muertes y apariciones), `premium5c.js` (bailes y ataques de jefe) y `premium5z.js`, que las apunta y quita del movimiento los sonidos que parecen golpes. Un ataque de jefe con `aire` se ve sin estirar a dos casillas; con `justo`, sus dibujos del suelo caen en la casilla del rival.
- **2.3, menos gasto y más comodidad**: dentro de la partida la sala se consulta con `?j=1` (dos lecturas, sin listar) y el ritmo lo marca `ritmo()` en `ui.js`. `src/sw.js` guarda en el móvil dibujos, música y sonidos por su huella (la pone `build.py`) y deja jugar contra bots sin conexión. El aviso de «te toca» está en `src/avisos.js` y `netlify/lib/empuja.mjs`: las llaves se crean solas en la base la primera vez. Deshacer (`deshaz`) rehace el turno sin el último movimiento; en directo, `r` cuenta las marchas atrás. Pruebas: `avisos.mjs` y `vuelta.py`.
- **La tienda**: `src/escenario.js` monta un trozo de tablero con la skin en vivo (usa el mismo teatro que la partida) para la destacada del día y para la ficha, donde se puede pedir ataque, baile, aparición o muerte de cualquier tropa. Los colores de fondo de cada skin están en `CIE`, en `vista.js`. De las tarjetas premium solo se mueve la que queda en el centro de la pantalla.
- **Su sonido**: `efectos_skins.py` y `canciones_skins.py` en `herramientas/tres/sonido/`; la música, con `fiera()` en `herramientas/musica/premium.py`.
- **Escaparate de la tienda**: `escaparate()` en `gen.cjs`; `node escaparate.cjs <skin>` y `python3 escaparate.py <skin>` rehacen `-m.webp` y `-v.webp`.
- **Nada se corta**: la celda donde se dibuja cada tropa se mide en cada fotograma con su postura (`MOTOR.ocupa`).
- **Taller de animaciones**: `herramientas/taller/hacer.py` monta la página privada para repasarlas todas y apuntar cambios.
- **Turnos en directo**: en una sala, quien juega va subiendo lo que lleva hecho a `<sala>/vivo` (`emite` en `ui.js`, como mucho cada 2,5 s) y los demás lo ven con su niebla (`directo`). Lo que vale sigue siendo el turno que se sube al terminar. `ritmo` decide cada cuánto se consulta la sala. Lo prueba `herramientas/pruebas/directo.py`.
- **Reglas 16, rendirse**: acción `['Y']`, en tu turno y desde el 10 (`G.RINDE`). Si queda partida, un bot sigue por esa tribu, que ya no puede ganar. Lo prueba `herramientas/pruebas/rendirse.cjs`. Las partidas empezadas antes no lo tienen.
- **Ruinas**: el cartel enseña el premio conseguido (`muestraBotin` en `src/ui.js`).
- **Balsas**: ya no llevan a nadie encima, solo carga.

## La 2.1

- **Modo para cuatro**: `cfg.libre` en `engine.js`, cada uno por su cuenta en el mapa de cuatro (`mundo4`). Da 3, 2, 1 y 0 monedas (`PREMIOS.cuatro`). `G.LIBRE_BONUS` iguala los asientos; lo mide `herramientas/equilibrio/cuatro.cjs`.
- **Amigos**: `src/amigos.js` y `netlify/lib/amigos.mjs`. Lista mutua, invitaciones a salas, seguimiento de las partidas y «Otra con los mismos» al acabar.
- **Test de tribus**: `src/test.js`. `herramientas/equilibrio/test.cjs` comprueba que todas las tribus salen más o menos igual respondiendo al azar.
- **Tema principal**: `public/musica/prolitopia.mp3`, de `herramientas/musica/principal.py`. Suena en el inicio desde el primer toque.
- **Rendimiento**: los bots piensan en un hilo aparte (`AI.turnoSuave`), el suelo se guarda ya dibujado (`CAPA` en `ui.js`), la finura baja sola si el móvil no llega (`RIT`) y las láminas de tropas van aparte en `public/tropas/`.
- **Ataques desde su casilla**: cuando la animación cuerpo a cuerpo metería a la tropa en el agua o en otra tropa, `cruza` (`teatro.js`) usa `lanzar` en su lugar.
- **Reglas 15**: modo para cuatro. Las partidas empezadas antes siguen con las suyas.
