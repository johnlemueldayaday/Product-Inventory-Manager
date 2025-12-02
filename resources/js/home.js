let products = [];
let searchTerm = '';
document.addEventListener('DOMContentLoaded', () => {
    renderApp();
    attachEventListeners();
    loadProducts();
});

// html
function renderApp() {
    document.getElementById('app').innerHTML = `
      <style>
        table {
            width: 45%;
            border-collapse: collapse;
            margin-top: 5px;
        }
        th {
            background-color: #f0f0f0;
            color: #000;
            padding: 12px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #000;
        }
        td {
            padding: 10px;
            border: 1px solid #ddd;
        }
        tr:nth-child(even) {
            background-color: #f2f2f2;
        }
        tr:hover {
            background-color:rgb(161, 161, 161);
        }
          button {
              padding: 4px 10px;
              margin: 2px;
              cursor: pointer;
              border: none;
              border-radius: 4px;
          }
          button[type="submit"]:hover {
              background-color: red;
              color: white;
          }
          #clear-filter:hover {
              background-color: blue;
              color: white;
          }
          .btn-edit:hover {
              background-color: #0b7dda;
          }
          .btn-delete:hover {
              background-color: #da190b;
          }
        input {
            padding: 8px;
            margin: 5px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }

        #message {
            padding: 10px;
            margin: 10px 0;
            border-radius: 4px;
        }
      </style>
      <div>
            <h2>Inventory Management</h2>
            <div id="message"></div>
            <form id="add-product-form">
                <input type="text" id="product-name" placeholder="Product Name" required>
                <input type="text" id="product-id" placeholder="Product ID" required>
                <input type="number" id="product-quantity" placeholder="Quantity" required min="0">
                <input type="number" id="product-price" placeholder="Price" required min="0" step="0.01">
                <button type="submit">Add Product</button>
            </form>
        </div>
        <div>
            <h2>Product List</h2>
            <div>
                <form id="filter-form">
                    <input type="text" id="search-input" placeholder="Filter by product name..." value="${searchTerm}">
                    <button type="submit">Filter</button>
                    <button type="button" id="clear-filter" style="display: none;">Clear Filter</button>
                </form>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Product Name</th>
                        <th>Product ID</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="products-table-body">
                <tr><td colspan="5">Loading products...</td></tr>
              </tbody>
          </table>
      </div>
    `;
}

// listeners
function attachEventListeners() {
    document.getElementById('add-product-form').addEventListener('submit', handleAddProduct);
    document.getElementById('filter-form').addEventListener('submit', handleFilter);
    document.addEventListener('click', (e) => {
        if (e.target.id === 'clear-filter') handleClearFilter();
        if (e.target.classList.contains('btn-edit')) editProduct(e.target.dataset.productId);
        if (e.target.classList.contains('btn-delete')) deleteProduct(e.target.dataset.productId);
        if (e.target.classList.contains('btn-cancel-edit')) cancelEdit(e.target.dataset.productId);
    });
    
    document.addEventListener('submit', (e) => {
        if (e.target.classList.contains('edit-product-form')) {
            e.preventDefault();
            handleUpdateProduct(e, e.target.dataset.productId);
        }
    });
}

// prodcuts from api
async function loadProducts() {
    try {
        const url = searchTerm ? `/api/products?search=${encodeURIComponent(searchTerm)}` : '/api/products';
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to load products');
        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        showMessage('Error loading products', 'error');
        renderProducts();
    }
}

// table
function renderProducts() {
    const tbody = document.getElementById('products-table-body');
    if (!tbody) return;

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">${searchTerm ? `No products found matching "${searchTerm}"` : 'No products found. Add your first product above.'}</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(product => `
        <tr id="product-row-${product.id}">
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(product.product_id)}</td>
            <td>${product.quantity}</td>
            <td>${product.price}</td>
            <td>
                <button type="button" class="btn-edit" data-product-id="${product.id}">Update</button>
                <button type="button" class="btn-delete" data-product-id="${product.id}">Delete</button>
            </td>
        </tr>
        <tr id="edit-form-${product.id}" style="display: none;">
            <td colspan="5">
                <form class="edit-product-form" data-product-id="${product.id}">
                    <input type="text" name="name" value="${escapeHtml(product.name)}" required placeholder="Product Name">
                    <input type="text" name="product_id" value="${escapeHtml(product.product_id)}" required placeholder="Product ID">
                    <input type="number" name="quantity" value="${product.quantity}" required min="0" placeholder="Quantity">
                    <input type="number" name="price" value="${product.price}" required min="0" step="0.01" placeholder="Price">
                    <button type="submit">Update</button>
                    <button type="button" class="btn-cancel-edit" data-product-id="${product.id}">Cancel</button>
                </form>
            </td>
        </tr>
    `).join('');
}

// add product
async function handleAddProduct(e) {
    e.preventDefault();
    const formData = {
        name: document.getElementById('product-name').value,
        product_id: document.getElementById('product-id').value,
        quantity: parseInt(document.getElementById('product-quantity').value),
        price: parseFloat(document.getElementById('product-price').value)
    };

    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken()
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || JSON.stringify(data.errors || 'Failed to add product'));

        document.getElementById('add-product-form').reset();
        await loadProducts();
        showMessage(data.message || 'Product added successfully!', 'success');
    } catch (error) {
        showMessage(error.message || 'Error adding product', 'error');
    }
}

// filter products
function handleFilter(e) {
    e.preventDefault();
    searchTerm = document.getElementById('search-input').value;
    document.getElementById('clear-filter').style.display = searchTerm ? 'inline-block' : 'none';
    loadProducts();
}

// clear filter
function handleClearFilter() {
    searchTerm = '';
    document.getElementById('search-input').value = '';
    document.getElementById('clear-filter').style.display = 'none';
    loadProducts();
}

// edit
function editProduct(id) {
    document.getElementById(`product-row-${id}`).style.display = 'none';
    document.getElementById(`edit-form-${id}`).style.display = 'table-row';
}

// cancel edit
function cancelEdit(id) {
    document.getElementById(`product-row-${id}`).style.display = 'table-row';
    document.getElementById(`edit-form-${id}`).style.display = 'none';
}

// update product
async function handleUpdateProduct(e, id) {
    const form = e.target;
    const formData = {
        name: form.name.value,
        product_id: form.product_id.value,
        quantity: parseInt(form.quantity.value),
        price: parseFloat(form.price.value)
    };

    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken()
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || JSON.stringify(data.errors || 'Failed to update product'));

        await loadProducts();
        showMessage(data.message || 'Product updated successfully!', 'success');
    } catch (error) {
        showMessage(error.message || 'Error updating product', 'error');
    }
}

// delete product
async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'DELETE',
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken()
            }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete product');

        await loadProducts();
        showMessage(data.message || 'Product deleted successfully!', 'success');
    } catch (error) {
        showMessage(error.message || 'Error deleting product', 'error');
    }
}

// show message
function showMessage(message, type = 'success') {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.style.display = 'block';
        messageDiv.style.color = type === 'error' ? 'red' : 'green';
        setTimeout(() => messageDiv.style.display = 'none', 3000);
    }
}

// get CSRF token
function getCsrfToken() {
    const token = document.querySelector('meta[name="csrf-token"]');
    return token ? token.getAttribute('content') : '';
}

// escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


