import '../css/app.css';

let products = [];
let searchTerm = '';
let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
    renderApp();
    attachEventListeners();
    loadProducts();
});

// html
function renderApp() {
    const app = document.getElementById('app');
        if (!app) return;
       
        if (app.innerHTML && app.innerHTML.trim().length > 0) return;

        app.innerHTML = /* html */ `
      
    `;
}

// listeners
function attachEventListeners() {
    document.getElementById('add-product-btn').addEventListener('click', openModal);
    document.getElementById('add-product-form').addEventListener('submit', handleAddProduct);
    document.getElementById('filter-input').addEventListener('keyup', handleFilter);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('detailCloseBtn').addEventListener('click', closeDetailModal);
    document.getElementById('detailEditBtn').addEventListener('click', editFromDetail);
    
    document.addEventListener('click', (e) => {
        const modal = document.getElementById('addProductModal');
        if (e.target == modal) {
            closeModal();
        }
        if (e.target.classList.contains('btn-delete')) deleteProduct(e.target.dataset.productId);
        if (e.target.classList.contains('btn-edit')) editProduct(e.target.dataset.productId);
        
        // Click on table row to view details
        const tableRow = e.target.closest('tr[data-product-id]');
        if (tableRow && !e.target.classList.contains('action-btn')) {
            const productId = tableRow.dataset.productId;
            showProductDetail(productId);
        }
    });
    
    document.addEventListener('click', (e) => {
        const detailModal = document.getElementById('productDetailModal');
        if (e.target == detailModal) {
            closeDetailModal();
        }
    });
}

function openModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('submitBtn').textContent = 'Add Product';
    document.getElementById('add-product-form').reset();
    document.getElementById('imageInput').required = true;
    document.getElementById('addProductModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('addProductModal').style.display = 'none';
    editingId = null;
}

// products api
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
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

    let filteredProducts = products;
    if (searchTerm) {
        const q = searchTerm.toUpperCase();
        filteredProducts = products.filter(p =>
            (p.name && p.name.toUpperCase().includes(q)) ||
            (p.category && p.category.toUpperCase().includes(q))
        );
    }

    if (filteredProducts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7">${searchTerm ? `No products found matching "${searchTerm}"` : 'No products found. Add your first product above.'}</td></tr>`;
        return;
    }

    tbody.innerHTML = filteredProducts.map(product => `
        <tr style="cursor: pointer;" data-product-id="${product.id}">
            <td>
                ${product.image ? `<img src="/storage/${product.image}" alt="Product Image" class="product-image">` : `<img src="https://via.placeholder.com/80?text=No+Image" alt="No Image" class="product-image">`}
            </td>
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(product.category || '')}</td>
            <td>${escapeHtml(product.product_id)}</td>
            <td>${product.quantity}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>
                <button type="button" class="action-btn btn-edit" data-product-id="${product.id}">Update</button>
                <button type="button" class="action-btn btn-delete" data-product-id="${product.id}">Delete</button>
            </td>
        </tr>
    `).join('');
}

// add product
async function handleAddProduct(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', document.getElementById('name').value);
    formData.append('product_id', document.getElementById('product_id').value);
    formData.append('quantity', parseInt(document.getElementById('quantity').value));
    formData.append('price', parseFloat(document.getElementById('price').value));
    
    const imageFile = document.getElementById('imageInput').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }
    // include category
    formData.append('category', document.getElementById('category').value || '');

    try {
        let url = editingId ? `/api/products/${editingId}` : '/api/products';
        let method = editingId ? 'POST' : 'POST';
        
        // For PUT requests with FormData, we need to use POST with _method override
        if (editingId) {
            formData.append('_method', 'PUT');
        }
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'X-CSRF-TOKEN': getCsrfToken(),
                'Accept': 'application/json'
            },
            body: formData
        });

        if (!response.ok) {
            let data;
            try {
                data = await response.json();
            } catch (err) {
                const text = await response.text();
                data = { message: text };
            }
            throw new Error(data.message || JSON.stringify(data.errors || 'Failed to save product'));
        }
        document.getElementById('add-product-form').reset();
        const successMsg = editingId ? 'Product updated successfully!' : 'Product added successfully!';
        closeModal();
        await loadProducts();
        showMessage(successMsg, 'success');
    } catch (error) {
        showMessage(error.message || 'Error saving product', 'error');
    }
}

// edit product
function editProduct(id) {
    const product = products.find(p => p.id == id);
    if (!product) return;

    editingId = id;
    document.getElementById('modalTitle').textContent = 'Update Product';
    document.getElementById('submitBtn').textContent = 'Update Product';
    document.getElementById('name').value = product.name;
    document.getElementById('category').value = product.category || '';
    document.getElementById('product_id').value = product.product_id;
    document.getElementById('quantity').value = product.quantity;
    document.getElementById('price').value = product.price;
    document.getElementById('imageInput').required = false;
    document.getElementById('addProductModal').style.display = 'block';
}

// filter products
function handleFilter() {
    searchTerm = document.getElementById('filter-input').value;
    renderProducts();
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

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to delete product');
        }
        await loadProducts();
        showMessage('Product deleted successfully!', 'success');
    } catch (error) {
        showMessage(error.message || 'Error deleting product', 'error');
    }
}

// showw message
function showMessage(message, type = 'success') {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.classList.remove('success', 'error');
        messageDiv.classList.add(type);
        messageDiv.style.display = 'block';
        setTimeout(() => {
            messageDiv.style.display = 'none';
            messageDiv.classList.remove('success', 'error');
        }, 3000);
    }
}

// product detail modal
function showProductDetail(id) {
    const product = products.find(p => p.id == id);
    if (!product) return;

    document.getElementById('detailProductName').textContent = escapeHtml(product.name || '');
    document.getElementById('detailProductCategory').textContent = escapeHtml(product.category || '');
    document.getElementById('detailProductId').textContent = escapeHtml(product.product_id || '');
    document.getElementById('detailProductQuantity').textContent = product.quantity + ' units';
    document.getElementById('detailProductPrice').textContent = formatCurrency(product.price);
    document.getElementById('detailProductStatus').textContent = product.quantity > 0 ? 'In Stock' : 'Out of Stock';
    
    const imgElement = document.getElementById('detailProductImage');
    if (product.image) {
        imgElement.src = `/storage/${product.image}`;
        imgElement.style.display = 'block';
    } else {
        imgElement.src = 'https://via.placeholder.com/300?text=No+Image';
        imgElement.style.display = 'block';
    }
    
    document.getElementById('detailEditBtn').dataset.productId = id;
    document.getElementById('productDetailModal').style.display = 'block';
}

function closeDetailModal() {
    document.getElementById('productDetailModal').style.display = 'none';
}

function editFromDetail() {
    const productId = this.dataset.productId;
    closeDetailModal();
    editProduct(productId);
}

// get csrf token
function getCsrfToken() {
    const token = document.querySelector('meta[name="csrf-token"]');
    return token ? token.getAttribute('content') : '';
}

// escape
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


function formatCurrency(value) {
    const num = Number(value) || 0;
    try {
        return '₱' + num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } catch (e) {

        const s = num.toFixed(2);
        return '₱' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
}


