const multer = require('multer');
const HttpError = require('../utils/HttpError');

function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express recognises an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message });
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({ message: tooLarge ? 'Image must be 3 MB or smaller' : 'Invalid upload' });
  }
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  // Body parser errors (bad JSON, payload too large) carry a 4xx status.
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ message: 'Invalid request' });

  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

module.exports = { notFound, errorHandler };
