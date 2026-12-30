# Trirreino

Juego web de estrategia por turnos para tres jugadores, en el móvil (Android y iPhone). Once tribus con economías distintas, mapa isométrico igualado, salas online con código, partidas por mensajes, contra bots o pasándose un solo móvil.

**Jugar:** https://trirreino.netlify.app

## Cómo está hecho

- `src/`: el juego. `engine.js` son las reglas, `ai.js` los bots, `net.js` la conexión entre móviles, `draw.js` y `draw2.js` el tablero, `tropas.js` las láminas de las tropas talladas, `info.js` los textos de las fichas y `ui.js` las pantallas.
- `public/`: lo que se publica. Lo genera `python3 build.py` a partir de `src/`: un único `index.html` más los iconos y el manifiesto para instalarlo en el móvil.
- `netlify/functions/api.mjs`: el servidor de salas. Guarda las partidas en Netlify Blobs, sin base de datos aparte.
- `herramientas/tropas/`: el generador de las tropas talladas (bloques en 3D dibujados a imagen).

El juego es determinista: por la red solo viajan las jugadas, y cada móvil calcula el mismo resultado.

## Publicar

Netlify publica solo cada cambio de la rama `main`. No hay que rellenar nada: `netlify.toml` lo indica todo.
