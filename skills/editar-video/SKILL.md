---
name: editar-video
description: Edita vídeos grabados a cámara en el ordenador del agente inmobiliario - quita los silencios, los fallos, las frases repetidas, los arranques en falso y las coletillas, deja solo la toma buena, pone subtítulos con su marca y saca varios reels verticales cortos de un vídeo largo (una clase, un directo, un vídeo de YouTube). Aprende el estilo del agente vídeo a vídeo y copia el estilo de un reel de referencia. Úsala siempre que el agente diga «edita este vídeo», «edítame el vídeo», «quita los silencios», «quítale los silencios», «corta los fallos», «quita los errores», «quita las muletillas», «deja solo la toma buena», «ponle subtítulos», «subtítulos al vídeo», «sácame reels de este vídeo», «hazme clips», «saca clips de la clase», «córtalo para Instagram», «pásalo a vertical», «hazlo para Reels o TikTok», «edítalo como este reel», «copia el estilo de este vídeo», «monta el vídeo», «acórtalo», «guarda este estilo para la próxima», o cuando adjunte o nombre un vídeo .mp4, .mov o .m4v grabado por él para publicar. Necesita Claude Code (procesa el vídeo en el ordenador); en la app de Claude solo propone los cortes a partir de una transcripción pegada.
---

# Editar vídeo · de la grabación a cámara al vídeo limpio con subtítulos y reels

Resultado: el vídeo sin silencios ni fallos, con subtítulos quemados en el estilo del agente y, si lo pide,
varios reels verticales (9:16) de 20-60 s sacados de un vídeo largo. Todo se hace en su ordenador con
programas gratuitos (ffmpeg y Whisper); no se sube nada a ningún sitio.

Quién hace qué: **los scripts** transcriben, cortan, unen y ponen subtítulos; **tú (Claude)** lees la
transcripción y decides qué se queda, como haría un editor. El agente solo dice qué quiere y da el visto bueno.

## Archivos
| Archivo | Qué es |
|---|---|
| `scripts/comprobar.py` | Dice si están instaladas las herramientas. Con vídeos: si imagen y sonido duran lo mismo. |
| `scripts/transcribir.py` | Vídeo → `transcripcion.json`, `texto.txt` y `palabras.txt` (cada palabra con su segundo exacto). |
| `scripts/silencios.py` | `cortes.json` (lo que decides conservar) → `cortes-final.json`: afina los bordes con el volumen del audio para no comerse sílabas y acorta las pausas largas. |
| `scripts/montar.py` | `cortes-final.json` → vídeo montado MP4 (H.264 + AAC) sin desfase de voz. `--prueba 30` para la prueba. |
| `scripts/subtitulos.py` | Vídeo montado → vídeo con subtítulos quemados (+ `.srt` y `.ass`). |
| `scripts/formatos.py` | Vídeo montado → el anuncio en 9:16, 4:5 y 16:9, cada uno con sus subtítulos en su sitio. |
| `scripts/fotogramas.py` | Saca fotogramas para mirarlos con `Read` (revisar subtítulos o copiar el estilo de un reel). |
| `scripts/comun.py` | Funciones compartidas. No se usa solo. |
| `plantilla-estilo-video.md` | Plantilla de `~/.claude/mi-estilo-video.md`, el archivo donde se guarda el estilo del agente. |

## Qué necesito del agente
1. **El vídeo** (ruta del archivo o arrastrarlo al chat). Mejor el original del móvil o la cámara, no uno ya comprimido por WhatsApp.
2. **Para qué es**: vídeo limpio entero (YouTube, web), un reel, o «sácame N clips» de un vídeo largo.
3. Opcional: **un reel que le guste** como referencia de estilo, y lo que dijo durante la grabación para el editor
   («esto córtalo», «la buena es la segunda»): se respeta siempre.
4. Su **marca** (`~/.claude/mi-marca-inmobiliaria.md`): los subtítulos usan su `tipografia_texto` y su `color_acento`.
   Si no existe, no hace falta parar: subtítulos blancos con borde negro, y al final le ofreces la skill `mi-marca`.
5. Su **estilo de vídeo** (`~/.claude/mi-estilo-video.md`): si no existe, cópialo de `plantilla-estilo-video.md`
   la primera vez y díselo: «He creado tu archivo de estilo; cada vídeo que hagamos lo irá afinando».

## Reglas que no se saltan
- **El vídeo original no se borra, no se mueve y no se sobrescribe nunca.** Todo se trabaja en una carpeta
  `edicion-<nombre-del-vídeo>/` junto al vídeo (la crea `transcribir.py`).
- **Antes de montar el vídeo entero, haz una prueba de 30 s** (`montar.py --prueba 30` + subtítulos) y enséñasela.
  Solo con su «sí» se monta todo.
- **Avisa del tiempo** antes de cada paso largo (ver «Tiempos»).
- **La voz va tal cual**: nada de compresores, ecualizadores ni normalizar. Los scripts no lo hacen; no lo añadas.
- Habla claro y sin tecnicismos. No le enseñes JSON ni comandos salvo que los pida: cuéntale lo que has decidido
  con frases («he quitado la primera toma de la presentación y tres "o sea"»).

## Flujo

### 1 · Comprobar las herramientas (la primera vez)
Busca un Python con lo necesario. Por orden: el entorno de la skill (`~/.claude/editar-video-env`) y, si no, `python3` / `python`.
```
<python> <skill>/scripts/comprobar.py
```
Si todo sale `OK`, sigue. Si falta algo, dile al agente en una línea qué vas a instalar y para qué
(«Voy a instalar ffmpeg, el programa gratuito que corta y une vídeo, y Whisper, el que pasa la voz a texto. Son unos 2 GB y tarda unos minutos») e instálalo:

| | Mac | Windows |
|---|---|---|
| ffmpeg y ffprobe | `brew install ffmpeg` (si no tiene Homebrew: instalarlo desde brew.sh, le pedirá su contraseña del Mac; que la escriba él) | `winget install --id Gyan.FFmpeg -e` y cerrar y abrir la terminal |
| Python 3 | Ya viene en la mayoría de Mac (`python3 --version`). Si no: `brew install python` | `winget install --id Python.Python.3.12 -e` |
| Entorno con Whisper | `python3 -m venv ~/.claude/editar-video-env`<br>`~/.claude/editar-video-env/bin/pip install faster-whisper numpy pillow` | `py -m venv %USERPROFILE%\.claude\editar-video-env`<br>`%USERPROFILE%\.claude\editar-video-env\Scripts\pip install faster-whisper numpy pillow` |

A partir de aquí `<python>` es `~/.claude/editar-video-env/bin/python` (Mac) o
`%USERPROFILE%\.claude\editar-video-env\Scripts\python.exe` (Windows), y `<skill>` la carpeta de esta skill.
Vuelve a lanzar `comprobar.py` hasta que salga todo `OK`. (El ffmpeg de Homebrew viene sin libass: no pasa nada,
`subtitulos.py` lo detecta y dibuja los subtítulos con Pillow.) La primera transcripción descarga el modelo de
Whisper (≈ 1,5 GB, una sola vez).

### 2 · Transcribir
```
<python> <skill>/scripts/transcribir.py "<ruta del vídeo>"          # modelo bueno (large-v3-turbo)
<python> <skill>/scripts/transcribir.py "<ruta del vídeo>" --rapido # ordenador lento o vídeo de más de 1 h (modelo small)
```
Lánzalo en segundo plano si el vídeo dura más de 5 minutos. Cada minuto de audio dice cuánto falta: pásale ese
dato al agente. Deja en `edicion-<nombre>/`:
- `texto.txt`: una frase por línea con su tiempo y sus números de palabra (`p120–p134`), y los silencios largos.
- `palabras.txt`: una palabra por línea (`p120  41.20  41.42  que  1.00`). La última cifra es la seguridad de
  Whisper: por debajo de 0,4 la palabra puede estar mal oída.

### 3 · Decidir los cortes (esto lo haces tú)
Lee `texto.txt` entero y, donde dudes, `palabras.txt`. Lee también `~/.claude/mi-estilo-video.md` (coletillas,
lo que quiere y lo que no). Quita, en este orden:
1. **Lo que el agente pide en la grabación** («esto fuera», «repito», «la buena es la siguiente»): manda sobre todo lo demás. Esa frase también se quita.
2. **Tomas repetidas**: si una frase se dice dos o más veces, se queda **la última que sale completa y bien**; las anteriores fuera.
3. **Arranques fallidos**: frases que empiezan y se cortan («Yo creo que el… Mira, lo que pasa es…»): fuera el trozo roto.
4. **Coletillas** de la lista del estilo («o sea», «pues», «a día de hoy», «bueno», «en plan»…) cuando no aportan.
   Si al quitarla la frase queda rara, déjala.
5. **Silencios largos, toses, «eeeh»** y lo que hay antes del primer «hola» y después de la despedida.
6. Nunca cortes en mitad de una idea ni dejes una frase sin final.

Escribe `edicion-<nombre>/cortes.json` con lo que **se conserva**, en orden:
```json
{
  "salida": "montado.mp4",
  "formato": "original",
  "tramos": [
    {"palabras": [0, 30]},
    {"palabras": [36, 56], "nota": "fuera la primera toma de la presentación"},
    {"palabras": [57, 131]},
    [140.20, 152.80]
  ]
}
```
- Cada tramo va de la palabra `pN` a la `pM` (ambas incluidas) o de un segundo a otro `[inicio, fin]`. Mejor por palabras.
- Para quitar una coletilla en mitad de una frase: corta el tramo en dos, saltándote esos números de palabra.
- `"tramos": []` = conservar todo y solo quitar silencios («quítale los silencios y ya»).
- Opcionales: `"pausa_maxima"` y `"pausa_detectar"` (si no, los del estilo), `"formato": "9:16"` y `"centro_x"` (reels, paso 6).

Cuéntale al agente en 3-5 frases qué has quitado y cuánto dura el resultado.

### 4 · Afinar y hacer la prueba de 30 s
```
<python> <skill>/scripts/silencios.py edicion-<nombre>/cortes.json        # → cortes-final.json
<python> <skill>/scripts/montar.py edicion-<nombre>/cortes-final.json --prueba 30
<python> <skill>/scripts/subtitulos.py edicion-<nombre>/montado-prueba.mp4
<python> <skill>/scripts/fotogramas.py edicion-<nombre>/montado-prueba-subtitulado.mp4 --n 4
```
`silencios.py` mueve cada borde al silencio más cercano sin pasar de las palabras vecinas que se quitan, y parte
cada tramo en las pausas de más de 0,6 s dejándolas en 0,25 s (cambia con `pausa_detectar` / `pausa_maxima`).
Mira los fotogramas con `Read`: subtítulos legibles, sin tapar la cara, dentro de la zona segura. Después ábrele la
prueba (`open` en Mac, `start "" "<ruta>"` en Windows) y pregúntale si el ritmo y los subtítulos le gustan.

### 5 · Montar entero y subtitular
```
<python> <skill>/scripts/montar.py edicion-<nombre>/cortes-final.json
<python> <skill>/scripts/subtitulos.py edicion-<nombre>/montado.mp4
<python> <skill>/scripts/comprobar.py edicion-<nombre>/montado-subtitulado.mp4
```
`montar.py` corta cada tramo a fotograma exacto y le da a cada trozo de audio la misma duración que su imagen, así
que la voz no se adelanta ni se retrasa aunque haya cientos de cortes. `comprobar.py` debe dar `OK` (diferencia
entre imagen y sonido de 100 ms o menos). Entrega `montado-subtitulado.mp4` (y `montado.mp4` sin subtítulos, y el
`.srt` por si lo sube a YouTube).

**Subtítulos** (`subtitulos.py`): grupos de 2-4 palabras, la palabra que suena en el color de acento de la marca,
tipografía de la marca. En vertical van al 62 % de la altura: el tercio de abajo lo tapan el texto y los botones de
Instagram, TikTok y Shorts. Si la tipografía de la marca no está instalada en el ordenador, descarga sus `.ttf` de
Google Fonts (repositorio público `google/fonts`, carpeta `ofl/<nombre-en-minúsculas-sin-espacios>/`) a
`edicion-<nombre>/fuentes/`: el script la usa sola. `--solo-archivo` crea el `.srt` y el `.ass` sin grabar vídeo,
para revisar el texto. Las palabras que Whisper escribe mal se arreglan en `correcciones` del estilo
(`Cloud=Claude; ideal ista=Idealista`) y se vuelve a lanzar solo `subtitulos.py`.

### 5 bis · Si es un anuncio para Meta: los tres formatos
Cuando diga «es un anuncio», «para Meta», «los tres formatos», «el 4:5» o «el horizontal», en vez de `subtitulos.py` usa:
```
<python> <skill>/scripts/formatos.py edicion-<nombre>/montado.mp4 --titular "<frase corta>"
```
Parte de `montado.mp4` (sin subtítulos) y deja `anuncio-9x16.mp4`, `anuncio-4x5.mp4` y `anuncio-16x9.mp4` (o el nombre puesto en `"salida"`).
- Grabado en vertical: el 9:16 sale tal cual, el 4:5 quita un poco de arriba y de abajo y el 16:9 va a pantalla
  dividida (texto animado a la izquierda sobre el color de su marca, la persona a la derecha).
- Grabado en horizontal: el 16:9 sale entero y los otros dos se recortan alrededor de `--centro-x` (mejor en 4K).
- `--titular` es opcional: una frase de 3 a 7 palabras, distinta de lo que dice al empezar. Propónsela y que la apruebe.
- Saca un fotograma de cada formato con `fotogramas.py` y míralos: que el titular y los subtítulos no tapen la cara y
  que no se corte la cabeza. Si pasa, ajusta `--centro-y` (más bajo = se ve más la parte de arriba) o quita el titular.
- **Varios ganchos con el mismo cuerpo:** un `cortes-a.json`, `cortes-b.json`… con su propio gancho y los mismos tramos de
  cuerpo y cierre, y `"salida"` con el nombre del anuncio (`herencia-a.mp4`, `herencia-b.mp4`). Pasa los tres pasos a cada uno.

### 6 · Reels desde un vídeo largo («sácame 10 clips de la clase»)
1. Lee `texto.txt` entero y propón **N clips** en una tabla: número, título de 5-8 palabras, de qué a qué minuto,
   duración y **la primera frase** (el gancho). Cada clip:
   - engancha en los **3 primeros segundos** (una pregunta, una cifra, una afirmación que choca, un error común); si la idea empieza flojo, empieza el clip en la frase fuerte;
   - cuenta **una idea completa** que se entiende sin haber visto el resto;
   - dura lo que diga `reel_duracion` del estilo (por defecto 20-60 s) y termina en una frase cerrada.
2. Que el agente elija cuáles («el 1, el 3 y el 7»).
3. Por cada clip elegido, un `edicion-<nombre>/reel-01.json`, `reel-02.json`… con sus tramos (dentro del clip
   también se quitan fallos y coletillas) y:
   ```json
   {"salida": "reel-01.mp4", "formato": "9:16", "centro_x": 0.5, "tramos": [{"palabras": [820, 905]}]}
   ```
   `centro_x` es dónde está la cara de izquierda (0) a derecha (1): saca un fotograma del vídeo original con
   `fotogramas.py`, mira dónde está la persona y ajústalo (0,5 = centro). Si el vídeo ya es vertical, no se recorta.
4. Para cada uno: `silencios.py reel-01.json` → `montar.py reel-01-final.json` → `subtitulos.py reel-01.mp4`.
   Haz el primero, enséñaselo y, con su «sí», haz el resto (en segundo plano si son muchos).

### 7 · Aprender su estilo (siempre, al acabar)
Pregunta: **«¿Qué cambio para la próxima?»** (subtítulos más grandes, más arriba, en mayúsculas, más o menos
pausas, una palabra que sale mal escrita…). Guarda la respuesta en `~/.claude/mi-estilo-video.md`:
- lo que encaja en un campo de la cabecera, en su campo (sin cambiar nombres ni formato);
- lo demás, en «Quiero» o «No quiero» en una línea;
- y una línea en «Historial de cambios» con la fecha y el cambio.
Cuando algo le sale bien a la primera, apúntalo también en «Quiero»: así el siguiente vídeo sale igual.

**«Edítalo como este reel»**: pide el reel (archivo o descargado por él; no descargues de redes sin su permiso) y saca
6-8 fotogramas con `fotogramas.py <reel> --n 8`. Míralos con `Read` y apunta en el estilo: tamaño aproximado de la
letra (en % del ancho), altura a la que van, mayúsculas sí o no, palabras por golpe, colores, si resalta la palabra
que suena, tipo de letra (gruesa, redonda, con serifa…) y el ritmo (¿hay pausas o va todo seguido?). Enséñale lo
que has visto en una tabla antes de guardarlo y anota el reel en «Referencias que me gustan».

## Tiempos (avisa antes de empezar)
- **Transcribir**: entre 1/4 y 1,5 veces lo que dura el vídeo, según el ordenador y lo ocupado que esté
  (`large-v3-turbo`). Con `--rapido` va más deprisa y acierta algo menos. El script dice cuánto ha tardado: usa
  esa cifra para avisar la próxima vez.
- **Montar**: aprox. la mitad de lo que dura el resultado. **Subtítulos**: algo menos.
- Ejemplo: una clase de 1 hora puede ser 30-90 min de transcripción + 30 min de montaje: lánzalo en segundo plano y
  dile al agente que puede seguir con otra cosa.

## Errores típicos (no repetir)
- **Cortar sin `silencios.py`** (montar directamente `cortes.json`): se comen el principio y el final de las palabras.
- **Voz desfasada** al unir trozos con «copiar sin recodificar» o al cortar audio por bloques: usa siempre `montar.py`.
- **Quitar una coletilla pegada a la palabra siguiente** puede llevarse un trocito de esa palabra: escucha la prueba
  y, si pasa, deja esa coletilla.
- **Subtítulos en el tercio de abajo de un reel**: los tapan los botones. 62 % de la altura como máximo.
- **Confiar en la transcripción para nombres propios**: barrios, calles, la agencia y el nombre del agente salen mal
  muchas veces. Revisa las palabras con `(?)` y añade las correcciones al estilo.
- **Vídeos que ya traen subtítulos o rótulos quemados** (por ejemplo, editados antes en otra app): los nuevos se
  pondrían encima. Pide el original sin editar.
- **Vídeo del móvil grabado en vertical** que sale tumbado: los scripts leen el giro guardado en el archivo; si aun así sale
  mal, pide el archivo original pasado por cable o por la nube (al reenviarlo por WhatsApp se pierden esos datos).
- **No hay música ni efectos**: esta skill no los pone; para eso está `video-premium`. La música, siempre con licencia (la biblioteca de audio
  de Instagram o TikTok al publicar, o una de pago); nunca una canción descargada de YouTube.

## En la app de Claude (sin terminal)
Esta skill necesita **Claude Code**, porque el vídeo se procesa en el ordenador del agente (cortar, unir y
subtitular no se puede hacer desde el chat con vídeos de varios minutos). En la app de Claude solo puedes:
1. Pedirle la **transcripción con tiempos** (la de YouTube, la de su app de grabación o la de CapCut) y que la pegue.
2. Proponer **qué cortar** (tomas repetidas, arranques fallidos, coletillas) y **qué clips sacar**, con los minutos de
   inicio y fin de cada uno, para que lo corte él en su editor (CapCut, InShot, el editor del móvil).
3. Escribir los títulos y los textos de publicación de cada clip.
Y explícale que con Claude Code se hace todo solo: transcribir, cortar, subtitular y sacar los reels.
