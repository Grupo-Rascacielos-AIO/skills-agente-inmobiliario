# Contrato de unificación · `preparar-videollamada` absorbe `landing-propietario`

> Documento de trabajo interno del squad (Arquitecto → Implementadores A y B). **No es parte de la skill**: se borra
> antes de publicar (lo borra A al final, ver §3). Rama `feat/preparar-videollamada`. Nada de commits ni push.

**Qué cambia en una frase:** una sola skill de alumno. Entra el link del portal (o fotos), el plano si lo hay y las
notas del triaje; sale **una** presentación (`presentacion.html` + `datos.js`) con las fotos, el plano 3D (si hay
plano), el plan de marketing estándar explicado con diagramas (pilares + embudo + calendario de 13 semanas), los
mockups de su casa en portal y redes, y la valoración cerrada hasta pulsar «Abrir». Se mantienen `adelanto.png`,
`mensajes.md` y `chuleta.html`. `landing-propietario` desaparece del kit.

**Decisiones de partida (no se discuten en la implementación):**
- El plan de marketing es **estándar** y vive en `comun.js` (`PLAN_ESTANDAR`). Si `datos.js` no trae `plan`, sale el
  estándar entero. Si trae una subclave (`plan.pilares`, `plan.embudo`, `plan.gantt`…), esa subclave **sustituye**
  a la estándar; el resto se queda como está. `plan: false` oculta las dos secciones del plan.
- Las cifras del embudo son **de ejemplo** y la página lo dice siempre con una etiqueta visible.
- Los mockups no llevan **ningún precio** hasta que se abre la valoración; al abrirla, la ficha del portal enseña
  la «salida recomendada».
- Sin plano → `plano.activo: false` → la sección del 3D no se pinta y no se carga three.js.
- Todo componente nuevo es HTML/CSS (nada de SVG dibujado a mano salvo los iconos de trazo de 24 px que ya existían).
- Solo variables de la plantilla actual: `--c-principal`, `--c-secundario`, `--c-acento`, `--f-titulos`,
  `--f-texto`, `--tinta`, `--papel`, `--suave`, `--linea`.

---

## 1 · Orden final de secciones de `presentacion.html`

Se mantiene el orden de Sergio. Dos ajustes, los dos para que se lea mejor en la llamada:

1. **El plan se parte en dos secciones** con fondo alterno: «El plan» (oscura: pilares + embudo) y «El calendario»
   (clara: Gantt). Así no hay una sección eterna y cada diagrama tiene su pantalla para comentarlo.
2. **Contacto va dentro de «Siguientes pasos»** (como ya hace la plantilla: firma + botones al final de la misma
   sección oscura). No hay sección de contacto aparte.

Lo valoré y lo descarto: subir la zona justo después del plano. Quedarían tres secciones oscuras seguidas
(galería → plano → zona); con el orden de Sergio se alternan claro/oscuro casi siempre.

| # | `id` | Sección | Fondo | Sale si… | Origen |
|---|---|---|---|---|---|
| 1 | `portada` | Portada con la foto, «Preparado para…», título y fecha de la cita | foto | siempre | existe |
| 2 | `contasteis` | Lo que me contasteis (citas del triaje) | claro | `triaje.length` | existe |
| 3 | `casa` | La casa: tipo + barrio, descripción, cifras y chips | claro | siempre | existe |
| 4 | `galeria` | Galería horizontal fija | oscuro | `casa.fotos.length` | existe |
| 5 | `plano-3d` | Maqueta 3D (sin muebles / nórdico / moderno; maqueta / arriba / ras de suelo) | oscuro (m3) | `plano.activo` | **nueva** (viene de la landing) |
| 6 | `angulo` | El ángulo del perfil (tarjetas / línea / pasos / partidas) | claro | siempre | existe |
| 7 | `plan` | El plan: pilares (6) + compradores (opcional) + embudo «de X personas a un comprador» | oscuro | `plan !== false` | **nueva** |
| 8 | `calendario` | 90 días, semana a semana: Gantt de 13 semanas (S0–S12) en 4 fases | claro | `plan !== false` | **nueva** |
| 9 | `mockups` | Así la va a ver quien la compre: portal (móvil), post 4:5, story 9:16, portada del vídeo | claro tintado (`.val`) | `mockups !== false` | **nueva** |
| 10 | `zona` | La zona (datos + cifras de testigos) | oscuro | siempre | existe |
| 11 | `metodo` | Cómo trabajo | claro | `metodo.length` | existe |
| 12 | `valoracion` | La valoración, cerrada hasta «Abrir la valoración» | claro tintado | siempre | existe |
| 13 | `siguientes` | Siguientes pasos + firma + WhatsApp / teléfono / email + pie | oscuro | siempre | existe |

Notas de comportamiento:
- **Valoración y mockups:** al pulsar «Abrir la valoración», además de lo de ahora, todos los elementos con
  `data-precio-salida` pasan de «Lo vemos juntos» a `eur(V.salida)`. Si no hay testigos, se quedan en «Lo vemos
  juntos».
- **Perfil 5 (primera vez)** usa tarjetas que hablan de fotos, filtros y primeras semanas: la skill escribe esas
  tarjetas sin repetir lo que ya dicen los pilares (que el ángulo hable de **su** casa, el plan del método).
- **Perfil 6 (partidas)** y **perfil 3 (pasos)**: no cambian; sus avisos fiscales automáticos se quedan.

---

## 2 · Esquema único de `datos.js`

Un solo objeto `window.DATOS`. Lo nuevo va marcado con `// NUEVO`. A crea `plantilla/datos.js` con este esquema
(textos entre `[corchetes]` para rellenar) como ficha de referencia; los modelos por perfil siguen siendo los
`ejemplos/*/datos.js`. Convenciones: `''`, `0`, `[]` u omitir = no sale. Los títulos (`titulo`) admiten
`<em>…</em>`; el resto de textos se escapan.

```js
/* Ficha de datos · presentacion.html + adelanto.html + chuleta.html
   Todo lo que cambia por propietario va aquí. Las plantillas no se tocan.
   NUNCA inventes: lo que no tengas, vacío y apuntado en `falta`. */
window.DATOS = {

  /* ---------- Marca (de ~/.claude/mi-marca-inmobiliaria.md) ---------- */
  marca: {
    nombre: '[Nombre del agente]',          // string · obligatorio
    agencia: '[Agencia]',                   // string · opcional
    telefono: '[600 000 000]',              // string · opcional (botón «llamar»)
    whatsapp: '[34600000000]',              // string, solo números con prefijo · opcional (botón WhatsApp)
    email: '[email]',                       // string · opcional
    zona: '[Zona de trabajo]',              // string · opcional (firma)
    color_principal: '#1F2A33',             // hex OSCURO (encima va texto blanco) · defecto '#1F2A33'
    color_secundario: '#F4EFE8',            // hex claro (fondo) · defecto '#F4EFE8'
    color_acento: '#B5653A',                // hex (botones, cursivas, barras) · defecto '#B5653A'
    tipografia_titulos: 'Newsreader',       // Google Fonts · defecto 'Newsreader'
    tipografia_texto: 'Hanken Grotesk',     // Google Fonts · defecto 'Hanken Grotesk'
    logo: '',                               // ruta relativa · opcional
    foto: '',                               // ruta relativa · opcional (si no, iniciales)
    usuario_redes: '',                      // NUEVO · string · opcional · el @ de los mockups sin «@».
                                            //   Defecto: agencia (o nombre) en minúsculas y sin espacios
    tono: 'cercano',                        // string · lo usa la skill al escribir
    estilo: 'elegante',                     // string · lo usa la skill al escribir
  },

  /* ---------- La cita ---------- */
  cita: {
    fecha_texto: '[Martes 24 de noviembre]',  // string · obligatorio
    fecha_corta: '[Mar 24 nov]',              // string · opcional (cabecera y adelanto)
    hora: '[19:00]',                          // string · obligatorio
    canal: '[Google Meet]',                   // string · chuleta
    enlace: '',                               // string · solo mensajes.md
    asistentes: '[Quién se conecta]',         // string · chuleta
  },

  propietarios: { nombres: '[Clara y Andrés]', tratamiento: 'vosotros' },  // tratamiento: 'tu' | 'vosotros' (defecto)
  perfil: { numero: 5, nombre: '[Primera vez, aún sin publicar]' },        // 1-6, ver perfiles.md

  triaje: [                                   // 2-4 citas con sus palabras
    { etiqueta: 'Por qué vendéis', texto: '[…]' },
  ],

  /* ---------- La casa ---------- */
  casa: {
    direccion: '[Calle …, 14 · 3.º B]',     // string · obligatorio (portada y chuleta)
    direccion_corta: '[Calle …]',           // string · obligatorio (título)
    articulo: '',                           // 'de la' | 'del' | 'de' · opcional (fuerza el artículo)
    barrio: '[Barrio]', ciudad: '[Ciudad]',
    tipo: 'Piso',                           // decide «Vuestro piso», «Tu ático», «Vuestra casa»
    palabra: '',                            // opcional · fuerza la palabra del título
    m2_construidos: 0, m2_utiles: 0,        // m2_utiles NUEVO · opcional (solo chuleta y cifras si no hay construidos)
    habitaciones: 0, banos: 0,
    planta: '', ascensor: false, exterior: false, anio: 0,
    parcela_m2: 0,                          // chalets
    estado: '',                             // p. ej. 'Reformado en 2019'
    extras: [],                             // chips
    descripcion: '',                        // 2-3 frases, solo datos reales
    foto_portada: 'fotos/salon.jpg',        // la más luminosa
    foto_adelanto: 'fotos/salon.jpg',       // defecto: foto_portada
    fotos: [                                // 4-10 · { src, pie } · el orden es el de la galería
      { src: 'fotos/salon.jpg', pie: 'Salón' },
    ],
    portal: { url: '', publicado_desde: '', precio_publicado: 0 },  // NUEVO · opcional · SOLO chuleta
                                            //   (nunca se pinta en la presentación ni en el adelanto)
  },

  /* ---------- Plano 3D (NUEVO) ----------
     activo:true exige en la carpeta plano-data.js (trazado con la skill plano-3d) y plano3d.js
     (copia de plantilla/plano3d.js). Sin plano: activo:false y la sección no existe. */
  plano: {
    activo: false,                                  // bool · defecto false
    titulo: 'Entra antes de <em>entrar</em>',       // defecto
    texto: 'Así entiende la distribución quien la vea antes de pedir la visita. Gírala, acércate y amuéblala con un toque.',  // defecto
    estilo_inicial: '',                             // '' | 'nordico' | 'moderno' · defecto '' (sin muebles)
    nota: 'Maqueta hecha a partir del plano. Medidas aproximadas y mobiliario orientativo.',  // defecto
  },

  /* ---------- Ángulo del perfil (sin cambios) ---------- */
  angulo: {
    tipo: 'tarjetas',                       // 'tarjetas' | 'linea' | 'pasos' | 'partidas'
    kicker: '', titulo: '', entradilla: '',
    items: [ { titulo: '', texto: '', cuando: '' /* solo linea */, total: false /* solo partidas */ } ],
    papeles: [],                            // solo 'pasos'
    nota: '',                               // 'pasos' y 'partidas' ponen su aviso fiscal si va vacío
  },

  /* ---------- Plan de marketing (NUEVO) ----------
     ESTÁNDAR: si omites `plan`, sale todo lo de abajo tal cual (vive en comun.js como PLAN_ESTANDAR).
     Cada subclave que escribas SUSTITUYE a la estándar entera. `plan: false` oculta #plan y #calendario.
     Los textos estándar son impersonales (valen para tú y vosotros), salvo el carril «Contigo/Con vosotros». */
  plan: {
    kicker: 'El plan',
    titulo: 'Estar publicado no es <em>estar vendiendo</em>',
    entradilla: 'La casa no va a ser un anuncio más. Este es el plan para que la vea quien la puede comprar, con la mejor imagen posible.',

    // Iconos: camara · sofa · cubo · megafono · personas · puerta · informe · precio
    // Si plano.activo y no has escrito plan.pilares, comun.js cambia el pilar 'sofa' por el de 'cubo' (abajo).
    pilares: [
      { icono: 'camara',   t: 'Fotos y vídeo que paran el scroll', d: 'Sesión con luz natural, gran angular y un vídeo corto en vertical para redes. La primera foto decide el clic.' },
      { icono: 'sofa',     t: 'Decoración virtual', d: 'Las estancias vacías o anticuadas se decoran en digital para que quien la vea se imagine viviendo allí. Siempre avisado como «decoración virtual».' },
      { icono: 'megafono', t: 'Portales y redes, bien dirigidos', d: 'Anuncio destacado en los portales y campañas en redes para quien busca en la zona y en ese rango de precio.' },
      { icono: 'personas', t: 'Compradores filtrados', d: 'Cada contacto se llama el mismo día y se comprueba si puede comprar (financiación y plazos) antes de enseñarle la casa.' },
      { icono: 'puerta',   t: 'Visitas agrupadas', d: 'Las visitas se concentran en pocos días, o en una jornada de puertas abiertas, para crear interés y comparar ofertas con calma.' },
      { icono: 'informe',  t: 'Informe cada lunes', d: 'Cuánta gente la ha visto, cuántos han preguntado, quién la ha visitado y qué opinan. Sin tener que llamar para preguntar.' },
    ],
    pilar_plano: { icono: 'cubo', t: 'Plano 3D y decoración virtual', d: 'Una maqueta que se gira y se amuebla antes de pedir la visita, y las estancias vacías decoradas en digital.' },

    // Opcional · defecto [] (no sale). Solo si el agente sabe quién compra en la zona (zona.datos): NUNCA inventado.
    compradores: [ /* { t: 'Parejas que vienen de alquiler', d: '…', argumento: 'Terraza y 3 dormitorios' } */ ],

    embudo: {
      titulo: '',                           // defecto: `De ${pasos[0].n} personas a <em>un</em> comprador`
      texto: 'Para vender una casa basta con una persona. Pero hay que encontrarla entre miles y filtrar a las demás antes de que entren en el salón.',
      de_ejemplo: true,                     // bool · defecto true → etiqueta «Cifras de ejemplo» + nota. Solo false con datos reales del agente
      nota: 'Cifras de ejemplo: cada casa tiene las suyas. Las reales las verás cada lunes en el informe.',
      pasos: [                              // 5-8 · n es string (admite '2–3') · el último lleva final:true
        { n: '20.000', t: 'Ven el anuncio',             d: 'En portales y redes, en la zona y en su rango de precio' },
        { n: '1.500',  t: 'Abren la ficha y el vídeo',  d: 'Interés real en la casa' },
        { n: '80',     t: 'Piden información',          d: 'Se les llama el mismo día' },
        { n: '30',     t: 'Pasan el filtro',            d: 'Presupuesto y financiación comprobados' },
        { n: '12',     t: 'Visitan la casa',            d: 'Solo quien puede comprar' },
        { n: '2–3',    t: 'Hacen oferta',               d: 'Por escrito' },
        { n: '1',      t: 'Compra',                     d: 'Al mejor precio y en las mejores condiciones', final: true },
      ],
    },

    gantt: {
      kicker: 'El calendario',
      titulo: '90 días, <em>semana a semana</em>',
      texto: 'Sabrás en cada momento qué toca y qué está hecho.',
      semanas: 13,                          // columnas S0…S12 · desde/hasta son índices INCLUSIVOS 0-12
      fases: [
        { t: 'Preparar',          desde: 0, hasta: 1 },
        { t: 'Lanzar',            desde: 2, hasta: 4 },
        { t: 'Visitas',           desde: 5, hasta: 8 },
        { t: 'Negociar y cerrar', desde: 9, hasta: 12 },
      ],
      // tono: 'principal' (fondo --c-principal, texto claro) · 'acento' (fondo --c-acento, texto blanco)
      //       'suave' (acento 16 % sobre papel) · 'claro' (blanco con borde --linea)
      carriles: [
        { t: 'La casa',     sub: 'Imagen',            barras: [ { desde: 0, hasta: 1,  t: 'Fotos, vídeo, decoración virtual y plano', tono: 'principal' },
                                                                 { desde: 2, hasta: 12, t: 'Anuncio vivo: se ajusta con lo que preguntan', tono: 'claro' } ] },
        { t: 'Redes',       sub: 'Anuncios',          barras: [ { desde: 1, hasta: 3,  t: 'Lanzamiento', tono: 'acento' },
                                                                 { desde: 4, hasta: 8,  t: 'Se queda el anuncio que mejor funciona', tono: 'suave' },
                                                                 { desde: 9, hasta: 12, t: 'Recordatorio a quien ya la vio', tono: 'claro' } ] },
        { t: 'Portales',    sub: 'Ficha destacada',   barras: [ { desde: 2, hasta: 12, t: 'Ficha destacada en los portales', tono: 'suave' } ] },
        { t: 'Compradores', sub: 'Llamada y filtro',  barras: [ { desde: 2, hasta: 4,  t: 'Llamada el mismo día y filtro de financiación', tono: 'acento' },
                                                                 { desde: 5, hasta: 8,  t: 'Visitas agrupadas', tono: 'suave' } ] },
        { t: 'Ofertas',     sub: 'Y cierre',          barras: [ { desde: 8, hasta: 10, t: 'Ofertas por escrito y negociación', tono: 'acento' },
                                                                 { desde: 11, hasta: 12, t: 'Arras, banco y notaría', tono: 'principal' } ] },
        { t: '{Contigo}',   sub: 'Informe y decisiones', barras: [ { desde: 0, hasta: 0, t: 'Encargo', tono: 'principal' },
                                                                    { desde: 4, hasta: 4, t: 'Revisión con datos', tono: 'acento' } ],
          hitos: [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12] },   // un punto por semana = informe del lunes
        // '{Contigo}' lo cambia comun.js por 'Contigo' o 'Con vosotros' según el tratamiento
      ],
    },
  },

  /* ---------- Mockups de su casa (NUEVO) ----------
     Los textos los escribe la skill (son para COMPRADORES, no para el propietario): solo datos reales de la casa,
     sin precio, sin promesas de plazo. Si falta un texto, el mockup sale con el texto por defecto indicado.
     `mockups: false` oculta la sección. */
  mockups: {
    kicker: 'Así la verán',
    titulo: 'Así la va a ver <em>quien la compre</em>',
    texto: 'Un adelanto del diseño. Las piezas de verdad salen de la sesión de fotos.',
    portal: {                               // ficha de portal en un móvil (portal genérico, sin logos de portales reales)
      titular: '',                          // ≤ 70 car. · tipo + lo mejor + zona. Defecto: `${casa.tipo} en ${casa.barrio}`
      texto: '',                            // ≤ 110 car. Defecto: casa.descripcion recortada
      foto: '',                             // defecto: casa.foto_portada
    },                                      // precio: «Lo vemos juntos» hasta abrir la valoración → salida recomendada
    post: {                                 // publicación 4:5 de red social (interfaz genérica, sin logos)
      foto: '',                             // defecto: casa.fotos[1] (o la portada)
      gancho: '',                           // 6-9 palabras sobre la foto. Defecto: casa.extras[0] o casa.tipo
      texto: '',                            // 1-2 frases + llamada a pedir visita. Defecto: ''
    },
    story: {                                // story / reel 9:16
      foto: '',                             // defecto: casa.fotos[2] (o la portada)
      posicion: 'center',                   // background-position para el recorte vertical
      texto: '',                            // ≤ 8 palabras, grande. Defecto: mockups.post.gancho
      boton: 'Pide tu visita',              // pegatina de enlace · defecto
    },
    portada: {                              // portada del vídeo de la casa (9:16, con botón de play)
      foto: '',                             // defecto: casa.foto_adelanto
      etiqueta: 'En venta',                 // etiqueta superior (+ « · barrio») · defecto 'En venta'
      titulo: '',                           // ≤ 5 palabras. Defecto: `${casa.tipo} en ${casa.barrio}`
      detalle: '',                          // defecto: adelanto.detalle
    },
  },

  /* ---------- Zona, método, valoración, siguientes (sin cambios) ---------- */
  zona: { titulo: '', datos: [ { titulo: '', texto: '' } ] },          // 3-4 datos REALES del agente
  metodo: [ { titulo: '', texto: '' } ],                                 // 4-5 pasos
  valoracion: {
    testigos: [ { id: 'T1', direccion: '', situacion: 'vendido' /* | 'en_venta' */, precio: 0, m2: 0, dias: 0, bajadas: 0, coef: 1, nota: '', descartar: '' } ],
    parametros: {},                         // ver valorar() en comun.js
  },
  siguientes: [ { titulo: 'Hoy', texto: '' } ],                         // 3

  /* ---------- Solo chuleta ---------- */
  falta: [],                                // lo que no tienes o has supuesto (también: «sin plano» si no hay)

  /* ---------- Adelanto (sin cambios) ---------- */
  adelanto: { etiqueta: '', frase: '', detalle: '', fotos_extra: [], foto_posicion: '' },

  /* ---------- Chuleta (sin cambios) ---------- */
  chuleta: { objetivo: '', marco: '', preguntas: [], objeciones: [ { dice: '', respondes: '' } ] },
};
```

**Funciones nuevas en `comun.js` (A)** — se exportan en `window.UT`:
- `PLAN_ESTANDAR` (el bloque `plan` de arriba, tal cual) y `MOCKUPS_ESTANDAR` (los textos por defecto de `mockups`).
- `plan()` → `null` si `D.plan === false`; si no, fusión por subclave (`Object.assign({}, PLAN_ESTANDAR, D.plan)`,
  y lo mismo dentro de `embudo` y `gantt` para `titulo/texto/nota/de_ejemplo/kicker`; `pasos`, `fases`, `carriles`,
  `pilares` y `compradores` se sustituyen enteros). Aplica `pilar_plano` si `D.plano.activo` y el agente no escribió
  `pilares`. Sustituye `{Contigo}` según `tratamiento`. Calcula el título del embudo si va vacío.
- `mockups()` → `null` si `D.mockups === false`; si no, rellena los defectos de arriba a partir de `casa`, `marca`
  y `adelanto`.
- `usuario()` → `marca.usuario_redes` o slug de `agencia || nombre` (minúsculas, sin tildes ni espacios).

---

## 3 · Ficheros: qué se crea, modifica o borra, y quién

Regla: **A y B no comparten ningún fichero.** B solo escribe dentro de `ejemplos/casa-ejemplo/` los ficheros de su
lista; A no los toca. Los ficheros de plantilla que tiene que llevar `casa-ejemplo` los copia A en su **fase 2**,
cuando B haya terminado. B prueba su caso con una copia temporal de la plantilla en su scratchpad, nunca en el repo.

Rutas relativas a `skills/` salvo las de la raíz del repo.

### Implementador A

**Fase 1 (en paralelo con B)**

| Acción | Fichero | Qué |
|---|---|---|
| Modificar | `preparar-videollamada/plantilla/presentacion.html` | Secciones 5, 7, 8, 9 de §1 con los componentes de §4; CSS del 3D integrado (de `landing-propietario/plantilla/plano3d.css` = `plano-3d/plantilla/seccion.html`) y alias en `:root`: `--color-principal:var(--c-principal);--color-secundario:var(--c-secundario);--color-acento:var(--c-acento);--font-titulos:var(--f-titulos);--font-texto:var(--f-texto)`. Carga de three.js r128 + `plano-data.js` + `plano3d.js` **solo** si `plano.activo` (mismas URL y orden que la landing). Iconos `ico()` copiados de `landing-propietario/plantilla/index.html` (l. 255-268) **antes** de borrarla. Al abrir la valoración, rellenar `[data-precio-salida]`. |
| Modificar | `preparar-videollamada/plantilla/comun.js` | `PLAN_ESTANDAR`, `MOCKUPS_ESTANDAR`, `plan()`, `mockups()`, `usuario()` (§2). Nada más cambia. |
| Crear | `preparar-videollamada/plantilla/plano3d.js` | Copia **idéntica** de `plano-3d/motor/plano3d.js` (`cp`; comprobar con `cmp`). |
| Crear | `preparar-videollamada/plantilla/datos.js` | La ficha comentada de §2 con `[corchetes]`. |
| Sin cambios | `plantilla/adelanto.html`, `plantilla/chuleta.html` | Salvo: la chuleta añade una línea «Plano 3D: sí / no (falta)» y, si existe, `casa.portal` (publicado desde, precio publicado). |
| Modificar | `preparar-videollamada/SKILL.md` | Description larga con los disparadores de la landing absorbidos («landing para el propietario», «plan de marketing de esta casa», «propuesta de venta», «con este link de Idealista», «convierte este anuncio en una web», «plano 3D en la presentación»…). Paso 1: entrada = link del portal o fotos + plano + triaje (incorporar `referencia/desde-un-portal.md`). Paso nuevo «Plano 3D (si hay plano)»: usar la skill `plano-3d` para `plano-data.js`, copiar `plantilla/plano3d.js`, `plano.activo: true`, comprobar con su herramienta; sin plano → `activo:false` + «sin plano» en `falta`; sin la skill `plano-3d` instalada → igual que sin plano. Paso nuevo «Plan y mockups»: el plan se deja estándar salvo ajuste del perfil (tabla de perfiles.md); la skill escribe `mockups.portal.titular`, `post.gancho`, `post.texto`, `story.texto`. Tabla de piezas: una presentación (sin «landing» aparte). Revisión: añadir plano (paredes suben, nórdico/moderno), embudo, Gantt (scroll interno a 375 px sin desborde de página), mockups (sin precio hasta abrir). Modo app: inlinear también `plano-data.js` y `plano3d.js`. Checklist ampliada. Aviso de derechos de las fotos del portal (de la landing). |
| Modificar | `preparar-videollamada/perfiles.md` | Una línea «Plan» por perfil: 1 estándar (carril «La casa»: «Fotos nuevas y anuncio rehecho») · 2 estándar · 3 estándar · 4 pilar `puerta` → «Visitas filtradas y discretas: solo compradores con financiación comprobada, con cita, sin puertas abiertas» · 5 estándar (es el que más luce) · 6 si está alquilado, pilar `puerta` → «Visitas pactadas con el inquilino». |
| Crear | `preparar-videollamada/referencia/desde-un-portal.md` | Movido de `landing-propietario/referencia/desde-un-portal.md`, con «landing» → «presentación». |
| Crear | `preparar-videollamada/referencia/publicar.md` | Adaptado de la landing: solo **después** de la llamada, con `noindex`, sin datos del propietario en la URL, Netlify Drop o Vercel. |
| Sin cambios | `preparar-videollamada/scripts/capturar-adelanto.sh` | — |
| Modificar ×6 | `preparar-videollamada/ejemplos/perfil-{1..6}-*/datos.js` | Añadir `plano: { activo: false }`, `mockups` (titular, gancho, texto y story.texto propios de cada casa, con datos que ya están en su `datos.js`), `plan` solo con el ajuste del perfil (4 y 6; el resto lo omite). |
| Modificar ×6 | `ejemplos/perfil-*/presentacion.html`, `ejemplos/perfil-*/comun.js` | Copia de la plantilla nueva (`cp`). |
| Modificar ×6 | `ejemplos/perfil-*/_capturas/` | Rehacer `escritorio-portada.png` y `movil-portada.png` solo si cambian; añadir `escritorio-plan.png`, `escritorio-calendario.png`, `movil-mockups.png`. |
| Borrar | `landing-propietario/` (entera) | `git rm -r`. Después de haber copiado iconos, CSS del 3D y las dos referencias. |
| Borrar | `../zips/landing-propietario.zip` | — |
| Borrar | `../_capturas/landing-*.jpg` (14) | Solo si ningún fichero las enlaza tras el cambio del README (comprobar con `grep`). |
| Modificar | `../.claude-plugin/marketplace.json` | Quitar el plugin `landing-propietario`; quitar «landing de propietario» de la descripción general; `agente-inmobiliario` 1.2.0 → 1.3.0; `preparar-videollamada` 1.0.0 → 2.0.0 con descripción nueva (presentación con fotos, plano 3D, plan de marketing, mockups y valoración aparte; adelanto; chuleta). |
| Modificar | `../scripts/empaquetar-zips.py` | Quitar `landing-propietario` de `CORTAS`. Nueva corta (179 car., ya medida): «Prepara la videollamada con un propietario: presentación con su casa, plano 3D, plan de marketing y valoración aparte, adelanto para WhatsApp y chuleta. «Prepara la videollamada».» Ejecutarlo al final para que pase el `assert` (regenera `zips/` en local; no se publica). |
| Modificar | `../README.md` | Quitar la fila de `landing-propietario` y su mención en «¿Solo quieres una skill?»; reescribir la fila de `preparar-videollamada`. |
| Modificar | `mi-marca/SKILL.md` (l. 18), `equipo-inmobiliario/SKILL.md` (l. 69), `copywriter-inmobiliario/SKILL.md` (l. 56), `plano-3d/SKILL.md` (description + l. de «la landing completa…») | Cambiar la referencia a `landing-propietario` por `preparar-videollamada`. Solo esas líneas. |

**Fase 2 (cuando B entregue)**

| Acción | Fichero | Qué |
|---|---|---|
| Crear | `ejemplos/casa-ejemplo/presentacion.html`, `comun.js`, `adelanto.html`, `chuleta.html`, `plano3d.js` | Copias de la plantilla. |
| Crear | `ejemplos/casa-ejemplo/adelanto.png`, `chuleta.pdf`, `_capturas/*` | Con `capturar-adelanto.sh` y Chrome sin ventana; capturas de escritorio (1440) y móvil (375) de portada, plano, plan, calendario, mockups y valoración abierta. |
| Modificar | `preparar-videollamada/SKILL.md` | Mencionar `ejemplos/casa-ejemplo/` como el ejemplo completo (con plano y mockups). |
| Verificar | todo el repo | Grep de limpieza (abajo), sin scroll horizontal a 375 px en las 7 presentaciones, consola sin errores, `python3 scripts/empaquetar-zips.py` pasa. |
| Borrar | `preparar-videollamada/CONTRATO-UNIFICACION.md` | Este documento. Último paso. |

### Implementador B

Solo crea, y solo dentro de `skills/preparar-videollamada/ejemplos/casa-ejemplo/`:

| Fichero | Qué |
|---|---|
| `datos.js` | Caso completo según §2, perfil 5 (primera vez, aún sin publicar), `plano.activo: true`, `estilo_inicial: 'nordico'`, `mockups` con todos los textos, `plan` omitido (estándar), 7 testigos inventados coherentes (4 vendidos, 3 en venta, ninguno a más de un 15 % de la mediana). Cabecera: «EJEMPLO FICTICIO · …». |
| `plano.svg` | El plano 2D «del anuncio» (entrada de la skill): muros negros, puertas con arco, nombres y m² de cada estancia, cota del salón. 100 px = 1 m, margen 50 px → 1240 × 1100 px. |
| `plano-data.js` | Trazado de `plano.svg` con el formato de `plano-3d/plantilla/plano-data.js`, comprobado con `plano-3d/herramientas/comprobar-trazado.html` (sin errores de giro ni muebles atravesando paredes). |
| `fotos/*.jpg` | Las 10 de la lista de abajo, nombres exactos. |
| `fotos/CREDITOS.md` | Fuente y licencia de cada foto. |
| `mensajes.md` | Con la estructura de `ejemplos/perfil-5-primera-vez/mensajes.md` y la regla de copies sin fricción. |

**Datos ficticios fijos del caso** (para que plano, fotos y textos cuadren):
- Agente: Marta Ibáñez · agencia «Ibáñez Casas» · 600 000 007 · `34600000007` · marta@ejemplo.com · zona «Valencia
  norte» · principal `#1E3A34`, secundario `#F4EFE6`, acento `#C8643B` · Fraunces + DM Sans · sin logo ni foto.
- Propietarios: Clara y Andrés · vosotros. Cita: Martes 24 de noviembre · Mar 24 nov · 19:00 · Google Meet.
- Casa: Calle de los Tilos, 14 · 3.º B · Benimaclet, Valencia · Piso · 92 m² construidos, 80 útiles · 3 dormitorios ·
  2 baños (uno en suite) · 3.ª con ascensor · exterior · 1998 · terraza de 8 m² · sin anuncio publicado.

**Programa del plano** (metros, origen en la esquina exterior superior izquierda; caja exterior 11,4 × 8,0 m; muro
exterior 0,20 m, interior 0,10 m; norte arriba). Útiles ≈ 80 m²:

| Estancia | x (m) | y (m) | m² | Suelo | Muebles |
|---|---|---|---|---|---|
| Dormitorio 1 (principal) | 0,2 – 3,9 | 0,2 – 3,6 | 12,6 | madera | cama 1,6 · 2 mesillas · armario 1,8 |
| Baño 1 (en suite, puerta al D1) | 4,0 – 5,3 | 0,2 – 3,6 | 4,4 | gres | ducha · lavabo · inodoro |
| Dormitorio 2 | 5,4 – 8,4 | 0,2 – 3,6 | 10,2 | madera | cama 0,9 · escritorio · armario 1,2 |
| Dormitorio 3 (o despacho) | 8,5 – 11,2 | 0,2 – 3,6 | 9,2 | madera | cama 0,9 · escritorio |
| Pasillo | 2,8 – 8,6 | 3,7 – 4,6 | 5,2 | madera | — |
| Salón-comedor (destacada) | 0,2 – 5,9 (+ L 0,2 – 2,7 × 3,7 – 4,6) | 4,7 – 7,8 | 20,0 | madera | sofá 2,2 · mesa centro · alfombra · mueble TV · comedor · planta |
| Baño 2 (puerta al pasillo) | 6,0 – 7,2 | 4,7 – 7,8 | 3,7 | gres | ducha · lavabo · inodoro |
| Recibidor (puerta de entrada en el muro sur, x 7,5 – 8,4) | 7,3 – 8,6 | 4,7 – 7,8 | 4,0 | madera | aparador 1,0 |
| Cocina (independiente, puerta al recibidor) | 8,7 – 11,2 | 3,7 – 7,8 | 10,3 | baldosa | cocinaLineal 3,0 |
| Terraza (fuera de la caja, salida desde el salón) | 0,5 – 4,5 | 8,0 – 10,0 | 8,0 | baldosa | planta ×2 |

Ventanas: fachada norte en los tres dormitorios; muro sur del salón (salida a terraza en x 1,0 – 4,0, como hueco);
muro este de la cocina. Etiquetas con estos m² (coma decimal). Si al trazar algo no cuadra, se ajusta el plano, no
las cifras de `datos.js` (92 / 80 / 3 / 2 / 8).

**Fotos** (JPG horizontal 3:2 o 4:3, 1600 px de ancho, ≤ 350 KB cada una, misma luz y estilo: piso mediterráneo
reformado, suelos de madera clara, paredes blancas; **sin personas, sin marcas, sin textos ni logos visibles**;
licencia libre tipo Unsplash/Pexels, apuntada en `CREDITOS.md`; se pueden reutilizar las de
`ejemplos/perfil-2-vende-para-comprar/fotos/` si encajan, copiándolas, no moviéndolas):

| Fichero | Estancia | Encuadre | Uso por defecto |
|---|---|---|---|
| `fachada.jpg` | Edificio | Bloque residencial de 5-6 plantas con balcones, desde la acera de enfrente, contrapicado suave, cielo despejado | galería (última) |
| `salon.jpg` | Salón-comedor | Gran angular desde la esquina contraria al ventanal, se ven sofá, comedor y la salida a terraza, luz de tarde | portada, adelanto, ficha de portal |
| `salon-terraza.jpg` | Salón → terraza | Desde dentro hacia la terraza con la corredera abierta, plantas fuera | post 4:5 |
| `cocina.jpg` | Cocina | Desde la puerta, frente lineal completo y ventana al fondo | galería |
| `dormitorio-principal.jpg` | Dormitorio 1 | Cama de matrimonio de frente con cabecero contra la pared, ventana lateral | galería, adelanto (mini) |
| `bano-suite.jpg` | Baño 1 | Ducha con mampara y lavabo suspendido, encuadre vertical recortable a 4:3 | galería |
| `dormitorio-2.jpg` | Dormitorio 2 | Cama individual y escritorio bajo la ventana | galería |
| `dormitorio-3.jpg` | Dormitorio 3 | Montado como despacho: escritorio, silla y estantería | galería |
| `bano-2.jpg` | Baño 2 | Plato de ducha, espejo y lavabo, encuadre frontal | galería |
| `terraza.jpg` | Terraza | Mesa pequeña y dos sillas, plantas, vistas a calle arbolada; con aire para el recorte 9:16 | story 9:16, adelanto (mini) |

Orden de `casa.fotos`: salon, salon-terraza, terraza, cocina, dormitorio-principal, bano-suite, dormitorio-2,
dormitorio-3, bano-2, fachada. `mockups.story.foto: 'fotos/terraza.jpg'`, `mockups.post.foto:
'fotos/salon-terraza.jpg'`. `adelanto.fotos_extra`: terraza, cocina, dormitorio-principal.

---

## 4 · Componentes nuevos (HTML/CSS, responsive a 375 px)

Comunes: todo con las variables de la marca; `min-width:0` en hijos de grid; nada provoca scroll horizontal de la
página (lo que necesite ancho hace scroll **dentro** de su caja). Clase `.rv` para aparecer al hacer scroll, como el
resto. Prefijos de clase propios para no chocar con lo existente (`.barra`, `.precio`, `.pista` ya se usan).

### 4.1 Pilares (`#plan`, sección `.sec.oscura`)
- `.pilares`: grid 3 columnas → 2 (≤ 860) → 1 (≤ 560). Celdas separadas por 1 px de
  `color-mix(in srgb,var(--c-secundario) 16%,transparent)` (mismo truco que `.zona-grid`).
- `.pilar`: icono 32 px en `--c-acento` (`ico()` de trazo, 1,6), `h3` en `--f-titulos`, texto al 70 % de
  `--c-secundario`.
- Compradores (si hay): `.compradores` grid 3 → 1; tarjeta clara (`#fff` sobre oscuro no: usar
  `color-mix(in srgb,var(--c-secundario) 8%,transparent)` con borde), etiqueta `argumento` como píldora acento.

### 4.2 Embudo (`#plan`, debajo de los pilares)
- Cabecera: `h3` grande con el título («De 20.000 personas a *un* comprador») + texto + **etiqueta «Cifras de
  ejemplo»** (píldora con borde punteado, junto al título) si `de_ejemplo`.
- `.emb` (lista) → `.emb-paso`: grid `minmax(0,1fr) 180px`, gap 20 px. Dentro, `.emb-barra` centrada
  (`margin:0 auto`), alto 58 px, radio 12, `display:flex;justify-content:space-between`, texto `t` a la izquierda y
  `n` grande (`--f-titulos`, 1,6 em) a la derecha. **Ancho decreciente** calculado:
  `width: calc(100% - i * (76% / (pasos-1)))` → de 100 % a 24 %, con `min-width:min(210px,100%)`.
  Fondo `color-mix(in srgb,var(--c-secundario) 9%,transparent)` + borde 1 px al 16 %. El paso `final`: fondo
  `--c-acento`, texto blanco.
- `d` a la derecha en la columna de 180 px, 0,85 em, al 55 %.
- Animación: las barras entran de `scaleX(.2)` a 1 con retardo `i*90ms` al aparecer (respetar
  `prefers-reduced-motion`).
- ≤ 640: `.emb-paso` a una columna; `d` debajo de la barra, alineado con ella; barras con el mismo % (sobre 343 px
  la última mide ~210 px por el `min-width`: cabe «Compra 1»).
- Nota de ejemplo al pie, 0,8 em, borde izquierdo acento (como `.nota`).

### 4.3 Gantt (`#calendario`, sección `.sec` clara)
- `.gantt-caja`: `overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:20px; border:1px solid
  var(--linea); background:#fff`. Pista de «Desliza para ver las 13 semanas →» visible ≤ 860.
- `.gantt`: `display:grid; grid-template-columns:170px repeat(var(--sem),minmax(0,1fr)); min-width:960px`
  (≤ 860: `min-width:780px`, primera columna 132 px). `--sem` = `gantt.semanas`.
- Fila 1: fases (`.g-fase`, `grid-column: (desde+2) / (hasta+3)`), mayúsculas espaciadas en `--c-acento` sobre
  `color-mix(in srgb,var(--c-acento) 6%,#fff)`, separadas por borde izquierdo.
- Fila 2: cabeceras S0…S12 (`.g-sem`), 0,75 em, `--suave`.
- Una fila por carril: `.g-carril` (columna 1, `position:sticky; left:0; background:#fff; z-index:1`, con `sub`
  en `small`) + línea de fondo `.g-linea` (`grid-column:2 / -1`) + sus `.g-bar` con `grid-column:(desde+2) /
  (hasta+3)` y `grid-row` del carril. Tonos:
  - `principal`: `background:var(--c-principal); color:var(--c-secundario)`
  - `acento`: `background:var(--c-acento); color:#fff`
  - `suave`: `background:color-mix(in srgb,var(--c-acento) 16%,var(--papel))`
  - `claro`: `background:#fff; border:1px solid var(--linea)`
  Barra: radio 10, padding 8 × 10, 0,78 em, `line-height:1.25`, `overflow:hidden` (texto corto; si la barra es de
  una semana, el texto puede partir en dos líneas).
- `hitos`: puntos de 9 px en `--c-acento` centrados en su celda (`.g-hito`), en la fila del carril, por debajo de
  las barras (si coinciden, manda la barra).
- Animación opcional: las barras crecen de izquierda a derecha (`scaleX`) al entrar.

### 4.4 Mockups (`#mockups`, sección `.sec.val`)
- `.mock-fila`: flex con 4 teléfonos, `gap:clamp(16px,2.4vw,28px)`, `justify-content:center`. ≤ 1100: `overflow-x:auto;
  scroll-snap-type:x mandatory; justify-content:flex-start; padding:0 var(--gutter) 20px; margin:0
  calc(var(--gutter)*-1)` (rompe el `.wrap` sin desbordar la página: el `body` ya tiene `overflow-x:hidden`) y cada
  teléfono `scroll-snap-align:center`. Debajo de cada uno, su pie (`.mock-pie`: «Ficha en el portal», «Post»,
  «Story», «Portada del vídeo»).
- `.movil`: `flex:0 0 min(250px,76vw); aspect-ratio:9/19.5; border-radius:38px; background:#111; padding:10px;
  box-shadow:0 40px 80px -36px rgba(0,0,0,.45)`. `.pantalla`: radio 30, `overflow:hidden`, fondo blanco,
  `font-family:system-ui` (las apps no usan la tipografía del agente), texto `#111`, `display:flex;
  flex-direction:column`. Todo en `px` relativos al teléfono (no `em` del body) para que no cambie con el tamaño de
  letra de la página.
- **Portal**: barra «Portal inmobiliario ♡» (genérica, sin logos de portales reales) · foto `aspect-ratio:4/3` con
  contador «1/N» · precio en grande `data-precio-salida` («Lo vemos juntos» en gris hasta abrir) · titular (2
  líneas máx., `-webkit-line-clamp:2`) · etiquetas m² / hab. / baños / planta · texto (3 líneas, clamp) · botón
  «Pedir visita» en `--c-acento`.
- **Post 4:5**: cabecera con avatar (foto del agente o iniciales sobre `--c-acento`) + `usuario()` · foto
  `aspect-ratio:4/5` con `gancho` encima abajo (`--f-titulos`, blanco, sombra) · fila de iconos de trazo (me gusta,
  comentar, enviar, guardar) · «**usuario** texto» con clamp de 3 líneas.
- **Story 9:16**: la pantalla entera es la foto (`background-size:cover`, `posicion`) con degradado inferior; arriba
  3 barritas de progreso (la 1.ª llena) + avatar + usuario + «ahora»; `texto` grande en `--f-titulos` blanco; abajo
  pegatina blanca con el `boton` y un icono de enlace, en `--c-principal`.
- **Portada del vídeo 9:16**: foto + velo de `--c-principal` como el del adelanto (degradado de transparente a 90 %)
  · etiqueta superior «{portada.etiqueta} · {barrio}» (defecto «En venta») · `titulo` grande · `detalle` con punto acento · botón de play circular
  centrado (blanco al 85 %, triángulo en CSS con `clip-path`). Sin fecha de la cita ni nombre del propietario: es
  para compradores.
- Nota bajo la fila: `mockups.texto` («Un adelanto del diseño…»).

### 4.5 Plano 3D (`#plano-3d`)
- Marcado idéntico al de `plano-3d/plantilla/seccion.html` (mismo `#maqueta`, `data-muebles`, `data-vista`,
  `data-giro`), con `titulo`, `texto` y `nota` de `D.plano`. CSS `.m3` incrustado en el `<style>` de la plantilla
  (ya responsive: 480 px de alto ≤ 640). El motor lee `--color-*` vía los alias de `:root`.
- Si `!plano.activo`: la `<section>` se elimina del DOM (`remove()`), no se carga ningún script.

---

## 5 · Lo que NO entra

- **Higgsfield, Remotion, vídeo generado, Gaussian splatting** ni cualquier herramienta de pago o con créditos. El
  plano 3D es el de la skill `plano-3d` (three.js r128 por CDN, gratis).
- **Marca AIO** ni nada interno: ni nombres, ni colores, ni textos, ni URLs, ni la palabra «Rascacielos». La
  referencia visual privada solo inspiró la estructura del embudo, el Gantt y los perfiles de comprador; **no se
  copia** ningún texto, cifra, clase ni color de ella.
- **Logos o interfaces de marcas reales** en los mockups (portales, Instagram, WhatsApp): todo genérico.
- **Precios** en el adelanto, en los mockups antes de abrir la valoración, o el precio publicado del portal en la
  presentación.
- **Informe semanal con KPIs** como sección propia (la landing lo tenía): queda como pilar y como puntos del Gantt.
- **Puntos fuertes y sección del agente** de la landing: los cubren «la casa», el ángulo y la firma de «siguientes».
- **Estilos visuales** `elegante / moderno / minimalista / calido` de la landing (`body.estilo-*`): la presentación
  sigue con un solo diseño que toma colores y tipografías de la marca.
- **Nuevos estilos de muebles** o el motor de `edificio-interactivo`.
- **Publicar** nada, ni regenerar la release, ni subir ZIP. Sin `npm ci/install` (para servir en local:
  `python3 -m http.server`).
- **Analítica, formularios o envío de datos**: la presentación sigue siendo un HTML estático sin servidor.

### Grep de limpieza (A, fase 2, antes de dar por bueno)
```bash
cd "/Users/sergioblanco/Claude Code Sergio/skills-agente-inmobiliario"
P='AIO|Rascacielos|agenteinmobiliario|Sergio|Fátima|Fatima|Anna|supabase|ghl|vercel\.app|aio-sales|campus|sk-|token|password|landing-propietario'
grep -rniE "$P" --exclude-dir=.git --exclude-dir=zips . | grep -v 'Grupo-Rascacielos-AIO/skills-agente-inmobiliario'
```
Solo se aceptan coincidencias de la URL del repo/marketplace. `landing-propietario` no debe quedar en ningún fichero.
