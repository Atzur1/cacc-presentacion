/* Página de presentación del Sistema Administrativo CACC.
   Todo corre en el navegador: no hay servidor ni datos reales. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pesos = function (n) { return '$ ' + Math.round(n).toLocaleString('es-AR'); };
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Portada: planilla y sistema ================= */
  var excel = [
    ['Alumno', 'Mar', 'Abr', 'May', 'Obs.'],
    ['Tomás R.', '✓', '✓', 'pagó la mitad', ''],
    ['Valentina G.', '✓', '?', '?', '¿quién lo cargó?'],
    ['Lautaro M.', 'beca 50%', 'beca 50%', 'debe', 'ver hoja Sub-12'],
    ['Mía S.', '✓', '✓', '✓', ''],
    ['Benjamín A.', 'debe', 'debe', 'debe', 'modificado 12/5?'],
    ['Catalina P.', 'desc. hermano', '✓', '', 'a confirmar'],
    ['Lautaro M.', '✓', '', '', '¿duplicado?']
  ];
  var orden = [
    ['Jugador', 'Situación', 'Último registro'],
    ['Tomás R.', ['parcial', '1 cuota, pago parcial'], 'L. Fernández, 12/5 10:42'],
    ['Valentina G.', ['no', '2 cuotas pendientes'], 'M. Ríos, 3/4 17:05'],
    ['Lautaro M.', ['parcial', '1 cuota, beca 50%'], 'S. Díaz, 2/5 09:18'],
    ['Mía S.', ['ok', 'Al día'], 'L. Fernández, 8/5 11:30'],
    ['Benjamín A.', ['no', '3 cuotas pendientes'], 'Sin pagos desde febrero'],
    ['Catalina P.', ['ok', 'Al día, desc. hermano'], 'M. Ríos, 6/5 16:22'],
    ['Lautaro M.', ['ok', 'Un solo registro'], 'Duplicado unificado']
  ];
  $('#capaExcel').innerHTML = '<div class="tabla">' + excel.map(function (f, i) {
    return f.map(function (c) {
      var k = i === 0 ? 'cab' : c === 'debe' ? 'debe' : c === '?' ? 'duda' : c === '✓' ? 'ok' : '';
      return '<span class="' + k + '">' + esc(c) + '</span>';
    }).join('');
  }).join('') + '</div><div class="hojas"><span>Sub-10</span><span>Sub-12</span><span class="act">Sub-14</span><span>Femenino</span><span>Primera</span></div>';
  $('#capaSistema').innerHTML = '<div class="tabla">' + orden.map(function (f, i) {
    return f.map(function (c) {
      if (i === 0) return '<span class="cab">' + esc(c) + '</span>';
      if (Array.isArray(c)) return '<span><span class="estado e-' + c[0] + '">' + esc(c[1]) + '</span></span>';
      return '<span>' + esc(c) + '</span>';
    }).join('');
  }).join('') + '</div>';

  var lente = $('#lenteMarco'), libre = true, t0 = performance.now();
  function mover(ev) {
    var r = lente.getBoundingClientRect();
    var x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    var y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
    lente.style.setProperty('--x', (x * 100).toFixed(1) + '%');
    lente.style.setProperty('--y', (y * 100).toFixed(1) + '%');
  }
  lente.addEventListener('pointermove', function (ev) { libre = false; mover(ev); });
  lente.addEventListener('pointerdown', function (ev) { libre = false; mover(ev); });
  lente.addEventListener('pointerleave', function () { libre = true; t0 = performance.now(); });
  function pasear(t) {
    if (libre) {
      var s = (t - t0) / 1000;
      lente.style.setProperty('--x', (50 + 30 * Math.sin(s * 0.55)).toFixed(1) + '%');
      lente.style.setProperty('--y', (46 + 26 * Math.sin(s * 0.8 + 1)).toFixed(1) + '%');
    }
    requestAnimationFrame(pasear);
  }
  if (!sinMovimiento) requestAnimationFrame(pasear);

  /* ================= El sistema: nueve pantallas ================= */
  var pantallas = [
    { g: 'Control', n: 'Resumen General', t: 'Un pantallazo rápido de las estadísticas del club: recaudación del mes, porcentaje de cuotas pagas y cuántos jugadores están habilitados.' },
    { g: 'Control', n: 'Reportes', t: 'Listados de pagos, deudores, aranceles y sus historiales, para descargar en PDF o CSV y entregar a quien lo pida.' },
    { g: 'Operación diaria', n: 'Cuotas y Pagos', a: 1, t: 'Para registrar el pago de una cuota o una inscripción. Se busca a la persona por nombre, apellido, DNI o categoría, se carga el monto y el modo de pago, y recién entonces se habilita el botón para registrarlo.' },
    { g: 'Operación diaria', n: 'Deudas y Morosidad', a: 1, t: 'Todos los jugadores que deben cuotas, de quien más adeuda a quien menos. Al tocar uno se ve de qué mes es cada cuota, cuánto debe y si tiene beca o descuento.' },
    { g: 'Operación diaria', n: 'Becados y Descuentos', a: 1, t: 'Asigna una beca o un descuento, en porcentaje o en valor fijo. El sistema lo refleja solo en la cuota mensual. Anular es para emergencias, como haberlo asignado a la persona equivocada: esas cuotas vuelven a quedar a pagar.' },
    { g: 'Operación diaria', n: 'Actualización de Aranceles', t: 'El Superadmin carga los aumentos por plantel o por categoría. Para calcular la cuota de cada jugador el sistema sigue este orden:', p: ['Si hay un arancel para su categoría, se aplica ese.', 'Si no, el que corresponde a su género.', 'Si nadie cargó nada, repite el valor del mes anterior.'] },
    { g: 'Seguridad y transparencia', n: 'Actividad y Movimientos', t: 'El registro de los pagos: quién los cargó, a qué hora y con qué medio. Al tocar un pago se ven los datos del jugador y su historial completo.' },
    { g: 'Seguridad y transparencia', n: 'Auditoría', t: 'Guarda solo las acciones sensibles: quién registró un pago, quién agregó o quitó una beca o un descuento, y si alguien eliminó algo.' },
    { g: 'Seguridad y transparencia', n: 'Usuarios y Permisos', t: 'Donde el Superadmin acepta a quienes quieren entrar. Las altas vienen del Portal Deportivo, pero nadie ingresa hasta que lo habilitan acá.' }
  ];
  var lista = $('#mapaLista'), panel = $('#mapaPanel'), grupos = {};
  pantallas.forEach(function (p, i) {
    if (!grupos[p.g]) {
      var d = document.createElement('div'); d.className = 'mapa-grupo';
      d.innerHTML = '<h3>' + p.g + '</h3>'; lista.appendChild(d); grupos[p.g] = d;
    }
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.i = i;
    b.innerHTML = '<span>' + p.n + '</span>' + (p.a ? '<span class="sello">Administrador</span>' : '');
    grupos[p.g].appendChild(b);
  });
  function verPantalla(i) {
    var p = pantallas[i];
    lista.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.i == i ? 'true' : 'false'); });
    panel.innerHTML = '<h3>' + p.n + '</h3><p>' + p.t + '</p>' +
      (p.p ? '<ol>' + p.p.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' : '') +
      '<p class="quien">' + (p.a ? 'La usan el Superadmin y el Administrador.' : 'La usa solo el Superadmin.') + '</p>';
    panel.classList.remove('cambia'); void panel.offsetWidth; panel.classList.add('cambia');
  }
  lista.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) verPantalla(+b.dataset.i); });
  verPantalla(2);

  /* ================= Demo ================= */
  var MESES = ['Agosto', 'Septiembre', 'Octubre', 'Noviembre'];
  var ARANCEL = 9500;
  var S;               // estado de la demo
  var vista = 'pagos'; // pestaña abierta
  var abierto = null;  // deudor desplegado
  var aviso = '';      // mensaje tras una acción

  function inicial() {
    var j = function (id, nombre, dni, cat, pend) {
      return { id: id, nombre: nombre, dni: dni, cat: cat, beca: 0,
        cuotas: pend.map(function (m) { return { mes: MESES[m], monto: ARANCEL, saldo: ARANCEL }; }) };
    };
    return {
      rol: 'super', n: 0,
      jug: [
        j(1, 'Benjamín A.', '45000082', 'Sub-14', [0, 1, 2, 3]),
        j(2, 'Valentina G.', '46000903', 'Femenino', [2, 3]),
        j(3, 'Tomás R.', '45000218', 'Sub-14', [3]),
        j(4, 'Lautaro M.', '44000571', 'Sub-12', [3]),
        j(5, 'Mía S.', '47000336', 'Femenino', []),
        j(6, 'Catalina P.', '46000749', 'Sub-12', [])
      ],
      mov: [
        { h: '09:40', q: 'S. Díaz', tx: 'Habilitó a un usuario dado de alta en el Portal Deportivo' },
        { h: '09:12', q: 'L. Fernández', tx: 'Registró un pago de ' + pesos(ARANCEL) + ' de Mía S. (Noviembre, transferencia)' }
      ]
    };
  }
  var quien = function () { return S.rol === 'super' ? 'S. Díaz, Superadmin' : 'L. Fernández, Administrador'; };
  var pend = function (j) { return j.cuotas.filter(function (c) { return c.saldo > 0; }); };
  var deuda = function (j) { return pend(j).reduce(function (a, c) { return a + c.saldo; }, 0); };
  function estado(j) {
    var n = pend(j).length;
    if (n === 0) return { k: 'ok', api: 'habilitado', txt: 'Habilitado', det: 'Sin cuotas pendientes. Puede entrenar y jugar.', acc: true };
    if (n === 1) return { k: 'parcial', api: 'solo_entrenamientos', txt: 'Solo entrenamientos', det: 'Tiene una cuota pendiente. No puede jugar partidos oficiales.', acc: true };
    return { k: 'no', api: 'inhabilitado', txt: 'Sin acceso', det: 'Tiene dos o más cuotas pendientes. Debe pasar por administración.', acc: false };
  }
  function anotar(tx) {
    var d = new Date(), h = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    S.mov.unshift({ h: h, q: quien().split(',')[0], tx: tx, nuevo: true });
  }
  var porId = function (id) { return S.jug.filter(function (j) { return j.id == id; })[0]; };

  var PEST = [
    { k: 'resumen', n: 'Resumen', solo: 1 },
    { k: 'pagos', n: 'Cuotas y pagos' },
    { k: 'deudas', n: 'Deudas' },
    { k: 'becas', n: 'Becas' },
    { k: 'audit', n: 'Auditoría', solo: 1 }
  ];
  function pintarPestanas() {
    var visibles = PEST.filter(function (p) { return S.rol === 'super' || !p.solo; });
    if (!visibles.some(function (p) { return p.k === vista; })) vista = 'pagos';
    $('#pestanas').innerHTML = visibles.map(function (p) {
      return '<button type="button" role="tab" data-k="' + p.k + '" aria-selected="' + (p.k === vista) + '">' + p.n + '</button>';
    }).join('');
  }
  var opciones = function (arr, sel) {
    return arr.map(function (j) { return '<option value="' + j.id + '"' + (j.id == sel ? ' selected' : '') + '>' + esc(j.nombre) + ', ' + j.cat + ', DNI ' + j.dni + '</option>'; }).join('');
  };

  var V = {
    resumen: function () {
      var c = { ok: 0, parcial: 0, no: 0 }, total = 0;
      S.jug.forEach(function (j) { c[estado(j).k]++; total += deuda(j); });
      var n = S.jug.length, pct = function (x) { return (x / n * 100) + '%'; };
      return '<h3>Resumen general</h3><p class="ayuda">Se actualiza con cada pago o beca que cargues.</p>' +
        '<div class="cifras"><div class="cifra"><b>' + n + '</b><span>jugadores activos</span></div>' +
        '<div class="cifra"><b>' + pesos(total) + '</b><span>deuda acumulada</span></div>' +
        '<div class="cifra"><b>' + Math.round(c.ok / n * 100) + '%</b><span>al día</span></div></div>' +
        '<div class="barras" role="img" aria-label="Habilitados ' + c.ok + ', solo entrenamientos ' + c.parcial + ', sin acceso ' + c.no + '">' +
        '<i class="b-ok" style="width:' + pct(c.ok) + '"></i><i class="b-parcial" style="width:' + pct(c.parcial) + '"></i><i class="b-no" style="width:' + pct(c.no) + '"></i></div>' +
        '<div class="leyenda"><span class="estado e-ok">' + c.ok + ' habilitados</span><span class="estado e-parcial">' + c.parcial + ' solo entrenamientos</span><span class="estado e-no">' + c.no + ' sin acceso</span></div>';
    },
    pagos: function () {
      var con = S.jug.filter(function (j) { return pend(j).length; });
      if (!con.length) return '<h3>Cuotas y pagos</h3><div class="vacio">No quedan cuotas pendientes. Usá «Volver a empezar la demo» para cargar los datos de nuevo.</div>';
      var j = porId(S.selPago) || con[0]; if (!pend(j).length) j = con[0]; S.selPago = j.id;
      var cu = pend(j);
      return '<h3>Cuotas y pagos</h3><p class="ayuda">Elegí al jugador, la cuota, el monto y el medio. El botón se habilita cuando está todo completo.</p>' +
        '<form class="form" id="fPago" novalidate>' +
        '<label class="ancho">Jugador<select name="jug">' + opciones(con, j.id) + '</select></label>' +
        '<label>Cuota<select name="cuota">' + cu.map(function (c, i) { return '<option value="' + i + '">' + c.mes + ', saldo ' + pesos(c.saldo) + '</option>'; }).join('') + '</select></label>' +
        '<label>Monto<input name="monto" type="number" min="1" step="100" inputmode="numeric" placeholder="' + cu[0].saldo + '"></label>' +
        '<label class="ancho">Medio de pago<select name="medio"><option value="">Elegir</option><option>Transferencia</option><option>Efectivo</option></select></label>' +
        '<div class="pie"><button class="boton" type="submit" disabled>Registrar pago</button><span id="msgPago" class="aviso-ok">' + aviso + '</span></div></form>';
    },
    deudas: function () {
      var con = S.jug.filter(function (j) { return pend(j).length; }).sort(function (a, b) { return pend(b).length - pend(a).length || deuda(b) - deuda(a); });
      if (!con.length) return '<h3>Deudas y morosidad</h3><div class="vacio">Nadie debe cuotas en este momento.</div>';
      return '<h3>Deudas y morosidad</h3><p class="ayuda">De quien más cuotas debe a quien menos. Tocá un jugador para ver el detalle.</p><div class="lista">' +
        con.map(function (j) {
          var e = estado(j), ab = abierto === j.id;
          return '<button type="button" class="fila" data-ver="' + j.id + '" aria-expanded="' + ab + '"><span>' + esc(j.nombre) + '<span class="sub">' + j.cat + (j.beca ? ', beca ' + j.beca + '%' : '') + '</span></span>' +
            '<span class="oculta-chico">' + pend(j).length + (pend(j).length === 1 ? ' cuota' : ' cuotas') + ', ' + pesos(deuda(j)) + '</span><span class="estado e-' + e.k + '">' + e.txt + '</span></button>' +
            (ab ? '<div class="detalle">' + pend(j).map(function (c) { return '<div><span>' + c.mes + '</span><span>' + pesos(c.saldo) + (c.saldo < c.monto ? ' (de ' + pesos(c.monto) + ')' : '') + '</span></div>'; }).join('') + '</div>' : '');
        }).join('') + '</div>';
    },
    becas: function () {
      var con = S.jug.filter(function (j) { return j.beca; });
      return '<h3>Becados y descuentos</h3><p class="ayuda">La beca se aplica sola sobre las cuotas pendientes del jugador.</p>' +
        '<form class="form" id="fBeca"><label>Jugador<select name="jug">' + opciones(S.jug.filter(function (j) { return !j.beca; }), 0) + '</select></label>' +
        '<label>Beca<select name="pct"><option value="25">25%</option><option value="50" selected>50%</option><option value="100">100%</option></select></label>' +
        '<div class="pie"><button class="boton" type="submit">Asignar beca</button><span class="aviso-ok">' + aviso + '</span></div></form>' +
        (con.length ? '<ul class="lista">' + con.map(function (j) {
          return '<li><span>' + esc(j.nombre) + '<span class="sub">' + j.cat + '</span></span><span>Beca ' + j.beca + '%</span><button type="button" class="mini" data-anular="' + j.id + '">Anular</button></li>';
        }).join('') + '</ul>' : '<div class="vacio">Todavía no hay becas asignadas. Probá darle una a quien no tiene acceso y mirá el QR.</div>');
    },
    audit: function () {
      return '<h3>Auditoría</h3><p class="ayuda">Cada acción sensible queda con su autor y su hora. Lo que hagas en la demo aparece acá.</p><ul class="lista registro">' +
        S.mov.map(function (m) { var c = m.nuevo ? ' class="nuevo"' : ''; m.nuevo = false; return '<li' + c + '><time>' + m.h + '</time><span>' + esc(m.tx) + '<span class="sub">' + esc(m.q) + '</span></span></li>'; }).join('') + '</ul>';
    }
  };

  function pintar() {
    pintarPestanas();
    $('#vista').innerHTML = V[vista]();
    aviso = '';
    pintarQrLista();
    if (S.qrVisto) mostrarQr(false);
  }

  /* --- acciones del portal administrativo --- */
  $('#pestanas').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) { vista = b.dataset.k; abierto = null; pintar(); } });
  function marcarRol() {
    document.querySelectorAll('#rol button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.rol === S.rol ? 'true' : 'false'); });
    $('#rol').dataset.rol = S.rol;
  }
  $('#rol').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.dataset.rol === S.rol) return;
    S.rol = b.dataset.rol; marcarRol(); pintar();
  });
  $('#vista').addEventListener('click', function (ev) {
    var v = ev.target.closest('[data-ver]'), a = ev.target.closest('[data-anular]');
    if (v) { abierto = abierto == v.dataset.ver ? null : +v.dataset.ver; pintar(); }
    if (a) {
      var j = porId(a.dataset.anular);
      j.cuotas.forEach(function (c) { if (c.desc) { c.saldo += c.desc; c.desc = 0; } });
      anotar('Anuló la beca del ' + j.beca + '% de ' + j.nombre + ' (sus cuotas vuelven a quedar a pagar)');
      j.beca = 0; aviso = 'Beca anulada.'; pintar();
    }
  });
  function validarPago(f) {
    var j = porId(f.jug.value), c = pend(j)[+f.cuota.value], m = +f.monto.value, msg = $('#msgPago');
    var ok = c && m > 0 && m <= c.saldo && f.medio.value;
    f.querySelector('button').disabled = !ok;
    if (c && m > c.saldo) { msg.className = 'aviso-mal'; msg.textContent = 'El monto supera el saldo de la cuota (' + pesos(c.saldo) + ').'; }
    else if (msg.className === 'aviso-mal') { msg.className = 'aviso-ok'; msg.textContent = ''; }
  }
  $('#vista').addEventListener('input', function (ev) { var f = ev.target.closest('#fPago'); if (f) validarPago(f); });
  $('#vista').addEventListener('change', function (ev) {
    var f = ev.target.closest('#fPago'); if (!f) return;
    if (ev.target.name === 'jug') { S.selPago = +ev.target.value; pintar(); return; }
    if (ev.target.name === 'cuota') f.monto.placeholder = pend(porId(f.jug.value))[+f.cuota.value].saldo;
    validarPago(f);
  });
  $('#vista').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, j = porId(f.jug.value);
    if (f.id === 'fPago') {
      var c = pend(j)[+f.cuota.value], m = +f.monto.value;
      if (!c || !(m > 0) || m > c.saldo || !f.medio.value) return;
      c.saldo -= m;
      anotar('Registró un pago de ' + pesos(m) + ' de ' + j.nombre + ' (' + c.mes + ', ' + f.medio.value.toLowerCase() + ')' + (c.saldo > 0 ? '. Queda un saldo de ' + pesos(c.saldo) : ''));
      aviso = 'Pago registrado. ' + (c.saldo > 0 ? 'Pago parcial: quedan ' + pesos(c.saldo) + ' de ' + c.mes + '.' : 'La cuota de ' + c.mes + ' quedó saldada.');
    } else if (f.id === 'fBeca' && j) {
      var p = +f.pct.value; j.beca = p;
      j.cuotas.forEach(function (c) { if (c.saldo > 0) { c.desc = Math.round(c.saldo * p / 100); c.saldo -= c.desc; } });
      anotar('Asignó una beca del ' + p + '% a ' + j.nombre);
      aviso = 'Beca del ' + p + '% asignada a ' + j.nombre;
    }
    S.qrSel = j.id; pintar();
  });

  /* --- Portal Deportivo: QR --- */
  var qrSel = $('#qrJugador'), qrBoton = $('#qrBoton');
  function pintarQrLista() {
    if (!S.qrSel) S.qrSel = S.jug[0].id;
    qrSel.innerHTML = S.jug.map(function (j) { return '<option value="' + j.id + '"' + (j.id == S.qrSel ? ' selected' : '') + '>' + esc(j.nombre) + ' (' + j.cat + ')</option>'; }).join('');
    dibujarQr(S.qrSel);
  }
  function dibujarQr(semilla) {
    var h = '', x = semilla * 7919 + 13, N = 13;
    var esquina = function (f, c) { return (f < 3 && c < 3) || (f < 3 && c > N - 4) || (f > N - 4 && c < 3); };
    for (var f = 0; f < N; f++) for (var c = 0; c < N; c++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      var lleno = (x >> 8) % 2 === 0;
      if (esquina(f, c)) { var ff = f > 2 ? f - (N - 3) : f, cc = c > 2 ? c - (N - 3) : c; lleno = !(ff === 1 && cc === 1); }
      h += '<i' + (lleno ? '' : ' class="o"') + '></i>';
    }
    $('#qrDibujo').innerHTML = h;
  }
  function mostrarQr() {
    var j = porId(S.qrSel), e = estado(j), res = $('#qrRes');
    res.className = 'tel-res r-' + e.k;
    res.innerHTML = '<b>' + e.txt + '</b><span>' + esc(j.nombre) + ': ' + e.det.charAt(0).toLowerCase() + e.det.slice(1) + '</span>';
    $('#qrJson').textContent = JSON.stringify({ dni: j.dni, idJugador: j.id, estado: e.api, accesoPermitido: e.acc, fechaBaja: null }, null, 2);
  }
  function limpiarQr() {
    S.qrVisto = false;
    $('#qrRes').className = 'tel-res'; $('#qrRes').innerHTML = '<span>Todavía no escaneaste a nadie.</span>';
    $('#qrJson').textContent = 'GET /api/integracion/v1/\n    estado-deuda/dni/{dni}';
  }
  qrSel.addEventListener('change', function () { S.qrSel = +qrSel.value; dibujarQr(S.qrSel); limpiarQr(); });
  qrBoton.addEventListener('click', function () {
    qrBoton.classList.remove('leyendo'); void qrBoton.offsetWidth; qrBoton.classList.add('leyendo');
    setTimeout(function () { S.qrVisto = true; mostrarQr(); }, sinMovimiento ? 0 : 850);
  });

  function empezar() { S = inicial(); vista = 'pagos'; abierto = null; aviso = ''; marcarRol(); limpiarQr(); pintar(); }
  $('#reiniciar').addEventListener('click', empezar);
  empezar();
})();
