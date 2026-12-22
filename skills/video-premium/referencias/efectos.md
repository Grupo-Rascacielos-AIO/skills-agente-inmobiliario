# Los efectos de `montar_premium.py`

Todos llevan `tipo`, `i` (segundo en que entra) y casi todos `f` (segundo en que sale). `x` e `y` van de 0 a 1 (0,5 = centro).
Cada uno trae su sonido; con `"sonido": false` entra callado.

| Efecto | Qué se ve | Cuándo | Opciones |
|---|---|---|---|
| `color` | Todo en gris oscuro menos la persona; en `golpe` el color sale de ella y llena la pantalla | Arranque. Máximo uno por vídeo | `golpe` (segundo), `luz` (0,42) |
| `palabra` | Palabra gigante DETRÁS de la persona, con una línea pequeña encima | La palabra clave de la frase | `texto`, `arriba`, `y`, `ancho` (0,94), `letra` (`serif` o `gruesa`), `color`, `halo` |
| `fichas` | 2-4 fotos que salen de su espalda y se abren a los lados | «como este», «tiene…», «mira» | `fotos`: lista de `{"foto","texto"}`, `ancho` (0,40) |
| `contador` | Número enorme que corre y frena, delante | Metros, minutos, dormitorios | `de`, `a`, `corre` (0,55), `antes`, `despues`, `arriba`, `abajo`, `tam` |
| `ruta` | Tarjeta de cristal con el recorrido y un ✓ en cada sitio al nombrarlo | «a 5 minutos de…» | `origen`, `paradas`: `{"texto","en","dato"}`, `y` |
| `pildora` | Etiqueta de cristal con icono, abajo | Dónde es, qué estancia es | `texto`, `icono` (`pin`, `casa`, `ok`) |
| `anillo` | Aro de luz que la rodea: por detrás y por delante | Cierre, «mira alrededor» | `y`, `radio` |
| `destello` | Fogonazo blanco con golpe | Cambio de plano | — |
| `golpe` | Solo el golpe grave y un empujón de cámara | La palabra estrella | — |
| `subtitulo` | Línea pequeña | Lo que no lleva gráfico | `texto`, `y`, `tam` |

## Cabecera del plan
```json
{"video": "base.mov", "alfa": "alfa", "salida": "final.mp4",
 "colores": {"acento": "#C46B4A", "acento_claro": "#F6D9C4", "claro": "#FFFFFF", "oscuro": "#15110E"},
 "camara": [[0, 1.0], [5.6, 1.05], [5.8, 1.14]], "centro": [0.5, 0.42],
 "musica": {"archivo": "musica.mp3", "desde": 0, "volumen_db": -17},
 "efectos": []}
```
- `camara`: zoom por segundos. Un empuje lento todo el rato y un acercamiento rápido en la última frase.
- `musica`: entre -14 y -20 dB. Si la voz se grabó bajita, baja la música.
- `sonidos_carpeta`: opcional, carpeta con tus propios sonidos (`barrido`, `golpe`, `tic`, `brillo`, `pop`, `subida`).

## Ritmo que funciona (vídeo de 6 a 12 s)
| Segundos | Qué |
|---|---|
| 0 - 1,3 | Gancho: gris + palabra detrás |
| 1,3 - 2,2 | Vuelve el color con la palabra clave |
| 2 - 3 | Fotos que salen de su espalda + etiqueta de sitio |
| 3 - 4,3 | El dato: contador |
| 4,3 - 6 | La prueba: recorrido o segunda tanda de fotos |
| Final | Palabra de cierre y acercamiento. Sin pantalla final: acaba en la última palabra |
