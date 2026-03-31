const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');  // ← TAMBAH INI
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

// GET Butuh login
router.get('/', verifyToken, getAllProducts);
router.get('/:id', verifyToken, getProductById);

// POST Hanya Admin
router.post('/', verifyToken, isAdmin, upload.single('image'), createProduct);

// PUT/DELETE Hanya Admin
router.put('/:id', verifyToken, isAdmin, upload.single('image'), updateProduct);
router.delete('/:id', verifyToken, isAdmin, deleteProduct);

module.exports = router;