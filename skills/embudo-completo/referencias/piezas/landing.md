# Pieza 3 · Landing (o los textos del valorador / del formulario)

Según el embudo:
- **Embudo 4 (vídeo → valorador):** landing con vídeo y botón al valorador. Plantilla en modo `valorador`.
- **Embudo 3 (registro):** landing con formulario propio. Plantilla en modo `formulario`.
- **Embudos 1 y 2:** no hay landing en zip. Escribe los textos que el agente pega en la RIC (al final de esta guía).

Entrega en `landing/`: `index.html`, `img/`, `video/` (si hay vídeo), `landing.zip` y `NOTAS.md`.

## La plantilla

Copia [plantillas/landing/](../../plantillas/landing/) a `landing/`. Todo lo que se cambia está en el bloque `CONFIG` de arriba del `index.html`:
- `MODO`: `"valorador"` (botones al valorador) o `"formulario"` (formulario propio que recoge la RIC).
- `URL_VALORADOR`: la dirección del valorador del agente en tuinmo.es. Los botones le pasan solos las UTM, el `fbclid` y el `gclid` del anuncio.
- `PIXEL_ID`: opcional. Si lo pone, la landing manda solo PageView (el Lead lo manda el valorador o la RIC al recibir el formulario). Si sube la landing a la RIC con el píxel puesto en Ajustes, puede dejarlo vacío: la RIC lo añade.
- `VIDEO`: `"video/vsl.mp4"`, un enlace de YouTube o `""` (sin vídeo: la portada queda solo con texto y botón).
- En modo `valorador`, **borra el bloque `<div class="solo-formulario">`** del cierre: la RIC recoge cualquier `<form>` de una landing subida y en el embudo 4 el lead tiene que nacer en el valorador, no aquí. (La plantilla ya lo quita al cargar, pero mejor que no esté en el zip.)
- Las tipografías se cargan de Google Fonts. Si el agente no quiere llamadas a Google, cambia `--f-titulos` y `--f-texto` por fuentes del sistema (Georgia / system-ui) y borra los `<link>` de fonts.
- Colores y tipografías: variables CSS de `:root` (de su marca).

Los textos se escriben directamente en el HTML (cada sección lleva un comentario que dice qué va).

## Estructura

1. **Portada** (lo que se ve sin hacer scroll). En el móvil: **promesa (H1), subpromesa y botón. Nada encima**: ni logo, ni etiqueta, ni menú. El logo, si va, abajo del todo o en el pie. Debajo del botón, una línea pequeña («Gratis y sin compromiso», solo si lo es). El vídeo va justo después de la portada en el móvil y al lado en el ordenador.
2. **La idea**: el ángulo en una frase grande.
3. **El problema**: cómo se vende casi siempre (el enemigo).
4. **Cómo trabajas**: las piezas del plan con los nombres del brief, cada una con una línea de para qué sirve. Si tiene ejemplos visuales reales (su tour, un plano 3D que haya hecho, la web de una casa), van aquí marcados «Ejemplo de otra vivienda».
5. **Cómo empieza**: los pasos (valoras → me escribes por WhatsApp → llamada corta → videollamada con tu valoración y tu plan).
6. **Quién soy**: foto y 2-3 frases. Solo datos reales.
7. **Preguntas**: 4-6. Una tiene que ser «¿Me mandas la valoración por escrito?» → «Te la enseño en la videollamada, junto con el plan, porque el precio depende de cómo se lance la casa».
8. **Cierre**: la promesa otra vez y el botón.

Corta si el agente quiere algo más corto: portada + vídeo + cómo empieza + cierre ya funciona.

**Versión larga (la que se quedó en la clase).** Guille pidió una landing de ventas larga y quedó así, con un eje que lo ordena todo: «Primero, el precio. Después, la estrategia para llegar a él. Un precio sin estrategia es solo un deseo.»
portada → franja de datos (solo los del brief) → cómo trabajamos en 3 pasos (precio → estrategia → lanzamiento) → el problema con un gráfico sencillo de bajadas de precio en el portal → las piezas del plan, cada una con su ejemplo visual real → la cifra del brief, si la hay → tabla «el sistema de siempre / un lanzamiento» → cómo empieza → quién soy → preguntas → cierre. Úsala si el agente tiene ejemplos visuales reales; sin ellos, la corta.

## Copy
- H1 = la promesa del brief, tal cual o recortada (≤ 14 palabras; si la promesa es más larga, el H1 lleva lo esencial y la subpromesa el resto). Subpromesa: 1-2 frases con el ángulo.
- Botón = la llamada a la acción del brief, igual en todos los botones.
- Sin cifras fuera del brief. Sin testimonios inventados (la sección no sale si no hay reales).
- Ejemplo real de la clase: H1 «Valora tu casa con el plan para *venderla al precio más alto*.» · Sub: «Tu casa no tiene un precio. Tiene el precio al que puedes venderla.» · Botón «Empieza por valorar tu casa» · «Gratis y sin compromiso».

## Si la landing lleva formulario (embudo 3 o cualquier otro con formulario)

La RIC recoge el formulario de una landing subida en zip, pero solo si cumple sus reglas. Dos caminos:

1. **El formulario de la RIC (recomendado).** El agente lo crea en RIC → Embudos → **Formularios** (elige las preguntas, a qué pipeline va, el botón y el mensaje de gracias) y pulsa «Copiar para mi IA». Te pega ese código: va **tal cual** en lugar del `<form>` de la plantilla. Puedes cambiarle el diseño para que encaje, pero nunca el `data-aio-form`, los `name`, el párrafo `data-aio-gracias` ni los textos de privacidad (son obligatorios). Si quiere otra pregunta, la añade en la RIC y te pasa el código nuevo. Al subir el zip sale «Formulario reconocido».
2. **El de la plantilla (o uno tuyo).** Tiene que ser una etiqueta `<form>` con `name="nombre"`, `name="telefono"` (`type="tel"`) y `name="email"` (`type="email"`), cada campo con su `<label>`, botón `type="submit"`, **sin `action` ni Formspree ni Google Forms ni JavaScript que envíe** (de eso se encarga la RIC) y que al enviar no recargue la página. Sin teléfono ni email, la RIC no crea el contacto. Al subirlo, la RIC lo detecta y ofrece «Guardarlo como formulario» para elegir su pipeline.

En los dos casos: **sin pie legal ni política de privacidad propios**, porque los añade la RIC en el paso «Pie legal». Y prueba de verdad: envía el formulario con tus datos y mira que el contacto aparece en la RIC.

Si no hay formulario (el embudo 4, que manda al valorador), en el paso «Formulario» de la RIC se elige «Sin formulario».

## Revisar y empaquetar

1. Sirve la carpeta (`python3 -m http.server 8000 --directory landing`) y mírala a **375 px** y en escritorio, con la vista de móvil del navegador (en Chrome: clic derecho → Inspeccionar → icono del móvil) o en un móvil de verdad. **No te fíes de una captura de Chrome sin ventana a 375 px**: no baja de unos 500 px de ancho y parece que todo se sale cuando no es así. Comprueba: primera pantalla del móvil = H1 + sub + botón y nada encima; nada se sale por los lados; el vídeo arranca; el botón fijo del móvil aparece al bajar.
2. Comprueba que los botones llevan las UTM: abre `http://localhost:8000/?utm_source=meta&utm_campaign=123` y mira el enlace del botón (tiene que acabar con `?utm_source=meta&utm_campaign=123`).
3. En modo `formulario`: el `<form>` tiene nombre, teléfono y email (la RIC necesita teléfono o email para crear el contacto) y la casilla de privacidad.
4. Empaqueta: `bash <ruta-de-la-skill>/scripts/empaquetar-landing.sh landing` → `landing/landing.zip` con `index.html` en la raíz, sin `.DS_Store` ni archivos de notas. El script avisa si pasa de 30 MB o de 500 archivos (los límites de la RIC).
5. En `NOTAS.md`: qué falta (`URL_VALORADOR`, vídeo, foto) y que, si cambia el vídeo, hay que rehacer el zip.

En la app de Claude, sin terminal: entrega `index.html` con todo dentro (fotos como URL o en `img/`) y explica al agente cómo hacer el zip (seleccionar `index.html` y las carpetas `img` y `video` → Comprimir; **no** comprimir la carpeta que las contiene, porque entonces el `index.html` no queda en la raíz).

## Textos para pegar en la RIC (embudos 1 y 2)

### Valorador (embudo 2)
En la RIC: Embudos → Crear embudo → Valorador. Escribe:
- **Versión:** 3 preguntas (más leads), 6 (equilibrado, la recomendada) u 8 (más cualificados).
- **Titular y subtítulo** de la portada del valorador: la promesa del brief.
- **Textos de la pantalla final** («Solicitud recibida»): qué pasa ahora (te llamo en menos de 24 h; después, videollamada con tu valoración y tu plan).
- **Mensaje de WhatsApp** del botón (≤ 300 caracteres; la RIC añade sola «Mi casa está en …»). El del brief.

### Formulario instantáneo + «Hablemos» (embudo 1)
- **Formulario de Meta:** intro (titular ≤ 60 caracteres + 2-3 líneas con la promesa), preguntas (nombre, teléfono, email + «¿Cuándo quieres vender?»: en menos de 3 meses / 3-6 meses / más de 6 meses / solo quiero saber), política de privacidad (la URL del agente), pantalla final «Ya tengo tus datos» con botón «Último paso: escríbeme por WhatsApp» a su página «Hablemos».
- **Página «Hablemos»** (RIC: Embudos → «Página post-formulario de Meta»): titular, 2-3 líneas de «lo que va a pasar» y el mensaje de WhatsApp. Un solo botón.
