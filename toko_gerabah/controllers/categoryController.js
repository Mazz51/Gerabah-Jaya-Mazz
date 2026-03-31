const pool = require('../config/database');

// GET ALL CATEGORIES
const getAllCategories = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM categories ORDER BY id ASC'
    );

    res.json({
      success: true,
      message: 'Categories retrieved successfully',
      data: result.rows
    });

  } catch (error) {
    console.error('Get all categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// GET CATEGORY BY ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM categories WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      message: 'Category retrieved successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Get category by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// CREATE NEW CATEGORY
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validasi input
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const result = await pool.query(
      'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
      [name, description || null]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    // Validasi input
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    // Cek apakah category ada
    const checkCategory = await pool.query(
      'SELECT * FROM categories WHERE id = $1',
      [id]
    );

    if (checkCategory.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const result = await pool.query(
      'UPDATE categories SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [name, description || null, id]
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Cek apakah category ada
    const checkCategory = await pool.query(
      'SELECT * FROM categories WHERE id = $1',
      [id]
    );

    if (checkCategory.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // ✅ FIX: Validasi apakah kategori masih dipakai oleh produk
    const checkProducts = await pool.query(
      'SELECT COUNT(*) as product_count FROM products WHERE category_id = $1',
      [id]
    );

    const productCount = parseInt(checkProducts.rows[0].product_count);

    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. Still used by ${productCount} product(s). Please remove or reassign products first.`
      });
    }

    // Kalau tidak ada produk yang pakai, baru boleh dihapus
    await pool.query('DELETE FROM categories WHERE id = $1', [id]);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });

  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};