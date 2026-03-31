const pool = require('../config/database');

// GET ALL TRANSACTIONS
const getAllTransactions = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.id, 
        t.user_id, 
        u.fullname as cashier_name,
        t.total_amount, 
        t.created_at,
        json_agg(
          json_build_object(
            'product_id', ti.product_id,
            'product_name', p.name,
            'quantity', ti.quantity,
            'subtotal', ti.subtotal
          )
        ) as items
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id_user
      LEFT JOIN transactions_item ti ON t.id = ti.transaction_id
      LEFT JOIN products p ON ti.product_id = p.id
      GROUP BY t.id, t.user_id, u.fullname, t.total_amount, t.created_at
      ORDER BY t.id DESC
    `);

    res.json({
      success: true,
      message: 'Transactions retrieved successfully',
      data: result.rows
    });

  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// GET TRANSACTION BY ID
const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT 
        t.id, 
        t.user_id, 
        u.fullname as cashier_name,
        t.total_amount, 
        t.created_at,
        json_agg(
          json_build_object(
            'product_id', ti.product_id,
            'product_name', p.name,
            'quantity', ti.quantity,
            'subtotal', ti.subtotal
          )
        ) as items
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id_user
      LEFT JOIN transactions_item ti ON t.id = ti.transaction_id
      LEFT JOIN products p ON ti.product_id = p.id
      WHERE t.id = $1
      GROUP BY t.id, t.user_id, u.fullname, t.total_amount, t.created_at
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      message: 'Transaction retrieved successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Get transaction by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// CREATE NEW TRANSACTION
const createTransaction = async (req, res) => {
  const client = await pool.connect();

  try {
    const { items } = req.body; // items = [{product_id, quantity}, ...]
    const user_id = req.user.id; // Dari JWT token

    // Validasi input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Transaction items are required'
      });
    }

    await client.query('BEGIN');

    // Hitung total amount
    let total_amount = 0;
    const itemsWithSubtotal = [];

    for (const item of items) {
      const productResult = await client.query(
        'SELECT id, name, price, stock FROM products WHERE id = $1',
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({
          success: false,
          message: `Product with ID ${item.product_id} not found`
        });
      }

      const product = productResult.rows[0];

      // Cek stock
      if (product.stock < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${product.name}. Available: ${product.stock}`
        });
      }

      const subtotal = product.price * item.quantity;
      total_amount += parseFloat(subtotal);

      itemsWithSubtotal.push({
        product_id: item.product_id,
        product_name: product.name,
        quantity: item.quantity,
        subtotal: subtotal
      });

      // Update stock
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Insert transaction
    const transactionResult = await client.query(
      'INSERT INTO transactions (user_id, total_amount) VALUES ($1, $2) RETURNING *',
      [user_id, total_amount]
    );

    const transaction = transactionResult.rows[0];

    // Insert transaction items
    for (const item of itemsWithSubtotal) {
      await client.query(
        'INSERT INTO transactions_item (transaction_id, product_id, quantity, subtotal) VALUES ($1, $2, $3, $4)',
        [transaction.id, item.product_id, item.quantity, item.subtotal]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: {
        transaction_id: transaction.id,
        total_amount: transaction.total_amount,
        items: itemsWithSubtotal
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  } finally {
    client.release();
  }
};

// UPDATE TRANSACTION (Edit items)
const updateTransaction = async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;
    const { items } = req.body;

    // Validasi input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Transaction items are required'
      });
    }

    // Cek apakah transaction ada
    const checkTransaction = await client.query(
      'SELECT * FROM transactions WHERE id = $1',
      [id]
    );

    if (checkTransaction.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    await client.query('BEGIN');

    // Kembalikan stock produk lama
    const oldItems = await client.query(
      'SELECT product_id, quantity FROM transactions_item WHERE transaction_id = $1',
      [id]
    );

    for (const oldItem of oldItems.rows) {
      await client.query(
        'UPDATE products SET stock = stock + $1 WHERE id = $2',
        [oldItem.quantity, oldItem.product_id]
      );
    }

    // Hapus item lama
    await client.query('DELETE FROM transactions_item WHERE transaction_id = $1', [id]);

    // Hitung total amount baru
    let total_amount = 0;
    const itemsWithSubtotal = [];

    for (const item of items) {
      const productResult = await client.query(
        'SELECT id, name, price, stock FROM products WHERE id = $1',
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({
          success: false,
          message: `Product with ID ${item.product_id} not found`
        });
      }

      const product = productResult.rows[0];

      // Cek stock
      if (product.stock < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${product.name}. Available: ${product.stock}`
        });
      }

      const subtotal = product.price * item.quantity;
      total_amount += parseFloat(subtotal);

      itemsWithSubtotal.push({
        product_id: item.product_id,
        quantity: item.quantity,
        subtotal: subtotal
      });

      // Update stock
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Update transaction
    await client.query(
      'UPDATE transactions SET total_amount = $1 WHERE id = $2',
      [total_amount, id]
    );

    // Insert transaction items baru
    for (const item of itemsWithSubtotal) {
      await client.query(
        'INSERT INTO transactions_item (transaction_id, product_id, quantity, subtotal) VALUES ($1, $2, $3, $4)',
        [id, item.product_id, item.quantity, item.subtotal]
      );
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: {
        transaction_id: id,
        total_amount: total_amount,
        items: itemsWithSubtotal
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction
};