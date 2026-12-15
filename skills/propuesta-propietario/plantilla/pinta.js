/* ═══════════════════════════════════════════════════════════════════════════
   PROPUESTA AL PROPIETARIO · pinta la página a partir de datos.js
   No se toca: todo lo que cambia va en datos.js (window.DATOS).
   Los textos de datos.js admiten <em>…</em> (palabra destacada) y <b>…</b>.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  var D = window.DATOS || {};
  var M = D.marca || {};
  var VOS = (D.propietarios && D.propietarios.tratamiento) !== 'tu';
  function T(vos, tu) { return VOS ? vos : tu; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function attr(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(s) { return s == null ? '' : String(s); }   // texto con HTML permitido (<em>, <b>)

  /* ── color: mezclas a partir de los 3 colores de la marca ── */
  function hex(h, def) {
    h = String(h || '').trim().replace('#', '');
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, function (c) { return c + c; });
    return /^[0-9a-f]{6}$/i.test(h) ? '#' + h.toLowerCase() : def;
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mezcla(a, b, t) {
    var x = rgb(a), y = rgb(b);
    return '#' + x.map(function (v, i) { var n = Math.round(v + (y[i] - v) * t); return (n < 16 ? '0' : '') + n.toString(16); }).join('');
  }
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }

  function aplicarMarca() {
    var P = hex(M.color_principal, '#1f2a33'), S = hex(M.color_secundario, '#f4efe8'), A = hex(M.color_acento, '#b5653a');
    if (lum(P) > .25) P = mezcla(P, '#000000', .6);              // el principal tiene que ser oscuro
    var AL = lum(A) < .18 ? mezcla(A, '#ffffff', .3) : A;          // acento legible sobre fondo oscuro
    var AO = lum(A) > .3 ? mezcla(A, '#000000', .45) : mezcla(A, '#000000', .3);  // botones con texto blanco
    var MD = mezcla(S, A, .45), MD2 = mezcla(S, MD, .5);
    var v = {
      '--c-p': P, '--c-s': S, '--c-a': lum(A) > .3 ? AO : A, '--c-a-l': AL, '--c-m': MD, '--c-m2': MD2, '--c-o': mezcla(A, '#000000', .45),
      '--fondo': mezcla(P, '#000000', .62), '--fondo-2': mezcla(P, '#000000', .4),
      '--rgb-a': rgb(A).join(','), '--rgb-s': rgb(S).join(','), '--rgb-m': rgb(MD).join(','), '--rgb-p': rgb(P).join(',')
    };
    var r = document.documentElement.style;
    for (var k in v) r.setProperty(k, v[k]);
    var ft = M.tipografia_titulos || 'Newsreader', fx = M.tipografia_texto || 'Hanken Grotesk';
    r.setProperty('--f-t', "'" + ft + "', Georgia, serif");
    r.setProperty('--f-x', "'" + fx + "', system-ui, sans-serif");
    var fam = function (f, p) { return 'family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':' + p; };
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + fam(ft, 'ital,wght@0,400;0,500;0,600;1,400;1,500;1,600') + '&' + fam(fx, 'wght@400;500;600;700;800') + '&display=swap';
    document.head.appendChild(l);
    var mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = mezcla(P, '#000000', .62);
    document.title = 'Plan de venta · ' + ((D.casa && D.casa.direccion_corta) || '') + (M.nombre ? ' · ' + M.nombre : '');
  }

  /* ── iconos (trazo, 24×24) ── */
  var I = {
    casa: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cruz: '<path d="M5 5l14 14M19 5L5 19"/>',
    escudo: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',
    camara: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    filtro: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    red: '<circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3.5M17 7l-3 3.5M7 17l3-3.5M17 17l-3-3.5"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    diana: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    altavoz: '<path d="M3 10v4h4l6 4V6L7 10H3z"/><path d="M17 8a5 5 0 0 1 0 8"/>',
    llave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    apreton: '<path d="M2 12l5-5 4 3 3-2 5 4-7 6-3-2-3 2z"/>',
    firma: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M4 22h16"/>',
    edificio: '<path d="M3 21h18M5 21V8l7-4 7 4v13M9 12h6M9 16h6"/>',
    vendido: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
    mapa: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    ficha: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    herramienta: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
    pantalla: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 21h8"/>',
    pagina: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><path d="M9.5 10l2 2 3.5-3.5"/>',
    personas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.8.8 2.9 2.6 3 5.2"/>',
    persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    telefono: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    maleta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    corazon: '<path d="M12 20s-7-4.5-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
    papeles: '<path d="M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M16 3v4h4M10 12h6M10 16h6"/>'
  };
  function ic(n, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round">' + (I[n] || I.check) + '</svg>'; }

  /* ── piezas comunes ── */
  var FOTOS = arr(D.casa && D.casa.fotos);
  function foto(i) { var f = FOTOS[i] || FOTOS[0] || {}; return f.src || ''; }
  function iniciales(s) { return String(s || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0].toUpperCase(); }).join(''); }
  function avatar() { return M.logo ? '<span class="avt" style="background-image:url(\'' + attr(M.logo) + '\')"></span>' : '<span class="avt">' + attr(iniciales(M.nombre)) + '</span>'; }
  var usuario = M.usuario_redes || String(M.agencia || M.nombre || 'tu_agencia').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
  function dec(extra) { return '<div class="dec">' + (extra || '') + '<div class="grain"></div></div>'; }
  function glow(t, s, pos, par) { return '<div class="glow-' + t + ' flota"' + (par ? ' data-mparallax="' + par + '"' : '') + ' style="width:' + s + 'px;height:' + s + 'px;' + pos + '"></div>'; }

  function guion(id, extra) {
    var g = (D.guion || {})[id];
    if (!g) return '';
    return '<div class="guion"' + (extra || '') + '><div class="gt"><i>Di</i> ' + txt(g.titulo || '') + '</div>' +
      (g.dice ? '<p class="dice">' + txt(g.dice) + '</p>' : '') +
      (arr(g.notas).length ? '<ul>' + arr(g.notas).map(function (n) { return '<li>' + txt(n) + '</li>'; }).join('') + '</ul>' : '') +
      (g.si ? '<span class="ms">Pequeño «sí»: ' + txt(g.si) + '</span>' : '') + '</div>';
  }
  function bloque(n, nombre) { return '<div class="bloque rv"><span class="nn">' + (n < 10 ? '0' : '') + n + '</span><span class="min">' + nombre + '</span></div>'; }

  /* ── orden de los bloques ── */
  var PLAN_ANTES = D.orden === 'plan-antes';
  var ORDEN = PLAN_ANTES ? ['hablado', 'propuesta', 'plan', 'valoracion', 'honorarios'] : ['hablado', 'propuesta', 'valoracion', 'plan', 'honorarios'];
  function num(id) { return ORDEN.indexOf(id) + 1; }
  var NOMBRES = {
    hablado: ['Lo que hemos hablado', T('Vuestra situación', 'Tu situación')],
    propuesta: ['Mi propuesta', 'Cómo trabajo'],
    valoracion: ['La valoración', 'En qué me baso'],
    plan: ['El plan', 'Semana a semana'],
    honorarios: ['Honorarios', 'Y empezamos']
  };

  /* ═════════ secciones ═════════ */
  function sAntes() {
    if (!D.guion) return '';   // sin guion (página publicada): ni consejos ni botón
    var G = D.guion;
    var consejos = arr(G.consejos).length ? G.consejos : [
      '<b>Prepara la pestaña antes de la llamada.</b> Esta propuesta y la valoración, abiertas y ya cargadas. Lo demás, cerrado: correo, WhatsApp Web y pestañas de otros clientes.',
      '<b>Comparte la pestaña, no la pantalla entera.</b> Así no se ve ninguna notificación. Activa «No molestar» en el ordenador y en el móvil.',
      '<b>Mientras compartes, deja hablar al propietario.</b> Hazle una pregunta fácil sobre su mudanza o sus planes. Llenas el silencio con sus palabras, no con «a ver, espera…».',
      '<b>Pregunta si lo ve.</b> <span class="serif">«¿' + T('Veis', 'Ves') + ' la pantalla con las fotos de ' + T('vuestra', 'tu') + ' casa?»</span> Desde ahí llevas tú el ritmo: un bloque y paras.',
      '<b>Encuadre y sonido.</b> Cara centrada, la cámara a la altura de los ojos, fondo natural y que se te oiga bien. Mirar tus apuntes es normal.',
      '<b>Sin cortes a mitad.</b> Usa una herramienta de videollamada sin límite de tiempo. Ensaya compartir pantalla hasta que te salga en tres segundos.'
    ];
    var orden = PLAN_ANTES
      ? '<b>1</b> lo que hemos hablado · <b>2</b> mi propuesta (un minuto) · <b>3</b> el plan y los tiempos · <b>4</b> la valoración · <b>5</b> los honorarios, al final y con un clic.'
      : '<b>1</b> lo que hemos hablado · <b>2</b> mi propuesta (un minuto) · <b>3</b> la valoración · <b>4</b> el plan semana a semana · <b>5</b> los honorarios, al final y con un clic.';
    return '<section class="sec tight solo-guion" id="antes">' + dec() + '<div class="wrap antes">' +
      '<div class="cab"><span class="k">Solo para ti · antes de compartir</span><h2 class="t2">Compartir pantalla <em>sin dudar.</em></h2><p class="p">Esta parte solo la ves tú, con el botón «Guion» (tecla G). Quítalo antes de compartir: pulsa G otra vez.</p></div>' +
      '<div class="g2c">' + consejos.map(function (c, i) { return '<div class="card"><i>' + (i + 1) + '</i><p>' + txt(c) + '</p></div>'; }).join('') + '</div>' +
      '<div class="guion siempre"><div class="gt"><i>Orden</i> La propuesta, después del puente</div>' +
      '<p class="dice">Esto lo compartes cuando ya has hecho el puente' + (G.puente ? ' (' + txt(G.puente) + ' → «sí»)' : '') + '. El orden es: ' + orden + '</p>' +
      '<ul><li>Entre bloque y bloque, para y pide un pequeño «sí». Si lo sueltas todo seguido, las dudas se acumulan y te llegan tres objeciones a la vez.</li><li>Si una objeción ya salió antes (exclusiva, precio), retómala en su bloque, ya resuelta.</li><li>El precio no está en esta página: lo enseñas en la valoración, con su enlace.</li></ul></div>' +
      '</div></section>';
  }

  function sPortada() {
    var C = D.casa || {}, P = D.portada || {}, pr = D.propietarios || {};
    var idx = arr(P.fotos).length ? P.fotos : [0, 1, 2];
    var figs = idx.slice(0, 3).map(function (i, n) {
      var f = FOTOS[i] || {};
      return f.src ? '<figure class="f' + (n + 1) + ' tilt"><img src="' + attr(f.src) + '" alt="' + attr(f.pie || '') + '">' + (f.pie ? '<figcaption>' + txt(f.pie) + '</figcaption>' : '') + '</figure>' : '';
    }).join('');
    var chips = [C.direccion, C.ciudad].concat(arr(C.datos)).filter(Boolean).map(function (x) { return '<span>' + txt(x) + '</span>'; }).join('');
    return '<section class="hero" id="inicio">' + dec(glow('a', 780, 'right:-220px;top:-200px', 30) + glow('m', 720, 'left:-260px;bottom:-240px', -24)) +
      '<div class="txt">' +
      '<span class="pill rv">Preparado para ' + txt(pr.nombres || '') + (D.fecha ? ' · ' + txt(D.fecha) : '') + '</span>' +
      '<span class="k rv" style="--d:.05s">' + txt(P.etiqueta || ('Plan de venta de ' + T('vuestra ', 'tu ') + (C.palabra || 'casa'))) + '</span>' +
      '<h1 class="t1 rv" style="--d:.1s">' + txt(P.titulo || 'Plan de venta') + '</h1>' +
      '<div class="dir rv" style="--d:.18s">' + chips + '</div>' +
      (P.texto ? '<p class="p rv" style="--d:.24s">' + txt(P.texto) + '</p>' : '') +
      guion('portada') + '</div>' +
      '<div class="collage rv" style="--d:.2s">' + figs + '</div><div class="raton"></div></section>';
  }

  function sIndice() {
    var a = ORDEN.map(function (id, i) { return '<a href="#' + id + '"><span>0' + (i + 1) + '</span><b>' + NOMBRES[id][0] + '</b><small>' + NOMBRES[id][1] + '</small></a>'; }).join('');
    return '<section class="sec tight" id="hoy">' + dec() + '<div class="wrap"><div class="cab rv"><span class="k">Lo que vamos a ver</span><h2 class="t2">Cinco pasos y <em>una decisión.</em></h2></div><div class="indice rv">' + a + '</div></div></section>';
  }

  function sHablado() {
    var H = D.hablado || {};
    var tarj = arr(H.tarjetas).map(function (t, i) {
      return '<div class="card tilt spot rv" style="--d:' + (i * .06) + 's"><div class="ico">' + ic(t.icono || 'casa') + '</div><div><h3>' + txt(t.titulo) + '</h3>' + (t.texto ? '<p>' + txt(t.texto) + '</p>' : '') + (t.cita ? '<q>' + txt(t.cita) + '</q>' : '') + '</div></div>';
    }).join('');
    var cif = arr(H.cifras).map(function (c, i) {
      var n = typeof c.numero === 'number' ? '<span class="num' + (c.destacar ? ' acento' : '') + '" data-to="' + c.numero + '"' + (c.suf ? ' data-suf="' + attr(c.suf) + '"' : '') + '>0</span>' : '<span class="num' + (c.destacar ? ' acento' : '') + '">' + txt(c.numero) + '</span>';
      return '<div class="card tilt spot rv" style="--d:' + (i * .05) + 's"><span class="n">' + txt(c.etiqueta) + '</span>' + n + '<span class="s">' + txt(c.texto) + '</span></div>';
    }).join('');
    return '<section class="sec" id="hablado">' + dec(glow('a', 700, 'left:-260px;top:-80px')) + '<div class="wrap">' + bloque(num('hablado'), 'Lo que hemos hablado') +
      '<div class="cab rv"><span class="k">' + T('Vuestra situación', 'Tu situación') + '</span><h2 class="t2">' + txt(H.titulo || (T('Lo que me contasteis ', 'Lo que me contaste ') + '<em>y lo que he visto.</em>')) + '</h2>' + (H.texto ? '<p class="p">' + txt(H.texto) + '</p>' : '') + '</div>' +
      '<div class="hab">' + tarj + '</div>' + (cif ? '<div class="invest">' + cif + '</div>' : '') + guion('hablado') + '</div></section>';
  }

  function sPropuesta() {
    var P = D.propuesta || {};
    var izq = P.numero != null && P.numero !== ''
      ? '<span class="k">Cómo trabajo</span><div class="tres g">' + txt(P.numero) + '</div><h2 class="t2" style="margin-top:10px">' + txt(P.numero_texto || '') + '</h2>'
      : '<span class="k">Cómo trabajo</span><h2 class="t2">' + txt(P.titulo || 'Así vendo <em>vuestra casa.</em>') + '</h2>';
    var piezas = arr(P.piezas).map(function (p, i) { return '<div class="card tilt spot rv" style="--d:' + (i * .06) + 's">' + ic(p.icono || 'check') + '<h3>' + txt(p.titulo) + '</h3><p>' + txt(p.texto) + '</p></div>'; }).join('');
    var R = P.interlocutor;
    var repr = R && R.texto ? '<div class="repr rv"><div style="flex:1 1 280px"><span class="k" style="margin:0">' + txt(R.titulo || 'Un solo interlocutor') + '</span><p class="p" style="margin:6px 0 0;font-size:clamp(15px,1.15vw,17px)">' + txt(R.texto) + '</p></div>' +
      '<div class="hub">' + arr(R.canales).map(function (c) { return '<i>' + txt(c) + '</i>'; }).join('') + '<i class="fl">→</i><i class="yo">' + txt(R.yo || 'Yo') + '</i><i class="fl">→</i><i>' + T('Vosotros', 'Tú') + '</i></div></div>' : '';
    return '<section class="sec" id="propuesta">' + dec(glow('m', 760, 'right:-260px;top:-60px', -20)) + '<div class="wrap">' + bloque(num('propuesta'), 'Mi propuesta') +
      '<div class="pitch"><div class="rv">' + izq + (P.texto ? '<p class="p" style="margin-top:14px">' + txt(P.texto) + '</p>' : '') + '</div><div class="pilares">' + piezas + '</div></div>' + repr + guion('propuesta') + '</div></section>';
  }

  function sValoracion() {
    var V = D.valoracion || {}, C = D.casa || {};
    var base = arr(V.base).length ? V.base : [
      { icono: 'vendido', titulo: 'Testigos vendidos', texto: 'casas parecidas vendidas cerca de la ' + T('vuestra', 'tuya') },
      { icono: 'mapa', titulo: 'La zona', texto: 'qué se vende y qué compite ahora mismo' },
      { icono: 'herramienta', titulo: 'El estado', texto: 'reformas, planta, luz y lo que pesa en el precio' },
      { icono: 'reloj', titulo: 'El tiempo de venta', texto: 'cuánto tardan en venderse a cada precio' }
    ];
    var host = V.web || (function () { try { return new URL(V.enlace).host.replace(/^www\./, ''); } catch (e) { return 'tu-valoracion'; } })();
    var inner = '<div class="barra"><i></i><i></i><i></i><span>' + attr(host) + '</span></div><div class="scr2"><img src="' + attr(V.foto || foto(0)) + '" alt=""><div class="lay2"><small>' + txt(V.etiqueta || 'Informe de valoración') + '</small><b>' + txt(C.direccion || '') + '</b>' +
      (V.enlace ? '<span class="btnv">' + txt(V.boton || 'Abrir la valoración') + ' <span>↗</span></span>' : '') + '</div></div>';
    var mock = V.enlace ? '<a class="navv tilt" href="' + attr(V.enlace) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<div class="navv">' + inner + '</div>';
    var aviso = V.enlace ? '' : '<div class="guion aviso"><div class="gt"><i>Falta</i> El enlace de la valoración</div><p class="dice">No hay enlace: el botón «Abrir la valoración» no sale. Pon el enlace de tu informe en <b>valoracion.enlace</b> de datos.js.</p></div>';
    return '<section class="sec" id="valoracion">' + dec(glow('a', 820, 'left:-300px;top:-100px', 24)) + '<div class="wrap">' + bloque(num('valoracion'), 'La valoración') +
      '<div class="cab rv"><span class="k">Lo que dice el mercado</span><h2 class="t2">' + txt(V.titulo || (T('Vuestra casa', 'Tu casa') + ' vale lo que <em>alguien pague por ella.</em>')) + '</h2><p class="p">' + txt(V.texto || 'No es mi opinión ni la del portal: son ventas reales de casas parecidas, en ' + T('vuestra', 'tu') + ' zona.') + '</p></div>' +
      '<div class="val2 rv"><div class="vcol"><span class="k" style="margin:0">En qué me baso</span><div class="vlist">' +
      base.map(function (b) { return '<div><span class="ico">' + ic(b.icono || 'check') + '</span><b>' + txt(b.titulo) + '</b><span>' + txt(b.texto) + '</span></div>'; }).join('') +
      '</div></div>' + mock + '</div>' + aviso + guion('valoracion') + '</div></section>';
  }

  function sPlan() {
    var P = D.plan || {};
    var hitos = arr(P.hitos).slice(0, 6);
    var ruta = '<div class="ruta6 rv"><div class="linea"><i></i></div>' + hitos.map(function (h, i) {
      return '<div class="hito' + (i === hitos.length - 1 ? ' fin' : '') + '" style="--i:' + i + '"><div class="ic">' + ic(h.icono || 'check', 1.7) + '</div><small>' + txt(h.cuando) + '</small><b>' + txt(h.texto) + '</b></div>';
    }).join('') + '</div>';
    var meses = arr(P.meses), car = arr(P.carriles);
    var gantt = meses.length && car.length ? '<div class="gantt rv"><div class="gf cab2"><span></span><div class="gm" style="grid-template-columns:repeat(' + meses.length + ',1fr)">' + meses.map(function (m) { return '<span>' + txt(m) + '</span>'; }).join('') + '</div></div>' +
      car.map(function (c, i) {
        var d = Math.max(0, Math.min(100, +c.desde || 0)), h = Math.max(d, Math.min(100, +c.hasta || 0));
        return '<div class="gf" style="--i:' + i + '"><span>' + txt(c.texto) + '</span><div class="gp" style="background:repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 1px,transparent 1px ' + (100 / meses.length) + '%)"><i style="left:' + d + '%;width:' + (h - d) + '%"></i></div></div>';
      }).join('') + '</div>' : '';
    return '<section class="sec" id="plan">' + dec(glow('m', 700, 'right:-240px;top:-100px')) + '<div class="wrap">' + bloque(num('plan'), 'El plan') +
      '<div class="cab rv"><span class="k">Semana a semana</span><h2 class="t2">' + txt(P.titulo || 'De hoy a la notaría, <em>en seis pasos.</em>') + '</h2></div>' + ruta + gantt + guion('plan') + '</div></section>';
  }

  function sAnuncios() {
    var A = D.anuncios;
    if (A === false) return '';
    A = A || {};
    var ph = function (cont) { return '<div class="iph"><div class="pan"><div class="isla"></div>' + cont + '</div></div>'; };
    var piezas = [];
    if (A.foto) {
      var F = A.foto;
      piezas.push('<span class="tag">' + txt(F.tag || 'Compradores · foto') + '</span>' + ph(
        '<div class="ig-top"><span class="av">' + avatar() + '</span><div>' + attr(usuario) + '<small>Publicidad</small></div></div>' +
        '<div class="ig-img"><img src="' + attr(F.src || foto(1)) + '" alt=""><div class="ov"><b>' + txt(F.titular || '') + '</b>' + (F.etiqueta ? '<span>' + txt(F.etiqueta) + '</span>' : '') + '</div></div>' +
        '<div class="ig-cta"><span>' + txt(F.boton || 'Ver la casa') + '</span><span>›</span></div>' +
        (F.texto ? '<div class="ig-txt"><b>' + attr(usuario) + '</b> ' + txt(F.texto) + '</div>' : '')) + (F.pie ? '<p class="s">' + txt(F.pie) + '</p>' : ''));
    }
    if (A.reel) {
      var R = A.reel;
      piezas.push('<span class="tag">' + txt(R.tag || 'Compradores · vídeo') + '</span>' + ph(
        '<div class="reel"><img src="' + attr(R.src || foto(2)) + '" alt=""><div class="rbar"><i></i></div><div class="sub">' + txt(R.texto || '') + '</div><div class="side"><span><i></i>Me gusta</span><span><i></i>Comentar</span><span><i></i>Enviar</span></div></div>') + (R.pie ? '<p class="s">' + txt(R.pie) + '</p>' : ''));
    }
    if (A.red) {
      var N = A.red;
      piezas.push('<span class="tag b">' + txt(N.tag || 'Agentes · colaboración') + '</span>' + ph(
        '<div class="notif"><span class="ni">' + avatar() + '</span><div><b>' + txt(N.aviso || 'Nueva colaboración en tu zona') + '</b><br>' + txt(N.resumen || '') + '</div></div>' +
        '<div class="col-card"><img src="' + attr(N.src || foto(0)) + '" alt=""><div class="cc"><small>' + txt(N.etiqueta || 'Colaboración') + '</small><b>' + txt(N.titulo || '') + '</b><div class="chips">' + arr(N.chips).map(function (c) { return '<i>' + txt(c) + '</i>'; }).join('') + '</div>' +
        (N.fila ? '<div class="row"><span>' + txt(N.fila.texto) + '</span><b>' + txt(N.fila.valor) + '</b></div>' : '') + '<div class="btn2">' + txt(N.boton || 'Tengo comprador') + '</div></div></div>') + (N.pie ? '<p class="s">' + txt(N.pie) + '</p>' : ''));
    }
    if (A.pagina) {
      var G = A.pagina;
      piezas.push('<span class="tag v">' + txt(G.tag || T('Vuestra página', 'Tu página')) + '</span>' + ph(
        '<div class="lnd"><img src="' + attr(G.src || foto(3)) + '" alt=""><div class="lc"><b>' + txt(G.titular || '') + '</b><div class="lf">' + arr(G.preguntas).map(function (q) { return '<span>' + txt(q) + '</span>'; }).join('') + '</div><div class="lb">' + txt(G.boton || 'Quiero visitarla') + '</div></div></div>') + (G.pie ? '<p class="s">' + txt(G.pie) + '</p>' : ''));
    }
    var fotos = A.fotos === false ? '' : '<h3 class="t3 rv" style="margin:54px 0 16px">' + txt(A.fotos_titulo || 'Las fotos') + '</h3><div class="fotos rv">' +
      FOTOS.slice(0, 6).map(function (f) { return '<figure><img src="' + attr(f.src) + '" alt="' + attr(f.pie || '') + '">' + (f.pie ? '<figcaption>' + txt(f.pie) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>';
    return '<section class="sec" id="anuncios">' + dec(glow('a', 760, 'right:-260px;top:-60px')) + '<div class="wrap">' +
      '<div class="cab rv"><span class="k">' + T('Así se verá vuestra casa', 'Así se verá tu casa') + '</span><h2 class="t2">' + txt(A.titulo || ('Anuncios hechos <em>para ' + T('vuestra', 'tu') + ' casa.</em>')) + '</h2><p class="p">' + txt(A.texto || ('Ya los he preparado con ' + T('vuestras', 'tus') + ' fotos.')) + '</p></div>' +
      '<div class="ads' + (piezas.length === 3 ? ' n3' : '') + '">' + piezas.map(function (p, i) { return '<div class="ad rv" style="--d:' + (i * .06) + 's">' + p + '</div>'; }).join('') + '</div>' + fotos + guion('anuncios') + '</div></section>';
  }

  function sDifusion() {
    var X = D.difusion;
    if (!X) return '';
    var Y = [23.44, 46.88, 70.31];
    var col = function (lista) { return arr(lista).slice(0, 3).map(function (n, i) { return '<div class="dx-nd" style="top:' + Y[i] + '%;--i:' + i + '"><div class="ic">' + ic(n.icono || 'check', 1.7) + '</div><div><b>' + txt(n.titulo) + '</b><span>' + txt(n.texto || '') + '</span></div></div>'; }).join(''); };
    var pts = '';
    [0, 1, 2].forEach(function (k) {
      for (var j = 0; j < 3; j++) {
        pts += '<circle class="pt" r="3" style="fill:var(--c-a-l)"><animateMotion dur="2.7s" begin="' + (k * .3 + j * .9).toFixed(2) + 's" repeatCount="indefinite"><mpath href="#dxl' + k + '"/></animateMotion></circle>';
        pts += '<circle class="pt" r="3" style="fill:var(--c-m2)"><animateMotion dur="2.7s" begin="' + (k * .3 + j * .9 + .45).toFixed(2) + 's" repeatCount="indefinite"><mpath href="#dxr' + k + '"/></animateMotion></circle>';
      }
    });
    pts += '<circle class="pt" r="5.5" style="fill:var(--ok);filter:drop-shadow(0 0 6px var(--ok))"><animateMotion dur="2.2s" begin="0s" repeatCount="indefinite"><mpath href="#dxo"/></animateMotion></circle><circle class="pt" r="5.5" style="fill:var(--ok);filter:drop-shadow(0 0 6px var(--ok))"><animateMotion dur="2.2s" begin="1.1s" repeatCount="indefinite"><mpath href="#dxo"/></animateMotion></circle>';
    var lineas = [150, 300, 450].map(function (y, k) { return '<path id="dxl' + k + '" class="ln c" d="M302 ' + y + ' C 400 ' + y + ', 352 250, 438 250"/><path id="dxr' + k + '" class="ln b" d="M798 ' + y + ' C 700 ' + y + ', 748 250, 662 250"/>'; }).join('');
    var svg = '<svg class="dx-svg" viewBox="0 0 1100 640" preserveAspectRatio="none" aria-hidden="true"><defs>' +
      '<linearGradient id="dxC" x1="0" x2="1"><stop offset="0" style="stop-color:var(--c-a);stop-opacity:.15"/><stop offset="1" style="stop-color:var(--c-a-l);stop-opacity:.9"/></linearGradient>' +
      '<linearGradient id="dxB" x1="1" x2="0"><stop offset="0" style="stop-color:var(--c-m);stop-opacity:.15"/><stop offset="1" style="stop-color:var(--c-m2);stop-opacity:.9"/></linearGradient>' +
      '<linearGradient id="dxO" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--c-a-l)"/><stop offset="1" style="stop-color:var(--ok)"/></linearGradient></defs>' +
      lineas + '<path id="dxo" class="ln o" d="M550 364 L550 530"/>' + pts + '</svg>';
    var nu = (M.logo ? '<img src="' + attr(M.logo) + '" alt="">' : '<span class="ini">' + attr(iniciales(M.nombre)) + '</span>') + '<b>' + txt(X.centro || String(M.nombre || 'Tu agente').split(' ')[0]) + '</b><small>' + txt(X.centro_texto || 'Un solo interlocutor') + '</small>';
    return '<section class="sec tight" id="difusion">' + dec(glow('m', 700, 'left:-260px;top:-60px')) + '<div class="wrap">' +
      '<div class="cab rv"><span class="k">Cómo la movemos</span><h2 class="t2">' + txt(X.titulo || 'Todos los caminos <em>llegan a mí.</em>') + '</h2><p class="p">' + txt(X.texto || (T('Vosotros, con un solo teléfono.', 'Tú, con un solo teléfono.') + ' Yo filtro y ' + T('os traigo', 'te traigo') + ' solo lo que vale la pena.')) + '</p></div>' +
      '<div class="dx rv">' + svg +
      '<div class="dx-col l"><span class="dx-tit"><i></i>' + txt(X.izquierda_titulo || 'Compradores') + '</span>' + col(X.compradores) + '</div>' +
      '<div class="dx-col r"><span class="dx-tit"><i></i>' + txt(X.derecha_titulo || 'Profesionales') + '</span>' + col(X.profesionales) + '</div>' +
      '<div class="dx-hub"><span class="r1"></span><span class="r2"></span><div class="nu">' + nu + '</div></div>' +
      '<div class="dx-tags">' + arr(X.etiquetas && X.etiquetas.length ? X.etiquetas : ['Filtro', 'Visitas', 'Negociación']).map(function (t) { return '<span>' + txt(t) + '</span>'; }).join('') + '</div>' +
      '<span class="dx-q">' + txt(X.filtro || 'Solo compradores cualificados') + '</span>' +
      '<div class="dx-out"><div class="ic">' + ic('casa') + '</div><div><b>' + T('Vosotros', 'Tú') + '</b><span>' + txt(X.final || 'Un teléfono. Solo lo que vale la pena.') + '</span></div></div>' +
      '</div>' + guion('difusion') + '</div></section>';
  }

  function sEmbudo() {
    var E = D.embudo;
    if (!E) return '';
    var filas = arr(E.filas), n = filas.length;
    var fr = filas.map(function (f, i) {
      var w = n > 1 ? Math.round(100 - i * (74 / (n - 1))) : 100;
      return '<div class="fr' + (i === n - 1 ? ' last' : '') + '" style="--w:' + w + '%;--i:' + i + '"><span>' + txt(f.texto) + '</span><b>' + txt(f.cifra) + '</b></div>';
    }).join('');
    var cif = arr(E.cifras).map(function (c, i) { return '<div class="card tilt spot rv" style="--d:' + (i * .05) + 's"><span class="n">' + txt(c.etiqueta) + '</span><span class="num' + (c.destacar ? ' acento' : '') + '">' + txt(c.numero) + '</span><span class="s">' + txt(c.texto) + '</span></div>'; }).join('');
    return '<section class="sec" id="embudo">' + dec(glow('a', 820, 'right:-300px;top:-100px', 20)) + '<div class="wrap">' +
      '<div class="cab rv"><span class="k">Lo que esperamos</span><h2 class="t2">' + txt(E.titulo || 'De miles de personas <em>a una firma.</em>') + '</h2></div>' +
      '<div class="emb"><div class="funnel rv">' + (arr(E.entradas).length ? '<div class="entrada">' + E.entradas.map(function (t) { return '<span>' + txt(t) + '</span>'; }).join('') + '</div>' : '') + fr + '<span class="orient">Cifras orientativas</span></div>' +
      (cif ? '<div class="cifras">' + cif + '</div>' : '') + '</div>' +
      '<p class="nota-ej rv">' + txt(E.nota || 'Cifras orientativas de casas parecidas, no una promesa.') + '</p>' + guion('embudo') + '</div></section>';
  }

  function sHonorarios() {
    var H = D.honorarios || {};
    return '<section class="sec" id="honorarios">' + dec(glow('a', 780, 'left:50%;margin-left:-390px;top:-160px')) + '<div class="wrap hon">' + bloque(num('honorarios'), 'Honorarios').replace('class="bloque rv"', 'class="bloque rv" style="justify-content:center"') +
      '<h2 class="t2 rv">' + txt(H.titulo || 'Todo esto, <em>por un solo precio.</em>') + '</h2>' + (H.subtitulo ? '<p class="p rv" style="max-width:640px">' + txt(H.subtitulo) + '</p>' : '') +
      '<div class="velo rv"><div class="borro" aria-hidden="true">•• %</div><div class="cand"><button class="btn-hon" id="abrirHon" type="button">' + txt(H.boton || 'Ver honorarios') + '</button></div></div>' +
      guion('honorarios', ' style="width:100%"') + '</div></section>';
  }

  function sEmpezamos() {
    var S = arr(D.siguientes);
    if (!S.length) return '';
    return '<section class="sec tight" id="empezamos">' + dec(glow('m', 700, 'right:-260px;top:-60px')) + '<div class="wrap">' +
      '<div class="cab rv"><span class="k">' + T('Si os encaja', 'Si te encaja') + '</span><h2 class="t2">' + txt(D.siguientes_titulo || 'Empezamos <em>esta semana.</em>') + '</h2></div>' +
      '<div class="siguiente">' + S.map(function (s, i) { return '<div class="card pad tilt spot rv" style="--d:' + (i * .06) + 's"><span class="n">' + txt(s.cuando) + '</span><b>' + txt(s.titulo) + '</b><span class="s">' + txt(s.texto) + '</span></div>'; }).join('') + '</div>' +
      guion('empezamos') + '</div></section>';
  }

  function pie() {
    var c = [];
    if (M.telefono) c.push('<a href="tel:' + attr(String(M.telefono).replace(/\s/g, '')) + '">' + txt(M.telefono) + '</a>');
    if (M.email) c.push('<a href="mailto:' + attr(M.email) + '">' + txt(M.email) + '</a>');
    if (M.zona) c.push(txt(M.zona));
    return '<footer class="pie">' + (M.logo ? '<img src="' + attr(M.logo) + '" alt="' + attr(M.agencia || M.nombre || '') + '">' : '<b>' + txt(M.nombre || '') + '</b>') +
      '<p>' + [M.logo ? txt(M.nombre || '') : '', txt(M.agencia || '')].filter(Boolean).join(' · ') + (c.length ? '<br>' + c.join(' · ') : '') + '</p></footer>';
  }

  function modal() {
    var H = D.honorarios || {};
    return '<div class="modal" id="modalHon" role="dialog" aria-modal="true" aria-label="Honorarios"><div class="mpanel">' +
      '<button class="mclose" id="cerrarHon" type="button" aria-label="Cerrar">✕</button><span class="k">' + txt(H.etiqueta || 'Mis honorarios') + '</span>' +
      '<div class="pct">' + txt(H.porcentaje || '') + (H.sufijo ? '<small> ' + txt(H.sufijo) + '</small>' : '') + '</div>' +
      (H.frase ? '<p class="p" style="margin:8px 0 0">' + txt(H.frase) + '</p>' : '') +
      (arr(H.incluye).length ? '<div class="incl">' + H.incluye.map(function (x) { return '<span>' + txt(x) + '</span>'; }).join('') + '</div>' : '') +
      (arr(H.sellos).length ? '<div class="garant">' + H.sellos.map(function (x) { return '<i>' + txt(x) + '</i>'; }).join('') + '</div>' : '') +
      '</div></div>';
  }

  function nav() {
    var marca = M.logo ? '<img src="' + attr(M.logo) + '" alt="' + attr(M.agencia || M.nombre || '') + '">' : '<b>' + txt(M.nombre || '') + '</b>' + (M.agencia ? '<small>' + txt(M.agencia) + '</small>' : '');
    return '<nav class="nav"><a class="marca" href="#inicio">' + marca + '</a><div class="acc"><span class="nav-r">Plan de venta · ' + txt((D.casa || {}).direccion_corta || '') + '</span>' + (D.guion ? '<button class="tg" id="tgGuion" type="button" title="Tecla G">Guion</button>' : '') + '</div></nav><div class="progreso"><i></i></div>';
  }

  /* ═════════ montaje ═════════ */
  aplicarMarca();
  var mid = { valoracion: sValoracion(), plan: sPlan() + sAnuncios() + sDifusion() + sEmbudo() };
  var cuerpo = nav() + sAntes() + sPortada() + sIndice() + sHablado() + sPropuesta() +
    (PLAN_ANTES ? mid.plan + mid.valoracion : mid.valoracion + mid.plan) +
    sHonorarios() + sEmpezamos() + pie() + modal();
  var app = document.getElementById('app');
  if (app) app.innerHTML = cuerpo; else document.body.insertAdjacentHTML('afterbegin', cuerpo);

  /* Avisos para el agente (en la consola, nunca en la pantalla del propietario) */
  if (!(D.valoracion && D.valoracion.enlace)) console.warn('[propuesta] Falta valoracion.enlace: el botón «Abrir la valoración» no sale.');
  if (!(D.honorarios && D.honorarios.porcentaje)) console.warn('[propuesta] Falta honorarios.porcentaje: el pop-up sale vacío.');
  var fuera = (app || document.body).cloneNode(true), mh = fuera.querySelector('#modalHon');
  if (mh) mh.remove();
  fuera.querySelectorAll('.guion,.solo-guion').forEach(function (g) { g.remove(); });
  var precio = (fuera.textContent || '').match(/\d[\d.,]*\s?(€|euros|mil €|k€)/i);
  if (precio) console.warn('[propuesta] Hay una cifra en euros fuera de los honorarios: «' + precio[0] + '». El precio del inmueble solo va en la valoración.');
})();
