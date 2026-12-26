const multer = require('multer');
const HttpError = require('../utils/HttpError');

function notFound(req, res) {
  res.status(404).json({ message: `No API route for ${req.method} ${req.path}` });
}

// Express recognises an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message });
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Image must be 3 MB or smaller' });
    return res.status(400).json({ message: 'Invalid upload. Attach a single image in the "image" field.' });
  }
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'The request body is not valid JSON' });
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'The request is too large' });
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ message: 'The request could not be read' });

  // The database is down or unreachable.
  if (/MongooseServerSelectionError|MongoNetwork|MongoServerSelection/.test(error.name)) {
    console.error(error);
    return res.status(503).json({ message: 'The database is unavailable. Please try again shortly.' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

module.exports = { notFound, errorHandler };
