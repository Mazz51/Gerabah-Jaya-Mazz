const pool = require('../config/database');

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      ORDER BY p.id ASC
    `);

    res.json({
      success: true,
      message: 'Products retrieved successfully',
      data: result.rows
    });

  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// GET PRODUCT BY ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product retrieved successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// CREATE NEW PRODUCT
const createProduct = async (req, res) => {
  try {
    const { category_id, name, price, description } = req.body;
    
    // Validasi input
    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'Nama produk dan harga wajib diisi'
      });
    }

    // nama file gambar yang diupload
    let image_name = null;
    if (req.file) {
      image_name = req.file.filename;
    }

    // Insert ke database
    const result = await pool.query(
      'INSERT INTO products (category_id, name, price, description, image_name) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [category_id || null, name, price, description || null, image_name]
    );

    res.status(201).json({
      success: true,
      message: 'Produk berhasil ditambahkan',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, price, description } = req.body;

    // Cek apakah produk ada
    const checkProduct = await pool.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );

    if (checkProduct.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const oldProduct = checkProduct.rows[0];
    let image_name = oldProduct.image_name; // Default: pakai gambar lama

    // Kalau ada upload gambar baru
    if (req.file) {
      image_name = req.file.filename;

      // Hapus gambar lama kalau bukan dari assets
      const assetsImages = ['vas.png', 'guci.png', 'priuk.png', 'kendi.png', 'pir.png', 'len.png'];
      if (!assetsImages.includes(oldProduct.image_name)) {
        const fs = require('fs');
        const oldImagePath = `public/images/products/${oldProduct.image_name}`;
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }

    // Update database
    const result = await pool.query(
      'UPDATE products SET category_id = $1, name = $2, price = $3, description = $4, image_name = $5 WHERE id = $6 RETURNING *',
      [category_id || null, name, price, description || null, image_name, id]
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Cek apakah produk ada
    const checkProduct = await pool.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );

    if (checkProduct.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const product = checkProduct.rows[0];

    // Cek apakah produk sudah dipakai di transaksi
    const checkTransactions = await pool.query(
      'SELECT COUNT(*) as transaction_count FROM transactions_item WHERE product_id = $1',
      [id]
    );

    const transactionCount = parseInt(checkTransactions.rows[0].transaction_count);

    if (transactionCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Tidak bisa hapus produk. Sudah digunakan di ${transactionCount} transaksi.`
      });
    }

    // Hapus gambar kalau bukan dari assets
    const assetsImages = ['vas.png', 'guci.png', 'priuk.png', 'kendi.png', 'pir.png', 'len.png'];
    if (product.image_name && !assetsImages.includes(product.image_name)) {
      const fs = require('fs');
      const imagePath = `public/images/products/${product.image_name}`;
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Hapus dari database
    await pool.query('DELETE FROM products WHERE id = $1', [id]);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};