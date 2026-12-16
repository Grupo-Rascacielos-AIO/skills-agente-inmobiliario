# Pieza 6 · La videollamada

Entrega en `videollamada/`: `presentacion.html` (la plantilla rellena con su marca y su método) y `guion.md`.

Es una presentación **hecha para esta estrategia**: la misma para todos los leads de este embudo, con los datos de cada casa rellenados antes de cada llamada. El agente la abre y comparte pantalla.

Si el agente tiene la skill **`preparar-videollamada`** o **`propuesta-propietario`** (de esta misma colección), úsala para la presentación de cada propietario concreto (fotos de su casa, plano 3D, testigos y mapa): dale el ángulo del brief para que lo use en el bloque del precio. Esta pieza hace la presentación base del embudo y el guion, que valen para todos.

## El orden (el propietario viene a saber el precio)

El propietario se conecta para saber cuánto vale su casa, no para que le vendan nada. Así que primero lo que viene a buscar y desde ahí el giro hacia el plan:

1. **Portada:** «Plan de venta de tu casa» + la dirección + el nombre del agente.
2. **Tu casa:** los datos que dejó en el valorador (dirección, tipo, m², habitaciones, baños, planta, estado) y por qué vende, con sus palabras de la llamada corta.
3. **La valoración:** cómo se ha calculado (testigos de la zona, en una frase) y la horquilla. Aquí sí va la cifra, en pantalla, de palabra.
4. **El precio (el giro del ángulo):** «tu casa no tiene un precio, tiene el precio al que puedes venderla». Dos columnas: como siempre (portal y cartel → el precio que salga) frente a con el plan (lanzada → el objetivo). Las cifras las pone el agente para esa casa.
5. **El plan:** las piezas del brief, una por pantalla o en una rejilla, con un ejemplo visual real si lo tiene (marcado «Ejemplo de otra vivienda»).
6. **El calendario:** las primeras semanas (preparación, lanzamiento, visitas, ofertas). Sin plazos garantizados.
7. **Cómo trabajo:** exclusiva (qué es y qué gana el propietario con ella), honorarios (como los diga el agente) y qué hace él cada semana.
8. **Siguiente paso:** una sola decisión fácil (elegir el día de las fotos, firmar la hoja de encargo).

## La plantilla

Copia [plantillas/videollamada/presentacion.html](../../plantillas/videollamada/presentacion.html) a `videollamada/`. Rellena el bloque `DATOS` de arriba:
- `marca`: los de su marca.
- `plan`: las piezas del brief (título + una línea + imagen opcional).
- `exclusiva`: como la explique el agente. `honorarios`: como los diga él; si no quiere que salgan en pantalla (lo normal), déjalo vacío y el guion le recuerda decirlos de palabra. `duracion` sale aunque no haya honorarios.
- `casa`: los de ejemplo. Antes de cada videollamada el agente pulsa **E**, rellena la casa, la valoración y los dos precios, y pulsa «Guardar»; o pide a Claude que lo haga con los datos del lead.

Teclas: flechas o espacio para avanzar, **E** datos, **G** guion del bloque (solo para ensayar: se ve si comparte la ventana), **F** pantalla completa. Sin datos propios sale «Datos de ejemplo» arriba.

Revisa a 1280 × 720 (lo que se ve en Zoom o Meet) y que ningún texto se corte. Cifras solo las que pone el agente; la valoración dice «estimación orientativa, no tasación».

## El guion (`guion.md`)
Por bloque: qué decir en 2-4 frases, qué preguntar y cuánto tiempo (total 30-45 min). Al final, las 3 objeciones más probables de este ángulo con su respuesta hablada (por ejemplo «¿por qué exclusiva?», «otra agencia me cobra menos», «me lo pienso») y cómo cerrar el siguiente paso. Sin cifras inventadas.
