/* Recorrido guiado: escenas, pasos internos, muelle de navegación,
   vidrio que responde al cursor y campo de partículas que cambia de forma. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var todos = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Pasos internos ================= */
  var PROCESO = [
    ['Escuchar al club', 'Antes de programar nos reunimos varias veces con la administración. Nos mostraron cómo trabajaban y qué les faltaba.'],
    ['Definir las secciones', 'De esas reuniones salieron las nueve pantallas del sistema, agrupadas en control, operación diaria y seguridad.'],
    ['Construir en paralelo', 'Backend en .NET y frontend en Angular avanzaron al mismo tiempo, con reuniones diarias y el tablero del proyecto en Jira.'],
    ['Acordar con el otro equipo', 'El Portal Deportivo lo desarrolla otro grupo. Definimos juntos una base de datos única, un solo inicio de sesión y qué consulta cada sistema.'],
    ['Probar todo junto', 'Armamos un banco de pruebas que levanta las dos aplicaciones sobre la base unificada y corre las 415 pruebas de nuestro sistema más las de integración.']
  ];
  var ACUERDOS = [
    ['Acuerdo 1 de 4', 'Las altas las hace el Deportivo', 'Nuestro sistema solo habilita el acceso de personas que ya están cargadas. Nadie entra sin esa habilitación.'],
    ['Acuerdo 2 de 4', 'El mismo inicio de sesión para los dos', 'Se ingresa con DNI y la sesión vale en ambos portales. Cerrarla corta el acceso en los dos.'],
    ['Acuerdo 3 de 4', 'El Administrativo es la única fuente de la deuda', 'Aplica becas, descuentos, pagos parciales y el vencimiento del día 10. El Deportivo le pregunta en vez de calcularlo por su cuenta.'],
    ['Acuerdo 4 de 4', 'Se comparte el estado, nunca los montos', 'La consulta devuelve si el jugador puede ingresar. No viajan importes, meses adeudados ni medios de pago, y hay una prueba que falla si alguien los agrega.'],
    ['Lo que encontramos al unir', 'Dos reglas distintas para la misma deuda', 'La primera versión compartida no contaba pagos parciales ni becas: en las pruebas, <strong>4 de 6 jugadores</strong> tenían mal el conteo de cuotas vencidas y el QR le negaba el ingreso a quien debía poder entrar. Lo resolvimos dejando una sola regla, la del Administrativo.']
  ];
  var DESAFIOS = [
    ['Lo que nos costó', 'Dos equipos, dos bases de datos y dos formas de entender la misma regla.', [
      ['Puntos de partida distintos', 'Cada sistema había nacido con su propia base y su propio inicio de sesión.'],
      ['La misma deuda, dos cálculos', 'Cada lado la contaba distinto, y el QR dejaba afuera a quien podía entrar.'],
      ['Código que no era nuestro', 'Al probar su sistema sobre la base compartida aparecieron diez puntos a corregir.'],
      ['Tiempos de otro', 'Dependíamos de su revisión para que los cambios entraran a su repositorio.']]],
    ['Cómo lo afrontamos', 'Elegimos resolverlo con ellos y no por encima de ellos.', [
      ['Respeto', 'No tocamos su repositorio: armamos un banco de pruebas aparte y les propusimos los cambios para que los revisaran.'],
      ['Negociación', 'Dejamos por escrito cada decisión: quién da las altas, quién calcula la deuda y qué se comparte.'],
      ['Claridad', 'Escribimos una guía paso a paso para cada equipo, para que cualquiera pudiera probar todo.'],
      ['Sin buscar culpables', 'En las pruebas, lo pendiente del otro equipo se marcaba aparte y no contaba como falla.']]]
  ];
  var APRENDIZAJES = [
    ['Aprendizajes técnicos', 'Lo que hoy sabemos hacer y antes no.', [
      ['Una API por capas', 'Separar controladores, reglas de negocio y acceso a datos para poder cambiar una parte sin romper las otras.'],
      ['Una base compartida', 'Diseñar tablas y migraciones que sirvan a dos sistemas a la vez.'],
      ['Pruebas automáticas', 'Escribir pruebas del sistema y de la integración, y confiar en ellas antes de entregar.'],
      ['Un contrato entre sistemas', 'Definir qué expone una API, qué no, y cómo cambiarla sin romper a quien la usa.']]],
    ['Aprendizajes humanos', 'Lo que nos enseñó trabajar con un cliente real y con otro equipo.', [
      ['Escuchar antes de programar', 'Las reuniones con el club definieron el sistema más que cualquier idea nuestra.'],
      ['Acordar antes de escribir código', 'Ponernos de acuerdo con el otro equipo evitó rehacer trabajo.'],
      ['Pedir ayuda a tiempo', 'Avisar una traba en la reunión diaria fue mejor que resolverla solo y tarde.'],
      ['Discutir el problema, no a la persona', 'Los errores se marcaron para corregirlos, sin buscar culpables.']]],
    ['Habilidades que nos llevamos', 'Las que vamos a usar en cualquier trabajo.', [
      ['Comunicación', 'Explicar una decisión técnica a quien no programa, y a otro equipo que sí.'],
      ['Organización', 'Planificar por sprints, repartir tareas y cumplir con lo que cada uno tomó.'],
      ['Negociación', 'Ceder en lo secundario y sostener lo importante.'],
      ['Documentación', 'Dejar decisiones, manuales y guías al día para que otro pueda seguir.'],
      ['Responsabilidad', 'Trabajar sabiendo que un cliente real depende del resultado.']]]
  ];
  function destello(el) { el.classList.remove('cambia'); void el.offsetWidth; el.classList.add('cambia'); }
  function via(cont, datos, nombre, alElegir) {
    datos.forEach(function (d, k) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.k = k;
      b.innerHTML = '<span>' + nombre(d) + '</span>'; b.setAttribute('aria-label', nombre(d));
      cont.appendChild(b);
    });
    cont.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) alElegir(+b.dataset.k); });
    return function (k) {
      todos('button', cont).forEach(function (b) {
        b.setAttribute('aria-selected', +b.dataset.k === k ? 'true' : 'false');
        b.classList.toggle('hecho', +b.dataset.k < k);
      });
    };
  }
  var marcarProceso = via($('#pVia'), PROCESO, function (d) { return d[0]; }, function (k) { fijarPaso('proceso', k); });
  var marcarAcuerdo = via($('#aVia'), ACUERDOS, function (d) { return d[1]; }, function (k) { fijarPaso('integracion', k); });
  todos('#aVia button span').forEach(function (s) { s.remove(); });
  var marcarApr = via($('#apVia'), APRENDIZAJES, function (d) { return d[0]; }, function (k) { fijarPaso('aprendizajes', k); });
  var marcarDes = via($('#dfVia'), DESAFIOS, function (d) { return d[0]; }, function (k) { fijarPaso('desafios', k); });
  function panel(sel, a) {
    var p = $(sel);
    p.innerHTML = '<h3>' + a[0] + '</h3><p>' + a[1] + '</p><dl>' + a[2].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>';
    destello(p);
  }
  var PINTAR = {
    proceso: function (k) {
      $('#pNum').textContent = k + 1; $('#pTit').textContent = PROCESO[k][0]; $('#pTxt').textContent = PROCESO[k][1];
      $('#pAvance').style.width = (k / (PROCESO.length - 1) * 100) + '%';
      marcarProceso(k); destello($('.proceso-foco'));
    },
    aprendizajes: function (k) { panel('#apPanel', APRENDIZAJES[k]); marcarApr(k); },
    desafios: function (k) { panel('#dfPanel', DESAFIOS[k]); marcarDes(k); },
    integracion: function (k) {
      var a = ACUERDOS[k], p = $('#aPanel');
      p.innerHTML = '<small>' + a[0] + '</small><h3>' + a[1] + '</h3><p>' + a[2] + '</p>';
      marcarAcuerdo(k); destello(p);
    }
  };
  var TITULOS = { proceso: PROCESO.map(function (d) { return d[0]; }), integracion: ACUERDOS.map(function (d) { return d[1]; }), aprendizajes: APRENDIZAJES.map(function (d) { return d[0]; }), desafios: DESAFIOS.map(function (d) { return d[0]; }) };

  /* ================= Escenas ================= */
  var escenas = todos('.escena'), actual = -1, sub = {}, forma = 'flujo', alfaMeta = .5;
  escenas.forEach(function (e) {
    sub[e.id] = 0;
    var piezas = todos('.escena-centro > :not([data-hijos]), [data-hijos] > *', e).filter(function (x) { return !x.matches('.portada-texto') ; }).concat(todos('.portada-texto > *', e));
    piezas.forEach(function (x, i) { x.classList.add('entra'); x.style.setProperty('--i', i); });
  });
  PINTAR.proceso(0); PINTAR.integracion(0); PINTAR.aprendizajes(0); PINTAR.desafios(0);

  var tramos = $('#tramos'), BLOQUES = ['Introducción', 'El proyecto', 'Desarrollo', 'Resultados y aprendizajes', 'Cierre'];
  var deBloque = function (n) { return escenas.filter(function (e) { return +e.dataset.bloque === n; }); };
  BLOQUES.forEach(function (nombre, n) {
    var b = document.createElement('button');
    b.type = 'button'; b.dataset.i = escenas.indexOf(deBloque(n)[0]); b.title = nombre; b.setAttribute('aria-label', 'Ir a ' + nombre);
    tramos.appendChild(b);
  });
  tramos.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) ir(+b.dataset.i); });

  function pasosDe(e) { return +(e.dataset.pasos || 1); }
  function muelle() {
    var e = escenas[actual], k = sub[e.id], n = pasosDe(e), ultimo = actual === escenas.length - 1;
    var pre = 'Seguir', txt;
    if (k < n - 1) txt = TITULOS[e.id][k + 1];
    else if (!ultimo) txt = escenas[actual + 1].dataset.nombre;
    else { pre = 'Fin del recorrido'; txt = 'Volver al inicio'; }
    $('#seguirPre').textContent = pre; $('#seguirTxt').textContent = txt;
    $('#atras').disabled = actual === 0 && k === 0;
    var nb = +e.dataset.bloque, grupo = deBloque(nb), av = (grupo.indexOf(e) + (k + 1) / n) / grupo.length;
    todos('button', tramos).forEach(function (b, i) {
      b.classList.toggle('hecho', i < nb);
      b.setAttribute('aria-current', i === nb ? 'true' : 'false');
      b.style.setProperty('--av', i === nb ? (av * 100) + '%' : '100%');
    });
    todos('.barra nav a').forEach(function (a) { a.setAttribute('aria-current', a.dataset.bloque !== undefined && +a.dataset.bloque === nb ? 'true' : 'false'); });
  }
  var cambioEn = 0;
  function ir(i, sinHistorial) {
    i = Math.max(0, Math.min(escenas.length - 1, i));
    if (i === actual) return;
    actual = i; cambioEn = Date.now();
    escenas.forEach(function (e, j) {
      e.dataset.pos = j < i ? 'pasada' : j === i ? 'activa' : 'futura';
      e.setAttribute('aria-hidden', j === i ? 'false' : 'true');
      if ('inert' in e) e.inert = j !== i;
    });
    var e = escenas[i];
    e.querySelector('.escena-rollo').scrollTop = 0;
    if (!sinHistorial && location.hash !== '#' + e.id) { try { history.pushState(null, '', '#' + e.id); } catch (x) { /* file:// en algunos navegadores */ } }
    document.title = e.dataset.nombre + ' | Sistema Administrativo CACC';
    muelle();
  }
  function fijarPaso(id, k) { sub[id] = k; PINTAR[id](k); cambioEn = Date.now() - 350; muelle(); }
  function seguir() {
    var e = escenas[actual];
    if (sub[e.id] < pasosDe(e) - 1) return fijarPaso(e.id, sub[e.id] + 1);
    ir(actual === escenas.length - 1 ? 0 : actual + 1);
  }
  function volver() {
    var e = escenas[actual];
    if (sub[e.id] > 0) return fijarPaso(e.id, sub[e.id] - 1);
    ir(actual - 1);
  }
  $('#seguir').addEventListener('click', seguir);
  $('#atras').addEventListener('click', volver);

  function irAHash(sinHistorial) {
    var i = escenas.map(function (e) { return '#' + e.id; }).indexOf(location.hash);
    ir(i < 0 ? 0 : i, sinHistorial);
  }
  window.addEventListener('hashchange', function () { irAHash(true); });
  window.addEventListener('popstate', function () { irAHash(true); });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]'), b = ev.target.closest('[data-ir]');
    if (a) { var i = escenas.map(function (e) { return '#' + e.id; }).indexOf(a.getAttribute('href')); if (i >= 0) { ev.preventDefault(); ir(i); } }
    if (b) seguir();
  });

  /* Teclado, rueda y gesto: avanzan solo cuando la escena ya no tiene más para mostrar */
  document.addEventListener('keydown', function (ev) {
    if (ev.target.closest('input, select, textarea') || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); seguir(); }
    if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); volver(); }
  });
  var ultimaRueda = 0, gestoLibre = true, enBorde = true;
  window.addEventListener('wheel', function (ev) {
    var ahora = Date.now(), pausa = ahora - ultimaRueda; ultimaRueda = ahora;
    if (ev.ctrlKey || Math.abs(ev.deltaY) < 4) return;
    var r = escenas[actual].querySelector('.escena-rollo');
    var abajo = r.scrollTop + r.clientHeight >= r.scrollHeight - 2, arriba = r.scrollTop <= 0;
    if (pausa > 180) { // empieza un gesto nuevo
      gestoLibre = true;
      enBorde = ev.deltaY > 0 ? abajo : arriba; // si la escena tiene scroll propio, primero se recorre
    }
    if (!gestoLibre || !enBorde || ahora - cambioEn < 850) return;
    gestoLibre = false; // el resto del gesto (inercia) no vuelve a avanzar
    var e = escenas[actual];
    if (ev.deltaY > 0 && actual === escenas.length - 1 && sub[e.id] >= pasosDe(e) - 1) return; // el scroll no vuelve al inicio
    if (ev.deltaY > 0) seguir(); else volver();
    cambioEn = Date.now();
  }, { passive: true });
  var tx = 0, ty = 0;
  window.addEventListener('touchstart', function (ev) { tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', function (ev) {
    if (ev.target.closest('.lente-marco, .app, .tel, select')) return;
    var dx = ev.changedTouches[0].clientX - tx, dy = ev.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) { if (dx < 0) seguir(); else volver(); }
  }, { passive: true });

  /* ================= Vidrio que responde al cursor ================= */
  if (!quieto && window.matchMedia('(hover: hover)').matches) {
    var ultimo = null;
    document.addEventListener('pointermove', function (ev) {
      var el = ev.target.closest ? ev.target.closest('.inclina') : null;
      if (ultimo && ultimo !== el) { ultimo.style.setProperty('--rx', '0deg'); ultimo.style.setProperty('--ry', '0deg'); }
      ultimo = el; if (!el) return;
      var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - y) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
  }

  /* ================= Campo de partículas ================= */
  var cv = $('#campo'), ctx = cv.getContext && cv.getContext('2d');
  var W = 0, H = 0, P = [], alfa = 0, raton = { x: -999, y: -999 }, TAU = Math.PI * 2;
  var ESC = window.ESCUDO;
  function medir() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  var orden = 0, rej = { c: 1, f: 1 };
  function rejilla() { rej.c = Math.ceil(Math.sqrt(P.length * W / H)); rej.f = Math.ceil(P.length / rej.c); }
  function crear() {
    var n = W < 700 ? 520 : 1400; P = [];
    for (var i = 0; i < n; i++) {
      var a = Math.random(), b = Math.random(), c = Math.random();
      P.push({ a: a, b: b, c: c, x: a * W, y: b * H, s: 2 + c * 3.2, col: i % 13 === 0 ? '#c9a24b' : i % 3 === 0 ? '#0a5a2b' : '#16a03a' });
    }
  }
  function cuadro(ms) {
    var t = ms / 1000, fin = actual === escenas.length - 1;
    // Cada escena ordena un poco más las celdas; en la última forman el escudo.
    var meta = fin ? 1 : actual / (escenas.length - 1) * .85;
    orden += (meta - orden) * .03;
    alfa += ((fin ? .9 : .13 + orden * .06) - alfa) * (fin ? .012 : .04);
    var h = Math.min(H * .32, 300, W * .6), q, m0, m1, cx, cy, gx, gy, k;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (fin) {
        q = ESC.p[i % ESC.p.length];
        m0 = W * .5 + (q[0] - .5) * h * ESC.a + Math.sin(t * .9 + p.c * 7) * 1.4;
        m1 = 96 + h * .5 + (q[1] - .5) * h + Math.cos(t * .8 + p.a * 7) * 1.4;
      } else {
        k = Math.min(1, orden * 1.15);
        cx = p.a * W + Math.sin(t * .18 + p.c * 9) * 22; cy = p.b * H + Math.cos(t * .15 + p.a * 9) * 22;
        gx = ((i % rej.c) + .5) / rej.c * W; gy = (((i / rej.c) | 0) + .5) / rej.f * H;
        m0 = cx + (gx - cx) * k; m1 = cy + (gy - cy) * k;
      }
      var v = fin ? .006 + p.c * .012 : .02 + p.c * .02; // el escudo se arma despacio: unos 6 segundos
      p.x += (m0 - p.x) * v; p.y += (m1 - p.y) * v;
      ctx.globalAlpha = alfa * (fin ? .55 + .45 * p.c : .45 + .55 * p.c);
      ctx.fillStyle = p.col;
      if (fin) ctx.fillRect(p.x, p.y, 3.6, 3.6); else ctx.fillRect(p.x, p.y, 2.2 + p.c * 2.6, 1.6 + p.c * 1.4);
    }
    if (!document.hidden) requestAnimationFrame(cuadro);
  }
  if (ctx && ESC && !quieto) {
    document.documentElement.classList.add('con-campo');
    medir(); crear(); rejilla();
    window.addEventListener('resize', function () { medir(); rejilla(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) requestAnimationFrame(cuadro); });
    requestAnimationFrame(cuadro);
  }

  /* QR de la invitación: apunta a esta misma página, a la demo.
     Para llevarlo a otro lado (por ejemplo el sistema publicado), poné la dirección en <body data-qr="https://..."> */
  (function () {
    var url = document.body.dataset.qr || (/^https?:/.test(location.protocol) ? location.origin + location.pathname + '#demo' : '');
    var caja = $('#invitaQr');
    if (!url || !window.cacQR) { caja.classList.add('sin-qr'); caja.textContent = 'QR'; $('#invitaTxt').textContent = 'El código aparece cuando la página esté publicada en internet. Mientras tanto, la demo se abre desde este botón.'; return; }
    var m = window.cacQR(url), n = m.length, d = '';
    for (var f = 0; f < n; f++) for (var c = 0; c < n; c++) if (m[f][c]) d += 'M' + (c + 2) + ' ' + (f + 2) + 'h1v1h-1z';
    caja.innerHTML = '<svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#0c2a19"/></svg>';
  })();

  irAHash(true);
})();
