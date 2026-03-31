const express = require('express');
const router = express.Router();
const { verifyToken, isKasir } = require('../middleware/auth');
const {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction
} = require('../controllers/transactionController');

// Semua route transactions hanya bisa diakses oleh Kasir
router.use(verifyToken, isKasir);

// GET /transactions
router.get('/', getAllTransactions);

// GET /transactions/:id
router.get('/:id', getTransactionById);

// POST /transactions
router.post('/', createTransaction);

// PUT /transactions/:id
router.put('/:id', updateTransaction);

module.exports = router;