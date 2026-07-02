# Pruebas del Backend POS ITH

Pruebas unitarias e integración con Jest para el sistema de punto de venta.

---

## Instalación

Desde la raíz de `backend/`, instalar las dependencias de prueba:

```bash
npm install --save-dev @babel/core @babel/preset-env babel-jest
```

Las demás dependencias (`jest`, `supertest`, `nodemon`) ya estaban en el proyecto.

---

## Ejecución

```bash
# Correr todas las pruebas
npm test

# Correr en modo watch (re-ejecuta al guardar archivos)
npx jest --watch

# Correr con reporte de cobertura
npx jest --coverage

# Correr solo un archivo específico
npx jest __tests__/currency.test.js
npx jest __tests__/sale-controller.test.js
npx jest __tests__/cash-register-controller.test.js
```

---

## Archivos

| Archivo | Qué prueba | Escenarios del spec |
|---|---|---|
| `currency.test.js` | `src/utils/currency.js` — roundMoney y sumMoney | RT-04: precisión decimal |
| `sale-controller.test.js` | `src/controllers/sale-controller.js` | HU-06, HU-07, HU-08, HU-09, HU-12, RN-01, RN-02, RN-04 |
| `cash-register-controller.test.js` | `src/controllers/cash-register-controller.js` | HU-17, HU-18, HU-19, RN-06 |

---

## Estrategia de mocking

Todos los módulos con dependencias externas (Supabase, base de datos) se mockean con `jest.mock()`.
Las pruebas son deterministas y no requieren conexión a internet ni a Supabase.

```
Controladores bajo prueba
        │
        ▼
jest.mock() ──► modelos (sale-model, product-model, cash-register-model, etc.)
jest.mock() ──► audit-log
        │
        ▼
Supabase nunca se llama durante las pruebas
```

Los objetos `req` y `res` de Express se simulan localmente con `jest.fn()`:
- `res.status()` retorna `res` para soportar el encadenamiento `.status(400).json(...)`
- `res.json.mock.calls[0][0]` permite inspeccionar el cuerpo de la respuesta

---

## Resultado esperado

```
PASS __tests__/currency.test.js
PASS __tests__/sale-controller.test.js
PASS __tests__/cash-register-controller.test.js

Test Suites: 3 passed, 3 total
Tests:       28 passed, 28 total
```
