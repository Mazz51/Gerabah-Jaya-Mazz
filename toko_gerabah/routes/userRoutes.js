const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin, isAdminOrKasir } = require('../middleware/auth');
const {
  getProfile,
  register,
  deactivateUser
} = require('../controllers/userController');

// GET /profile - Bisa diakses Admin dan Kasir
router.get('/profile', verifyToken, isAdminOrKasir, getProfile);

// POST /register - Hanya Admin
router.post('/register', verifyToken, isAdmin, register);

// PUT /deactivate-user - Hanya Admin
router.put('/deactivate-user', verifyToken, isAdmin, deactivateUser);

module.exports = router;