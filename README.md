<<<<<<< HEAD
# 🛍️ ShopEasy - E-commerce Product Page

A responsive e-commerce website where users can browse products, filter and search them, add items to a cart, change quantities, see a live total price, and keep their cart after reloading the page.

Products are stored in a **MySQL** database and served through a small **Node.js + Express** REST API. The cart is saved in the browser's **localStorage**.

**🔗 Live demo:** _add your link here (optional)_
**💻 Source code:** _add your GitHub repository link here_

---

## 📸 Screenshots

### Product listing with filters
![Product listing](screenshots/home.png)

### Product details
![Product details](screenshots/product-details.png)

### Shopping cart
![Shopping cart](screenshots/cart.png)

### Checkout
![Checkout](screenshots/checkout.png)

---

## ✨ Features

**Products**
- Responsive product grid with image, name, category, rating, and price
- Product details window (modal) with description and stock status
- Loading spinner, error message if the server is down, and a "No products found" message

**Filters and search**
- Filter by category, price range, and minimum rating
- Search by product name
- Sort by price (low to high, high to low) or name (A to Z)
- "Clear filters" button
- Filters work together, with validation for the price range

**Shopping cart**
- Add and remove items
- Increase and decrease quantity (minimum 1, limited by stock)
- Per-item subtotal and a live grand total
- Cart badge in the navbar showing the item count
- Clear cart button and an empty-cart message
- **Cart is saved in localStorage**, so it survives page reloads
- Safe handling of corrupted localStorage data

**Checkout (demo)**
- Order summary with total
- Form validation for name, email, 10-digit phone number, and address
- Success message after placing an order (no real payment)

**Extras**
- Toast notifications (for example, "Added to cart")
- Fallback image if a product image fails to load
- Mobile-first, responsive design with Bootstrap 5 and Flexbox
- Protection against SQL injection (parameterized queries) and XSS (escaped output)

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, Bootstrap 5, Flexbox, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MySQL (`mysql2`) |
| Storage | Browser localStorage |
| Tools | VS Code, MySQL Workbench, Git, GitHub |

---

## 📁 Project Structure

```
ecommerce-product-page/
├── backend/
│   ├── routes/
│   │   └── products.js      # API routes for products and categories
│   ├── db.js                # MySQL connection pool
│   ├── server.js            # Express server
│   ├── package.json
│   ├── .env.example         # Example environment variables
│   └── .env                 # Your real credentials (not uploaded to GitHub)
├── database/
│   └── schema.sql           # Creates the database, table, and 20 sample products
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js        # Products, filters, cart, localStorage, checkout
│   ├── images/              # Product images
│   └── index.html
├── screenshots/             # Screenshots used in this README
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) (LTS version)
- [MySQL](https://dev.mysql.com/downloads/) and MySQL Workbench
- [VS Code](https://code.visualstudio.com) with the **Live Server** extension

### 1. Clone the repository
```bash
git clone https://github.com/YOUR-USERNAME/ecommerce-product-page.git
cd ecommerce-product-page
```

### 2. Set up the database
1. Open **MySQL Workbench** and connect to your local MySQL server.
2. Choose `File → Open SQL Script…` and select `database/schema.sql`.
3. Run the whole script (`Ctrl + A`, then `Ctrl + Shift + Enter`).
4. Check it worked:
   ```sql
   USE ecommerce_db;
   SELECT COUNT(*) FROM products;   -- should return 20
   ```

### 3. Configure the backend
Inside the `backend` folder, create a file named `.env` (copy `.env.example`) and add your MySQL details:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ecommerce_db
```

### 4. Install and start the backend
```bash
cd backend
npm install
npm run dev
```

You should see:
```
Connected to MySQL
Server running at http://localhost:3000
```

Keep this terminal open while using the website.

### 5. Open the frontend
In VS Code, right-click `frontend/index.html` and choose **Open with Live Server**. The site opens in your browser (usually `http://127.0.0.1:5500/frontend/index.html`).

---

## 🔌 API Endpoints

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | List products. Supports filters |
| GET | `/products/:id` | Get a single product |
| GET | `/categories` | List all categories |

**Query parameters for `/products`:**

| Parameter | Example | Description |
|---|---|---|
| `category` | `Books` | Filter by category |
| `minPrice`, `maxPrice` | `500`, `2000` | Filter by price range |
| `minRating` | `4` | Minimum rating |
| `search` | `shoe` | Search by product name |
| `sort` | `price_asc`, `price_desc`, `name_asc` | Sort order |

**Example:**
```
GET /api/products?category=Books&sort=price_asc
```

---

## 🧠 How It Works

- **Products:** the frontend calls the API with `fetch()`. The backend builds a parameterized SQL query from the filters, so user input is never inserted directly into SQL.
- **Cart:** stored as JSON in `localStorage` under the key `shopeasy_cart`. It is loaded when the page opens and saved after every change. Invalid or corrupted data is ignored safely.
- **Totals:** price and rating arrive from MySQL as strings, so they are converted to numbers before any calculation.
- **Filters:** search and price inputs are debounced to avoid sending a request on every keystroke, and outdated responses are ignored.

---

## ✅ Testing Checklist

- [ ] 20 products load from the database
- [ ] Category, price, rating, search, and sorting work, alone and together
- [ ] Product details window opens and "Add to Cart" works
- [ ] Quantity buttons update subtotals and the grand total
- [ ] Cart is still there after reloading the page
- [ ] Checkout form shows validation errors, then a success message
- [ ] Error message appears when the backend is stopped
- [ ] Layout works on mobile screen sizes

---

## 🩹 Troubleshooting

| Problem | Solution |
|---|---|
| "Could not load products" | Make sure the backend is running (`npm run dev` inside `backend`) |
| `ER_ACCESS_DENIED_ERROR` | Check `DB_PASSWORD` in `backend/.env` |
| `Unknown database 'ecommerce_db'` | Run `database/schema.sql` in MySQL Workbench |
| `EADDRINUSE` (port 3000) | Another server is using the port. Close it or change `PORT` in `.env` |
| `npm` blocked in PowerShell | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Images not showing | Check that the filenames in `frontend/images` match `image_url` in the database |
| Old data in the cart | Use "Clear cart", or delete `shopeasy_cart` in the browser's Local Storage |

---

## 🔮 Future Improvements

- User registration and login
- Saving orders in the database and an order history page
- Payment gateway integration (for example, Razorpay or Stripe)
- Pagination or infinite scroll for large catalogs
- Wishlist and product reviews
- Admin panel to add, edit, and delete products

---

## 👤 Author

**Vishal**
- GitHub: [Vagisha-Rani](https://github.com/Vagisha-Rani)
- LinkedIn: _add your LinkedIn link_

---

## 📄 License

This project was built for learning and portfolio purposes.
=======
# ecommerce-product-page
Responsive e-commerce website with product filters, search, sorting, a shopping cart that persists in localStorage, and checkout validation. Built with HTML, CSS, Bootstrap, JavaScript, Node.js, Express and MySQL.
>>>>>>> 2b3a7fb895827731dbd745cec8832683a0e9546f
