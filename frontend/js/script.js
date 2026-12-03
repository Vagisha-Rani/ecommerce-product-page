'use strict';

/* =====================================================
   1. CONFIG & STATE
   ===================================================== */
const API_URL = 'http://localhost:3000/api';
const CART_KEY = 'shopeasy_cart';

// Shown when a product image fails to load
const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
    '<rect width="100%" height="100%" fill="#e9ecef"/>' +
    '<text x="50%" y="50%" text-anchor="middle" fill="#6c757d" ' +
    'font-family="sans-serif" font-size="20">No image</text></svg>'
  );

let products = [];               // products currently shown
let cart = [];                   // [{ id, name, price, image_url, stock, qty }]
let currentModalProduct = null;  // product open in the details modal
let latestRequestId = 0;         // ignores outdated API responses

const $ = id => document.getElementById(id);
const moneyFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const formatPrice = n => moneyFormat.format(n);

/* =====================================================
   2. HELPERS
   ===================================================== */
// Prevents HTML injection when putting text into innerHTML
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function renderStars(rating) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

// The API returns numbers as strings (e.g. "2499.00"), so convert them
function normalizeProduct(p) {
  return {
    ...p,
    id: Number(p.id),
    price: Number(p.price),
    rating: Number(p.rating),
    stock: Number(p.stock)
  };
}

function showToast(message, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast align-items-center text-bg-${type} border-0`;
  el.setAttribute('role', 'alert');
  el.setAttribute('aria-live', 'assertive');
  el.setAttribute('aria-atomic', 'true');
  el.innerHTML =
    '<div class="d-flex"><div class="toast-body"></div>' +
    '<button type="button" class="btn-close btn-close-white me-2 m-auto" ' +
    'data-bs-dismiss="toast" aria-label="Close"></button></div>';
  el.querySelector('.toast-body').textContent = message;
  $('toastContainer').appendChild(el);

  const toast = new bootstrap.Toast(el, { delay: 2500 });
  el.addEventListener('hidden.bs.toast', () => el.remove());
  toast.show();
}

/* =====================================================
   3. LOCAL STORAGE (cart persistence)
   ===================================================== */
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Keep only valid items, in case the saved data is corrupted
    return parsed
      .filter(i =>
        i && Number.isInteger(i.id) &&
        Number.isFinite(i.price) &&
        Number.isInteger(i.qty) && i.qty >= 1
      )
      .map(i => ({
        id: i.id,
        name: String(i.name || 'Product'),
        price: i.price,
        image_url: String(i.image_url || ''),
        stock: Number.isFinite(i.stock) ? i.stock : 99,
        qty: i.qty
      }));
  } catch (err) {
    console.error('Could not read cart from localStorage:', err);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error('Could not save cart:', err);
    showToast('Could not save your cart in this browser.', 'warning');
  }
}

/* =====================================================
   4. CART LOGIC
   ===================================================== */
function addToCart(product, qty = 1) {
  if (!product) return;

  if (product.stock <= 0) {
    showToast(`${product.name} is out of stock`, 'danger');
    return;
  }

  const existing = cart.find(item => item.id === product.id);
  const newQty = (existing ? existing.qty : 0) + qty;

  if (newQty > product.stock) {
    showToast(`Only ${product.stock} available in stock`, 'warning');
    return;
  }

  if (existing) {
    existing.qty = newQty;
    existing.stock = product.stock;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      stock: product.stock,
      qty
    });
  }

  saveCart();
  updateCartUI();
  showToast(`${product.name} added to cart`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  const newQty = item.qty + delta;
  if (newQty < 1) return;                       // minimum quantity is 1
  if (newQty > item.stock) {
    showToast(`Only ${item.stock} available in stock`, 'warning');
    return;
  }

  item.qty = newQty;
  saveCart();
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

function getCartTotals() {
  return cart.reduce(
    (totals, item) => {
      totals.count += item.qty;
      totals.total += item.price * item.qty;
      return totals;
    },
    { count: 0, total: 0 }
  );
}

function updateCartUI() {
  const { count, total } = getCartTotals();

  $('cartBadge').textContent = count;
  $('cartItemCount').textContent = count;
  $('cartTotal').textContent = formatPrice(total);

  const isEmpty = cart.length === 0;
  $('cartEmpty').classList.toggle('d-none', !isEmpty);
  $('cartFooter').classList.toggle('d-none', isEmpty);

  $('cartItems').innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}">
      <div class="cart-item-info">
        <div class="cart-item-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</div>
        <div class="text-muted small">${formatPrice(item.price)} each</div>
        <div class="qty-controls">
          <button type="button" class="btn btn-outline-secondary btn-sm"
                  data-action="dec" data-id="${item.id}"
                  ${item.qty <= 1 ? 'disabled' : ''} aria-label="Decrease quantity">−</button>
          <span class="qty-value">${item.qty}</span>
          <button type="button" class="btn btn-outline-secondary btn-sm"
                  data-action="inc" data-id="${item.id}"
                  ${item.qty >= item.stock ? 'disabled' : ''} aria-label="Increase quantity">+</button>
          <button type="button" class="btn btn-link text-danger btn-sm ms-2 p-0"
                  data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
      <div class="cart-item-subtotal">${formatPrice(item.price * item.qty)}</div>
    </div>
  `).join('');
}

/* =====================================================
   5. PRODUCTS: FETCH & RENDER
   ===================================================== */
function buildQuery() {
  const params = new URLSearchParams();

  const category = $('categoryFilter').value;
  const minPrice = $('minPrice').value.trim();
  const maxPrice = $('maxPrice').value.trim();
  const minRating = $('ratingFilter').value;
  const search = $('searchInput').value.trim();
  const sort = $('sortSelect').value;

  if (category && category !== 'All') params.set('category', category);
  if (minPrice !== '') params.set('minPrice', minPrice);
  if (maxPrice !== '') params.set('maxPrice', maxPrice);
  if (minRating) params.set('minRating', minRating);
  if (search) params.set('search', search);
  if (sort) params.set('sort', sort);

  return params.toString();
}

function showLoading(isLoading) {
  $('loadingSpinner').classList.toggle('d-none', !isLoading);
  if (isLoading) {
    $('productGrid').innerHTML = '';
    $('noProducts').classList.add('d-none');
    $('errorMessage').classList.add('d-none');
    $('resultCount').textContent = '';
  }
}

async function fetchProducts() {
  const requestId = ++latestRequestId;
  showLoading(true);

  try {
    const response = await fetch(`${API_URL}/products?${buildQuery()}`);
    if (!response.ok) throw new Error(`Server responded with status ${response.status}`);

    const data = await response.json();
    if (requestId !== latestRequestId) return;   // a newer request replaced this one

    products = data.map(normalizeProduct);
    renderProducts();
  } catch (err) {
    if (requestId !== latestRequestId) return;
    console.error('Failed to load products:', err);

    products = [];
    $('productGrid').innerHTML = '';
    $('errorMessage').textContent =
      'Could not load products. Make sure the backend is running ' +
      '(run "npm run dev" inside the backend folder) and try again.';
    $('errorMessage').classList.remove('d-none');
  } finally {
    if (requestId === latestRequestId) {
      $('loadingSpinner').classList.add('d-none');
    }
  }
}

function renderProducts() {
  const grid = $('productGrid');
  $('noProducts').classList.toggle('d-none', products.length > 0);
  $('resultCount').textContent =
    `${products.length} product${products.length === 1 ? '' : 's'} found`;

  grid.innerHTML = products.map(p => {
    const outOfStock = p.stock <= 0;
    return `
      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card product-card shadow-sm" data-id="${p.id}">
          <img class="product-img" src="${escapeHtml(p.image_url)}"
               alt="${escapeHtml(p.name)}" loading="lazy">
          <div class="card-body d-flex flex-column">
            <div class="product-category">${escapeHtml(p.category)}</div>
            <h6 class="product-name">${escapeHtml(p.name)}</h6>
            <div class="mb-2">
              <span class="stars">${renderStars(p.rating)}</span>
              <small class="text-muted ms-1">${p.rating.toFixed(1)}</small>
            </div>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="product-price">${formatPrice(p.price)}</span>
              <button type="button" class="btn btn-warning btn-sm"
                      data-action="add" data-id="${p.id}" ${outOfStock ? 'disabled' : ''}>
                ${outOfStock ? 'Out of stock' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function loadCategories() {
  try {
    const response = await fetch(`${API_URL}/categories`);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const categories = await response.json();

    const select = $('categoryFilter');
    categories.forEach(name => {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      select.appendChild(option);
    });
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
}

/* =====================================================
   6. FILTERS
   ===================================================== */
function validatePriceRange() {
  const minRaw = $('minPrice').value.trim();
  const maxRaw = $('maxPrice').value.trim();
  const min = minRaw === '' ? null : Number(minRaw);
  const max = maxRaw === '' ? null : Number(maxRaw);
  const errorBox = $('priceError');

  if ((min !== null && (isNaN(min) || min < 0)) ||
      (max !== null && (isNaN(max) || max < 0))) {
    errorBox.textContent = 'Prices cannot be negative.';
    return false;
  }
  if (min !== null && max !== null && min > max) {
    errorBox.textContent = 'Minimum price cannot be more than maximum price.';
    return false;
  }

  errorBox.textContent = '';
  return true;
}

function onFilterChange() {
  if (!validatePriceRange()) return;   // do not call the API with invalid prices
  fetchProducts();
}

function clearFilters() {
  $('categoryFilter').value = 'All';
  $('minPrice').value = '';
  $('maxPrice').value = '';
  $('ratingFilter').value = '';
  $('sortSelect').value = '';
  $('searchInput').value = '';
  $('priceError').textContent = '';
  fetchProducts();
}

/* =====================================================
   7. PRODUCT DETAILS MODAL
   ===================================================== */
async function openProductModal(id) {
  let product = products.find(p => p.id === id);

  try {
    const response = await fetch(`${API_URL}/products/${id}`);
    if (response.ok) product = normalizeProduct(await response.json());
  } catch (err) {
    console.error('Could not fetch product details, using cached data:', err);
  }

  if (!product) {
    showToast('Could not load product details', 'danger');
    return;
  }

  currentModalProduct = product;

  $('modalName').textContent = product.name;
  $('modalImage').src = product.image_url;
  $('modalImage').alt = product.name;
  $('modalCategory').textContent = product.category;
  $('modalRating').innerHTML =
    `<span class="stars">${renderStars(product.rating)}</span> ` +
    `<small class="text-muted">${product.rating.toFixed(1)} / 5</small>`;
  $('modalPrice').textContent = formatPrice(product.price);
  $('modalDescription').textContent = product.description || 'No description available.';

  const stockEl = $('modalStock');
  if (product.stock <= 0) {
    stockEl.textContent = 'Out of stock';
    stockEl.className = 'mb-3 text-danger fw-semibold';
  } else if (product.stock <= 10) {
    stockEl.textContent = `Only ${product.stock} left in stock`;
    stockEl.className = 'mb-3 text-warning fw-semibold';
  } else {
    stockEl.textContent = `In stock (${product.stock} available)`;
    stockEl.className = 'mb-3 text-success fw-semibold';
  }

  $('modalAddBtn').disabled = product.stock <= 0;
  bootstrap.Modal.getOrCreateInstance($('productModal')).show();
}

/* =====================================================
   8. CHECKOUT
   ===================================================== */
function resetCheckoutModal() {
  const form = $('checkoutForm');
  form.reset();
  form.classList.remove('was-validated');
  $('orderSuccess').classList.add('d-none');
  $('checkoutContent').classList.remove('d-none');
  $('placeOrderBtn').classList.remove('d-none');
}

function openCheckout() {
  if (cart.length === 0) {
    showToast('Your cart is empty', 'warning');
    return;
  }

  resetCheckoutModal();

  $('checkoutSummary').innerHTML = cart.map(item => `
    <li class="list-group-item d-flex justify-content-between align-items-center">
      <span>${escapeHtml(item.name)} <small class="text-muted">× ${item.qty}</small></span>
      <span>${formatPrice(item.price * item.qty)}</span>
    </li>
  `).join('');
  $('checkoutTotal').textContent = formatPrice(getCartTotals().total);

  const showModal = () => bootstrap.Modal.getOrCreateInstance($('checkoutModal')).show();

  // Close the cart panel first, then open the checkout modal
  const cartEl = $('cartOffcanvas');
  const cartPanel = bootstrap.Offcanvas.getInstance(cartEl);
  if (cartPanel && cartEl.classList.contains('show')) {
    cartEl.addEventListener('hidden.bs.offcanvas', showModal, { once: true });
    cartPanel.hide();
  } else {
    showModal();
  }
}

function placeOrder() {
  const form = $('checkoutForm');

  // Remove extra spaces before validating
  $('custName').value = $('custName').value.trim();
  $('custAddress').value = $('custAddress').value.trim();

  form.classList.add('was-validated');
  if (!form.checkValidity()) return;   // browser shows the error messages

  clearCart();
  $('checkoutContent').classList.add('d-none');
  $('placeOrderBtn').classList.add('d-none');
  $('orderSuccess').classList.remove('d-none');
  showToast('Order placed successfully!');
}

/* =====================================================
   9. EVENT LISTENERS
   ===================================================== */
function setupEventListeners() {
  // Filters
  $('categoryFilter').addEventListener('change', onFilterChange);
  $('ratingFilter').addEventListener('change', onFilterChange);
  $('sortSelect').addEventListener('change', onFilterChange);
  $('minPrice').addEventListener('input', debounce(onFilterChange, 500));
  $('maxPrice').addEventListener('input', debounce(onFilterChange, 500));
  $('searchInput').addEventListener('input', debounce(onFilterChange, 400));
  $('searchForm').addEventListener('submit', e => {
    e.preventDefault();
    onFilterChange();
  });
  $('clearFilters').addEventListener('click', clearFilters);

  // Product grid: one listener handles every card (event delegation)
  $('productGrid').addEventListener('click', e => {
    const addBtn = e.target.closest('[data-action="add"]');
    if (addBtn) {
      const product = products.find(p => p.id === Number(addBtn.dataset.id));
      addToCart(product);
      return;
    }
    const card = e.target.closest('.product-card');
    if (card) openProductModal(Number(card.dataset.id));
  });

  // Cart panel buttons (+, -, remove)
  $('cartItems').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);

    if (btn.dataset.action === 'inc') changeQty(id, 1);
    if (btn.dataset.action === 'dec') changeQty(id, -1);
    if (btn.dataset.action === 'remove') removeFromCart(id);
  });

  $('clearCartBtn').addEventListener('click', () => {
    if (confirm('Remove all items from your cart?')) clearCart();
  });

  // Product modal
  $('modalAddBtn').addEventListener('click', () => addToCart(currentModalProduct));

  // Checkout
  $('checkoutBtn').addEventListener('click', openCheckout);
  $('placeOrderBtn').addEventListener('click', placeOrder);
  $('checkoutModal').addEventListener('hidden.bs.modal', resetCheckoutModal);

  // Broken images get a placeholder
  const imageFallback = e => {
    if (e.target.tagName === 'IMG' && e.target.src !== FALLBACK_IMG) {
      e.target.src = FALLBACK_IMG;
    }
  };
  $('productGrid').addEventListener('error', imageFallback, true);
  $('cartItems').addEventListener('error', imageFallback, true);
  $('modalImage').addEventListener('error', imageFallback);

  // Keep the cart in sync if it changes in another browser tab
  window.addEventListener('storage', e => {
    if (e.key === CART_KEY) {
      cart = loadCart();
      updateCartUI();
    }
  });
}

/* =====================================================
   10. START THE APP
   ===================================================== */
function init() {
  cart = loadCart();      // restore the saved cart
  updateCartUI();
  setupEventListeners();
  loadCategories();
  fetchProducts();
}

document.addEventListener('DOMContentLoaded', init);
