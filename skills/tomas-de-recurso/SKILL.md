---
name: tomas-de-recurso
description: Audita, ordena y aprovecha las tomas de recurso (b-roll) del agente inmobiliario, guardadas en una carpeta del ordenador o en Google Drive sincronizado. Revisa todos los vídeos y fotos (house tours, fachadas, calles de la zona, dron, firmas en notaría, entregas de llaves, el agente caminando o hablando a cámara), saca de cada uno duración, orientación, calidad y tres fotogramas, detecta duplicados y tomas inservibles (muy cortas, oscuras o movidas), las etiqueta por tema e inmueble, hace un catálogo que se abre con doble clic, propone carpetas para ordenarlas (sin borrar nada y con opción de deshacer) y, cuando el agente habla de algo en un vídeo, elige la mejor toma y la pone encima en el segundo justo. Úsala siempre que el agente diga «ordena mis vídeos», «revisa mi Drive de vídeos», «audita mis grabaciones», «tomas de recurso», «b-roll», «recursos de vídeo», «qué tomas tengo de la cocina», «busca una toma de la fachada», «tengo el Drive hecho un lío», «organiza mis clips», «ponme tomas encima de este vídeo», «mete recursos en este reel», «tapa los cortes con tomas», «qué vídeos tengo de este piso» o cuando la skill editar-video necesite tomas para cubrir lo que se dice.
---

# Tomas de recurso · el archivo de vídeos del agente, ordenado y listo para usar

Resultado: el agente sabe **qué tomas tiene** (un catálogo con miniaturas que se abre con doble clic), las tiene
**ordenadas** por inmueble y tema si quiere, y cada vez que grabe un vídeo hablando, Claude le **pone encima la
mejor toma** en el segundo en que dice «cocina», «vistas» o «notaría».

Claude hace todo el trabajo con los scripts de esta carpeta. El agente solo dice dónde están sus vídeos y da el «sí»
antes de mover nada.

## Archivos
| Archivo | Qué es |
|---|---|
| `scripts/auditar.py` | Recorre la carpeta, mide cada vídeo y foto, saca la hoja de contacto (3 fotogramas) y marca duplicados e inservibles. **No mueve nada.** |
| `scripts/etiquetar.py` | Ayuda a etiquetar por tandas: `mosaico` (una imagen con 8 hojas para mirar de un vistazo), `pendientes`, `guardar` y `resumen`. |
| `scripts/ordenar.py` | Propone carpetas (`--simular`), las aplica (`--aplicar`) y las deshace (`--deshacer`). **Nunca borra.** |
| `scripts/poner-tomas.py` | Pone las tomas elegidas encima de un vídeo según un `tomas.json`. No toca el audio ni el vídeo original. |
| `scripts/comun.py`, `scripts/catalogo_html.py` | Piezas internas (lista de temas, catálogo HTML). No se ejecutan solas. |

Todo lo que se genera va dentro de la carpeta del agente, en `.auditoria/`:
`catalogo.json` (el catálogo completo), `catalogo.csv` (para Excel), `catalogo.html` (para mirarlo),
`miniaturas/`, `mosaicos/`, `temas.txt` (la lista de temas, editable), `plan-ordenar.json` y `movimientos.json`.

## Qué necesito del agente
1. **Dónde están sus vídeos** (ver abajo cómo encontrar la carpeta de Google Drive).
2. Si los vídeos de cada inmueble están en carpetas con su nombre, mejor: Claude lo usa para saber de qué casa es cada toma.
3. Para poner tomas encima de un vídeo: **el vídeo** (o la carpeta de la skill `editar-video`) y, si lo tiene, el guion.

### Requisitos del ordenador (Claude lo comprueba y, si falta algo, lo explica paso a paso)
- **ffmpeg y ffprobe**: `ffmpeg -version`. Mac: descargarlos de ffmpeg.org (o evermeet.cx) y dejarlos en `~/.local/bin`.
  Windows: `winget install Gyan.FFmpeg` y volver a abrir la terminal.
- **Python 3 con numpy** (`pip install numpy`) y, mejor aún, **Pillow** (`pip install pillow`) para los mosaicos.
  Sin numpy se audita igual pero sin medir brillo ni nitidez. En Windows el comando es `python` en vez de `python3`.

## Dónde están los vídeos

**Carpeta normal del ordenador**: basta con la ruta (`~/Movies/Inmuebles`, `D:\Vídeos\Pisos`…). Si el agente no la
sabe, que arrastre la carpeta a la ventana de Claude o a la terminal: aparece la ruta.

**Google Drive** (con la aplicación *Google Drive para ordenador* instalada y la sesión iniciada):
- **Mac**: `~/Library/CloudStorage/GoogleDrive-<su correo>/Mi unidad/…` (en inglés, `My Drive`).
  Para encontrarla: `ls ~/Library/CloudStorage/`. Las unidades compartidas están en `…/Unidades compartidas/`.
- **Windows**: una unidad nueva, normalmente `G:\Mi unidad\…`. Si no es la G, mirar en «Este equipo».
- Si no aparece nada: no tiene instalado Google Drive para ordenador. Puede instalarlo (drive.google.com → icono
  de ajustes → «Descargar Drive para ordenador») o descargar la carpeta a mano y auditar esa copia.

> **Aviso importante: archivos «solo en la nube».** Google Drive para ordenador, por defecto, no guarda los vídeos en
> el disco: los descarga cuando alguien los abre. La auditoría los tiene que abrir, así que **los descargará todos**
> (puede tardar mucho y llenar el disco). El script avisa si detecta archivos así. Antes de empezar:
> - Si hay sitio en el disco: clic derecho en la carpeta → **«Disponible sin conexión»** (Mac: «Hacer disponible sin
>   conexión») y esperar a que termine de bajar.
> - Si no hay sitio: auditar por partes (una subcarpeta cada vez) o usar `--saltar-nube` para revisar solo lo que ya
>   está descargado.

## Flujo
En los comandos, `<skill>` es la carpeta de esta skill y `<carpeta>` la de los vídeos del agente, siempre entre comillas.

### 1 · Auditar (≈ 1-2 s por vídeo)
Decirle al agente cuánto va a tardar **antes** de empezar (200 vídeos ≈ 5 minutos, más si se tienen que descargar).
```
python3 <skill>/scripts/auditar.py "<carpeta>"
```
- Mide duración, resolución, orientación (vertical / horizontal), fps, fecha y si tiene audio.
- Saca 3 fotogramas (al 15 %, 50 % y 85 %) en una hoja de contacto por vídeo: `.auditoria/miniaturas/<id>.jpg`.
- **Duplicados**: misma huella (los primeros 4 MB + el tamaño) o mismo tamaño y duración exactos. Se queda como
  original el que no se llama «copia» o «(1)», el más antiguo y el que está en una carpeta con nombre de inmueble.
- **Inservibles**: menos de 2 s, muy oscuras (brillo medio < 40 de 255) o borrosas/movidas (nitidez por la varianza
  del laplaciano < 50). **Es orientativo**: una toma de noche a propósito o un desenfoque artístico pueden salir
  marcados. Claude lo comprueba al mirar las hojas y se lo dice al agente; nunca se tira nada por esto.
- Se puede repetir cuando se añadan vídeos: lo que no ha cambiado no se vuelve a procesar y **las etiquetas se
  conservan** (también si el agente movió archivos a mano).

### 2 · Etiquetar (Claude mira las tomas)
Claude mira las hojas de contacto con `Read` y pone a cada toma: **tema**, **inmueble o zona**, **calidad 1-5**,
**tipo de plano** (general, detalle, movimiento) y **una frase** que la describa.

Para no gastar de más:
1. Mirar **solo lo que no tiene etiqueta** y **saltar duplicados e inservibles** (los scripts ya lo hacen).
2. Ir **por tandas**: `python3 <skill>/scripts/etiquetar.py mosaico "<carpeta>"` junta 8 hojas en **una sola imagen** numerada; un
   `Read` por tanda en vez de ocho. Sin Pillow: `python3 <skill>/scripts/etiquetar.py pendientes "<carpeta>" --lote 20` y leer las
   hojas una a una.
3. Usar las pistas gratis antes de mirar: el nombre del archivo y de la carpeta (`inmueble_sugerido`) suelen decir el
   inmueble, y a veces el tema («cocina.mp4»). Aun así, el tema se confirma mirando.
4. Guardar cada tanda en cuanto se termina (si la sesión se corta, no se pierde nada):
   ```
   python3 <skill>/scripts/etiquetar.py guardar "<carpeta>" etiquetas.json
   ```
   con `etiquetas.json` así (el `id` sale en el mosaico):
   ```json
   [{"id": "a1b2c3d4e5", "tema": "cocina", "inmueble": "Piso calle Mayor", "calidad": 4,
     "plano": "movimiento", "descripcion": "Barrido lento por la cocina con isla y luz de mañana"}]
   ```
5. Con más de 200 tomas, preguntar al agente si quiere etiquetarlo todo o empezar por una carpeta.

**Temas** (lista fija; el agente puede cambiarla editando `.auditoria/temas.txt`, una línea por tema):
fachada · salón · cocina · dormitorio · baño · terraza/vistas · zona/calle · dron · agente a cámara · agente caminando ·
firma/notaría · llaves/entrega · reunión con cliente · oficina · otros.

**Calidad**: 5 = se podría usar en un anuncio (estable, bien expuesta, bonita) · 4 = buena · 3 = vale de relleno ·
2 = solo si no hay otra · 1 = no usar. Bajar un punto si lleva rótulos, logos o marcas de agua de otro, o si sale
gente que no ha dado permiso.

Al acabar: `python3 <skill>/scripts/etiquetar.py resumen "<carpeta>"` y contarle al agente lo que tiene («38 tomas útiles: 9 de
fachada, 6 de cocina…, 4 duplicados y 3 inservibles en la lista para revisar») y **qué le falta** (por ejemplo:
«no tienes ninguna toma de notaría ni de entrega de llaves: grábalas en la próxima firma»).

### 3 · Mirar el catálogo
`.auditoria/catalogo.html` se abre con **doble clic**, sin internet. Tiene las miniaturas, filtros por tema,
orientación y calidad, un buscador y la opción de ver u ocultar duplicados e inservibles. Se regenera solo cada vez
que se audita o se guardan etiquetas. El `catalogo.csv` se abre en Excel.

### 4 · Ordenar (opcional, solo con permiso)
1. Simular y **enseñar la lista completa** al agente:
   ```
   python3 <skill>/scripts/ordenar.py "<carpeta>" --simular             # Inmuebles/<inmueble>/<tema>/ y Recursos/<tema>/
   python3 <skill>/scripts/ordenar.py "<carpeta>" --simular --por tema  # solo por tema
   ```
2. Solo con su **«sí»** explícito: `python3 <skill>/scripts/ordenar.py "<carpeta>" --aplicar` (hace exactamente lo simulado).
3. Si no le gusta: `python3 <skill>/scripts/ordenar.py "<carpeta>" --deshacer` devuelve cada archivo a su sitio.

Reglas del orden: **nada se borra**. Los duplicados van a `_revisar/duplicados/` y las inservibles a
`_revisar/inservibles/` (con su ruta de antes dentro, para saber de dónde venían): el agente las mira y decide él.
Las tomas sin etiquetar se quedan donde están. Si ya hay un archivo con el mismo nombre, se añade « (2)».
Las carpetas viejas que se quedan vacías no se borran. En Google Drive el orden se sincroniza solo (y lo verán todos
los que compartan esa carpeta: avisar al agente si es una carpeta compartida con su equipo).

### 5 · Poner tomas encima de un vídeo
Cuando el agente tenga un vídeo hablando a cámara (o la skill `editar-video` haya terminado uno):

1. **Leer lo que se dice, con sus tiempos.** Si existe una carpeta `edicion-<nombre>/` de la skill `editar-video`, usar
   su `transcripcion.json` (palabras con su segundo de inicio y fin) y `texto.txt`. **Los tiempos tienen que ser del
   mismo vídeo** al que se ponen las tomas: si la transcripción es del bruto y luego se quitaron silencios, los
   segundos ya no cuadran; transcribir el vídeo final. Si solo hay un guion sin tiempos, pedir el vídeo.
2. **Elegir para cada idea la mejor toma** del catálogo: tema que encaje con lo que se dice, calidad alta (4-5),
   **misma orientación** que el vídeo, del mismo inmueble si se habla de uno concreto y **sin repetir** toma.
   - Que empiece justo cuando dice la palabra (o 0,2 s antes) y dure **2-4 s**.
   - Una toma cada 6-10 s como mucho; dejar ver la cara en el gancho (los 3 primeros segundos) y en la llamada a la
     acción final.
   - De un vídeo largo, usar su trozo bueno con `desde` (mirando la hoja: 15 %, 50 %, 85 %).
3. **Escribir `tomas.json`** (en la carpeta `edicion-<nombre>/` si existe, o junto al vídeo):
   ```json
   {"tomas": [
     {"en": 4.2, "dura": 3, "archivo": "/ruta/Piso calle Mayor/cocina.mp4", "desde": 1.5,
      "idea": "«una cocina recién reformada»", "motivo": "cocina, calidad 5, vertical"},
     {"en": 12.8, "dura": 2.5, "archivo": "/ruta/Recursos/firma-notaria.mp4",
      "idea": "«y firmamos en notaría»", "motivo": "firma/notaría, calidad 4"}
   ]}
   ```
4. **Enseñar la lista al agente** (segundo · lo que dice · toma elegida) y comprobar sin renderizar:
   `python3 <skill>/scripts/poner-tomas.py "<video>" tomas.json --comprobar`
5. **Crear el vídeo**: `python3 <skill>/scripts/poner-tomas.py "<video>" tomas.json` → `<video>-con-tomas.mp4` al lado.
   - La toma cubre todo el cuadro (se escala y se recorta al centro; una toma horizontal en un vídeo vertical pierde
     los lados: el script avisa).
   - Suena siempre el audio del vídeo principal, sin tocar; el sonido de la toma no se oye.
   - Las fotos también valen: se quedan fijas durante `dura`.
6. **Revisar**: comprobar con `ffprobe` que dura lo mismo que el original y mirar 2-3 fotogramas con `Read` (uno
   dentro de cada toma y uno justo después, que ya debe verse al agente).

**Con la skill `editar-video`**: poner las tomas **antes de quemar los subtítulos** (si no, la toma tapa los
subtítulos). Orden: quitar silencios → transcribir el vídeo cortado → poner tomas → subtítulos → reels.
`poner-tomas.py` copia el `montado.palabras.json` al lado del vídeo nuevo, así que los subtítulos se ponen directamente
sobre `montado-con-tomas.mp4` con el `subtitulos.py` de `editar-video`.

## Reglas
- **Nunca borrar nada.** Ni duplicados, ni inservibles, ni carpetas con archivos. Lo dudoso va a `_revisar/`.
- **Nunca mover sin enseñar antes la lista** completa (`--simular`) y tener el «sí» del agente.
- **Avisar del tiempo** antes de auditar (≈ 1-2 s por vídeo, más si están solo en la nube).
- **Solo tomas del agente o con licencia.** Nada descargado de internet, de otras agencias, de portales o de redes de
  otros. Si en una toma se ve una marca de agua o un logo de otro, marcarla con calidad baja y decírselo.
- **Personas**: tomas con clientes, propietarios o vecinos reconocibles solo si tienen su permiso; en firmas y
  entregas, cuidado con documentos, DNI o direcciones que se lean en pantalla.
- **El vídeo original no se toca**: `poner-tomas.py` siempre crea un archivo nuevo.

## Errores típicos (no repetir)
- **Auditar el Drive entero sin avisar** y descargar cientos de GB: preguntar antes cuánto ocupa y si hay sitio, o ir
  por subcarpetas.
- **Fiarse de «inservible»** sin mirar: el brillo y la nitidez son orientativos. Una puesta de sol o un plano nocturno
  buscado pueden salir como «muy oscura».
- **Etiquetar mirando las hojas una a una** cuando hay Pillow: usar `mosaico` (8 por imagen).
- **Tiempos de otra versión del vídeo**: las tomas caen en el sitio equivocado. Transcribir el vídeo final.
- **Toma horizontal en un reel vertical** cuando hay una vertical del mismo tema: se pierde dos tercios del cuadro.
  Preferir siempre la de la misma orientación.
- **Tomas más largas de 4 s** o una detrás de otra: el agente desaparece del vídeo y se pierde la confianza.
- **Repetir la misma toma** en el mismo vídeo, o en todos los vídeos del mes: llevar la cuenta de cuáles se usaron.
- **Guardar todo al final**: si la sesión se corta, se pierden las etiquetas. Guardar cada tanda.
- **Rutas con espacios o acentos** sin comillas en la terminal: siempre entre comillas.

## En la app de Claude (sin terminal)
Con el **conector de Google Drive** activado, Claude puede **buscar y listar** los archivos de vídeo del agente,
ver sus nombres, carpetas, fechas y tamaños, y proponerle cómo ordenarlos por nombre y fecha (y, si el conector lo
permite, moverlos o renombrarlos tras enseñarle la lista y tener su «sí»). Lo que **no puede** es ver los vídeos por
dentro: ni sacar fotogramas, ni medir la calidad, ni detectar duplicados por contenido, ni poner tomas encima de un
vídeo. Para la auditoría completa hace falta **Claude Code** en el ordenador del agente con Google Drive para
ordenador instalado. Si el agente sube unos pocos vídeos al chat, Claude puede describirlos y proponer en qué segundo
iría cada uno, pero el montaje lo tendrá que hacer en su editor de vídeo.
