const config = require('../config/env');

const normalizeOrigin = (value) => String(value || '').trim().replace(/\/+$/, '');

const configuredOrigins = String(config.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const defaultDevOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];

const hasExplicitProductionOrigin = configuredOrigins.some(
  (origin) => !defaultDevOrigins.includes(origin) && origin !== '*'
);

const corsOriginValidator = (origin, callback) => {
  if (!origin) {
    return callback(null, true);
  }

  const cleanOrigin = normalizeOrigin(origin);

  if (
    configuredOrigins.includes('*') ||
    configuredOrigins.includes(cleanOrigin) ||
    defaultDevOrigins.includes(cleanOrigin) ||
    !hasExplicitProductionOrigin
  ) {
    return callback(null, true);
  }

  return callback(new Error(`CORS blocked for origin: ${cleanOrigin}`));
};

const getCorsOptions = () => ({
  origin: corsOriginValidator,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
});

module.exports = {
  getCorsOptions,
  corsOriginValidator
};
