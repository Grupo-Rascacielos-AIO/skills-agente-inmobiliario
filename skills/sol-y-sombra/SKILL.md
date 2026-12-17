---
name: sol-y-sombra
description: Simulador de sol de una vivienda a partir de su plano. Levanta la casa en 3D con paredes, ventanas y techo reales, coloca el sol de verdad según la ciudad, la orientación, la planta y la fecha, y enseña con un play cómo entra el sol por las ventanas y por dónde da en la terraza a lo largo del día. Calcula las horas de sol directo de cada estancia y terraza (invierno, verano y el día que se elija), escribe el resumen para el comprador y graba un vídeo vertical u horizontal del día entero con la marca del agente para mandarlo por WhatsApp. Úsala siempre que el agente diga «horas de sol», «¿cuántas horas de sol tiene?», «dónde da el sol», «¿le da el sol a la terraza?», «¿le da el sol al salón?», «simulador de sol», «orientación de la casa», «¿qué orientación tiene?», «sol y sombra», «el comprador pregunta por la luz», «¿es luminoso?», «vídeo del sol en la casa», «enséñale al comprador por dónde entra el sol», o cuando un comprador (también extranjero) pregunte por la luz, la orientación o el sol de un piso, ático o casa. Reutiliza el trazado de la skill plano-3d.
---

# Sol y sombra · por dónde entra el sol, hora a hora

Resultado: una página web con la vivienda en 3D vista desde arriba. El agente (o el comprador) le da al **▶** y el
día pasa en 20 segundos: el sol sale, avanza y se pone en su sitio real, y se ve en qué estancias entra y por dónde
da en la terraza. Debajo, una tabla con las **horas de sol de cada estancia** en invierno, en verano y el día elegido,
y un **resumen para el comprador** listo para copiar. Con un botón se graba un **vídeo** del día entero (vertical
para WhatsApp y reels u horizontal) con la hora sobreimpresa y la marca del agente.

Funciona en ordenador y en móvil, sin instalar nada ni pagar nada: three.js desde un CDN con versión fija.

## Archivos
| Archivo | Qué es |
|---|---|
| `motor/sol-y-sombra.js` | El motor: cálculo del sol, escena 3D, controles, tabla de horas y vídeo. **No se toca por vivienda.** |
| `plantilla/index.html` | La página. Se copia tal cual a la carpeta de la vivienda. |
| `plantilla/sol-data.js` | Ficha vacía con los datos del sol (ubicación, norte, planta, entorno, marca). |
| `motor/vendor/OrbitControls.js` | La pieza de three.js para girar la escena (r128, licencia MIT). Se copia con el motor. |
| `herramientas/montar_html.py` | Junta todo en **un solo HTML** para enseñarlo en el chat o subirlo a una web. Solo Python 3. |
| `ejemplo/` | Ático **ficticio** con terraza en una ciudad de ejemplo con la latitud de Valencia: `plano-data.js`, `sol-data.js` e `index.html`. |

El plano va en un `plano-data.js` con **el mismo formato de la skill `plano-3d`** (paredes, ventanas, suelos,
etiquetas, en píxeles del plano). Los muebles, si los hay, se ignoran.

## Qué necesito del agente
1. **El plano** de la vivienda (imagen, PDF o captura del portal). Si ya se hizo el plano 3D, su `plano-data.js` vale tal cual.
2. **La dirección** o, como mínimo, la ciudad y la calle (para la latitud, la longitud y la orientación).
3. **La planta** (bajo, 1.º, 2.º… ático) y, si lo sabe, si hay **edificios altos enfrente** o montañas cerca.
4. Si tiene terraza o balcón: **si la barandilla es de obra o de cristal**.
5. Opcional: su **marca** (`~/.claude/mi-marca-inmobiliaria.md`) para los colores, el nombre y el logo del vídeo.

## Flujo (15-30 minutos por vivienda)

### 1 · Preparar la carpeta
Crear una carpeta para la vivienda y copiar dentro `plantilla/index.html`, `plantilla/sol-data.js`,
`motor/sol-y-sombra.js` y `motor/vendor/OrbitControls.js`. Cambiar el `<title>` del `index.html`.

### 2 · El trazado del plano (`plano-data.js`)
- **Si ya existe** el plano 3D de esta vivienda: copiar su `plano-data.js` a la carpeta, sin tocarlo.
- **Si no existe**: trazarlo siguiendo los pasos 1 a 4 de la skill `plano-3d` (calibrar la escala `px`, el centro
  `cx`, `cz`, paredes, ventanas, suelos y etiquetas; los muebles no hacen falta). Comprobarlo con su
  `herramientas/comprobar_trazado.py` (sin servidor).
- Para el sol importa sobre todo:
  - **Cada ventana en su sitio y con su ancho.** Un tramo es pared o ventana, nunca las dos cosas.
  - **Un suelo por estancia con su etiqueta encima** (el nombre de la etiqueta es el de la tabla). Los suelos sin
    etiqueta (pasillos) se pintan pero no salen en la tabla.
  - **La terraza o el balcón** también es un suelo con su etiqueta: «Terraza», «Balcón», «Patio», «Jardín» o
    «Solárium» se detectan solos como exteriores (sin techo). Si se llama de otra forma, ponerla en `exteriores`.
  - Si la terraza no está dibujada en el plano, añadirla a mano (suelo + etiqueta) fuera de las paredes, como en
    el ejemplo, y convertir en ventana el tramo de pared de la puerta-ventana.

### 3 · Los datos del sol (`sol-data.js`)
- **`lat`, `lon`**: Claude los saca de la dirección o de la ciudad (grados decimales; el oeste en negativo:
  Madrid 40.42, -3.70). Basta con la ciudad: dos calles más allá no cambian nada.
- **`huso`**: 1 en la Península y Baleares, 0 en Canarias. `horarioVerano: true` aplica el cambio de hora de la UE
  (último domingo de marzo y de octubre), así que las horas salen como las del reloj de casa.
- **`norte`**: hacia dónde apunta el norte **en el plano**, en grados y en el sentido de las agujas del reloj:
  0 = arriba, 90 = derecha, 180 = abajo, -90 = izquierda. Es el dato que más importa. Cómo sacarlo:
  1. **Si el plano tiene flecha de norte**: medir su ángulo respecto a la vertical del dibujo.
  2. **Si no**: buscar la dirección en el mapa con vista satélite (con el norte arriba), localizar el edificio y la
     fachada de la terraza o del salón, y ver hacia dónde mira. Si en el plano esa fachada está a la izquierda
     (mira a 270°) y en el mapa mira al suroeste (225°), entonces `norte = 270 − 225 = 45`.
     Fórmula: **`norte` = dirección de la fachada en el plano − dirección real de la fachada** (en grados:
     norte 0, este 90, sur 180, oeste 270; plano: arriba 0, derecha 90, abajo 180, izquierda 270).
  3. **Si el agente está en la casa**: que abra la brújula del móvil delante de la ventana del salón, mirando hacia
     fuera, y diga los grados. Misma fórmula.
  4. **Comprobar** siempre al abrir la página: la flecha roja de la brújula tiene que señalar el norte del plano, y
     el 21 de diciembre a mediodía el sol tiene que venir del **sur** (lo pone en el recuadro de la hora).
- **`planta`** y `alturaPlanta` (3 m): la altura del suelo del piso sobre la calle, para las sombras de los vecinos.
- **`alturaParedes` 2,6 · `antepecho` 0,9 · `dintel` 2,1**: medidas normales de un piso; cambiarlas si se saben.
- **`balconeras`**: las ventanas que llegan al suelo (puertas-ventana a terraza o balcón). Copiar aquí el mismo
  rectángulo que tienen en `ventanas`. Sin esto, el sol entra por ellas como por una ventana normal (desde 0,9 m).
- **`puertas`**: la **puerta de entrada** al piso y cualquier hueco de pared exterior que no sea ventana. Si no se
  cierra aquí, el sol se cuela por el hueco del rellano.
- **`barandillas`**: el borde de terrazas y balcones, `[x1, y1, x2, y2, altura del murete de obra]`. Sin altura =
  murete de 1 m; `0.3` = murete de 30 cm con cristal encima; `0` = todo cristal. Un murete de obra de 1 m da mucha
  sombra en invierno: preguntar al agente cómo es.
- **`entorno`** (opcional): edificios o muros vecinos que pueden quitar sol, como cajas
  `[x1, y1, x2, y2, altura total en metros desde la calle, 'nombre']` en píxeles del plano (pueden quedar fuera del
  dibujo: con `px: 100`, 10 m son 1000 px). Sacar la distancia del mapa y la altura de las plantas (3 m por planta).
  Solo los que estén a menos de 50 m y sean más altos que el piso.
- **`horizonte`** (opcional): montañas lejanas, `[desde acimut, hasta acimut, altura en grados]`.
  Ej.: `[[250, 290, 4]]` = una sierra al oeste que tapa el sol cuando está a menos de 4°.
- **`fecha`**: vacío = hoy. **`marca`**: ver paso 4.

### 4 · La marca del agente
Leer `~/.claude/mi-marca-inmobiliaria.md` y rellenar `marca`: `nombre`, `agencia`, `telefono`,
`colorPrincipal` (← `color_principal`), `colorAcento` (← `color_acento`), `fuenteTitulos` y `fuenteTexto`
(← `tipografia_titulos` y `tipografia_texto`; si son de Google Fonts, añadir su `<link>` en el `<head>` del
`index.html`) y `logo`. **El logo se copia a la carpeta** (`logo.png`) y se pone la ruta relativa: si viene de
otra web, el navegador no deja meterlo en el vídeo. Si no hay archivo de marca, dejarlo vacío (sale sin marca):
**no lanzar `mi-marca` ni pedirla** para esto (como mucho, sugerirla al final).

### 5 · Abrir y revisar
Lo más fácil: montarla en **un solo HTML**, que se abre con doble clic y se ve en el chat de Claude:
```
python3 <carpeta-de-la-skill>/herramientas/montar_html.py <carpeta-de-la-vivienda> sol.html --titulo "Ático en la calle Mayor"
```
Mete dentro el motor, la pieza de three.js, los datos y el logo (si es un archivo de la carpeta). Solo carga de
fuera `three.min.js` desde cdnjs, que la vista previa de Claude permite. **No cambies esos `<script>`**: si se
carga algo de otro sitio, en el chat sale en blanco.

O servir la carpeta en local (no vale abrir su `index.html` con doble clic) y abrir la página:
```
cd <carpeta-de-la-vivienda>
python3 -m http.server 8765        # o: npx serve
http://localhost:8765/
```
La página acepta parámetros para ir directa a un momento: `?fecha=2026-12-21&hora=16:30&vista=arriba`
(`vista`: `angulo`, `arriba` o `baja`; `&play=1` arranca el día solo).

Revisar antes de enseñarlo:
1. **La brújula** señala el norte correcto y a mediodía del 21 de diciembre el sol viene del sur.
2. **Darle al ▶** en verano y en invierno: el sol entra por las ventanas que tocan (las del sur casi todo el día,
   las del este por la mañana, las del oeste por la tarde, las del norte casi nunca) y nunca por una pared.
3. **La tabla** tiene sentido: una terraza al oeste con sol de tarde, un dormitorio al norte sin sol en invierno…
   Si una estancia sin ventanas tiene sol, falta cerrar una puerta en `puertas` o hay un hueco en las paredes.
4. A 375 px de ancho (móvil) también se ve y se puede girar con el dedo. Consola sin errores.

### 6 · El vídeo para el comprador
Botón **● Grabar 9:16** (WhatsApp, Stories, reels) o **● Grabar 16:9** (email, YouTube). Antes, elegir el día
(por ejemplo 21 de diciembre, que es el peor) y la vista (Desde arriba se entiende mejor). Pasa el día entero en
20 segundos (`duracionVideo`), con la hora grande, la brújula, las estancias con sol y la marca del agente, y se
descarga solo. Chrome y Edge lo guardan en **MP4**; otros navegadores en **WebM**. Para pasar un WebM a MP4 (si
tiene ffmpeg instalado):
```
ffmpeg -i sol.webm -c:v libx264 -pix_fmt yuv420p sol.mp4
```
Sin ffmpeg, WhatsApp y la mayoría de móviles también reproducen el MP4 de Chrome directamente.
En el móvil la grabación puede no estar disponible (depende del navegador): grabar desde el ordenador.

### 7 · Mandarlo al comprador
- **El vídeo**: es lo más cómodo para el comprador. Junto con el texto de «Copiar el resumen».
- **La página interactiva**: para que la abra él, hay que subirla a internet. La forma más sencilla es arrastrar una
  carpeta con el HTML del paso 5 renombrado a `index.html` (o la carpeta de la vivienda entera, con `index.html`,
  `plano-data.js`, `sol-data.js`, `sol-y-sombra.js`, `OrbitControls.js` y el logo) a
  **Netlify Drop** (app.netlify.com/drop) o subirla a **Vercel** con su panel o con `npx vercel` desde la carpeta.
  Da un enlace público para mandar por WhatsApp. Si no se quiere publicar, enseñarla en local en la visita o en la
  videollamada compartiendo pantalla.
- **Siempre avisar** al agente (y que lo diga al comprador) de que **es una simulación orientativa del sol directo**:
  no tiene en cuenta las nubes, los árboles, los toldos ni los edificios que no se hayan dibujado en `entorno`, y
  las horas dependen de que el plano y la orientación estén bien. No sustituye a visitar la casa a distintas horas.

## Cómo calcula
- **Sol**: algoritmo de la NOAA (posición del sol con ±1 minuto de error en España) con la latitud, la longitud, la
  fecha, la hora y el horario de verano. Ejemplo de control: en Valencia (39,47° N) el sol sube a 74° el 21 de
  junio y a 27° el 21 de diciembre.
- **Casa**: paredes a 2,6 m, ventanas con antepecho a 0,9 m y dintel a 2,1 m, techo que da sombra pero no se ve,
  suelos claros para que la mancha de sol se vea bien.
- **Horas de sol**: cada 10 minutos entre el amanecer y el anochecer se lanza un rayo hacia el sol desde una
  rejilla de puntos del suelo de cada estancia (uno cada 40 cm) contra paredes, techo, barandillas y entorno.
  Una estancia «tiene sol» cuando le da a un trozo razonable del suelo (3 % de la superficie o 0,25 m²).
  La tabla compara el día elegido con el 21 de diciembre (el día más corto) y el 21 de junio (el más largo).

## Errores típicos (no repetir)
- **El norte al revés** (180° de error): las estancias al sur salen sin sol. Comprobar siempre con el sol de
  mediodía de invierno, que viene del sur.
- **Confundir hacia dónde mira la fachada con el lado del plano**: la ventana de la izquierda del plano mira a la
  izquierda (270° en el plano), no a donde apunta la flecha del norte.
- **La puerta de entrada abierta**: el sol entra por el rellano y el recibidor sale con sol. Ponerla en `puertas`.
- **Puertas-ventana sin `balconeras`**: el sol entra desde 0,9 m y la mancha en el suelo sale más pequeña.
- **Barandilla de cristal dibujada como murete de 1 m**: la terraza sale a la sombra en invierno sin estarlo.
- **Terraza con otro nombre** («Porche», «Galería»): no se detecta como exterior y le pone techo. Añadirla en
  `exteriores` (o dejarla con techo si de verdad está cubierta).
- **Estancia en L con dos suelos**: el que no lleva la etiqueta no cuenta. Unirlos con `estancias: { 'Salón': [0, 1] }`
  (número de orden de cada suelo en `suelos`, empezando por 0).
- **Logo de otra web**: no sale en el vídeo. Copiarlo a la carpeta.
- **Abrir el `index.html` con doble clic**: algunos navegadores no cargan los datos. Servirlo siempre en local.
- **Caché**: al cambiar los datos de una página ya publicada, subir el número de `?v=1` en los `<script>`.

## En la app de Claude (sin terminal)
Hace falta «Ejecución de código y creación de archivos» activada. La marca: si no existe
`~/.claude/mi-marca-inmobiliaria.md`, buscar `mi-marca-inmobiliaria.md` en el conocimiento del Proyecto o adjunto
al chat; si tampoco está, seguir sin marca (no lanzar `mi-marca`). Montar la página con `herramientas/montar_html.py`
(paso 5), **enseñarla en el chat** y darla para **descargar**. Para publicarla, Netlify Drop: entrar en
app.netlify.com/drop y arrastrar una carpeta con ese HTML llamado `index.html`. El vídeo lo graba el agente desde la
página publicada o abierta en su navegador, con el botón **● Grabar** (dentro del chat puede no estar disponible).
Si no puede abrir el enlace del portal, pedirle la imagen del plano y la dirección.
