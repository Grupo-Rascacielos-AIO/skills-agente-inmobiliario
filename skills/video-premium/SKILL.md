---
name: video-premium
description: Edita vídeos cortos con acabado de productora para agentes inmobiliarios - la persona recortada del fondo, palabras gigantes detrás de ella, fotos de la casa que salen de su espalda, contadores, etiquetas de cristal, recorrido hasta los sitios cercanos, color que vuelve de golpe, música y efectos de sonido en su sitio. Todo en el ordenador del agente y con programas gratuitos. Úsala cuando el agente diga «edítalo premium», «hazlo más top», «ponle efectos», «ponle música», «texto detrás de mí», «que salga la casa por detrás», «edítalo como los realtors», «edición tipo Serhant», «quiero efecto wow», «ponle un contador», «que parezca de productora» o enseñe un reel de una inmobiliaria americana y pida algo igual. Para solo quitar silencios y poner subtítulos, usa editar-video. Para vídeo hecho con IA (reformas, transiciones), transiciones-ia. Necesita Claude Code o Codex.
---

# Vídeo premium · de una toma con el móvil a un anuncio con efectos

Resultado: un vertical de 6 a 20 segundos en el que **cada idea que dice el agente tiene su gráfico**. La persona va
recortada, así que los textos y las fotos pasan por detrás de ella. Cuesta 0 €: todo se hace en su ordenador.

| Archivo | Qué hace |
|---|---|
| `scripts/recortar_persona.py` | Separa a la persona del fondo, fotograma a fotograma. |
| `scripts/montar_premium.py` | Lee `plan.json` y monta el vídeo con efectos, música y sonidos. |
| `scripts/sonidos.py` | Fabrica los efectos de sonido (sin derechos de nadie) y los mezcla sin tocar la voz. |
| `referencias/efectos.md` | Los 9 efectos, sus opciones y cuándo usar cada uno. Léelo antes de escribir el plan. |
| `ejemplo/plan.json` | Un plan completo de 6,6 s para copiar. |

## Qué necesito del agente
1. **Una toma buena**: vertical, de cuerpo entero o medio cuerpo, con la casa detrás. Mejor si camina hacia la cámara.
2. **2 a 4 fotos reales de la casa** (o fotogramas de su vídeo). Nunca fotos de otra casa.
3. **Los datos que dice** (minutos andando, metros, dormitorios). Si no son seguros, no salen en pantalla.
4. Opcional: **música con licencia**. Si no tiene, va sin música y la pone al publicar desde la app.
5. Su **marca** (`~/.claude/mi-marca-inmobiliaria.md`): el color de acento va en `colores.acento`.

## Reglas que no se saltan
- **El original no se toca ni se borra.** Se trabaja en una carpeta `premium-<nombre>/` al lado.
- **Primero las fotos, después el vídeo**: con `--fotos` miras 6-8 momentos en segundos y corriges antes de montar.
- **Como mucho 3 cosas a la vez** en pantalla, y en los 3 primeros segundos, 2 efectos.
- **El gráfico entra con la palabra**, nunca después. Saca los segundos de la transcripción, no a ojo.
- **La voz va tal cual.** Solo bajan la música y los efectos.
- Nada inventado: ni cifras, ni sitios, ni fotos de otra vivienda.

## Pasos

### 1 · Herramientas (la primera vez)
Hacen falta `ffmpeg` y un Python con `numpy`, `pillow`, `onnxruntime` y `faster-whisper`. Si ya usa `editar-video`, su entorno
vale: `~/.claude/editar-video-env`. Si no:
```
Mac:      brew install ffmpeg && python3 -m venv ~/.claude/editar-video-env
          ~/.claude/editar-video-env/bin/pip install numpy pillow onnxruntime faster-whisper
Windows:  winget install --id Gyan.FFmpeg -e   y   py -m venv %USERPROFILE%\.claude\editar-video-env
          %USERPROFILE%\.claude\editar-video-env\Scripts\pip install numpy pillow onnxruntime faster-whisper
```
La primera vez se descargan solos el modelo de recorte (≈ 170 MB) y las tipografías (libres, de Google Fonts).

### 2 · Elegir la toma y prepararla
Transcribe el vídeo (con `editar-video` o con faster-whisper, con el tiempo de cada palabra), elige **la toma que sale entera
y bien** y déjala limpia, a 30 fotogramas y en vertical. Un 20 % más rápida suele quedar mejor:
```
ffmpeg -ss INICIO -t DURACION -i toma.mov -filter_complex "[0:v]setpts=(PTS-STARTPTS)/1.2,fps=30,scale=1080:1920[v];[0:a]atempo=1.2[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 14 -c:a pcm_s16le base.mov
```
Los segundos de cada palabra pasan a ser `(segundo - INICIO) / 1.2`.

### 3 · Recortar a la persona
```
<python> scripts/recortar_persona.py premium-x/base.mov --salida alfa
```
Tarda de 1 a 2 s por fotograma: 7 s de vídeo son 2-5 minutos. Lánzalo en segundo plano y avisa. Mira 5 máscaras sueltas:
la silueta debe salir entera, sin agujeros en la cara ni en las manos.

### 4 · Escribir el plan
Una fila por idea: **qué dice → qué se ve → en qué segundo**. Enséñasela al agente en una tabla corta antes de montar.
Después, `plan.json` (parte de `ejemplo/plan.json` y de `referencias/efectos.md`).

### 5 · Mirar y corregir
```
<python> scripts/montar_premium.py premium-x/plan.json --fotos 0.5 1.4 2.5 3.4 4.8 6.0
```
Abre las imágenes con `Read` y comprueba: la palabra se lee aunque la cabeza tape una o dos letras, nada importante en el 12 % de
arriba ni en el 13 % de abajo (lo tapan los botones de Instagram), nada tapa la cara.

### 6 · Montar y entregar
```
<python> scripts/montar_premium.py premium-x/plan.json
```
Ábrele el vídeo y pregúntale **qué cambiaría**. Lo que diga se apunta en `~/.claude/mi-estilo-video.md`.

## Errores típicos
- **Todos los efectos a la vez**: parece un anuncio de feria. Un gráfico por idea.
- **Palabra gigante muy larga** (más de 11 letras): sale pequeña. Parte la frase: lo pequeño en `arriba` y la palabra clave en `texto`.
- **Fondo parecido a la ropa**: el recorte falla. Cambia de toma antes que pelearte con el recorte.
- **Música de una canción conocida**: te silencian el vídeo o te lo tiran. Con licencia o desde la biblioteca de la app al publicar.

## En la app de Claude o de ChatGPT (sin terminal)
No se puede montar el vídeo desde el chat. Sí puedes escribirle el plan (qué dice, qué se ve y en qué segundo) para que lo haga en
CapCut o se lo pase a un editor, y decirle que con Claude Code o Codex se hace solo.
