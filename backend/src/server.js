'use strict';

const app = require('./app');
const { port, nodeEnv } = require('./config/env');

app.listen(port, () => {
  console.log(`[server] POS ITH Sistema y Computación`);
  console.log(`[server] Entorno : ${nodeEnv}`);
  console.log(`[server] Puerto  : ${port}`);
  console.log(`[server] Health  : http://localhost:${port}/api/health`);
});
