/* Casa de ejemplo · TODOS LOS DATOS SON FICTICIOS (agente, propietarios, dirección y cifras).
   Las fotos están generadas con IA. La lista comentada de campos está en plantilla/datos.js. */
window.DATOS = {
  marca: {
    nombre: 'Lucía Ferrer',
    agencia: 'Ferrer Hogar',
    telefono: '600 000 111',
    email: 'lucia@example.com',
    zona: 'Valencia',
    color_principal: '#14271F',
    color_secundario: '#F3EEE3',
    color_acento: '#BF6A3A',
    tipografia_titulos: 'Newsreader',
    tipografia_texto: 'Hanken Grotesk',
    logo: '',
    usuario_redes: 'lucia.ferrer.hogar',
  },

  propietarios: { nombres: 'Elena y Tomás', tratamiento: 'vosotros' },
  fecha: '15 de diciembre',
  orden: 'valoracion-antes',

  casa: {
    direccion: 'C/ Mirador de Poniente, 18 · 2.º A',
    direccion_corta: 'Mirador de Poniente, 18',
    ciudad: 'Valencia',
    palabra: 'casa',
    datos: ['92 m²', '3 hab.', '2 baños'],
    fotos: [
      { src: 'fotos/fachada.jpg', pie: 'Vuestro edificio' },
      { src: 'fotos/salon.jpg', pie: 'Salón' },
      { src: 'fotos/balcon.jpg', pie: 'Balcón' },
      { src: 'fotos/cocina.jpg', pie: 'Cocina' },
      { src: 'fotos/dormitorio.jpg', pie: 'Dormitorio' },
      { src: 'fotos/bano.jpg', pie: 'Baño' },
    ],
  },

  portada: {
    titulo: 'Vendida <em>antes de mayo.</em>',
    texto: 'Esto es lo que he preparado para vosotros con lo que me contasteis por teléfono y lo que he investigado de vuestra casa y de vuestra zona.',
  },

  hablado: {
    tarjetas: [
      { icono: 'maleta', titulo: 'Por qué vendéis', texto: 'Tomás empieza a trabajar en Granada en primavera y queréis mudaros juntos.', cita: 'No queremos pasar meses yendo y viniendo.' },
      { icono: 'reloj', titulo: 'Vuestro plazo', texto: 'Vendida antes de mayo. Quedan unos cuatro meses, y de la reserva a la notaría suelen pasar de 6 a 8 semanas.' },
      { icono: 'cruz', titulo: 'Lo que no ha funcionado', texto: 'Tres meses anunciada por vuestra cuenta en dos portales. Dos visitas, ninguna oferta.', cita: 'Llaman muchos, pero no viene nadie.' },
      { icono: 'escudo', titulo: 'Lo que os preocupa', texto: 'Malvenderla por las prisas y tener la casa llena de visitas que no van a comprar.' },
    ],
    cifras: [
      { etiqueta: 'Vuestro anuncio', numero: 96, texto: 'días publicado' },
      { etiqueta: 'Fotos', numero: 8, texto: 'hechas con el móvil, sin vídeo', destacar: true },
      { etiqueta: 'Competencia', numero: 17, texto: 'pisos parecidos a la venta en 600 m' },
      { etiqueta: 'Visitas', numero: 2, texto: 'en tres meses publicada', destacar: true },
    ],
  },

  propuesta: {
    numero: 4,
    numero_texto: 'casas a la vez. <em>Ni una más.</em>',
    texto: 'Para poder dedicarle a la vuestra tiempo y cabeza. A cada casa le hago su propio plan de venta.',
    piezas: [
      { icono: 'camara', titulo: 'Una casa que se ve bien', texto: 'Fotos y vídeo profesionales y una página solo para vuestra casa.' },
      { icono: 'filtro', titulo: 'Compradores filtrados', texto: 'Antes de la visita ya sé si le encaja y si puede comprar.' },
      { icono: 'red', titulo: '60 agencias colaboradoras', texto: 'La muevo entre agencias de la zona que trabajan conmigo, con sus compradores.' },
      { icono: 'check', titulo: 'Hasta la notaría', texto: 'Visitas, negociación, papeles y la firma. Vosotros, sin llamadas de curiosos.' },
    ],
    interlocutor: {
      texto: 'Cualquier agencia o vecino que traiga un comprador puede hacerlo, pero <b>hablando conmigo</b>. Vosotros tenéis un solo teléfono y nunca perdéis una oportunidad.',
      canales: ['Agencias', 'Redes', 'Portales'],
    },
  },

  valoracion: {
    enlace: 'https://example.com/valoracion-ejemplo',
    web: 'example.com/valoracion',
    etiqueta: 'Informe de valoración',
  },

  plan: {
    hitos: [
      { icono: 'camara', cuando: 'Semana 1', texto: 'Fotos y vídeo' },
      { icono: 'diana', cuando: 'Semana 2', texto: 'Probar anuncios' },
      { icono: 'altavoz', cuando: 'Semana 3', texto: 'Publicidad y agencias' },
      { icono: 'llave', cuando: 'Semanas 4-6', texto: 'Visitas filtradas' },
      { icono: 'apreton', cuando: 'Semanas 6-9', texto: 'Ofertas y reserva' },
      { icono: 'firma', cuando: 'Mayo', texto: 'Notaría' },
    ],
    meses: ['Dic', 'Ene', 'Feb', 'Mar', 'Abr', 'May'],
    carriles: [
      { texto: 'Preparar la casa', desde: 0, hasta: 9 },
      { texto: 'Anuncios y agencias', desde: 5, hasta: 62 },
      { texto: 'Visitas', desde: 15, hasta: 50 },
      { texto: 'Ofertas y reserva', desde: 38, hasta: 60 },
      { texto: 'Arras y notaría', desde: 58, hasta: 100 },
    ],
  },

  anuncios: {
    foto: { titular: 'Salón con luz de tarde y balcón a la calle', etiqueta: 'A 4 min del metro', texto: '3 hab · 2 baños · segundo con ascensor. Solo visitas con cita y financiación clara.', pie: 'Para quien busca en la zona. Filtra antes de la visita.' },
    reel: { texto: 'Desayunar con <em>esta luz</em> cada mañana', pie: 'Reel con recorrido y subtítulos. Lo que más se comparte.' },
    red: {
      resumen: 'Valencia · 3 hab. · 92 m²', titulo: 'Mirador de Poniente, 18', chips: ['92 m²', '3 hab.', 'Exclusiva'],
      fila: { texto: 'Honorarios compartidos', valor: '50 %' }, pie: 'Le llega a cada agencia colaboradora con compradores.',
    },
    pagina: { titular: 'Tu próxima casa, con luz y a un paso del metro', preguntas: ['¿Cuál es tu presupuesto?', '¿Tienes la financiación aprobada?', '¿Para cuándo la necesitas?'], pie: 'Antes de pedir visita, responden. Así sé quién puede comprar.' },
  },

  difusion: {
    compradores: [
      { icono: 'instagram', titulo: 'Anuncios en redes', texto: 'Instagram y Facebook, con filtro' },
      { icono: 'pantalla', titulo: 'Portales', texto: 'Con fotos y vídeo nuevos' },
      { icono: 'pagina', titulo: 'Vuestra página', texto: 'Preguntas antes de la visita' },
    ],
    profesionales: [
      { icono: 'red', titulo: '60 agencias colaboradoras', texto: 'Sus compradores, conmigo' },
      { icono: 'edificio', titulo: 'Otras inmobiliarias', texto: 'Comparto mis honorarios' },
      { icono: 'personas', titulo: 'Vecinos y conocidos', texto: 'Me pasáis el contacto' },
    ],
  },

  embudo: {
    entradas: ['Redes', 'Agencias', 'Portales'],
    filas: [
      { texto: 'Ven el anuncio', cifra: '40.000' },
      { texto: 'Entran en la página', cifra: '900' },
      { texto: 'Piden información', cifra: '30-45' },
      { texto: 'Pasan el filtro', cifra: '10-12' },
      { texto: 'Visitan', cifra: '6-8' },
      { texto: 'Ofertas', cifra: '2-3' },
      { texto: 'Vendida', cifra: '1' },
    ],
    cifras: [
      { etiqueta: 'Visitas', numero: '2', texto: 'días agrupados, no un goteo' },
      { etiqueta: 'Informe', numero: '1', texto: 'cada viernes, con cifras' },
      { etiqueta: 'Interlocutor', numero: '1', texto: 'yo, para todo' },
      { etiqueta: 'Objetivo', numero: '8-10', texto: 'semanas hasta la reserva', destacar: true },
    ],
    nota: 'Cifras orientativas de casas parecidas. Cada viernes os enseño las de verdad.',
  },

  honorarios: {
    porcentaje: '5 %',
    sufijo: '+ IVA',
    frase: 'Sobre el precio final de venta. <b>Solo si se vende.</b> Si no se vende, no pagáis nada.',
    incluye: ['Fotos y vídeo profesionales', 'Página propia de vuestra casa', 'Anuncios en redes', 'Difusión entre 60 agencias', 'Filtro de cada comprador', 'Visitas agrupadas', 'Negociación de ofertas', 'Arras, papeles y notaría'],
    sellos: ['Sin pagos por adelantado', 'Informe cada viernes', 'Un solo interlocutor'],
    subtitulo: 'Y solo si vuestra casa se vende.',
  },

  siguientes: [
    { cuando: 'Hoy', titulo: 'Firmamos el acuerdo', texto: 'Os llega por correo y se firma desde el móvil en dos minutos.' },
    { cuando: 'Esta semana', titulo: 'Sesión de fotos y vídeo', texto: 'Elegimos el día con mejor luz. Os dejo una lista para prepararla.' },
    { cuando: 'En 10 días', titulo: 'Primeros anuncios en marcha', texto: 'Y el primer informe, el viernes siguiente.' },
  ],

  guion: {
    puente: '«Si os ayudara a venderla antes de mayo, ¿tendría sentido trabajar juntos?»',
    portada: { titulo: 'Al compartir', dice: '«Elena, Tomás, ¿veis la pantalla con las fotos de vuestra casa? Perfecto. Os he preparado esto solo para vosotros. Os lo enseño por partes y paramos cuando queráis, ¿vale?»', si: 'que digan que lo ven' },
    hablado: {
      titulo: 'Bloque 1 · 1-2 minutos',
      dice: '«Antes de nada, os resumo lo que me contasteis, para ver si lo he entendido bien. Tomás empieza en Granada en primavera y no queréis pasar meses yendo y viniendo. Lleváis tres meses anunciados y solo dos visitas. Y lo que más os preocupa es malvenderla por las prisas. <b>¿Es así? ¿Me dejo algo?</b>»',
      notas: ['Usa SUS palabras, entre comillas: les demuestra que les escuchaste.', 'Las cifras explican por qué no hay visitas, sin criticar a nadie.'],
      si: '«Sí, es justo eso»',
    },
    propuesta: {
      titulo: 'El pitch · 1 minuto',
      dice: '«Con todo lo que me habéis contado, os explico cómo trabajo. Llevo solo cuatro casas a la vez, para dedicarle a cada una tiempo de verdad. A la vuestra le hago un plan propio: fotos y vídeo profesionales, una página solo para ella y anuncios para quien busca justo esto en esta zona. Cuando alguien viene a verla, ya sé que le encaja y que puede comprar. Además la muevo entre 60 agencias que colaboran conmigo, pero vosotros tenéis un solo interlocutor: yo. Y me encargo de todo hasta la notaría. <b>¿Tiene sentido hasta aquí?</b>»',
      notas: ['Es la estructura: las palabras, las tuyas. Quita lo que no hagas.', 'Un minuto. Si llevas tres hablando, corta y pregunta.'],
      si: 'antes de la valoración',
    },
    valoracion: {
      titulo: 'Bloque 3 · la valoración',
      dice: '«Antes de deciros un número, os enseño en qué me baso.» <b>[Abre la valoración]</b> «Estas son ventas reales de pisos como el vuestro, aquí al lado… Con todo esto, el precio de mercado está en [el precio de tu informe]. Si la queréis vendida antes de mayo, este es el precio que la pone delante de los compradores de ahora. <b>¿Qué os parece?</b>» <b>[Silencio. Deja que contesten.]</b>',
      notas: ['Mientras la miran, no hables encima: «¿qué os llama la atención?».', 'Si piden más: probad dos semanas a su precio con todo el plan y dejad escrito a cuánto se baja si no hay interesados.'],
      si: 'al precio (o pacto de bajada)',
    },
    plan: {
      titulo: 'Bloque 4 · el plan',
      dice: '«Para venderla a este precio y antes de mayo, esto es lo que voy a hacer, semana a semana.» <b>[Baja despacio]</b> «Y así se verían los anuncios de vuestra casa: ya los he preparado con vuestras fotos. <b>¿Alguna duda del plan?</b>»',
      notas: ['El embudo responde a «¿cuántas visitas voy a tener?»: pocas y buenas, agrupadas.', 'Corta cada 2-3 minutos y pregunta.'],
      si: 'al plan antes de los honorarios',
    },
    honorarios: {
      titulo: 'Bloque 5 · honorarios y cierre',
      dice: '«Con todo esto, mis honorarios son un 5 % más IVA, y solo cobro si se vende.» <b>[Pulsa el botón. Y te callas.]</b> «<b>¿Qué os parece? ¿Empezamos?</b>»',
      notas: ['Si dicen «es mucho», aísla: «Quitando los honorarios, ¿el resto os encaja?».', 'Si cedes algo, que sea a cambio de algo, nunca porque sí.', 'Llega aquí con la exclusiva y el precio ya resueltos.'],
    },
  },
};
