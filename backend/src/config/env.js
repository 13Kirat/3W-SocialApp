require('dotenv').config({ quiet: true });

const isProduction = process.env.NODE_ENV === 'production';

// Fail at boot, not on the first request, when production config is missing.
if (isProduction) {
  for (const key of ['MONGODB_URI', 'JWT_SECRET']) {
    if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
  }
}

module.exports = {
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/minisocial',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Comma-separated list of web origins allowed by CORS. Empty means allow all.
  clientOrigins: (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
};
