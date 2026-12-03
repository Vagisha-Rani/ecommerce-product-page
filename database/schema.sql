-- E-commerce Product Page: database setup
CREATE DATABASE IF NOT EXISTS ecommerce_db;
USE ecommerce_db;

DROP TABLE IF EXISTS products;

CREATE TABLE products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150)  NOT NULL,
  description TEXT,
  category    VARCHAR(50)   NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  rating      DECIMAL(2,1)  DEFAULT 0,
  image_url   VARCHAR(255),
  stock       INT           DEFAULT 0,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (name, description, category, price, rating, image_url, stock) VALUES
('Wireless Bluetooth Headphones', 'Over-ear headphones with noise isolation and 30-hour battery life.', 'Electronics', 2499.00, 4.4, 'images/headphones.jpg', 25),
('Smart Watch Series 5', 'Fitness tracker with heart-rate monitor, GPS and 7-day battery.', 'Electronics', 3999.00, 4.2, 'images/smartwatch.jpg', 18),
('Portable Power Bank 20000mAh', 'Fast-charging power bank with dual USB output.', 'Electronics', 1599.00, 4.5, 'images/powerbank.jpg', 40),
('Mechanical Gaming Keyboard', 'RGB backlit keyboard with blue switches and anti-ghosting.', 'Electronics', 2999.00, 4.3, 'images/keyboard.jpg', 15),
('Men''s Casual Cotton T-Shirt', 'Soft breathable cotton t-shirt, regular fit.', 'Fashion', 499.00, 4.0, 'images/tshirt.jpg', 60),
('Women''s Denim Jacket', 'Classic blue denim jacket with a comfortable fit.', 'Fashion', 1899.00, 4.1, 'images/denim-jacket.jpg', 22),
('Running Shoes', 'Lightweight cushioned shoes for daily running.', 'Fashion', 2199.00, 4.6, 'images/running-shoes.jpg', 30),
('Leather Wallet', 'Slim genuine leather wallet with card slots.', 'Fashion', 799.00, 3.9, 'images/wallet.jpg', 45),
('Non-Stick Cookware Set', '5-piece non-stick set with glass lids.', 'Home & Kitchen', 2799.00, 4.3, 'images/cookware.jpg', 12),
('Electric Kettle 1.8L', 'Stainless steel kettle with auto shut-off.', 'Home & Kitchen', 999.00, 4.4, 'images/kettle.jpg', 35),
('LED Table Lamp', 'Adjustable desk lamp with three brightness modes.', 'Home & Kitchen', 749.00, 4.2, 'images/table-lamp.jpg', 50),
('Cotton Bedsheet Set', 'Double bedsheet with two pillow covers.', 'Home & Kitchen', 1299.00, 4.0, 'images/bedsheet.jpg', 28),
('Atomic Habits', 'A practical guide to building good habits and breaking bad ones.', 'Books', 499.00, 4.8, 'images/atomic-habits.jpg', 70),
('The Alchemist', 'A classic novel about following your dreams.', 'Books', 299.00, 4.6, 'images/alchemist.jpg', 80),
('Clean Code', 'A handbook of agile software craftsmanship.', 'Books', 899.00, 4.7, 'images/clean-code.jpg', 20),
('JavaScript: The Good Parts', 'A focused guide to the best features of JavaScript.', 'Books', 599.00, 4.4, 'images/js-good-parts.jpg', 33),
('Yoga Mat 6mm', 'Anti-slip yoga mat with carry strap.', 'Sports', 699.00, 4.3, 'images/yoga-mat.jpg', 55),
('Adjustable Dumbbell Set', 'Pair of adjustable dumbbells, 2 to 10 kg each.', 'Sports', 2399.00, 4.5, 'images/dumbbells.jpg', 14),
('Badminton Racket Pair', 'Two lightweight rackets with a carry cover.', 'Sports', 1199.00, 4.1, 'images/badminton.jpg', 26),
('Skipping Rope', 'Adjustable speed rope with foam handles.', 'Sports', 249.00, 3.8, 'images/skipping-rope.jpg', 90);

USE ecommerce_db;
SELECT id, name, image_url FROM products;