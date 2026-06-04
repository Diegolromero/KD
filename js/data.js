/**
 * KDSHOES – Capa de Datos (LocalStorage)
 * Simula archivos JSON: productos, inventario, ventas, usuarios
 */

const DB = (() => {

  /* ── Claves de LocalStorage ── */
  const KEYS = {
    usuarios: 'kd_usuarios',
    productos: 'kd_productos',
    inventario: 'kd_inventario',
    ventas: 'kd_ventas',
  };

  /* ── Datos iniciales (seed) ── */
  const SEED = {
    usuarios: [
      { usuario: 'kdshoes', clave: 'Kd2026' }
    ],
    productos: [
      { codigo: '001', nombre: 'AF1', tipo: 'calzado' },
      { codigo: '002', nombre: 'Campus', tipo: 'calzado' },
      { codigo: '003', nombre: 'Camiseta Selección Colombia', tipo: 'ropa' },
    ],
    inventario: [
      // AF1 Blanco – tallas 35 a 41
      ...['35','36','37','38','39','40','41'].map(t => ({
        id: `001-${t}-Unisex`,
        codigo: '001', producto: 'AF1', genero: 'Unisex',
        talla: t, cantidad: 0, costo: 0
      })),
      // Campus Negro – tallas 35 a 41
      ...['35','36','37','38','39','40','41'].map(t => ({
        id: `002-${t}-Unisex`,
        codigo: '002', producto: 'Campus', genero: 'Unisex',
        talla: t, cantidad: 0, costo: 0
      })),
      // Camiseta Selección Colombia – M/F
      ...['S','M','L','XL','2XL'].map(t => ({
        id: `003-${t}-Masculino`,
        codigo: '003', producto: 'Camiseta Selección Colombia', genero: 'Masculino',
        talla: t, cantidad: 0, costo: 0
      })),
      ...['S','M','L','XL','2XL'].map(t => ({
        id: `003-${t}-Femenino`,
        codigo: '003', producto: 'Camiseta Selección Colombia', genero: 'Femenino',
        talla: t, cantidad: 0, costo: 0
      })),
    ],
    ventas: []
  };

  /* ── Inicialización ── */
  function init() {
    Object.keys(KEYS).forEach(k => {
      if (!localStorage.getItem(KEYS[k])) {
        localStorage.setItem(KEYS[k], JSON.stringify(SEED[k]));
      }
    });
  }

  /* ── Helpers genéricos ── */
  function get(key)       { return JSON.parse(localStorage.getItem(KEYS[key]) || '[]'); }
  function set(key, data) { localStorage.setItem(KEYS[key], JSON.stringify(data)); }

  /* ══════════════════════════
     USUARIOS
  ══════════════════════════ */
  function login(usuario, clave) {
    return get('usuarios').some(u => u.usuario === usuario && u.clave === clave);
  }

  /* ══════════════════════════
     PRODUCTOS
  ══════════════════════════ */
  function getProductos() { return get('productos'); }

  function existeCodigo(codigo) {
    return get('productos').some(p => p.codigo.toLowerCase() === codigo.toLowerCase());
  }

  function crearProducto(codigo, nombre, tipo) {
    // Validar unicidad
    if (existeCodigo(codigo)) return { ok: false, msg: `El código "${codigo}" ya existe.` };
    if (!codigo.trim() || !nombre.trim()) return { ok: false, msg: 'Código y nombre son obligatorios.' };

    const productos = get('productos');
    productos.push({ codigo: codigo.trim(), nombre: nombre.trim(), tipo });
    set('productos', productos);
    return { ok: true };
  }

  /* ══════════════════════════
     INVENTARIO
  ══════════════════════════ */
  function getInventario() { return get('inventario'); }

  /**
   * Agrega o acumula stock.
   * Si ya existe la combinación (codigo+talla+genero) suma cantidades.
   */
  function agregarInventario({ codigo, producto, genero, talla, cantidad, costo, fecha }) {
    const inv = get('inventario');
    const id = `${codigo}-${talla}-${genero}`;
    const idx = inv.findIndex(i => i.id === id);

    if (idx >= 0) {
      // Acumular
      inv[idx].cantidad += cantidad;
      // Actualizar costo al último registrado
      inv[idx].costo = costo;
    } else {
      inv.push({ id, codigo, producto, genero, talla, cantidad, costo });
    }
    set('inventario', inv);
    return { ok: true, acumulado: idx >= 0 };
  }

  /**
   * Devuelve tallas con stock > 0 para un código dado.
   */
  function tallasDisponiblesPorCodigo(codigo) {
    return get('inventario')
      .filter(i => i.codigo === codigo && i.cantidad > 0)
      .map(i => i.talla)
      .filter((v, i, a) => a.indexOf(v) === i); // unique
  }

  /**
   * Stock disponible para código+talla
   */
  function stockDisponible(codigo, talla) {
    const inv = get('inventario');
    return inv
      .filter(i => i.codigo === codigo && i.talla === talla)
      .reduce((s, i) => s + i.cantidad, 0);
  }

  /**
   * Descuenta stock. Devuelve ok o error.
   */
  function descontarStock(codigo, talla, genero, cantidad) {
    const inv = get('inventario');
    // Buscar exacto primero
    let idx = inv.findIndex(i => i.codigo === codigo && i.talla === talla && i.genero === genero);
    // Si no hay exacto, buscar cualquier genero con esa talla y codigo
    if (idx < 0) {
      idx = inv.findIndex(i => i.codigo === codigo && i.talla === talla && i.cantidad >= cantidad);
    }
    if (idx < 0) return { ok: false, msg: 'No hay stock disponible para esta combinación.' };
    if (inv[idx].cantidad < cantidad) return { ok: false, msg: `Stock insuficiente. Disponible: ${inv[idx].cantidad}` };

    inv[idx].cantidad -= cantidad;
    set('inventario', inv);
    return { ok: true };
  }

  /* ══════════════════════════
     VENTAS
  ══════════════════════════ */
  function getVentas() { return get('ventas'); }

  function registrarVenta(venta) {
    // venta: { id, fecha, hora, cedula, nombre, codigo, producto, talla, cantidad, precioUnit, comentario }
    const ventas = get('ventas');
    venta.id = `V-${Date.now()}`;
    venta.total = venta.cantidad * venta.precioUnit;
    ventas.push(venta);
    set('ventas', ventas);
    return { ok: true, venta };
  }

  function ventasPorCedula(cedula) {
    return get('ventas').filter(v => v.cedula === cedula);
  }

  /* ══════════════════════════
     CAJA
  ══════════════════════════ */
  function ventasHoy() {
    const hoy = new Date().toISOString().slice(0, 10);
    return get('ventas').filter(v => v.fecha === hoy);
  }

  /* ── Exponer API pública ── */
  return {
    init,
    login,
    getProductos, existeCodigo, crearProducto,
    getInventario, agregarInventario, tallasDisponiblesPorCodigo, stockDisponible, descontarStock,
    getVentas, registrarVenta, ventasPorCedula, ventasHoy,
  };
})();
