/* Videos del sistema real.
   - Reproductor a pantalla grande con pestañas (El sistema / El DT Administrativo).
     Se abre con cualquier [data-video="sistema|dt"] o con la tecla V.
   - Vistas en vivo dentro de las escenas: cada <video data-src> se reproduce solo, en silencio y en bucle,
     únicamente mientras su escena está en pantalla.
   Para cambiar un video, reemplacen el archivo en assets/ (o editen FUENTES). */
(function () {
  'use strict';
  var FUENTES = {
    sistema: { src: 'assets/sistema.mp4', rn: 16 / 9, nombre: 'El sistema', etiqueta: 'Video del sistema' },
    dt:      { src: 'assets/dt-administrativo.mp4', rn: 16 / 9, nombre: 'El DT Administrativo', etiqueta: 'Video del DT Administrativo' }
  };
  var ORDEN = ['sistema', 'dt'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var todos = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Reproductor a pantalla grande ================= */
  var capa = document.createElement('div');
  capa.className = 'video-capa'; capa.hidden = true;
  capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Videos del sistema');
  capa.innerHTML =
    '<div class="video-marco">' +
    '<div class="video-barra">' +
    '<div class="video-tabs" role="tablist" aria-label="Elegir video">' +
    ORDEN.map(function (k) { return '<button type="button" role="tab" data-k="' + k + '">' + FUENTES[k].nombre + '</button>'; }).join('') +
    '</div>' +
    '<span class="video-ayuda">Espacio: pausa · M: silenciar · F: pantalla completa · 1 / 2: cambiar de video · Esc: cerrar</span>' +
    '<button type="button" class="video-cerrar" id="vCerrar" aria-label="Cerrar el video">Cerrar</button>' +
    '</div>' +
    '<div class="video-caja" id="vCaja"><video id="vPlayer" controls playsinline preload="auto"></video>' +
    '<div class="video-falta" id="vFalta" hidden><strong>Falta el video.</strong><span id="vFaltaTxt"></span></div></div>' +
    '</div>';
  document.body.appendChild(capa);
  var v = $('#vPlayer'), caja = $('#vCaja'), falta = $('#vFalta'), actual = ORDEN[0], abierto = false;
  v.addEventListener('error', function () { $('#vFaltaTxt').innerHTML = 'Guardá la grabación como <code>' + FUENTES[actual].src + '</code> y recargá la página.'; falta.hidden = false; });

  function elegir(k) {
    if (!FUENTES[k]) k = ORDEN[0];
    actual = k; falta.hidden = true;
    caja.style.setProperty('--rn', FUENTES[k].rn.toFixed(4));
    capa.setAttribute('aria-label', FUENTES[k].etiqueta);
    todos('.video-tabs button', capa).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.k === k ? 'true' : 'false'); });
    v.src = FUENTES[k].src; v.currentTime = 0;
    var p = v.play(); if (p && p.catch) p.catch(function () { /* el navegador pidió un toque: queda en pausa */ });
  }
  function abrir(k) {
    if (abierto) { if (k && k !== actual) elegir(k); return; }
    abierto = true; capa.hidden = false; document.body.classList.add('en-video');
    sincronizar(); elegir(k);
    $('#vCerrar').focus({ preventScroll: true });
  }
  function cerrar() {
    if (!abierto) return;
    abierto = false; v.pause(); capa.hidden = true; document.body.classList.remove('en-video');
    if (document.fullscreenElement) document.exitFullscreen();
    sincronizar();
  }
  $('#vCerrar').addEventListener('click', cerrar);
  capa.addEventListener('click', function (e) { if (e.target === capa || e.target.classList.contains('video-marco')) cerrar(); });
  $('.video-tabs', capa).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) elegir(b.dataset.k); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-video]');
    if (el) { e.preventDefault(); abrir(el.dataset.video); }
  });

  /* ================= Vistas en vivo dentro de las escenas ================= */
  var escenas = todos('.escena').filter(function (s) { return s.querySelector('video[data-src]'); });
  function sincronizar() {
    escenas.forEach(function (s) {
      var vid = $('video[data-src]', s);
      var ini = +vid.dataset.inicio || 0;
      if (!vid.getAttribute('src')) vid.src = vid.dataset.src + '#t=' + (ini || 0.1); // precarga un cuadro de la primera pantalla
      if (!abierto && !quieto && s.dataset.pos === 'activa') {
        if (vid.currentTime < ini) vid.currentTime = ini; // la vista de fondo se salta la tarjeta de entrada
        var p = vid.play(); if (p && p.catch) p.catch(function () {});
      } else vid.pause();
    });
  }
  // Bucle de la vista de fondo: va de 'data-inicio' a 'data-corte' segundos antes del final, sin las tarjetas de entrada y cierre
  escenas.forEach(function (s) {
    var vid = $('video[data-src]', s), ini = +vid.dataset.inicio || 0, cor = +vid.dataset.corte || 0;
    if (cor) vid.addEventListener('timeupdate', function () { if (vid.duration && vid.currentTime > vid.duration - cor) vid.currentTime = ini; });
  });
  escenas.forEach(function (s) { new MutationObserver(sincronizar).observe(s, { attributes: true, attributeFilter: ['data-pos'] }); });
  sincronizar();

  /* ================= Teclado y gestos (en fase de captura, antes que viaje.js) ================= */
  window.addEventListener('keydown', function (e) {
    if (!abierto) {
      if ((e.key === 'v' || e.key === 'V') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input, select, textarea')) abrir('sistema');
      return;
    }
    var k = e.key, usada = true;
    if (k === 'Escape') cerrar();
    else if (k === ' ' || k === 'k') { v.paused ? v.play() : v.pause(); }
    else if (k === 'ArrowRight') v.currentTime = Math.min(v.duration || 1e9, v.currentTime + 5);
    else if (k === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 5);
    else if (k === '1' || k === '2') elegir(ORDEN[+k - 1]);
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : (capa.requestFullscreen && capa.requestFullscreen()); }
    else if (k === 'm' || k === 'M') v.muted = !v.muted;
    else usada = k === 'PageDown' || k === 'PageUp';
    if (usada) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  window.addEventListener('wheel', function (e) { if (abierto) e.stopImmediatePropagation(); }, true);
  window.addEventListener('touchend', function (e) { if (abierto) e.stopImmediatePropagation(); }, true);
})();
