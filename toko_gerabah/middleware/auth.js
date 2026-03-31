const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware untuk verifikasi token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token is required'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    req.user = decoded; // Menyimpan data user ke request
    next();
  });
};

// Middleware untuk cek role Admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin only.'
    });
  }
  next();
};

// Middleware untuk cek role Kasir
const isKasir = (req, res, next) => {
  if (req.user.role !== 'kasir') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Cashier only.'
    });
  }
  next();
};

// Middleware untuk Admin atau Kasir
const isAdminOrKasir = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'kasir') {
    return res.status(403).json({
      success: false,
      message: 'Access denied.'
    });
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin,
  isKasir,
  isAdminOrKasir
};