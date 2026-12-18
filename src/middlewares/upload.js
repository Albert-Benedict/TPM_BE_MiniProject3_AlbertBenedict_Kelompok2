const fs = require('fs');
const path = require('path');
const upload = require('../config/multer');

function uploadSingleImage(fieldName = 'image') {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (!err) return next();

      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'Ukuran file maksimal 2 MB' });
      }

      return res.status(err.statusCode || 400).json({
        message: err.message || 'Gagal mengunggah file',
      });
    });
  };
}

function removeUploadedFile(filename) {
  if (!filename) return;
  const target = path.join(process.cwd(), 'uploads', path.basename(filename));
  fs.unlink(target, () => {});
}

module.exports = {
  uploadSingleImage,
  removeUploadedFile,
};