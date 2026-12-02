// Sol y sombra · [DIRECCIÓN O NOMBRE DE LA VIVIENDA]
// Va junto a plano-data.js (el trazado de la skill plano-3d) y a sol-y-sombra.js (el motor).
// Las coordenadas en píxeles son las mismas del plano (x a la derecha, y hacia abajo).
window.SOL_DATA = {
  el: 'sol-y-sombra',              // id del contenedor de index.html
  vivienda: '[Ático en la calle …]',
  ciudad: '[Ciudad]',
  lat: 0, lon: 0,                  // grados decimales: 39.47, -0.38 (oeste en negativo)
  huso: 1, horarioVerano: true,    // Península y Baleares: 1. Canarias: 0. Cambio de hora de la UE.

  // Hacia dónde apunta el NORTE en el plano (grados, sentido de las agujas del reloj):
  // 0 = arriba, 90 = derecha, 180 = abajo, -90 = izquierda. Ver SKILL.md, paso 3, para sacarlo y comprobarlo.
  norte: 0,

  planta: 0, alturaPlanta: 3,      // planta 0 = bajo. Si se sabe la altura exacta del suelo: alturaSuelo: 14.5
  alturaParedes: 2.6, antepecho: 0.9, dintel: 2.1,
  fecha: '',                       // vacío = hoy. Formato '2026-12-21'

  // Ventanas que llegan al suelo (puertas-ventana a terraza o balcón): copiar aquí su rectángulo de ventanas
  balconeras: [],
  // Puertas cerradas: la de entrada al piso y cualquier hueco de pared exterior que no sea ventana [x1, y1, x2, y2]
  puertas: [],
  // Barandillas de terrazas y balcones: [x1, y1, x2, y2, altura del murete de obra en m]
  // (sin altura = murete de 1 m; 0.3 = murete de 30 cm con cristal encima; 0 = todo cristal)
  barandillas: [],
  // Estancias exteriores (sin techo). Vacío = automático: «Terraza», «Balcón», «Patio», «Jardín», «Solárium»…
  exteriores: [],
  // Solo si una estancia tiene varios suelos (en L): { 'Salón': [0, 1] } con el número de orden de cada suelo
  estancias: {},

  // Edificios o muros vecinos que dan sombra: [x1, y1, x2, y2, altura total en m desde la calle, 'nombre']
  entorno: [],
  // Montañas lejanas: [desde acimut, hasta acimut, altura en grados]. Ej.: [[250, 290, 4]] = sierra al oeste
  horizonte: [],

  // Marca del agente, sacada de ~/.claude/mi-marca-inmobiliaria.md (dejar vacío lo que no tenga)
  marca: {
    nombre: '', agencia: '', telefono: '',
    colorPrincipal: '', colorAcento: '', colorFondo: '',
    fuenteTitulos: '', fuenteTexto: '',
    logo: ''                       // copiar el logo a la carpeta y poner 'logo.png'
  },
  duracionVideo: 20                // segundos que dura el día en el vídeo
};
