const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();

// Render sits behind a proxy; needed for the rate limiter to see real client IPs.
app.set('trust proxy', 1);

// Post images are loaded by the web app from another origin.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors(env.clientOrigins.length ? { origin: env.clientOrigins } : undefined));
app.use(compression());
app.use(express.json({ limit: '50kb' }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
