/* Música de la presentación, en dos momentos que siguen al guion:
     · Apertura ("inicio" y "equipo": portada y presentación del equipo) y agradecimientos ("gracias"):
       suena bajito el comienzo suave de la pista, en bucle. Se apaga sola al pasar a "El proyecto".
     · Escena "probar" (QR y frase final): arranca la pista completa, que sube hasta un tramo épico y se apaga sola al final.
   Pasar de una escena a otra hace el cambio (una baja, la otra sube). Al salir de esas escenas todo se apaga suave.
   Se calla mientras el reproductor de video está abierto. Botón "Música" o tecla M para apagarla o encenderla.
   Los navegadores solo dejan sonar audio después de un clic o una tecla: si se llegó sin tocar nada,
   el botón avisa y la música arranca con el próximo toque.

   Para ajustar: VOL_A / VOL_B (volumen 0 a 1) y INICIO_B (segundo de la pista desde el que arranca en el QR:
   un número más bajo adelanta el tramo épico a más tarde, uno más alto lo trae antes). */
(function () {
  'use strict';
  var VOL_A = 0.025, VOL_B = 0.045;
  var INICIO_B = 10;
  var $ = function (s) { return document.querySelector(s); };

  /* Solo en computadora: en teléfonos y tablets no suena (no tiene sentido música en el celular de cada invitado, y en
     iPhone el navegador no deja bajar el volumen por código, así que sonaría a todo volumen y sin fundidos). */
  if (window.matchMedia('(pointer: coarse)').matches) return;
  var prueba = new Audio(); prueba.volume = 0.5;
  if (prueba.volume !== 0.5) return;

  function Voz(src, bucle) {
    var a = new Audio(src);
    a.preload = 'auto'; a.volume = 0; a.loop = false;
    var v = { audio: a, vol: 0, objetivo: 0, bucle: bucle, bloqueado: false, fin: false };
    a.addEventListener('ended', function () {
      if (bucle) { a.currentTime = 0; v.vol = 0; if (v.objetivo > 0) intentar(v); } else { v.fin = true; }
    });
    return v;
  }
  function intentar(v) {
    if (!v.audio.paused) return;
    var p = v.audio.play();
    if (p && p.then) p.then(function () { v.bloqueado = false; pintarBoton(); }, function () { v.bloqueado = true; pintarBoton(); });
  }
  var A = Voz('assets/cierre-a.mp3', true), B = Voz('assets/cierre-b.mp3', false);
  var quiere = true, escena = null;   // escena: 'inicio' | 'equipo' | 'gracias' | 'probar' | null

  /* Los volúmenes se acercan despacio a su objetivo: así los cambios son fundidos suaves */
  setInterval(function () {
    [A, B].forEach(function (v) {
      v.vol += (v.objetivo - v.vol) * 0.06;
      var cola = v.bucle && v.audio.duration ? Math.max(0, Math.min(1, (v.audio.duration - v.audio.currentTime) / 1.5)) : 1;
      v.audio.volume = Math.max(0, Math.min(1, v.vol * cola));
      if (v.objetivo === 0 && v.vol < 0.002 && !v.audio.paused) v.audio.pause();
    });
  }, 60);

  function puedeSonar() { return !!escena && quiere && !document.hidden && !document.body.classList.contains('en-video'); }
  var estabaEnB = false;
  function sincronizar() {
    boton.hidden = !escena;
    var suena = puedeSonar();
    A.objetivo = suena && escena !== 'probar' ? VOL_A : 0;
    B.objetivo = suena && escena === 'probar' && !B.fin ? VOL_B : 0;
    if (A.objetivo > 0) intentar(A);
    if (escena === 'probar' && suena) {
      if (!estabaEnB) {                                   // recién llegamos al QR: la pista empieza desde INICIO_B
        estabaEnB = true; B.fin = false; B.objetivo = VOL_B;
        try { B.audio.currentTime = INICIO_B; } catch (e) { /* aún sin metadatos: arranca desde el principio */ }
      }
      if (!B.fin) intentar(B);
    }
    if (escena !== 'probar') { if (estabaEnB) { B.fin = false; } estabaEnB = false; }
    pintarBoton();
  }

  /* ---------- Botón ---------- */
  var boton = document.createElement('button');
  boton.type = 'button'; boton.className = 'musica-boton'; boton.hidden = true;
  document.body.appendChild(boton);
  function pintarBoton() {
    var bloq = (A.bloqueado && A.objetivo > 0) || (B.bloqueado && B.objetivo > 0);
    boton.setAttribute('aria-pressed', quiere ? 'true' : 'false');
    boton.classList.toggle('musica-aviso', quiere && bloq);
    boton.textContent = !quiere ? 'Música: apagada' : bloq ? 'Tocá para activar la música' : 'Música: sí';
    boton.setAttribute('aria-label', quiere && !bloq ? 'Apagar la música de fondo' : 'Encender la música de fondo');
  }

  /* ---------- Qué escena está a la vista ---------- */
  var ids = ['inicio', 'equipo', 'gracias', 'probar'];
  var nodos = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function mirar() {
    var act = nodos.filter(function (e) { return e.dataset.pos === 'activa'; })[0];
    escena = act ? act.id : null;
    sincronizar();
  }
  nodos.forEach(function (e) { new MutationObserver(mirar).observe(e, { attributes: true, attributeFilter: ['data-pos'] }); });
  new MutationObserver(sincronizar).observe(document.body, { attributes: true, attributeFilter: ['class'] });   // abre/cierra el reproductor
  document.addEventListener('visibilitychange', sincronizar);

  /* ---------- Controles ---------- */
  function alternar() {
    var bloq = (A.bloqueado && A.objetivo > 0) || (B.bloqueado && B.objetivo > 0);
    if (quiere && bloq) { if (A.objetivo > 0) intentar(A); if (B.objetivo > 0) intentar(B); return; }   // aún bloqueada: este toque la arranca
    quiere = !quiere; if (quiere) { A.bloqueado = B.bloqueado = false; } sincronizar(); }
  boton.addEventListener('click', function (e) { e.stopPropagation(); alternar(); });
  ['pointerdown', 'keydown', 'touchend'].forEach(function (tipo) {
    window.addEventListener(tipo, function () {
      if (!puedeSonar()) return;
      if (A.bloqueado && A.objetivo > 0) intentar(A);
      if (B.bloqueado && B.objetivo > 0) intentar(B);
    }, true);   // el primer toque o tecla habilita el sonido
  });
  window.addEventListener('keydown', function (e) {
    if ((e.key === 'm' || e.key === 'M') && escena && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !document.body.classList.contains('en-video') && !e.target.closest('input, select, textarea')) alternar();
  });
  window.__musicaEstado = function () { return { escena: escena, quiere: quiere, A: { obj: A.objetivo, pausado: A.audio.paused }, B: { obj: B.objetivo, pausado: B.audio.paused, t: B.audio.currentTime } }; };
  pintarBoton(); mirar();
})();
