const { removeUploadedFile } = require('./upload');

function errorHandler(err, req, res, _next) {
  if (req.file && req.file.filename) {
    removeUploadedFile(req.file.filename);
  }

  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'Data duplikat sudah terdaftar' });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Data tidak ditemukan' });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: err.message || 'Terjadi kesalahan pada server',
  });
}

module.exports = errorHandler;