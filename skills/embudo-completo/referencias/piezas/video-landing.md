# Pieza 2 · Vídeo de la landing (guion)

Entrega en `video-landing/`: `guion.md`. Solo en el embudo 4 (y opcional en el 1 y el 3).

Es el vídeo que el propietario ve en la landing antes de pulsar el botón. Tiene que hacer que llegue al valorador queriendo el plan, no solo la cifra.

## Formato
- **2-3 minutos**, unas 350-450 palabras. Más largo, no lo terminan.
- Lo graba el agente a cámara (teleprompter) o se monta con su voz sobre imágenes. Pregúntale. Si no quiere salir ni poner su voz, que lo diga: hay landing sin vídeo (la plantilla lo permite) y el embudo funciona igual, peor.
- Entre corchetes, el rótulo que sale en pantalla en ese momento (no se lee): `[TOUR VIRTUAL]`.
- Números en cifras. Frases de una línea. Una idea por frase.
- 16:9 para la landing en ordenador; si va a grabarlo con el móvil, en vertical también vale (la plantilla se adapta sola).

## Estructura (la de la clase)

| Bloque | Tiempo | Qué hace |
|---|---|---|
| 1. Gancho | 0:00-0:30 | Una pregunta que el propietario ya se hace + el giro del ángulo. Quién eres, en una frase, y por qué escuchar 2 minutos. |
| 2. El enemigo | 0:30-1:05 | Cómo se vende casi siempre, contado como una escena que reconoce (fotos con el móvil, portal, cartel, curiosos, bajar el precio). |
| 3. La idea | 1:05-1:55 | Cómo lo haces tú, pieza a pieza, con los nombres del brief. Una frase por pieza, cada una con su rótulo. Qué consigue eso (sin cifras que no estén en el brief). |
| 4. Llamada a la acción | 1:55-2:40 | El primer paso es sencillo: el botón de debajo, qué va a pedir el valorador, qué se lleva. **Y que al terminar te escriba por WhatsApp** («así confirmamos tus datos y preparamos tu plan antes de llamarte»). Repetir la llamada a la acción al final. |

**Ejemplo real (gancho de la clase):**
> Si vas a vender tu casa, te voy a hacer una pregunta.
> ¿Cuánto vale?
> [¿CUÁNTO VALE TU CASA?]
> Seguramente tienes una cifra en la cabeza. La del vecino, la del portal, la que te dijo alguien en una inmobiliaria.
> Esa cifra importa menos de lo que crees.
> Porque tu casa no tiene un precio.
> Tiene el precio al que puedes venderla.
> [TIENE EL PRECIO AL QUE **PUEDES** VENDERLA]
> Soy [nombre], de [agencia], y en 2 minutos te explico la diferencia.

**Ejemplo real (cierre):**
> Debajo de este vídeo tienes un botón: «Empieza por valorar tu casa».
> Pones la dirección y contestas un par de preguntas sobre tu casa.
> Te llevas tu valoración con el plan para venderla al precio más alto.
> Y cuando termines, te aparece un botón para escribirme por WhatsApp.
> Escríbeme. Así confirmo tus datos y preparo tu plan antes de llamarte.
> Dale al botón. Empieza por valorar tu casa.

## Reglas
- La valoración no se promete por escrito: «te llevas tu valoración con el plan» = te la enseño en la videollamada. No digas «te llega al momento».
- Sin cifras fuera del brief. Sin «el mejor», sin plazos garantizados.
- Añade al final del `guion.md`: duración estimada, lista de rótulos y, si se monta sobre imágenes, qué imagen va en cada bloque (fotos reales de sus casas, su tour, su plano 3D…).

## Montaje (si se hace con su voz sobre imágenes)
Lo que aprendimos en la clase: la primera versión, oscura y con pocos cambios, Guille la tiró («muy oscuro, más ritmo, más currado, recursos reales»). La buena:
- Fondo claro y algo nuevo en pantalla cada 1-2 segundos.
- **Recursos reales del agente**: el paseo o las fotos de una casa suya, su tour 360° y su plano 3D grabados en pantalla, la web de una casa, su landing en el móvil, las pantallas de su valorador. Nada inventado.
- Los rótulos del guion encima, en sus colores.
- Sin música sin licencia y sin pantalla final: acaba con la última palabra.
- Si usa voz clonada, que sea la suya y con su permiso.

## Después
Cuando el vídeo exista, va en `landing/video/vsl.mp4` con una copia ligera para la web (en la clase: 1280 px, 9 MB frente a los 47 MB del original) y su póster:
```
ffmpeg -y -i bruto.mp4 -vf "scale=1280:-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart landing/video/vsl.mp4
ffmpeg -y -ss 3 -i bruto.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 3 landing/img/poster.jpg
```
Después rehaz el zip (`empaquetar-landing.sh`). Si un anuncio enseña la landing en el móvil, recaptúralo con el vídeo ya puesto. Otra opción: subirlo a YouTube (oculto) y poner el enlace en la landing.
