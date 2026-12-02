/* Sol y sombra · motor
   Lee window.PLANO_DATA (el mismo trazado de la skill plano-3d) y window.SOL_DATA (ubicación, norte, planta,
   entorno y marca) y monta una página que simula el sol de un día concreto sobre la vivienda:
   paredes a altura real con huecos de ventana, techo invisible que da sombra, sol real calculado (algoritmo NOAA),
   horas de sol por estancia, resumen para el comprador y grabación de vídeo del día entero.
   Necesita three.js r128 + OrbitControls (ver plantilla/index.html). No se toca por vivienda.

   Parámetros de URL (opcionales): ?fecha=2026-12-21&hora=9:30&vista=arriba|angulo|baja&play=1
   En Node se puede cargar solo el cálculo solar: const SolCalc = require('./sol-y-sombra.js'). */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // =====================================================================
  // 1 · Cálculo solar (algoritmo de la NOAA, precisión de ±1 minuto en España)
  // =====================================================================
  function ultimoDomingo(y, m) { const d = new Date(Date.UTC(y, m, 0)); return d.getUTCDate() - d.getUTCDay(); }
  // Horario de verano de la UE: del último domingo de marzo al último domingo de octubre
  function enVerano(y, m, d) {
    if (m > 3 && m < 10) return true;
    if (m === 3) return d >= ultimoDomingo(y, 3);
    if (m === 10) return d < ultimoDomingo(y, 10);
    return false;
  }
  function partes(fecha) { return String(fecha).split('-').map(Number); }
  function desfaseHoras(cfg, fecha) {
    const [y, m, d] = partes(fecha);
    const huso = cfg.huso == null ? 1 : cfg.huso;
    return huso + (cfg.horarioVerano !== false && enVerano(y, m, d) ? 1 : 0);
  }
  function refraccion(e) {
    if (e > 85) return 0;
    const t = Math.tan(e * RAD);
    let r;
    if (e > 5) r = 58.1 / t - 0.07 / (t * t * t) + 0.000086 / Math.pow(t, 5);
    else if (e > -0.575) r = 1735 + e * (-518.2 + e * (103.4 + e * (-12.79 + e * 0.711)));
    else r = -20.774 / t;
    return r / 3600;
  }
  // minutos = minutos desde la medianoche en hora LOCAL (la del reloj de la casa)
  function posicion(cfg, fecha, minutos) {
    const [y, m, d] = partes(fecha);
    const off = desfaseHoras(cfg, fecha);
    const utcMin = minutos - off * 60;
    const jd = (Date.UTC(y, m - 1, d) + utcMin * 60000) / 86400000 + 2440587.5;
    const T = (jd - 2451545) / 36525;
    let L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360; if (L0 < 0) L0 += 360;
    const M = (357.52911 + T * (35999.05029 - 0.0001537 * T)) * RAD;
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const C = Math.sin(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M) * (0.019993 - 0.000101 * T) + Math.sin(3 * M) * 0.000289;
    const om = (125.04 - 1934.136 * T) * RAD;
    const lam = (L0 + C - 0.00569 - 0.00478 * Math.sin(om)) * RAD;
    const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    const eps = (eps0 + 0.00256 * Math.cos(om)) * RAD;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const yv = Math.pow(Math.tan(eps / 2), 2), L = L0 * RAD;
    const eot = 4 * DEG * (yv * Math.sin(2 * L) - 2 * e * Math.sin(M) + 4 * e * yv * Math.sin(M) * Math.cos(2 * L)
      - 0.5 * yv * yv * Math.sin(4 * L) - 1.25 * e * e * Math.sin(2 * M));
    const ha = ((utcMin + eot + 4 * cfg.lon) / 4 - 180) * RAD;
    const lat = cfg.lat * RAD;
    const cosZ = clamp(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha), -1, 1);
    const alt = 90 - Math.acos(cosZ) * DEG;
    let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) * DEG + 180;
    az = (az + 360) % 360;
    return { altura: alt + refraccion(alt), alturaGeometrica: alt, acimut: az, declinacion: dec * DEG, ecuacionTiempo: eot, desfase: off };
  }
  // Amanecer, ocaso y mediodía solar (minutos locales)
  function dia(cfg, fecha) {
    let amanecer = null, ocaso = null, mediodia = 720, max = -90;
    for (let t = 0; t <= 1440; t++) {
      const p = posicion(cfg, fecha, t);
      if (p.alturaGeometrica >= -0.833) { if (amanecer === null) amanecer = t; ocaso = t; }
      if (p.alturaGeometrica > max) { max = p.alturaGeometrica; mediodia = t; }
    }
    return { amanecer, ocaso, mediodia, alturaMaxima: posicion(cfg, fecha, mediodia).altura };
  }
  const CARD = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];
  const CARD_C = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  function cardinal(az, corto) { const i = Math.round(((az % 360) + 360) % 360 / 45) % 8; return (corto ? CARD_C : CARD)[i]; }

  const SolCalc = { posicion, dia, desfaseHoras, cardinal, enVerano };
  root.SolCalc = SolCalc;
  if (typeof module !== 'undefined' && module.exports) module.exports = SolCalc;
  if (typeof document === 'undefined' || !root.THREE) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  // =====================================================================
  // 2 · Página: escena 3D, controles, horas de sol y vídeo
  // =====================================================================
  function iniciar() {
    const THREE = root.THREE;
    const P = root.PLANO_DATA;
    const S = Object.assign({
      el: 'sol-y-sombra', vivienda: 'Vivienda', ciudad: '', lat: 40.42, lon: -3.70, norte: 0, huso: 1, horarioVerano: true,
      planta: 0, alturaPlanta: 3, alturaParedes: 2.6, antepecho: 0.9, dintel: 2.1, fecha: '',
      balconeras: [], puertas: [], barandillas: [], exteriores: [], estancias: {}, entorno: [], horizonte: [], marca: {}, duracionVideo: 20
    }, root.SOL_DATA || {});
    const host = document.getElementById(S.el);
    if (!P || !host) { console.warn('Sol y sombra: falta PLANO_DATA o el contenedor #' + S.el); return; }

    const PX = P.px, CX = P.cx, CZ = P.cz;
    const X = p => (p - CX) / PX, Z = p => (p - CZ) / PX;
    const HP = S.alturaParedes, ANT = S.antepecho, DIN = S.dintel;
    const hPiso = S.alturaSuelo != null ? S.alturaSuelo : (S.planta || 0) * S.alturaPlanta;
    const MK = S.marca || {};
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const qs = new URLSearchParams(location.search);
    const pad = n => String(n).padStart(2, '0');
    const hhmm = m => { m = Math.round(m); m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + pad(m % 60); };
    const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const fechaLarga = (f, conAnio) => { const [y, m, d] = partes(f); return d + ' de ' + MESES[m - 1] + (conAnio ? ' de ' + y : ''); };
    const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    const duracion = min => { min = Math.round(min); if (min <= 0) return 'sin sol directo'; const h = Math.floor(min / 60), r = min % 60; return (h ? h + ' h' : '') + (h && r ? ' ' : '') + (r ? r + ' min' : ''); };
    const aMin = s => { const m = String(s || '').match(/^(\d{1,2})[:.h]?(\d{2})?$/); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : null; };

    // ---------- Estilos ----------
    const css = `
.sys{--sys-p:${MK.colorPrincipal || '#1f2a30'};--sys-a:${MK.colorAcento || '#e08a2e'};--sys-f:${MK.colorFondo || '#f5f2ed'};--sys-ft:${MK.fuenteTitulos ? `'${MK.fuenteTitulos}',` : ''}Georgia,'Times New Roman',serif;--sys-fx:${MK.fuenteTexto ? `'${MK.fuenteTexto}',` : ''}system-ui,-apple-system,'Segoe UI',sans-serif;
  background:var(--sys-f);color:#1d2326;font-family:var(--sys-fx);font-size:15px;line-height:1.45}
.sys *{box-sizing:border-box}
.sys-wrap{max-width:1180px;margin:0 auto;padding:24px 16px 48px}
.sys-cab{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.sys-eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--sys-a);font-weight:700}
.sys-cab h1{font-family:var(--sys-ft);font-size:clamp(24px,4vw,38px);line-height:1.1;margin:4px 0 2px;color:var(--sys-p)}
.sys-cab p{margin:0;color:#5b6266}
.sys-marca{display:flex;align-items:center;gap:10px;font-weight:600;color:var(--sys-p);text-align:right}
.sys-marca img{height:40px;width:auto;border-radius:6px}
.sys-marca small{display:block;font-weight:400;color:#5b6266}
.sys-escena{position:relative;height:min(68vh,640px);min-height:360px;border-radius:16px;overflow:hidden;background:#9cc4e6;box-shadow:0 10px 30px rgba(0,0,0,.12)}
.sys-escena canvas{display:block;width:100%;height:100%;touch-action:none;outline:none}
.sys-reloj{position:absolute;left:12px;top:12px;background:rgba(18,22,26,.58);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;border-radius:12px;padding:8px 12px;pointer-events:none;max-width:calc(100% - 100px)}
.sys-reloj b{font-size:30px;display:block;font-variant-numeric:tabular-nums;line-height:1.1}
.sys-reloj span{font-size:12.5px;opacity:.9;display:block}
.sys-brujula{position:absolute;right:12px;top:12px;width:64px;height:64px;pointer-events:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.25))}
.sys-tactil{display:none}
.sys-hint{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font-size:12px;color:#fff;background:rgba(18,22,26,.45);padding:4px 10px;border-radius:20px;white-space:nowrap;pointer-events:none}
.sys-etqs{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sys-lb{position:absolute;left:0;top:0;background:rgba(255,255,255,.82);color:#1d2326;border-radius:8px;padding:2px 7px;font-size:11.5px;line-height:1.25;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.15);text-align:center;transition:background .2s}
.sys-lb b{display:block;font-size:12.5px}
.sys-lb.sol{background:#ffd56e}
.sys-grabando{position:absolute;right:12px;bottom:12px;background:#c62828;color:#fff;border-radius:20px;padding:5px 12px;font-size:13px;font-weight:600;display:none}
.sys-ctl{background:#fff;border-radius:14px;margin-top:12px;padding:12px 14px;display:grid;gap:10px;box-shadow:0 4px 18px rgba(0,0,0,.06)}
.sys-fila{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sys-k{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#6b7276;font-weight:700;margin-right:2px}
.sys button,.sys input[type=date]{font:inherit;font-size:14px;border:1px solid #d9d4cc;background:#fff;color:#1d2326;border-radius:10px;padding:7px 12px;cursor:pointer;min-height:38px}
.sys button.on{background:var(--sys-p);color:#fff;border-color:var(--sys-p)}
.sys button:disabled{opacity:.5;cursor:default}
.sys .sys-play{width:46px;height:46px;border-radius:50%;background:var(--sys-a);border-color:var(--sys-a);color:#fff;font-size:18px;padding:0;flex:none}
.sys .sys-rec{background:#fff;border-color:#c62828;color:#c62828;font-weight:600}
.sys input[type=range]{flex:1;min-width:150px;accent-color:var(--sys-a);height:30px}
.sys-hora{font-variant-numeric:tabular-nums;font-weight:700;min-width:48px}
.sys-sub{font-size:12.5px;color:#6b7276}
.sys h2{font-family:var(--sys-ft);color:var(--sys-p);font-size:24px;margin:30px 0 8px}
.sys h3{font-size:16px;margin:20px 0 6px;color:var(--sys-p)}
.sys-tablawrap{overflow-x:auto;background:#fff;border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.06)}
.sys table{border-collapse:collapse;width:100%;min-width:560px;font-size:14px}
.sys th,.sys td{text-align:left;padding:9px 12px;border-bottom:1px solid #eee8df;vertical-align:top}
.sys th{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#6b7276}
.sys td small{display:block;color:#6b7276}
.sys-ext{font-size:11px;background:#f2e6d2;color:#7a5a20;border-radius:6px;padding:1px 6px;margin-left:6px;font-weight:600}
.sys-resumen{background:#fff;border-radius:14px;padding:12px 18px;box-shadow:0 4px 18px rgba(0,0,0,.06)}
.sys-resumen li{margin:6px 0}
.sys-nota{font-size:12.5px;color:#6b7276;margin-top:16px}
@media (max-width:640px){.sys-pc{display:none}.sys-tactil{display:inline}.sys-lb{font-size:10px;padding:1px 5px}.sys-lb b{font-size:10.5px}.sys-escena{height:58vh;min-height:320px}.sys-reloj b{font-size:22px}.sys-brujula{width:52px;height:52px}.sys-marca{text-align:left}}
`;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    // ---------- Interfaz ----------
    host.classList.add('sys');
    host.innerHTML = `
<div class="sys-wrap">
  <header class="sys-cab">
    <div>
      <span class="sys-eyebrow">Sol y sombra</span>
      <h1>${esc(S.vivienda)}</h1>
      <p>${esc([S.ciudad, S.planta ? 'planta ' + S.planta : ''].filter(Boolean).join(' · '))}</p>
    </div>
    ${MK.nombre || MK.logo ? `<div class="sys-marca">${MK.logo ? `<img src="${esc(MK.logo)}" alt="">` : ''}<div>${esc(MK.nombre || '')}<small>${esc([MK.agencia, MK.telefono].filter(Boolean).join(' · '))}</small></div></div>` : ''}
  </header>
  <div class="sys-escena">
    <div class="sys-etqs"></div>
    <div class="sys-reloj"><b data-r="hora">--:--</b><span data-r="fecha"></span><span data-r="sol"></span></div>
    <svg class="sys-brujula" viewBox="0 0 64 64" aria-label="Brújula"><circle cx="32" cy="32" r="30" fill="rgba(255,255,255,.92)"/><g data-r="aguja"><path d="M32 7 L39 32 L32 29 L25 32 Z" fill="#c62828"/><path d="M32 57 L39 32 L32 35 L25 32 Z" fill="#9aa0a4"/></g><g data-r="letra"><text x="32" y="0" text-anchor="middle" font-size="11" font-weight="700" fill="#1d2326" font-family="system-ui,sans-serif">N</text></g></svg>
    <div class="sys-hint"><span class="sys-pc">Arrastra para girar · haz clic y usa la rueda para acercar</span><span class="sys-tactil">Arrastra para girar · pellizca para acercar</span></div>
    <div class="sys-grabando">● Grabando…</div>
  </div>
  <div class="sys-ctl">
    <div class="sys-fila">
      <button type="button" class="sys-play" data-r="play" aria-label="Reproducir el día">▶</button>
      <input type="range" data-r="slider" min="420" max="1260" step="1" value="720" aria-label="Hora del día">
      <span class="sys-hora" data-r="horaTxt">--:--</span>
    </div>
    <div class="sys-sub" data-r="diaTxt"></div>
    <div class="sys-fila">
      <span class="sys-k">Día</span>
      <input type="date" data-r="fechaIn" aria-label="Fecha">
      <button type="button" data-atajo="hoy">Hoy</button>
      <button type="button" data-atajo="06-21">21 de junio</button>
      <button type="button" data-atajo="03-20">Equinoccio</button>
      <button type="button" data-atajo="12-21">21 de diciembre</button>
    </div>
    <div class="sys-fila">
      <span class="sys-k">Vista</span>
      <button type="button" data-vista="angulo" class="on">En ángulo</button>
      <button type="button" data-vista="arriba">Desde arriba</button>
      <button type="button" data-vista="baja">Baja</button>
      <span style="flex:1"></span>
      <span class="sys-k">Vídeo</span>
      <button type="button" class="sys-rec" data-grabar="9:16">● Grabar 9:16</button>
      <button type="button" class="sys-rec" data-grabar="16:9">● Grabar 16:9</button>
    </div>
  </div>
  <h2>Horas de sol por estancia</h2>
  <p class="sys-sub" data-r="tablaSub">Calculando…</p>
  <div class="sys-tablawrap"><table><thead><tr><th>Estancia</th><th data-r="thDia">Día elegido</th><th>21 de diciembre (invierno)</th><th>21 de junio (verano)</th></tr></thead><tbody data-r="tbody"></tbody></table></div>
  <h3>Resumen para el comprador</h3>
  <div class="sys-resumen"><ul data-r="resumen"></ul><button type="button" data-r="copiar">Copiar el resumen</button></div>
  <p class="sys-nota">Simulación orientativa del sol directo a partir del plano y de la ubicación. No tiene en cuenta nubes, árboles, toldos ni edificios que no se hayan dibujado en el entorno. Horas en horario oficial (con el cambio de hora de verano).</p>
</div>`;
    const $ = k => host.querySelector(`[data-r="${k}"]`);
    const escena = host.querySelector('.sys-escena'), capaEtq = host.querySelector('.sys-etqs');

    // ---------- Render ----------
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    escena.insertBefore(renderer.domElement, escena.firstChild);

    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 600);
    const ctr = new THREE.OrbitControls(cam, renderer.domElement);
    ctr.enableDamping = true; ctr.dampingFactor = 0.08; ctr.enablePan = false;
    ctr.maxPolarAngle = Math.PI * 0.48; ctr.minDistance = 3; ctr.maxDistance = 80;
    ctr.enableZoom = false; // la rueda solo acerca tras tocar la escena (para no secuestrar el scroll)
    renderer.domElement.addEventListener('pointerdown', () => { ctr.enableZoom = true; });
    renderer.domElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') ctr.enableZoom = false; });

    const hemi = new THREE.HemisphereLight(0xdfeaf5, 0x6b6157, 0.6); scene.add(hemi);
    const sol = new THREE.DirectionalLight(0xfff3e0, 2.6);
    sol.castShadow = true;
    const maxTex = renderer.capabilities.maxTextureSize || 2048;
    const movil = Math.min(screen.width, screen.height) < 700;
    const mapa = Math.min(movil ? 2048 : 4096, maxTex);
    sol.shadow.mapSize.set(mapa, mapa);
    sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.025;
    scene.add(sol); scene.add(sol.target);

    // ---------- Materiales ----------
    const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(c), roughness: 0.92, metalness: 0 }, o || {}));
    const MAT = {
      pared: M('#f2eee8'), canto: M('#3b3631', { roughness: .6 }), losa: M('#2c2824', { roughness: .8 }),
      suelo: M('#f1ece4'), sueloExt: M('#ddd5c8'), sueloBano: M('#e8e6e2'),
      baranda: M('#e4dfd7'), puerta: M('#8a6a4f', { roughness: .7 }),
      cristal: new THREE.MeshPhysicalMaterial({ color: 0xcfe6f5, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0, depthWrite: false }),
      entorno: M('#b9b4ad', { transparent: true, opacity: 0.5, depthWrite: false }),
      techo: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }) // no se ve, pero da sombra
    };

    // ---------- Estancias (suelos + etiquetas) ----------
    const norm = r => [Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.max(r[0], r[2]), Math.max(r[1], r[3])];
    const dentro = (r, x, y) => { const [a, b, c, d] = norm(r); return x >= a && x <= c && y >= b && y <= d; };
    const RE_EXT = /terraza|balc[oó]n|patio|jard[ií]n|sol[aá]rium|azotea|tendedero/i;
    const esExterior = n => (S.exteriores && S.exteriores.length) ? S.exteriores.includes(n) : RE_EXT.test(n);
    const etiq = P.etiquetas || [];
    const asignado = {};
    Object.entries(S.estancias || {}).forEach(([n, idx]) => (idx || []).forEach(i => { asignado[i] = n; }));
    const grupos = new Map();
    const exteriorSuelo = [];
    (P.suelos || []).forEach((s, i) => {
      let n = asignado[i];
      if (!n) { const e = etiq.find(e => dentro(s, e[2], e[3])); n = e ? e[0] : null; }
      exteriorSuelo[i] = !!(n && esExterior(n));
      if (!n) return; // pasillos y zonas sin nombre: se pintan, pero no salen en la tabla
      if (!grupos.has(n)) {
        const e = etiq.find(e => e[0] === n);
        grupos.set(n, { nombre: n, m2: e ? e[1] : '', pos: e ? [e[2], e[3]] : [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2], rects: [], exterior: esExterior(n) });
      }
      grupos.get(n).rects.push(norm(s));
    });
    const estancias = [...grupos.values()];

    // ---------- Geometría ----------
    const casa = new THREE.Group(); scene.add(casa);
    const bloqueos = []; // cajas que tapan el sol (para el cálculo de horas)
    function caja(r, y0, h, mat, o) {
      o = o || {};
      const [a, b, c, d] = norm(r);
      const w = Math.max((c - a) / PX + (o.mas || 0), 0.04), dd = Math.max((d - b) / PX + (o.mas || 0), 0.04);
      const g = new THREE.BoxGeometry(w, h, dd); g.translate(0, h / 2, 0);
      const m = new THREE.Mesh(g, mat);
      m.position.set(X((a + c) / 2), y0, Z((b + d) / 2));
      m.castShadow = o.sombra !== false; m.receiveShadow = o.recibe !== false;
      casa.add(m);
      if (o.bloquea) {
        const x0 = m.position.x - w / 2, z0 = m.position.z - dd / 2;
        bloqueos.push({ box: new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x0 + w, y0 + h, z0 + dd)), orden: o.orden || 1 });
      }
      return m;
    }
    const solapa = (r, q) => { const [a, b, c, d] = norm(r), [e, f, g, h] = norm(q); return a < g && c > e && b < h && d > f; };
    const esBalconera = v => (S.balconeras || []).some(b => solapa(b, v));

    // Suelos (color neutro claro para que se vea la mancha de sol)
    (P.suelos || []).forEach((s, i) => {
      const mat = exteriorSuelo[i] ? MAT.sueloExt : (s[4] === 'gres' ? MAT.sueloBano : MAT.suelo);
      const m = caja(s, -0.02, 0.04, mat, { mas: exteriorSuelo[i] ? 0 : 0.14, sombra: false });
      m.position.y = -0.02;
    });
    // Losa de la planta (debajo de cada suelo y de cada pared)
    const todo = [...(P.paredes || []), ...(P.ventanas || []), ...(P.suelos || []), ...(S.barandillas || [])].map(norm);
    const bx0 = Math.min(...todo.map(r => r[0])), bz0 = Math.min(...todo.map(r => r[1])), bx1 = Math.max(...todo.map(r => r[2])), bz1 = Math.max(...todo.map(r => r[3]));
    todo.forEach(r => caja(r, -0.34, 0.3, MAT.losa, { mas: 0.12, sombra: false, recibe: false }));
    const centro = new THREE.Vector3(X((bx0 + bx1) / 2), 0, Z((bz0 + bz1) / 2));
    const radio = Math.hypot((bx1 - bx0) / PX, (bz1 - bz0) / PX) / 2 + 0.6;

    // Paredes a altura real, con canto oscuro arriba
    (P.paredes || []).forEach(w => {
      caja(w, 0, HP, MAT.pared, { bloquea: true, orden: 2 });
      caja(w, HP, 0.03, MAT.canto, { sombra: false });
    });
    // Ventanas: antepecho + cristal + dintel. Las balconeras van del suelo al dintel.
    (P.ventanas || []).forEach(v => {
      const bal = esBalconera(v), a0 = bal ? 0 : ANT;
      if (a0 > 0) caja(v, 0, a0, MAT.pared, { bloquea: true, orden: 2 });
      const cr = caja(v, a0, DIN - a0, MAT.cristal, { sombra: false, recibe: false }); cr.renderOrder = 2;
      caja(v, DIN, HP - DIN, MAT.pared, { bloquea: true, orden: 2 });
      caja(v, HP, 0.03, MAT.canto, { sombra: false });
    });
    // Puertas cerradas (la de entrada y cualquier hueco de pared exterior que no deje pasar el sol)
    (S.puertas || []).forEach(d => { caja(d, 0, DIN, MAT.puerta, { bloquea: true, orden: 2 }); caja(d, DIN, HP - DIN, MAT.pared, { bloquea: true, orden: 2 }); });
    // Barandillas de terraza: murete de obra [x1, y1, x2, y2, altura] (1 m si no se dice). Si es más bajo, cristal hasta 1 m.
    (S.barandillas || []).forEach(b => {
      const h = b[4] == null ? 1.0 : b[4];
      if (h > 0) caja(b, 0, h, MAT.baranda, { bloquea: true, orden: 2 });
      if (h < 1) { const c = caja(b, h, 1 - h, MAT.cristal, { sombra: false, recibe: false }); c.renderOrder = 2; }
    });
    // Techo invisible: sobre cada suelo interior (algo más grande para tapar las juntas) y sobre paredes y ventanas
    const techoH = 0.25;
    (P.suelos || []).forEach((s, i) => { if (!exteriorSuelo[i]) caja(s, HP, techoH, MAT.techo, { mas: 0.3, recibe: false, bloquea: true, orden: 0 }); });
    [...(P.paredes || []), ...(P.ventanas || [])].forEach(w => caja(w, HP, techoH, MAT.techo, { recibe: false, bloquea: true, orden: 0 }));
    // Entorno: edificios o montes cercanos como cajas [x1, y1, x2, y2, altura total en metros desde la calle, nombre]
    let alcance = radio;
    (S.entorno || []).forEach(e => {
      const top = (e[4] || 0) - hPiso;
      const fondo = Math.min(top - 0.1, -1.5);
      const m = caja(e, fondo, top - fondo, MAT.entorno, { bloquea: true, orden: 3, recibe: false });
      m.renderOrder = 3;
      const [a, b, c, d] = norm(e);
      alcance = Math.max(alcance, Math.hypot(X(a) - centro.x, Z(b) - centro.z), Math.hypot(X(c) - centro.x, Z(d) - centro.z));
    });
    bloqueos.sort((p, q) => p.orden - q.orden);
    alcance = Math.min(alcance + 2, 60);
    Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: 400 });
    sol.shadow.camera.updateProjectionMatrix();
    sol.target.position.copy(centro);

    // El sol que se ve en el cielo
    const disco = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6a8, toneMapped: false }));
    scene.add(disco);

    // ---------- Posición del sol en la escena ----------
    // norte = hacia dónde apunta el norte en el plano (grados en sentido horario: 0 arriba, 90 derecha, 180 abajo, -90 izquierda)
    function dirSol(p) {
      const th = (S.norte + p.acimut) * RAD, al = Math.max(p.altura, -5) * RAD;
      return new THREE.Vector3(Math.sin(th) * Math.cos(al), Math.sin(al), -Math.cos(th) * Math.cos(al));
    }
    function tapadoHorizonte(p) {
      return (S.horizonte || []).some(([a, b, h]) => {
        const az = p.acimut, dentroArco = a <= b ? (az >= a && az <= b) : (az >= a || az <= b);
        return dentroArco && p.altura < h;
      });
    }
    const visible = p => p.altura > 0 && !tapadoHorizonte(p);

    // ---------- Puntos de cada estancia para medir el sol ----------
    const PASO_M = 0.4;
    estancias.forEach(g => {
      g.puntos = []; g.area = 0;
      g.rects.forEach(r => {
        const x0 = X(r[0]), x1 = X(r[2]), z0 = Z(r[1]), z1 = Z(r[3]);
        const w = x1 - x0, d = z1 - z0, area = w * d; g.area += area;
        const nx = Math.max(1, Math.round((w - 0.2) / PASO_M)), nz = Math.max(1, Math.round((d - 0.2) / PASO_M));
        const a = area / (nx * nz);
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          g.puntos.push({ v: new THREE.Vector3(x0 + 0.1 + (i + 0.5) * (w - 0.2) / nx, 0.05, z0 + 0.1 + (j + 0.5) * (d - 0.2) / nz), a });
        }
      });
      g.umbral = Math.max(0.25, g.area * 0.03); // m² soleados para contar «tiene sol»
    });
    const rayo = new THREE.Ray();
    function areaSoleada(g, dir) {
      let s = 0;
      rayo.direction.copy(dir);
      for (const pt of g.puntos) {
        rayo.origin.copy(pt.v);
        let tapado = false;
        for (const b of bloqueos) { if (rayo.intersectsBox(b.box)) { tapado = true; break; } }
        if (!tapado) s += pt.a;
      }
      return s;
    }

    // ---------- Horas de sol de un día ----------
    const PASO_T = 10; // minutos
    const cache = {};
    function calcularDia(fecha) {
      if (cache[fecha]) return cache[fecha];
      const d = SolCalc.dia(S, fecha);
      const out = { fecha, dia: d, estancias: {} };
      const muestras = estancias.map(() => []);
      if (d.amanecer != null) {
        for (let t = Math.floor(d.amanecer / PASO_T) * PASO_T; t < d.ocaso; t += PASO_T) {
          const p = SolCalc.posicion(S, fecha, t + PASO_T / 2);
          const dir = visible(p) ? dirSol(p) : null;
          estancias.forEach((g, i) => muestras[i].push({ t, lit: dir ? areaSoleada(g, dir) : 0 }));
        }
      }
      estancias.forEach((g, i) => {
        const tramos = []; let min = 0, max = 0;
        muestras[i].forEach(m => {
          max = Math.max(max, m.lit);
          if (m.lit >= g.umbral) {
            min += PASO_T;
            const u = tramos[tramos.length - 1];
            if (u && u[1] === m.t) u[1] = m.t + PASO_T; else tramos.push([m.t, m.t + PASO_T]);
          }
        });
        out.estancias[g.nombre] = { minutos: min, tramos, maxPct: g.area ? Math.round(100 * max / g.area) : 0 };
      });
      cache[fecha] = out;
      return out;
    }
    const franjas = tr => {
      const t = tr.map(([a, b]) => 'de ' + hhmm(a) + ' a ' + hhmm(b));
      return t.length > 1 ? t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1] : (t[0] || '');
    };

    // ---------- Etiquetas sobre cada estancia ----------
    const etqs = estancias.map(g => {
      const e = document.createElement('div'); e.className = 'sys-lb';
      e.innerHTML = `<b>${esc(g.nombre)}</b><span>…</span>`; capaEtq.appendChild(e);
      return { g, e, span: e.querySelector('span'), v: new THREE.Vector3(X(g.pos[0]), 0.3, Z(g.pos[1])), sol: false, txt: '' };
    });

    // ---------- Estado ----------
    let fecha = /^\d{4}-\d{2}-\d{2}$/.test(qs.get('fecha') || '') ? qs.get('fecha') : (S.fecha || hoyISO());
    let infoDia = null, minutos = 720, play = false, grabando = null, rango = [420, 1260];
    const slider = $('slider');

    function colorCielo(alt) {
      const c = new THREE.Color();
      const noche = new THREE.Color('#152238'), alba = new THREE.Color('#e7a074'), dia = new THREE.Color('#a9cdea'), alto = new THREE.Color('#7fb3e3');
      if (alt < -6) c.copy(noche);
      else if (alt < 0) c.copy(noche).lerp(alba, (alt + 6) / 6);
      else if (alt < 10) c.copy(alba).lerp(dia, alt / 10);
      else c.copy(dia).lerp(alto, clamp((alt - 10) / 50, 0, 1));
      return c;
    }
    function colorSol(alt) {
      const c = new THREE.Color('#ff8a3d');
      if (alt > 1) c.lerp(new THREE.Color('#ffd7a3'), clamp((alt - 1) / 14, 0, 1));
      if (alt > 15) c.lerp(new THREE.Color('#fff6ea'), clamp((alt - 15) / 20, 0, 1));
      return c;
    }
    let posActual = null;
    function aplicarHora(m) {
      minutos = clamp(m, rango[0], rango[1]);
      const p = SolCalc.posicion(S, fecha, minutos); posActual = p;
      const dir = dirSol(p), vis = visible(p), alt = p.altura;
      sol.position.copy(centro).addScaledVector(dir, 120);
      sol.intensity = vis ? 3.4 * clamp((alt + 0.5) / 7, 0, 1) : 0;
      sol.castShadow = vis;
      sol.color.copy(colorSol(alt));
      const cielo = colorCielo(alt);
      renderer.setClearColor(cielo);
      hemi.color.copy(cielo).lerp(new THREE.Color('#ffffff'), 0.4);
      hemi.intensity = 0.12 + 0.3 * clamp((alt + 8) / 28, 0, 1);
      disco.visible = alt > -1;
      disco.position.copy(centro).addScaledVector(dir, Math.max(alcance, 25) + 10);
      disco.material.color.copy(colorSol(alt)).lerp(new THREE.Color('#ffffff'), .3);
      slider.value = Math.round(minutos);
      const h = hhmm(minutos);
      $('hora').textContent = h; $('horaTxt').textContent = h;
      $('sol').textContent = alt > 0
        ? `Sol a ${Math.round(alt)}° de altura · viene del ${SolCalc.cardinal(p.acimut)} (${Math.round(p.acimut)}°)` + (vis ? '' : ' · tapado por el horizonte')
        : 'El sol está bajo el horizonte';
      etqs.forEach(o => {
        const s = vis && areaSoleada(o.g, dir) >= o.g.umbral;
        if (s !== o.sol) { o.sol = s; o.e.classList.toggle('sol', s); }
      });
    }
    function aplicarFecha(f) {
      fecha = f;
      $('fechaIn').value = f;
      infoDia = SolCalc.dia(S, f);
      rango = infoDia.amanecer == null ? [420, 1260] : [Math.floor(infoDia.amanecer - 30), Math.ceil(infoDia.ocaso + 30)];
      slider.min = rango[0]; slider.max = rango[1];
      $('fecha').textContent = fechaLarga(f, true);
      $('diaTxt').textContent = infoDia.amanecer == null ? '' :
        `Amanece a las ${hhmm(infoDia.amanecer)} · mediodía solar a las ${hhmm(infoDia.mediodia)} (sol a ${Math.round(infoDia.alturaMaxima)}°) · anochece a las ${hhmm(infoDia.ocaso)}`;
      $('thDia').textContent = 'Día elegido (' + fechaLarga(f) + ')';
      $('tablaSub').textContent = 'Calculando…';
      setTimeout(() => { pintarTabla(); }, 30);
      aplicarHora(minutos);
    }

    function pintarTabla() {
      const y = partes(fecha)[0];
      const fInv = y + '-12-21', fVer = y + '-06-21';
      const rD = calcularDia(fecha), rI = calcularDia(fInv), rV = calcularDia(fVer);
      const celda = r => r.minutos ? `<b>${duracion(r.minutos)}</b><small>${franjas(r.tramos)}</small>` : '<span class="sys-sub">Sin sol directo</span>';
      $('tbody').innerHTML = estancias.map(g => `<tr><td><b>${esc(g.nombre)}</b>${g.exterior ? '<span class="sys-ext">exterior</span>' : ''}<small>${esc(g.m2)}</small></td>
        <td>${celda(rD.estancias[g.nombre])}</td><td>${celda(rI.estancias[g.nombre])}</td><td>${celda(rV.estancias[g.nombre])}</td></tr>`).join('');
      $('tablaSub').textContent = `Sol directo sobre el suelo de cada estancia (cuenta cuando le da el sol al menos a un trocito razonable del suelo), calculado cada ${PASO_T} minutos entre el amanecer y el anochecer.`;
      etqs.forEach(o => { const r = rD.estancias[o.g.nombre]; o.span.textContent = r.minutos ? '☀ ' + duracion(r.minutos) : 'sin sol directo'; });
      const frase = (r, cuando) => r.minutos ? `${cuando} tiene sol directo ${franjas(r.tramos)} (${duracion(r.minutos)})` : `${cuando} no le da el sol directo`;
      const items = estancias.map(g => {
        const i = rI.estancias[g.nombre], v = rV.estancias[g.nombre];
        return `${g.nombre}: ${frase(i, 'en invierno (21 de diciembre)')}; ${frase(v, 'en verano (21 de junio)')}.`;
      });
      const esSolst = /-(12|06)-21$/.test(fecha);
      if (!esSolst) items.push(`El ${fechaLarga(fecha)}: ` + estancias.filter(g => rD.estancias[g.nombre].minutos).map(g => `${g.nombre.toLowerCase()} ${franjas(rD.estancias[g.nombre].tramos)}`).join('; ') + '.');
      $('resumen').innerHTML = items.map(t => `<li>${esc(t)}</li>`).join('');
      resumenTexto = `Horas de sol · ${S.vivienda}${S.ciudad ? ' (' + S.ciudad + ')' : ''}\n` + items.map(t => '· ' + t).join('\n') + '\n(Simulación orientativa: no tiene en cuenta nubes ni árboles.)';
    }
    let resumenTexto = '';
    $('copiar').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(resumenTexto); $('copiar').textContent = 'Copiado ✓'; }
      catch (e) { const t = document.createElement('textarea'); t.value = resumenTexto; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); $('copiar').textContent = 'Copiado ✓'; }
      setTimeout(() => { $('copiar').textContent = 'Copiar el resumen'; }, 1800);
    });

    // ---------- Cámara y vistas ----------
    const VISTAS = { angulo: 38, arriba: 0.5, baja: 66 }; // ángulo desde la vertical
    let vistaActual = VISTAS[qs.get('vista')] != null ? qs.get('vista') : 'angulo';
    function distanciaEncuadre(aspecto) {
      const v = cam.fov * RAD, h = 2 * Math.atan(Math.tan(v / 2) * aspecto);
      return radio * 0.92 / Math.sin(Math.min(v, h) / 2);
    }
    function posVista(nombre, aspecto) {
      const pol = VISTAS[nombre] * RAD, d = distanciaEncuadre(aspecto);
      return new THREE.Vector3(centro.x, centro.y + Math.cos(pol) * d, centro.z + Math.sin(pol) * d);
    }
    ctr.target.copy(centro);
    function tamano() {
      if (grabando) return;
      const w = escena.clientWidth, h = escena.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    addEventListener('resize', tamano); tamano();
    cam.position.copy(posVista(vistaActual, cam.aspect));
    host.querySelectorAll('[data-vista]').forEach(b => b.classList.toggle('on', b.dataset.vista === vistaActual));
    host.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => {
      vistaActual = b.dataset.vista;
      host.querySelectorAll('[data-vista]').forEach(x => x.classList.toggle('on', x === b));
      const de = cam.position.clone(), a = posVista(vistaActual, cam.aspect), t0 = performance.now();
      (function mov() { const k = Math.min(1, (performance.now() - t0) / 800), e = 1 - Math.pow(1 - k, 3); cam.position.lerpVectors(de, a, e); if (k < 1) requestAnimationFrame(mov); })();
    }));

    // ---------- Controles ----------
    slider.addEventListener('input', () => { parar(); aplicarHora(+slider.value); });
    const botonPlay = $('play');
    function parar() { play = false; botonPlay.textContent = '▶'; }
    let tPlay = 0, mPlay = 0;
    function arrancar() {
      if (minutos >= rango[1] - 1) minutos = rango[0];
      play = true; tPlay = performance.now(); mPlay = minutos; botonPlay.textContent = '❚❚';
    }
    botonPlay.addEventListener('click', () => (play ? parar() : arrancar()));
    $('fechaIn').addEventListener('change', e => { if (e.target.value) aplicarFecha(e.target.value); });
    host.querySelectorAll('[data-atajo]').forEach(b => b.addEventListener('click', () => {
      const y = partes(fecha)[0], a = b.dataset.atajo;
      aplicarFecha(a === 'hoy' ? hoyISO() : y + '-' + a);
    }));

    // ---------- Brújula ----------
    const aguja = $('aguja'), letra = $('letra');
    const vA = new THREE.Vector3(), vB = new THREE.Vector3();
    let anguloNorte = 0;
    function brujula() {
      const n = S.norte * RAD;
      vA.copy(ctr.target).project(cam);
      vB.copy(ctr.target).add(new THREE.Vector3(Math.sin(n) * 3, 0, -Math.cos(n) * 3)).project(cam);
      const dx = vB.x - vA.x, dy = (vB.y - vA.y) / cam.aspect;
      anguloNorte = Math.atan2(dx, dy) * DEG;
      aguja.setAttribute('transform', `rotate(${anguloNorte.toFixed(1)} 32 32)`);
      const r = anguloNorte * RAD;
      letra.setAttribute('transform', `translate(${(Math.sin(r) * 21).toFixed(1)} ${(32 - Math.cos(r) * 21 + 4).toFixed(1)})`);
    }

    // ---------- Vídeo para el comprador ----------
    const comp = document.createElement('canvas'), cctx = comp.getContext('2d');
    let logoImg = null;
    if (MK.logo) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { logoImg = im; }; im.src = MK.logo; }
    function pastilla(c, x, y, txt, sub, s, on) {
      c.font = `600 ${15 * s}px system-ui,sans-serif`;
      const w1 = c.measureText(txt).width; c.font = `${13 * s}px system-ui,sans-serif`;
      const w2 = sub ? c.measureText(sub).width : 0, w = Math.max(w1, w2) + 18 * s, h = (sub ? 40 : 24) * s;
      c.fillStyle = on ? 'rgba(255,213,110,.95)' : 'rgba(255,255,255,.9)';
      c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - h, w, h, 8 * s); else c.rect(x - w / 2, y - h, w, h); c.fill();
      c.fillStyle = '#1d2326'; c.textAlign = 'center';
      c.font = `600 ${15 * s}px system-ui,sans-serif`; c.fillText(txt, x, y - h + 17 * s);
      if (sub) { c.font = `${13 * s}px system-ui,sans-serif`; c.fillText(sub, x, y - h + 33 * s); }
    }
    function pintarVideo() {
      const W = comp.width, H = comp.height, c = cctx, s = Math.min(W, H) / 720, vertical = H > W;
      c.drawImage(renderer.domElement, 0, 0, W, H);
      const top = vertical ? H * 0.1 : H * 0.05, bot = vertical ? H * 0.78 : H * 0.9;
      let g = c.createLinearGradient(0, 0, 0, top + 120 * s); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, top + 120 * s);
      g = c.createLinearGradient(0, bot - 150 * s, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,.7)');
      c.fillStyle = g; c.fillRect(0, bot - 150 * s, W, H - bot + 150 * s);
      // Etiquetas de estancias
      etqs.forEach(o => { vA.copy(o.v).project(cam); if (vA.z < 1) pastilla(c, (vA.x + 1) / 2 * W, (1 - vA.y) / 2 * H, o.g.nombre, o.sol ? '☀ sol ahora' : '', s, o.sol); });
      // Cabecera
      c.textAlign = 'left'; c.fillStyle = '#fff';
      c.font = `700 ${30 * s}px ${getComputedStyle(host).getPropertyValue('--sys-ft') || 'Georgia,serif'}`;
      c.fillText(S.vivienda, 32 * s, top + 34 * s, W - 140 * s);
      c.font = `${18 * s}px system-ui,sans-serif`;
      c.fillText(fechaLarga(fecha, true) + (S.ciudad ? ' · ' + S.ciudad : ''), 32 * s, top + 62 * s, W - 140 * s);
      // Brújula
      const bx = W - 58 * s, by = top + 30 * s, r = anguloNorte * RAD;
      c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(bx, by, 26 * s, 0, 7); c.fill();
      c.save(); c.translate(bx, by); c.rotate(r);
      c.fillStyle = '#c62828'; c.beginPath(); c.moveTo(0, -20 * s); c.lineTo(6 * s, 0); c.lineTo(-6 * s, 0); c.fill();
      c.fillStyle = '#9aa0a4'; c.beginPath(); c.moveTo(0, 20 * s); c.lineTo(6 * s, 0); c.lineTo(-6 * s, 0); c.fill();
      c.restore();
      c.fillStyle = '#fff'; c.font = `700 ${13 * s}px system-ui,sans-serif`; c.textAlign = 'center';
      c.fillText('N', bx + Math.sin(r) * 38 * s, by - Math.cos(r) * 38 * s + 5 * s);
      // Hora grande
      c.textAlign = 'left'; c.fillStyle = '#fff';
      c.font = `700 ${84 * s}px system-ui,sans-serif`; c.fillText(hhmm(minutos), 32 * s, bot);
      c.font = `${19 * s}px system-ui,sans-serif`;
      const p = posActual;
      c.fillText(p && p.altura > 0 ? `☀ Sol del ${SolCalc.cardinal(p.acimut)} a ${Math.round(p.altura)}°` : 'Sol bajo el horizonte', 36 * s, bot + 30 * s);
      // Marca del agente
      const marcaTxt = MK.nombre || '', marcaSub = [MK.agencia, MK.telefono].filter(Boolean).join(' · ');
      const yM = vertical ? bot + 80 * s : H - 26 * s;
      let xM = vertical ? 32 * s : W - 32 * s;
      c.textAlign = vertical ? 'left' : 'right';
      if (logoImg) {
        const lh = 44 * s, lw = logoImg.width * lh / logoImg.height;
        if (vertical) { c.drawImage(logoImg, xM, yM - lh + 8 * s, lw, lh); xM += lw + 12 * s; }
        else { c.drawImage(logoImg, xM - lw, yM - lh - 30 * s, lw, lh); }
      }
      if (marcaTxt) { c.font = `700 ${20 * s}px system-ui,sans-serif`; c.fillText(marcaTxt, xM, yM - (marcaSub ? 18 * s : 0)); }
      if (marcaSub) { c.font = `${16 * s}px system-ui,sans-serif`; c.fillText(marcaSub, xM, yM + 4 * s); }
      // Aviso pequeño
      c.textAlign = vertical ? 'left' : 'left'; c.font = `${12 * s}px system-ui,sans-serif`; c.fillStyle = 'rgba(255,255,255,.75)';
      c.fillText('Simulación orientativa del sol directo', 32 * s, vertical ? H - 40 * s : H - 26 * s);
    }
    function grabar(opc) {
      opc = opc || {};
      if (grabando) return Promise.reject(new Error('Ya se está grabando'));
      if (!window.MediaRecorder || !comp.captureStream) { alert('Este navegador no puede grabar vídeo. Prueba con Chrome, Edge o Firefox en el ordenador.'); return Promise.reject(new Error('Sin MediaRecorder')); }
      const formato = opc.formato || '9:16';
      const [W, H] = formato === '16:9' ? [1280, 720] : [720, 1280];
      const segundos = opc.duracion || S.duracionVideo || 20;
      comp.width = W; comp.height = H;
      const tipos = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const tipo = tipos.find(t => MediaRecorder.isTypeSupported(t)) || '';
      const ext = tipo.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
      const camAntes = cam.position.clone();
      parar();
      grabando = { inicio: null, segundos, m0: rango[0], m1: rango[1] };
      renderer.setPixelRatio(1); renderer.setSize(W, H, false);
      renderer.domElement.style.objectFit = 'contain';
      cam.aspect = W / H; cam.updateProjectionMatrix();
      cam.position.sub(ctr.target).setLength(distanciaEncuadre(W / H)).add(ctr.target);
      aplicarHora(rango[0]);
      host.querySelectorAll('button,input').forEach(b => { b.disabled = true; });
      host.querySelector('.sys-grabando').style.display = 'block';
      const stream = comp.captureStream(30);
      const rec = new MediaRecorder(stream, tipo ? { mimeType: tipo, videoBitsPerSecond: 8e6 } : undefined);
      const trozos = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
      return new Promise(res => {
        rec.onstop = () => {
          const blob = new Blob(trozos, { type: tipo || 'video/webm' });
          grabando = null;
          renderer.domElement.style.objectFit = '';
          host.querySelectorAll('button,input').forEach(b => { b.disabled = false; });
          host.querySelector('.sys-grabando').style.display = 'none';
          tamano(); cam.position.copy(camAntes);
          if (opc.descargar !== false) {
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            const nombre = String(S.vivienda).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            a.download = `sol-${nombre || 'vivienda'}-${fecha}-${formato === '16:9' ? 'horizontal' : 'vertical'}.${ext}`;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 60000);
          }
          res(blob);
        };
        grabando.rec = rec;
        rec.start(500);
      });
    }
    host.querySelectorAll('[data-grabar]').forEach(b => b.addEventListener('click', () => grabar({ formato: b.dataset.grabar }).catch(() => {})));

    // ---------- Bucle ----------
    const v = new THREE.Vector3();
    function bucle(now) {
      requestAnimationFrame(bucle);
      if (grabando) {
        if (grabando.inicio == null) grabando.inicio = now + 400; // el reloj del vídeo arranca en el primer fotograma
        const k = (now - grabando.inicio) / (grabando.segundos * 1000);
        aplicarHora(grabando.m0 + clamp(k, 0, 1) * (grabando.m1 - grabando.m0));
        if (k > 1.08 && grabando.rec.state === 'recording') grabando.rec.stop();
      } else if (play) {
        const m = mPlay + (now - tPlay) / 20000 * (rango[1] - rango[0]);
        aplicarHora(m);
        if (m >= rango[1]) parar();
      }
      ctr.update();
      renderer.render(scene, cam);
      brujula();
      if (grabando) pintarVideo();
      const w = escena.clientWidth, h = escena.clientHeight;
      etqs.forEach(o => { v.copy(o.v).project(cam); o.e.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`; });
    }

    // ---------- Arranque ----------
    aplicarFecha(fecha);
    const hq = aMin(qs.get('hora'));
    if (hq != null) aplicarHora(hq);
    else {
      const ahora = new Date(), mAhora = ahora.getHours() * 60 + ahora.getMinutes();
      aplicarHora(fecha === hoyISO() && mAhora > rango[0] && mAhora < rango[1] ? mAhora : (infoDia.mediodia || 720) - 60);
    }
    if (qs.get('play') === '1') arrancar();
    requestAnimationFrame(bucle);

    // API para probar o automatizar (consola del navegador)
    root.SolYSombra = {
      ponerFecha: aplicarFecha,
      ponerHora: h => aplicarHora(typeof h === 'number' ? h : aMin(h)),
      grabar, horas: f => calcularDia(f || fecha), estancias: () => estancias.map(g => g.nombre), SolCalc
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
