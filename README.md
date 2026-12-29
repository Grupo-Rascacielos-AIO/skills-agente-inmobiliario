# Skills para agentes inmobiliarios

**Claude Code trabajando para tu inmobiliaria.** Un paquete de *skills* (habilidades) que convierten a Claude en tu copywriter, tu diseñador y tu equipo de marketing, con **tu** marca, **tus** colores y **tu** forma de hablar.

No hace falta saber programar. Le hablas a Claude como a un compañero de oficina y él hace el trabajo.

---

## Qué hay dentro

| Skill | Qué hace | Dile a Claude… |
|---|---|---|
| **mi-marca** | Configura tu marca una sola vez y todo lo demás sale «tuyo». Tres caminos: das tus colores y tipografía, eliges entre 3 diseños de muestra o la saca de tu Instagram o tu web. | «Configura mi marca» · «Saca mi marca de mi Instagram» · «Cambia mis colores» |
| **presentacion-scroll** | Webs de presentación de scroll inmersivo (paralaje, cifras que cuentan, galerías) con tu estilo: preséntate a un propietario, tu servicio, un inmueble o tu zona. | «Hazme una presentación de scroll para presentarme a un propietario» · «Cambia mi estilo» |
| **plano-3d** | Convierte el plano 2D de una vivienda en una maqueta 3D interactiva para web, con botón para amueblarla en estilo nórdico o moderno. | «Pasa este plano a 3D» (y adjuntas el plano) |
| **edificio-interactivo** | Para obra nueva y promotoras: la foto del edificio (real, render o hecha con IA) con cada planta clicable. Al pulsar una planta, la foto se acerca con una animación y se abre la vivienda en 3D, con precios, disponibilidad por puerta, 6 estilos de muebles (nórdico, moderno, japandi, art déco, mediterráneo) y fotos realistas de cada estilo. | «Hazme el edificio interactivo de esta promoción» (y adjuntas la foto y los planos) |
| **copywriter-inmobiliario** | Anuncios de portal, posts y carruseles de Instagram, guiones de reel listos para teleprompter, WhatsApp y emails a propietarios, respuestas a objeciones, tu bio y el texto de tu landing. | «Hazme el anuncio de Idealista de este piso: 3 dormitorios, 85 m²…» · «Un propietario me dice que mi comisión es muy alta, ¿qué le contesto?» |
| **informe-valoracion** | Pegas los testigos (comparables) y te hace el informe de precio para el propietario: €/m², homogeneización, 3 precios (salida, cierre, mínimo), riesgo de sobrevalorar y plan de venta. Listo para PDF. Orientativo, no es una tasación oficial. | «Valora este piso: 92 m², 3 hab., 3.º con ascensor… y estos son los testigos: [pegar]» |
| **preparar-videollamada** | Después del triaje, prepara la videollamada (o la visita de captación) con el propietario según su perfil (lleva meses sin vender, vende para comprar otra, herencia, separación, primera vez o inversor). Le das el link del portal o las fotos, el plano si lo hay, tus notas y los testigos, y te hace una sola presentación de scroll: su casa y sus fotos, el plano 3D amueblable, el plan de marketing con diagramas (pilares, embudo y calendario de 90 días), cómo se verá en el portal y en redes, y la valoración con el precio de salida, el mapa 3D de los testigos y la notaría. Trae una casa de ejemplo completa en `skills/preparar-videollamada/ejemplos/casa-ejemplo/`. Además, la imagen y el mensaje para WhatsApp y la chuleta con las preguntas y las objeciones de ese perfil. | «Prepara la videollamada con Carmen y Luis: estas son mis notas del triaje, el link de Idealista y los testigos» |
| **propuesta-propietario** | La propuesta de venta que compartes en pantalla en la videollamada, justo después del puente. Una página de scroll con tu marca y en el orden que cierra: lo que habéis hablado (con sus frases), tu pitch de un minuto, la valoración **sin precio** con un botón a tu informe, el plan semana a semana con calendario, anuncios de ejemplo en móviles, el diagrama «todos los caminos llegan a mí», el embudo con cifras orientativas y tus honorarios detrás de un botón, al final. Con la tecla G ves el guion de cada bloque y el «sí» que pides. Trae un ejemplo completo en `skills/propuesta-propietario/ejemplos/casa-ejemplo/`. | «Hazme la propuesta para Elena y Tomás: estas son mis notas, las fotos y el enlace de mi valoración» |
| **embudo-completo** | Monta tu embudo de captación de propietarios entero, de la idea a la campaña, como en la clase en directo «Empieza por valorar tu casa». Eliges el embudo (formulario instantáneo + «Hablemos», valorador, landing de registro o landing con vídeo → valorador), te propone 2-4 ángulos, escribe un brief común y te da las piezas una a una: anuncios (copys, guiones y diseños en foto), la landing en zip lista para «Subir .zip» en la RIC, el guion del vídeo, el vídeo corto y los mensajes de WhatsApp con el plan de seguimiento, la secuencia de emails y la presentación de la videollamada. Termina con el orden de montaje en la RIC y en Meta. Con Claude Code, cada pieza en su propia conversación. | «Monta mi embudo del valorador» · «Quiero un embudo completo para captar propietarios en Valencia» |
| **equipo-inmobiliario** | Para encargos grandes: Claude dirige un equipo (estratega, revisor y los especialistas que hagan falta: analista de mercado, copywriter, diseñador, community manager, captación…) que trabaja en paralelo, te consulta solo lo importante y te entrega todo en una carpeta con un informe. | «Prepara la captación de este piso» · «Monta mi plan de contenidos del mes» |
| **editar-video** | Edita tus vídeos a cámara: quita silencios, fallos y coletillas, deja la toma buena, pone subtítulos con tu marca y saca reels verticales de un vídeo largo. Si es un anuncio para Meta, lo saca en los tres formatos (9:16, 4:5 y 16:9). Aprende tu estilo: lo que te gusta lo apunta para el siguiente. Necesita Claude Code (procesa el vídeo en tu ordenador). | «Edita este vídeo y quítale los silencios» · «Sácame 5 reels de esta clase» · «Edítalo como este reel» · «Es un anuncio: sácamelo en los 3 formatos» |
| **tomas-de-recurso** | Revisa tu carpeta de vídeos (del ordenador o de Google Drive para escritorio), hace un catálogo con miniaturas, etiqueta cada toma por tema y calidad, encuentra duplicados y tomas inservibles y, solo si le dices que sí, la ordena en carpetas (sin borrar nada y con opción de deshacer). Después elige la mejor toma para cada frase de tu vídeo y la pone encima. | «Ordena mis vídeos del Drive» · «¿Qué tomas tengo de la cocina?» · «Ponme tomas de recurso en este vídeo» |
| **video-premium** | Un vertical con acabado de productora: tú recortada o recortado del fondo, palabras gigantes detrás de ti, fotos de la casa que salen de tu espalda, contadores, recorrido hasta los sitios cercanos, música y efectos de sonido. Todo en tu ordenador, sin programas de pago. Necesita Claude Code o Codex. | «Edítalo premium» · «Ponme el texto detrás» · «Quiero efecto wow» |
| **transiciones-ia** | Transiciones con inteligencia artificial en Higgsfield: la reforma que aparece mientras caminas, la habitación vacía que se amuebla, el cambio de sitio sin cortar. Prepara las imágenes, escribe el prompt por segundos y te dice los créditos antes de gastar. Necesita una cuenta de Higgsfield. | «Que la terraza se reforme mientras camino» · «Amuéblalo con IA» · «¿Cuánto me cuesta este vídeo?» |
| **sol-y-sombra** | A partir del plano de la vivienda (el mismo de plano-3d), una web donde el sol avanza por la casa según la ubicación y la orientación reales: por dónde entra a cada hora, horas de sol de cada estancia y terraza en verano e invierno y un vídeo para mandárselo al comprador. | «¿Cuántas horas de sol tiene este ático?» · «Hazme el simulador de sol de este piso» |

---

## ¿No usas Claude Code? Úsalas en la app de Claude

No necesitas terminal. Funciona en la app de Claude (web, escritorio o móvil):

1. **Ajustes → Capacidades**: activa «Ejecución de código y creación de archivos».
2. Descarga el ZIP de cada skill desde la página de [Releases](../../releases) de este repositorio o desde la web de descargas de tu formación. No los descomprimas.
3. **Skills → «+» → Subir una skill** y elige un ZIP (uno por skill). Actívala.
4. Crea un **Proyecto** llamado «Mi negocio inmobiliario» y dile: «Configura mi marca». Sube el archivo `mi-marca-inmobiliaria.md` que te devuelve al conocimiento del Proyecto y trabaja siempre dentro.

Los nombres de los menús pueden cambiar con las actualizaciones de Claude: si no los ves, busca «Skills» o «Capacidades» en los ajustes.

---

## Instalación en Claude Code

**Necesitas**: [Claude Code](https://claude.com/claude-code) instalado y una cuenta de Claude.

**1. Abre Claude Code** (en la terminal escribe `claude` y pulsa Enter, o abre la app de escritorio).

**2. Añade este catálogo de skills.** Copia y pega:

```
/plugin marketplace add Grupo-Rascacielos-AIO/skills-agente-inmobiliario
```

**3. Instala el pack completo.** Copia y pega:

```
/plugin install agente-inmobiliario@skills-agente-inmobiliario
```

Se abrirá el panel de plugins: confirma la instalación. Si te lo pide, ejecuta `/reload-plugins` o cierra y vuelve a abrir Claude Code. Listo.

> **¿Solo quieres una skill?** Instala por separado `mi-marca`, `presentacion-scroll`, `plano-3d`, `edificio-interactivo`, `copywriter-inmobiliario`, `informe-valoracion`, `preparar-videollamada`, `propuesta-propietario`, `embudo-completo`, `equipo-inmobiliario`, `editar-video`, `tomas-de-recurso`, `video-premium`, `transiciones-ia` o `sol-y-sombra`, por ejemplo:
> `/plugin install copywriter-inmobiliario@skills-agente-inmobiliario`
> (No instales a la vez el pack completo y skills sueltas: las tendrías repetidas.)

### Actualizar

Cuando haya novedades: escribe `/plugin`, entra en **Marketplaces**, elige `skills-agente-inmobiliario` y actualiza.

### Instalación manual (sin plugins)

Si prefieres no usar el sistema de plugins:

1. Descarga este repositorio (botón verde **Code → Download ZIP**) y descomprímelo.
2. Copia las carpetas que quieras de `skills/` dentro de la carpeta de skills de Claude:
   - Mac / Linux: `~/.claude/skills/`
   - Windows: `C:\Users\TU_USUARIO\.claude\skills\`
3. Debe quedar así: `~/.claude/skills/mi-marca/SKILL.md`, `~/.claude/skills/copywriter-inmobiliario/SKILL.md`, etc.
4. Reinicia Claude Code.

En terminal (Mac / Linux):

```bash
git clone https://github.com/Grupo-Rascacielos-AIO/skills-agente-inmobiliario.git
mkdir -p ~/.claude/skills
cp -R skills-agente-inmobiliario/skills/* ~/.claude/skills/
```

---

## La primera vez: configura tu marca

Antes de nada, dile a Claude:

> **Configura mi marca**

Te pedirá tus datos (nombre, agencia, zona, teléfono, email) y después elegirás cómo crear tu imagen:

- **A) Ya tengo marca**: le dices tus colores y tu tipografía.
- **B) Enséñame opciones**: te prepara 3 diseños de muestra con estilos distintos (editorial elegante, moderno minimal, cálido cercano), los abres en el navegador y eliges el que más te guste.
- **C) Sácala de lo que ya tengo**: le pasas tu Instagram, tu web o unas capturas y extrae tus colores, tu tipografía y tu tono.

Se guarda en tu ordenador, en `~/.claude/mi-marca-inmobiliaria.md`. A partir de ahí, todo lo que hagas sale con tu marca, sin repetírselo. Si te saltas este paso, la primera skill que uses te lo propondrá. Puedes cambiarla cuando quieras: «cambia mis colores», «ahora trabajo también en otra zona».

---

## Ejemplos para empezar

- «Escríbeme el anuncio para Fotocasa de este piso: [pega los datos].»
- «Dame 3 ganchos para un reel sobre por qué no conviene bajar el precio cada mes.»
- «Hazme un guion de reel de 40 segundos para captar propietarios en mi barrio, listo para teleprompter.»
- «Acabo de hacer una valoración a un propietario. Escríbeme el WhatsApp de hoy y los seguimientos.»
- «Me dice que lo vende él solo. ¿Qué le respondo?»
- «Prepara la captación de este ático: precio, anuncio, post, reel y mensaje al propietario.»

---

## Preguntas frecuentes

**¿Cuesta dinero?**
Las skills son gratis. Necesitas tu propia suscripción a Claude para usar Claude Code.

**¿Mis datos se suben a algún sitio?**
Tu marca se guarda en un archivo de tu ordenador. Las skills no envían nada a terceros. Lo que escribes a Claude se procesa como cualquier conversación con Claude.

**¿Lo que escribe Claude se puede publicar tal cual?**
Revísalo siempre. Comprueba que los datos del inmueble son correctos y que no promete nada que no puedas cumplir. La skill de copywriting incluye una guía básica de publicidad inmobiliaria en España, pero no sustituye a un abogado.

**¿Funciona si trabajo para una franquicia o una agencia?**
Sí. En «mi marca» pones el nombre de tu agencia y sus colores. Respeta siempre las normas de marca de tu agencia.

**No me aparecen las skills.**
Escribe `/plugin` y comprueba que `agente-inmobiliario` está instalado y activado. Después reinicia Claude Code.

**¿Puedo modificar las skills?**
Sí, son archivos de texto (`SKILL.md`). Licencia MIT: úsalas, cámbialas y compártelas.

---

## Para quien quiera curiosear

```
.claude-plugin/marketplace.json   ← catálogo de plugins
skills/<nombre>/SKILL.md          ← cada skill (instrucciones para Claude)
```

Licencia [MIT](LICENSE). Las tipografías de `skills/video-premium/fuentes/` (Poppins e Instrument Serif) tienen licencia libre SIL Open Font License 1.1.
