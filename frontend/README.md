# POS ITH — Frontend

Sistema de Punto de Venta para Bisutería · **ITH Sistema y Computación**
Stack: React 18 · Vite · Tailwind CSS

---

## Instalación rápida

```bash
cp .env.example .env        # Configurar VITE_API_URL
npm install
npm run dev                  # Desarrollo en http://localhost:5173
```

---

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base del backend Express (ej. `http://localhost:4000/api`) |

---

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Vista previa del build de producción |

---

## Páginas y roles

| Ruta | Página | Rol mínimo |
|---|---|---|
| `/login` | Inicio de sesión | — (pública) |
| `/dashboard` | Panel principal | Cualquiera |
| `/ventas` | Punto de venta | Cajero / Admin |
| `/corte-caja` | Apertura y cierre de turno | Cajero / Admin |
| `/productos` | Catálogo de productos | Administrador |
| `/inventario` | Control de stock | Administrador |
| `/reportes` | Reportes de ventas e inventario | Administrador |

---

## Estructura de carpetas

```
src/
├── components/
│   ├── common/          # Button, Modal, Toast, Table, MainLayout
│   ├── productos/       # ProductoForm, ProductoList, ProductoSearchBar
│   ├── ventas/          # CarritoVenta, PagoForm, TicketVenta, DevolucionForm
│   ├── inventario/      # AlertaStockBajo, EntradaInventarioForm, AjusteInventarioForm, HistorialMovimientos
│   └── corte-caja/      # AperturaCajaForm, CierreCajaForm, ReporteCorte
├── context/             # AuthContext, CajaContext
├── hooks/               # useVentas, useProductos, useCorteCaja
├── pages/               # Login, Dashboard, Ventas, Productos, Inventario, CorteCaja, Reportes
├── routes/              # AppRoutes, ProtectedRoute
├── services/            # apiClient + módulos *.api.js
└── utils/               # formatCurrency, formatDate
```

---

## Convenciones

- Componentes: `PascalCase` (`ProductoForm.jsx`)
- Hooks: prefijo `use` (`useVentas.js`)
- Servicios: sufijo `.api.js` (`ventas.api.js`)
- Props booleanas: `isLoading`, `puedeEditar`
- Manejadores: prefijo `handle` (`handleSubmit`)
- Comentarios: en español · Variables y funciones: en inglés
