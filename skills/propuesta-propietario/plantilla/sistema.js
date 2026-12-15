/* ═══════════════════════════════════════════════════════════════════════════
   PROPUESTA AL PROPIETARIO · comportamiento
   No se toca. Va DESPUÉS de pinta.js (necesita la página ya pintada):
   - barra de arriba y progreso
   - cursor propio (solo con ratón; en móvil y tableta no sale)
   - apariciones al hacer scroll (.rv → .visible) con redes de seguridad
   - contadores (data-to), tilt + foco en tarjetas, brillos que siguen al ratón
   - botón «Guion» y tecla G (solo lo ve el agente)
   - pop-up de honorarios: se cierra con ✕, clic fuera y Escape
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  function listo(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  listo(function () {
    /* barra + progreso */
    var nav = document.querySelector('.nav'), fill = document.querySelector('.progreso i');
    function alScroll() {
      var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      if (nav) nav.classList.toggle('scrolled', y > 60);
      if (fill) fill.style.height = (max > 0 ? y / max * 100 : 0) + '%';
    }
    window.addEventListener('scroll', alScroll, { passive: true }); alScroll();

    /* cursor (solo con ratón) */
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      var c = document.createElement('div'), r = document.createElement('div');
      c.className = 'cursor'; r.className = 'cursor-ring';
      document.body.appendChild(c); document.body.appendChild(r); document.body.classList.add('con-cursor');
      var mx = -100, my = -100, rx = -100, ry = -100;
      document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
      (function anima() { rx += (mx - rx) * .16; ry += (my - ry) * .16; c.style.left = mx + 'px'; c.style.top = my + 'px'; r.style.left = rx + 'px'; r.style.top = ry + 'px'; requestAnimationFrame(anima); })();
      document.addEventListener('mouseover', function (e) { r.classList.toggle('hot', !!e.target.closest('a,button,.tilt')); });
    }

    /* apariciones al hacer scroll */
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;
    document.querySelectorAll('.rv').forEach(function (el) { if (io) io.observe(el); else el.classList.add('visible'); });
    // Redes de seguridad: pestaña en segundo plano, saltos con el índice, elementos muy altos en móvil
    function revelar() {
      var pend = document.querySelectorAll('.rv:not(.visible)');
      if (!pend.length) return;
      var h = window.innerHeight || document.documentElement.clientHeight;
      pend.forEach(function (el) { var b = el.getBoundingClientRect(); if (b.top < h * .92 && b.bottom > 0) el.classList.add('visible'); else if (b.bottom <= 0) el.classList.add('visible'); });
    }
    window.addEventListener('scroll', revelar, { passive: true });
    window.addEventListener('resize', revelar);
    window.addEventListener('load', revelar);
    document.addEventListener('visibilitychange', revelar);
    setTimeout(revelar, 700);

    /* contadores: data-to (número), data-dec, data-pre, data-suf */
    function fmt(v, dec) {
      var t = v.toFixed(dec).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return t.join(',');
    }
    function cuenta(el) {
      var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
      if (isNaN(to)) return;
      var t0 = performance.now(), dur = 1600;
      (function paso(t) { var p = Math.min(1, (t - t0) / dur), k = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); el.textContent = pre + fmt(to * k, dec) + suf; if (p < 1) requestAnimationFrame(paso); })(t0);
      setTimeout(function () { el.textContent = pre + fmt(to, dec) + suf; }, dur + 300);
    }
    var cio = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cio.unobserve(e.target); cuenta(e.target); } });
    }, { threshold: .4 }) : null;
    document.querySelectorAll('[data-to]').forEach(function (el) { if (cio) cio.observe(el); else cuenta(el); });

    /* tilt + foco (solo con ratón) */
    document.querySelectorAll('.tilt').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var b = card.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width - .5, dy = (e.clientY - b.top) / b.height - .5;
        card.style.transform = 'perspective(900px) rotateY(' + (dx * 6) + 'deg) rotateX(' + (-dy * 5) + 'deg) translateY(-4px)';
        card.style.setProperty('--sx', ((dx + .5) * 100) + '%'); card.style.setProperty('--sy', ((dy + .5) * 100) + '%');
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });

    /* brillos que siguen al ratón */
    var par = document.querySelectorAll('[data-mparallax]');
    if (par.length) document.addEventListener('mousemove', function (e) {
      var cx = e.clientX / innerWidth - .5, cy = e.clientY / innerHeight - .5;
      par.forEach(function (el) { var s = parseFloat(el.dataset.mparallax); el.style.translate = (cx * s) + 'px ' + (cy * s) + 'px'; });
    });

    /* guion: botón y tecla G (se recuerda en esta pestaña) */
    var bg = document.getElementById('tgGuion');
    function ponGuion(on) {
      document.body.classList.toggle('ver-guion', on);
      if (bg) { bg.classList.toggle('on', on); bg.textContent = on ? 'Guion ✓' : 'Guion'; }
      try { sessionStorage.setItem('guion', on ? '1' : '0'); } catch (e) {}
      revelar();
    }
    if (bg) bg.addEventListener('click', function () { ponGuion(!document.body.classList.contains('ver-guion')); });
    document.addEventListener('keydown', function (e) {
      if (!bg || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'g' || e.key === 'G') ponGuion(!document.body.classList.contains('ver-guion'));
    });
    try { if (bg && sessionStorage.getItem('guion') === '1') ponGuion(true); } catch (e) {}

    /* honorarios: pop-up */
    var m = document.getElementById('modalHon'), ab = document.getElementById('abrirHon'), ce = document.getElementById('cerrarHon');
    if (m && ab) {
      var abre = function () { m.classList.add('open'); document.body.style.overflow = 'hidden'; };
      var cierra = function () { if (!m.classList.contains('open')) return; m.classList.remove('open'); document.body.style.overflow = ''; ab.blur(); };
      ab.addEventListener('click', abre);
      if (ce) ce.addEventListener('click', cierra);
      m.addEventListener('click', function (e) { if (e.target === m) cierra(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cierra(); });
    }
  });
})();
