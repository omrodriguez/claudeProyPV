// Configuración de Jest para el backend POS ITH
/** @type {import('jest').Config} */
module.exports = {
  // Entorno de ejecución: Node.js (no browser)
  testEnvironment: 'node',

  // Transformar archivos con babel-jest para soportar ES Modules si los hubiera
  transform: {
    '^.+\\.js$': 'babel-jest',
  },

  // Carpeta donde viven las pruebas
  testMatch: ['**/__tests__/**/*.test.js'],

  // Archivos excluidos del análisis
  testPathIgnorePatterns: ['/node_modules/'],

  // Cobertura de código
  collectCoverageFrom: [
    'src/controllers/**/*.js',
    'src/utils/**/*.js',
    '!src/**/*.test.js',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],

  // Mostrar cada prueba individualmente en la salida
  verbose: true,

  // Limpiar mocks automáticamente entre pruebas para evitar contaminación
  clearMocks: true,
  restoreMocks: true,
};
