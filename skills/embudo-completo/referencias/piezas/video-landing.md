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

## Después
Cuando el vídeo exista, va en `landing/video/vsl.mp4` (H.264 + AAC, menos de 25 MB para que el zip no pase de 30 MB). Si pesa más: `ffmpeg -i bruto.mp4 -vf "scale=-2:720" -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 96k -movflags +faststart vsl.mp4`. O súbelo a YouTube (oculto) y pon el enlace en la landing.
