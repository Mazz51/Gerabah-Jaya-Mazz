const express = require('express');
const router = express.Router();
const { register, login, refreshToken, logout } = require('../controllers/authController');

// POST /auth/login
router.post('/login', login);

router.post('/register', register);

// POST /auth/refresh-token
router.post('/refresh-token', refreshToken);

// POST /auth/logout
router.post('/logout', logout);

module.exports = router;