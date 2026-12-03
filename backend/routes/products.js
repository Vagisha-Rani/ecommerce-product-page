const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/products
// Optional filters: ?category=&minPrice=&maxPrice=&minRating=&search=&sort=
router.get('/products', async (req, res) => {
  try {
    const { category, minPrice, maxPrice, minRating, search, sort } = req.query;

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (minPrice) {
      if (isNaN(minPrice)) return res.status(400).json({ error: 'minPrice must be a number' });
      sql += ' AND price >= ?';
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      if (isNaN(maxPrice)) return res.status(400).json({ error: 'maxPrice must be a number' });
      sql += ' AND price <= ?';
      params.push(Number(maxPrice));
    }

    if (minRating) {
      if (isNaN(minRating)) return res.status(400).json({ error: 'minRating must be a number' });
      sql += ' AND rating >= ?';
      params.push(Number(minRating));
    }

    if (search) {
      sql += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }

    // Whitelist for sorting: user input is never placed directly in the SQL
    const sortOptions = {
      price_asc: 'price ASC',
      price_desc: 'price DESC',
      name_asc: 'name ASC'
    };
    sql += ' ORDER BY ' + (sortOptions[sort] || 'id ASC');

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/:id
router.get('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid product id' });
    }

    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching product:', err.message);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// GET /api/categories
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT DISTINCT category FROM products ORDER BY category'
    );
    res.json(rows.map(row => row.category));
  } catch (err) {
    console.error('Error fetching categories:', err.message);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

module.exports = router;