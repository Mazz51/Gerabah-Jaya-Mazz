const multer = require('multer');
const path = require('path');

// Setup storage (tempat simpan file)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/images/products');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now();
    cb(null, 'produk-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filter file (hanya terima gambar)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Hanya file gambar (jpg, png, gif) yang diperbolehkan!'));
  }
};

// Setup multer
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
  fileFilter: fileFilter
});

module.exports = upload;