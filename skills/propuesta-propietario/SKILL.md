---
name: propuesta-propietario
description: Úsala cuando un agente inmobiliario necesite la propuesta de venta que comparte en pantalla durante la videollamada (o la visita) con el propietario, justo después del puente («si os ayudara a vender antes de X, ¿tendría sentido trabajar juntos?»). Con las notas del descubrimiento, las fotos de la casa, cómo trabaja y el enlace de su valoración, genera con su marca una página de scroll que sigue el orden que cierra - lo que hemos hablado (con las frases del propietario), el pitch de un minuto, la valoración sin precio con botón a su informe, el plan semana a semana con calendario, anuncios de ejemplo en móviles, el diagrama «todos los caminos llegan a mí», el embudo de compradores y los honorarios detrás de un botón, al final. Incluye un guion oculto (tecla G) con lo que dice el agente en cada bloque y el pequeño «sí» que pide. Disparadores - «propuesta para el propietario», «lo que comparto en la videollamada», «qué enseño después del puente», «la propuesta de venta», «plan de venta para el propietario», «el pitch», «mi pitch de un minuto», «enséñale los honorarios», «cómo presento mis honorarios», «la oferta al propietario», «la página para cerrar la exclusiva», «después del puente», «lo que le enseño al propietario en la llamada».
---

# Propuesta al propietario

**Le das:** tus notas del descubrimiento (con sus frases), las fotos de la casa, cómo trabajas, el enlace de tu valoración y tus honorarios.
**Te devuelve:** una carpeta con `propuesta.html`, la página de scroll que compartes en pantalla, con un guion oculto para ti.
**Cuándo:** en la videollamada, **después del puente** (cuando el propietario ya ha dicho que «sí, tendría sentido trabajar juntos»).

Complementa a `preparar-videollamada` (esa prepara la casa ANTES de la llamada: adelanto, chuleta y presentación). Esta es la **propuesta para cerrar**: corta, en orden y con los honorarios al final.

| Bloque | Qué enseña | El «sí» que pides |
|---|---|---|
| Portada | Foto de su casa, «Plan de venta · dirección» y sus nombres | Que lo ven |
| 01 Lo que hemos hablado | Sus frases textuales + 3-4 tarjetas (motivo, plazo, lo que ha probado, lo que le preocupa) y cifras comprobadas | «Sí, es justo eso» |
| 02 Mi propuesta | Tu pitch de un minuto en 4-6 piezas | «Tiene sentido» |
| 03 La valoración | En qué te basas + botón «Abrir la valoración» a tu informe. **Sin precio** | Al precio (o pacto de bajada) |
| 04 El plan | 6 hitos sobre una línea + calendario por meses; anuncios en móviles; «todos los caminos llegan a mí»; embudo con cifras orientativas | Al plan |
| 05 Honorarios | Un botón. Al pulsarlo, un pop-up con tu % y tu frase | «¿Empezamos?» |
| Siguientes pasos | Hoy, esta semana, en 10 días | — |

Archivos de la skill:
- [plantilla/](plantilla/): `propuesta.html`, `pinta.js`, `sistema.js`, `estilo.css` y `grain.svg` (**no se tocan**) y `datos.js`, la ficha con todos los campos comentados.
- [ejemplos/casa-ejemplo/](ejemplos/casa-ejemplo/): una propuesta completa con datos ficticios. Ábrela (doble clic en `propuesta.html`) y pulsa **G** para ver el guion.
- [referencia/publicar.md](referencia/publicar.md): verla en local y, si quieres, mandarla por enlace **después** de la llamada.

## Reglas (no se negocian)

1. **El precio del inmueble NUNCA sale en la página.** Solo en la valoración, que es un enlace aparte (tu informe o tu herramienta). Ni en titulares, ni en anuncios, ni en el embudo, ni en el guion visible. Si el agente te da el precio, no lo escribas en `datos.js`.
2. **Los honorarios, solo detrás del botón**, al final. Salen en el pop-up (`honorarios`) y en ningún otro sitio de la página.
3. **No inventes datos.** Frases del propietario, cifras, días publicado, competencia, número de agencias o de agentes de su red, servicios, publicidad que paga… Lo que no tengas, **se pregunta o se quita**. Si no colabora con otros agentes, fuera la pieza `red` y cambia la columna de profesionales.
4. **El orden es el que cierra:** pitch → valoración → plan y tiempos → honorarios. Variante válida: pitch → tiempos → valoración → honorarios (`orden: 'plan-antes'`). **Entre bloque y bloque se para y se pide un pequeño «sí»**: está en el guion de cada bloque.
5. **Las fotos son las del propietario** o las de su anuncio. Solo para esta propuesta privada: la página lleva `noindex`. Díselo al agente al entregar.
6. **El embudo son cifras orientativas**, no una promesa. La página lo dice siempre («Cifras orientativas»); no lo quites. No prometas precio ni plazo garantizados.

## Paso 0 · La marca

1. Lee `~/.claude/mi-marca-inmobiliaria.md` y pasa a `marca` en `datos.js`: `nombre`, `agencia`, `telefono`, `email`, `zona`, `color_principal`, `color_secundario`, `color_acento`, `tipografia_titulos`, `tipografia_texto` y `logo`. El usuario de Instagram (sin «@»), a `usuario_redes`.
2. Si no existe, **lanza la skill `mi-marca`** («Antes, configuremos tu marca: son dos minutos y todo saldrá con tu nombre y tus colores»).
3. Si dice «ahora no», pide lo mínimo en un mensaje: nombre, agencia, teléfono, email y un color. Sin tipografías elegidas: Newsreader + Hanken Grotesk.
4. Todo el diseño sale de sus tres colores: el fondo oscuro, del principal; los textos claros y degradados, del secundario; botones, último hito y último paso del embudo, del acento. Si el principal es claro, la plantilla lo oscurece sola. Si el logo es un archivo, cópialo a la carpeta (`logo.png`) y pon `logo: 'logo.png'`; sin logo, sale su nombre.

## Paso 1 · Los datos (pregunta solo lo que falte, en un único mensaje)

- **Del descubrimiento, con sus palabras:** por qué vende, para cuándo, qué ha probado y qué le preocupa. 1-3 frases textuales entre comillas para las tarjetas (`cita`). Nombres de los propietarios y si se les habla de tú o de vosotros.
- **El puente** que hizo el agente («si os ayudara a vender antes de abril, ¿tendría sentido trabajar juntos?»): va a `guion.puente` y su objetivo, a la portada («Vendida <em>antes de abril.</em>»).
- **La casa:** dirección (calle, número, planta y puerta), ciudad, 3 datos para la portada (m², habitaciones, baños) y 4-6 fotos. Si hay link del portal y no puedes abrirlo, pide capturas o las fotos.
- **Cifras comprobadas** (opcional): días publicado, fotos que tiene el anuncio, competencia en la zona, visitas. Solo si las ha mirado.
- **Cómo trabaja de verdad** (el pitch): cuántas casas lleva a la vez (si se limita), plan propio, cómo filtra compradores, si tiene red o colabora con agencias (con **su número real**), si es un solo interlocutor, si acompaña hasta la notaría, si paga la publicidad. Solo lo que haga.
- **El enlace de su valoración** (su informe en la herramienta que use). Sin enlace, el botón no sale: **avísale** y pídeselo.
- **Los honorarios:** el % y cómo lo dice («5 % + IVA, solo si se vende»), qué incluye y sus garantías (si las da).
- **Los tiempos:** el mes objetivo, para los 6 hitos y el calendario.

## Paso 2 · Generar la carpeta

1. Crea `propuesta-<calle>-<aaaa-mm-dd>/` junto a donde trabaja el agente.
2. Copia dentro, de `plantilla/`: `propuesta.html`, `pinta.js`, `sistema.js`, `estilo.css` y `grain.svg`. Crea `fotos/` con las fotos (nombres sencillos: `salon.jpg`…). Fotos de más de 500 KB: redúcelas (`sips -Z 1600 -s formatOptions 70 foto.jpg` en Mac).
3. Escribe `datos.js` tomando como modelo `ejemplos/casa-ejemplo/datos.js`, campo a campo (la lista completa, comentada, está en `plantilla/datos.js`):
   - `orden`: `'valoracion-antes'` (defecto) o `'plan-antes'`. Renumera solo los bloques y el índice.
   - `casa.fotos`: el orden importa. 0 = foto grande de la portada, 1 = anuncio de foto, 2 = reel, 3 = página de la casa. La tira «Las fotos» enseña las 6 primeras.
   - `hablado.tarjetas`: 3-4, con `cita` solo si son sus palabras textuales. `hablado.cifras`: solo datos comprobados; `numero` como número cuenta solo al aparecer.
   - `propuesta.piezas`: 4-6, cada una con lo que hace de verdad. `propuesta.numero` solo si de verdad limita cuántas casas lleva.
   - `valoracion.enlace`: la URL de su informe. `valoracion.web`: el texto de la barra del navegador (por defecto, el dominio).
   - `plan.hitos`: exactamente 6, textos de 2-3 palabras. `plan.carriles`: `desde`/`hasta` en % del ancho del calendario (0-100). **Minimalista: nada de párrafos.**
   - `anuncios`: textos para **compradores**, con datos reales y **sin precio**. Quita la pieza que no haga (`red` si no colabora). `anuncios: false` quita la sección.
   - `difusion`: 3 + 3 nodos. A la derecha, solo canales que tenga.
   - `embudo.filas`: 6-7 escalones, el último «Vendida · 1». `embudo.cifras`: nada en euros.
   - `honorarios`: `porcentaje`, `sufijo`, `frase`, `incluye` (lo que hace de verdad) y `sellos` (opcional). `subtitulo` solo si es verdad («Y solo si vuestra casa se vende»).
   - `guion`: el texto exacto de cada bloque (`portada`, `hablado`, `propuesta`, `valoracion`, `plan`, `honorarios`; también valen `anuncios`, `difusion`, `embudo` y `empezamos`). Con sus nombres, sus palabras del descubrimiento y su objetivo; las acotaciones, en `<b>[…]</b>`; y el pequeño «sí» en `si`. En la valoración, el precio va como `[el precio de tu informe]`: **nunca la cifra**.
4. Los textos admiten `<em>…</em>` (palabra destacada) y `<b>…</b>`. No toques `propuesta.html`, `pinta.js`, `sistema.js` ni `estilo.css`.

## Paso 3 · Revisar y entregar

1. Abre `propuesta.html` (doble clic vale: no necesita servidor) y recórrela entera, en escritorio y a **390 px** de ancho:
   - Todo aparece al hacer scroll (nada se queda invisible) y nada se sale por los lados.
   - La línea de los 6 hitos se dibuja y el último va en el color de acento; el calendario se ve entero.
   - Los anuncios: fotos bien encuadradas y **sin precio**.
   - El diagrama «todos los caminos llegan a mí» se anima; en móvil se apila.
   - El embudo dice «Cifras orientativas».
   - **Honorarios:** el botón abre el pop-up; se cierra con ✕, con clic fuera y con Escape, y la página vuelve a hacer scroll.
   - **G** enseña el guion debajo de cada bloque y los consejos para compartir pantalla arriba; otra **G** lo esconde.
   - El botón «Abrir la valoración» abre su informe. Si no hay enlace, no sale (y con el guion aparece el aviso).
   - Busca «€» en la página: no puede salir ningún importe fuera del pop-up. La consola avisa si encuentra uno.
   - No queda ningún texto entre [corchetes].
2. Entrégale:
   - `propuesta.html` para abrir en la llamada (pestaña ya cargada, con el guion apagado).
   - Cómo usarla: comparte **la pestaña**, no la pantalla; G para el guion antes de compartir; un bloque, una pregunta, un «sí».
   - **Lo que falta** (lo que has quitado por no tenerlo), en una lista corta.
   - Si has usado fotos del portal, el aviso de la regla 5.
3. Si después de la llamada quiere mandarla, sigue [referencia/publicar.md](referencia/publicar.md) y **quita antes el bloque `guion`** de `datos.js`.

## Modo app de Claude (sin terminal)

No puedes copiar carpetas. Si no existe `~/.claude/mi-marca-inmobiliaria.md`, busca `mi-marca-inmobiliaria.md` en el conocimiento del Proyecto o adjunto al chat; si tampoco está, lanza `mi-marca`. Genera **un solo** `propuesta.html` con todo dentro: sustituye `<link rel="stylesheet" href="estilo.css">` por `<style>` con su contenido (cambia `url('grain.svg')` por el SVG en línea como `url("data:image/svg+xml;utf8,…")` o quita la regla `.grain`) y los tres `<script src>` (`datos.js`, `pinta.js`, `sistema.js`) por su contenido, en ese orden. Las fotos, como URL públicas o adjuntas junto al HTML en una carpeta `fotos/`. Entrégalo como archivo para descargar.

## Comprobaciones antes de entregar

- [ ] Marca del agente aplicada (colores, tipografías, nombre o logo en la barra). Nada de otra marca.
- [ ] Ninguna cifra en € fuera del pop-up de honorarios. El precio, solo en la valoración enlazada.
- [ ] Honorarios solo en el pop-up, que abre y cierra bien (✕, clic fuera, Escape).
- [ ] Ningún dato inventado: frases textuales, cifras comprobadas, red con su número real; lo que falta, quitado y apuntado.
- [ ] Orden correcto (`valoracion-antes` o `plan-antes`) y un «sí» en el guion de cada bloque.
- [ ] Enlace de la valoración puesto (o aviso al agente).
- [ ] Se ve bien a 390 px, sin desbordes; todo aparece al hacer scroll.
- [ ] El embudo dice «Cifras orientativas».
- [ ] La página lleva `noindex` y las fotos son del propietario o de su anuncio.
