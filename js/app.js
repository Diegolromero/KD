/**
 * KDSHOES – Lógica Principal de la Aplicación
 * Módulos: Login, Menú, Inventario, Venta, Consulta, Reporte, Caja
 */

/* ═══════════════════════════════════════
   UTILIDADES GLOBALES
═══════════════════════════════════════ */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
  window.scrollTo(0, 0);
}

let _toastTimer;
function toast(msg, duration = 2800) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.classList.add('hidden'), 300);
  }, duration);
}

function fmt(n) {
  return '$' + Number(n).toLocaleString('es-CO');
}

function hoy() { return new Date().toISOString().slice(0, 10); }

function ahora() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function showMsg(id, texto, tipo) {
  const el = document.getElementById(id);
  el.textContent = texto;
  el.className = `msg-inline ${tipo}`;
  el.classList.remove('hidden');
}
function hideMsg(id) {
  const el = document.getElementById(id);
  el.classList.add('hidden');
  el.textContent = '';
}

/* ═══════════════════════════════════════
   INICIALIZACIÓN
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  DB.init();
  initLogin();
  initMenu();
  initInventario();
  initVenta();
  initConsulta();
  initReporte();
  initCaja();
});

/* ═══════════════════════════════════════
   LOGIN
═══════════════════════════════════════ */
function initLogin() {
  const btnLogin = document.getElementById('btn-login');
  const errEl    = document.getElementById('login-error');

  function intentarLogin() {
    const u = document.getElementById('login-user').value.trim();
    const p = document.getElementById('login-pass').value;
    if (DB.login(u, p)) {
      errEl.classList.add('hidden');
      showScreen('screen-menu');
    } else {
      errEl.classList.remove('hidden');
    }
  }

  btnLogin.addEventListener('click', intentarLogin);
  document.getElementById('login-pass').addEventListener('keydown', e => {
    if (e.key === 'Enter') intentarLogin();
  });

  document.getElementById('btn-logout').addEventListener('click', () => {
    showScreen('screen-login');
    document.getElementById('login-user').value = '';
    document.getElementById('login-pass').value = '';
  });
}

/* ═══════════════════════════════════════
   MENÚ PRINCIPAL
═══════════════════════════════════════ */
function initMenu() {
  document.querySelectorAll('.menu-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      showScreen(target);
      if (target === 'screen-inventario') renderInventarioForm();
      if (target === 'screen-venta')      renderVentaForm();
      if (target === 'screen-consulta')   renderConsulta();
      if (target === 'screen-reporte')    renderReporte();
      if (target === 'screen-caja')       renderCaja();
    });
  });

  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => showScreen(btn.dataset.target));
  });
}

/* ═══════════════════════════════════════
   MÓDULO: AGREGAR INVENTARIO
═══════════════════════════════════════ */
function renderInventarioForm() {
  const fechaEl = document.getElementById('inv-fecha');
  if (!fechaEl.value) fechaEl.value = hoy();

  const selectCodigo = document.getElementById('inv-codigo');
  const productos = DB.getProductos();
  selectCodigo.innerHTML = '<option value="">— Selecciona —</option>';
  productos.forEach(p => {
    selectCodigo.innerHTML += `<option value="${p.codigo}">${p.codigo} – ${p.nombre}</option>`;
  });
  selectCodigo.innerHTML += '<option value="OTRO">➕ Otro (crear nuevo)</option>';
}

function initInventario() {
  const selCodigo  = document.getElementById('inv-codigo');
  const secNuevo   = document.getElementById('nuevo-codigo-section');
  const inputProd  = document.getElementById('inv-producto');
  const selTalla   = document.getElementById('inv-talla');

  selCodigo.addEventListener('change', () => {
    const val = selCodigo.value;
    hideMsg('inv-msg');

    if (val === 'OTRO') {
      secNuevo.classList.remove('hidden');
      inputProd.value = '';
      selTalla.innerHTML = '<option value="">— Define el nuevo código primero —</option>';
      return;
    }
    secNuevo.classList.add('hidden');

    if (!val) {
      inputProd.value = '';
      selTalla.innerHTML = '<option value="">— Selecciona primero el código —</option>';
      return;
    }

    const prod = DB.getProductos().find(p => p.codigo === val);
    if (prod) {
      inputProd.value = prod.nombre;
      actualizarTallasInv(prod.tipo);
    }
  });

  function actualizarTallasInv(tipo) {
    selTalla.innerHTML = '';
    const tallas = tipo === 'calzado'
      ? ['35','36','37','38','39','40','41','42']
      : ['S','M','L','XL','2XL'];
    tallas.forEach(t => selTalla.innerHTML += `<option value="${t}">${t}</option>`);
  }

  document.getElementById('btn-crear-codigo').addEventListener('click', () => {
    const cod    = document.getElementById('nuevo-codigo-val').value.trim();
    const nombre = document.getElementById('nuevo-nombre-val').value.trim();
    const tipo   = document.getElementById('nuevo-tipo').value;
    const msgEl  = document.getElementById('nuevo-codigo-msg');

    const res = DB.crearProducto(cod, nombre, tipo);
    if (!res.ok) {
      msgEl.textContent = res.msg;
      msgEl.className = 'msg-inline error';
      msgEl.classList.remove('hidden');
      return;
    }

    msgEl.textContent = `Código "${cod} – ${nombre}" creado correctamente.`;
    msgEl.className = 'msg-inline success';
    msgEl.classList.remove('hidden');

    renderInventarioForm();
    selCodigo.value = cod;
    document.getElementById('inv-producto').value = nombre;
    actualizarTallasInv(tipo);
    secNuevo.classList.add('hidden');

    document.getElementById('nuevo-codigo-val').value = '';
    document.getElementById('nuevo-nombre-val').value = '';
  });

  document.getElementById('btn-guardar-inv').addEventListener('click', () => {
    hideMsg('inv-msg');

    const fecha    = document.getElementById('inv-fecha').value;
    const codigo   = selCodigo.value;
    const producto = document.getElementById('inv-producto').value;
    const genero   = document.getElementById('inv-genero').value;
    const talla    = selTalla.value;
    const cantidad = parseInt(document.getElementById('inv-cantidad').value);
    const costo    = parseFloat(document.getElementById('inv-costo').value);

    if (!fecha)           return showMsg('inv-msg', 'Selecciona una fecha.', 'error');
    if (!codigo || codigo === 'OTRO') return showMsg('inv-msg', 'Selecciona un código válido.', 'error');
    if (!genero)          return showMsg('inv-msg', 'Selecciona el género.', 'error');
    if (!talla)           return showMsg('inv-msg', 'Selecciona una talla.', 'error');
    if (!cantidad || cantidad < 1) return showMsg('inv-msg', 'La cantidad debe ser un entero positivo.', 'error');
    if (isNaN(costo) || costo < 0) return showMsg('inv-msg', 'Ingresa un costo válido.', 'error');

    const res = DB.agregarInventario({ codigo, producto, genero, talla, cantidad, costo, fecha });
    if (res.ok) {
      const msg = res.acumulado
        ? `Stock acumulado. Nueva cantidad registrada.`
        : `Inventario guardado correctamente.`;
      showMsg('inv-msg', msg, 'success');
      toast('✓ ' + msg);
      document.getElementById('inv-cantidad').value = '';
      document.getElementById('inv-costo').value = '';
    }
  });
}

/* ═══════════════════════════════════════
   MÓDULO: VENTA
═══════════════════════════════════════ */
function renderVentaForm() {
  const selProd = document.getElementById('vta-producto');
  const productos = DB.getProductos();
  selProd.innerHTML = '<option value="">— Selecciona —</option>';
  productos.forEach(p => {
    selProd.innerHTML += `<option value="${p.codigo}">${p.codigo} – ${p.nombre}</option>`;
  });
  document.getElementById('vta-talla').innerHTML = '<option value="">— Selecciona primero el producto —</option>';
  document.getElementById('vta-disponible').classList.add('hidden');
}

function initVenta() {
  const selProd   = document.getElementById('vta-producto');
  const selTalla  = document.getElementById('vta-talla');
  const badgeDisp = document.getElementById('vta-disponible');

  selProd.addEventListener('change', () => {
    const cod = selProd.value;
    hideMsg('vta-msg');
    badgeDisp.classList.add('hidden');

    if (!cod) {
      selTalla.innerHTML = '<option value="">— Selecciona primero el producto —</option>';
      return;
    }

    const tallas = DB.tallasDisponiblesPorCodigo(cod);
    if (tallas.length === 0) {
      selTalla.innerHTML = '<option value="">Sin stock disponible</option>';
    } else {
      selTalla.innerHTML = '<option value="">— Talla —</option>';
      tallas.forEach(t => selTalla.innerHTML += `<option value="${t}">${t}</option>`);
    }
  });

  selTalla.addEventListener('change', () => {
    const cod   = selProd.value;
    const talla = selTalla.value;
    if (cod && talla) {
      const stock = DB.stockDisponible(cod, talla);
      badgeDisp.textContent = `Disponible: ${stock} unidades`;
      badgeDisp.classList.remove('hidden');
    }
  });

  document.getElementById('btn-buscar-cliente').addEventListener('click', () => {
    const ced = document.getElementById('vta-cedula').value.trim();
    if (!ced) return;
    const ventas = DB.ventasPorCedula(ced);
    if (ventas.length > 0) {
      const last = ventas[ventas.length - 1];
      document.getElementById('vta-nombre').value = last.nombre;
      toast(`Cliente encontrado: ${last.nombre}`);
    } else {
      toast('Cliente no encontrado. Ingresa el nombre.');
    }
  });

  document.getElementById('btn-registrar-venta').addEventListener('click', () => {
    hideMsg('vta-msg');

    const cedula     = document.getElementById('vta-cedula').value.trim();
    const nombre     = document.getElementById('vta-nombre').value.trim();
    const codigo     = selProd.value;
    const talla      = selTalla.value;
    const cantidad   = parseInt(document.getElementById('vta-cantidad').value);
    const precio     = parseFloat(document.getElementById('vta-precio').value);
    const comentario = document.getElementById('vta-comentario').value.trim();

    if (!cedula)   return showMsg('vta-msg', 'Ingresa la cédula del cliente.', 'error');
    if (!nombre)   return showMsg('vta-msg', 'Ingresa el nombre del cliente.', 'error');
    if (!codigo)   return showMsg('vta-msg', 'Selecciona un producto.', 'error');
    if (!talla)    return showMsg('vta-msg', 'Selecciona una talla.', 'error');
    if (!cantidad || cantidad < 1) return showMsg('vta-msg', 'Cantidad inválida.', 'error');
    if (isNaN(precio) || precio <= 0) return showMsg('vta-msg', 'Ingresa un precio válido.', 'error');

    const stock = DB.stockDisponible(codigo, talla);
    if (cantidad > stock) {
      return showMsg('vta-msg', `Stock insuficiente. Disponible: ${stock}`, 'error');
    }

    const prod = DB.getProductos().find(p => p.codigo === codigo);
    const desRes = DB.descontarStock(codigo, talla, '', cantidad);
    if (!desRes.ok) return showMsg('vta-msg', desRes.msg, 'error');

    const venta = {
      fecha: hoy(), hora: ahora(),
      cedula, nombre,
      codigo, producto: prod ? prod.nombre : codigo,
      talla, cantidad, precioUnit: precio, comentario
    };
    DB.registrarVenta(venta);

    showMsg('vta-msg', `Venta registrada. Total: ${fmt(cantidad * precio)}`, 'success');
    toast(`✓ Venta registrada – ${fmt(cantidad * precio)}`);

    document.getElementById('vta-cedula').value = '';
    document.getElementById('vta-nombre').value = '';
    selProd.value = '';
    selTalla.innerHTML = '<option value="">— Selecciona primero el producto —</option>';
    document.getElementById('vta-cantidad').value = '';
    document.getElementById('vta-precio').value = '';
    document.getElementById('vta-comentario').value = '';
    badgeDisp.classList.add('hidden');
  });
}

/* ═══════════════════════════════════════
   MÓDULO: CONSULTAR INVENTARIO
═══════════════════════════════════════ */
function renderConsulta() {
  const selCod = document.getElementById('cons-codigo');
  const productos = DB.getProductos();
  selCod.innerHTML = '<option value="">Todos los productos</option>';
  productos.forEach(p => selCod.innerHTML += `<option value="${p.codigo}">${p.codigo} – ${p.nombre}</option>`);
  renderTablaInventario();
}

function renderTablaInventario() {
  const codFiltro   = document.getElementById('cons-codigo').value;
  const textoBuscar = document.getElementById('cons-buscar').value.toLowerCase();
  const tbody       = document.getElementById('tbody-inventario');
  const statsEl     = document.getElementById('cons-stats');

  let datos = DB.getInventario();
  if (codFiltro) datos = datos.filter(i => i.codigo === codFiltro);
  if (textoBuscar) {
    datos = datos.filter(i =>
      i.codigo.toLowerCase().includes(textoBuscar) ||
      i.producto.toLowerCase().includes(textoBuscar) ||
      i.talla.toLowerCase().includes(textoBuscar) ||
      (i.genero || '').toLowerCase().includes(textoBuscar)
    );
  }

  const totalUnidades = datos.reduce((s, i) => s + i.cantidad, 0);
  const totalValor    = datos.reduce((s, i) => s + i.cantidad * i.costo, 0);
  statsEl.innerHTML = `
    <div class="stat-chip"><div class="sc-label">Referencias</div><div class="sc-value">${datos.length}</div></div>
    <div class="stat-chip"><div class="sc-label">Total Unidades</div><div class="sc-value">${totalUnidades}</div></div>
    <div class="stat-chip"><div class="sc-label">Valor Inventario</div><div class="sc-value">${fmt(totalValor)}</div></div>
  `;

  tbody.innerHTML = datos.length === 0
    ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--white3)">Sin registros</td></tr>'
    : datos.map(i => `
      <tr>
        <td><strong style="color:var(--gold)">${i.codigo}</strong></td>
        <td>${i.producto}</td>
        <td>${i.genero || '—'}</td>
        <td><span style="background:var(--black4);padding:2px 8px;border-radius:4px;font-weight:600">${i.talla}</span></td>
        <td>${i.cantidad > 0
          ? `<span style="color:#2ecc71;font-weight:700">${i.cantidad}</span>`
          : `<span style="color:#e74c3c">0</span>`
        }</td>
        <td>${fmt(i.costo)}</td>
        <td style="font-weight:600">${fmt(i.cantidad * i.costo)}</td>
      </tr>
    `).join('');
}

function initConsulta() {
  document.getElementById('cons-codigo').addEventListener('change', renderTablaInventario);
  document.getElementById('cons-buscar').addEventListener('input', renderTablaInventario);
}

/* ═══════════════════════════════════════
   MÓDULO: REPORTE DE VENTAS
═══════════════════════════════════════ */
function renderReporte() {
  renderTabTotal();
  renderTabTodos();
}

function renderTabTotal() {
  const ventas = DB.getVentas();
  const totalVendido = ventas.reduce((s, v) => s + v.total, 0);
  const cantVentas   = ventas.length;

  const inv = DB.getInventario();
  let costoTotal = 0;
  ventas.forEach(v => {
    const item = inv.find(i => i.codigo === v.codigo && i.talla === v.talla);
    costoTotal += (item ? item.costo : 0) * v.cantidad;
  });
  const ganancia = totalVendido - costoTotal;

  document.getElementById('rep-total-stats').innerHTML = `
    <div class="stat-chip"><div class="sc-label">Total Vendido</div><div class="sc-value">${fmt(totalVendido)}</div></div>
    <div class="stat-chip"><div class="sc-label">Nº Ventas</div><div class="sc-value">${cantVentas}</div></div>
    <div class="stat-chip"><div class="sc-label">Ganancia Estimada</div><div class="sc-value">${fmt(ganancia)}</div></div>
  `;

  const porRef = {};
  ventas.forEach(v => {
    if (!porRef[v.codigo]) porRef[v.codigo] = { producto: v.producto, unidades: 0, total: 0 };
    porRef[v.codigo].unidades += v.cantidad;
    porRef[v.codigo].total    += v.total;
  });

  document.getElementById('tbody-por-ref').innerHTML = Object.keys(porRef).length === 0
    ? '<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--white3)">Sin ventas registradas</td></tr>'
    : Object.entries(porRef).map(([cod, d]) => `
      <tr>
        <td><strong style="color:var(--gold)">${cod}</strong></td>
        <td>${d.producto}</td>
        <td>${d.unidades}</td>
        <td style="font-weight:700">${fmt(d.total)}</td>
      </tr>
    `).join('');
}

function renderTabTodos(filtro = '') {
  let ventas = DB.getVentas();
  if (filtro) {
    const f = filtro.toLowerCase();
    ventas = ventas.filter(v =>
      v.cedula.includes(f) ||
      v.nombre.toLowerCase().includes(f) ||
      v.producto.toLowerCase().includes(f) ||
      v.talla.toLowerCase().includes(f)
    );
  }

  document.getElementById('tbody-todos').innerHTML = ventas.length === 0
    ? '<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--white3)">Sin ventas</td></tr>'
    : ventas.map(v => `
      <tr>
        <td>${v.fecha}</td>
        <td>${v.cedula}</td>
        <td>${v.nombre}</td>
        <td>${v.producto}</td>
        <td>${v.talla}</td>
        <td>${v.cantidad}</td>
        <td>${fmt(v.precioUnit)}</td>
        <td style="font-weight:700">${fmt(v.total)}</td>
        <td style="color:var(--white3)">${v.comentario || '—'}</td>
      </tr>
    `).join('');
}

function initReporte() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => { p.classList.remove('active'); p.classList.add('hidden'); });
      btn.classList.add('active');
      const panel = document.getElementById(btn.dataset.tab);
      panel.classList.remove('hidden');
      panel.classList.add('active');
    });
  });

  document.getElementById('btn-buscar-rep').addEventListener('click', () => {
    const ced     = document.getElementById('rep-cedula').value.trim();
    const infoEl  = document.getElementById('rep-cliente-info');
    const emptyEl = document.getElementById('rep-cliente-empty');

    if (!ced) return;

    const ventas = DB.ventasPorCedula(ced);
    if (ventas.length === 0) {
      infoEl.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    infoEl.classList.remove('hidden');

    const nombre = ventas[0].nombre;
    const total  = ventas.reduce((s, v) => s + v.total, 0);

    document.getElementById('rep-cliente-header').innerHTML =
      `<strong>Cédula:</strong> ${ced} &nbsp;|&nbsp; <strong>Cliente:</strong> ${nombre}`;

    document.getElementById('tbody-cliente').innerHTML = ventas.map(v => `
      <tr>
        <td>${v.fecha}</td>
        <td>${v.producto}</td>
        <td>${v.talla}</td>
        <td>${v.cantidad}</td>
        <td>${fmt(v.precioUnit)}</td>
        <td style="font-weight:700">${fmt(v.total)}</td>
        <td style="color:var(--white3)">${v.comentario || '—'}</td>
      </tr>
    `).join('');

    document.getElementById('rep-cliente-total').innerHTML = `Total Compras: <strong>${fmt(total)}</strong>`;
  });

  document.getElementById('todos-buscar').addEventListener('input', e => renderTabTodos(e.target.value));
  document.getElementById('btn-export-pdf').addEventListener('click', exportarPDF);
  document.getElementById('btn-export-excel').addEventListener('click', exportarExcel);
}

function exportarPDF() {
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(16);
    doc.text('KDSHOES – Reporte de Ventas', 14, 16);
    doc.setFontSize(9);
    doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, 14, 22);

    const ventas = DB.getVentas();
    const rows = ventas.map(v => [
      v.fecha, v.cedula, v.nombre, v.producto, v.talla,
      v.cantidad, fmt(v.precioUnit), fmt(v.total), v.comentario || ''
    ]);

    doc.autoTable({
      startY: 26,
      head: [['Fecha','Cédula','Cliente','Producto','Talla','Cant.','P.Venta','Total','Comentario']],
      body: rows,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [201, 168, 76], textColor: 10, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });
    doc.save('KDSHOES_Ventas.pdf');
    toast('✓ PDF exportado correctamente');
  } catch(e) { toast('Error al generar PDF: ' + e.message); }
}

function exportarExcel() {
  try {
    const ventas = DB.getVentas();
    const rows = ventas.map(v => ({
      Fecha: v.fecha, Cédula: v.cedula, Cliente: v.nombre,
      Producto: v.producto, Talla: v.talla, Cantidad: v.cantidad,
      'Precio Venta': v.precioUnit, Total: v.total,
      Comentario: v.comentario || ''
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ventas');
    XLSX.writeFile(wb, 'KDSHOES_Ventas.xlsx');
    toast('✓ Excel exportado correctamente');
  } catch(e) { toast('Error al generar Excel: ' + e.message); }
}

/* ═══════════════════════════════════════
   MÓDULO: CAJA
═══════════════════════════════════════ */
function renderCaja() {
  const ventasHoy   = DB.ventasHoy();
  const totalHoy    = ventasHoy.reduce((s, v) => s + v.total, 0);
  const cantProd    = ventasHoy.reduce((s, v) => s + v.cantidad, 0);
  const cantVentas  = ventasHoy.length;
  const todasVentas = DB.getVentas();
  const totalAcum   = todasVentas.reduce((s, v) => s + v.total, 0);

  const fechaHoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  document.getElementById('caja-fecha-label').textContent = fechaHoy;

  document.getElementById('caja-stats').innerHTML = `
    <div class="stat-chip"><div class="sc-label">Ventas del Día</div><div class="sc-value">${cantVentas}</div></div>
    <div class="stat-chip"><div class="sc-label">Ingresos del Día</div><div class="sc-value">${fmt(totalHoy)}</div></div>
    <div class="stat-chip"><div class="sc-label">Productos Vendidos</div><div class="sc-value">${cantProd}</div></div>
  `;

  document.getElementById('tbody-caja').innerHTML = ventasHoy.length === 0
    ? '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--white3)">Sin movimientos hoy</td></tr>'
    : ventasHoy.map(v => `
      <tr>
        <td>${v.hora}</td>
        <td>${v.nombre}</td>
        <td>${v.producto}</td>
        <td>${v.talla}</td>
        <td>${v.cantidad}</td>
        <td style="font-weight:700;color:var(--gold)">${fmt(v.total)}</td>
      </tr>
    `).join('');

  document.getElementById('caja-balance').innerHTML =
    `Balance Total Acumulado<br/><span style="font-size:2rem">${fmt(totalAcum)}</span>`;
}

function initCaja() {
  // Caja se recarga al entrar al módulo desde el menú
}
