# Prolitopia

Juego web de estrategia por turnos de dos a cuatro jugadores, en el móvil (Android y iPhone). Dieciocho tribus con economías distintas, mapa isométrico igualado, duelo 1 contra 1, tres o 2 contra 2, cinco tipos de mapa en tres tamaños, salas online con código, contra bots (fácil, normal o pro) o pasándose un solo móvil.

**Jugar:** https://prolitopia.netlify.app

## Cómo está hecho

- `src/`: el juego. `engine.js` son las reglas, `ai.js` los bots, `net.js` la conexión entre móviles, `draw.js` y `draw2.js` el tablero, `mapa3d.js` las montañas, bosques, recursos, edificios y ciudades en bloques 3D, `skins.js` y `skins-datos.js` las skins, `sonido.js` los sonidos (sintetizados), `musica.js` la música de cada tribu, `tropas.js` las láminas de las tropas talladas, `info.js` los textos de las fichas y `ui.js` las pantallas.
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
