// Configuración de Babel para Jest
// Permite que Jest transforme los archivos del proyecto independientemente
// de si usan CommonJS ('use strict' + require) o ES Modules (import/export).
// El preset-env con targets.node: 'current' evita transformaciones innecesarias
// y preserva las características nativas de la versión de Node en uso.
module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: { node: 'current' },
        // Mantener los módulos como CommonJS para que Jest pueda interceptarlos
        // con jest.mock() sin necesidad de dynamic import experimental
        modules: 'commonjs',
      },
    ],
  ],
};
