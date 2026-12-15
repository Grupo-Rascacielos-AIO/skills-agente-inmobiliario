/* ═══════════════════════════════════════════════════════════════════════════
   PROPUESTA AL PROPIETARIO · ficha de datos
   Todo lo que cambia por casa va aquí. propuesta.html, pinta.js, sistema.js y
   estilo.css NO se tocan.

   Reglas (no se negocian):
   - El PRECIO DEL INMUEBLE no va en ningún campo: solo en la valoración (valoracion.enlace).
   - Los HONORARIOS solo van en `honorarios` (salen en el pop-up, tras pulsar el botón).
   - NUNCA inventes: frases del propietario, cifras, red, servicios. Lo que no tengas,
     se pregunta o se quita (borra la línea o deja la lista vacía y no sale).
   - Los textos admiten <em>…</em> (palabra destacada, en cursiva y degradado) y <b>…</b>.
   - Iconos disponibles (campo `icono`): casa, reloj, cruz, escudo, camara, filtro, red,
     check, diana, altavoz, llave, apreton, firma, edificio, vendido, mapa, grafico, ficha,
     herramienta, instagram, pantalla, pagina, personas, persona, telefono, calendario,
     ojo, estrella, video, maleta, corazon, papeles.
   ═══════════════════════════════════════════════════════════════════════════ */
window.DATOS = {

  /* ---------- Marca (de ~/.claude/mi-marca-inmobiliaria.md) ---------- */
  marca: {
    nombre: '[Nombre del agente]',        // obligatorio · sale en la barra y en el diagrama
    agencia: '[Agencia]',                 // opcional
    telefono: '[600 000 000]',            // opcional · pie
    email: '[email]',                     // opcional · pie
    zona: '[Zona de trabajo]',            // opcional · pie
    color_principal: '#1F2A33',           // hex OSCURO · de él salen los fondos
    color_secundario: '#F4EFE8',          // hex claro · textos claros y degradados
    color_acento: '#B5653A',              // hex · botones, último hito, último paso del embudo
    tipografia_titulos: 'Newsreader',     // Google Fonts · defecto 'Newsreader'
    tipografia_texto: 'Hanken Grotesk',   // Google Fonts · defecto 'Hanken Grotesk'
    logo: '',                             // ruta relativa (p. ej. 'logo.png') o URL · si no, va el nombre
    usuario_redes: '',                    // el @ de los mockups, sin «@» · defecto: agencia en minúsculas
  },

  /* ---------- Para quién y cuándo ---------- */
  propietarios: { nombres: '[Nombres]', tratamiento: 'vosotros' },  // tratamiento: 'vosotros' | 'tu'
  fecha: '[15 de diciembre]',             // sale en la portada: «Preparado para … · fecha»
  orden: 'valoracion-antes',              // 'valoracion-antes' (pitch → valoración → plan → honorarios)
                                          // 'plan-antes'       (pitch → plan y tiempos → valoración → honorarios)

  /* ---------- La casa (SIN precio) ---------- */
  casa: {
    direccion: '[Calle …, 00 · 2.º A]',   // portada y valoración
    direccion_corta: '[Calle …, 00]',     // barra y título de la pestaña
    ciudad: '[Ciudad]',
    palabra: 'casa',                      // «Plan de venta de vuestra casa / vuestro piso…» · defecto 'casa'
    datos: ['[90 m²]', '[3 hab.]', '[2 baños]'],   // chips de la portada · solo datos reales
    fotos: [                              // las del propietario o su anuncio · 4-6 · { src, pie }
      { src: 'fotos/fachada.jpg', pie: 'Fachada' },   // 0 · portada grande
      { src: 'fotos/salon.jpg', pie: 'Salón' },       // 1 · portada y anuncio de foto
      { src: 'fotos/balcon.jpg', pie: 'Balcón' },     // 2 · portada y reel
      { src: 'fotos/cocina.jpg', pie: 'Cocina' },     // 3 · página de la casa
    ],
  },

  /* ---------- Portada ---------- */
  portada: {
    titulo: 'Vendida <em>[antes de abril].</em>',   // su objetivo, con sus palabras
    texto: '[Esto es lo que he preparado para vosotros con lo que me contasteis…]',
    // fotos: [0, 1, 2],                  // opcional · qué fotos van en el collage (posición en casa.fotos)
    // etiqueta: 'Plan de venta de vuestro ático',   // opcional
  },

  /* ---------- 01 Lo que hemos hablado ---------- */
  hablado: {
    // titulo: 'Lo que me contasteis <em>y lo que he visto.</em>',   // defecto
    tarjetas: [                           // 3-4 · motivo, plazo, lo que ha probado, lo que le preocupa
      { icono: 'casa', titulo: 'Por qué vendéis', texto: '[…]', cita: '[Sus palabras, textuales]' },  // cita: opcional
      { icono: 'reloj', titulo: 'Vuestro plazo', texto: '[…]' },
      { icono: 'cruz', titulo: 'Lo que no ha funcionado', texto: '[…]', cita: '[…]' },
      { icono: 'escudo', titulo: 'Lo que os preocupa', texto: '[…]' },
    ],
    cifras: [                             // 0-4 · solo datos que has comprobado · numero: número (cuenta) o texto
      // { etiqueta: 'Vuestro anuncio', numero: 120, texto: 'días publicado' },
      // { etiqueta: 'Visitas', numero: 0, texto: 'en cuatro meses', destacar: true },
    ],
  },

  /* ---------- 02 Mi propuesta (pitch de 1 minuto) ---------- */
  propuesta: {
    numero: '',                           // opcional · cifra grande (p. ej. 3) si de verdad limitas las casas que llevas
    numero_texto: '',                     // p. ej. 'casas al mes. <em>Ni una más.</em>'
    titulo: 'Así vendo <em>vuestra casa.</em>',   // se usa si no hay `numero`
    texto: '[Una o dos frases: por qué trabajas así]',
    piezas: [                             // 4-6 · SOLO lo que haces de verdad
      { icono: 'camara', titulo: '[Plan propio]', texto: '[…]' },
      { icono: 'filtro', titulo: '[Compradores filtrados]', texto: '[…]' },
      { icono: 'red', titulo: '[Red o colaboración]', texto: '[Solo si la tienes, con tu número real]' },
      { icono: 'check', titulo: '[Hasta la notaría]', texto: '[…]' },
    ],
    interlocutor: {                       // opcional · borra el bloque si no trabajas con un solo interlocutor
      texto: '[Cualquier agencia o vecino que traiga comprador puede hacerlo, pero hablando conmigo…]',
      canales: ['Inmobiliarias', 'Redes', 'Portales'],
    },
  },

  /* ---------- 03 La valoración (SIN PRECIO: el precio está en el enlace) ---------- */
  valoracion: {
    enlace: '',                           // URL de tu informe de valoración · sin enlace, no sale el botón
    web: '',                              // texto de la barra del navegador · defecto: el dominio del enlace
    etiqueta: 'Informe de valoración',
    // base: [ { icono, titulo, texto } ],  // opcional · defecto: testigos vendidos, zona, estado, tiempo de venta
    // foto: 'fotos/salon.jpg',            // opcional · defecto: la primera foto
  },

  /* ---------- 04 El plan (minimalista: 6 hitos + calendario) ---------- */
  plan: {
    // titulo: 'De hoy a la notaría, <em>en seis pasos.</em>',   // defecto
    hitos: [                              // 6 · el último va en color de acento
      { icono: 'camara', cuando: 'Semana 1', texto: 'Fotos y vídeo' },
      { icono: 'diana', cuando: 'Semana 2', texto: 'Probar anuncios' },
      { icono: 'altavoz', cuando: 'Semana 3', texto: 'Publicidad y difusión' },
      { icono: 'llave', cuando: 'Semanas 4-6', texto: 'Visitas filtradas' },
      { icono: 'apreton', cuando: 'Semanas 6-8', texto: 'Ofertas y reserva' },
      { icono: 'firma', cuando: '[Mes]', texto: 'Notaría' },
    ],
    meses: ['[Dic]', '[Ene]', '[Feb]', '[Mar]', '[Abr]'],   // columnas del calendario
    carriles: [                           // desde / hasta en % del ancho (0-100) · el último, en acento
      { texto: 'Preparar la casa', desde: 0, hasta: 10 },
      { texto: 'Anuncios y difusión', desde: 6, hasta: 70 },
      { texto: 'Visitas', desde: 18, hasta: 56 },
      { texto: 'Ofertas y reserva', desde: 44, hasta: 66 },
      { texto: 'Arras y notaría', desde: 64, hasta: 100 },
    ],
  },

  /* ---------- Anuncios de ejemplo en móviles (SIN precio) ----------
     Cada pieza es opcional: bórrala si no la haces. `src` cambia la foto (defecto: casa.fotos).
     anuncios: false quita la sección entera. */
  anuncios: {
    foto: { titular: '[Lo mejor de la casa, 6-9 palabras]', etiqueta: '[A 5 min de …]', texto: '[3 hab · 2 baños … Solo visitas con cita.]', pie: '[Para quién va]' },
    reel: { texto: '[Frase corta con <em>una palabra</em> destacada]', pie: '[…]' },
    red: {                                // SOLO si colaboras con otros agentes
      resumen: '[Barrio · 3 hab. · 90 m²]', titulo: '[Calle …]', chips: ['[90 m²]', '[3 hab.]'],
      fila: { texto: 'Honorarios compartidos', valor: '[50 %]' }, pie: '[…]',
    },
    pagina: { titular: '[Titular de la página de la casa]', preguntas: ['¿Cuál es tu presupuesto?', '¿Tienes la financiación aprobada?', '¿Para cuándo la necesitas?'], pie: '[…]' },
    // fotos_titulo: 'Las fotos',         // título de la tira de fotos · fotos: false la quita
  },

  /* ---------- «Todos los caminos llegan a mí» (3 + 3) ---------- */
  difusion: {
    compradores: [
      { icono: 'instagram', titulo: 'Anuncios en redes', texto: '[…]' },
      { icono: 'pantalla', titulo: 'Portales', texto: '[…]' },
      { icono: 'pagina', titulo: 'Vuestra página', texto: 'Preguntas antes de la visita' },
    ],
    profesionales: [
      { icono: 'red', titulo: '[Tu red, si la tienes]', texto: '[…]' },
      { icono: 'edificio', titulo: 'Inmobiliarias de la zona', texto: '[…]' },
      { icono: 'personas', titulo: 'Vecinos y conocidos', texto: 'Me pasáis el contacto' },
    ],
    // etiquetas: ['Filtro', 'Visitas', 'Negociación'],   // defecto
    // centro: 'Nombre',                 // defecto: tu nombre de pila
  },

  /* ---------- Embudo (cifras ORIENTATIVAS; la página lo dice siempre) ---------- */
  embudo: {
    entradas: ['Redes', 'Portales', 'Agencias'],
    filas: [                              // de arriba abajo · cifra en texto
      { texto: 'Ven el anuncio', cifra: '[…]' },
      { texto: 'Entran en la página', cifra: '[…]' },
      { texto: 'Piden información', cifra: '[…]' },
      { texto: 'Pasan el filtro', cifra: '[…]' },
      { texto: 'Visitan', cifra: '[…]' },
      { texto: 'Ofertas', cifra: '[…]' },
      { texto: 'Vendida', cifra: '1' },
    ],
    cifras: [                             // 0-4 tarjetas · nada en euros
      // { etiqueta: 'Informe', numero: '1', texto: 'cada viernes, con cifras' },
    ],
    // nota: 'Cifras orientativas de casas parecidas, no una promesa.',   // defecto
  },

  /* ---------- 05 Honorarios (solo en el pop-up, tras el botón) ---------- */
  honorarios: {
    porcentaje: '[5 %]',                  // lo que diga el agente
    sufijo: '+ IVA',
    frase: '[Sobre el precio final de venta. <b>Solo si se vende.</b>]',   // la frase del agente
    incluye: ['[Lo que incluye, 4-8 cosas que haces de verdad]'],
    sellos: ['[Sin pagos por adelantado]'],   // opcional
    // titulo: 'Todo esto, <em>por un solo precio.</em>',   // defecto
    // subtitulo: 'Y solo si vuestra casa se vende.',      // opcional · solo si es verdad
    // boton: 'Ver honorarios',          // defecto
  },

  /* ---------- Siguientes pasos ---------- */
  siguientes: [
    { cuando: 'Hoy', titulo: '[Firmamos el acuerdo]', texto: '[…]' },
    { cuando: 'Esta semana', titulo: '[Sesión de fotos y vídeo]', texto: '[…]' },
    { cuando: 'En 10 días', titulo: '[Primeros anuncios]', texto: '[…]' },
  ],
  // siguientes_titulo: 'Empezamos <em>esta semana.</em>',   // defecto

  /* ---------- Guion (solo lo ve el agente: botón «Guion» o tecla G) ----------
     Cada bloque: { titulo, dice, notas: [], si } · `dice` es lo que dice el agente, con <b>[acotaciones]</b>.
     Bloques posibles: portada, hablado, propuesta, valoracion, plan, anuncios, difusion, embudo, honorarios, empezamos. */
  guion: {
    puente: '«[Si os ayudara a vender antes de abril, ¿tendría sentido trabajar juntos?]»',
    // consejos: [ '…' ],                // opcional · sustituye los 6 consejos para compartir pantalla
    portada: { titulo: 'Al compartir', dice: '«[¿Veis la pantalla con las fotos de vuestra casa?…]»', si: 'que digan que lo ven' },
    hablado: { titulo: 'Bloque 1 · 1-2 minutos', dice: '«[Resumen con sus palabras…] <b>¿Es así? ¿Me dejo algo?</b>»', notas: ['[…]'], si: '«Sí, es justo eso»' },
    propuesta: { titulo: 'El pitch · 1 minuto', dice: '«[…] <b>¿Tiene sentido hasta aquí?</b>»', notas: ['[…]'], si: 'antes de la valoración' },
    valoracion: { titulo: 'Bloque · la valoración', dice: '«[…]» <b>[Abre la valoración]</b> «[…] <b>¿Qué os parece?</b>» <b>[Silencio]</b>', notas: ['[…]'], si: 'al precio (o pacto de bajada)' },
    plan: { titulo: 'Bloque · el plan', dice: '«[…] <b>¿Alguna duda del plan?</b>»', notas: ['[…]'], si: 'al plan antes de los honorarios' },
    honorarios: { titulo: 'Bloque 5 · honorarios y cierre', dice: '«[…]» <b>[Pulsa el botón. Y te callas.]</b> «<b>¿Empezamos?</b>»', notas: ['[…]'] },
  },
};
