// Sol y sombra · EJEMPLO FICTICIO
// Ático inventado en una ciudad de ejemplo con la latitud y la longitud de Valencia.
// El plano (plano-data.js) es el piso de ejemplo de la skill plano-3d con una terraza añadida a la izquierda.
window.SOL_DATA = {
  el: 'sol-y-sombra',
  vivienda: 'Ático de ejemplo con terraza',
  ciudad: 'Ciudad de ejemplo (39,47° N)',
  lat: 39.47, lon: -0.38,          // grados decimales (norte positivo, oeste negativo)
  huso: 1, horarioVerano: true,    // España peninsular y Baleares: huso 1. Canarias: huso 0.

  // Hacia dónde apunta el norte en el plano, en grados y en el sentido de las agujas del reloj:
  // 0 = arriba, 90 = derecha, 180 = abajo, -90 = izquierda. Aquí el norte está un poco girado a la derecha,
  // así que la terraza (a la izquierda del plano) mira al oeste-suroeste y tiene sol de tarde.
  norte: 20,

  planta: 6, alturaPlanta: 3,      // el suelo del ático está a 6 × 3 = 18 m de la calle
  alturaParedes: 2.6, antepecho: 0.9, dintel: 2.1,
  fecha: '',                       // vacío = hoy

  // Tramos de ventana que llegan al suelo (puertas-ventana a la terraza): mismo rectángulo que en ventanas
  balconeras: [[50, 130, 70, 390]],
  // Puerta de entrada al piso (hueco de la pared exterior): cerrada, para que el sol no entre por ahí
  puertas: [[420, 730, 510, 750]],
  // Barandilla de la terraza: murete de obra de 30 cm y cristal encima hasta 1 m [x1, y1, x2, y2, altura del murete]
  barandillas: [[-190, 80, -180, 460, 0.3], [-190, 80, 50, 90, 0.3], [-190, 450, 50, 460, 0.3]],

  // Edificios vecinos: [x1, y1, x2, y2, altura total en metros desde la calle, nombre] en píxeles del plano
  // (pueden caer fuera del dibujo). Aquí, un bloque de 24 m al otro lado de una calle de 10 m.
  entorno: [[2050, -300, 2850, 1100, 24, 'Bloque de enfrente']],
  // Montes lejanos: [desde acimut, hasta acimut, altura en grados sobre el horizonte]
  horizonte: [[235, 300, 2]],

  // Marca del agente (de ~/.claude/mi-marca-inmobiliaria.md). En el ejemplo, una marca inventada.
  marca: {
    nombre: 'Laura Ejemplo', agencia: 'Inmobiliaria de muestra', telefono: '600 000 000',
    colorPrincipal: '#1f3a34', colorAcento: '#d9822b', colorFondo: '#f5f2ed',
    fuenteTitulos: '', fuenteTexto: '', logo: ''
  },
  duracionVideo: 20
};
