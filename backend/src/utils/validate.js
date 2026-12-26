const mongoose = require('mongoose');
const HttpError = require('./HttpError');

/**
 * Reads a string field from untrusted input. Rejecting non-strings also blocks
 * query-operator injection such as { "email": { "$ne": null } }.
 */
function readString(value, label, { min = 0, max, trim = true } = {}) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new HttpError(400, `${label} must be text`);
  const result = trim ? value.trim() : value;
  if (result.length < min) {
    throw new HttpError(400, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`);
  }
  if (max && result.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`);
  return result;
}

function readObjectId(value, label = 'id') {
  if (!mongoose.isObjectIdOrHexString(value)) throw new HttpError(400, `Invalid ${label}`);
  return new mongoose.Types.ObjectId(value);
}

function readLimit(value, fallback, max) {
  const limit = Number.parseInt(value, 10);
  return Number.isInteger(limit) && limit > 0 ? Math.min(limit, max) : fallback;
}

module.exports = { readString, readObjectId, readLimit };
