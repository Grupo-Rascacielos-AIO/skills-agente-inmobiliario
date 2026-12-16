# Pieza 1 · Anuncios

Entrega en `anuncios/`: `anuncios.md` (copys, guiones, ideas de diseño, campaña y UTM) y `foto/` con los PNG.

**Orden, y no se salta:** primero los 3 copys → el agente los revisa → los guiones a cámara → las 3-5 ideas de diseño → los PNG. Lo que no valga se cambia antes de pasar a la siguiente parte: un diseño sobre un copy que no gusta es trabajo tirado.

## 1 · Tres copys de Meta

Los tres con la **misma promesa y la misma llamada a la acción del brief**, pero cada uno le habla a un momento distinto del propietario. Así en Meta se ve cuál trae leads más decididos.

| Copy | Gancho | A quién |
|---|---|---|
| A | Pregunta de situación | Al que va a vender |
| B | La herida | Al que ya está en venta y no vende |
| C | El contraste (dos caminos) | Al que compara |

Cada copy:
- **Texto principal:** la primera línea es el gancho (es lo único que se ve antes de «ver más»). 5-7 párrafos de 1-3 frases. Acaba con la llamada a la acción del brief + «aquí abajo».
- **Titular:** ≤ 27 caracteres para que no se corte en el feed de Facebook (si es más largo, da una alternativa corta). Cuenta los caracteres y ponlos.
- **Descripción:** ≤ 30 caracteres (la promesa resumida; «Gratis y sin compromiso» si lo es).
- **Botón de Meta:** «Más información» si va a una landing con vídeo; «Obtener presupuesto» o «Más información» si va al valorador; «Registrarte» solo si el destino es un formulario.

Nunca «¿Cuánto vale tu casa?» a secas: trae curiosos. Siempre con lo que se lleva además de la cifra (el plan, la estrategia, el informe…).

**Ejemplo real (copy A de la clase, sin las cifras de la agencia):**
> ¿Vas a vender tu casa? Antes de ponerle precio, piensa en esto.
>
> La misma casa se puede vender por precios muy distintos. Depende de cómo la lances.
>
> Si la subes a un portal y pones un cartel, la vendes al precio que salga. Si la lanzas bien, con tour virtual, plano en 3D, una página solo para tu casa y publicidad dirigida a compradores, la ve mucha más gente. Y cuando hay más compradores interesados, eres tú quien pone el precio.
>
> El primer paso es saber cuánto vale hoy y hasta dónde puede llegar. Te doy la valoración con el plan para venderla al precio más alto.
>
> Empieza por valorar tu casa aquí abajo.
>
> Titular: Tu casa puede valer más (23) · Descripción: Valoración con plan de venta

## 2 · Guiones a cámara (20-40 s)

Solo si el agente va a grabar (si no lo dijo en el paso 1, pregúntalo; si dijo «anuncios en foto», sáltalo sin preguntar). Tres, uno por copy.
- 9:16. La primera frase es el gancho, mirando a cámara, sin «hola» ni presentarse.
- 60-95 palabras. Números en cifras (para el teleprompter).
- Rótulos entre corchetes `[ASÍ SE LANZA UNA CASA]`, que vayan entre el 14 % y el 65 % del alto (lo de abajo lo tapa Instagram).
- Qué se ve en el primer segundo (gesto, objeto real, rótulo).
- 2 ganchos alternativos por guion para probar.
- Acaba con la llamada a la acción + «toca aquí abajo».

Si no va a grabar, sáltalo y dilo: los diseños en foto bastan para empezar.

## 3 · Ideas de diseño (3-5, distintas de verdad)

Cada idea es otra composición y otro tipo de imagen, no el mismo diseño con otro texto. Para cada una: la imagen, el texto que va encima (gancho, línea de apoyo, botón dibujado), cómo se coloca en 4:5 y en 9:16 y con qué copy va.

Las cinco de la plantilla [plantillas/anuncios/disenos.html](../../plantillas/anuncios/disenos.html) (las de la clase, adaptables a cualquier ángulo):
1. **La pregunta tachada** (solo tipografía): la pregunta de siempre tachada y debajo, más grande, la buena. La favorita de Guille y la más barata.
2. **Caja de gancho con la foto del agente**: el agente grande, de cintura para arriba, y el gancho en una caja.
3. **Foto partida**: la misma foto en dos mitades, apagada (lo de siempre) y cálida (lo tuyo), con etiquetas.
4. **Las piezas desplegadas**: un móvil con la web de una casa y alrededor las piezas del método con rótulos.
5. **Lista de pasos**: el método en 3-4 pasos numerados, grande.

En la clase se descartó una conversación de WhatsApp dibujada («no funciona»). El anuncio que enseña la landing en el móvil se rehízo cuando la landing ya tenía el vídeo: no publiques una captura con «Vídeo en preparación».

Reglas de diseño:
- Lo más grande es el gancho, no el logo. Sin barra de marca arriba.
- Fotos reales del agente o de sus casas. Si no tiene, diseños de solo tipografía (1 y 5). **No generes con IA personas que parezcan el agente ni casas que no existen** presentadas como suyas.
- 4:5 a 1440 × 1800 y 9:16 a 1440 × 2560. En 9:16, texto y botón entre el 14 % y el 65 % del alto y a un 6 % de los lados; en 4:5, lo importante en el cuadrado central (10 % libre arriba y abajo).
- Ningún dato que no esté en el brief.

## 4 · Los PNG

1. Copia `plantillas/anuncios/disenos.html` a `anuncios/foto/` y rellena el bloque `ANUNCIOS` y `MARCA` de arriba (textos de cada diseño, colores, tipografías, fotos). Si la foto corta la cara o el gancho la tapa, mueve el encuadre con `posicion` en ese diseño (`"left top"`, `"center 20%"`…).
2. Ábrelo en el navegador para revisar: `disenos.html?guias=1` pinta las zonas que tapa Meta.
3. Saca los PNG: `bash <ruta-de-la-skill>/scripts/capturar-anuncios.sh anuncios/foto` → `anuncios/foto/salida/<n>-<nombre>-4x5.png` y `-9x16.png`.
4. **Mira cada PNG** antes de darlo por bueno: que el texto no se corte, que se lea sobre la foto y que nada importante caiga en las zonas tapadas.

En la app de Claude, sin terminal: entrega `disenos.html` relleno y que el agente haga la captura desde el navegador (cada diseño se ve solo con `?n=1&f=4x5`).

## 5 · Campaña y UTM

- **Nombre de campaña:** `<EMBUDO> - <ZONA> - VIVIENDA` (lo que propone la RIC). `<EMBUDO>` es donde se crea el lead: `VALORADOR` en los embudos 2 y 4 (en el 4 el lead nace en el valorador, como en la clase: `VALORADOR - ESPAÑA - VIVIENDA`), `FORMULARIO` en el 1 y `REGISTRO` en el 3. Ejemplo: `VALORADOR - SEVILLA - VIVIENDA`.
- **Conjunto:** `<Zona> · Todos los anuncios` (uno solo con todos los anuncios para empezar).
- **Anuncios:** `<copy>-<pieza>`: `A-FOTO1`, `B-FOTO2`, `C-VIDEO-C`. Cada anuncio lleva los dos formatos dentro (4:5 para el feed y 9:16 para historias y reels, con «personalizar por ubicación»).
- **Objetivo:** clientes potenciales · conversión en «Sitio web» · evento Lead.
- **Parámetros de URL** (en cada anuncio, no en el enlace):

```
utm_source=meta&utm_medium=paid&utm_campaign={{campaign.id}}&utm_term={{adset.id}}&utm_content={{ad.id}}
```

- Meta puede pedir la **categoría especial de Vivienda**: con ella no se segmenta por edad, sexo ni código postal. Avisa al agente.
- Sin exclusiones de públicos para empezar.
