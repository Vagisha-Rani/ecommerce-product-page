require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', productRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'E-commerce API is running' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

db.query('SELECT 1')
  .then(() => {
    console.log('Connected to MySQL');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('MySQL connection failed:', err.message);
    process.exit(1);
  });