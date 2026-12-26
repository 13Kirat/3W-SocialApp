const multer = require('multer');

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5 },
}).single('image');

module.exports = { uploadImage, MAX_IMAGE_BYTES };
