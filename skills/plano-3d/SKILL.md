---
name: plano-3d
description: Convierte el plano 2D de una vivienda (foto, PDF, captura de un portal como Idealista o Fotocasa, plano de Matterport o de catastro) en una maqueta 3D interactiva en un solo HTML, con paredes que se levantan, suelos de madera, baldosa y gres, etiquetas con los m² de cada estancia y un botón para amueblarla en estilo nórdico o moderno. Úsala siempre que el agente diga «plano 3D», «pasa el plano a 3D», «hazme el plano en 3D», «maqueta 3D», «maqueta de la casa», «distribución en 3D», «amuebla el plano», «decoración virtual del plano», «home staging del plano», «quiero que el comprador vea la casa en 3D», «pon el plano en la web», «plano interactivo», «vista 3D del piso», o cuando una landing, ficha, dossier o presentación de un inmueble tenga plano y se pueda enseñar en 3D. Solo hace la maqueta (un solo HTML que se ve en el chat o se pega en cualquier página); la presentación completa para el propietario la hace la skill preparar-videollamada.
---

# Plano 3D · del plano en papel a una maqueta que se puede girar

Resultado: **un solo archivo HTML** con la vivienda en 3D vista como una maqueta de arquitecto (paredes cortadas a
media altura). Gira sola, se acerca con la rueda o con dos dedos y se amuebla con un toque en estilo nórdico o
moderno. Funciona en ordenador y en móvil, se ve dentro del chat de Claude y se puede subir a cualquier web.

Funciona igual en la app de Claude (web, escritorio o móvil, con «Ejecución de código y creación de archivos»
activada) y en Claude Code. Solo necesita Python 3, sin instalar nada más.

> **¿Un edificio de obra nueva con varias viviendas?** Usa la skill `edificio-interactivo`: la fachada con cada planta clicable, varias tipologías y 6 estilos de muebles con su mismo formato de trazado.
> **¿El comprador pregunta por el sol?** Con el mismo trazado (`plano-data.js`), la skill `sol-y-sombra` simula por dónde entra el sol a cada hora.
> **¿La presentación completa para el propietario?** La hace `preparar-videollamada`, con este plano 3D dentro.

## Qué hay en la skill
| Archivo | Qué es |
|---|---|
| `herramientas/montar_maqueta.py` | Junta todo en un solo HTML. **Así se entrega siempre.** |
| `herramientas/comprobar_trazado.py` | Revisa el trazado contra la imagen del plano y pinta uno encima del otro. |
| `herramientas/leer_datos.py` | Lo usan las dos anteriores para leer `plano-data.js`. |
| `herramientas/comprobar-trazado.html` | La comprobación antigua, en navegador y con servidor local. Usa mejor `comprobar_trazado.py`. |
| `motor/plano3d.js` y `motor/vendor/` | El motor 3D y las piezas de three.js. **No se tocan.** |
| `plantilla/plano-data.js` | Ficha vacía para trazar una vivienda nueva. |
| `plantilla/seccion.html` | Estilo y botones de la sección. Lo lee `montar_maqueta.py`; no hace falta copiarlo. |
| `ejemplo/` | Piso **ficticio** de 65 m²: `plano.png` / `plano.svg` (el plano 2D), `plano-data.js` (su trazado) e `index.html`. |

En las órdenes de abajo, `SKILL` es la carpeta donde está este archivo. En la app de Claude suele ser
`/mnt/skills/user/plano-3d`; si no, búscala con `find / -name montar_maqueta.py 2>/dev/null`.

## Qué necesito de la persona
1. **El plano**, lo más grande y nítido posible (foto, captura del portal o PDF). Si solo tiene el enlace del
   anuncio y no puedes abrirlo, pídele una captura del plano.
2. **Una medida real** de alguna estancia (muchos planos la traen: «Salón 5,20 × 4,00»). Si no hay ninguna, usa
   una puerta (≈ 0,80 m de hueco) o la superficie total del anuncio.
3. **Nada más.** Los colores son opcionales. Si existe la marca del agente (`~/.claude/mi-marca-inmobiliaria.md`, o
   un `mi-marca-inmobiliaria.md` en el conocimiento del Proyecto o adjunto al chat), usa `color_principal`,
   `color_secundario` y `color_acento` con `--colores`. Si no existe, la maqueta sale con una paleta neutra:
   **no lances `mi-marca` ni la pidas** para hacer el plano 3D (como mucho, sugiérela al final para la próxima vez).

Si el anuncio no tiene plano: que lo pida al propietario (escrituras, plano de obra o catastro).

## Flujo (15-30 minutos por vivienda)

### 1 · Preparar
Crea una carpeta de trabajo y copia dentro el plano y `SKILL/plantilla/plano-data.js`. Si el plano es un PDF, pasa
la página del plano a PNG (por ejemplo, `pdftoppm -png -r 150 plano.pdf plano`). **Mira el plano a tamaño
completo** antes de trazar. Su ancho y alto en píxeles los da `comprobar_trazado.py` en la primera línea.

### 2 · Calibrar la escala
- Elige una estancia con medida escrita, mide su ancho interior **en píxeles** y divide: `px = píxeles ÷ metros`.
  Ejemplo: el salón mide 5,20 m y ocupa 520 px → `px: 100`.
- `cx`, `cz` = centro aproximado del dibujo en píxeles (la mitad del ancho y del alto de la zona con paredes).
- Comprobación rápida: ancho total en píxeles ÷ `px` ≈ ancho real de la vivienda. Si da 30 m para un piso, algo falla.

### 3 · Trazar en `plano-data.js` (todo en píxeles del plano: x a la derecha, y hacia abajo)
- **`paredes`**: rectángulos `[x1, y1, x2, y2]` sobre el grosor negro de cada muro. **Deja los huecos de las
  puertas** (las líneas finas y los arcos son puertas, no muro). Un muro con una puerta = dos rectángulos.
- **`ventanas`**: los tramos de muro exterior que son ventana. Ese tramo NO va también en `paredes`.
- **`suelos`**: un rectángulo por estancia con `'madera'`, `'baldosa'` (cocina, galería, terraza) o `'gres'`
  (baños). Una estancia en L = dos rectángulos.
- **`etiquetas`**: `[nombre, 'm²', x, y, destacada]`. Destaca (`true`) solo la estancia que más vende.
- **`muebles`**: `[tipo, x, y, giro, {opciones}]`, con `x, y` en el centro del mueble. Giro en grados:
  **0 = el frente mira hacia abajo del plano, 90 = derecha, -90 = izquierda, 180 = arriba**. Camas, sofás,
  armarios, cocina y muebles de TV apoyan la espalda en la pared contraria a la que miran.
- Opcional: `estiloInicial: 'nordico'` (se amuebla sola al verla) y `colores: { pared, base, canto }`.

Usa `SKILL/ejemplo/plano-data.js` como modelo: está comentado.

**Catálogo de muebles** (medidas reales en metros):
`sofa {w}` · `mesaCentro` · `alfombra {w,d}` · `muebleTV {w}` · `lamparaPie` · `planta {h}` · `comedor` (mesa de
1,6 m y 4 sillas) · `aparador {w}` · `cocinaLineal {w}` (placa, fregadero y columna de nevera) · `ducha {w,d}` ·
`lavabo {w}` · `inodoro` · `banera {w,d}` · `cama {w,l}` (1,6 = matrimonio; 0,9 = individual) · `mesilla` ·
`escritorio {w}` (con silla) · `armario {w}`.
Para pegar una pieza a una pared: posición = cara interior de la pared ± la mitad del fondo del mueble
(sofá 0,95 m · cama = largo `l` · armario 0,6 · cocina 0,62 · mueble TV 0,42 · lavabo 0,46), pasado a píxeles con `px`.

### 4 · Comprobar el trazado (siempre, antes de montar)
```
python3 SKILL/herramientas/comprobar_trazado.py plano.png plano-data.js
```
- Corrige **todos los `ERROR`** y vuelve a pasarlo hasta que diga «sin errores». Lee también los avisos: el tamaño
  total y los m² tienen que parecerse a los del plano.
- Crea `comprobacion.html` (el plano con el trazado encima, se abre sin servidor) y, si hay Pillow y el plano es PNG
  o JPG, `comprobacion.png`. **Mira esa imagen**: lo rojo (paredes) tiene que caer encima de los muros negros, lo
  azul en las ventanas, y ninguna flecha naranja (el frente de cada mueble) debe apuntar a una pared ni tapar una puerta.

### 5 · Montar la maqueta en un solo HTML
```
python3 SKILL/herramientas/montar_maqueta.py plano-data.js maqueta.html --titulo "Piso en calle Mayor"
python3 SKILL/herramientas/montar_maqueta.py plano-data.js maqueta.html --colores "#1f2a2e,#f4efe8,#c8643b"
```
Mete dentro del HTML el motor, los datos y las piezas de three.js. Lo único que carga de fuera es `three.min.js`
desde cdnjs.cloudflare.com (versión fija r128), que se permite en la vista previa de Claude.
- **En la app de Claude:** enseña `maqueta.html` en el chat (como artefacto o vista previa) y dalo también para
  descargar. **No lo partas en varios archivos ni cambies los `<script>`**: la vista previa solo carga código de
  cdnjs, y por eso todo va dentro.
- **Para una web que ya existe:** añade `--solo-seccion` y pega el bloque que sale donde vaya la maqueta. Una sola
  maqueta por página (el contenedor es `#maqueta`).
- **Para publicarla con su propio enlace, gratis:** entrar en app.netlify.com/drop y arrastrar una carpeta con el
  HTML llamado `index.html`.

### 6 · Revisar antes de enseñarla
1. Que se vea: suben las paredes y aparecen las etiquetas.
2. Pulsa **Nórdico** y **Moderno** y mira **Desde arriba** y **A ras de suelo**: ningún mueble atraviesa una pared,
   tapa una puerta o mira a la pared.
3. **Los m² y los dormitorios tienen que cuadrar con el anuncio.** Si no cuadran, avisa antes de publicar (a veces
   el plano del portal es de otra planta o de otra vivienda).
4. Al entregar, recuerda en una frase que las medidas son aproximadas y los muebles, orientativos (la maqueta ya lo
   dice debajo).

## Errores que ya se han cometido (no repetir)
- **Maqueta en blanco en el chat**: pasa si se cargan piezas de three.js desde otro sitio que no sea cdnjs. Monta
  siempre con `montar_maqueta.py`.
- **Paredes a altura real (2,5 m) tapan el interior.** Se dejan a 1,15 m con canto oscuro (`alturaCorte`).
- **Muebles más altos que el corte** sobresalen: el armario ya se ajusta solo; no subas `alturaCorte` de 1,3.
- **Giro con el signo cambiado** = camas y sofás mirando a la pared. `comprobar_trazado.py` lo detecta.
- **Paredes encima de las ventanas**: un tramo es pared o ventana, nunca las dos. También lo detecta.
- **La rueda del ratón no hace zoom hasta hacer clic en la maqueta** (a propósito, para no bloquear el scroll).
