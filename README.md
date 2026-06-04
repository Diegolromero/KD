# KDSHOES – Sistema de Inventario y Ventas

Aplicación web para control de inventario y ventas de calzado y ropa.  
Funciona 100% en el navegador usando **LocalStorage** — sin servidor, sin base de datos.

## Credenciales iniciales

| Campo   | Valor    |
|---------|----------|
| Usuario | kdshoes  |
| Clave   | Kd2026   |

---

## Funcionalidades

- **Agregar Inventario** – Registra productos con código, talla, género, cantidad y costo. Acumula si ya existe.
- **Venta** – Registra ventas, descuenta stock automáticamente y guarda historial por cliente.
- **Consultar Inventario** – Tabla filtrable con valor total de inventario.
- **Reporte de Ventas** – Totales, búsqueda por cliente, historial completo, exportación a PDF y Excel.
- **Caja** – Ingresos del día, movimientos y balance acumulado.

---

## Estructura del Proyecto

```
kdshoes/
├── index.html        ← Punto de entrada
├── css/
│   └── style.css     ← Estilos (tema negro/blanco/dorado)
├── js/
│   ├── data.js       ← Capa de datos (LocalStorage)
│   └── app.js        ← Lógica de cada módulo
└── README.md
```

---

## Cómo subir a GitHub y publicar en GitHub Pages

### Paso 1 – Crear repositorio en GitHub

1. Ve a [github.com](https://github.com) e inicia sesión.
2. Clic en **New repository**.
3. Nombre: `kdshoes` (o el que prefieras).
4. Marca **Public**.
5. Clic en **Create repository**.

### Paso 2 – Subir los archivos

**Opción A – Desde la web (más fácil):**
1. En el repositorio vacío, clic en **uploading an existing file**.
2. Arrastra toda la carpeta `kdshoes/` o los archivos uno a uno manteniendo la estructura.
3. Clic en **Commit changes**.

**Opción B – Con Git (terminal):**
```bash
cd kdshoes
git init
git add .
git commit -m "KDSHOES v1.0 - Sistema de inventario y ventas"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/kdshoes.git
git push -u origin main
```

### Paso 3 – Activar GitHub Pages

1. En el repositorio, ve a **Settings → Pages**.
2. En **Source**, selecciona la rama `main` y carpeta `/root (/)`.
3. Clic en **Save**.
4. En 1–2 minutos tu app estará en:  
   `https://TU_USUARIO.github.io/kdshoes/`

---

## Consideraciones importantes

- **Los datos se guardan en el navegador** (LocalStorage). Si el usuario limpia el caché o usa otro dispositivo/navegador, los datos no se sincronizan.
- Para compartir datos entre dispositivos se necesitaría una base de datos (Firebase, Supabase, etc.) — preparado para esa migración.
- El archivo `index.html` debe estar en la raíz del repositorio para que GitHub Pages lo sirva correctamente.

---

## Agregar nuevos productos en el futuro

Desde la propia aplicación:
1. Ve a **Agregar Inventario**.
2. En el select de **Código**, elige **➕ Otro (crear nuevo)**.
3. Define código, nombre y tipo (calzado o ropa).
4. El producto queda registrado permanentemente.

---

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de la app |
| CSS3 + Variables | Diseño responsive, tema oscuro/dorado |
| JavaScript Vanilla | Lógica de negocio |
| LocalStorage | Persistencia de datos |
| jsPDF + autoTable | Exportación a PDF |
| SheetJS (xlsx) | Exportación a Excel |
| Google Fonts (Cormorant Garamond + Barlow) | Tipografía |

---

## Licencia

Uso privado – KDSHOES © 2026
