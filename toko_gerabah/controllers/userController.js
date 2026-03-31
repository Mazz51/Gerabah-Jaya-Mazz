const pool = require('../config/database');

// GET PROFILE (User yang sedang login)
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Dari JWT token

    const result = await pool.query(
      'SELECT id_user, fullname, username, email, role, is_active, created_at FROM users WHERE id_user = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// REGISTER NEW USER (Admin only)
const register = async (req, res) => {
  try {
    const { fullname, username, email, password, role } = req.body;

    // Validasi input
    if (!fullname || !username || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validasi role
    if (role !== 'admin' && role !== 'kasir') {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "admin" or "kasir"'
      });
    }

    // Cek apakah username sudah ada
    const checkUsername = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (checkUsername.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Username already exists'
      });
    }

    // Cek apakah email sudah ada
    const checkEmail = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (checkEmail.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Insert user baru (password plain text untuk demo)
    // Dalam production, gunakan bcrypt.hash()
    const result = await pool.query(
      'INSERT INTO users (fullname, username, email, password, role, is_active) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_user, fullname, username, email, role, is_active, created_at',
      [fullname, username, email, password, role, true]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// DEACTIVATE USER (Soft delete - Admin only)
const deactivateUser = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Cek apakah user ada
    const checkUser = await pool.query(
      'SELECT * FROM users WHERE id_user = $1',
      [id]
    );

    if (checkUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✅ FIX: Cek apakah user sudah tidak aktif
    if (checkUser.rows[0].is_active === false) {
      return res.status(400).json({
        success: false,
        message: 'User is already deactivated'
      });
    }

    // Prevent deactivating self
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account'
      });
    }

    // ✅ FIX: Soft delete (set is_active = false)
    // BUKAN hard delete (DELETE FROM users)
    await pool.query(
      'UPDATE users SET is_active = $1 WHERE id_user = $2',
      [false, id]
    );

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });

  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getProfile,
  register,
  deactivateUser
};