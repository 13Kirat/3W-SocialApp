const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

const signToken = (user) => jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

async function loadUser(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    const { sub } = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    return await User.findById(sub);
  } catch {
    return null;
  }
}

async function requireAuth(req, res, next) {
  req.user = await loadUser(req);
  if (!req.user) throw new HttpError(401, 'Please log in to continue');
  next();
}

/** Attaches the user when a valid token is present but lets guests through. */
async function optionalAuth(req, res, next) {
  req.user = await loadUser(req);
  next();
}

module.exports = { signToken, requireAuth, optionalAuth };
