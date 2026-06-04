/**
 * KDSHOES - Storage Engine
 * Maneja toda la persistencia de datos via localStorage
 * Simula una base de datos JSON local
 */

const DB = {
  KEYS: {
    PRODUCTOS: 'kdshoes_productos',
    INVENTARIO: 'kdshoes_inventario',
    VENTAS: 'kdshoes_ventas',
    USUARIOS: 'kdshoes_usuarios',
    SESSION: 'kdshoes_session'
  },

  // Datos iniciales del sistema
  DEFAULTS: {
    usuarios: [{ usuario: 'kdshoes', clave: 'Kd2026', nombre: 'Administrador' }],
    productos: [
      { codigo: '001', nombre: 'AF1', tipo: 'calzado', tallasDisponibles: ['35','36','37','38','39','40','41','42'] },
      { codigo: '002', nombre: 'Campus', tipo: 'calzado', tallasDisponibles: ['35','36','37','38','39','40','41','42'] },
      { codigo: '003', nombre: 'Camiseta Selección Colombia', tipo: 'ropa', tallasDisponibles: ['S','M','L','XL','2XL'] }
    ],
    inventario: [
      ...['35','36','37','38','39','40','41'].flatMap(t => [
        { codigo:'001', nombre:'AF1', genero:'Masculino', talla:t, cantidad:5, costoUnitario:180000 }
      ]),
      ...['35','36','37','38','39','40','41'].flatMap(t => [
        { codigo:'002', nombre:'Campus', genero:'Masculino', talla:t, cantidad:5, costoUnitario:150000 }
      ]),
      ...['S','M','L','XL','2XL'].flatMap(t => [
        { codigo:'003', nombre:'Camiseta Selección Colombia', genero:'Masculino', talla:t, cantidad:10, costoUnitario:80000 },
        { codigo:'003', nombre:'Camiseta Selección Colombia', genero:'Femenino', talla:t, cantidad:10, costoUnitario:80000 }
      ])
    ],
    ventas: []
  },

  init() {
    // Inicializar datos si no existen
    Object.entries(this.DEFAULTS).forEach(([key, val]) => {
      const storageKey = this.KEYS[key.toUpperCase()];
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, JSON.stringify(val));
      }
    });
  },

  get(key) {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS[key])) || [];
    } catch { return []; }
  },

  set(key, data) {
    localStorage.setItem(this.KEYS[key], JSON.stringify(data));
  },

  // Helpers específicos
  getProductos() { return this.get('PRODUCTOS'); },
  getInventario() { return this.get('INVENTARIO'); },
  getVentas() { return this.get('VENTAS'); },
  getUsuarios() { return this.get('USUARIOS'); },

  saveProductos(d) { this.set('PRODUCTOS', d); },
  saveInventario(d) { this.set('INVENTARIO', d); },
  saveVentas(d) { this.set('VENTAS', d); },

  // Auth
  login(usuario, clave) {
    const usuarios = this.getUsuarios();
    return usuarios.find(u => u.usuario === usuario && u.clave === clave) || null;
  },
  setSession(user) { sessionStorage.setItem(this.KEYS.SESSION, JSON.stringify(user)); },
  getSession() {
    try { return JSON.parse(sessionStorage.getItem(this.KEYS.SESSION)); } catch { return null; }
  },
  clearSession() { sessionStorage.removeItem(this.KEYS.SESSION); }
};
