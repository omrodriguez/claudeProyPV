'use strict';

/**
 * Middleware de validación con esquemas Zod.
 * Valida req.body contra el esquema proporcionado antes de llegar al controlador.
 *
 * Ejemplo de uso:
 *   router.post('/', validate(crearProductoSchema), controller.crear)
 *
 * @param {import('zod').ZodSchema} schema - Esquema Zod a aplicar
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    // Formatear los errores de Zod en un mensaje legible
    const errores = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    return res.status(400).json({
      success: false,
      error: `Datos inválidos: ${errores}`,
    });
  }

  // Reemplazar req.body con los datos parseados y tipados por Zod
  req.body = result.data;
  next();
};

module.exports = { validate };
