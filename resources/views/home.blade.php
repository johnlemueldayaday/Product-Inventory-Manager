<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Product Inventory Manager</title>
    @vite(['resources/js/home.js'])
</head>
<body>
        <div id="app">
                <div class="container">
                                <div class="title-section">
                                        <div class="brand">
                                                <div class="logo">IM</div>
                                                <h1>Inventory Management</h1>
                                        </div>
                                </div>

                <div class="content-wrapper">
                    <div id="message"></div>
          
                    <div id="header-section">
                        <button id="add-product-btn">+ Add Product</button>
                        <input type="text" id="filter-input" placeholder="Search by product name...">
                    </div>

                    <div id="addProductModal" class="modal">
                        <div class="modal-content">
                            <h2 id="modalTitle">Add New Product</h2>
              
                            <form id="add-product-form">
                                <div class="form-group">
                                    <label for="name">Product Name:</label>
                                    <input type="text" id="name" name="name" placeholder="Product Name" required>
                                </div>
                
                                <div class="form-group">
                                                                        <label for="category">Category:</label>
                                                                        <input type="text" id="category" name="category" placeholder="Category (e.g. Bags, Electronics)">
                                </div>
                
                                                                <div class="form-group">
                                                                        <label for="product_id">Product ID:</label>
                                                                        <input type="text" id="product_id" name="product_id" placeholder="Product ID" required>
                                                                </div>

                                <div class="form-group">
                                    <label for="quantity">Quantity:</label>
                                    <input type="number" id="quantity" name="quantity" placeholder="Quantity" required min="0">
                                </div>
                
                                <div class="form-group">
                                    <label for="price">Price:</label>
                                    <input type="number" id="price" name="price" placeholder="Price" required min="0" step="0.01">
                                </div>
                
                                <div class="form-group">
                                    <label for="image">Product Image:</label>
                                    <input type="file" id="imageInput" name="image" accept="image/*">
                                </div>
                
                                                                <button type="submit" id="submitBtn">Add Product</button>
                                                                <button type="button" class="btn-secondary" id="cancelBtn">Cancel</button>
                                                                </form>
                                                </div>
                                        </div>

                    <div id="productDetailModal" class="product-detail-modal">
                        <div class="product-detail-content">
                            <div class="product-detail-header">
                                <h2 id="detailProductName">Product Details</h2>
                            </div>
                            <div class="product-detail-body">
                                <img id="detailProductImage" src="" alt="Product Image" class="product-detail-image">
                                                                <div class="product-detail-info">
                                                                        <div class="product-detail-field">
                                                                                <label>Category</label>
                                                                                <value id="detailProductCategory"></value>
                                                                        </div>
                                                                        <div class="product-detail-field">
                                                                                <label>Product ID</label>
                                                                                <value id="detailProductId"></value>
                                                                        </div>
                                                                        <div class="product-detail-field">
                                                                                <label>Quantity</label>
                                                                                <value id="detailProductQuantity"></value>
                                                                        </div>
                                                                        <div class="product-detail-field">
                                                                                <label>Price</label>
                                                                                <value id="detailProductPrice"></value>
                                                                        </div>
                                                                        <div class="product-detail-field">
                                                                                <label>Status</label>
                                                                                <value id="detailProductStatus"></value>
                                                                        </div>
                                                                </div>
                                <div class="product-detail-actions">
                                    <button type="button" class="product-detail-actions-btn detail-btn-edit" id="detailEditBtn">Edit Product</button>
                                    <button type="button" class="product-detail-actions-btn detail-btn-close" id="detailCloseBtn">Close</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <h2>Product List</h2>
                    <table>
                        <thead>
                                                        <tr>
                                                                <th>Picture</th>
                                                                <th>Product Name</th>
                                                                <th>Category</th>
                                                                <th>Product ID</th>
                                                                <th>Quantity</th>
                                                                <th>Price</th>
                                                                <th>Actions</th>
                                                        </tr>
                        </thead>
                        <tbody id="products-table-body">
                            <tr><td colspan="7">Loading products...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        @vite(['resources/js/home.js'])
        </body>
</html>
