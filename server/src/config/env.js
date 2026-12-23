const path = require('path');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const port = process.env.PORT || 3000;

module.exports = {
  port: process.env.PORT || 3000,
};

const portNumber = Number(process.env.PORT);

if (Number.isNaN(portNumber) || portNumber <= 0) {
  throw new Error('PORT debe ser un número de puerto válido');
}

module.exports = {
  port: portNumber,
  nodeEnv: process.env.NODE_ENV || 'development',
};