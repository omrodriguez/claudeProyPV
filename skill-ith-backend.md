# skill-ith-backend.md
## Identidad del proyecto
- Proyecto: Sistema de Punto de venta - ITH Sistema y Computación
- Stack: Node.js + Express + Supabase
## Convenciones de código
- Nombres de variables y funciones: en inglés (camelCase para variables y funciones, kebab-case para rutas)
- Comentarios: en español
- Archivos: en inglés, minúsculas, con guión (ej. product-routes.js)
// ## Estructura de carpetas
// - src/routes/ - definición de rutas Express
// - src/controllers/ - lógica de negocio
// - src/models/ - consultas a Supabase
// - src/middleware/ - autenticación y validación
## Respuestas de API
- Éxito: { success: true, data: [...] }
- Error: { success: false, error: &quot;Mensaje descriptivo&quot; }
## Manejo de errores
- Códigos HTTP estándar: 200, 201, 400, 404, 500
- Siempre usar try/catch
- Nunca exponer errores internos al cliente
## Base de datos (Supabase)
- Credenciales siempre en .env, nunca en el código
- Tablas en español, plural (productos, ventas, usuarios)