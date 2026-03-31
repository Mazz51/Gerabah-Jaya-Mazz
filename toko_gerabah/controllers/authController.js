const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate Access Token (expired 15 menit)
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id_user, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};

// Generate Refresh Token (expired 7 hari)
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id_user, username: user.username, role: user.role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
};

// REGISTER (Tambahkan di atas function login)
const register = async (req, res) => {
  try {
    const { fullname, username, email, password } = req.body;

    // Validasi input
    if (!fullname || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Semua field wajib diisi'
      });
    }

    // Validasi password minimal 6 karakter
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 6 karakter'
      });
    }

    // Cek apakah username sudah dipakai
    const checkUsername = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (checkUsername.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Username sudah digunakan'
      });
    }

    // Cek apakah email sudah dipakai
    const checkEmail = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (checkEmail.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah digunakan'
      });
    }

    // Insert user baru dengan role 'user'
    const result = await pool.query(
      'INSERT INTO users (fullname, username, email, password, role, is_active) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_user, fullname, username, email, role',
      [fullname, username, email, password, 'user', true]
    );

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil! Silakan login.',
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

// LOGIN
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validasi input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Cari user di database
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    const user = result.rows[0];

    // Cek apakah user masih aktif
    if (user.is_active === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact administrator.'
      });
    }

    // Verifikasi password (untuk demo, langsung compare string)
    // Dalam production, gunakan bcrypt.compare()
    if (password !== user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Hitung expires_at (7 hari dari sekarang)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // ✅ SIMPAN refresh token ke DATABASE
    await pool.query(
      'INSERT INTO tokens (user_id, refresh_token, expires_at) VALUES ($1, $2, $3)',
      [user.id_user, refreshToken, expiresAt]
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id_user,
          fullname: user.fullname,
          username: user.username,
          email: user.email,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// REFRESH TOKEN
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // ✅ CEK token dari DATABASE
    const tokenResult = await pool.query(
      'SELECT * FROM tokens WHERE refresh_token = $1',
      [refreshToken]
    );

    if (tokenResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    const tokenData = tokenResult.rows[0];

    // Cek apakah token sudah expired
    const now = new Date();
    if (new Date(tokenData.expires_at) < now) {
      // Token expired, hapus dari database
      await pool.query('DELETE FROM tokens WHERE id = $1', [tokenData.id]);
      
      return res.status(403).json({
        success: false,
        message: 'Refresh token expired'
      });
    }

    // Verify JWT token
    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err) {
        // Token tidak valid, hapus dari database
        await pool.query('DELETE FROM tokens WHERE id = $1', [tokenData.id]);
        
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired refresh token'
        });
      }

      // Cek apakah user masih aktif
      const userResult = await pool.query(
        'SELECT * FROM users WHERE id_user = $1',
        [decoded.id]
      );

      if (userResult.rows.length === 0 || userResult.rows[0].is_active === false) {
        // User tidak aktif, hapus token
        await pool.query('DELETE FROM tokens WHERE id = $1', [tokenData.id]);
        
        return res.status(403).json({
          success: false,
          message: 'User account is deactivated'
        });
      }

      // Generate access token baru
      const accessToken = generateAccessToken(decoded);

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: { accessToken }
      });
    });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// LOGOUT
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // ✅ HAPUS token dari DATABASE
    const result = await pool.query(
      'DELETE FROM tokens WHERE refresh_token = $1 RETURNING *',
      [refreshToken]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Token not found'
      });
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout
};