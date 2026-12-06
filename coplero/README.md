# El Coplero (prototipo)

Simulador de carrera literaria: encarnás a un escritor, una escritora o une escritore en Buenos Aires
(o en París, México, Tánger…) y tomás decisiones hasta llegar al Nobel, a una nota al pie o a un final secreto.

Abrir `index.html` en el navegador. No necesita servidor ni conexión.

## Archivos
- `js/datos.js`: modos, épocas, identidades, personalidades, géneros, lugares donde vivir, y los bares, editoriales, premios, cameos y diarios reales, cada uno con su rango de años y su ciudad.
- `js/eventos.js`: eventos sueltos, bares, crisis, historia argentina y premios grandes.
- `js/arcos.js`: historias con hilo (capítulos que vuelven años después), eventos de la vida afuera, destinos del libro terminado, finales (incluidos los secretos) y memoria entre partidas.
- `js/desafios.js`: los desafíos de escritura y su corrección automática (métrica, rima, acróstico, lipograma, etc.).
- `js/motor.js`: el motor del juego y la interfaz.

## Reglas de escritura del contenido
- Máximo 3 opciones por pantalla.
- Marcas de género en los textos: `{masculino|femenino|neutro}`, por ejemplo `cansad{o|a|e}`.
- Para que algo aparezca solo en ciertos años o ciudades, usar `y: [desde, hasta]` y `lug: [...]` en datos, o `cond` en eventos.

## Estética
Es provisoria: todos los colores y la tipografía salen de las variables CSS de `index.html` (`:root`).
