const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

// GET - Butuh login (Admin atau Kasir bisa akses untuk lihat kategori)
router.get('/', verifyToken, getAllCategories);
router.get('/:id', verifyToken, getCategoryById);

// POST/PUT/DELETE - HANYA ADMIN
router.post('/', verifyToken, isAdmin, createCategory);
router.put('/:id', verifyToken, isAdmin, updateCategory);
router.delete('/:id', verifyToken, isAdmin, deleteCategory);

module.exports = router;